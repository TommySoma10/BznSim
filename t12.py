import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/nominatim.openstreetmap.org/**',lambda r:r.fulfill(status=200,content_type='application/json',body=json.dumps([{"lat":"45.6496","lon":"9.2007","display_name":"Via Milano 12, Seregno, Monza e Brianza, Lombardia, Italia","address":{"country_code":"it"}}])))
    pg.route('**/overpass-api.de/**',lambda r:r.abort())
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(800)
    pg.fill('#waddr','Via Milano 12 Seregno');pg.click('[data-a=waddr]');pg.wait_for_timeout(600)
    pg.click('[data-a=wpick]');pg.wait_for_timeout(500)
    print('addr',pg.evaluate('W.addr'),pg.evaluate('W.lat'))
    pg.click('[data-a=cpick]');pg.wait_for_timeout(800);print('cp markers',pg.locator('#cpmap .leaflet-interactive').count());pg.click('#modal [data-a=mclose]')
    for i in range(3):
        pg.click('#wnext');pg.wait_for_timeout(200)
    pg.click('#wnext');pg.wait_for_timeout(800)
    # servizi
    pg.click('#tab-serv');pg.wait_for_timeout(300)
    pg.select_option('#np-t','hgv');pg.click('[data-a=padd]');pg.wait_for_timeout(200)
    print('cash',pg.evaluate('G.cash'),pg.evaluate('G.stations[0].pcfg.length'))
    pg.evaluate("G.cash=5e6;G.stations[0].road='hwy';G.stations[0].shop=3;G.stations[0].food=2;G.stations[0].shower=1;stRates(G.stations[0])")
    pg.click('#tab-serv');pg.wait_for_timeout(200)
    pg.select_option('#ts-d','40000');pg.click('[data-a=tsize][data-f=d]');print('cap',pg.evaluate('G.stations[0].tanks.d.cap'))
    pg.click('#tab-arcade');pg.evaluate("G.speed=4");pg.wait_for_timeout(6000)
    print('truckRate',pg.evaluate('G.stations[0].truckRate'),'shop',pg.evaluate('G.stations[0].day.shop'),'served',pg.evaluate('G.stations[0].day.served'))
    pg.screenshot(path='/tmp/x_arc.png')
    pg.click('#tab-prezzi');pg.wait_for_timeout(300);pg.click('[data-a=fixm][data-f=b95]');print('mode',pg.evaluate('G.stations[0].auto.b95.m'))
    pg.screenshot(path='/tmp/x_pz.png',full_page=True)
    # magnate
    pg.click('[data-a=gohome]:visible');pg.click('[data-a=myes]');pg.wait_for_timeout(300)
    pg.click('text=Diventa un magnate');pg.wait_for_timeout(600)
    pg.click('#wnext');pg.fill('#cname','Nordvia');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(800)
    pg.click('#tab-brand');pg.wait_for_timeout(300)
    pg.evaluate("G.bo=[];for(let i=0;i<40;i++)genBrandOffers();console.log(G.bo.length)")
    print('offers',pg.evaluate('G.bo.length'),pg.evaluate('G.bo.map(o=>o.kind)'))
    pg.click('#tab-brand');pg.fill('[data-ch=flr][data-f=b95]','1.9');pg.dispatch_event('[data-ch=flr][data-f=b95]','change');pg.wait_for_timeout(200)
    print('floor',pg.evaluate('G.co.floor'),'px',pg.evaluate('G.stations[0].prices.b95'))
    pg.click('[data-a=frprop]');pg.wait_for_timeout(200)
    pg.evaluate("G.speed=5");pg.wait_for_timeout(5000)
    print('contracts fr',pg.evaluate('G.contracts.filter(c=>c.fr).length'),'cash',pg.evaluate('G.cash'))
    pg.screenshot(path='/tmp/x_brand.png',full_page=True)
    print(errs)
