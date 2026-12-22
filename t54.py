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
    pg.evaluate("G.sumMode='off';G.speed=0;G.bk={mode:'off',every:30,last:0,n:0};G.sites.forEach(s=>{if(s.type==='refinery'){s.autoCrude=1;s.autoSell=1}})")
    pg.evaluate("""window.ST={prof:0,L:0,rev:0,run:0,opx:0,crude:0};const ms=marketSell;marketSell=function(s,k,L){const r=ms(s,k,L);if(r.ok){ST.prof+=r.prof;}return r};
      const bc=buyCrude;buyCrude=function(s,id,b){const r=bc(s,id,b);return r};const rr=runRefinery;runRefinery=function(s){const a=s.lastRun||0;const c0=G.cash;rr(s);ST.run+=(s.lastRun&&s.lastRun!==a?s.lastRun:0)};0""")
    for m in range(3):
        pg.evaluate("for(let i=0;i<30*1440;i++)step()")
        print(m+1,pg.evaluate("JSON.stringify({profMarketSell:Math.round(ST.prof/1e6*10)/10,bblRun:Math.round(ST.run/159/1e6*10)/10,stock:G.M.stock.IT,px:keyPrice('c:ulsd','IT').toFixed(3),base:compPxL('ulsd','IT').toFixed(3)})"))
    print(pg.evaluate("JSON.stringify(G.sites.filter(s=>s.type==='refinery').map(s=>({n:s.name,wear:s.wear,down:s.down,util:s.util,u:s.u,lastRun:s.lastRun})))"))
