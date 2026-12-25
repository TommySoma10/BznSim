import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
import json
OFF="G.sumMode='off';G.speed=0;G.bk={mode:'off',every:30,last:0,n:0}"
els=[{"type":"node","id":9000+i,"lat":45.4642+(i-5)*.004,"lon":9.19+(i%3)*.004,"tags":{"name":"Eni","brand":"Eni","amenity":"fuel"}} for i in range(10)]
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route("**/overpass**",lambda r:r.fulfill(status=200,content_type="application/json",body=json.dumps({"elements":els})))
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
    for i in range(4):pg.click('#wnext');pg.wait_for_timeout(200)
    pg.evaluate(OFF+";G.cash=3e6")
    # rivali reali con MIMIT mock
    pg.click('#tab-mappa');pg.wait_for_timeout(1000);pg.evaluate("MAPS.g.setView([45.4642,9.19],13);0");pg.wait_for_timeout(800)
    pg.set_input_files('#mmfile',['mock/prezzo.csv','mock/anagrafica.csv']);pg.wait_for_timeout(1500)
    pg.evaluate("{const st=activeSt();st.lat=45.46;st.lng=9.19;}")
    print('near',pg.evaluate("nearReal(activeSt()).length"))
    pg.evaluate("ACT.realrv()");print('comps',pg.evaluate("activeSt().comps.map(c=>c.n+':'+(c.real?'R':'-')+':'+(c.px.b95||0).toFixed(3)).join(' | ')"),pg.evaluate("activeSt().realN"))
    # personale
    pg.evaluate("for(let i=0;i<40*1440;i++)step()")
    print('pe',pg.evaluate("JSON.stringify(activeSt().pe)"))
    pg.evaluate("hrEns(activeSt()).wage=.9;activeSt().pe.mor=5;activeSt().pe.low=7;for(let i=0;i<2*1440;i++)step()")
    print('pe low',pg.evaluate("JSON.stringify(activeSt().pe)"),pg.evaluate("G.log.filter(l=>/Sciopero dei dip/.test(l.m)).length"))
    # crisi
    pg.evaluate("for(const e of EVENTS)if(e.fn&&/camionisti|Tetto|informatico|contaminato|energetica/.test(e.n)){e.fn()}")
    print('cri',pg.evaluate("G.cri.map(c=>c.id).join()"),pg.evaluate("JSON.stringify(G.cap)"))
    pg.evaluate("for(let i=0;i<3*1440;i++)step()");print('cap clamp',pg.evaluate("[activeSt().prices.b95,G.cap.gas].join(' ')"))
    pg.evaluate("{const R=Math.random;Math.random=()=>.4;EVENTS.find(e=>e.n==='Sciopero dei benzinai').fn();Math.random=R}");print('benz modal',pg.evaluate("!document.querySelector('#modal').hidden"));pg.evaluate("document.querySelector('[data-a=myes]').click()");print('mode',pg.evaluate("G.cri.find(c=>c.id==='benz').mode"))
    pg.evaluate("for(let i=0;i<40*1440;i++)step()");print('cri after',pg.evaluate("G.cri.map(c=>c.id).join()"))
    # campagna
    pg.evaluate("G.tot.L=2e5");pg.evaluate("for(let i=0;i<2*1440;i++)step()");print('camp',pg.evaluate("JSON.stringify(G.camp)"))
    pg.evaluate("G.camp.d={};for(let i=0;i<8;i++)G.camp.d[i]=1;G.camp.ch=8;campTick()");print('end modal',pg.evaluate("!document.querySelector('#modal').hidden"));pg.evaluate("document.querySelector('[data-a=campend]').click()");print('end',pg.evaluate("G.camp.end"),pg.evaluate("G.trophy"))
    for tab in ['ana','serv','obj']:
        pg.click('#tab-'+tab);pg.wait_for_timeout(300)
    pg.click('#tab-ana');pg.wait_for_timeout(300);t=pg.inner_text('body');print('cards',['Crisi in corso' in t,'Rivali reali' in t]);pg.click('#tab-serv');t=pg.inner_text('body');print('pe card','Morale e formazione' in t);pg.click('#tab-obj');print('camp','Campagna' in pg.inner_text('body'))
    print('NaN',pg.evaluate("JSON.stringify(G).includes('NaN')"),errs)
