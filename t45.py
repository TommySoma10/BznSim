import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
import json
OFF="G.sumMode='off';G.speed=0;G.bk={mode:'off',every:30,last:0,n:0}"
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route("**/*overpass*/**",lambda r:r.abort());pg.route("**/overpass**",lambda r:r.abort())
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
    for i in range(4):pg.click('#wnext');pg.wait_for_timeout(200)
    pg.evaluate(OFF+";G.cash=2e6")
    pg.evaluate("{const st=activeSt();addFuel(st,'h2',.5);addFuel(st,'db10',.5);for(const f of ['h2','db10']){st.reord[f].on=false}stRates(st)}")
    print('fuels',pg.evaluate("activeSt().fuels.join()"),'h2 px',pg.evaluate("activeSt().prices.h2"),'db10',pg.evaluate("activeSt().prices.db10+' vs d '+activeSt().prices.d"))
    v0=pg.evaluate("['h2','db10','d'].map(f=>activeSt().tanks[f].vol)")
    pg.evaluate("{const st=activeSt();for(const f of ['d','h2','db10'])st.reord[f].on=false;addFuel(st,'b98',.3);addFuel(st,'b100',.3);st.b98s='a95';st.addPre=0}")
    pg.evaluate("for(let i=0;i<120*1440;i++)step()")
    v1=pg.evaluate("['h2','db10','d'].map(f=>activeSt().tanks[f].vol)");print('sold/day (h2,db10,d)',[round((a-b)/120) for a,b in zip(v0,v1)])
    print('insp',pg.evaluate("JSON.stringify(G.insp)"),'fines',pg.evaluate("G.reg&&G.reg.fines"))
    pg.click('#tab-ana');pg.wait_for_timeout(500);txt=pg.inner_text('#main') if pg.query_selector('#main') else pg.inner_text('body')
    print('stats card','Statistiche' in txt,'svg',pg.evaluate("!!document.querySelector('svg polyline')"))
    pg.screenshot(path='t45a.png')
    # MIMIT
    pg.click('#tab-mappa');pg.wait_for_timeout(1200)
    pg.evaluate("MAPS.g.setView([45.46,9.19],12);0");pg.wait_for_timeout(800)
    print('has card',pg.evaluate("!!document.querySelector('#mmfile')"))
    pg.set_input_files('#mmfile',['mock/prezzo.csv','mock/anagrafica.csv']);pg.wait_for_timeout(2500)
    print(pg.evaluate("MM.msg"),pg.evaluate("MM.list&&MM.list.length"),pg.evaluate("JSON.stringify(MM.list&&MM.list[0].rp)"))
    print('markers',pg.evaluate("document.querySelectorAll('.leaflet-marker-icon').length"),pg.evaluate("document.querySelector('.leaflet-marker-icon')&&document.querySelector('.leaflet-marker-icon').textContent"))
    pg.evaluate("document.querySelector('.leaflet-marker-icon').click()");pg.wait_for_timeout(300)
    print('popup',pg.evaluate("(document.querySelector('.leaflet-popup-content')||{}).innerText"))
    pg.click('[data-a=nettest]');pg.wait_for_timeout(5000);print('net',pg.evaluate("document.querySelector('#nettest').innerText.slice(0,160)"))
    pg.screenshot(path='t45b.png')
    pg.reload();pg.wait_for_timeout(500);print('restored',pg.evaluate("MM.list&&MM.list.length"))
    print('NaN',pg.evaluate("G?JSON.stringify(G).includes('NaN'):0"),errs)
