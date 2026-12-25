"""t90: magnate: zone, eventi di rete, trattative fra compagnie, fornitura ai marchi piccoli."""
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
    pg=start(b,'major')
    r=pg.evaluate("""()=>{const o=[];for(const k in DCS){const D=DCS[k];for(let i=0;i<9;i++){const s=activeSt();G.cash=5e8;if(!D.ok(s)){o.push([k,i,'n/d']);break}const x=Object.assign(D.mk(s),{id:'z',k,s:s.id,exp:9e9}),os=D.o(x);if(i>=os.length)break;D.t(x);o.push([k,i,os[i][1]()])}for(const s of G.stations)s.loc=[]}G.dcx=[];
      RPF=rpNew('casa');RPF.no=[G.stations[0].id];DAY(1);ACT.rpq();G.cash=5e8;ACT.rpgo();DAY(10);const a=[G.stations[0].rpp||0,G.stations[1].rpp];
      G.dc=[];dcDaily();return{o,a,ty:[...new Set(G.stations.flatMap(s=>s.comps.map(c=>c.ty)))],fin:isFinite(netWorth())}}""")
    ck('magnate: scelte eventi valide',all(isinstance(x[2],str) or x[0]=='lotto' for x in r['o']),[x[:2] for x in r['o'] if not isinstance(x[2],str) or x[2]=='n/d']);ck('stazione esclusa non partecipa',r['a'][0]==0 and r['a'][1]>0,r['a']);ck('almeno 4 caratteri di concorrenti in rete',len(r['ty'])>=4,r['ty'])
    # zone: la richiesta cambia con il posto
    r=pg.evaluate("""()=>{const o={};const s=G.stations[0],road=s.road,la=s.lat,ln=s.lng;const mk=(t,k)=>{lzOf(s);s.lz.t=t;s.lz.d={gas:0,dsl:0,alt:0,pr:0};return stMix(s,k)};
      o.d=[mk('logi','d'),mk('centro','d')];o.p=[mk('centro','b98'),mk('agri','b98')];o.sum=Object.keys(LZ).map(t=>MIXK.reduce((a,k)=>a+mk(t,k),0)/MIXK.reduce((a,k)=>a+mixShare(s.cc,k),0));
      o.wk=Object.keys(LZ).map(t=>{lzOf(s);s.lz.t=t;const T=G.t;let a=0;for(let d=0;d<364;d++){G.t=T+d*1440;a+=lzVol(s)}G.t=T;return a/364});
      s.lz=null;o.types=[...new Set(G.stations.map(x=>lzOf(x).t))].length;const D=G.stations.filter(x=>x.cc===G.co.cc).map(x=>stMix(x,'d'));o.spread=Math.max(...D)/Math.min(...D);return o}""")
    ck('polo logistico: molto più gasolio che in centro',r['d'][0]>1.5*r['d'][1],[round(x,3) for x in r['d']]);ck('premium: centro molto più che campagna',r['p'][0]>1.5*r['p'][1])
    ck('la zona sposta ma non crea domanda',all(abs(x-1)<1e-6 for x in r['sum']));ck('volume medio annuo neutro per zona',all(abs(x-1)<.03 for x in r['wk']),[round(x,3) for x in r['wk']])
    ck('rete con zone diverse nello stesso Paese',r['types']>=4 and r['spread']>1.25,(r['types'],round(r['spread'],2)))
    # dinamica magnate: 180 giorni
    r=pg.evaluate("""()=>{G.dc=[];G.dcL=null;G.rp=null;const o={dec:0,ev:0,mg:0,big:0,ks:{}};let hit=0,gap=0;const n0=note;note=function(m,k){if(m.startsWith('❗')){o.dec++}if(/^(❗|📰|⚔️|📣|🎁|📉|📈|🆕|🔒|🏗️|🏛️|🔴|🛢️|🚨|⏳|🤝)/u.test(m)){hit=1;const e=[...m][0];o.ks[e]=(o.ks[e]||0)+1}return n0(m,k)};
      for(let d=0;d<180;d++){hit=0;DAY(1);if(hit){o.ev++;gap=0}else o.mg=Math.max(o.mg,++gap)}note=n0;o.fin=isFinite(netWorth());return o}""")
    ck('magnate: almeno una decisione ogni 5 giorni',r['dec']>=36,'%d in 180 giorni'%r['dec']);ck('magnate: mai più di 5 giorni senza novità',r['mg']<=5,'max %d, giorni con novità %d/180 %s'%(r['mg'],r['ev'],r['ks']))
    # trattative dall'interfaccia
    pg.evaluate("document.getElementById('modal').hidden=true;G.cash=3e10;G.ma.neg=[];setTab('corp',true)");pg.wait_for_timeout(200)
    r=pg.evaluate("""()=>{const o={},M=maInit(),R=Math.random;const big='MOL',sm=Object.values(M.co).filter(c=>!c.big).sort((a,b)=>a.sz-b.sz)[0];o.sm=sm&&sm.n;const go=(n,pct,x)=>{MAF.n=n;setv('[data-ch=maf][data-f=n]',n);setv('[data-ch=maf][data-f=pct]',pct);setv('[data-ch=maf][data-f=x]',x);document.querySelector('[data-a=masend]').click();return M.neg.find(y=>y.n===n)};
      Math.random=()=>.5;for(const c of Object.values(M.co))c.no=0;
      let x=go(big,10,40);x.day=0;maStep(x);o.low=[!M.neg.length,M.co[big].no>dayOf(G.t)];
      M.co[big].no=0;x=go(big,10,95);x.p=x.r*.9;x.day=0;maStep(x);o.cnt=x.st==='counter'&&x.ask>=x.r;const n0=G.acqN||0,sz=maSize(M.co[big]),c0=G.cash,nw0=netWorth();renderMain();document.querySelector('[data-a=maacc]').click();o.buy=[(G.acqN||0)-n0,sz-maSize(M.co[big]),Math.round(c0-G.cash),x.ask];
      x=go(big,5,110);x.p=x.r*1.05;x.day=0;Math.random=()=>.01;maStep(x);o.riv=!!x.riv&&x.st==='counter';Math.random=()=>.5;x.exp=0;maStep(x);o.exp=!M.neg.length;
      if(sm){sm.no=0;const s=G.stations.find(q=>q.cc===sm.cc);s.comps.push(Object.assign({},s.comps[0],{b:sm.b,n:sm.n}));const k=s.comps.filter(q=>q.b===sm.b).length;x=go(sm.n,100,190);x.day=0;maStep(x);o.whole=[M.own.includes(sm.n),!M.co[sm.n],s.comps.filter(q=>q.b===sm.b).length<k]}
      M.co[big].no=0;x=go(big,50,200);G.cash=100;x.day=0;maStep(x);o.broke=!M.neg.length&&G.cash===100;G.cash=5e8;Math.random=R;return o}""")
    ck('offerta ridicola: rifiuto e porta chiusa',all(r['low']));ck('offerta vicina: controproposta',r['cnt']);b2=r['buy'];ck('acquisto parziale: stazioni e cassa tornano',b2[0]==b2[1]>0 and b2[2]==b2[3],b2);ck('un rivale può rilanciare e la trattativa scade',r['riv'] and r['exp']);ck('intero marchio comprato, sparisce accanto ai miei',r.get('whole') and all(r['whole']),(r['sm'],r.get('whole')));ck('senza fondi l\'affare salta e non paghi',r['broke'])
    # fornitura ai marchi piccoli
    r=pg.evaluate("""()=>{const o={},M=maInit();G.sreq=[];G.contracts=G.contracts.filter(c=>!c.sup);const c=Object.values(M.co).find(c=>!c.big&&c.sz>10);if(!c)return{no:1};const x=srMake(c);G.sreq.push(x);o.big=srTry(x,x.top*1.3);o.ask=x.ask<=x.top;setTab('cont',true);document.querySelector('[data-a=srgo][data-v]').click();o.n=G.contracts.filter(q=>q.sup).length;const q=()=>G.contracts.filter(q=>q.sup);DAY(21);o.sold=q().reduce((a,c)=>a+c.sold,0);o.need=x.Lw*3;o.fail=q().map(c=>c.fail);
      const y=srMake(c);G.sreq.push(y);o.out=srTry(y,y.top*3);for(const k of q())k.end=G.t;DAY(1);o.ren=G.sreq.some(z=>z.n===c.n&&z.ren);return o}""")
    if r.get('no'): ck('esiste un marchio piccolo',False)
    else: ck('fornitura: prezzo alto → controproposta, poi firma',r['big']=='counter' and r['ask'] and r['n']==2,r);ck('fornitura: litri consegnati davvero',r['sold']>.8*r['need'],(round(r['sold']),r['need']));ck('prezzo assurdo perde il cliente, fine contratto propone rinnovo',r['out']=='no' and r['ren'])
    ck('tasto Home presente',pg.locator('[data-a=gohome]:visible').count()>0)
    if OUT:
        for t in ('pan','corp','cont','day'): pg.evaluate("G.speed=0;document.getElementById('modal').hidden=true;setTab('%s',true)"%t);pg.wait_for_timeout(300);pg.screenshot(path=OUT+'/t90_%s.png'%t,full_page=True)
    r=pg.evaluate("()=>{const s=JSON.stringify(G);return s.length>1000&&!/NaN/.test(s)}");ck('stato salvabile',r);ck('nessun errore (magnate)',not pg.errs,pg.errs[:3])
print('ESITO:','PASS' if not bad else 'FAIL '+str(bad));sys.exit(1 if bad else 0)
