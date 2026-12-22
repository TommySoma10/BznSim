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
    snap="""()=>{const inv=G.sites.reduce((a,s)=>a+Object.entries(s.inv).reduce((x,[k,v])=>x+v*(s.cost[k]||0),0),0);return {cash:G.cash,debt:G.debt,sv:G.sites.reduce((a,s)=>a+s.val*.8,0),inv,ships:G.ships.reduce((a,x)=>a+x.L*x.uc,0),st:G.stations.reduce((a,s)=>a+s.val*.85+Object.values(s.tanks).reduce((x,t)=>x+t.vol*t.cost,0),0),gift:typeof giftLiab==='function'?giftLiab():0,nw:netWorth()}}"""
    pg.evaluate("for(let i=0;i<40*1440;i++)step()")
    a=pg.evaluate(snap)
    for m in range(3):
        pg.evaluate("for(let i=0;i<30*1440;i++)step()")
        c=pg.evaluate(snap);print({k:round((c[k]-a[k])/1e6,1) for k in c});a=c
