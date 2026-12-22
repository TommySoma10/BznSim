import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
import json,random
els=[]
random.seed(3)
for i in range(120):
    els.append({"type":"node","id":1000+i,"lat":45.46+random.uniform(-.06,.06),"lon":9.19+random.uniform(-.09,.09),"tags":{"name":random.choice(["Eni","Q8","Tamoil","IP","Esso","Autogrill Area di servizio","Coop Self","Pompa Rossi"]),"brand":random.choice(["Eni","Q8","Tamoil","IP","Esso","","Coop"])}})
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route("**/overpass**",lambda r:r.fulfill(status=200,content_type="application/json",body=json.dumps({"elements":els})))
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
    for i in range(4):pg.click('#wnext');pg.wait_for_timeout(200)
    pg.evaluate("G.sumMode='off';G.speed=0")
    pg.click('#tab-mappa');pg.wait_for_timeout(1500)
    print('z',pg.evaluate("MAPS.g.getZoom()"),'list',pg.evaluate("EU.list.length"),pg.evaluate("document.querySelectorAll('.ppx').length"),pg.evaluate("document.getElementById('eust').textContent"))
    pg.evaluate("MAPS.g.setZoom(13);0");pg.wait_for_timeout(1200);print('z13 pills',pg.evaluate("document.querySelectorAll('.ppx').length"),pg.evaluate("[...new Set(EU.list.map(x=>x.cc))].join()"),pg.evaluate("document.getElementById('eust').textContent"))
    pg.evaluate("MAPS.g.setZoom(5);MAPS.g.setView([48,10],5);0");pg.wait_for_timeout(1200);print('overview',pg.evaluate("document.querySelectorAll('.ppx.cc').length"))
    pg.screenshot(path='/tmp/eu.png')
    print(pg.evaluate("""(()=>{const o=[];for(const cc of['IT','DE','FR','ES','NL','PL']){o.push(cc+' '+pr(compTarget(cc,'b95',0))+'/'+pr(compTarget(cc,'d',0)))}return o.join(' | ')})()"""),errs)
