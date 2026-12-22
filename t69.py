import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':390,'height':800});pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route("**/overpass**",lambda r:r.abort())
    pg.goto(BSU+'benzinaio-simulator-iphone.html');pg.wait_for_timeout(400)
    pg.click('[data-a=newmag]');pg.wait_for_timeout(500);pg.click('[data-a=wscen][data-id=major]');pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1500)
    pg.evaluate("G.sumMode='off';G.speed=0")
    pg.click('#tab-mod');pg.wait_for_timeout(300)
    t=pg.inner_text('body');print('guidato','Crea un mod' in t,'Avanzato' in t,'modtxt' in pg.inner_html('body'))
    pg.fill('#mf_n','Alpina Petroli');pg.check('.mf_cty[value=IT]');pg.click('[data-a=mfAdd]');pg.wait_for_timeout(200)
    print('brand',pg.evaluate("[BR.alpinapetrol&&BR.alpinapetrol.n,BR.alpinapetrol&&BR.alpinapetrol.cty]"))
    pg.click('[data-a=mfKind][data-id=fuel]');pg.fill('#mf_n','Diesel Artico');pg.select_option('#mf_fam','dsl');pg.click('[data-a=mfAdd]');pg.wait_for_timeout(200)
    print('fuel',pg.evaluate("FU.dieselartico&&[FU.dieselartico.n,FU.dieselartico.fam,FU.dieselartico.cmp]"))
    pg.click('[data-a=mfKind][data-id=country]');pg.fill('#mf_n','Slovacchia');pg.fill('#mf_code','SK');pg.fill('#mf_cities','Bratislava; 48.1486; 17.1077\nKosice; 48.7164; 21.2611');pg.click('[data-a=mfAdd]');pg.wait_for_timeout(200)
    print('paese',pg.evaluate("C.SK&&[C.SK.n,C.SK.cities.length,C.SK.vat]"))
    print('elenco','Alpina Petroli' in pg.inner_text('body'),'Slovacchia' in pg.inner_text('body'))
    print(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),errs)
