/* ===== CORE: utilità, mercato, prezzi, stazioni, simulazione ===== */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const rnd=(a,b)=>a+Math.random()*(b-a), rint=(a,b)=>Math.floor(rnd(a,b+1));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const pois=l=>{if(l<=0)return 0;if(l>30)return Math.max(0,Math.round(l+Math.sqrt(l)*gauss()));const L=Math.exp(-l);let k=0,p=1;do{k++;p*=Math.random()}while(p>L);return k-1};
const hs=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0)/4294967296};
const eur=(v,d=0)=>(v<0?'-':'')+'€'+Math.abs(v).toLocaleString('it-IT',{minimumFractionDigits:d,maximumFractionDigits:d});
const eurM=v=>{const a=Math.abs(v),s=v<0?'-':'';return a>=1e9?s+'€'+(a/1e9).toFixed(2).replace('.',',')+' mld':a>=1e6?s+'€'+(a/1e6).toFixed(2).replace('.',',')+' M':a>=1e4?s+'€'+Math.round(a/1e3).toLocaleString('it-IT')+' k':eur(v)};
const num=(v,d=0)=>(+v).toLocaleString('it-IT',{minimumFractionDigits:d,maximumFractionDigits:d});
const lit=v=>Math.abs(v)>=1e6?num(v/1e6,2)+' M L':Math.abs(v)>=1e4?num(v/1e3,0)+' k L':num(v)+' L';
const pr=v=>(+v).toFixed(3).replace('.',',');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dist=(a,b)=>{const R=6371,t=Math.PI/180,dl=(b.lat-a.lat)*t,dn=(b.lng-a.lng)*t;const x=Math.sin(dl/2)**2+Math.cos(a.lat*t)*Math.cos(b.lat*t)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(x))*1.25};

let G=null;
const SAVEKEY='benzinaio_sim_save_v1',MODKEY='benzinaio_sim_mods_v1';
const T0=Date.UTC(2027,0,4); // lunedì
const dateOf=t=>new Date(T0+t*60000), hourOf=t=>Math.floor(t/60)%24, dowOf=t=>Math.floor(t/1440)%7, dayOf=t=>Math.floor(t/1440);
const fmtDate=t=>{const d=dateOf(t);return['Lun','Mar','Mer','Gio','Ven','Sab','Dom'][dowOf(t)]+' '+d.getUTCDate()+' '+MESI[d.getUTCMonth()]+' '+d.getUTCFullYear()};
const fmtTime=t=>String(hourOf(t)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
const isSummer=t=>{const m=dateOf(t).getUTCMonth();return m>=3&&m<=8};
const ZS=()=>({L:{},rev:0,cogs:0,shop:0,shopC:0,tips:0,served:0,lost:0,perfect:0,timeout:0,spill:0});

/* ---------- info carburanti / marchi ---------- */
function finfo(id){return FU[id]||(G&&G.products.find(p=>p.id===id))||{id,n:id,fam:'gas',u:'L',prem:0,col:'#999',tier:'std'}}
function cmpKey(id){const f=finfo(id);if(FU[id])return FU[id].cmp||id;if(f.cx&&f.fam==='dsl'&&f.P&&f.P.hvo>=98)return'hvo';if(f.cx&&f.fam==='dsl'&&f.add&&f.add.b10&&f.tier!=='prem')return'db10';if(f.fam==='gas')return f.tier==='prem'?'b98':'b95';return f.tier==='prem'?'dp':'d'}
function ownBrand(){const c=G.co;return{id:'own',n:c.name,c:c.c1,c2:c.c2,pull:.85+.25*clamp(c.rep/100,0,1),mk:0,pg:'',pd:'',logo:c.logo}}
function brandObj(st){if(st.brand==='white')return Object.assign({},WHITE,{n:st.name||'Pompa bianca'});if(st.brand==='own')return ownBrand();return BR[st.brand]||WHITE}
function fuelName(st,id){const f=finfo(id);if(f.cx)return f.n;const b=st&&st.brand&&st.brand!=='own'&&st.brand!=='white'?BR[st.brand]:null;if(typeof spec95On==='function'&&st&&spec95On(st,id))return (b?b.n+' ':'')+SPEC[id].n;if(id==='b100')return (b?b.n+' ':'')+'100 ottani';if(b&&id==='b98')return b.pg||f.n;if(b&&id==='dp')return b.pd||f.n;return f.n+(id==='d'&&typeof dslLabel==='function'?dslLabel(st):'')}

/* ---------- mercato ---------- */
function newMarket(){const M={brent:72,mean:72,fx:1.08,ng:0,nd:0,cG:.11,cD:.13,eff:[],basis:{},stock:{},hist:[72],lastEv:-99};
 for(const cc in C){M.basis[cc]={gas:0,dsl:0,lpg:0,cng:0,hvo:0};M.stock[cc]={gas:1,dsl:1};}return M}
function eff(k,cc,fam){let s=0;for(const e of G.M.eff){if(e.k!==k)continue;if(e.cc&&e.cc!=='*'&&cc&&e.cc!==cc)continue;if(e.fam&&fam&&e.fam!==fam)continue;s+=e.fixed?e.v:e.v*e.left/e.tot}return s}
function brentL(){return G.M.brent/(159*G.M.fx)}
function famBase(f){const b=brentL(),M=G.M;switch(f){case'gas':return b+M.cG;case'dsl':return b+M.cD;case'lpg':return .72*b+.10;case'cng':return .70+.9*b;case'h2':return 2.4+.9*b;case'hvo':return(.55+.9*(b+M.cD))*(1+eff('bio','*'))}return b}
function famPx(f,cc){const M=G.M,k=f==='gas'||f==='lpg'||f==='cng'?'gas':'dsl';const st=M.stock[cc][k]||1;return Math.max(.05,(famBase(f)+(M.basis[cc][f]||0)+eff('bas',cc,f))*(1-.35*(st-1)))}
function excise(fam,cc){const c=C[cc];let e=fam==='gas'?c.eP:fam==='h2'?0:fam==='cng'?.03:fam==='lpg'?.22*c.eD:c.eD;return Math.max(0,e+eff('exc',cc))}
function wFuel(id,cc){const f=finfo(id);return famPx(f.fam,cc)+(f.prem||0)}
function compPxL(id,cc){const c=COMP[id];if(!c)return 0;const fam=c.fam==='gas'?'gas':'dsl',bio=eff('bio','*');
 if(id==='eth')return(.43+.3*brentL())*(1+bio);if(id==='hvo')return famPx('hvo',cc);if(id==='fame')return(.62+.55*famPx('dsl',cc))*(1+bio);
 return c.f*famPx(fam,cc)}
function compTarget(cc,id,off){const f=finfo(id),c=C[cc];return Math.round((wFuel(id,cc)+(f.rm||0)+c.lm+off+excise(f.fam,cc)+(typeof dslWin==='function'&&(id==='d'||id==='dp')?dslWin(cc):0)+(typeof calL==='function'?calL(cc,f.fam):0))*(1+c.vat)*1000)/1000}

/* ---------- stazioni ---------- */
const mixShare=(cc,k)=>{const c=C[cc],f=fleet(cc,G?G.t:0),v=mixVar(cc),r=1-f.ev-c.lpg-c.cng,g=(1-f.ds)*r,d=f.ds*r;return{b95:g*(1-v.p98-v.p100),b98:g*v.p98,b100:g*v.p100,d:d*(1-v.dp-v.db10-v.hvo),db10:d*v.db10,h2:Math.min(.03,.004+.002*(G?G.t/525600:0))*r,dp:d*v.dp,hvo:d*v.hvo,lpg:c.lpg,cng:c.cng}[k]||0};
function activeSt(){return G.stations[G.active]||G.stations[0]}
function avgComp(st,k){if(!st.comps.length)return compTarget(st.cc,k,0);let s=0;for(const c of st.comps)s+=c.px[k]||compTarget(st.cc,k,0);return s/st.comps.length}
function genComps(st,real){
 if(!(real&&real.length)&&typeof nearReal==='function'){const nr=nearReal(st);if(nr.length>=1)real=nr}
 const c=C[st.cc],pool=brandsFor(st.cc),n=Math.max(2,{hwy:2,main:3,urban:5,rural:2}[st.road]+rint(0,1));st.comps=[];
 const mk=(b,name,lat,lng)=>{const o={b:b.id,n:name||b.n,lat,lng,off:rnd(-.012,.012)+(b.mk-.03)*.6,dev:{},px:{}};for(const k of GEN)o.dev[k]=rnd(-.008,.008);return o};
 if(real&&real.length){for(const r of real.slice(0,7)){const nm=(r.brand||r.name||'').toLowerCase();let b=pool.find(x=>nm.includes(x.n.toLowerCase())||nm.includes(x.id))||Object.values(BR).find(x=>nm.includes(x.n.toLowerCase()));
   st.comps.push(mk(b||Object.assign({},WHITE,{id:'white'}),r.brand||r.name||'Pompa bianca',r.lat,r.lng))}}
 while(st.comps.length<Math.min(n,real&&real.length?3:n)){let b;if(Math.random()<.22)b=WHITE;else{const tot=pool.reduce((s,x)=>s+x.pull,0);let r=Math.random()*tot;b=pool[0];for(const x of pool){r-=x.pull;if(r<=0){b=x;break}}}
   const a=Math.random()*6.28,d=rnd(.4,1.8)/111;st.comps.push(mk(b,null,st.lat+Math.sin(a)*d,st.lng+Math.cos(a)*d/Math.cos(st.lat*Math.PI/180)))}
 for(const k of st.comps)for(const g of GEN)k.px[g]=compTarget(st.cc,g,k.off+k.dev[g]);
 if(typeof realTune==='function')realTune(st,real);if(real&&real.length&&typeof realTune==='function')for(const k of st.comps)for(const g of GEN)k.px[g]=compTarget(st.cc,g,k.off+k.dev[g]);
}
function mkStation(o){
 const st={id:'s'+(G.nid++),name:o.name||'Stazione',cc:o.cc,lat:o.lat,lng:o.lng,road:o.road,brand:o.brand,pumps:o.pumps||2,fuels:[],tanks:{},prices:{},auto:{},orders:[],reord:{},sup:{},
  tm:o.tm||1,shop:o.shop||0,wash:0,ev:0,staff:{att:0,clean:0},loy:0,mkt:0,rep:50,clean:70,comps:[],day:ZS(),last:ZS(),rates:{},shares:{},cars:[],disp:[],rq:[],val:o.val||ROAD[o.road].cost*C[o.cc].pi,built:G.t,combo:0};
 genComps(st,o.real);
 for(const f of(o.fuels||['b95','d']))addFuel(st,f,.55);
 ensureSt(st);if(typeof elevInit==='function')elevInit(st);return st}
function addFuel(st,f,fill){
 if(st.fuels.includes(f))return;if(f==='h2'&&typeof h2Install==='function'&&!h2Install(st))return;const k=cmpKey(f),P=avgComp(st,k)+(finfo(f).alp?.05:0);
 st.fuels.push(f);const cap=finfo(f).u==='kg'?12000:20000;
 let cost=0;if(fill){const W=wFuel(cmpKey(f),st.cc);cost=W+.015+(brandObj(st).mk||0)}
 st.tanks[f]={cap,vol:Math.round(cap*(fill||0)/100)*100,cost};
 st.prices[f]=Math.round(P*1000)/1000;if(finfo(f).pp)st.prices[f]=finfo(f).pp;st.auto[f]={m:'follow',d:(finfo(f).pp?Math.round((finfo(f).pp-avgComp(st,k))*1000)/1000:finfo(f).cx?Math.round(((finfo(f).Q||.2)-(finfo(f).tier==='prem'?.55:.2))*120)/1000:(finfo(f).alp?.05:0))};st.reord[f]={on:true,min:Math.round(cap*.25/1000)*1000,qty:Math.round(cap*.5/1000)*1000};st.sup[f]='best'}
function removeFuel(st,f){if(!st.fuels.includes(f))return;const t=st.tanks[f];G.cash+=t.vol*t.cost*.9;st.fuels=st.fuels.filter(x=>x!==f);delete st.tanks[f];delete st.prices[f];delete st.auto[f];delete st.reord[f];delete st.sup[f];stRates(st)}
function qualMult(f){const p=finfo(f);return p.cx?clamp(1+.45*((p.Q||.2)-(p.tier==='prem'?.55:.2)),.75,1.35):1}
function stRates(st){
 ensureSt(st);const c=C[st.cc],h=hourOf(G.t),dw=dowOf(G.t),b=brandObj(st),t=G.t;
 const dwF=st.road==='urban'?[1.05,1.05,1.05,1.05,1.1,.85,.7][dw]:st.road==='rural'?[1,1,1,1,1.05,.95,.85][dw]:[1,1,1,1,1.15,1.1,1.2][dw];
 const mo=dateOf(t).getUTCMonth(),sea=(st.road==='hwy'||st.road==='main')&&(mo===6||mo===7)?1.12:1;
 const base0=ROAD[st.road].base*(st.tm||1)*c.ci*dwF*sea*(1+eff('dem',st.cc))*locDem(st),base=base0*PROF[h];st.base0=base0;
 const repM=.75+.5*st.rep/100,svc=1+.04*st.shop+.03*st.wash+.02*st.ev+(st.clean-60)*.002+(st.loy?.05:0)+(st.mkt?.06:0)+(st.staff.att>0?.03:0)+.03*st.food+.01*st.air+.02*st.shower;
 const cnt={};for(const f of st.fuels){const k=cmpKey(f);cnt[k]=(cnt[k]||0)+1}
 let tot=0;st.rates={};st.shares={};const K=14;
 for(const f of st.fuels){const k=cmpKey(f),avg=avgComp(st,k),P=st.prices[f];if(!avg||!P)continue;
  const mA=b.pull*rpBoost(st)*repM*svc*qualMult(f)*(typeof spec95Mult==='function'?spec95Mult(st,f):1)*Math.exp(-K*(P/avg-1));let cA=0;
  for(const o of st.comps){const ob=BR[o.b]||WHITE,cp=o.px[k]||avg;cA+=ob.pull*compAtt(o)*Math.exp(-K*(cp/avg-1))}
  const sh=mA/(mA+cA);st.shares[f]=sh;const r=base*fuelDem(st,k)/cnt[k]*sh;st.rates[f]=r;tot+=r}
 if(typeof altF==='function')altF(st);
 const active=G.stations[G.active]===st;st.capF=active?1:Math.min(1,pumpCap(st)/Math.max(tot,.001));st.truckRate=truckRate(st,base0,h,dw)*truckDem(st);
 if(st.capF<1)for(const f in st.rates)st.rates[f]*=st.capF;
 {const hf=typeof hrF==='function'?hrF(st):1;if(hf!==1)for(const f in st.rates)st.rates[f]*=hf}
 {const hm=typeof hrMult==='function'?hrMult(st):1;if(hm!==1)for(const f in st.rates)st.rates[f]*=hm}
 st.demand=tot}
function drawL(f){const i=finfo(f);const m=i.fam==='h2'?5:i.u==='kg'?11:i.fam==='dsl'||i.fam==='hvo'?42:32;return Math.round(clamp(m+gauss()*m*.3,m*.25,m*1.6))}

/* ---------- vendita ---------- */
function bookSale(st,f,L,o){o=o||{};const tk=st.tanks[f];if(!tk)return 0;L=Math.min(L,tk.vol);if(L<1){st.day.lost++;return 0}
 const P=st.prices[f],c=C[st.cc],fam=finfo(f).fam,ex=excise(fam,st.cc),rev=L*P/(1+c.vat)-(typeof promoFd==='function'?promoFd(st,fam,L)/(1+c.vat):0),cg=L*(tk.cost+ex+(typeof addCostL==='function'?addCostL(st,fam,f):0));
 tk.vol-=L;G.cash+=rev-L*(typeof addCostL==='function'?addCostL(st,fam,f):0);G.fin.rev+=rev;G.fin.cogs+=cg;const d=st.day;d.L[f]=(d.L[f]||0)+L;d.mgf=d.mgf||{};d.mgf[f]=(d.mgf[f]||0)+rev-cg;d.rev+=rev;d.cogs+=cg;d.served++;
 shopSale(st,d);
 if(st.wash>0&&Math.random()<.07*st.wash*wxWash(st)){const s=6+3*st.wash;G.cash+=s;G.fin.rev+=s;G.fin.cogs+=s*.35;d.shop+=s;d.shopC+=s*.35}
 if(o.tip){G.cash+=o.tip;G.fin.rev+=o.tip;d.tips+=o.tip}
 st.clean=Math.max(0,st.clean-.012);st.rep=clamp(st.rep+(o.perfect?.05:.004),0,100);
 if(G.mode==='magnate')G.co.rep=clamp(G.co.rep+.0004,0,100);
 return rev}
function stockoutHit(st,f){st.day.lost++;st.rep=clamp(st.rep-.03,0,100)}

function tickStation(st){
 const act=G.stations[G.active]===st;
 for(const f of st.fuels){const r=st.rates[f]||0;if(r<=0)continue;const n=pois(r/60);
  for(let i=0;i<n;i++){const L=drawL(f),tk=st.tanks[f];if(tk.vol<Math.min(L,10)){stockoutHit(st,f);continue}
   if(act&&typeof spawnCar==='function')spawnCar(st,f,L);else bookSale(st,f,L)}}
 if(st.truckRate>0&&st.tanks.d){const n=pois(st.truckRate/60);for(let i=0;i<n;i++){const L=rint(180,520);if(st.tanks.d.vol<L){stockoutHit(st,'d');continue}if(act&&typeof spawnCar==='function')spawnCar(st,'d',L,true);else bookSale(st,'d',L)}}
 if(act&&typeof carsTick==='function')carsTick(st);
 // clienti abituali: le consegne vengono gestite ogni ora
}

/* ---------- ordini e consegne ---------- */
function brandQuotes(st,f){
 const cc=st.cc,k=cmpKey(f),W=wFuel(k,cc)+(typeof dslPrem==='function'?dslPrem(st,f):0),b=brandObj(st),out=[],day=dayOf(G.t),fi=finfo(f);
 if((fi.cx||st.brand==='own')&&!fi.alp&&!(G.mode==='station'&&fi.cx)){return typeof depotQuotes==='function'?depotQuotes(st,f):[]}
 if(st.brand!=='white'&&st.brand!=='own'){out.push({id:'brand',n:b.n+' (fornitura contrattuale)',p:W+.015+b.mk+(hs(st.id+f+day)-.5)*.004,lead:rint(8,16),min:5000});return out}
 const pool=brandsFor(cc).slice().sort((a,b)=>hs(a.id+day+st.id)-hs(b.id+day+st.id)).slice(0,4);
 for(const s of pool)out.push({id:s.id,n:s.n,p:W+.015+s.mk*.62+(hs(s.id+f+day+'q')-.5)*.016,lead:12+Math.floor(hs(s.id+day)*24),min:5000});
 out.push({id:'trader',n:'Trader indipendente (spot)',p:W+.012+(hs('tr'+f+day)-.45)*.014,lead:24+Math.floor(hs('tl'+day)*12),min:10000});
 return out.sort((a,b)=>a.p-b.p)}
function pendingVol(st,f){let s=0;for(const o of st.orders)if(o.f===f)s+=o.L;return s}
function placeOrder(st,f,L,qid){
 const tk=st.tanks[f];if(!tk)return{ok:0,m:'Carburante non gestito'};const qs=brandQuotes(st,f);
 const q=(qid&&qid!=='best'?qs.find(x=>x.id===qid):null)||qs[0];if(!q)return{ok:0,m:'Nessun fornitore disponibile'};
 L=Math.floor(L/1000)*1000;if(L<q.min)return{ok:0,m:'Minimo '+num(q.min)+' L per consegna'};
 if(tk.vol+pendingVol(st,f)+L>tk.cap)return{ok:0,m:'Non entra nel serbatoio (capacità '+num(tk.cap)+' L)'};
 if(q.max&&L>q.max)return{ok:0,m:'Il deposito ha solo '+num(q.max)+' L'};
 const pe=q.pf?q.pf(L):q.p,ex=excise(finfo(f).fam,st.cc),cost=L*(pe+ex);if(G.cash<cost)return{ok:0,m:'Cassa insufficiente ('+eur(cost)+')'};
 if(q.take&&!q.take(L))return{ok:0,m:'Giacenza del deposito insufficiente'};
 G.cash-=cost;st.orders.push({f,L,p:pe,eta:G.t+q.lead*60,n:q.n,cost});return{ok:1,m:'Ordinati '+num(L)+' L da '+q.n+' · arrivo tra '+q.lead+' h'}}
function processOrders(st){
 for(let i=st.orders.length-1;i>=0;i--){const o=st.orders[i];if(o.eta>G.t)continue;const tk=st.tanks[o.f];st.orders.splice(i,1);if(!tk)continue;
  const L=Math.min(o.L,tk.cap-tk.vol);tk.cost=(tk.cost*tk.vol+o.p*L)/Math.max(1,tk.vol+L);tk.vol+=L;note('⛽ '+st.name+': consegna di '+num(L)+' L di '+fuelName(st,o.f)+' ('+o.n+')','ok')}}
function autoReorder(st){
 for(const f of st.fuels){const r=st.reord[f];if(!r||!r.on)continue;const tk=st.tanks[f];if(tk.vol+pendingVol(st,f)>=r.min)continue;
  const L=Math.min(r.qty,tk.cap-tk.vol-pendingVol(st,f));if(L<5000)continue;let res=placeOrder(st,f,L,st.sup[f]);
  // il fornitore scelto non ha abbastanza prodotto: passa al successivo invece di lasciare la stazione a secco
  if(!res.ok)for(const q of brandQuotes(st,f))if(!q.max||q.max>=L){const r2=placeOrder(st,f,L,q.id);if(r2.ok){res=r2;break}}
  if(!res.ok&&G.cash>0&&Math.random()<.2)note('Riordino automatico fallito ('+st.name+', '+fuelName(st,f)+'): '+res.m,'quiet')}}

/* ---------- prezzi concorrenza ---------- */
function updateComps(st){
 for(const o of st.comps){if(!o.dv0)o.dv0=Object.assign({},o.dev);
  for(const g of GEN){o.dev[g]+=((o.dv0[g]||0)-(o.dev[g]||0))*.06+.0035*gauss();   // ogni impianto ha una politica di prezzo che deriva piano
   const t=compTarget(st.cc,g,o.off+o.dev[g]+(o.aj||0)+eff('cmp',st.cc));let p=o.px[g];
   // i prezzi cambiano a scatti: un impianto ritocca il listino circa 1 giorno su 3, subito se il mercato si è spostato di più di 4 centesimi
   if(o.now)p=t;else if(Math.random()<.34||Math.abs(t-p)>.04)p+=(t-p)*(t>p?.75:.4);
   o.px[g]=Math.round(p*1000)/1000}o.now=0}}
function autoPrices(st){for(const f of st.fuels){const a=st.auto[f];if(!a)continue;let P=null;if(a.m==='follow')P=avgComp(st,cmpKey(f))+a.d;else if(a.m==='margin')P=marginPrice(st,f,a.d);if(P!=null)st.prices[f]=Math.round(clampPx(st,f,P)*1000)/1000}}

/* ---------- costi ---------- */
function stOpex(st){const b=brandObj(st);return{wages:110+75*(st.food||0)+80*(st.mech||0)+st.staff.att*105+st.staff.clean*75,util:45+pumpOp(st)+25*(st.mech||0)+chargerOp(st)+30*(st.food||0)+3*(st.air||0)+10*(st.shower||0)+30*st.shop+40*st.wash+6*st.ev,maint:10*st.pumps+20*(st.food||0)+12*st.shop+20*st.wash+8*st.ev,brand:st.brand==='white'||st.brand==='own'?0:40,mkt:st.mkt?180:0,loy:st.loy?25:0}}
function stOpexTot(st){const o=stOpex(st);return(o.wages+o.util+o.maint+o.brand+o.mkt+o.loy)*(typeof difOp==='function'?difOp():1)*(typeof criOp==='function'?criOp():1)+(typeof regOp==='function'?regOp(st):0)}

/* ---------- ciclo di gioco ---------- */
function step(){
 G.t++;G.tf=G.t;const h=hourOf(G.t),m=G.t%60;
 for(const st of G.stations)tickStation(st);
 if(m===0){hourly(h)}
}
function hourly(h){
 marketHour();
 for(const st of G.stations){processOrders(st);
  evHour(st,h);if(typeof altHour==='function')altHour(st);
  if(st.staff.clean>0)st.clean=Math.min(100,st.clean+1.4*st.staff.clean);
  stRates(st)}
 if(typeof hourlyMag==='function')hourlyMag(h);
 if(h===0)dailyClose();
 if(h===5)for(const st of G.stations)autoReorder(st);
 if(h===6){for(const st of G.stations)autoPrices(st);for(const st of G.stations)stRates(st)}
}
function marketHour(){
 const M=G.M;let dr=0;for(const e of M.eff)if(e.k==='brent'&&e.left>0)dr+=e.v/(e.tot*24);
 M.brent=clamp(M.brent*(1+dr+.0027*Math.exp(M.lv||0)*gauss()+.0006*Math.log(M.mean/M.brent)),35,170);
 M.fx=clamp(M.fx+.0004*gauss()+.0005*(1.08-M.fx),.95,1.25)}
function recalcCrack(){const M=G.M,mo=dateOf(G.t).getUTCMonth();
 const sum=Math.sin((mo-2)/12*Math.PI*2);M.cG=.11+.014*sum+M.ng+eff('cg','*');M.cD=.13-.014*sum+M.nd+eff('cd','*')}
function dailyClose(){
 repLog();rvStep();const M=G.M;M.lv=(M.lv||0)*.93+.16*gauss();M.lv=clamp(M.lv,-.5,.9);M.mean=clamp(M.mean*(1+.006*gauss()),52,108);M.ng+=-.1*M.ng+.006*gauss();M.nd+=-.1*M.nd+.006*gauss();
 for(const cc in C){const b=M.basis[cc];for(const f in b)b[f]+=-.12*b[f]+.004*gauss();const s=M.stock[cc];for(const k in s)s[k]=clamp(s[k]+.06*(1-s[k])+.008*gauss(),.6,1.4)}
 for(let i=M.eff.length-1;i>=0;i--){const e=M.eff[i];e.left--;if(e.left<=0)M.eff.splice(i,1)}
 recalcCrack();M.hist.push(+M.brent.toFixed(2));if(M.hist.length>500)M.hist.shift();
 if(Math.random()<.085&&G.t-M.lastEv>2*1440)randomEvent();
 // costi e chiusure stazione
 let opex=0;for(const st of G.stations){const c=stOpexTot(st);opex+=c;st.last=st.day;st.day=ZS();updateComps(st);st.rep+=(50-st.rep)*.01;st.clean=Math.max(0,st.clean-2);
  if(st.mkt&&G.t>=(st.mktEnd||0))st.mkt=0}
 G.cash-=opex;G.fin.opex+=opex;
 if(G.debt>0){const i=G.debt*.0002;G.cash-=i;G.fin.int+=i}
 if(G.cash<0){const i=-G.cash*.0004;G.cash-=i;G.fin.int+=i}
 if(typeof dailyMag==='function')dailyMag();
 const nw=netWorth();G.nwh.push(Math.round(nw));if(G.nwh.length>500)G.nwh.shift();
 if(dateOf(G.t).getUTCDate()===1)monthClose();
 for(const st of G.stations)stRates(st);
 if(typeof checkGoals==='function')checkGoals();
}
function monthClose(){
 const f=G.fin,profit=f.rev-f.cogs-f.opex-f.int+f.other,tax=profit>0?profit*.24:0;G.cash-=tax;
 const d=dateOf(G.t-1440);G.fin.hist.push({m:d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0'),rev:f.rev,cogs:f.cogs,opex:f.opex,int:f.int,other:f.other,profit,tax,net:profit-tax});
 if(G.fin.hist.length>60)G.fin.hist.shift();
 note('📒 Chiusura mese '+MESI[d.getUTCMonth()]+': utile '+eurM(profit)+(tax?' · imposte '+eurM(tax):''),profit>=0?'ok':'warn');
 G.fin.rev=G.fin.cogs=G.fin.opex=G.fin.int=G.fin.other=0}
function newFin(){return{rev:0,cogs:0,opex:0,int:0,other:0,hist:[]}}
function randomEvent(){
 const summer=isSummer(G.t);const pool=EVENTS.filter(e=>!e.only||(e.only==='summer'&&summer)||(e.only==='winter'&&!summer));const ev=pool[rint(0,pool.length-1)];
 const ccs=Object.keys(C),pick=ccs[rint(0,ccs.length-1)],M=G.M;M.lastEv=G.t;
 for(const e of ev.e){const x={k:e.k,v:e.v,tot:e.tot,left:e.tot,fam:e.fam,fixed:e.fixed};x.cc=e.cc==='?'?(G.mode==='station'&&Math.random()<.6?activeSt().cc:pick):e.cc;M.eff.push(x)}
 const where=ev.e.some(e=>e.cc==='?')?' ('+C[M.eff[M.eff.length-1].cc].n+')':'';
 if(typeof ev.fn==='function')ev.fn();note('📰 '+ev.n+where+' — '+ev.t,'news');G.news.unshift({t:G.t,n:ev.n+where,x:ev.t});if(G.news.length>80)G.news.pop();recalcCrack()}

/* ---------- patrimonio ---------- */
function netWorth(){let v=G.cash-G.debt;for(const st of G.stations){v+=st.val*.85;for(const f of st.fuels){const t=st.tanks[f];v+=t.vol*t.cost}}
 if(typeof sitesWorth==='function')v+=sitesWorth();if(typeof giftLiab==='function')v-=giftLiab();if(G.acqN)v+=G.acqN*maVal();return v}

/* ---------- note / log ---------- */
function note(msg,kind){if(!G)return;G.log=G.log||[];G.log.unshift({t:G.t,m:msg,k:kind||''});if(G.log.length>120)G.log.pop();if(typeof toast==='function')toast(msg,kind)}

/* ---------- salvataggio ---------- */
function saveGame(){if(!G)return false;try{const s=JSON.stringify(G,(k,v)=>(k==='cars'||k==='disp'||k==='rq')?undefined:v);localStorage.setItem(SAVEKEY,s);return true}catch(e){return false}}
function loadGame(){try{const s=localStorage.getItem(SAVEKEY);if(!s)return false;const g=JSON.parse(s);for(const st of g.stations){st.cars=[];st.disp=[];st.rq=[]}G=g;for(const st of G.stations)ensureSt(st);G.bo=G.bo||[];
 for(const k in G.M.eff)if(G.M.eff[k].left==null)G.M.eff[k].left=1;return true}catch(e){return false}}
function hasSave(){try{return !!localStorage.getItem(SAVEKEY)}catch(e){return false}}

/* ---------- mod ---------- */
function loadMods(){try{return JSON.parse(localStorage.getItem(MODKEY)||'[]')}catch(e){return[]}}
function saveMods(a){try{localStorage.setItem(MODKEY,JSON.stringify(a))}catch(e){}}
function applyMod(m){
 const log=[];
 for(const b of(m.brands||[])){if(!b.id||!b.name)continue;BR[b.id]={id:b.id,n:b.name,c:b.color||'#888',c2:b.color2||'#fff',pull:+b.pull||1,mk:+b.markup||.03,pg:b.premiumPetrol||b.name+' Super',pd:b.premiumDiesel||b.name+' Diesel+',cty:b.countries&&b.countries.length?b.countries:null,mod:1};log.push('marchio '+b.name)}
 for(const f of(m.fuels||[])){if(!f.id||!f.name)continue;FU[f.id]={id:f.id,n:f.name,fam:f.fam||'gas',u:f.unit||'L',prem:+f.premium||0,col:f.color||'#bbb',tier:f.tier||'std',mod:1,cmp:f.compareWith||({gas:'b95',dsl:'d',lpg:'lpg',cng:'cng',hvo:'hvo'}[f.fam||'gas'])};log.push('carburante '+f.name)}
 for(const c of(m.countries||[])){if(!c.code||!c.name)continue;C[c.code]={code:c.code,n:c.name,vat:+c.vat||.2,eP:+c.excisePetrol||.5,eD:+c.exciseDiesel||.45,lm:+c.margin||.13,ci:+c.traffic||.8,ds:+c.dieselShare||.5,lpg:+c.lpgShare||.02,cng:+c.cngShare||0,vol:+c.volume||10,pi:+c.cost||.8,cities:(c.cities||[]).map(x=>({n:x[0],lat:+x[1],lng:+x[2]})),mod:1};if(G){G.M.basis[c.code]={gas:0,dsl:0,lpg:0,cng:0,hvo:0};G.M.stock[c.code]={gas:1,dsl:1}}log.push('paese '+c.name)}
 for(const c of(m.components||[])){if(!c.id||!c.name)continue;COMP[c.id]=Object.assign({id:c.id,n:c.name,fam:c.fam||'gas',f:+c.factor||1,mod:1},c.props||{});log.push('componente '+c.name)}
 for(const c of(m.crudes||[])){if(!c.id||!c.name||!c.yields)continue;CR[c.id]={id:c.id,n:c.name,diff:+c.diff||0,api:+c.api||35,s:+c.sulfur||.5,lead:+c.lead||10,y:c.yields,mod:1};log.push('greggio '+c.name)}
 for(const e of(m.events||[])){if(!e.name)continue;EVENTS.push({n:e.name,t:e.text||'',e:(e.effects||[]).map(x=>({k:x.k,v:+x.v,tot:+x.days||10,cc:x.cc,fam:x.fam,fixed:x.fixed})),mod:1});log.push('evento '+e.name)}
 return log}
function applyAllMods(){const ms=loadMods(),l=[];for(const m of ms){try{l.push(...applyMod(m))}catch(e){}}return l}
