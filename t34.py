import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
    for i in range(4):pg.click('#wnext');pg.wait_for_timeout(200)
    pg.evaluate("G.sumMode='off';G.cash=4e5;lpDefault&&(G.lpm='own',G.lp=lpDefault('X'))")
    pg.click('#tab-ana');pg.wait_for_timeout(300)
    print('reg',pg.evaluate("document.body.innerText.includes('Normative del paese')"))
    pg.click('#tab-loy');pg.wait_for_timeout(300)
    pg.select_option('[data-ch=prmt]','pts');pg.wait_for_timeout(200);pg.click('[data-a=prmgo]');pg.wait_for_timeout(200)
    pg.click('[data-a=gclot]');pg.wait_for_timeout(200)
    print('pts',pg.evaluate("[G.promos[0].type,promoPts(G.stations[0]),G.gc.lots,G.gc.liab]"))
    print('sim',pg.evaluate("""(()=>{const c0=G.cash;for(let i=0;i<120*1440;i++)step();return [Math.round(G.cash-c0),JSON.stringify(G.reg||{}).slice(0,300)]})()"""))
    # raffineria: test via magnate
    pg.click('[data-a=gohome]:visible');pg.click('[data-a=myes]');pg.wait_for_timeout(300)
    pg.click('text=Diventa un magnate');pg.wait_for_timeout(600)
    pg.click('#wnext');pg.fill('#cname','Nordvia');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(800)
    print('mag',pg.evaluate("""(()=>{G.sumMode='off';const s=G.sites.find(x=>x.type==='refinery');if(!s)return 'noref '+G.sites.map(x=>x.type).join();
      for(let i=0;i<400*1440;i++)step();return [JSON.stringify(s.u),s.fails,Math.round(s.wear),refMaint(s).length]})()"""))
    print('NaN',pg.evaluate("JSON.stringify(G).includes('NaN')"),errs)
