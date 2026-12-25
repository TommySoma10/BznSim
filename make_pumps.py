#!/usr/bin/env python3
"""Costruisce pumps.json (distributori reali incorporati nel gioco) da:
 - anagrafica_impianti_attivi.csv e prezzo_alle_8.csv (MIMIT, Osservatorio prezzi carburanti, licenza IODL 2.0) per l'Italia
 - osm_pumps.json (fetch_osm.py e poi osm_prep.py, © OpenStreetMap contributors, ODbL) per gli altri Paesi; pump_brands.json: [[id,nome,paesi],...] dei marchi del gioco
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
# estero: osm_pumps.json (fetch_osm.py + osm_prep.py), marchi uniformati ai nomi del gioco
import unicodedata
key=lambda s:re.sub(r'[^a-z0-9]','',''.join(c for c in unicodedata.normalize('NFKD',s.lower()) if not unicodedata.combining(c)))
AL={'total':'TotalEnergies','totalaccess':'TotalEnergies','totalenergiesaccess':'TotalEnergies','totalenergiesexpress':'TotalEnergies','totalexpress':'TotalEnergies','essoexpress':'Esso','shellexpress':'Shell','shellrecharge':'Shell','bpexpress':'BP',
 'q8easy':'Q8','tamoilexpress':'Tamoil','aviaxpress':'AVIA','aviaexpress':'AVIA','avia':'AVIA','moeve':'Moeve (Cepsa)','cepsa':'Moeve (Cepsa)','superu':'Système U','hyperu':'Système U','stationu':'Système U','u':'Système U','uexpress':'Système U',
 'carrefourmarket':'Carrefour','carrefourcontact':'Carrefour','carrefourexpress':'Carrefour','intermarchesuper':'Intermarché','intermarchecontact':'Intermarché','petrom':'OMV Petrom','turkiyepetrolleri':'TP Petrol','amic':'Amic Energy','virsi':'Virši-A',
 'crodux':'Crodux Derivati','hifapetrol':'Hifa Oil','hifa':'Hifa Oil','orlenexpress':'Orlen','optima':'Optima Grupa','nis':'NIS Petrol','leclerc':'E.Leclerc','sainsburyspetrol':"Sainsbury's",'okq8express':'OKQ8','neste24':'Neste','nesteexpress':'Neste','din-x':'Din-X',
 'independent':'','freietankstelle':'','freie':'','noname':'','unknown':'','none':'','tankstelle':'','stationservice':'','gasolinera':'','petrolstation':'','fillingstation':'','benzinska':'','benzinkut':'','stacjapaliw':'','stacja':'','cerpacistanice':'','cerpaciastanica':'','degalai':'','degaline':'','independant':'','indipendente':'','azs':'','benzinarie':'','fuelstation':'','gasstation':''}
CCAL={('CH','coop'):'Coop Pronto',('CH','coopproto'):'Coop Pronto',('CH','agip'):'Eni',('DE','agip'):'Eni',('FR','agip'):'Eni',('AT','agip'):'Eni',('GR','jetoil'):'Mamidoil-Jetoil'}
BN={key(b[1]):b[1] for b in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'pump_brands.json')))}
def packE(rs,nb,npl):
    o=bytearray();pl=pn=0
    for r in rs:
        a,b=round(r[0]*1e4),round(r[1]*1e4);var(o,zz(a-pl));var(o,zz(b-pn));pl,pn=a,b;var(o,nb[r[2]]*2+(1 if r[5] else 0));var(o,npl[r[4]])
    return base64.b64encode(bytes(o)).decode()
if os.path.exists(D+'/osm_pumps.json'):
    J=json.load(open(D+'/osm_pumps.json'));out['osm']=J.get('date','')
    for cc,rs in sorted(J['cc'].items()):
        dn=co.defaultdict(co.Counter)
        for r in rs:dn[key(r[2])][r[2]]+=1
        for r in rs:
            k=key(r[2]);r[2]=CCAL.get((cc,k),AL.get(k,BN.get(k,dn[k].most_common(1)[0][0] if k else '')))
        nb=[n for n,_ in co.Counter(r[2] for r in rs).most_common()];pl=[n for n,_ in co.Counter(r[4] for r in rs).most_common()]
        rs.sort(key=lambda r:(round(r[0]*20),r[1]));q=bytearray();a=b=0
        for i in pl:
            t=J['towns'][i];x,y=round(t[0]*100),round(t[1]*100);var(q,zz(x-a));var(q,zz(y-b));a,b=x,y
        out['eu'].append({'cc':cc,'n':len(rs),'b':nb,'c':[J['towns'][i][2] for i in pl],'q':base64.b64encode(bytes(q)).decode(),'x':packE(rs,{n:i for i,n in enumerate(nb)},{t:i for i,t in enumerate(pl)})})
    print('estero',sum(e['n'] for e in out['eu']),'in',len(out['eu']),'Paesi')
json.dump(out,open('pumps.json','w'),ensure_ascii=False,separators=(',',':'));print(os.path.getsize('pumps.json')//1024,'KB')
