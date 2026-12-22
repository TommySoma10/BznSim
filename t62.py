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
    print(pg.evaluate("""()=>{G.sumMode='off';G.speed=0;const o={};
     const g={ref:38,fcc:22,alk:15,isom:15,eth:10};let P=evalRecipe('gas',g,{},'IT');o.gas=[P.ron,P.mon,P.ar,P.ol,P.bz,P.rvp,P.d,P.ox].map(x=>+x.toFixed(2));o.gasok=specCheck('gas',P,'std',{}).issues;
     for(const [nm,r,a] of [['dsum',{ulsd:93,fame:7},{}],['dwin',{ulsd:70,kero:23,fame:7},{ci:400}]]){P=evalRecipe('dsl',r,a,'IT');o[nm]=[P.cn,P.d,P.pah,P.fl,P.vi,P.cf].map(x=>+x.toFixed(2));const s=specCheck('dsl',P,'std',a);o[nm+'ok']=s.issues}
     o.date=fmtDate(G.t);return o}"""))
    pg.click('#tab-lab');pg.wait_for_timeout(300);pg.click('[data-a=labbase]');pg.wait_for_timeout(200)
    print('Flash' in pg.inner_text('body'),'MON' in pg.inner_text('body'),errs)
