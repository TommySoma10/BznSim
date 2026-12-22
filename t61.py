import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route("**/overpass**",lambda r:r.abort())
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Diventa un magnate');pg.wait_for_timeout(600)
    pg.evaluate("W.co.scen='major'");pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1500)
    print(pg.evaluate("""()=>{G.sumMode='off';G.speed=0;const seen=new Set();let n=0;for(let i=0;i<400;i++){G.bo=[];genBrandOffers();G.bo.forEach(o=>{if(o.kind==='fr'){seen.add(o.cc+':'+o.lat.toFixed(1)+','+o.lng.toFixed(1));n++}})}return [n,seen.size,[...new Set([...seen].map(x=>x.split(':')[0]))].length]}"""),errs)
