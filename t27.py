import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/api.open-meteo.com/**',lambda r:r.fulfill(status=200,content_type='application/json',body=json.dumps({"elevation":[1480.0]})))
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
    for i in range(4):
        pg.click('#wnext');pg.wait_for_timeout(250)
    pg.wait_for_timeout(800)
    print('auto da',pg.evaluate("G.stations[0].fuels"))
    pg.evaluate("G.sumMode='off'")
    pg.click('#tab-serv');pg.wait_for_timeout(300)
    pg.fill('#sxn','Titan 100');pg.evaluate("document.querySelector('[data-ch=sxadd][data-k=det]').value=400;document.querySelector('[data-ch=sxadd][data-k=det]').dispatchEvent(new Event('change',{bubbles:true}))");pg.wait_for_timeout(200)
    pg.fill('#sxn','Titan 100');pg.click('[data-a=sxmake]');pg.wait_for_timeout(300)
    print('prod',pg.evaluate("G.products.map(p=>[p.id,p.n,p.Q.toFixed(2),p.addCost])"))
    pid=pg.evaluate("G.products[0].id")
    pg.evaluate("G.cash=1e6");pg.click('#tab-serv');pg.wait_for_timeout(300)
    pg.click('[data-a=addfuel][data-id=%s]'%pid);pg.wait_for_timeout(200)
    print(pg.evaluate("(()=>{const st=G.stations[0];stRates(st);return [st.fuels.join(),st.rates[G.products[0].id]&&st.rates[G.products[0].id].toFixed(2),brandQuotes(st,G.products[0].id).map(q=>q.p.toFixed(3)),st.prices[G.products[0].id]]})()"))
    pg.evaluate("G.speed=5");pg.wait_for_timeout(8000)
    print('sold',pg.evaluate("Object.keys(G.stations[0].day.L).concat(Object.keys(G.stations[0].last.L))"))
    pg.click('[data-a=gohome]:visible');pg.click('[data-a=myes]');pg.wait_for_timeout(300)
    pg.click('text=Diventa un magnate');pg.wait_for_timeout(600)
    pg.click('#wnext');pg.fill('#cname','Nordvia');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(800)
    pg.evaluate("G.sumMode='off';G.cash=1e9")
    pg.click('#tab-serv');pg.wait_for_timeout(300);pg.select_option('#mrb','white');pg.click('[data-a=mrebrand]');pg.wait_for_timeout(200)
    print('brand',pg.evaluate("G.stations[0].brand"),pg.evaluate("brandQuotes(G.stations[0],'d').length"))
    pg.evaluate("for(let i=0;i<10*1440;i++)step()")
    print('NaN',pg.evaluate("JSON.stringify(G).includes('NaN')"),errs)
