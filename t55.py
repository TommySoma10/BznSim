import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
import sys
scen=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page()
    pg.route("**/overpass**",lambda r:r.abort())
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Diventa un magnate');pg.wait_for_timeout(600)
    pg.evaluate("W.co.scen='%s'"%scen);pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1500)
    pg.evaluate("G.sumMode='off';G.speed=0;G.bk={mode:'off',every:30,last:0,n:0}")
    pg.evaluate("for(let i=0;i<60*1440;i++)step()")
    print(scen,pg.evaluate("""(()=>{const R=G.rep.slice(-30);let rev=0,cg=0,sh=0;for(const d of R){rev+=d.rev;cg+=d.cogs;sh+=d.shopM||0}
     const op=G.stations.reduce((a,s)=>a+stOpexTot(s),0)*30;return JSON.stringify({n:G.stations.length,rev30:Math.round(rev/1e3),margin30:Math.round((rev-cg)/1e3),shop30:Math.round(sh/1e3),opex30:Math.round(op/1e3),net30k:Math.round((rev-cg+sh-op)/1e3),perStationNet_yr:Math.round((rev-cg+sh-op)/Math.max(1,G.stations.length)*12/1e3),supply:G.stations.map(s=>s.sup&&s.sup.b95).slice(0,3)})})()"""))
