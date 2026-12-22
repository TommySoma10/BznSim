import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
import json,sys
from playwright.sync_api import sync_playwright
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch()
    pg=b.new_page(viewport={'width':1280,'height':800})
    pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)))
    pg.on('console',lambda m:errs.append('CONSOLE '+m.text) if m.type=='error' and 'net::' not in m.text and 'Failed to load' not in m.text else None)
    pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
    pg.goto(BSU+'benzinaio-simulator.html')
    pg.wait_for_timeout(500)
    pg.screenshot(path='/tmp/s_home.png')
    pg.click('[data-a=newst]'); pg.wait_for_timeout(300)
    pg.screenshot(path='/tmp/s_w1.png')
    pg.click('#wnext'); pg.wait_for_timeout(200); pg.screenshot(path='/tmp/s_w2.png')
    pg.click('#wnext'); pg.wait_for_timeout(200); pg.screenshot(path='/tmp/s_w3.png')
    pg.click('#wnext'); pg.wait_for_timeout(200); pg.screenshot(path='/tmp/s_w4.png')
    pg.click('#wnext'); pg.wait_for_timeout(800)
    pg.evaluate("G.speed=3")
    pg.wait_for_timeout(6000)
    pg.screenshot(path='/tmp/s_arc.png')
    # tabs
    for t in ['prezzi','serb','serv','mappa','merc','fin','mod','arcade']:
        pg.click('#tab-'+t); pg.wait_for_timeout(300); pg.screenshot(path=f'/tmp/s_{t}.png')
    # fast sim
    r=pg.evaluate("""()=>{const st=activeSt();const c0=G.cash;for(let i=0;i<1440*20;i++)step();
      const out={cash:G.cash,nw:netWorth(),day:fmtDate(G.t),brent:G.M.brent,fin:G.fin.hist.slice(-2),
       st:G.stations.map(s=>({L:s.last.L,rev:s.last.rev,cogs:s.last.cogs,lost:s.last.lost,served:s.last.served,rep:s.rep,prices:s.prices,tanks:Object.fromEntries(Object.entries(s.tanks).map(([k,v])=>[k,[Math.round(v.vol),+v.cost.toFixed(3)]])),shares:s.shares,dem:s.demand}))};return out}""")
    print(json.dumps(r,indent=1)[:3500])
    pg.screenshot(path='/tmp/s_after.png')
    print('ERRS',errs[:10])
    b.close()
