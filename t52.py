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
    print(pg.evaluate("""(()=>{const cc=G.sites.find(s=>s.type==='refinery').cc,o=[];const cr=CR.brent;let v=0;for(const k in cr.y){const kk='c:'+k;const px=keyPrice(kk,cc);v+=cr.y[k]*px*159;o.push(k+':'+cr.y[k]+'@'+px.toFixed(3))}
      const crude=(G.M.brent+cr.diff)/G.M.fx;return JSON.stringify({cc,crudeBbl:crude.toFixed(1),slateBbl:v.toFixed(1),spread:(v-crude).toFixed(1),yields:o.join(' '),yieldSum:Object.values(cr.y).reduce((a,b)=>a+b,0),brent:G.M.brent,fx:G.M.fx})})()"""))
    print(pg.evaluate("JSON.stringify(G.sites.filter(s=>s.type==='refinery').map(s=>({n:s.name,capb:s.capb,util:s.util,feed:s.feed,wear:s.wear,opx:typeof refOpex==='function'?refOpex(s):null})))"))
    pg.evaluate("G.sites.forEach(s=>{if(s.type==='refinery'){s.autoCrude=1;s.autoSell=1}})")
    a=pg.evaluate("[G.cash,JSON.stringify(G.fin)]")
    pg.evaluate("G.sumMode='off';G.speed=0;for(let i=0;i<60*1440;i++)step()")
    c=pg.evaluate("[G.cash,JSON.stringify(G.fin)]")
    import json
    fa,fc=json.loads(a[1]),json.loads(c[1]);print({k:round((fc[k]-fa[k])/1e6,1) for k in fc if isinstance(fc[k],(int,float))},'cash',round((c[0]-a[0])/1e6,1))
    print(pg.evaluate("JSON.stringify(G.sites.filter(s=>s.type==='refinery').map(s=>Object.fromEntries(Object.entries(s.inv).map(([k,v])=>[k,Math.round(v/1000)]))))"))
