import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
# Logistica propria: tariffa esterna senza mezzi, mezzi propri con costo fisso e capacità, ritorno alla tariffa esterna a capacità esaurita, vendita, spedizioni fra siti, patrimonio.
ok=True
def chk(n,c,extra=''):
    global ok;ok&=bool(c);print(('PASS' if c else 'FAIL'),n,extra)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1100,'height':800});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(400)
    pg.click('[data-a=newmag]');pg.wait_for_timeout(500);pg.click('[data-a=wscen][data-id=regional]');pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1500)
    pg.evaluate("G.sumMode='off';G.speed=0;G.cash=500e6")
    pg.click('#tab-cont');pg.wait_for_timeout(300)
    chk('scheda Logistica propria presente',pg.locator('text=Logistica propria').count()>=1)
    r=pg.evaluate("""(()=>{const dep=G.sites.find(s=>s.type==='depot'),st=G.stations[0];addInv(dep,'fin:b95',3e6,.60);const d=dist(dep,st);
      const q0=brandQuotes(st,'b95').find(q=>q.id==='dep:'+dep.id);return {d,q0:q0.pf(20000),out:.0105*d/100+.003,c0:dep.cost['fin:b95']}})()""")
    chk('senza mezzi propri: tariffa esterna invariata',abs(r['q0']-r['c0']-r['out'])<1e-9,str(r))
    # compro 2 camion: un viaggio da 30000 L
    pg.evaluate("ACT.logbuy({dataset:{m:'truck',n:'2'}})")
    r=pg.evaluate("""(()=>{const dep=G.sites.find(s=>s.type==='depot'),st=G.stations[0],d=dist(dep,st);const q=brandQuotes(st,'b95').find(q=>q.id==='dep:'+dep.id);
      const c0=dep.cost['fin:b95'];return {d,own:q.pf(30000)-c0,out:.0105*d/100+.003,free:logFree('truck',d),cap:2*30000*logTrips('truck',d)}})()""")
    chk('con 2 camion il pieno carico costa meno della tariffa esterna',r['own']<r['out'],str(r))
    chk('capacità giornaliera = camion × carico × viaggi',abs(r['free']-r['cap'])<1,'%d L/giorno'%r['free'])
    # ordino fino a esaurire la capacità
    r=pg.evaluate("""(()=>{const dep=G.sites.find(s=>s.type==='depot'),st=G.stations[0],d=dist(dep,st);const free0=logFree('truck',d);
      st.tanks.b95.vol=0;st.tanks.b95.cap=2e6;const res=placeOrder(st,'b95',Math.floor(free0/1000)*1000,'dep:'+dep.id);const free1=logFree('truck',d);
      const q=brandQuotes(st,'b95').find(q=>q.id==='dep:'+dep.id);return {ok:res.ok,free0,free1,p:q.pf(20000)-dep.cost['fin:b95'],out:.0105*d/100+.003,st:JSON.stringify(logS().st)}})()""")
    chk('ordine commissiona la capacità',r['ok']==1 and r['free1']<r['free0']*0.1,str(r))
    chk('capacità esaurita: si torna alla tariffa esterna',abs(r['p']-r['out'])<1e-6,'%.5f vs %.5f'%(r['p'],r['out']))
    # costi fissi
    c0=pg.evaluate("G.cash");f=pg.evaluate("G.lg.truck*LOGV.truck.fix")
    pg.evaluate("for(let i=0;i<1440;i++)step()")
    pg.evaluate("G.lg.st.fix>0")
    chk('costo fisso giornaliero registrato',pg.evaluate("G.lg.st.fix")>=f,'%s €/giorno, pagati %s'%(f,pg.evaluate("Math.round(G.lg.st.fix)")))
    # patrimonio: acquisto non azzera il valore
    r=pg.evaluate("(()=>{const n0=netWorth();ACT.logbuy({dataset:{m:'ship',n:'1'}});return [n0,netWorth(),n0-netWorth()]})()")
    chk('acquisto nave: patrimonio scende solo del 30% del prezzo',abs(r[2]-18e6*.3)<2e5,str(r))
    # spedizione fra siti con nave propria
    r=pg.evaluate("""(()=>{const sites=G.sites;const a=sites.find(s=>s.type==='refinery'),dp=sites.find(s=>s.type==='depot');addInv(a,'c:ref',2e6,.5);
      const t0=transferCost(a,dp,'ship');const res=transferInv(a,dp,'c:ref',1e6,'truck');return {res:res.m,used:JSON.stringify(logS().used)}})()""")
    chk('spedizione con camion propri registrata',r['res'].startswith('Spediti') ,str(r))
    pg.evaluate("ACT.logsell({dataset:{m:'truck'}});ACT.logsell({dataset:{m:'truck'}})");chk('vendita mezzi',pg.evaluate("G.lg.truck")==0)
    pg.evaluate("for(let i=0;i<20*1440;i++)step()")
    chk('nessun NaN dopo 20 giorni',pg.evaluate("!JSON.stringify(G).includes('NaN')"))
    pg.click('#tab-cont');pg.wait_for_timeout(300);chk('scheda dopo le operazioni',pg.locator('text=bilancio').count()>=1)
    chk('nessun errore di pagina',not errs,str(errs[:3]))
print('ESITO t84:','PASS' if ok else 'FAIL');sys.exit(0 if ok else 1)
