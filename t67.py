import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();errs=[]
    for mode in ['mag','st']:
        pg=b.new_page(viewport={'width':390,'height':800});pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.route("**/overpass**",lambda r:r.abort())
        pg.goto(BSU+'benzinaio-simulator-iphone.html');pg.wait_for_timeout(400)
        if mode=='mag':
            pg.click('[data-a=newmag]');pg.wait_for_timeout(600);pg.click('[data-a=wscen][data-id=major]');pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext')
        else:
            pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
            for _ in range(4):pg.click('#wnext');pg.wait_for_timeout(200)
        pg.wait_for_timeout(1500);pg.evaluate("G.sumMode='off';G.speed=0")
        bad=[]
        for t in pg.evaluate("[...document.querySelectorAll('[id^=tab-]')].map(e=>e.id.slice(4))"):
            try:
                pg.click('#tab-'+t,timeout=2000);pg.wait_for_timeout(250)
                w=pg.evaluate("document.documentElement.scrollWidth-innerWidth")
                if w>1:bad.append((t,w))
            except Exception as e:bad.append((t,'click'))
        print(mode,pg.evaluate("G.mode"),'overflow:',bad)
    print(errs[:3])
