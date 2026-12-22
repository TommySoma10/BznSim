import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
import json,random
els=[{"type":"node","id":5000+i,"lat":45.46+random.uniform(-.05,.05),"lon":9.19+random.uniform(-.08,.08),"tags":{"name":random.choice(["Eni","Q8 Via Roma","Autogrill Area di servizio","Pompa Rossi"]),"brand":random.choice(["Eni","Q8","","Tamoil"]),"addr:city":"Milano"}} for i in range(60)]
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route("**/overpass**",lambda r:r.fulfill(status=200,content_type="application/json",body=json.dumps({"elements":els})))
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Diventa un magnate');pg.wait_for_timeout(600)
    pg.click('#wnext');pg.fill('#cname','Nordvia');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1000)
    pg.evaluate("G.sumMode='off';G.speed=0")
    print('tabs',pg.evaluate("[...document.querySelectorAll('#tabs button')].map(b=>b.dataset.id).join()"))
    pg.evaluate("setTab('arcade')");print('tab after arcade',pg.evaluate("TAB"))
    pg.click('#tab-mappa');pg.wait_for_timeout(800)
    pg.evaluate("MAPS.g.setView([45.46,9.19],12);0");pg.wait_for_timeout(1500)
    print('eulist',pg.evaluate("EU.list.length"))
    pg.evaluate("for(let i=0;i<20*1440;i++)step()");pg.wait_for_timeout(300)
    print('offers',pg.evaluate("(G.bo||[]).filter(o=>o.kind==='fr').map(o=>o.who+'|'+!!o.real).join(' ; ')"))
    pg.evaluate("renderMapSide();refreshMapLayer(false)");pg.wait_for_timeout(300)
    print('side',pg.evaluate("document.body.innerText.includes('Offerte di affiliazione')"),'buybtn',pg.evaluate("!!document.querySelector('[data-a=mapbuy]')"),'play',pg.evaluate("!!document.querySelector('[data-a=play]')"))
    n=pg.evaluate("(G.bo||[]).filter(o=>o.kind==='fr').length")
    if n:
        pg.click('[data-a=boacc]');pg.wait_for_timeout(400)
        print('contracts fr',pg.evaluate("G.contracts.filter(c=>c.fr).map(c=>c.who+'|'+c.osm).join(' ; ')"),'affil markers',pg.evaluate("document.querySelectorAll('.pill-mk.own').length"))
    pg.click('#tab-brand');pg.wait_for_timeout(400);print('netcard',pg.evaluate("document.body.innerText.includes('La tua rete di stazioni')"))
    pg.evaluate("for(let i=0;i<60*1440;i++)step()");print('NaN',pg.evaluate("JSON.stringify(G).includes('NaN')"),errs)
