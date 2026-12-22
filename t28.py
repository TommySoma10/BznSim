import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
import sys,time
from playwright.sync_api import sync_playwright
mode=sys.argv[1];yrs=int(sys.argv[2])
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    if mode=='s':
        pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
        for i in range(4):
            pg.click('#wnext');pg.wait_for_timeout(250)
    else:
        pg.click('text=Diventa un magnate');pg.wait_for_timeout(600)
        pg.click('#wnext');pg.fill('#cname','Nordvia');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(800)
    pg.wait_for_timeout(300);pg.evaluate("G.sumMode='off'")
    t0=time.time()
    for y in range(yrs):
        r=pg.evaluate("""(()=>{const nw0=netWorth(),c0=G.cash;for(let i=0;i<365*1440;i++)step();
          return {nw:Math.round(netWorth()),dnw:Math.round(netWorth()-nw0),cash:Math.round(G.cash),debt:Math.round(G.debt),st:G.stations.length,obj:Object.keys(G.obj||{}).length,chDone:G.chDone||0,brent:Math.round(G.M.brent),ev:G.M.eff.length,wear:G.sites.filter(s=>s.type==='refinery').map(s=>Math.round(s.wear||0)),rep:Math.round(G.stations.reduce((a,s)=>a+s.rep,0)/G.stations.length),ipo:!!G.ipo,acq:G.acqN||0}})()""")
        print(y+1,r,round(time.time()-t0),'s',flush=True)
    print('NaN',pg.evaluate("JSON.stringify(G).includes('NaN')"),'size KB',pg.evaluate("Math.round(JSON.stringify(G,slReplacer).length/1024)"),errs)
