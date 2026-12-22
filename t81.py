import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
# Zone reali: punto-in-poligono, coerenza città/paese, offerte entro zona/paese/raggio. Esito esplicito PASS/FAIL.
ok=True
def chk(n,c,extra=''):
    global ok;ok&=bool(c);print(('PASS' if c else 'FAIL'),n,extra)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1100,'height':800});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('[data-a=newmag]');pg.wait_for_timeout(500);pg.click('[data-a=wscen][data-id=regional]');pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1500)
    pg.evaluate("G.sumMode='off';G.speed=0")
    pts={'Lugano':(46.0,8.95,'CH','Ticino'),'Mendrisio':(45.87,8.98,'CH','Ticino'),'Campione d\'Italia':(45.9695,8.9715,'IT','CO'),'Como':(45.81,9.08,'IT','CO'),'Varese':(45.82,8.83,'IT','VA'),'Milano':(45.46,9.19,'IT','MI'),
         'Bolzano':(46.50,11.35,'IT','BZ'),"L'Aquila":(42.35,13.40,'IT','AQ'),'Cagliari':(39.22,9.12,'IT','CA'),'Carbonia':(39.17,8.52,'IT','SU'),'Monaco di Baviera':(48.14,11.58,'DE','Bayern'),
         'Parigi':(48.85,2.35,'FR','Île-de-France'),'Zurigo':(47.37,8.54,'CH','Zürich'),'Trieste':(45.65,13.78,'IT','TS'),'Nizza':(43.70,7.26,'FR',None),'Ventimiglia':(43.79,7.61,'IT','IM'),
         'Venezia (laguna)':(45.44,12.33,'IT','VE'),'Lampedusa':(35.5,12.6,'IT','AG'),'Oceano':(44.0,-20.0,None,None)}
    r=pg.evaluate("(P)=>Object.entries(P).map(([n,[la,ln]])=>{const q=bestCell({lat:la,lng:ln});return [n,q?q[0]:null,q?(q[0]==='IT'?q[5][1]:q[1]):null]})",pts)
    for n,cc,k in r:
        e=pts[n];chk('punto '+n,cc==e[2] and (e[3] is None or k==e[3]),'-> %s/%s (atteso %s/%s)'%(cc,k,e[2],e[3]))
    # coerenza: ogni città del gioco cade nel proprio paese
    bad=pg.evaluate("(()=>{const o=[];for(const cc in C)for(const c of C[cc].cities){const q=bestCell(c);if(!q||q[0]!==cc)o.push(cc+':'+c.n+'→'+(q?q[0]+'/'+q[1]:'nessuna'))}return o})()")
    chk('tutte le città nel proprio paese',len(bad)==0,str(bad[:12]))
    t=pg.evaluate("(()=>{const t0=performance.now();let n=0;for(let i=0;i<4000;i++){CELLK.clear();if(bestCell({lat:36+Math.random()*30,lng:-10+Math.random()*50}))n++}return [performance.now()-t0,n]})()")
    chk('velocità lookup (4000 punti senza cache < 3 s)',t[0]<3000,'%.0f ms'%t[0])
    # offerte con zona attiva: tutte dentro la zona
    pg.click('#tab-cont');pg.wait_for_timeout(300)
    pg.select_option('#z_prov','CO');pg.click('[data-a=zprov]');pg.wait_for_timeout(200)
    pg.select_option('#z_reg','Piemonte');pg.click('[data-a=zreg]');pg.wait_for_timeout(200)
    for i in range(80):pg.evaluate("for(let d=0;d<1440;d++)step()")
    r=pg.evaluate("(()=>{const f=G.bo.filter(o=>o.kind==='fr');return {n:f.length,inz:f.every(o=>inZones(o)),ccs:[...new Set(f.map(o=>o.cc))],ccok:f.every(o=>countryOf(o)===o.cc),pr:f.map(o=>{const q=provOf(o);return q?q[1]+'/'+q[5]:'?'}).slice(0,8)}})()")
    chk('offerte con zone (Como+Piemonte): tutte nelle zone',r['n']>0 and r['inz'],str(r))
    chk('paese dell\'offerta = paese del punto',r['ccok'])
    # offerte senza zone: entro il raggio e nei paesi dove sono presente
    pg.evaluate("affZones().on=false;G.bo=[]")
    for i in range(80):pg.evaluate("for(let d=0;d<1440;d++)step()")
    r=pg.evaluate("(()=>{const f=G.bo.filter(o=>o.kind==='fr');const pts=G.sites.concat(G.stations),n=G.stations.length,R=clamp(100+n*10,100,600);const mine=new Set(pts.map(s=>s.cc));return {n:f.length,R,far:f.filter(o=>!pts.some(s=>dist(s,o)<R)).length,foreign:f.filter(o=>n<40&&!mine.has(o.cc)).length,ccok:f.every(o=>countryOf(o)===o.cc)}})()")
    chk('offerte senza zone: tutte entro il raggio',r['n']>0 and r['far']==0,str(r))
    chk('offerte senza zone: solo paesi dove sono presente',r['foreign']==0)
    chk('nessun errore di pagina',not errs,str(errs[:3]))
print('ESITO t81:','PASS' if ok else 'FAIL');sys.exit(0 if ok else 1)
