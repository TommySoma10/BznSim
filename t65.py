import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route("**/overpass**",lambda r:r.abort())
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Diventa un magnate');pg.wait_for_timeout(600)
    pg.evaluate("W.co.scen='major'");pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1500)
    print(pg.evaluate("""()=>{G.sumMode='off';G.speed=0;const o={};const cc=G.co.cc;
     // basi in entrambe le stagioni
     for(const m of ['2027-01-10','2027-07-10']){G.t=Math.round((new Date(m+'T08:00:00Z')-new Date(G.t0||0))/60000)||G.t}
     for(const id of ['b95','b98','d','dp','hvo']){const p=stdProd(id),P=evalRecipe(p.fam,p.rec,p.add,cc),s=specCheck(p.fam,P,p.tier,p.add);o[id]=[s.ok,s.issues.join('|'),+(P.cost).toFixed(3),+wFuel(id,cc).toFixed(3)]}
     // hvo prodotto in lab
     const r=saveProduct({fam:'dsl',rec:{hvo:100},add:{},cc,name:'HVO Test',tier:'std',col:'#0f0',pp:1.99});o.save=[r.ok,r.m,cmpKey(r.p&&r.p.id),r.p&&r.p.pp];
     const s=G.sites.find(x=>x.type==='refinery'||1);G.cash=1e9;const pr=marketBuy(s,'c:hvo',1e6);const pd=produce(s,r.p.id,1e6);o.prod=[pr.ok,pd.ok,pd.m,+keyPrice('fin:'+r.p.id,cc).toFixed(3),+(s.cost['fin:'+r.p.id]||0).toFixed(3)];
     return o}"""),errs)
