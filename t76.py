import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
import base64
PNG=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==')
hits={'n':0}
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':1100,'height':800});pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    def tiles(r):
        hits['n']+=1;r.fulfill(status=200,body=PNG,content_type='image/png',headers={'access-control-allow-origin':'*'})
    ctx.route("**/server.arcgisonline.com/**",tiles);ctx.route("**/overpass**",lambda r:r.abort())
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(500)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
    pg.wait_for_timeout(2500);print('tile online serviti',hits['n'])
    print('db count',pg.evaluate("TC.count()"))
    pg.screenshot(path='/tmp/claude-0/offl/m_online.png')
    # offline: niente rete
    ctx.unroute("**/server.arcgisonline.com/**");ctx.route("**/server.arcgisonline.com/**",lambda r:r.abort())
    ctx.set_offline(True)
    pg2=ctx.new_page();errs2=[];pg2.on('pageerror',lambda e:errs2.append(str(e)))
    pg2.goto(BSU+'benzinaio-simulator.html');pg2.wait_for_timeout(500)
    pg2.click('text=Gestisci il tuo distributore');pg2.wait_for_timeout(2500)
    print('offline: mappa presente',pg2.evaluate("!!document.querySelector('.leaflet-container')"),'tile img da cache',pg2.evaluate("[...document.querySelectorAll('.leaflet-tile-loaded')].length"))
    pg2.screenshot(path='/tmp/claude-0/offl/m_offline.png');print(errs,errs2)
