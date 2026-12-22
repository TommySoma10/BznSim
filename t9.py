import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page()
    pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
    pg.goto(BSU+'benzinaio-simulator.html'); pg.wait_for_timeout(300)
    pg.click('[data-a=newmag]'); pg.click('[data-a=wscen][data-id=major]'); pg.click('#wnext'); pg.fill('#cname','Atlas'); pg.click('#wnext'); pg.click('#wnext'); pg.wait_for_timeout(400)
    r=pg.evaluate("""()=>{for(const s of G.sites)if(s.type==='refinery'){s.autoCrude=true;s.autoSell=true}
      let dayStats=[];let m0=null;
      for(let d=0;d<75;d++){for(let i=0;i<1440;i++)step(); if(d===44){m0=JSON.parse(JSON.stringify(G.fin))} }
      const h=G.fin.hist.slice(-1)[0];
      // per refinery
      const r1=G.sites.find(s=>s.type==='refinery');
      return {hist:G.fin.hist.map(h=>({m:h.m,rev:Math.round(h.rev/1e6),cogs:Math.round(h.cogs/1e6),opex:Math.round(h.opex/1e6),other:Math.round(h.other/1e6),net:Math.round(h.net/1e6)})),
        inv:Object.fromEntries(Object.entries(r1.inv).map(([k,v])=>[k,Math.round(v/1e3)])),cost:Object.fromEntries(Object.entries(r1.cost).map(([k,v])=>[k,+v.toFixed(3)])),
        prices:Object.fromEntries(Object.keys(r1.inv).map(k=>[k,+keyPrice(k,r1.cc).toFixed(3)]))}}""")
    print(json.dumps(r,indent=0))
    b.close()
