import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
import json,random
els=[{"type":"node","id":7000+i,"lat":45.46+random.uniform(-.05,.05),"lon":9.19+random.uniform(-.08,.08),"tags":{"name":random.choice(["Eni","Q8 Via Roma","Pompa Rossi"]),"brand":random.choice(["Eni","Q8",""])}} for i in range(60)]
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route("**/overpass**",lambda r:r.fulfill(status=200,content_type="application/json",body=json.dumps({"elements":els})))
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Diventa un magnate');pg.wait_for_timeout(600)
    pg.click('#wnext');pg.fill('#cname','Nordvia');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1000)
    pg.evaluate("G.sumMode='off';G.speed=0;G.bk={mode:'off',every:30,last:0,n:0}")
    pg.click('#tab-mappa');pg.wait_for_timeout(600);pg.evaluate("MAPS.g.setView([45.46,9.19],12);0");pg.wait_for_timeout(1500)
    pg.evaluate("for(let i=0;i<25*1440;i++)step()")
    print('offers',pg.evaluate("(G.bo||[]).filter(o=>o.kind==='fr').length"))
    pg.evaluate("G.bo.push({id:'bx',kind:'fr',who:'Test Q8 · Milano',osm:1,cur:'Q8',cc:'IT',lat:45.5,lng:9.2,road:'main',Lw:100000,mk:.015,weeks:80,exp:G.t+5*1440})")
    pg.evaluate("renderMapSide()");print('cntbtn',pg.evaluate("!!document.querySelector('[data-a=bocnt]')"))
    pg.evaluate("document.querySelector('#cm-bx').value='1.5';document.querySelector('#cw-bx').value='80'");pg.click('[data-a=bocnt][data-id=bx]');pg.wait_for_timeout(300)
    print('accepted',pg.evaluate("G.contracts.filter(c=>c.who.includes('Test Q8')).length"))
    pg.evaluate("G.sites.forEach(s=>{s.inv['fin:b95']=1e9;s.inv['fin:d']=1e9;s.cost=s.cost||{};s.cost['fin:b95']=1;s.cost['fin:d']=1});for(let i=0;i<70*1440;i++)step()")
    print('aff',pg.evaluate("JSON.stringify(G.aff)").__str__()[:200],pg.evaluate("(G.affRep||[]).length"))
    pg.click('#tab-brand');pg.wait_for_timeout(400);print('cards',pg.evaluate("['Rete affiliati','Offerte di affiliazione','La tua rete'].map(x=>document.body.innerText.toLowerCase().includes(x.toLowerCase()))"))
    pg.click('[data-a=affins]');pg.wait_for_timeout(300);print('ins',pg.evaluate("Object.values(G.aff).map(r=>r.ins&&r.ins.q)"))
    print('events',pg.evaluate("(()=>{let n=0;for(const e of EVENTS)if(e.fn){e.fn();n++}return n})()"))
    print('NaN',pg.evaluate("JSON.stringify(G).includes('NaN')"),errs)
    # grafica stagioni
    pg.click('[data-a=gohome]:visible');pg.click('[data-a=myes]');pg.wait_for_timeout(300)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
    for i in range(4):pg.click('#wnext');pg.wait_for_timeout(200)
    pg.evaluate("G.sumMode='off';G.speed=0;G.bk={mode:'off',every:30,last:0,n:0}")
    for nm,js in [('snow',"G.t=15*1440+720;G.tf=G.t;G.wx={IT:'snow'};G.snowL={IT:1}"),('rain',"G.t=100*1440+720;G.tf=G.t;G.wx={IT:'rain'};G.snowL={IT:0}"),('xmas',"G.t=(Date.UTC(2027,11,20)-T0)/60000+720;G.tf=G.t;G.wx={IT:'sun'};G.snowL={IT:0}")]:
        pg.evaluate(js);pg.click('#tab-arcade');pg.wait_for_timeout(900);pg.screenshot(path='/tmp/s_%s.png'%nm,clip={'x':10,'y':115,'width':940,'height':540})
    print(errs)
