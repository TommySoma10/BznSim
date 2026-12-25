#!/usr/bin/env python3
"""Scarica i distributori reali d'Europa (OpenStreetMap, amenity=fuel) in <outdir>/pumps_<riquadro>.csv. Riprende da dove era rimasto.
Uso: python3 fetch_pumps.py <outdir>. L'Italia viene invece dall'anagrafica del ministero (MIMIT). Poi: python3 make_pumps.py <outdir>.
Dati © OpenStreetMap contributors, licenza ODbL."""
import sys,os,time,json,urllib.request,urllib.parse,threading,queue
OUT=sys.argv[1];LIM=float(sys.argv[2]) if len(sys.argv)>2 else 1e9;T0=time.time()
SRV=['https://overpass.kumi.systems/api/interpreter','https://overpass.private.coffee/api/interpreter']
# solo le zone attorno alle città del gioco (cities.json: [[paese,nome,lat,lng],...]); l'Italia arriva dal ministero
T=[(round(la-.13,3),round(lo-.2,3),round(la+.13,3),round(lo+.2,3)) for cc,n,la,lo in json.load(open(OUT+'/cities.json')) if cc!='IT']
q=queue.Queue()
for t in T:
    if not os.path.exists(f'{OUT}/pumps_{t[0]}_{t[1]}.csv'):q.put(t)
def work(u):
    bad=0
    while time.time()-T0<LIM:
        try:t=q.get_nowait()
        except queue.Empty:return
        d='[out:csv(::id,::lat,::lon,brand,name,operator;false;"\\t")][timeout:60][bbox:%s,%s,%s,%s];nwr["amenity"="fuel"];out center tags;'%t
        try:
            r=urllib.request.urlopen(urllib.request.Request(u,data=urllib.parse.urlencode({'data':d}).encode(),headers={'User-Agent':'benzinaio-build/1'}),timeout=100).read().decode()
            if r.lstrip().startswith('<'):raise ValueError('risposta non valida')
            open(f'{OUT}/pumps_{t[0]}_{t[1]}.csv','w').write(r);print(u.split('/')[2][9:16],t,r.count('\n'),flush=True);bad=0
        except Exception as e:print(u.split('/')[2],t,type(e).__name__,e,flush=True);q.put(t);bad+=1;time.sleep(45*bad)
        if bad>=6:return
        time.sleep(6)
th=[threading.Thread(target=work,args=(u,)) for u in SRV]
[x.start() for x in th];[x.join() for x in th];print('restano',q.qsize(),'di',len(T))
