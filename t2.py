import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
import json
from playwright.sync_api import sync_playwright
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch()
    pg=b.new_page(viewport={'width':1280,'height':800})
    pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)))
    pg.on('console',lambda m:errs.append('CONSOLE '+m.text) if m.type=='error' and 'net::' not in m.text and 'Failed to load' not in m.text else None)
    pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
    pg.goto(BSU+'benzinaio-simulator.html'); pg.wait_for_timeout(300)
    pg.click('[data-a=newst]'); 
    for i in range(4): pg.click('#wnext'); pg.wait_for_timeout(100)
    pg.wait_for_timeout(500)
    pg.evaluate("G.speed=2")
    pg.wait_for_timeout(9000)
    pg.screenshot(path='/tmp/s_arc2.png')
    # tap test: tap any filling car
    n=pg.evaluate("""()=>{const st=activeSt();let t=0;for(const c of st.cars)if(c.state==='fill'){tapCar(st,c);t++}return [t,st.cars.length,st.day.perfect,st.day.served]}""")
    print('tap',n)
    print('ERRS',errs[:10])
    b.close()
