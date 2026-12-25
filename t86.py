import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
# Flussi: il registro non cambia il gioco, copre le variazioni di giacenza, la cassa quadra, la scheda Flussi si vede bene a 390 e 1100 px.
ok=True
def chk(n,c,extra=''):
    global ok;ok&=bool(c);print(('PASS' if c else 'FAIL'),n,extra)
SH='/tmp/claude-0/s/291157650292/scratchpad/'
def start(pg,off):
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('[data-a=newmag]');pg.wait_for_timeout(500);pg.click('[data-a=wscen][data-id=major]');pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1500)
    pg.evaluate("G.sumMode='off';G.speed=0;G.bk={mode:'off',every:30,last:0,n:0};window.FLOFF=%s"%('true' if off else 'false'))
RUN="""(n)=>{for(let d=0;d<n;d++){for(let i=0;i<1440;i++)step();
  for(const s of G.sites)if(s.type==='depot'){for(const f of ['b95','d']){const k='fin:'+f;const need=3e6-(s.inv[k]||0);if(need>3e5)marketBuy(s,k,Math.min(need,(s.cap-siteTot(s)-inboundTo(s))/2))}}
  for(const o of (G.bo||[]).slice())if(o.kind==='fr'&&G.contracts.filter(c=>c.fr).length<40)ACT.boacc({dataset:{id:o.id}})}}"""
res={}
with sync_playwright() as p:
    b=p.chromium.launch()
    for off in (True,False):
        pg=b.new_page(viewport={'width':1100,'height':800});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
        start(pg,off)
        if off: SNAP=pg.evaluate("JSON.stringify(G)")
        pg.evaluate("""(j)=>{G=JSON.parse(j);G.speed=0;let a=12345;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}""",SNAP)
        if not off:
            pg.evaluate("G.fl=null;window.S0=(()=>{const o={};for(const s of G.sites){let t=0;for(const k in s.inv)t+=s.inv[k];o[s.id]=t}for(const x of G.ships)o[x.to]=(o.[x.to]||0)+x.L;return o})()".replace('o.[','o['))
        pg.evaluate(RUN,25)
        res[off]=pg.evaluate("({cash:G.cash,nw:netWorth(),inv:G.sites.map(s=>siteTot(s)),ships:G.ships.length,sites:G.sites.length,contracts:G.contracts.length})")
        if off:
            chk('registro spento: nessuna voce registrata',pg.evaluate("!G.fl||(G.fl.days.every(d=>!Object.keys(d.c).length)&&!Object.keys(G.fl.cur.c).length)"));pg.close();continue
        chk('registro: giorni chiusi >= 20',pg.evaluate("G.fl.days.length")>=20,str(pg.evaluate("G.fl.days.length")))
        chk('nessun errore di pagina',not errs,str(errs[:2]))
        r=pg.evaluate("""(()=>{const f=G.fl,all=f.days.concat([f.cur]);const dif={};for(const b of all)for(const id in b.s)for(const k in b.s[id]){const z=b.s[id][k];dif[id]=(dif[id]||0)+z[0]+z[1]+z[2]+z[3]}
          const now={};for(const s of G.sites){let t=0;for(const k in s.inv)t+=s.inv[k];now[s.id]=t}for(const x of G.ships)now[x.to]=(now[x.to]||0)+x.L;
          const bad=[];for(const id in now){const real=now[id]-(S0[id]||0),led=dif[id]||0;if(Math.abs(real-led)>Math.max(50,Math.abs(real)*1e-6))bad.push([id,Math.round(real),Math.round(led)])}
          let maxres=0,cashok=true;for(const b of f.days){let sm=b.res;for(const k in b.c)sm+=b.c[k][0];if(Math.abs(sm-(b.cash1-b.cash0))>.01)cashok=false}
          return {bad,n:Object.keys(now).length,cashok,cats:Object.keys(f.days[f.days.length-1].c)}})()""")
        chk('litri: il registro spiega le variazioni di giacenza+transito di ogni sito',not r['bad'],str(r['bad'][:4])+' siti '+str(r['n']))
        chk('cassa: voci + altro = variazione di cassa, ogni giorno',r['cashok'],str(r['cats']))
        chk('greggio acquistato e raffinato registrati',pg.evaluate("(()=>{const A=flAgg(60);return !!A.c.crude&&A.c.crude[0]<0&&!!A.c.refine})()"))
        pg.evaluate("setTab('flussi',true)");pg.wait_for_timeout(300)
        chk('scheda Flussi: diagramma, allarmi, bilancio, cassa',all(pg.locator('#view-main :text(\"%s\")'%t).count()>=1 for t in ['Allarmi e colli di bottiglia','Dove va il carburante','Bilancio fisico per sito','Flussi di cassa','Carichi in viaggio']))
        chk('diagramma SVG con almeno un collegamento',pg.evaluate("document.querySelectorAll('.flsvg path').length")>=1,str(pg.evaluate("document.querySelectorAll('.flsvg path').length")))
        chk('Home visibile',pg.evaluate("[...document.querySelectorAll('[data-a=gohome]')].some(e=>e.getBoundingClientRect().width>0)"))
        pg.screenshot(path=SH+'flussi_1100.png',full_page=False)
        # trasferimento da suggerimento
        r=pg.evaluate("""(()=>{const ds=G.sites.filter(s=>s.type==='depot');if(ds.length<2)return null;const a=ds[0],bb=ds[1];addInv(a,'fin:b95',2e6,.6);const n0=G.ships.length,lk0=Object.keys(flB().cur.lk).length;
          ACT.flxfer({dataset:{from:a.id,to:bb.id,k:'fin:b95',l:'100000',mode:'truck'}});const x=G.ships[G.ships.length-1];return {n:G.ships.length-n0,fid:x&&x.fid===a.id,t0:x&&x.t0===G.t,lk:Object.keys(flB().cur.lk).length-lk0}})()""")
        chk('azione «Esegui» crea la spedizione e il collegamento nel registro',r and r['n']==1 and r['fid'] and r['t0'] and r['lk']==1,str(r))
        for w,h in ((390,800),):
            pg.set_viewport_size({'width':w,'height':h});pg.wait_for_timeout(300);pg.evaluate("setTab('flussi',true)");pg.wait_for_timeout(300)
            o=pg.evaluate("({ov:document.documentElement.scrollWidth-innerWidth,home:[...document.querySelectorAll('[data-a=gohome]')].some(e=>e.getBoundingClientRect().width>0&&getComputedStyle(e).visibility!=='hidden')})")
            chk('390 px: nessun overflow orizzontale della pagina e Home presente',o['ov']<=1 and o['home'],str(o))
            pg.screenshot(path=SH+'flussi_390.png',full_page=True)
        pg.close()
chk('NEUTRALITÀ: con e senza registro stessa cassa, patrimonio, giacenze, carichi, contratti',res[True]==res[False],str(res))
print('ESITO t86:','PASS' if ok else 'FAIL');sys.exit(0 if ok else 1)
