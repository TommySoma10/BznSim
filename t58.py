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
    pg.evaluate("for(let i=0;i<120*1440;i++)step()")
    print(pg.evaluate("JSON.stringify(G.sites.filter(s=>s.type==='refinery').map(s=>({n:s.name,cap:s.cap,tot:siteTot(s),inb:inboundTo(s),crude:s.inv['cr:'+s.feed],util:s.util,down:s.down,eff:typeof refEff==='function'?refEff(s):1,fails:s.fails})))"))
    print(pg.evaluate("G.log.filter(l=>/urgenza|pieno|guasto|fermata|incidente|revisione|rallent/i.test(l.m)).slice(0,12).map(l=>l.m.slice(0,110)).join('\\n')"))
    print(pg.evaluate("JSON.stringify(G.fin.hist.slice(-4).map(h=>({m:h.m,rev:Math.round(h.rev/1e6),cogs:Math.round(h.cogs/1e6),opex:Math.round(h.opex/1e6),other:Math.round(h.other/1e6),profit:Math.round(h.profit/1e6)})))"))
