import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page()
    pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
    pg.goto(BSU+'benzinaio-simulator.html'); pg.wait_for_timeout(300)
    pg.click('[data-a=newmag]'); pg.click('[data-a=wscen][data-id=major]'); pg.click('#wnext'); pg.fill('#cname','Atlas'); pg.click('#wnext'); pg.click('#wnext'); pg.wait_for_timeout(400)
    print(pg.evaluate("""()=>{const r=G.sites.find(s=>s.type==='refinery');const o={};for(const c of Object.keys(CR)){r.feed=c;o[c]=+refineryMargin(r).toFixed(2)}
      o.brent=G.M.brent;o.cG=G.M.cG*159;o.cD=G.M.cD*159;return o}"""))
    b.close()
