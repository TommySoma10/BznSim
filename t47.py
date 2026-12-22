import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
import sys
diff=sys.argv[1]; plan=sys.argv[2]
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
    for i in range(4):pg.click('#wnext');pg.wait_for_timeout(150)
    pg.evaluate("G.sumMode='off';G.speed=0;G.bk={mode:'off',every:30,last:0,n:0};G.diff='%s'"%diff)
    if plan=='ev':
        pg.evaluate("{const st=activeSt();G.cash+=4e5;addCharger(st,'dc150');stRates(st)}")
    if plan=='shop':
        pg.evaluate("{const st=activeSt();G.cash+=4e5;st.shop=Math.max(st.shop,2);st.staff.att=1;st.staff.clean=1;stRates(st)}")
    if plan=='prem':
        pg.evaluate("{const st=activeSt();G.cash+=4e5;addFuel(st,'b98',.5);st.addPre=2;stRates(st)}")
    if plan=='rich':
        pg.evaluate("{const st=activeSt();G.cash+=4e5;addFuel(st,'b98',.5);st.addPre=2;st.shop=Math.max(st.shop,2);addCharger(st,'dc150');st.staff.att=1;st.staff.clean=1;stRates(st)}")
    c0=pg.evaluate("G.cash")
    out=[]
    for m in range(12):
        pg.evaluate("for(let i=0;i<30*1440;i++)step()")
        out.append(pg.evaluate("[Math.round(G.cash-%f),Math.round(netWorth()),G.camp?G.camp.ch:0,(G.cri||[]).length,Math.round(MET.rep.f())]"%c0))
    print(diff,plan,[o[0]//1000 for o in out],'NW',out[-1][1]//1000,'camp',out[-1][2],'rep',out[-1][4],errs)
