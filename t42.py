import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
    for i in range(4):pg.click('#wnext');pg.wait_for_timeout(200)
    pg.evaluate("G.sumMode='off';G.speed=0;G.bk={mode:'off',every:30,last:0,n:0};G.cash=1e6")
    pg.evaluate("{const st=activeSt();addFuel(st,'b98',.35);addFuel(st,'b100',.35);stRates(st)}")
    print(pg.evaluate("(()=>{const st=activeSt();return [st.fuels.join(),fuelName(st,'b100'),st.prices.b100,st.prices.b98,st.prices.b95,(st.rates.b100*60*24).toFixed(0),(st.rates.b98*60*24).toFixed(0),(st.rates.b95*60*24).toFixed(0)].join(' | ')})()"))
    pg.evaluate("window.S={};for(let i=0;i<10*1440;i++){step();if(i%1440===1439){for(const f in activeSt().day.L)S[f]=(S[f]||0)+activeSt().day.L[f]}}")
    print(pg.evaluate("JSON.stringify(Object.fromEntries(['b95','b98','b100'].map(f=>[f,Math.round(activeSt().day.L[f]||0)])))"), pg.evaluate("[activeSt().tanks.b100.vol|0,activeSt().tanks.b100.cost.toFixed(3)].join()"))
    print('card',pg.evaluate("addCard(activeSt()).includes('Benzina 100')"),'NaN',pg.evaluate("JSON.stringify(G).includes('NaN')"),errs)
