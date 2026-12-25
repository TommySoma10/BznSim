#!/usr/bin/env python3
"""Da OpenStreetMap grezzo (fetch_osm.py) a osm_pumps.json: distributori esteri con Paese (confini reali), marchio ripulito, località e segno di autostrada.
Uso: python3 osm_prep.py <cartella dei .tsv> <osm_pumps.json>    (richiede shapely)"""
import sys,os,re,json,unicodedata,collections as co
import numpy as np,shapely
from shapely import STRtree
D,OUT=sys.argv[1:3]
BB=(27,72,-32,46)
def un(s):
    s=s.strip()
    if s.startswith('"'):s=s[1:s.rfind('"')]
    return s
NUM=re.compile(r'(-?\d+\.?\d*(?:e-?\d+)?) (-?\d+\.?\d*(?:e-?\d+)?)')
def ctr(w):
    a=NUM.findall(w)
    if not a:return None
    x=[float(q[0]) for q in a];y=[float(q[1]) for q in a];return (min(y)+max(y))/2,(min(x)+max(x))/2
def rows(f):
    with open(f'{D}/{f}',encoding='utf-8',errors='replace') as h:
        next(h);seen=set()
        for l in h:
            q=l.rstrip('\n').split('\t')
            if q[0] in seen:continue
            c=ctr(q[1])
            if c and BB[0]<c[0]<BB[1] and BB[2]<c[1]<BB[3]:seen.add(q[0]);yield c,[un(x) for x in q[2:]]
F=[(c,q) for c,q in rows('fuel.tsv') if q[6] not in('private','no')]
print('distributori nel riquadro',len(F))
pts=shapely.points([c[1] for c,_ in F],[c[0] for c,_ in F]);cc=[None]*len(F)
for f in sorted(os.listdir(D)):
    if not f.startswith('cc_'):continue
    k=f[3:5];w=open(f'{D}/{f}').read().split('\n')[1].split('\t')[1];g=shapely.from_wkt(un(w));shapely.prepare(g)
    for i in np.nonzero(shapely.contains(g,pts))[0]:
        if cc[i] is None or k=='XK':cc[i]=k
S=np.array([c for c,_ in rows('serv.tsv')]);ts=STRtree(shapely.points(S[:,1],S[:,0]))
CYR=dict(zip('абвгдезийклмнопрстуфхцчшщыэюяіїєґёђјљњћџќѓъь','a b v g d e z i j k l m n o p r s t u f h c č š šč y e ju ja i ji je g e đ j lj nj ć dž k g a'.split()+['']));CYR['ж']='ž'
GRK=dict(zip('αβγδεζηθικλμνξοπρστυφχψως','a v g d e z i th i k l m n x o p r s t y f ch ps o s'.split()))
def latin(s):
    if not s or not any(ord(c)>0x36f for c in s):return s
    s=''.join(c for c in unicodedata.normalize('NFD',s) if not(unicodedata.combining(c) and c in '\u0301\u0308')).replace('ΜΠ','Μπ')
    o=''
    for c in unicodedata.normalize('NFC',s):
        l=c.lower();t=CYR.get(l,GRK.get(l))
        o+=c if t is None else (t.upper() if c.isupper() and len(t)==1 else t.capitalize() if c.isupper() else t)
    return o
key=lambda s:re.sub(r'[^a-z0-9]','',''.join(c for c in unicodedata.normalize('NFKD',s.lower()) if not unicodedata.combining(c)))
# nomi latini dichiarati dai mappatori per le insegne in altri alfabeti
tr=co.defaultdict(co.Counter)
for c,q in F:
    if q[0] and q[1] and any(ord(ch)>0x36f for ch in q[0]):tr[q[0]][q[1]]+=1
GAS=re.compile(r'\b(lpg|cng|lng|gpl|autogas|propan\w*|propāna|gasum|biogas|erdgas|hydrogen|h2|wasserstoff)\b',re.I);gas=dup=0   # non vendono benzina né gasolio
R=co.defaultdict(list);names=co.Counter()
for (c,q),k in zip(F,cc):
    if k in(None,'XK'):continue
    b,be,n,ne,o=q[:5];src='b' if b else 'n'
    x=(tr[b].most_common(1)[0][0] if b in tr else b or be) or ne or n or o
    x=latin(x).split(';')[0].strip()[:26]
    if GAS.search(x):gas+=1;continue
    R[k].append([round(c[0],4),round(c[1],4),x,src]);names[(k,key(x))]+=1
T=[]
for c,q in rows('town.tsv'):
    t,n,ni,ne,p=q[:5];n=ni or (n if not any(ord(ch)>0x24f for ch in n) else ne or latin(n));n=n.split(';')[0].split(' / ')[0].split(' - ')[0].strip()
    if n:T.append((c[0],c[1],n[:26],int(re.sub(r'\D','',p)[:8] or 0),t))
tt=STRtree(shapely.points([t[1] for t in T],[t[0] for t in T]))
out={}
import math
for k,L in R.items():
    # lo stesso impianto disegnato due volte (punto e area): stesso marchio, o uno senza nome, entro 70 m
    g=co.defaultdict(list);M=[]
    for q in sorted(L,key=lambda q:not q[2]):
        a,b=int(q[0]*500),int(q[1]*500)
        if any(math.hypot((q[0]-z[0])*111,(q[1]-z[1])*111*math.cos(math.radians(q[0])))<.07 and(not q[2] or key(q[2])==key(z[2])) for i in(-1,0,1) for j in(-1,0,1) for z in g[(a+i,b+j)]):dup+=1;continue
        g[(a,b)].append(q);M.append(q)
    L=M
    p=shapely.points([r[1] for r in L],[r[0] for r in L]);nt=tt.nearest(p);s=np.zeros(len(L),bool);s[tt and ts.query(p,predicate='dwithin',distance=.0035)[0]]=True
    for r,i,h in zip(L,nt,s):r+= [int(i),bool(h)]
    out[k]=L
used=sorted({r[4] for L in out.values() for r in L});ix={t:i for i,t in enumerate(used)}
for L in out.values():
    for r in L:r[4]=ix[r[4]]
import time
json.dump({'date':time.strftime('%Y-%m-%d',time.gmtime(os.path.getmtime(D+'/fuel.tsv'))),'towns':[T[i] for i in used],'cc':out},open(OUT,'w'),ensure_ascii=False)
print('solo gas',gas,'doppioni',dup,'assegnati',sum(map(len,out.values())),'località',len(used))
for k,L in sorted(out.items(),key=lambda x:-len(x[1])):print(k,len(L),'aut.',sum(r[5] for r in L),[(a,n) for a,n in co.Counter(r[2] for r in L).most_common(9)])
