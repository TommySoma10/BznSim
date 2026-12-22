import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':393,'height':852},has_touch=True)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(BSU+'benzinaio-simulator-iphone.html');pg.wait_for_timeout(400)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(500)
    for i in range(4):
        pg.click('#wnext');pg.wait_for_timeout(250)
    pg.wait_for_timeout(600)
    pg.evaluate("G.sumMode='off'");pg.evaluate("G.speed=5");pg.wait_for_timeout(25000)
    for t in ['rank','rep','serv']:
        pg.click('#tab-'+t);pg.wait_for_timeout(400)
        print(t,pg.evaluate("document.documentElement.scrollWidth>innerWidth+2"))
    pg.screenshot(path='/tmp/z_ph.png')
    print('NaN',pg.evaluate("JSON.stringify(G).includes('NaN')||/null/.test(String(G.cash))"),errs)
