import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
import json
from playwright.sync_api import sync_playwright
errs=[]
LJS=open(os.environ.get('LEAFLET_DIST','/tmp/lf/node_modules/leaflet/dist').rstrip('/')+'/leaflet.js').read()
LCSS=open(os.environ.get('LEAFLET_DIST','/tmp/lf/node_modules/leaflet/dist').rstrip('/')+'/leaflet.css').read()
def route(r):
    u=r.request.url
    if u.startswith('file:'): return r.continue_()
    if 'leaflet.min.js' in u: return r.fulfill(body=LJS,content_type='application/javascript')
    if 'leaflet.min.css' in u: return r.fulfill(body=LCSS,content_type='text/css')
    if 'overpass' in u:
        body=json.dumps({'elements':[{'type':'node','lat':45.4655,'lon':9.1912,'tags':{'amenity':'fuel','brand':'Shell','name':'Shell Duomo'}},{'type':'node','lat':45.4600,'lon':9.1850,'tags':{'amenity':'fuel','brand':'Q8'}},{'type':'node','lat':45.4700,'lon':9.2000,'tags':{'amenity':'fuel','name':'Pompa locale'}}]})
        return r.fulfill(body=body,content_type='application/json',headers={'access-control-allow-origin':'*'})
    return r.abort()
with sync_playwright() as p:
    b=p.chromium.launch()
    pg=b.new_page(viewport={'width':1280,'height':800})
    pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)))
    pg.on('console',lambda m:errs.append('CONSOLE '+m.text) if m.type=='error' and 'net::' not in m.text and 'Failed to load' not in m.text else None)
    pg.route('**/*',route)
    pg.goto(BSU+'benzinaio-simulator.html'); pg.wait_for_timeout(500)
    pg.click('[data-a=newst]'); pg.wait_for_timeout(1200)
    pg.screenshot(path='/tmp/p_w1.png')
    print(pg.inner_text('#wreal'))
    pg.click('#wnext'); pg.wait_for_timeout(200)
    pg.click('[data-a=wbrand][data-id=white]')
    pg.click('#wnext'); pg.wait_for_timeout(200)
    pg.fill('#wname','Pompa del Duomo')
    pg.click('#wnext'); pg.wait_for_timeout(200); pg.screenshot(path='/tmp/p_w4.png')
    pg.click('#wnext'); pg.wait_for_timeout(800)
    print(pg.evaluate("activeSt().comps.map(c=>c.n+':'+c.b)"))
    pg.click('#tab-mappa'); pg.wait_for_timeout(1500); pg.screenshot(path='/tmp/p_map.png')
    # buy station via map click
    pg.click('[data-a=mapbuy]'); pg.wait_for_timeout(200)
    pg.mouse.click(500,400); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/p_buy.png')
    pg.click('[data-a=nbgo]'); pg.wait_for_timeout(300)
    print('stations',pg.evaluate("G.stations.length"))
    # quote/order tab, white pump
    pg.click('#tab-serb'); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/p_serb.png')
    # mod
    pg.click('#tab-mod'); pg.wait_for_timeout(200); pg.click('[data-a=modex]'); pg.click('[data-a=modapply]'); pg.wait_for_timeout(300)
    print('brands nova',pg.evaluate("!!BR.nova"),'e85',pg.evaluate("!!FU.e85"))
    pg.screenshot(path='/tmp/p_mod.png')
    # servizi
    pg.click('#tab-serv'); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/p_serv.png')
    pg.click('[data-a=upg][data-i="0"]'); pg.wait_for_timeout(200)
    print('pumps',pg.evaluate("activeSt().pumps"))
    # home flow
    pg.click('#top [data-a=gohome]'); pg.wait_for_timeout(200); pg.screenshot(path='/tmp/p_homeask.png')
    pg.click('[data-a=myes]'); pg.wait_for_timeout(300)
    print('home visible',pg.evaluate("!document.getElementById('home').hidden"), 'cont',pg.evaluate("!document.getElementById('continueBtn').hidden"))
    pg.click('[data-a=cont]'); pg.wait_for_timeout(500)
    print('loaded',pg.evaluate("G.stations.length+' '+G.mode"))
    print('ERRS',errs[:10])
    b.close()
