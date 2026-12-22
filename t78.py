import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':1000,'height':760});pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    ctx.route("http**://**",lambda r:r.abort())
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(500)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
    pg.click('text=Mappe offline');pg.wait_for_timeout(500);print(pg.inner_text('#modal')[:260].replace('\n',' | '))
    pg.click('#tcclr');pg.wait_for_timeout(300);print(pg.inner_text('#tcst'));print(errs)
