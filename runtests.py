#!/usr/bin/env python3
"""Esegue la suite t*.py in parallelo con seed fisso e riassume.
Uso: python3 runtests.py [outdir] [t33 t66 ...]   (env: BS_SEED, LEAFLET_DIST)
Esito = codice di uscita 0 e nessun Traceback. NB: quasi tutti i test stampano valori da
ispezionare (non hanno asserzioni): 'OK' significa 'gira senza eccezioni', non 'corretto'."""
import os,sys,subprocess,glob,re,time,concurrent.futures as cf
BS=os.path.dirname(os.path.abspath(__file__))
# strumenti con argomenti (misure, non test) e script obsoleti (UI rimossa): non fanno parte della suite
TOOLS={'t28','t47','t49','t50','t51','t55','t63','t64'}
OBSOLETE={'t3':'usa stazioni inesistenti in modalità magnate regional','t5':'cerca [data-a=modex], rimosso','t13':'cerca #logourl, rimosso',
 't25':'cerca [data-a=refturn] fuori contesto','t27':'#tab-serv non esiste in modalità magnate','t30':'#tab-serv non esiste in modalità magnate'}
out=sys.argv[1] if len(sys.argv)>1 and not re.match(r't\d+$',sys.argv[1]) else os.path.join(BS,'_out')
only=[a for a in sys.argv[1:] if re.match(r't\d+l?$',a)]
os.makedirs(out,exist_ok=True)
srv=subprocess.Popen([sys.executable,'-m','http.server','8765','--directory',os.path.join(BS,'lite')],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(.7)
names=sorted((os.path.basename(f)[:-3] for f in glob.glob(os.path.join(BS,'t*.py')) if re.match(r't\d+l?\.py$',os.path.basename(f))),key=lambda x:(int(re.sub(r'\D','',x)),x))
names=[n for n in names if (not only or n in only)]
def run(n):
    if not only and (n in TOOLS or n in OBSOLETE): return n,'SALTATO','strumento con argomenti' if n in TOOLS else 'obsoleto: '+OBSOLETE[n]
    t=time.time()
    try:
        r=subprocess.run([sys.executable,os.path.join(BS,n+'.py')],cwd=BS,capture_output=True,text=True,timeout=360)
        o=r.stdout+r.stderr;code=r.returncode
    except subprocess.TimeoutExpired as e: o='TIMEOUT';code=-9
    open(os.path.join(out,n+'.out'),'w').write(o)
    ok=code==0 and 'Traceback' not in o
    return n,('OK' if ok else 'FALLITO'),'%ds'%(time.time()-t)
try:
    with cf.ThreadPoolExecutor(6) as ex: res=list(ex.map(run,names))
finally: srv.terminate()
for n,s,d in res: print(f'{n:6} {s:8} {d}')
print('\nOK',sum(s=='OK' for _,s,_ in res),'FALLITI',sum(s=='FALLITO' for _,s,_ in res),'SALTATI',sum(s=='SALTATO' for _,s,_ in res))
sys.exit(1 if any(s=='FALLITO' for _,s,_ in res) else 0)
