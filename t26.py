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
    pg.wait_for_timeout(300)
    print(pg.evaluate("""(()=>{G.sumMode='off';const st=G.stations[0],o=[];
     const setT=(m,d)=>{G.t=Math.round((Date.UTC(2027,m,d)-Date.UTC(2027,0,4))/60000)+12*60};
     st.lat=45.74;st.lng=7.32;st.elevSrc='stima';st.elev=583;
     o.push('zone:'+alpineZone(st)+' '+regionOf(st));
     setT(0,15);stRates(st);o.push('inv d='+st.rates.d.toFixed(1)+' da='+(st.rates.da||0)+' lost='+st.alpLost.toFixed(1));
     addFuel(st,'da',.5);stRates(st);o.push('con da: d='+st.rates.d.toFixed(1)+' da='+st.rates.da.toFixed(1)+' px '+st.prices.da+' vs '+st.prices.d);
     setT(6,15);stRates(st);o.push('estate d='+st.rates.d.toFixed(1)+' da='+st.rates.da.toFixed(1));
     setT(10,8);stRates(st);o.push('trans a='+alpA(G.t).toFixed(2));
     st.lat=45.46;st.lng=9.19;st.elev=122;setT(0,15);stRates(st);o.push('milano zone '+alpineZone(st)+' d='+st.rates.d.toFixed(1)+' da='+st.rates.da.toFixed(1)+' '+fuelName(st,'d'));
     st.lat=37.5;setT(0,15);o.push('sud '+fuelName(st,'d'));
     const q=brandQuotes(st,'da');o.push('quote da '+(q[0]&&q[0].p.toFixed(3))+' d '+brandQuotes(st,'d')[0].p.toFixed(3));
     st.lat=45.46;stRates(st);const r0=st.rates.d;st.addLvl=3;stRates(st);o.push('add lvl3 '+(st.rates.d/r0).toFixed(2));
     o.push('shop '+SHOP.filter(x=>x.id.startsWith('ad_')).length+' prod '+Object.keys(st.prod).filter(k=>k.startsWith('ad_')).length);
     return o.join('\\n')})()"""))
    pg.click('#tab-serb');pg.wait_for_timeout(300);print('serb',pg.evaluate("document.body.innerText.includes('Gasolio stagionale')"))
    pg.click('#tab-serv');pg.wait_for_timeout(300);print('serv',pg.evaluate("document.body.innerText.includes('Additivazione')"));pg.screenshot(path='/tmp/serv8.png',full_page=True)
    pg.evaluate("G.speed=5");pg.wait_for_timeout(6000)
    # magnate lab
    pg.click('[data-a=gohome]:visible');pg.click('[data-a=myes]');pg.wait_for_timeout(300)
    pg.click('text=Diventa un magnate');pg.wait_for_timeout(600)
    pg.click('#wnext');pg.fill('#cname','Nordvia');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(800)
    pg.evaluate("G.sumMode='off'")
    pg.click('#tab-lab');pg.wait_for_timeout(500);pg.screenshot(path='/tmp/lab8.png',full_page=True)
    print('lab sliders',pg.evaluate("document.querySelectorAll('input[type=range][id^=lv],[id^=lv-]').length"),pg.evaluate("Object.keys(ADD).filter(a=>ADD[a].fams.includes('dsl')).length"))
    print(pg.evaluate("(()=>{const P=evalRecipe('gas',{lsr:20,ref:40,fcc:30,alk:10},{oct:1500,det:250},'IT');return P.ron.toFixed(1)+' q='+qualityScore('gas',P,{det:250,fm:80,oct:1500}).toFixed(2)})()"))
    print('NaN',pg.evaluate("JSON.stringify(G).includes('NaN')"),errs)
