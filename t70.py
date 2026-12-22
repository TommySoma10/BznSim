import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':390,'height':800});pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route("**/overpass**",lambda r:r.abort())
    def nom(route):
        route.fulfill(status=200,content_type='application/json',body=json.dumps([{"lat":"45.6500","lon":"9.2000","display_name":"Via Giovanni XXIII 12, Seregno, Italia","address":{"road":"Via Giovanni XXIII","house_number":"12","town":"Seregno","country_code":"it"}}]))
    pg.route("**/nominatim.openstreetmap.org/**",nom)
    pg.goto(BSU+'benzinaio-simulator-iphone.html');pg.wait_for_timeout(400)
    pg.click('[data-a=newmag]');pg.wait_for_timeout(500);pg.click('[data-a=wscen][data-id=major]');pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1500)
    pg.evaluate("G.sumMode='off';G.speed=0;G.cash=5e9;SITE.bcc='IT';SITE.btype='refinery'")
    pg.click('#tab-siti');pg.wait_for_timeout(300)
    n0=pg.evaluate("G.sites.length")
    pg.fill('#bs_addr','Via Giovanni XXIII 12, Seregno');pg.click('[data-a=bsgeo]');pg.wait_for_timeout(600)
    print('loc',pg.evaluate("SITE.loc&&[SITE.loc.lat,SITE.loc.lng,SITE.loc.addr]"))
    pg.click('[data-a=buysite]');pg.wait_for_timeout(300)
    print('nuovo',pg.evaluate("(()=>{const s=G.sites[G.sites.length-1];return [G.sites.length-n0,s.type,s.name,s.lat,s.lng,s.addr]})()".replace('n0',str(n0))),pg.evaluate("SITE.loc"))
    pg.fill('#sm_addr','Via Roma 1, Monza');pg.click('[data-a=sitemove]');pg.wait_for_timeout(500)
    pg.click('#modal .btn.pri, #modal .btn.warn >> nth=-1');pg.wait_for_timeout(300)
    print('spostato',pg.evaluate("(()=>{const s=siteById(SITE.id);return [s.lat,s.lng,s.addr]})()"))
    pg.evaluate("SITE.bcc='IT';SITE.btype='depot';SITE.loc=null;renderMain()");pg.fill('#bs_lat','45.55');pg.fill('#bs_lng','9.15');pg.click('[data-a=bscoord]');pg.wait_for_timeout(200);print('coord',pg.evaluate("SITE.loc&&[SITE.loc.lat,SITE.loc.lng]"))
    pg.fill('#bs_lat','10');pg.fill('#bs_lng','100');pg.click('[data-a=bscoord]');pg.wait_for_timeout(200);print('coord lontane rifiutate',pg.evaluate("SITE.loc&&SITE.loc.lat"))
    print(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),errs)
