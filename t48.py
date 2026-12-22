import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page()
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
    for i in range(4):pg.click('#wnext');pg.wait_for_timeout(150)
    pg.evaluate("G.sumMode='off';G.speed=0;G.bk={mode:'off',every:30,last:0,n:0};G.cash+=4e5;{const st=activeSt();addFuel(st,'b98',.5);st.addPre=2;addFuel(st,'b100',.5);stRates(st)}")
    print('costs',pg.evaluate("[CHGR.dc150.cost*C[activeSt().cc].pi,CHGR.ac.cost,activeSt().shop,JSON.stringify(typeof SHOPUP!=='undefined'?1:0)].join()"))
    pg.evaluate("for(let i=0;i<90*1440;i++)step()")
    print(pg.evaluate("(()=>{const R=G.rep.slice(-60),o={};for(const d of R)for(const f in d.L){o[f]=o[f]||[0,0];o[f][0]+=d.L[f];o[f][1]+=(d.mgf||{})[f]||0}return JSON.stringify(Object.fromEntries(Object.entries(o).map(([f,[L,m]])=>[f,[Math.round(L),Math.round(m),(m/L).toFixed(3)]])))})()"))
    print('fines',pg.evaluate("JSON.stringify(G.reg)"),'prices',pg.evaluate("JSON.stringify(activeSt().prices)"),'avg',pg.evaluate("['b95','b98','b100'].map(k=>avgComp(activeSt(),k).toFixed(3)).join()"))
