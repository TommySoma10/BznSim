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
    print(pg.evaluate("""(()=>{G.sumMode='off';const st=G.stations[0],o=[];
     for(const k of['sun','snow','rain']){G.M.eff=G.M.eff.filter(e=>!e.w);G.M.eff.push({k:'dem',cc:st.cc,v:WX[k][2],tot:1,left:1,w:1});stRates(st);o.push(k+':'+st.demand.toFixed(2))}
     G.M.eff=G.M.eff.filter(e=>!e.w);let w=0;for(let y=0;y<1;y++)for(let i=0;i<365*1440;i++)step();return o.join(' ')+' chDone '+(G.chDone||0)+' obj '+Object.keys(G.obj).length})()"""))
    pg.click('#tab-prezzi');pg.wait_for_timeout(300)
    pg.click('#tab-obj');pg.wait_for_timeout(300);print('qs',pg.evaluate("!!document.getElementById('qs')"))
    pg.fill('#qs','kWh');pg.wait_for_timeout(200);print('visible obj',pg.evaluate("[...document.querySelectorAll('.obj')].filter(e=>!e.hidden).length"))
    pg.click('#tab-day');pg.wait_for_timeout(300);pg.screenshot(path='/tmp/day2.png',full_page=True)
    pg.evaluate("G.sumMode='off'");pg.click('#tab-arcade');pg.evaluate("G.wx.IT='rain';G.speed=3");pg.wait_for_timeout(1500);pg.screenshot(path='/tmp/rain.png')
    print(errs)
