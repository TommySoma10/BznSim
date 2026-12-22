import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':800});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route("**/overpass**",lambda r:r.abort())
    pg.goto(BSU+'benzinaio-simulator-iphone.html');pg.wait_for_timeout(400)
    pg.click('[data-a=newmag]');pg.wait_for_timeout(500);pg.click('[data-a=wscen][data-id=startup]');pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1500)
    pg.evaluate("G.sumMode='off';G.speed=0")
    print('iniziali',pg.evaluate("G.bo.filter(o=>o.kind==='fr').map(o=>o.cc)"))
    seen=set()
    for i in range(90):
        pg.evaluate("for(let d=0;d<1440;d++)step()")
        for c in pg.evaluate("G.bo.filter(o=>o.kind==='fr').map(o=>o.cc)"):seen.add(c)
    print('paesi visti',seen,'distanza max km',pg.evaluate("Math.round(Math.max(0,...G.bo.filter(o=>o.kind==='fr').map(o=>Math.min(...G.stations.concat(G.sites).map(s=>dist(s,o))))))"),errs)
