import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
import json
from playwright.sync_api import sync_playwright
EL=[{"type":"node","lat":45.4642+i*0.002,"lon":9.19+i*0.002,"tags":{"name":"Eni Via Test %d"%i,"brand":"Eni"}} for i in range(5)]
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/overpass-api.de/**',lambda r:r.fulfill(status=200,content_type='application/json',body=json.dumps({"elements":EL})))
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Diventa un magnate');pg.wait_for_timeout(700)
    print('toggle btns',pg.locator('.maptog button').count())
    pg.click('#wnext');pg.fill('#cname','Nordvia');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(800)
    pg.evaluate("G.cash=9e8")
    pg.click('#tab-mappa');pg.wait_for_timeout(800)
    pg.click('.maptog button[data-k=sat]');print('pref',pg.evaluate("localStorage.getItem('bs_map')"))
    pg.evaluate("MAPS.g.setView([45.4642,9.19],14);0");pg.wait_for_timeout(1500)
    print('osm',pg.evaluate('OSM.list.length'),pg.locator('#gmap .leaflet-interactive').count())
    pg.evaluate("ACT.osmbuy({dataset:{i:0}})");pg.wait_for_timeout(300)
    print('price',pg.inner_text('#nb-price'));pg.select_option('#nb-off','105');pg.click('[data-a=nbgo]');pg.wait_for_timeout(300)
    print('stations',pg.evaluate('G.stations.length'),pg.evaluate('G.stations.at(-1).name'))
    pg.evaluate("G.sumMode='off'");pg.evaluate("G.speed=5");pg.click('#tab-pan');pg.wait_for_timeout(30000)
    pg.click('#tab-rank');pg.wait_for_timeout(400);pg.screenshot(path='/tmp/y_rank.png',full_page=True)
    pg.click('#tab-rep');pg.wait_for_timeout(500);print('rep days',pg.evaluate('G.rep.length'));pg.screenshot(path='/tmp/y_rep.png',full_page=True)
    pg.click('#tab-mod');pg.wait_for_timeout(300)
    pg.fill('#logourl','data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="red"/></svg>');pg.select_option('#logobr','eni');pg.click('[data-a=logourl]');pg.wait_for_timeout(200)
    print('img',pg.evaluate("!!BR.eni.img"),errs)
