import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
    for i in range(4):
        pg.click('#wnext');pg.wait_for_timeout(250)
    pg.wait_for_timeout(400)
    r=pg.evaluate("""(()=>{G.sumMode='off';const out=[];const st=G.stations[0];
     for(let y=0;y<2;y++){const c0=netWorth();for(let i=0;i<365*1440;i++)step();out.push({y,nw:Math.round(netWorth()-c0),cash:Math.round(G.cash),debt:Math.round(G.debt),obj:Object.keys(G.obj||{}).length,ch:G.chDone||0,L:Math.round(G.tot.L),rep:Math.round(st.rep),lost:st.last.lost,wx:G.wx&&JSON.stringify(G.wx),ev:G.M.eff.length,inc:0})}
     return out})()""")
    for x in r:print(x)
    print(pg.evaluate("[G.stations[0].fuels.map(f=>[f,G.stations[0].tanks[f].vol|0])]"),errs)
