import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
import json,random
els=[{"type":"node","id":7000+i,"lat":45.46+random.uniform(-.05,.05),"lon":9.19+random.uniform(-.08,.08),"tags":{"name":"Eni","brand":"Eni","amenity":"fuel"}} for i in range(30)]
OFF="G.sumMode='off';G.speed=0;G.bk={mode:'off',every:30,last:0,n:0}"
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route("**/overpass**",lambda r:r.fulfill(status=200,content_type="application/json",body=json.dumps({"elements":els})))
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
    for i in range(4):pg.click('#wnext');pg.wait_for_timeout(200)
    pg.evaluate(OFF)
    print('start',pg.evaluate("G.mode"),errs)
    # camion: strada hwy, hgv
    pg.evaluate("const st=activeSt();st.road='hwy';st.cash=0;G.cash=5e6;G.t=800*1440;G.tf=G.t;st.evc=[];st.ev=0")
    ok=pg.evaluate("(()=>{const st=activeSt();return [addCharger(st,'t350'),addCharger(st,'mcs'),addCharger(st,'dc150')].join()})()")
    print('add (t350,mcs,dc150)',ok, pg.evaluate("[evKw(activeSt()),gridOf(activeSt())].join('/')"))
    pg.evaluate("ACT.gridup()");print('grid after up',pg.evaluate("gridOf(activeSt())"))
    pg.evaluate("{const st=activeSt();addCharger(st,'mcs');addCharger(st,'dc150')}")
    print('kw',pg.evaluate("evKw(activeSt())"))
    pg.evaluate("for(let i=0;i<20*1440;i++)step()")
    print('kwhT',pg.evaluate("G.tot.kwhT||0"),'kwh',pg.evaluate("G.tot.kwh||0"),'rate',pg.evaluate("etShare('IT',G.t)"))
    pg.click('#tab-stazione') if pg.query_selector('#tab-stazione') else None
    html=pg.evaluate("PAN.ev?PAN.ev().length:evCard(activeSt()).length");print('evcard len',html)
    # missioni stagione
    pg.evaluate("for(let i=0;i<100*1440;i++)step()")
    print('sea',pg.evaluate("JSON.stringify(G.sea.miss.map(m=>[m.k,m.t,Math.round(seaVal(m)),m.done]))"),pg.evaluate("JSON.stringify(G.seaHist)"))
    print('league',pg.evaluate("JSON.stringify(seaRivals().slice(0,4))"))
    print('obj card',pg.evaluate("PAN.obj().includes('Campionato di stagione')"))
    print('NaN',pg.evaluate("JSON.stringify(G).includes('NaN')"),errs)
    pg.click('#tab-obj') if pg.query_selector('#tab-obj') else None
    pg.screenshot(path=BS+'/t38a.png')
    # magnate
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Diventa un magnate');pg.wait_for_timeout(600)
    pg.click('#wnext');pg.fill('#cname','Nordvia');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1000)
    pg.evaluate(OFF)
    pg.evaluate("for(let i=0;i<200*1440;i++)step()")
    print('mag stations',pg.evaluate("G.stations.length"),'sea',pg.evaluate("G.sea&&G.sea.name"),'hist',pg.evaluate("JSON.stringify(G.seaHist)"))
    print('mag league',pg.evaluate("JSON.stringify(seaRivals().slice(0,3))"))
    pg.click('#tab-brand');pg.wait_for_timeout(400)
    print('netEv card',pg.evaluate("document.body.innerText.includes('Ricarica elettrica e hub camion')"))
    print('NaN',pg.evaluate("JSON.stringify(G).includes('NaN')"),errs)
    pg.screenshot(path=BS+'/t38b.png')
