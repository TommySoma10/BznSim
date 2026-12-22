import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':800})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(500)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
    print('leaflet',pg.evaluate('typeof L'),pg.locator('.leaflet-container').count(),pg.locator('.leaflet-marker-icon').count(),pg.locator('.tilewarn').count())
    pg.screenshot(path='/tmp/map1.png');print(errs)
