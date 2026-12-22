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
    pg.evaluate("{const st=activeSt();addFuel(st,'b98',.35);addFuel(st,'b100',.35);stRates(st);for(const f of ['b95','b98','b100']){st.tanks[f].vol=st.tanks[f].cap*.9;st.reord[f].on=false}}")
    v0=pg.evaluate("(()=>{const t=activeSt().tanks;return ['b95','b98','b100'].map(f=>t[f].vol)})()")
    pg.evaluate("for(let i=0;i<7*1440;i++)step()")
    v1=pg.evaluate("(()=>{const t=activeSt().tanks;return ['b95','b98','b100'].map(f=>t[f].vol)})()")
    print([round((a-b)/7) for a,b in zip(v0,v1)],errs)
