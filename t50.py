import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
import sys,json
acc=int(sys.argv[1])
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route("**/overpass**",lambda r:r.abort())
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Diventa un magnate');pg.wait_for_timeout(600)
    pg.evaluate("W.co.scen='startup'")
    pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1500)
    pg.evaluate("G.sumMode='off';G.speed=0;G.bk={mode:'off',every:30,last:0,n:0}")
    snap="""()=>({cash:G.cash,sites:sitesWorth(),stk:G.stations.reduce((a,st)=>a+st.val*.85+Object.values(st.tanks).reduce((x,t)=>x+t.vol*t.cost,0),0),debt:G.debt,fin:JSON.stringify(G.fin),inv:G.sites.reduce((a,s)=>a+Object.entries(s.inv||{}).reduce((x,[k,v])=>x+v*((s.cost||{})[k]||0),0),0)})"""
    a=pg.evaluate(snap)
    pg.evaluate("""(acc)=>{for(let d=0;d<90;d++){for(let i=0;i<1440;i++)step();if(acc)for(const o of (G.bo||[]).slice())if(o.kind==='fr'&&G.contracts.filter(c=>c.fr).length<acc)ACT.boacc({dataset:{id:o.id}})}}""",acc)
    c=pg.evaluate(snap)
    print('acc',acc,{k:(round((c[k]-a[k])/1e3) if k!='fin' else None) for k in c if k!='fin'})
    fa=json.loads(a['fin']);fc=json.loads(c['fin']);print({k:round((fc[k]-fa[k])/1e3) for k in fc if isinstance(fc[k],(int,float))})
    print('depots',pg.evaluate("G.sites.map(s=>s.type+':'+s.cap+':'+Math.round(Object.values(s.inv||{}).reduce((a,b)=>a+b,0)))"),errs)
