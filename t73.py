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
    # sanity città -> cella
    print(pg.evaluate("""[['Monaco',48.14,11.58],['Parigi',48.85,2.35],['Madrid',40.42,-3.7],['Zurigo',47.37,8.54],['Lugano',46.0,8.95],['Milano',45.46,9.19],['Vienna',48.2,16.37],['Lione',45.76,4.83],['Barcellona',41.39,2.17],['Amburgo',53.55,9.99],['Danzica',54.35,18.65],['Istanbul',41.0,28.98],['Atene',37.98,23.73]].map(x=>x[0]+':'+(bestCell({lat:x[1],lng:x[2]})||[0,'—']).slice(0,2).join('/'))"""))
    pg.select_option('#z_cc','DE');pg.wait_for_timeout(300)
    pg.select_option('#z_adm','DE/Bayern');pg.click('[data-a=zadm]');pg.wait_for_timeout(200)
    pg.select_option('#z_cc','FR');pg.wait_for_timeout(300);pg.click('[data-a=zcc]');pg.wait_for_timeout(200)
    print(pg.evaluate("affZones().list.map(a=>a.label+':'+a.kind+':'+a.r)"))
    for i in range(60):pg.evaluate("for(let d=0;d<1440;d++)step()")
    print(pg.evaluate("G.bo.filter(o=>o.kind==='fr').map(o=>o.cc+' '+o.who).slice(0,8)"))
    print(pg.evaluate("G.bo.filter(o=>o.kind==='fr').every(o=>inZones(o))"),pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),errs)
