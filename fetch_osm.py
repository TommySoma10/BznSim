#!/usr/bin/env python3
"""Scarica da QLever (OpenStreetMap, © OpenStreetMap contributors, ODbL) i dati per make_pumps.py: fuel.tsv, serv.tsv, town.tsv, cc_XX.tsv (confini).
Uso: python3 fetch_osm.py <cartella>   Riprende da dove era. Il servizio dà 30 s di calcolo al minuto: tra le richieste si aspetta."""
import sys,os,time,urllib.request,urllib.parse
D=sys.argv[1];U='https://qlever.dev/api/osm-planet'
P='PREFIX k: <https://www.openstreetmap.org/wiki/Key:> PREFIX geo: <http://www.opengis.net/ont/geosparql#> PREFIX ogc: <http://www.opengis.net/rdf#> '
CC='FR DE ES PT GB IE NL BE LU CH AT PL CZ SK HU SI HR RS BA ME AL MK GR BG RO MD DK SE NO FI IS EE LV LT MT CY TR UA'.split()
Q={'fuel.tsv':'SELECT ?s ?w ?b ?be ?n ?ne ?o ?c ?ac WHERE { ?s k:amenity "fuel" . ?s geo:hasGeometry/geo:asWKT ?w . OPTIONAL{?s k:brand ?b} OPTIONAL{?s k:brand:en ?be} OPTIONAL{?s k:name ?n} OPTIONAL{?s k:name:en ?ne} OPTIONAL{?s k:operator ?o} OPTIONAL{?s k:addr:city ?c} OPTIONAL{?s k:access ?ac} }',
 'serv.tsv':'SELECT ?s ?w WHERE { ?s k:highway "services" . ?s geo:hasGeometry/geo:asWKT ?w }',
 'town.tsv':'SELECT ?s ?w ?t ?n ?ni ?ne ?p WHERE { VALUES ?t {"city" "town"} ?s k:place ?t . ?s geo:hasGeometry/geo:asWKT ?w . ?s k:name ?n . OPTIONAL{?s k:name:it ?ni} OPTIONAL{?s k:name:en ?ne} OPTIONAL{?s k:population ?p} }'}
for c in CC+['XK']:Q['cc_%s.tsv'%c]='SELECT ?r ?w WHERE { ?r k:ISO3166-1:alpha2 "%s" . ?r k:boundary "administrative" . ?r geo:hasGeometry/geo:asWKT ?w }'%c
for f,q in Q.items():
    p=os.path.join(D,f)
    if os.path.exists(p) and os.path.getsize(p)>30 and not open(p,errors='replace').read(200).startswith('{'):continue
    for t in range(4):
        t0=time.time()
        try:
            r=urllib.request.urlopen(urllib.request.Request(U,data=urllib.parse.urlencode({'query':P+q}).encode(),headers={'Accept':'text/tab-separated-values','User-Agent':'fuel-map-builder/1.0'}),timeout=280).read()
            open(p,'wb').write(r);print(f,len(r),r.count(b'\n'),round(time.time()-t0,1),flush=True);time.sleep(1.5 if time.time()-t0<5 else 25);break
        except Exception as e:
            m=getattr(e,'read',lambda:b'')()[:220];print(f,'errore',e,m,flush=True);time.sleep(33)
