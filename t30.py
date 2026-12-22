import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
    for i in range(4):
        pg.click('#wnext');pg.wait_for_timeout(250)
    pg.evaluate("G.sumMode='off';G.cash=4e5")
    print('diff',pg.evaluate("G.diff"))
    def year(d):
        return pg.evaluate("""(d)=>{G.diff=d;const n0=netWorth();for(let i=0;i<365*1440;i++)step();return Math.round(netWorth()-n0)}""",d)
    for d in ['easy','normal','hard']:
        pg.evaluate("G.cash=4e5")
        print(d,year(d))
    pg.click('#tab-loy');pg.wait_for_timeout(300)
    print('has gift/promo cards',pg.evaluate("document.body.innerText.includes('Carte regalo')&&document.body.innerText.includes('Promozioni a tempo')"))
    pg.evaluate("document.querySelector('[data-ch=gcon]').click()")
    pg.wait_for_timeout(200)
    pg.click('[data-a=prmgo]');pg.wait_for_timeout(200)
    print('promos',pg.evaluate("G.promos.length"),pg.evaluate("G.gc.on"))
    pg.evaluate("for(let i=0;i<30*1440;i++)step()")
    print('gc',pg.evaluate("JSON.stringify(G.gc)"),'nw',pg.evaluate("Math.round(netWorth())"))
    pg.click('#tab-ana');pg.wait_for_timeout(300)
    print('diffcard',pg.evaluate("document.body.innerText.includes('Livello di difficoltà')"))
    pg.click('[data-a=gohome]:visible');pg.click('[data-a=myes]');pg.wait_for_timeout(300)
    pg.click('text=Diventa un magnate');pg.wait_for_timeout(600)
    pg.click('#wnext');pg.fill('#cname','Nordvia');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(800)
    pg.evaluate("G.sumMode='off'")
    pg.click('#tab-serv');pg.wait_for_timeout(300)
    print('opts',pg.evaluate("document.querySelector('#mrb').options.length"))
    bid=pg.evaluate("document.querySelector('#mrb').options[3].value")
    pg.select_option('#mrb',bid);pg.click('[data-a=mrebrand]');pg.wait_for_timeout(300)
    print('brand',pg.evaluate("[activeSt().brand,JSON.stringify(priceBand(activeSt(),activeSt().fuels[0]))]"))
    pg.evaluate("for(let i=0;i<60*1440;i++)step()")
    print('NaN',pg.evaluate("JSON.stringify(G).includes('NaN')"),errs)
