import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':800});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route("**/overpass**",lambda r:r.abort())
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Diventa un magnate');pg.wait_for_timeout(600)
    pg.evaluate("W.co.scen='major'");pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1500)
    pg.evaluate("G.sumMode='off';G.speed=0;SITE.id=G.sites.find(s=>s.type==='refinery').id;go&&0")if 0 else None
    pg.evaluate("G.sumMode='off';G.speed=0;SITE.id=G.sites.find(s=>s.type==='refinery').id;PAN_CUR='siti'")
    pg.click('#tab-siti');pg.wait_for_timeout(300)
    t=pg.inner_text('body');print('pilota' in t.lower(),'avanzate' in t.lower())
    pg.click('[data-a=refauto]');print(pg.evaluate("[siteById(SITE.id).autoCrude,siteById(SITE.id).autoSell]"))
    pg.click('[data-a=qcrude]');pg.wait_for_timeout(200);print('ships',pg.evaluate('G.ships.length'));pg.click('[data-a=qsell]')
    print(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),errs)
