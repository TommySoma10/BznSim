import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
import sys
scen=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route("**/overpass**",lambda r:r.abort())
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Diventa un magnate');pg.wait_for_timeout(600)
    pg.evaluate(f"W.co.scen='{scen}'");pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1500)
    pg.evaluate("G.sumMode='off';G.speed=0;G.bk={mode:'off',every:30,last:0,n:0};G.sites.forEach(s=>{if(s.type==='refinery'){s.autoCrude=1;s.autoSell=1}})")
    for y in range(3):
        for q in range(4):
            pg.evaluate("for(let i=0;i<91*1440;i++)step()")
        print(scen,'anno',y+1,pg.evaluate("({nw:Math.round(netWorth()/1e6),cash:Math.round(G.cash/1e6),camp:G.camp&&G.camp.ch,crises:(G.cri||[]).length,crisAll:G.criN||0,rep:Math.round(G.co.rep),nan:JSON.stringify(G).includes('NaN')})"),errs[:2],flush=True)
