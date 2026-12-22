#!/usr/bin/env python3
"""Genera prov.js, adm.js e zpoly.js (confini reali delle zone di affiliazione).
Fonti (da scaricare a parte, NON incluse nel progetto):
  - openpolis/geojson-italy  geojson/limits_IT_provinces.geojson   (province italiane, dati ISTAT, CC-BY 4.0)
  - nvkelso/natural-earth-vector  geojson/ne_10m_admin_1_states_provinces.geojson  (pubblico dominio)
Uso: python3 genzones.py <cartella con i due .geojson>      (richiede shapely e pyproj)
Esegui con -I se la cartella dei dati non è fidata."""
import sys,os,json,re,unicodedata,collections
from shapely.geometry import shape,Polygon,MultiPolygon
from shapely.ops import unary_union
from pyproj import Transformer
RAW=sys.argv[1] if len(sys.argv)>1 else '.'
OUT=os.path.dirname(os.path.abspath(__file__))
TOL_IT=.004;TOL_EU=.012            # tolleranza di semplificazione in gradi (~0,4 km / ~1,3 km)
BOUNDS=(27,72,-32,46)               # stesso riquadro di bestCell()
CCS='FR DE ES PT GB IE NL BE LU CH AT PL CZ SK HU SI HR RS BA ME AL MK GR BG RO MD DK SE NO FI IS EE LV LT MT CY TR UA'.split()
to3035=Transformer.from_crs(4326,3035,always_xy=True).transform
to4326=Transformer.from_crs(3035,4326,always_xy=True).transform
import warnings;warnings.filterwarnings('ignore',category=DeprecationWarning)
from shapely.ops import transform as shp_transform
def nm(s):
    s=unicodedata.normalize('NFKD',s or '');return re.sub(r'[^a-z0-9]+','',''.join(c for c in s if not unicodedata.combining(c)).lower())
def geoms(g):return list(g.geoms) if g.geom_type=='MultiPolygon' else [g]
def info(g):
    gp=shp_transform(to3035,g);c=shp_transform(to4326,gp.centroid);return round(c.y,2),round(c.x,2),round(gp.area/1e6,2)
def b36(n):
    if n==0:return'0'
    s='';a=abs(n)
    while a:a,r=divmod(a,36);s='0123456789abcdefghijklmnopqrstuvwxyz'[r]+s
    return('-' if n<0 else '')+s
def enc(g,tol):
    g=g.simplify(tol,preserve_topology=True);out=[]
    for p in geoms(g):
        if p.is_empty or p.geom_type!='Polygon':continue
        rings=[]
        for r in [p.exterior]+list(p.interiors):
            pts=[(round(y*1000),round(x*1000)) for x,y in list(r.coords)[:-1]]
            ded=[pts[0]]
            for q in pts[1:]:
                if q!=ded[-1]:ded.append(q)
            if len(ded)<3:continue
            fl=[];pa,pb=0,0
            for a,b in ded:fl+= [b36(a-pa),b36(b-pb)];pa,pb=a,b
            rings.append(','.join(fl))
        if rings:out.append('|'.join(rings))
    return '/'.join(out)
SHORT_REG={"Valle d'Aosta/Vallée d'Aoste":"Valle d'Aosta","Trentino-Alto Adige/Südtirol":"Trentino-Alto Adige"}
SIGLA={'CI':'SU'}   # Sulcis Iglesiente: la tabella storica usa SU
Z={};PROV=[];ADM=[]
# ---------- Italia: province ----------
old={}  # nomi dalla geojson (parte prima dell'eventuale '/')
it=json.load(open(os.path.join(RAW,'limits_IT_provinces.geojson')))
for f in it['features']:
    p=f['properties'];sg=SIGLA.get(p['prov_acr'],p['prov_acr']);g=shape(f['geometry']).buffer(0)
    nome=old.get(sg) or p['prov_name'].split('/')[0]
    la,ln,ar=info(g);reg=SHORT_REG.get(p['reg_name'],p['reg_name'])
    PROV.append([nome,sg,la,ln,ar,reg]);Z['P:'+sg]=enc(g,TOL_IT)
PROV.sort(key=lambda r:r[0])
# ---------- estero: primo livello amministrativo ----------
ne=json.load(open(os.path.join(RAW,'ne_10m_admin_1_states_provinces.geojson')))
by=collections.defaultdict(list)
for f in ne['features']:
    p=f['properties']
    if p['iso_a2'] in CCS:by[p['iso_a2']].append(f)
for cc in CCS:
    units=[]
    for f in by[cc]:
        g=shape(f['geometry']).buffer(0);c=g.representative_point()
        if BOUNDS[0]<=c.y<=BOUNDS[1] and BOUNDS[2]<=c.x<=BOUNDS[3]:units.append((f['properties'],g))
    regs=[u[0].get('region') for u in units];cov=sum(1 for r in regs if r)/max(1,len(units));dis=len({r for r in regs if r})
    use_reg=len(units)>30 and cov>=.8 and 3<=dis<=25
    groups=collections.OrderedDict()
    for p,g in units:
        if use_reg and p.get('region'):k=p['region']
        else:k=p['name']
        groups.setdefault(k,[]).append(g)
    for k,gs in groups.items():
        g=unary_union(gs).buffer(0);la,ln,ar=info(g)
        ADM.append([cc,k,la,ln,ar]);Z['A:'+cc+'/'+k]=enc(g,TOL_EU)
    print(cc,len(units),'unità ->',len(groups),'zone ('+('per regione' if use_reg else 'per nome')+')')
ADM.sort(key=lambda r:(CCS.index(r[0]),r[1]))
js=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
def jsq(rows):  # array JS con stringhe tra virgolette doppie
    return js(rows)
open(os.path.join(OUT,'prov.js'),'w').write("/* province italiane: [nome,sigla,lat,lng,km2,regione]. Centroidi e superfici dai confini reali (openpolis / ISTAT), generato da genzones.py */\nconst PROV="+jsq(PROV)+";\n")
open(os.path.join(OUT,'adm.js'),'w').write("/* suddivisioni di primo livello dei paesi esteri [paese,nome,lat,lng,km2]. Confini reali Natural Earth (pubblico dominio), generato da genzones.py */\nconst ADM="+jsq(ADM)+";\n")
open(os.path.join(OUT,'zpoly.js'),'w').write("/* poligoni delle zone (interi *1000, differenze in base 36): chiave 'P:sigla' (province) o 'A:paese/nome'. Generato da genzones.py */\nconst ZPOLY="+js(Z)+";\n")
tot=sum(len(v) for v in Z.values());print('PROV',len(PROV),'ADM',len(ADM),'zpoly',tot//1024,'KB')
