import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
    for i in range(4):pg.click('#wnext');pg.wait_for_timeout(200)
    pg.evaluate("G.sumMode='off';G.speed=0;G.bk={mode:'off',every:30,last:0,n:0};const st=activeSt();st.road='hwy';G.cash=5e6;G.t=800*1440;G.tf=G.t;st.evc=[];addCharger(st,'t350');")
    print(pg.evaluate("(()=>{const st=activeSt();let s=0;for(let h=0;h<24;h++)s+=truckBase(st,h)*60*etShare(st.cc,G.t);return [st.base0,s,etShare(st.cc,G.t)].join(' ')})()"))
    pg.evaluate("for(let i=0;i<10*1440;i++)step()")
    print(pg.evaluate("[(G.tot.kwhT||0)/10,activeSt().day.etLost].join(' ')"))
