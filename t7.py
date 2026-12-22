import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page()
    pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
    pg.goto(BSU+'benzinaio-simulator.html'); pg.wait_for_timeout(300)
    pg.click('[data-a=newmag]'); pg.click('[data-a=wscen][data-id=major]'); pg.click('#wnext'); pg.fill('#cname','Atlas'); pg.click('#wnext'); pg.click('#wnext'); pg.wait_for_timeout(500)
    pg.evaluate("G.speed=0")
    r=pg.evaluate("""()=>{const out=[];
      for(const s of G.sites)if(s.type==='refinery'){s.autoCrude=true;s.autoSell=true}
      const r1=G.sites.find(s=>s.type==='refinery');
      for(let d=0;d<12;d++){for(let i=0;i<1440;i++)step();
        out.push({d,crude:Math.round((r1.inv['cr:'+r1.feed]||0)/159),tot:Math.round(siteTot(r1)/1e6),cash:Math.round(G.cash/1e6),ships:G.ships.length,lastRun:Math.round((r1.lastRun||0)/159),margin:refineryMargin(r1).toFixed(2),rev:Math.round(G.fin.rev/1e3)})}
      return out}""")
    for x in r: print(x)
    b.close()
