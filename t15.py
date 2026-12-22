import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(600)
    pg.select_option('#wcc','GR');pg.wait_for_timeout(500)
    print('brand tiles',pg.locator('[data-a=wbrand]').count(),pg.evaluate('W.brand'),pg.evaluate('W.lat'))
    for i in range(4):
        pg.click('#wnext');pg.wait_for_timeout(250)
    pg.wait_for_timeout(600);pg.evaluate("G.speed=5");pg.wait_for_timeout(8000)
    st=pg.evaluate('({cc:G.stations[0].cc,px:G.stations[0].prices,comps:G.stations[0].comps.length,L:G.stations[0].day.L})');print(st,errs)
    pg.click('#tab-rank');pg.wait_for_timeout(300);print(pg.inner_text('#view-main')[:300])
