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
    pg.wait_for_timeout(400)
    pg.evaluate("G.sumMode='off';G.bk={mode:'off',every:30,last:0,n:0};G.stations[0].shop=2;G.stations[0].wash=1;G.cash=2e6;stRates(G.stations[0])")
    pg.click('#tab-serv');pg.wait_for_timeout(300)
    print('card',pg.evaluate("document.body.innerText.includes('Personale e orari')"))
    pg.click('[data-a=hr][data-k=cash][data-d="1"]');pg.click('[data-a=hr][data-k=night][data-d="1"]')
    print(pg.evaluate("JSON.stringify(G.stations[0].hr)"))
    # effetto notte
    print(pg.evaluate("""(()=>{const st=G.stations[0],o=[];for(const [n,hrs,nt] of [['24+night','24',1],['24 nonight','24',0],['day','day',0]]){st.hr.hrs=hrs;st.hr.night=nt;G.t=Math.floor(G.t/1440)*1440+23*60;stRates(st);o.push(n+':'+st.demand.toFixed(2)+'/'+hrF(st).toFixed(2)+'/'+hrShop(st).toFixed(2))}st.hr.hrs='24';st.hr.night=1;return o.join(' ')})()"""))
    pg.evaluate("G.speed=5");pg.wait_for_timeout(15000);pg.evaluate("G.speed=2")
    print('rx',pg.evaluate("G.stations[0].comps.map(o=>o.rx&&o.rx.d)"),'fin',pg.evaluate("Math.round(G.fin.opex)"))
    pg.click('#tab-arcade');pg.evaluate("G.t=Math.floor(G.t/1440)*1440+1440+13*60;G.tf=G.t");pg.wait_for_timeout(800);pg.screenshot(path='/tmp/gfx.png')
    # magnate
    pg.click('[data-a=gohome]:visible');pg.click('[data-a=myes]');pg.wait_for_timeout(300)
    pg.click('text=Diventa un magnate');pg.wait_for_timeout(600)
    pg.click('#wnext');pg.fill('#cname','Nordvia');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(800)
    pg.evaluate("G.sumMode='off';G.bk={mode:'off',every:30,last:0,n:0};G.cash=9e9")
    pg.click('#tab-corp');pg.wait_for_timeout(300)
    pg.evaluate("(()=>{const m=Math.random;Math.random=()=>.9;const c=maInit().co['Galp'];MAF={n:'Galp',pct:5,x:200};G.cash=Math.max(G.cash,1e9);ACT.masend();const x=G.ma.neg[0];x.day=0;maStep(x);Math.random=m;renderMain()})()");pg.wait_for_timeout(200)
    print('acq',pg.evaluate("[G.acqN,myNet()]"))
    pg.click('[data-a=ipo]') if pg.evaluate("netWorth()>=5e7") else print('nw',pg.evaluate("netWorth()"))
    if pg.evaluate("netWorth()>=5e7"):pg.click('[data-a=myes]')
    pg.evaluate("for(let i=0;i<40*1440;i++)step()");pg.wait_for_timeout(200)
    pg.click('#tab-corp');pg.wait_for_timeout(300);pg.screenshot(path='/tmp/corp.png',full_page=True)
    print('ipo',pg.evaluate("G.ipo&&[G.ipo.px.toFixed(1),Math.round(G.ipo.divs)]"),errs)
