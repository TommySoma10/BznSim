import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':800});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route("**/overpass**",lambda r:r.abort())
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Diventa un magnate');pg.wait_for_timeout(600)
    pg.evaluate("W.co.scen='major'");pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1500)
    pg.evaluate("G.sumMode='off';G.speed=0")
    pg.click('#tab-lab');pg.click('[data-a=labfam][data-id=dsl]');pg.click('[data-a=labbasehvo]');pg.wait_for_timeout(200)
    pg.fill('#lab_pp','1.99');pg.wait_for_timeout(200)
    t=pg.inner_text('#labOut');print('HVO' in pg.inner_text('body'),'(tuo)' in t,'Fuori' in t)
    pg.click('[data-a=labsave]');pg.wait_for_timeout(200)
    print(pg.evaluate("G.products.map(p=>[p.n,p.pp,cmpKey(p.id)])"))
    pg.click('#tab-cont');pg.wait_for_timeout(200);print('Rifornimento affiliate' in pg.inner_text('body'))
    pg.click('#tab-siti');pg.wait_for_timeout(200);pg.evaluate("SITE.op='make';renderMain()");pg.wait_for_timeout(200);print('Carburante (standard' in pg.inner_html('body'))
    print(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),errs)
