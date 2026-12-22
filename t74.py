import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':800});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    pg.route("**/overpass**",lambda r:r.abort())
    pg.goto(BSU+'benzinaio-simulator-iphone.html');pg.wait_for_timeout(400)
    pg.click('[data-a=newmag]');pg.wait_for_timeout(500);pg.click('[data-a=wscen][data-id=regional]');pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1500)
    pg.evaluate("G.sumMode='off';G.speed=0;G.co.rep=70;G.cash=300e6")
    pg.click('#tab-cont');pg.wait_for_timeout(300);t=pg.inner_text('body')
    print([k in t for k in ['Coperture sul prezzo','Flotte e carte','Gare per aree','Carta fedeltà di rete']])
    pg.click('[data-a=hedge]');pg.wait_for_timeout(200);print(pg.evaluate("G.hedges.length"))
    pg.evaluate("G.tn=[{id:'tt',n:'A1',cc:G.co.cc,a:3,fee:100000,exp:G.t+99999}];G.fo=[{id:'ff',n:'Test',cc:G.stations[0].cc,L:100000,disc:.04,exp:G.t+99999}];renderMain()")
    pg.click('[data-a=fleetok]');pg.wait_for_timeout(200);pg.select_option('#tb_tt','1.3');
    n0=pg.evaluate("G.stations.length");pg.click('[data-a=tbid]');pg.wait_for_timeout(200)
    print('aree',pg.evaluate("G.stations.length")-n0,pg.evaluate("G.stations.filter(s=>s.conc).length"))
    pg.click('[data-a=netloy]');pg.wait_for_timeout(200);print('loy',pg.evaluate("G.stations.every(s=>s.loy)"))
    for i in range(120):pg.evaluate("for(let d=0;d<1440;d++)step()")
    print('fleet venduti',pg.evaluate("G.fleets.map(f=>Math.round(f.sold))"),'hedge',pg.evaluate("G.hedges.length"),'war',pg.evaluate("G.stations.filter(s=>s.war).length"),'lev',pg.evaluate("G.stations.filter(s=>s.lev).length"),'cash',pg.evaluate("Math.round(G.cash/1e6)"))
    pg.evaluate("document.querySelectorAll('#modal').forEach(m=>{m.hidden=true;m.innerHTML=''})");pg.click('#tab-ana');pg.wait_for_timeout(300);t=pg.inner_text('body');print([k in t for k in ['Eventi locali','Margine per carburante','Confronto tra partite','Esporta']])
    pg.evaluate("ACT.expcsv()")
    print(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),errs)
    pg2=b.new_page();errs2=[];pg2.on('pageerror',lambda e:errs2.append(str(e)));pg2.route("**/overpass**",lambda r:r.abort());pg2.goto(BSU+'benzinaio-simulator-iphone.html');pg2.wait_for_timeout(400)
    pg2.click('text=Gestisci il tuo distributore');pg2.wait_for_timeout(1000)
    for i in range(4):pg2.click('#wnext');pg2.wait_for_timeout(200)
    pg2.evaluate("G.sumMode='off';G.speed=0;G.cash=1e6");pg2.click('#tab-serv');pg2.wait_for_timeout(300)
    pg2.evaluate("document.querySelectorAll('#modal').forEach(m=>{m.hidden=true;m.innerHTML=''})");pg2.click('[data-a=solar]');pg2.wait_for_timeout(200);print('solar',pg2.evaluate("G.stations[0].solar"),pg2.evaluate("Math.round(stOpexTot(G.stations[0]))"))
    for i in range(60):pg2.evaluate("for(let d=0;d<1440;d++)step()")
    pg2.evaluate("document.querySelectorAll('#modal').forEach(m=>{m.hidden=true;m.innerHTML=''})");pg2.click('#tab-ana');pg2.wait_for_timeout(300);print(errs2)
