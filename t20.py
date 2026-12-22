import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
    pg.select_option('#wcc','NO');pg.wait_for_timeout(500)
    for i in range(4):
        pg.click('#wnext');pg.wait_for_timeout(250)
    pg.wait_for_timeout(500);pg.evaluate("G.cash=5e6;G.stations[0].road='hwy';G.stations[0].shop=2;stRates(G.stations[0])")
    pg.click('#tab-serv');pg.wait_for_timeout(300)
    pg.select_option('#evt','dc150');pg.click('[data-a=evadd]');pg.click('[data-a=evadd]');pg.click('[data-a=evadd]');pg.wait_for_timeout(200)
    pg.evaluate("G.sumMode='off';EVPOP=0;const s=G.stations[0];s.evRate=1.2")
    pg.click('#tab-arcade');pg.evaluate("G.speed=3");pg.wait_for_timeout(6000)
    print('evcars',pg.evaluate("G.stations[0].evcars.map(c=>c.state+c.bay)"))
    pg.screenshot(path='/tmp/ev1.png')
    pg.evaluate("G.sumMode='day';G.speed=5");pg.wait_for_timeout(25000)
    print('modal',pg.evaluate("!$('#modal').hidden"),'speed',pg.evaluate('G.speed'))
    pg.screenshot(path='/tmp/ev2.png')
    if pg.evaluate("!$('#modal').hidden"):
        pg.click('[data-a=dclose]');print('after',pg.evaluate('G.speed'))
    for t in ['day','obj']:
        pg.click('#tab-'+t);pg.wait_for_timeout(400);pg.screenshot(path='/tmp/ev_%s.png'%t,full_page=True)
    print('obj',pg.evaluate("[G.tot,Object.keys(G.obj),G.ch&&G.ch.n]"))
    # slots
    pg.evaluate("saveGame()");pg.click('[data-a=gohome]:visible');pg.click('[data-a=myes]');pg.wait_for_timeout(300)
    pg.click('[data-a=slots]:visible');pg.wait_for_timeout(300);pg.screenshot(path='/tmp/ev_slots.png')
    print(pg.inner_text('#modal')[:300])
    pg.click('[data-a=sclose]');pg.click('#continueBtn');pg.wait_for_timeout(500)
    print('loaded',pg.evaluate('G.slot+" "+G.stations.length'))
    pg.evaluate("G.slot=0;saveGame()");print('slot2',pg.evaluate('G.slot'))
    pg.evaluate("for(let i=0;i<60;i++){randomEvent()}");print('events ok',pg.evaluate('G.M.eff.length'))
    bad=pg.evaluate("JSON.stringify(G).includes('NaN')||JSON.stringify(G).includes('null,null')")
    print('stato di gioco senza NaN/null anomali:','OK' if not bad else 'FALLITO')
    print('errori pagina:',errs)
    print('ESITO t20:','PASS' if (not bad and not errs) else 'FAIL')
    sys.exit(0 if (not bad and not errs) else 1)
