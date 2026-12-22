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
    pg.evaluate("for(let i=0;i<40*1440;i++)step()")
    pg.evaluate("""window.CS={};let v=G.cash;Object.defineProperty(G,'cash',{get(){return v},set(n){const d=n-v;v=n;const st=(new Error().stack||'').split('\\n').slice(2,5).map(x=>(x.trim().match(/at (\\S+)/)||[0,'?'])[1]).join('<');CS[st]=(CS[st]||0)+d},configurable:true});0""")
    nw0=pg.evaluate("netWorth()")
    pg.evaluate("for(let i=0;i<30*1440;i++)step()")
    print('NW delta M',round((pg.evaluate("netWorth()")-nw0)/1e6,1))
    print(pg.evaluate("JSON.stringify(Object.entries(CS).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,12).map(([k,v])=>[k,Math.round(v/1e3)]))"))
