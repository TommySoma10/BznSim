import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
    for i in range(4):pg.click('#wnext');pg.wait_for_timeout(200)
    pg.evaluate("G.sumMode='off';G.speed=0;G.bk={mode:'off',every:30,last:0,n:0};G.cash=1e6")
    print(pg.evaluate("(()=>{const st=activeSt();return [st.fuels.join(),adLvl(st,'b95'),adLvl(st,'b98'),addCostL(st,'gas','b95').toFixed(4),addCostL(st,'gas','b98').toFixed(4)].join(' ')})()"))
    pg.evaluate("{const st=activeSt();if(!st.fuels.includes('b98'))addFuel(st,'b98',.35);CHG.addpre({value:'2'});CHG.specp({value:'a95',dataset:{f:'b98'}})}")
    print(pg.evaluate("(()=>{const st=activeSt();return [fuelName(st,'b98'),spec95Legit(st,'b98'),addCostL(st,'gas','b98').toFixed(4),addCostL(st,'gas','b95').toFixed(4),spec95Mult(st,'b98')].join(' | ')})()"))
    pg.evaluate("CHG.addpre({value:'0'})");print('fake',pg.evaluate("spec95Mult(activeSt(),'b98')"))
    r0=pg.evaluate("activeSt().rep");pg.evaluate("for(let i=0;i<5*1440;i++)step()");print('rep',r0,pg.evaluate("activeSt().rep"))
    print('card',pg.evaluate("addCard(activeSt()).includes('EN 228')"))
    print('spec',pg.evaluate("[specCheck('gas',{ron:95,s:5,bz:.5,eth:10,ox:3,rvp:50,d:745},'prem',{}).ok,specCheck('gas',{ron:95,s:5,bz:.5,eth:10,ox:3,rvp:50,d:745},'prem',{det:250,dep:120}).ok,specCheck('gas',{ron:95,s:5,bz:.5,eth:10,ox:3,rvp:50,d:745},'std',{}).ok].join()"))
    pg.evaluate("SXF.base='add';SXF.name='Tit';SXF.add={det:250,dep:120};ACT.sxmake()");print('sx',pg.evaluate("G.products.filter(p=>p.sx).map(p=>p.n+':'+p.P.ron+':'+p.Q.toFixed(2)).join()"))
    pg.evaluate("SXF.base='add';SXF.name='Bad';SXF.add={};ACT.sxmake()");print('sx bad',pg.evaluate("G.products.filter(p=>p.sx).length"))
    print('NaN',pg.evaluate("JSON.stringify(G).includes('NaN')"),errs)
