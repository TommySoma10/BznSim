import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
import json
from playwright.sync_api import sync_playwright
def h(route):
    b=route.request.post_data or ''
    if 'building' in b:
        els=[{"type":"way","tags":{"highway":"primary","lanes":"2","maxspeed":"50","ref":"SS36"}},{"type":"node","tags":{"place":"town"}},{"type":"count","tags":{"total":"420"}},{"type":"count","tags":{"total":"18"}},{"type":"count","tags":{"total":"1"}}]
    else: els=[]
    route.fulfill(status=200,content_type='application/json',body=json.dumps({"elements":els}))
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/overpass-api.de/**',h)
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
    print(pg.inner_text('#wroadnote'),'| tm',pg.evaluate('W.tm'))
    pg.select_option('#wcc','NO');pg.wait_for_timeout(500)
    for i in range(4):
        pg.click('#wnext');pg.wait_for_timeout(250)
    pg.wait_for_timeout(500);pg.evaluate("G.cash=5e6;G.stations[0].road='hwy';G.stations[0].shop=2;stRates(G.stations[0])")
    pg.click('#tab-serv');pg.wait_for_timeout(300)
    pg.select_option('#evt','dc150');pg.click('[data-a=evadd]');pg.click('[data-a=evadd]');pg.wait_for_timeout(200)
    pg.evaluate("const s=G.stations[0];s.mech=3;s.food=1;s.pcfg.push({t:'hgv',nz:1});s.pumps=s.pcfg.length;stRates(s)")
    pg.click('#tab-serv');pg.wait_for_timeout(300)
    print('evc',pg.evaluate('G.stations[0].evc.length'),'tm',pg.evaluate('G.stations[0].tm'))
    pg.click('#tab-arcade');pg.evaluate("G.speed=5");pg.wait_for_timeout(22000)
    d=pg.evaluate("({kwh:G.stations[0].last.kwh,evN:G.stations[0].last.evN,lost:G.stations[0].last.evLost,shop:G.stations[0].last.shop,rep:G.rep&&G.rep.length,cash:G.cash,fleet:fleet('NO',G.t),mix:mixShare('NO','b95')})");print(d)
    pg.click('#tab-rep');pg.wait_for_timeout(500);pg.screenshot(path='/tmp/q_rep.png',full_page=True)
    pg.click('#tab-serv');pg.wait_for_timeout(300);pg.screenshot(path='/tmp/q_serv.png',full_page=True)
    print(errs)
