import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
import json,random
els=[{"type":"node","id":7000+i,"lat":45.46+random.uniform(-.03,.03),"lon":9.19+random.uniform(-.04,.04),"tags":{"name":"Eni","brand":"Eni","amenity":"fuel"}} for i in range(30)]
calls=[]
def h(r):
    calls.append(r.request.method+' '+r.request.url.split('/')[2])
    if 'overpass-api' in r.request.url: r.abort()
    else: r.fulfill(status=200,content_type="application/json",body=json.dumps({"elements":els}))
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route("**/*overpass*/**",h);pg.route("**/overpass**",h)
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Diventa un magnate');pg.wait_for_timeout(600)
    pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1000)
    pg.evaluate("G.sumMode='off';G.speed=0;G.bk={mode:'off',every:30,last:0,n:0}")
    pg.click('#tab-mappa');pg.wait_for_timeout(1200)
    print('z6',pg.inner_text('#eust')[:90],pg.evaluate("!!document.querySelector('#euzoom')"))
    pg.click('#euzoom');pg.wait_for_timeout(2500)
    print('after',pg.inner_text('#eust')[:90],pg.evaluate("MAPS.g.getZoom()"))
    pg.evaluate("MAPS.g.setView([45.46,9.19],12);0");pg.wait_for_timeout(3000)
    print('z12',pg.inner_text('#eust')[:120],pg.evaluate("document.querySelectorAll('.leaflet-marker-icon,.leaflet-interactive').length"),calls[:4],errs)
