#!/usr/bin/env python3
"""Costruisce pumps.json (distributori reali incorporati nel gioco) da:
 - anagrafica_impianti_attivi.csv e prezzo_alle_8.csv (MIMIT, Osservatorio prezzi carburanti, licenza IODL 2.0) per l'Italia
 - pumps_*.csv (fetch_pumps.py, © OpenStreetMap contributors, ODbL) per le città estere del gioco, se presenti
Uso: python3 make_pumps.py <cartella dati>"""
import sys,os,glob,json,base64,re,statistics as st,collections as co
D=sys.argv[1]
def lines(f):return open(f'{D}/{f}',encoding='utf-8',errors='replace').read().splitlines()
L=lines('anagrafica_impianti_attivi.csv');date=re.search(r'\d{4}-\d\d-\d\d',L[0]).group(0);sep='|' if '|' in L[1] else ';'
def fam(d):
    d=d.lower()
    if d=='benzina':return'b95'
    if d=='gasolio':return'd'
P={}
for l in lines('prezzo_alle_8.csv')[2:]:
    a=l.split(sep)
    if len(a)<4:continue
    k=fam(a[1])
    try:p=float(a[2].replace(',','.'))
    except ValueError:continue
    if k and 1.2<p<3:
        o=P.setdefault(a[0],{});s=a[3]=='1'
        if k not in o or (s and not o[k][1]):o[k]=(p,s)
rows=[];bad=co.Counter()
for l in L[2:]:
    a=l.split(sep)
    if len(a)<10:bad['riga corta']+=1;continue
    try:la,lo=float(a[-2]),float(a[-1])
    except ValueError:bad['coordinate assenti']+=1;continue
    if not(35.4<la<47.2 and 6.5<lo<18.6):bad['fuori Italia']+=1;continue
    rows.append(dict(la=la,lo=lo,b=a[2].strip(),hw=a[3].startswith('Autostr'),c=a[-4].strip().title(),pv=a[-3].strip(),p=P.get(a[0],{})))
g=co.defaultdict(list)
for r in rows:g[r['pv']].append(r)
keep=[]
for pv,rs in g.items():
    ml,mo=st.median(r['la'] for r in rs),st.median(r['lo'] for r in rs)
    for r in rs:
        if abs(r['la']-ml)>1.2 or abs(r['lo']-mo)>1.6:bad['lontano dalla provincia']+=1
        else:keep.append(r)
# coordinate sbagliate nell'elenco: impianto lontano dagli altri del suo comune, oppure immerso in un altro comune (punto generico messo in centro città)
import math
def km(a,b):return math.hypot((a['la']-b['la'])*111,(a['lo']-b['lo'])*111*math.cos(math.radians(a['la'])))
g=co.defaultdict(list);cell=co.defaultdict(list)
for r in keep:g[(r['pv'],r['c'])].append(r);cell[(int(r['la']*10),int(r['lo']*10))].append(r)
def wrong(r):
    s=g[(r['pv'],r['c'])]
    if len(s)>=3:
        m={'la':st.median(x['la'] for x in s),'lo':st.median(x['lo'] for x in s)}
        if km(r,m)>(28 if len(s)>=60 else 15):return 1
    a,b=int(r['la']*10),int(r['lo']*10);n=sorted((km(r,x),i,x['c'],x['pv']) for i,x in enumerate(x for i in(-1,0,1) for j in(-1,0,1) for x in cell[(a+i,b+j)]) if x is not r)[:12]
    if len(n)<12 or n[-1][0]>5 or any(x[2]==r['c'] for x in n):return 0
    if all(x[3]!=r['pv'] for x in n):return 1   # tutt'intorno solo impianti di un'altra provincia
    return co.Counter(x[2] for x in n).most_common(1)[0][1]>=11
w=[r for r in keep if wrong(r)];ws={id(r) for r in w};keep=[r for r in keep if id(r) not in ws];bad['coordinate sbagliate']=len(w)
print('esempi scartati:',[(r['c'],r['pv'],r['la'],r['lo']) for r in w[:12]])
med={k:round(st.median(r['p'][k][0] for r in keep if k in r['p']),3) for k in('b95','d')}
NAME={'Agip Eni':'Eni','Api-Ip':'IP','Pompe Bianche':'','CONAD':'Conad','Ego':'EGO'}
def var(o,n):
    while n>127:o.append(n&127|128);n>>=7
    o.append(n)
zz=lambda n:n*2 if n>=0 else -n*2-1
def pack(rs,names,places):
    rs=sorted(rs,key=lambda r:(round(r['la']*20),r['lo']));o=bytearray();pl=pn=0
    bi={n:i for i,n in enumerate(names)};pi={n:i for i,n in enumerate(places)}
    for r in rs:
        a,b=round(r['la']*1e4),round(r['lo']*1e4);var(o,zz(a-pl));var(o,zz(b-pn));pl,pn=a,b
        var(o,bi[r['b']]*2+(1 if r['hw'] else 0));var(o,pi[r['c']])
        for k in('b95','d'):
            q=r['p'].get(k);var(o,0 if not q else 1+zz(max(-300,min(300,round((q[0]-med[k])*1000)))))
    return base64.b64encode(bytes(o)).decode()
for r in keep:r['b']=NAME.get(r['b'],r['b'])
names=[n for n,_ in co.Counter(r['b'] for r in keep).most_common()];pls=[n for n,_ in co.Counter(r['c'] for r in keep).most_common()]
out={'date':date,'it':{'n':len(keep),'med':med,'b':names,'c':pls,'x':pack(keep,names,pls)},'eu':[]}
print('Italia',date,'tenuti',len(keep),'scartati',dict(bad),'mediane',med)
# estero
C=json.load(open(D+'/cities.json')) if os.path.exists(D+'/cities.json') else []
seen=set();eu=co.defaultdict(list)
for f in glob.glob(D+'/pumps_*.csv'):
    a,b=map(float,os.path.basename(f)[6:-4].split('_'));ct=min(C,key=lambda c:abs(c[2]-.13-a)+abs(c[3]-.2-b))
    for l in open(f):
        q=l.rstrip('\n').split('\t')
        if len(q)<6 or q[0] in seen or not q[1]:continue
        seen.add(q[0]);n=(q[3] or q[5] or q[4]).split(';')[0].strip()[:28];eu[ct[0]].append(dict(la=float(q[1]),lo=float(q[2]),b=n,hw=False,c=ct[1],p={}))
for cc,rs in sorted(eu.items()):
    if cc=='IT':continue
    if len({r['c'] for r in rs})<sum(1 for c in C if c[0]==cc):print(cc,'incompleto, non incluso');continue   # un Paese entra solo con tutte le sue città
    n=[x for x,_ in co.Counter(r['b'] for r in rs).most_common()];c=sorted({r['c'] for r in rs});out['eu'].append({'cc':cc,'n':len(rs),'b':n,'c':c,'x':pack(rs,n,c)})
    print(cc,len(rs),c,n[:7])
json.dump(out,open('pumps.json','w'),ensure_ascii=False,separators=(',',':'));print(os.path.getsize('pumps.json')//1024,'KB')
