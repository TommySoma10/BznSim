import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
    b=p.chromium.launch()
    for d in ['easy','normal','hard']:
        r=[]
        for k in range(2):
            pg=b.new_page();pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(300)
            pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1200)
            for i in range(4):pg.click('#wnext');pg.wait_for_timeout(150)
            r.append(pg.evaluate("""(d)=>{G.sumMode='off';G.diff=d;const n0=netWorth(),c0=G.cash,t0=JSON.stringify(G.tot||{}).length;for(let i=0;i<365*1440;i++)step();const f=G.fin;return [Math.round(netWorth()-n0),Math.round(G.cash-c0)]}""",d));pg.close()
        print(d,r)
