import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
import sys,json
scen=sys.argv[1];acc=int(sys.argv[2])
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route("**/overpass**",lambda r:r.abort())
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('text=Diventa un magnate');pg.wait_for_timeout(600)
    pg.evaluate("W.co.scen='%s'"%scen)
    pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1500)
    pg.evaluate("G.sumMode='off';G.speed=0;G.bk={mode:'off',every:30,last:0,n:0}")
    pg.evaluate("G.sites.forEach(s=>{if(s.type==='refinery'){s.autoCrude=1;s.autoSell=1}})") if len(sys.argv)>3 else None
    pg.evaluate('window.NOBOT=%s'%('true' if len(sys.argv)>4 else 'false'))
    if os.environ.get('CRN','1')=='1':
        # numeri casuali comuni: mercato/eventi/rivali su un flusso separato dal resto, così strategie diverse vedono lo stesso mondo
        pg.evaluate("""(seed)=>{let a=(seed*2654435761+12345)>>>0;const R=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
        for(const n of ['marketHour','dailyClose','dailyComp','randomEvent','rvStep']){const o=window[n];if(typeof o!=='function')continue;window[n]=function(){const q=Math.random;Math.random=R;try{return o.apply(this,arguments)}finally{Math.random=q}}}}""",int(os.environ.get('BS_SEED','1')))
    FL=int(os.environ.get('FLEET','0'))
    if FL:pg.evaluate("(n)=>{ACT.logbuy({dataset:{m:'truck',n:String(n)}})}",FL)
    if os.environ.get('XJS'):pg.evaluate(os.environ['XJS'])
    nw0=pg.evaluate("netWorth()");print(scen,acc,'NW0',round(nw0/1e6,1))
    js="""(acc)=>{for(let d=0;d<30;d++){for(let i=0;i<1440;i++)step();
      if(!window.NOBOT&&d%(acc>=100?1:3)===0){for(const s of G.sites)if(s.type==='depot'){for(const f of ['b95','d']){const k='fin:'+f;const need=(acc>=100?4e6:2.5e6)-(s.inv[k]||0);if(need>3e5)marketBuy(s,k,Math.min(need,(s.cap-siteTot(s)-inboundTo(s))/2))}}}
      for(const o of (G.bo||[]).slice())if(o.kind==='fr'&&G.contracts.filter(c=>c.fr).length<acc)ACT.boacc({dataset:{id:o.id}})}}"""
    out=[]
    import os
    NM=int(os.environ.get('MONTHS','12'))
    for m in range(NM):
        pg.evaluate(js,acc)
        if m%6==5:print(scen,'mese',m+1,pg.evaluate("({nw:Math.round(netWorth()/1e6),camp:G.camp&&G.camp.ch,end:G.camp&&G.camp.end,cri:(G.cri||[]).length,news:(G.news||[]).filter(n=>/crisi|sciopero|embargo|blocco|attacco/i.test(n.n)).length,rep:Math.round(G.co.rep),nan:JSON.stringify(G).includes('NaN')})"),errs[:2],flush=True)
        out.append((round(pg.evaluate("netWorth()")/1e6,1),pg.evaluate("G.contracts.filter(c=>c.fr).length/2"),round(pg.evaluate("G.co.rep"))))
    print(scen,acc,'NW/aff/rep',out[2],out[5],out[8],out[-1],'ΔNW/yr',round((out[-1][0]-nw0/1e6)/(NM/12),2),'M',errs)
    print('RESULT',json.dumps({'scen':scen,'acc':acc,'seed':int(os.environ.get('BS_SEED','1')),'nw0':round(nw0/1e6,2),'nw':[o[0] for o in out],'aff':out[-1][1],'rep':out[-1][2],'errs':errs[:3]}))
