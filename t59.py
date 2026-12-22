import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page()
    pg.route("**/overpass**",lambda r:r.abort())
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Diventa un magnate');pg.wait_for_timeout(600)
    pg.evaluate("W.co.scen='major'");pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1500)
    pg.evaluate("G.sumMode='off';G.speed=0;G.bk={mode:'off',every:30,last:0,n:0}")
    pg.evaluate("for(let i=0;i<15*1440;i++)step()")
    print(pg.evaluate("""(()=>{const s=G.sites.find(x=>x.type==='refinery');s.autoCrude=0;s.autoSell=0;const out={};
      let n0=netWorth();const r=buyCrude(s,'brent',1e6);out.buy=[r.ok,Math.round((netWorth()-n0)/1e3)];
      // fast arrive
      G.ships.forEach(x=>x.eta=G.t);n0=netWorth();processShips();out.arrive=Math.round((netWorth()-n0)/1e3);
      n0=netWorth();const c0=G.cash;s.lastRun=0;const inv0=s.inv['cr:brent']||0;runRefinery(s);out.run=[Math.round((netWorth()-n0)/1e3),Math.round(s.lastRun/159/1e3)+' kbbl',Math.round((G.cash-c0)/1e3)];
      n0=netWorth();let tp=0;for(const k of Object.keys(s.inv))if(k.startsWith('c:')&&s.inv[k]>0){const L=s.inv[k]*.1;const r=marketSell(s,k,L);if(r.ok)tp+=r.prof}out.sell=[Math.round((netWorth()-n0)/1e3),Math.round(tp/1e3)];
      return JSON.stringify(out)})()"""))
