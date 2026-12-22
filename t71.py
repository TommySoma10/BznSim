import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':800});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route("**/overpass**",lambda r:r.abort())
    pg.goto(BSU+'benzinaio-simulator-iphone.html');pg.wait_for_timeout(400)
    pg.click('[data-a=newmag]');pg.wait_for_timeout(500);pg.click('[data-a=wscen][data-id=regional]');pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1500)
    pg.evaluate("G.sumMode='off';G.speed=0");pg.click('#tab-cont');pg.wait_for_timeout(300)
    print('card','Zone delle affiliazioni' in pg.inner_text('body'))
    pg.select_option('#z_reg','Piemonte');pg.click('[data-a=zreg]');pg.wait_for_timeout(200)
    print(pg.evaluate("[affZones().on,affZones().list.map(a=>a.label)]"),'Piemonte' in pg.inner_text('body'))
    pg.select_option('#z_prov','CO');pg.click('[data-a=zprov]');pg.wait_for_timeout(200);print(pg.evaluate("affZones().list.map(a=>a.label+':'+a.r)"))
    pg.click('[data-a=zdel][data-i="0"]');pg.wait_for_timeout(200);print(pg.evaluate("affZones().list.length"))
    for i in range(40):pg.evaluate("for(let d=0;d<1440;d++)step()")
    print(pg.evaluate("G.bo.filter(o=>o.kind==='fr').every(o=>inZones(o))"),pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),errs)
