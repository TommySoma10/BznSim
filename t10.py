import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={'width':393,'height':852},device_scale_factor=2,is_mobile=True,has_touch=True)
    pg=ctx.new_page()
    pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)))
    pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
    pg.goto(BSU+'benzinaio-simulator-iphone.html'); pg.wait_for_timeout(500)
    pg.screenshot(path='/tmp/i_home.png')
    pg.tap('[data-a=newst]'); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/i_w1.png')
    for i in range(4): pg.tap('#wnext'); pg.wait_for_timeout(150)
    pg.wait_for_timeout(500); pg.evaluate("G.speed=2"); pg.wait_for_timeout(8000)
    pg.screenshot(path='/tmp/i_arc.png')
    pg.tap('#tab-prezzi'); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/i_prezzi.png')
    pg.tap('#tab-serv'); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/i_serv.png')
    print('overflowX', pg.evaluate("document.documentElement.scrollWidth>window.innerWidth"), errs)
    b.close()
