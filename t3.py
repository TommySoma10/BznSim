import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
import json,sys
from playwright.sync_api import sync_playwright
errs=[]
scen=sys.argv[1] if len(sys.argv)>1 else 'regional'
with sync_playwright() as p:
    b=p.chromium.launch()
    pg=b.new_page(viewport={'width':1280,'height':800})
    pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)))
    pg.on('console',lambda m:errs.append('CONSOLE '+m.text) if m.type=='error' and 'net::' not in m.text and 'Failed to load' not in m.text else None)
    pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
    pg.goto(BSU+'benzinaio-simulator.html'); pg.wait_for_timeout(300)
    pg.click('[data-a=newmag]'); pg.wait_for_timeout(200)
    pg.click(f'[data-a=wscen][data-id={scen}]')
    pg.click('#wnext'); pg.wait_for_timeout(200)
    pg.fill('#cname','Nordvia Energy'); pg.wait_for_timeout(100)
    pg.screenshot(path='/tmp/m_logo.png')
    pg.click('#wnext'); pg.wait_for_timeout(200); pg.click('#wnext'); pg.wait_for_timeout(800)
    for t in ['pan','siti','lab','comm','cont','mappa','merc','fin','mod']:
        pg.click('#tab-'+t); pg.wait_for_timeout(250)
    r=pg.evaluate("""()=>{
     const out={};out.start={cash:G.cash,nw:netWorth(),st:G.stations.length,sites:G.sites.length};
     // lab: gas premium
     labInit('gas');LAB.name='Titan 100';LAB.tier='prem';LAB.rec={ref:45,alk:33,isom:5,eth:5,etbe:12};LAB.add={det:300,fm:80};
     const P=evalRecipe('gas',LAB.rec,LAB.add,'IT');out.gasP={ron:P.ron,rvp:P.rvp,ox:P.ox,eth:P.eth,d:P.d,cost:P.cost,spec:specCheck('gas',P,'prem')};
     let r1=saveProduct({fam:'gas',rec:LAB.rec,add:LAB.add,cc:'IT',name:'Titan 100',tier:'prem',col:'#3cc8e8'});out.r1=r1.m;
     labInit('dsl');let rec={ulsd:73,hvo:20,fame:7},add={ci:1000,det:250,lub:100};
     const D=evalRecipe('dsl',rec,add,'IT');out.dsl={cn:D.cn,d:D.d,s:D.s,cost:D.cost,spec:specCheck('dsl',D,'prem')};
     let r2=saveProduct({fam:'dsl',rec,add,cc:'IT',name:'Diesel Nord 60',tier:'prem',col:'#ff7a1a'});out.r2=r2.m;
     // acquisti componenti e produzione
     const dep=G.sites.find(s=>s.type==='depot'),ref=G.sites.find(s=>s.type==='refinery');
     out.buys=[];for(const k of ['c:ref','c:alk','c:fcc','c:isom','c:eth','c:etbe','c:ulsd','c:hvo','c:fame']){out.buys.push(marketBuy(dep,k,2e6).m)}
     out.prod1=produce(dep,G.products[0].id,3e6).m;out.prod2=produce(dep,G.products[1].id,3e6).m;
     if(ref){out.crude=buyCrude(ref,'brent',200000).m}
     // metti in vendita
     for(const s of G.stations){addFuel(s,G.products[0].id,0);addFuel(s,G.products[1].id,0);stRates(s)}
     out.ord=[];for(const s of G.stations.slice(0,2)){for(const f of s.fuels){const q=brandQuotes(s,f);out.ord.push([f,q.length,placeOrder(s,f,10000,'best').m])}}
     return out}""")
    print(json.dumps(r,indent=1)[:3500])
    pg.evaluate("G.speed=0")
    r=pg.evaluate("""()=>{for(let i=0;i<1440*40;i++)step();
      const o={cash:G.cash,nw:netWorth(),day:fmtDate(G.t),hist:G.fin.hist.slice(-3),contracts:G.contracts.length,offers:G.offers.length,ships:G.ships.length,log:G.log.slice(0,8).map(l=>l.m)};
      o.sites=G.sites.map(s=>({n:s.name,inv:Object.fromEntries(Object.entries(s.inv).map(([k,v])=>[k,Math.round(v)]))}));
      o.sample=G.stations.slice(0,3).map(s=>({n:s.name,L:s.last.L,tanks:Object.fromEntries(Object.entries(s.tanks).map(([k,v])=>[k,Math.round(v.vol)])),rep:s.rep}));return o}""")
    print(json.dumps(r,indent=1)[:3500])
    for t in ['pan','siti','lab','comm','cont','mappa','merc','fin']:
        pg.click('#tab-'+t); pg.wait_for_timeout(400); pg.screenshot(path=f'/tmp/m_{t}.png')
    print('ERRS',errs[:10])
    b.close()
