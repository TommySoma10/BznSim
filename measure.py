#!/usr/bin/env python3
"""Misura del magnate su più seed, con numeri casuali comuni (CRN) tra le strategie.
Uso: MONTHS=24 python3 measure.py [seed_da seed_a] [config ...]    config = scen:acc  (es. startup:30)
Stampa per ogni configurazione: ΔNW/anno per seed, media, deviazione, errore standard, e le differenze apparate tra strategie."""
import os,sys,subprocess,json,statistics as st,concurrent.futures as cf
BS=os.path.dirname(os.path.abspath(__file__))
args=sys.argv[1:]
s0,s1=(int(args[0]),int(args[1])) if len(args)>=2 and args[0].isdigit() else (1,6)
cfgs=[a for a in args if ':' in a] or ['startup:30','startup:125','regional:60','major:125']
NM=int(os.environ.get('MONTHS','24'))
def run(c,seed):
    sc,acc=c.split(':');env=dict(os.environ,BS_SEED=str(seed),MONTHS=str(NM))
    r=subprocess.run([sys.executable,os.path.join(BS,'t51.py'),sc,acc,'ref','auto'],cwd=BS,env=env,capture_output=True,text=True,timeout=900)
    for l in r.stdout.splitlines():
        if l.startswith('RESULT '):return c,seed,json.loads(l[7:])
    return c,seed,None
jobs=[(c,s) for c in cfgs for s in range(s0,s1+1)]
with cf.ThreadPoolExecutor(int(os.environ.get('JOBS','6'))) as ex: res=list(ex.map(lambda j:run(*j),jobs))
R={};fail=[]
for c,s,r in res:
    if r is None:fail.append((c,s));continue
    R.setdefault(c,{})[s]=(r['nw'][-1]-r['nw0'])/(NM/12)
    R[c].setdefault('y1',{})[s]=(r['nw'][11]-r['nw0'])
    R[c].setdefault('aff',{})[s]=r['aff']
print(f'mesi={NM} seed={s0}..{s1}  (ΔNW in M€/anno; y1 = ΔNW dopo 12 mesi)')
for c in cfgs:
    d={k:v for k,v in R.get(c,{}).items() if isinstance(k,int)}
    if not d:print(c,'nessun risultato');continue
    v=list(d.values());m=st.mean(v);sd=st.pstdev(v) if len(v)>1 else 0;se=sd/len(v)**.5
    y1=list(R[c]['y1'].values());aff=list(R[c]['aff'].values())
    print(f'{c:12} media {m:+7.2f}  sd {sd:5.2f}  se {se:5.2f}  min {min(v):+7.2f} max {max(v):+7.2f} | anno1 media {st.mean(y1):+6.2f} | aff {st.mean(aff):.0f} | per seed',[round(x,1) for x in v])
if fail:print('FALLITI',fail)
