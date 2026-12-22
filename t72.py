import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':800});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route("**/overpass**",lambda r:r.abort())
    pg.goto(BSU+'benzinaio-simulator-iphone.html');pg.wait_for_timeout(400)
    pg.click('[data-a=newmag]');pg.wait_for_timeout(500);pg.click('[data-a=wscen][data-id=major]');pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1500)
    pg.evaluate("G.sumMode='off';G.speed=0;SITE.id=G.sites.find(s=>s.type==='refinery').id");pg.click('#tab-siti');pg.wait_for_timeout(300)
    t=pg.inner_text('body');print('cruscotto','Raffineria in sintesi' in t,'Cosa fare ora' in t,'1 · Greggio' in t)
    pg.evaluate("for(let i=0;i<20*1440;i++)step()");pg.click('#tab-siti');pg.wait_for_timeout(200)
    print(pg.inner_text('.goals')[:200].replace('\n',' | ') if pg.locator('.goals').count() else 'nogoals')
    print(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),errs)
    # mod guided new kinds
    pg.click('#tab-mod');pg.wait_for_timeout(200)
    for k,fill in [('comp','#mf_n'),('crude','#mf_n'),('event','#mf_n')]:
        pg.click(f'[data-a=mfKind][data-id={k}]');pg.fill('#mf_n','Prova '+k);pg.click('[data-a=mfAdd]');pg.wait_for_timeout(150)
    print(pg.evaluate("[!!COMP.provacomp,!!CR.provacrude,EVENTS.some(e=>e.n==='Prova event')]"),errs)
    # zone on map
    pg.evaluate("zAdd({label:'Lombardia',lat:45.6,lng:9.8,r:100})");pg.click('#tab-mappa');pg.wait_for_timeout(800)
    print('circle',pg.evaluate("(()=>{let n=0;MAPS.lay.eachLayer(l=>{if(l instanceof L.Circle)n++});return n})()"),errs)
