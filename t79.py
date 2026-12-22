import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
import base64
PNG=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==')
seen=set()
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':1000,'height':800});pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    def tiles(r):
        seen.add(r.request.url);r.fulfill(status=200,body=PNG,content_type='image/png',headers={'access-control-allow-origin':'*'})
    ctx.route("**/server.arcgisonline.com/**",tiles);ctx.route("**/overpass**",lambda r:r.abort())
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(500)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
    pg.click('text=Mappe offline');pg.wait_for_timeout(400)
    pg.select_option('#tc_a','r:Valle d\'Aosta');pg.select_option('#tc_z','11');pg.wait_for_timeout(300);print(pg.inner_text('#tcest'))
    pg.select_option('#tc_a','r:Lombardia');pg.select_option('#tc_z','13');pg.wait_for_timeout(300);print('Lombardia z13:',pg.inner_text('#tcest'))
    pg.select_option('#tc_a','r:Valle d\'Aosta');pg.select_option('#tc_z','11');pg.wait_for_timeout(200);seen.clear();pg.click('#tcgo')
    pg.wait_for_function("document.querySelector('#tcst').textContent.startsWith('Fatto:')",timeout=120000);print(pg.inner_text('#tcst'),'| zoom richiesti',sorted({int(u.split('/tile/')[1].split('/')[0]) for u in seen}),'| db',pg.evaluate("TC.count()"),errs)
