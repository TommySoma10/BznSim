import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys,json;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
# Lite / PWA: service worker, cache, avvio offline, nessuna richiesta di rete, tasto Home ovunque, iPad orizzontale. Serve il server su :8765 (lo avvia runtests.py).
ok=True
def chk(n,c,extra=''):
    global ok;ok&=bool(c);print(('PASS' if c else 'FAIL'),n,extra)
URL='http://localhost:8765/'
with sync_playwright() as p:
    b=p.chromium.launch()
    # iPad Air orizzontale (1180x820), touch
    ctx=b.new_context(viewport={'width':1180,'height':820},has_touch=True,is_mobile=False,service_workers='allow');pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    ext=[]
    ctx.route('**/*',lambda r:(r.continue_() if r.request.url.startswith(('http://localhost','data:','blob:')) else (ext.append(r.request.url),r.abort())))
    pg.goto(URL);pg.wait_for_timeout(2500)
    chk('service worker attivo',pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>!!(r&&r.active))"))
    names=pg.evaluate("caches.keys().then(async ks=>{const o={};for(const k of ks){o[k]=(await (await caches.open(k)).keys()).map(r=>new URL(r.url).pathname)}return o})")
    allc=sorted({x for v in names.values() for x in v})
    chk('cache precarica pagina, manifest e icone',all(x in allc for x in ['/','/index.html','/manifest.webmanifest','/icon-180.png','/icon-192.png','/icon-512.png','/icon-maskable-512.png']),str(allc))
    man=ctx.request.get(URL+'manifest.webmanifest').json()
    chk('manifest: standalone, start_url, orientamento libero, icone',man['display']=='standalone' and man['start_url']=='.' and man['orientation']=='any' and len(man['icons'])>=2,str([i['sizes']+i['purpose'] for i in man['icons']]))
    okicons=[(lambda r:r.ok and 'png' in r.headers.get('content-type',''))(ctx.request.get(URL+u)) for u in ['icon-180.png','icon-192.png','icon-512.png','icon-maskable-512.png']]
    chk('icone raggiungibili (PNG)',all(okicons))
    chk('meta iOS (apple-touch-icon, web-app-capable, viewport-fit)',pg.evaluate("!!document.querySelector('link[rel=apple-touch-icon]')&&document.querySelector('meta[name=apple-mobile-web-app-capable]').content==='yes'&&/viewport-fit=cover/.test(document.querySelector('meta[name=viewport]').content)"))
    ctx.set_offline(True)
    for i in range(2):pg.reload();pg.wait_for_timeout(1200)
    chk('ricarica offline (2 volte)',pg.title()=='Benzinaio Lite',pg.title())
    # nuova pagina offline (come aprire l'app dalla Home) 
    pg2=ctx.new_page();pg2.goto(URL);pg2.wait_for_timeout(1000);chk('apertura offline in nuova scheda',pg2.title()=='Benzinaio Lite');pg2.close()
    def noover(tag):
        r=pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1");chk('nessun overflow orizzontale: '+tag,r)
    def home(tag):
        r=pg.evaluate("[...document.querySelectorAll('[data-a=gohome]')].some(e=>e.offsetParent!==null)");chk('tasto Home visibile: '+tag,r)
    noover('home iPad')
    pg.click('[data-a=newst]');pg.wait_for_timeout(1200);home('wizard stazione');noover('wizard stazione')
    chk('wizard: nessun campo ricerca indirizzo / tasto di rete',pg.evaluate("!document.querySelector('#waddr,[data-a=waddr],[data-a=wpick],[data-a=nettest],[data-a=mmfetch],[data-a=elev]')"))
    for i in range(4):pg.click('#wnext');pg.wait_for_timeout(250)
    pg.evaluate("G.sumMode='off';G.speed=0")
    tabs=pg.evaluate("[...document.querySelectorAll('#tabs button')].filter(b=>b.offsetParent).map(b=>b.id)")
    bad=[]
    for t in tabs:
        pg.evaluate("document.getElementById('modal').hidden=true");pg.click('#'+t);pg.wait_for_timeout(300)
        if not pg.evaluate("[...document.querySelectorAll('[data-a=gohome]')].some(e=>e.offsetParent!==null)"):bad.append(t+':home')
        if not pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"):bad.append(t+':overflow')
        if pg.evaluate("!!document.querySelector('[data-a=waddr],[data-a=gaddr],[data-a=nettest],[data-a=mmfetch],[data-a=elev],[data-ch=ttkey],[data-a=euretry],[data-a=euzoom]')"):bad.append(t+':rete')
    chk('stazione, tutte le schede (%d): Home, overflow, tasti di rete'%len(tabs),not bad,str(bad))
    for i in range(20):pg.evaluate("for(let d=0;d<1440;d++)step()")
    chk('20 giorni giocati offline',pg.evaluate("G.t>1440*19"),'cassa '+str(pg.evaluate("Math.round(G.cash)")))
    pg.click('[data-a=gohome]:visible');pg.click('[data-a=myes]');pg.wait_for_timeout(300)
    pg.click('[data-a=newmag]');pg.wait_for_timeout(500);home('wizard magnate')
    pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1500)
    pg.evaluate("G.sumMode='off';G.speed=0")
    tabs=pg.evaluate("[...document.querySelectorAll('#tabs button')].filter(b=>b.offsetParent).map(b=>b.id)");bad=[]
    for t in tabs:
        pg.evaluate("document.getElementById('modal').hidden=true");pg.click('#'+t);pg.wait_for_timeout(350)
        if not pg.evaluate("[...document.querySelectorAll('[data-a=gohome]')].some(e=>e.offsetParent!==null)"):bad.append(t+':home')
        if not pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"):bad.append(t+':overflow')
        if pg.evaluate("!!document.querySelector('[data-a=waddr],[data-a=gaddr],[data-a=nettest],[data-a=mmfetch],[data-a=elev],[data-ch=ttkey],[data-a=euretry],[data-a=euzoom],[data-a=bsgeo],[data-a=sitemove]')"):bad.append(t+':rete')
    chk('magnate, tutte le schede (%d)'%len(tabs),not bad,str(bad))
    for i in range(60):pg.evaluate("for(let d=0;d<1440;d++)step()")
    chk('60 giorni da magnate offline senza NaN',pg.evaluate("!JSON.stringify(G).includes('NaN')"))
    chk('nessuna richiesta esterna tentata',len(ext)==0,str(ext[:5]))
    chk('nessun errore di pagina',not errs,str(errs[:3]))
print('ESITO t82:','PASS' if ok else 'FAIL');sys.exit(0 if ok else 1)
