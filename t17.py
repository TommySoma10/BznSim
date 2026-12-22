import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
import json
from playwright.sync_api import sync_playwright
def h(route):
    b=route.request.post_data or ''
    if 'highway' in b:
        els=[{"type":"way","tags":{"highway":"service"}},{"type":"way","tags":{"highway":"motorway","ref":"A4"}}]
        route.fulfill(status=200,content_type='application/json',body=json.dumps({"elements":els}))
    else: route.fulfill(status=200,content_type='application/json',body=json.dumps({"elements":[]}))
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/overpass-api.de/**',h)
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
    print(pg.inner_text('#wroadnote'),'| W.road=',pg.evaluate('W.road'))
    pg.click('text=Diventa un magnate') if False else None
    print(errs)
