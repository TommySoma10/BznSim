import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
    for i in range(4):
        pg.click('#wnext');pg.wait_for_timeout(250)
    pg.evaluate("G.sumMode='off';for(let i=0;i<70*1440;i++)step()")
    pg.click('#tab-ana');pg.wait_for_timeout(400);pg.screenshot(path='/tmp/ana.png',full_page=True)
    print('rep',pg.evaluate("Object.keys(G.rep[G.rep.length-1].mgf)"))
    pg.click('[data-a=gohome]:visible');pg.click('[data-a=myes]');pg.wait_for_timeout(300)
    pg.click('text=Diventa un magnate');pg.wait_for_timeout(600)
    pg.click('#wnext');pg.fill('#cname','Nordvia');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(800)
    pg.evaluate("G.sumMode='off';G.cash=9e9")
    print('sites',pg.evaluate("G.sites.map(s=>s.type)"))
    pg.evaluate("const r=G.sites.find(s=>s.type==='refinery');if(r){r.wear=90;}")
    pg.evaluate("for(let i=0;i<30*1440;i++)step()")
    print(pg.evaluate("G.sites.filter(s=>s.type==='refinery').map(s=>[Math.round(s.wear||0),s.down||0])"))
    pg.click('#tab-siti');pg.wait_for_timeout(400)
    print('maint ui',pg.evaluate("document.body.innerText.includes('Manutenzione')"))
    if pg.evaluate("!!document.querySelector('[data-a=refturn]:not([disabled])')"):
        pg.click('[data-a=refturn]');pg.click('[data-a=myes]');print('turn',pg.evaluate("G.sites.filter(s=>s.type==='refinery').map(s=>[s.down,s.turn])"))
    pg.click('#tab-ana');pg.wait_for_timeout(300);pg.screenshot(path='/tmp/ana2.png',full_page=True)
    pg.click('#tab-day');pg.wait_for_timeout(300)
    print('NaN',pg.evaluate("JSON.stringify(G).includes('NaN')"),errs)
