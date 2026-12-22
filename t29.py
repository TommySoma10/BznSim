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
    pg.evaluate("G.sumMode='off';G.cash=2e6;G.stations[0].shop=2;G.stations[0].brand='white';stRates(G.stations[0])")
    print('brand',pg.evaluate("G.stations[0].brand"))
    pg.click('#tab-loy');pg.wait_for_timeout(300)
    pg.select_option('[data-ch=lpmode]','own');pg.wait_for_timeout(200)
    pg.click('[data-a=lpnew]');pg.wait_for_timeout(300)
    print('lp',pg.evaluate("[G.lpm,G.lp.name,G.lp.tiers.length]"))
    pg.fill('[data-ch=lpname]','Super Club');pg.press('[data-ch=lpname]','Tab');pg.wait_for_timeout(300)
    pg.click('[data-a=lptadd]');pg.click('[data-a=lprpre][data-k=coffee]');pg.click('[data-a=lppadd]');pg.wait_for_timeout(200)
    print('edit',pg.evaluate("[G.lp.name,G.lp.tiers.length,G.lp.rewards.length,G.lp.packs.length]"))
    r0=pg.evaluate("(()=>{const st=G.stations[0];stRates(st);return Object.values(st.rates).reduce((a,b)=>a+b,0)})()")
    print(pg.evaluate("""(()=>{const st=G.stations[0];const c0=G.cash;for(let i=0;i<90*1440;i++)step();stRates(st);const S=lpStats(st);return {members:Math.round(st.lm),s:S.s.toFixed(2),rho:S.rho.toFixed(3),boost:S.boost.toFixed(3),lpd:st.lpd,tot:G.lpt,nw:Math.round(netWorth())}})()"""),'rate0',round(r0,1))
    pg.click('#tab-loy');pg.wait_for_timeout(300);pg.screenshot(path='/tmp/loy.png',full_page=True)
    # confronto con/senza programma su 90 giorni (stessa partita ripartita)
    print(pg.evaluate("""(()=>{const run=m=>{G.lpm=m;const st=G.stations[0];st.lm=0;const n0=netWorth();for(let i=0;i<120*1440;i++)step();return Math.round(netWorth()-n0)};const a=run('own'),b=run('off');return 'own '+a+' off '+b})()"""))
    pg.click('[data-a=gohome]:visible');pg.click('[data-a=myes]');pg.wait_for_timeout(300)
    pg.click('text=Diventa un magnate');pg.wait_for_timeout(600)
    pg.click('#wnext');pg.fill('#cname','Nordvia');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(800)
    pg.evaluate("G.sumMode='off';G.lpm='own';G.lp=lpDefault('Nordvia');for(let i=0;i<60*1440;i++)step()")
    print('mag members',pg.evaluate("Math.round(G.stations.reduce((a,s)=>a+(s.lm||0),0))"),'NaN',pg.evaluate("JSON.stringify(G).includes('NaN')"),errs)
