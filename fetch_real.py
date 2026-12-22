#!/usr/bin/env python3
"""Scarica da OpenStreetMap (Overpass) raffinerie, terminali petroliferi e depositi di carburante d'Europa e scrive realsites.json.
Da lanciare dove Overpass è raggiungibile (usa 4 server a rotazione, con ripetizioni). Poi: python3 build.py incorpora i dati nel gioco
(anche nella versione Lite, che così li ha offline). Senza realsites.json il gioco funziona uguale e la scheda «Siti reali» non compare.
Dati © OpenStreetMap contributors (ODbL): la licenza richiede l'attribuzione, già mostrata nella scheda."""
import json,sys,time,urllib.request,urllib.parse,os
SRV=['https://overpass.kumi.systems/api/interpreter','https://overpass.private.coffee/api/interpreter','https://overpass-api.de/api/interpreter','https://lz4.overpass-api.de/api/interpreter']
TILES=[(lat,lng,lat+6,lng+10) for lat in range(35,71,6) for lng in range(-12,40,10)]
Q='[out:json][timeout:90];(nwr["industrial"="refinery"]({b});nwr["industrial"="oil"]({b});nwr["industrial"="depot"]["product"~"fuel|oil|petrol|diesel|gas"]({b});nwr["man_made"="petroleum_terminal"]({b}););out center tags;'
def call(q):
    for att in range(3):
        for u in SRV:
            try:
                r=urllib.request.urlopen(urllib.request.Request(u,data=urllib.parse.urlencode({'data':q}).encode(),headers={'User-Agent':'benzinaio-build/1'}),timeout=120).read()
                if r[:1]!=b'{':continue
                return json.loads(r)
            except Exception as e:print('  ',u.split('/')[2],type(e).__name__,file=sys.stderr)
        time.sleep(5*(att+1))
    return None
def num(s):
    try:return float(str(s).replace(',','.').split()[0])
    except Exception:return None
out={};bad=0
for t in TILES:
    b=','.join(map(str,t));j=call(Q.format(b=b))
    if j is None:bad+=1;print('tile fallita',b,file=sys.stderr);continue
    for e in j.get('elements',[]):
        tg=e.get('tags',{});n=tg.get('name') or tg.get('operator')
        lat=e.get('lat') or (e.get('center') or {}).get('lat');lng=e.get('lon') or (e.get('center') or {}).get('lon')
        if not n or lat is None:continue
        ref=tg.get('industrial')=='refinery'
        out[(e['type'],e['id'])]=['r' if ref else 'd',n.strip()[:60],round(lat,4),round(lng,4),tg.get('operator','')[:40],num(tg.get('capacity'))]
    print('tile',b,len(out),file=sys.stderr)
if bad>len(TILES)//2:sys.exit('troppe tile fallite (%d/%d): Overpass non raggiungibile, realsites.json NON scritto'%(bad,len(TILES)))
rows=sorted(out.values(),key=lambda r:(r[0],r[1]))
json.dump({'src':'OpenStreetMap contributors, ODbL','n':len(rows),'bad_tiles':bad,'rows':rows},open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'realsites.json'),'w'),ensure_ascii=False,separators=(',',':'))
print('scritti',len(rows),'siti; tile fallite',bad)
