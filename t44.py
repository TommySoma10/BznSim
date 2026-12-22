import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Diventa un magnate');pg.wait_for_timeout(600)
    pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1000)
    pg.evaluate("G.sumMode='off';G.speed=0")
    js="""([rec,add])=>{const P=evalRecipe('dsl',rec,add,'IT');const s=specCheck('dsl',P,'std',add);return JSON.stringify([P.cn.toFixed(1),P.d.toFixed(0),P.s.toFixed(1),P.fame.toFixed(1),P.hvo.toFixed(0),s.ok,s.std,s.issues])}"""
    for rec in [{'hvo':100},{'hvo':98,'fame':2},{'hvo':100,'ulsd':0},{'ulsd':73,'hvo':20,'fame':7},{'hvo':60,'ulsd':33,'fame':7}]:
        print(rec,pg.evaluate(js,[rec,{}]))
    print(errs)
