import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
# Zone sulla mappa: poligoni dei confini reali (non cerchi) per province, regioni, suddivisioni estere e paesi.
ok=True
def chk(n,c,extra=''):
    global ok;ok&=bool(c);print(('PASS' if c else 'FAIL'),n,extra)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1100,'height':800});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('[data-a=newmag]');pg.wait_for_timeout(500);pg.click('[data-a=wscen][data-id=regional]');pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1500)
    pg.evaluate("G.sumMode='off';G.speed=0");pg.click('#tab-cont');pg.wait_for_timeout(300)
    pg.select_option('#z_prov','CO');pg.click('[data-a=zprov]');pg.wait_for_timeout(200)
    pg.select_option('#z_reg','Piemonte');pg.click('[data-a=zreg]');pg.wait_for_timeout(200)
    pg.select_option('#z_cc','DE');pg.wait_for_timeout(300);pg.select_option('#z_adm','DE/Bayern');pg.click('[data-a=zadm]');pg.wait_for_timeout(200)
    pg.select_option('#z_cc','CH');pg.wait_for_timeout(300);pg.click('[data-a=zcc]');pg.wait_for_timeout(200)
    print(pg.evaluate("affZones().list.map(a=>a.kind+':'+a.key)"))
    pg.click('#tab-mappa');pg.wait_for_timeout(800);pg.evaluate("MAPS.g.setView([46.4,9.5],6);0");pg.wait_for_timeout(800)
    r=pg.evaluate("(()=>{let poly=0,circ=0,pts=0;MAPS.lay.eachLayer(l=>{if(l instanceof L.Polygon){poly++;pts+=l.getLatLngs().flat(3).length}else if(l instanceof L.Circle)circ++});return {poly,circ,pts}})()")
    chk('zone disegnate come poligoni, non cerchi',r['poly']==4 and r['circ']==0,str(r))
    chk('numero di punti ragionevole (<60000)',r['pts']<60000)
    # punto della provincia: dentro il poligono Como disegnato = test su zHas
    chk('Lugano (CH) è nella zona Svizzera e non in Como',pg.evaluate("(()=>{const p={lat:46.0,lng:8.95};const z=affZones().list;return zHas(z.find(a=>a.key==='CH'),p)&&!zHas(z.find(a=>a.key==='CO'),p)})()"))
    pg.screenshot(path='/tmp/claude-0/s/291157650292/scratchpad/zone_map.png')
    chk('nessun errore di pagina',not errs,str(errs[:3]))
print('ESITO t85:','PASS' if ok else 'FAIL');sys.exit(0 if ok else 1)
