import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
    for i in range(4):
        pg.click('#wnext');pg.wait_for_timeout(250)
    print(pg.evaluate("""(()=>{G.sumMode='off';const st=G.stations[0];for(const f of st.fuels)st.prices[f]*=.9;let hit=0;
     for(let i=0;i<30;i++){dailyComp();if(st.comps.some(o=>o.rx&&o.rx.d>0))hit++;updateComps(st)}
     return 'rx giorni attivi '+hit+' avg '+st.comps.map(o=>o.px.b95).join(',')+' NaN:'+JSON.stringify(G).includes('NaN')})()"""),errs)
