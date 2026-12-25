import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
# Attriti logistici: variazione dei tempi di consegna (coda lunga), ritardi da evento, nessun effetto fuori dal magnate.
ok=True
def chk(n,c,extra=''):
    global ok;ok&=bool(c);print(('PASS' if c else 'FAIL'),n,extra)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1100,'height':800});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('[data-a=newmag]');pg.wait_for_timeout(500);pg.click('[data-a=wscen][data-id=major]');pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1500)
    pg.evaluate("G.sumMode='off';G.speed=0;G.cash=2e9")
    s=pg.evaluate("""(()=>{const a=[];for(let i=0;i<20000;i++)a.push(lgFactor());a.sort((x,y)=>x-y);return {min:a[0],med:a[10000],p95:a[19000],big:a.filter(x=>x>1.45).length/20000,mean:a.reduce((x,y)=>x+y)/20000}})()""")
    chk('fattore tempi: minimo >= 0,95',s['min']>=.95,str(s))
    chk('mediana tra +2% e +12% sulla tabella',1.02<=s['med']<=1.12)
    chk('ritardi seri (>+45%) fra il 3% e il 8% dei carichi',.03<=s['big']<=.08,'%.3f'%s['big'])
    r=pg.evaluate("""(()=>{const rf=G.sites.find(s=>s.type==='refinery');rf.inv={};rf.cost={};G.ships.length=0;let late=0,n=0,min=9;
      for(let i=0;i<60;i++){G.ships.length=0;buyCrude(rf,'brent',100000);const x=G.ships[0],nom=CR.brent.lead*1440;const f=(x.eta-G.t)/nom;n++;if(f>1.02)late++;min=Math.min(min,f);if(!x.j)return 'nojflag'}
      return {n,late,min}})()""")
    chk('greggio: tempi variati, mai molto più veloci della tabella, quasi sempre più lenti',isinstance(r,dict) and r['min']>=.949 and r['late']>=n if (n:=40) else False,str(r))
    r=pg.evaluate("""(()=>{G.ships.length=0;const rf=G.sites.find(s=>s.type==='refinery');buyCrude(rf,'brent',100000);buyCrude(rf,'wti',100000);const e0=G.ships.map(x=>x.eta);
      const EV=EVENTS.find(e=>e.n.startsWith('Tempesta nel Med'));EV.fn();const e1=G.ships.map(x=>x.eta);return {e0,e1,d:G.ships.map(x=>x.delay),log:G.log[0].m}})()""")
    chk('evento «porti chiusi» ritarda tutti i carichi via mare di 2–6 giorni',all(1440*1.99<=b-a<=1440*6.01 for a,b in zip(r['e0'],r['e1'])),str(r['log']))
    r=pg.evaluate("""(()=>{G.ships.length=0;const a=G.sites.find(s=>s.type==='depot'),d=G.sites.filter(s=>s.type==='depot')[1];addInv(a,'fin:b95',1e6,.6);transferInv(a,d,'fin:b95',200000,'truck');const x=G.ships[0],e0=x.eta;EVENTS.find(e=>e.n.startsWith('Sciopero degli autotrasp')).fn();const e1=x.eta;
      G.ships.length=0;buyCrude(G.sites.find(s=>s.type==='refinery'),'brent',100000);const y=G.ships[0],f0=y.eta;EVENTS.find(e=>e.n.startsWith('Sciopero degli autotrasp')).fn();return {truck:e1-e0,sea:y.eta-f0}})()""")
    chk('sciopero camionisti: ritarda i camion, non le navi',1440*.99<=r['truck']<=1440*3.01 and r['sea']==0,str(r))
    r=pg.evaluate("""(()=>{let all=true;for(let i=0;i<400;i++){try{randomEvent()}catch(e){all=false}}return {all}})()""")
    chk('randomEvent con i nuovi eventi non solleva eccezioni (400 estrazioni)',r['all'])
    chk('nessun errore di pagina',not errs,str(errs[:2]))
print('ESITO t88:','PASS' if ok else 'FAIL');sys.exit(0 if ok else 1)
