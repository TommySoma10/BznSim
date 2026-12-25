"""t89: prezzi vivi, domanda per carburante e meteo, concorrenti, eventi/decisioni, raccolta punti, fedeltà su misura."""
import sys,json,os
BS=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
OUT=sys.argv[1] if len(sys.argv)>1 and not sys.argv[1].endswith('.py') else None
bad=[]
def ck(n,c,x=''):
    print(('OK   ' if c else 'KO   ')+n,x);  bad.append(n) if not c else None
def start(b,m):
    pg=b.new_page(viewport={'width':390,'height':844});pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)[:200]))
    pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
    pg.goto('file://'+BS+'/lite/index.html');pg.wait_for_timeout(400)
    if m=='st':
        pg.click('[data-a=newst]')
        for i in range(4): pg.wait_for_timeout(250);pg.click('#wnext')
    else:
        pg.click('[data-a=newmag]');pg.wait_for_timeout(400);pg.click('[data-a=wscen][data-id=%s]'%m);pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext')
    pg.wait_for_timeout(1000)
    pg.evaluate("""G.sumMode='off';G.speed=0;window.DAY=n=>{for(let i=0;i<n*1440;i++)step()};
      window.setv=(q,v)=>{const e=document.querySelector(q);if(!e)throw new Error('manca '+q);if(e.type==='checkbox')e.checked=v;else e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};0""")
    return pg
with sync_playwright() as p:
    b=p.chromium.launch()
    pg=start(b,'st')
    r=pg.evaluate("""()=>{const o={};
     o.sum=Object.keys(C).map(cc=>['b95','b98','b100','d','db10','dp','hvo','lpg','cng','h2'].reduce((a,k)=>a+mixShare(cc,k),0)+fleet(cc,0).ev).map(x=>+x.toFixed(3));
     const s=activeSt();const T=G.t,at=(m)=>{G.t=Math.round((Date.UTC(2027,m,16,12)-dateOf(0).getTime())/60000)};
     // stagione e meteo, stesso prezzo
     G.wxA={};G.wxS={};const q=(w,m,k,road)=>{at(m);G.wx[s.cc]=w;const r0=s.road;s.road=road||r0;const v=fuelToday(s,k);s.road=r0;return v};
     o.wx={benzNeveWE:q('snow',0,'b95','hwy'),benzSoleWE:q('sun',0,'b95','hwy'),dieselNeve:q('snow',0,'d'),dieselSole:q('sun',0,'d'),benzLug:q('sun',6,'b95'),benzGen:q('sun',0,'b95')};
     G.wx[s.cc]='rain';o.wr=wxWash(s);G.wx[s.cc]='sun';G.wxP={[s.cc]:'rain'};o.wd=wxWash(s);G.wx[s.cc]='heat';o.sh=wxShop(s);G.t=T;G.wx[s.cc]='sun';G.wxP={};
     // elasticità: +5 c sul diesel non cambia la benzina, riduce il diesel; verde invece del premium
     stRates(s);const a={...s.shares};s.prices.d+=.05;stRates(s);const c={...s.shares};s.prices.d-=.05;stRates(s);o.el=[c.d/a.d,c.b95/a.b95];
     return o}""")
    ck('quote carburanti sommano a 1 in tutti i Paesi',all(abs(x-1)<.02 for x in r['sum']),(min(r['sum']),max(r['sum'])))
    w=r['wx'];ck('neve nel weekend: meno benzina in autostrada',w['benzNeveWE']<w['benzSoleWE']*.95,w);ck('stagione: benzina luglio > gennaio',w['benzLug']>w['benzGen'])
    ck('pioggia ferma il lavaggio, dopo la pioggia riparte',r['wr']<.5 and r['wd']>1.5);ck('caldo: negozio in su',r['sh']>1.1)
    ck('prezzo del diesel tocca solo il diesel',r['el'][0]<.9 and abs(r['el'][1]-1)<1e-6,r['el'])
    r=pg.evaluate("""()=>{const s=activeSt(),o={dec:0,ev:0,days:0};const n0=note;let hit=0;note=function(m,k){if(m.startsWith('❗'))o.dec++;if(/^(❗|📰|⚔️|📣|🎁|🚫|🆕|🔒|🏷️|⚠️|🔬|🧪)/u.test(m))hit=1;return n0(m,k)};
     let ch=0,px=[],gap=0,mg=0,cx=[];for(let d=0;d<180;d++){hit=0;DAY(1);if(hit){o.ev++;gap=0}else mg=Math.max(mg,++gap);const a=avgComp(s,'b95');if(px.length&&Math.abs(a-px[px.length-1])>=.002)ch++;px.push(a);cx.push(s.comps.map(c=>c.px.b95+c.off*0))}
     note=n0;o.mg=mg;o.ch=ch/180;o.range=Math.max(...px)-Math.min(...px);o.types=[...new Set(s.comps.map(c=>c.ty))];o.fin=isFinite(G.cash);return o}""")
    ck('prezzi medi in zona cambiano almeno 4 giorni su 10',r['ch']>=.4,round(r['ch'],2));ck('escursione in 6 mesi oltre 8 centesimi',r['range']>.08,round(r['range'],3))
    ck('almeno una decisione ogni 9 giorni',r['dec']>=20,'%d in 180 giorni'%r['dec']);ck('mai più di 12 giorni senza novità',r['mg']<=12,'max %d, giorni con novità %d/180'%(r['mg'],r['ev']));ck('cassa finita',r['fin'])
    # reazione dei concorrenti: −4 c per 40 giorni contro prezzo medio
    r=pg.evaluate("""()=>{const run=d=>{const s=activeSt();s.comps.forEach((c,i)=>{c.ty=['aggr','disc','foll','prem','opp'][i%5];c.aj=0;c.war=0;c.tr=0;c.cmp=null;c.dry=0});for(const f of s.fuels)s.auto[f]={m:'follow',d};let w=0,aj=0;for(let i=0;i<40;i++){DAY(1);w+=s.comps.some(c=>c.war>0)?1:0;aj+=s.comps.reduce((a,c)=>a+(c.aj||0),0)/s.comps.length}return[aj/40,w,Math.min(...s.comps.map(c=>C[s.cc].lm+c.off+(c.aj||0)))]};const a=run(-.04),b=run(.03);for(const f of activeSt().fuels)activeSt().auto[f]={m:'follow',d:0};return{a,b}}""")
    ck('se tagli di 4 c i concorrenti scendono, se alzi salgono',r['a'][0]<r['b'][0]-.004,r);ck('sotto taglio parte una guerra dei prezzi',r['a'][1]>0);ck('nessuno scende sotto il margine minimo',r['a'][2]>=.0399)
    # tutte le decisioni, tutte le scelte
    r=pg.evaluate("""()=>{const o=[],c0=G.cash;for(const k in DCS){const D=DCS[k];if(D.m==='magnate')continue;const s=activeSt();for(let i=0;i<9;i++){G.cash=5e6;const x=Object.assign(k==='lotto'?{L:1000,p:.6}:D.mk(s),{id:'z',k,s:s.id,exp:9e9});const os=D.o(x);if(i>=os.length)break;D.t(x);const r=os[i][1]();o.push([k,i,r])}s.loc=[]}G.cash=c0;G.dcx=[];return o}""")
    ck('ogni scelta degli eventi dà un esito',all(isinstance(x[2],str) or x[0]=='lotto' for x in r),'%d scelte'%len(r))
    # raccolta punti dall'interfaccia
    pg.evaluate("G.cash=3e5;setTab('loy',true)");pg.wait_for_timeout(200)
    pg.evaluate("""()=>{setv('[data-ch=rpc]','mio');setv('[data-ch=rpf][data-f=name]','Caccia al cannolo');setv('[data-ch=rpf][data-f=days]',45);setv('[data-ch=rpf][data-f=epb]',5);setv('[data-ch=rpf][data-f=dbl]','wk');
      setv('[data-ch=rpz][data-i="0"][data-f=n]','Tazza');setv('[data-ch=rpz][data-i="0"][data-f=c]',4);setv('[data-ch=rpz][data-i="0"][data-f=b]',18);ACT.rpzadd();setv('[data-ch=rpz][data-i="1"][data-f=con]',2.5)}""")
    pg.evaluate("document.getElementById('modal').hidden=true");pg.click('[data-a=rpq]');t=pg.inner_text('#main') if pg.locator('#main').count() else pg.inner_text('body')
    c0=pg.evaluate("G.cash");exp=pg.evaluate("rpSetup(RPF)+rpBuy(RPF)");pg.click('[data-a=rpgo]');r=pg.evaluate("[G.cash,G.rp&&G.rp.f.name,G.rp&&G.rp.f.pz.length,G.rp&&G.rp.end-G.rp.start]")
    ck('raccolta personalizzata lanciata e pagata',r[1:]==['Caccia al cannolo',2,45] and abs(c0-exp-r[0])<.01,r)
    r=pg.evaluate("""()=>{const s=activeSt();DAY(20);stRates(s);const on=s.demand,rp=G.rp;G.rp=null;stRates(s);const off=s.demand;G.rp=rp;const part=rp.p;DAY(45);return{lift:on/off,part,hist:G.rph&&G.rph[0],open:!!G.rp,rep:s.rep}}""")
    ck('la raccolta porta clienti',r['lift']>1.02,round(r['lift'],3));ck('si chiude con bilancio e premi ritirati',not r['open'] and r['hist'] and r['hist']['given']>0,r['hist'])
    # fedeltà su misura
    pg.evaluate("G.lpm='own';G.cash=3e5;ACT.lpnew();setTab('loy',true)");pg.wait_for_timeout(200)
    r=pg.evaluate("""()=>{const s=activeSt();s.lm=3000;for(const [q,v] of [['[data-ch=lpfm][data-f=d]',3],['[data-ch=lpdm][data-i="6"]',2],['[data-ch=lpx][data-f=hm]',2],['[data-ch=lpx][data-f=wp]',20],['[data-ch=lpx][data-f=bd]',200],['[data-ch=lpx][data-f=ref]',100],['[data-ch=lpx][data-f=min]',10],['[data-ch=lpx][data-f=exp]',12],['[data-ch=lpx][data-f=app]','both'],['[data-ch=lpx][data-f=part]','sup'],['[data-ch=lpx][data-f=wb]',2],['[data-ch=lppkt][data-i="2"]','lav']])setv(q,v);
      const o={kd:lpFuelK(s,'d'),kb:lpFuelK(s,'b95')},A=lpStats(s);o.A=[A.rho,A.boost,A.join];const c0=G.cash;const f=(k,v)=>{const x=G.lp[k];G.lp[k]=v;const S=lpStats(s);G.lp[k]=x;return[S.rho,S.join]};
      o.noexp=f('exp',0);o.nopart=f('part','no');o.min=f('min',60);const l0=G.lpt?G.lpt.cost:0;DAY(5);o.cost=(G.lpt.cost-l0)/5;o.lm=s.lm;o.saved=JSON.parse(JSON.stringify(G.lp)).fm.d;return o}""")
    ck('punti tripli sul diesel spostano verso il diesel',r['kd']>r['kb']*2,(round(r['kd'],2),round(r['kb'],2)));ck('scadenza, partner e minimo cambiano attrazione e iscritti',r['noexp'][0]>r['A'][0] and r['nopart'][1]<r['A'][2] and r['min'][0]<r['A'][0]);ck('costo giornaliero positivo e finito',0<r['cost']<2000,round(r['cost'],1))
    ck('tasto Home presente',pg.locator('[data-a=gohome]:visible').count()>0,pg.locator('[data-a=gohome]:visible').count())
    if OUT: pg.evaluate("setTab('loy',true)");pg.wait_for_timeout(200);pg.screenshot(path=OUT+'/t89_loy.png',full_page=True)
    ck('nessun errore (stazione)',not pg.errs,pg.errs[:3])
print('ESITO:','PASS' if not bad else 'FAIL '+str(bad));sys.exit(1 if bad else 0)
