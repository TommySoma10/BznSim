import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page()
    pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
    pg.goto(BSU+'benzinaio-simulator.html'); pg.wait_for_timeout(300)
    pg.click('[data-a=newmag]'); pg.click('#wnext'); pg.fill('#cname','Test'); pg.click('#wnext'); pg.click('#wnext'); pg.wait_for_timeout(500)
    r=pg.evaluate("""()=>{const o={};
     const rec={ref:40,alk:25,fcc:10,isom:10,eth:10,etbe:5};const P=evalRecipe('gas',rec,{det:300},'IT');o.P=P;o.sp=specCheck('gas',P,'prem');
     const rec2={ref:38,fcc:22,alk:15,isom:15,eth:10};const P2=evalRecipe('gas',rec2,{det:250},'IT');o.P2=P2;o.sp2=specCheck('gas',P2,'std');
     const D=evalRecipe('dsl',{ulsd:73,hvo:20,fame:7},{ci:1000},'IT');o.D=D;o.spD=specCheck('dsl',D,'prem');
     const D2=evalRecipe('dsl',{ulsd:92,fame:7,kero:1},{},'IT');o.D2=D2;o.spD2=specCheck('dsl',D2,'std');
     return o}""")
    print(json.dumps(r,indent=1))
    b.close()
