import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
import sys,json,random
scen=sys.argv[1]
els=[{"type":"node","id":7000+i,"lat":45.46+random.uniform(-.8,.8),"lon":9.19+random.uniform(-1.2,1.2),"tags":{"name":random.choice(["Eni","Q8","Pompa Rossi","IP"]),"brand":random.choice(["Eni","Q8","IP"]),"amenity":"fuel"}} for i in range(80)]
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route("**/overpass**",lambda r:r.fulfill(status=200,content_type="application/json",body=json.dumps({"elements":els})))
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Diventa un magnate');pg.wait_for_timeout(600)
    pg.evaluate("W.co.scen='%s'"%scen)
    pg.click('#wnext');pg.fill('#cname','Nordvia');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1500)
    pg.evaluate("G.sumMode='off';G.speed=0;G.bk={mode:'off',every:30,last:0,n:0}")
    pg.click('#tab-mappa');pg.wait_for_timeout(800);pg.evaluate("MAPS.g.setView([45.46,9.19],9);0");pg.wait_for_timeout(1500)
    n0=pg.evaluate("[G.cash,netWorth(),G.stations.length,G.sites.length]");print('start',n0)
    rows=[]
    for m in range(12):
        pg.evaluate("""for(let d=0;d<30;d++){for(let i=0;i<1440;i++)step();
          for(const o of (G.bo||[]).slice()){if(o.kind==='fr'&&G.contracts.filter(c=>c.fr).length<30&&typeof ACT.boacc==='function'){try{ACT.boacc({dataset:{id:o.id}})}catch(e){}}}
          G.sites.forEach(s=>{if(s.type==='depot'){s.cost=s.cost||{};for(const f of ['b95','d','b98','dp']){const k='fin:'+f,cur=s.inv[k]||0;if(cur<5e6){const add=5e7-cur,c=wFuel(f,s.cc)+.01;s.inv[k]=5e7;s.cost[k]=c;G.cash-=add*c}}}})}""")
        r=pg.evaluate("[Math.round(G.cash/1e6*10)/10,Math.round(netWorth()/1e6*10)/10,G.stations.length,G.contracts.filter(c=>c.fr).length,Math.round(G.co.rep),G.camp?G.camp.ch:0,(G.cri||[]).length,Math.round(G.fin?G.fin.rev/1e6:0)]")
        rows.append(r)
    print(scen,'cash/NW/stations/fr/rep/camp/cri/rev')
    for i,r in enumerate(rows):
        if i%2==1:print(i+1,r)
    print('NaN',pg.evaluate("JSON.stringify(G).includes('NaN')"),errs)
