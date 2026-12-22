import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for d in ['easy','normal','hard']:
        pg=b.new_page();pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(300)
        pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1200)
        for i in range(4):pg.click('#wnext');pg.wait_for_timeout(150)
        print(d,pg.evaluate("""(d)=>{G.sumMode='off';G.diff=d;const c0=G.cash;for(let i=0;i<60*1440;i++)step();const R=G.rep.slice(-60);let L=0,rev=0,cg=0,sh=0;for(const r of R){for(const f in r.L)L+=r.L[f];rev+=r.rev;cg+=r.cogs;sh+=r.shopM||0}
        return [Math.round(L),Math.round((rev-cg)/L*1000)/1000,Math.round(sh),Math.round(G.cash-c0)]}""",d));pg.close()
