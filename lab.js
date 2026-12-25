/* ===== MAGNATE: siti, scorte, mercato spot, raffinazione, laboratorio, contratti ===== */
const siteById=id=>G.sites.find(s=>s.id===id);
const siteTot=s=>{let t=0;for(const k in s.inv)t+=s.inv[k];return t};
function inboundTo(s){let t=0;for(const x of G.ships)if(x.to===s.id)t+=x.L;return t}
function addInv(s,k,L,c){const o=s.inv[k]||0;s.cost[k]=((s.cost[k]||0)*o+c*L)/Math.max(1,o+L);s.inv[k]=o+L}
function takeInv(s,k,L){const o=s.inv[k]||0;L=Math.min(L,o);s.inv[k]=o-L;if(s.inv[k]<.5){delete s.inv[k];delete s.cost[k]}return L}
function keyName(k){const[t,id]=k.split(':');if(t==='cr')return'Greggio '+(CR[id]?CR[id].n.split(' (')[0]:id);if(t==='c')return COMP[id]?COMP[id].n:id;const f=finfo(id);return f.n}
function keyFam(k){const[t,id]=k.split(':');if(t==='cr')return'dsl';if(t==='c')return COMP[id]?(COMP[id].fam):'gas';return finfo(id).fam}
function keyPrice(k,cc){const[t,id]=k.split(':');
 if(t==='cr')return(G.M.brent+(CR[id]?CR[id].diff:0))/G.M.fx/159;
 if(t==='c')return compPxL(id,cc);
 const f=finfo(id);if(f.cx)return wFuel(cmpKey(id),cc)+(f.Q-(f.tier==='prem'?.55:.2))*.05+((cmpKey(id)==='d'||cmpKey(id)==='dp')&&typeof dslWin==='function'?dslWin(cc):0);return wFuel(id,cc)+((id==='d'||id==='dp')&&typeof dslWin==='function'?dslWin(cc):0)}
function impactMul(cc,L,dir){const V=C[cc].vol*1e6*2.5;const imp=Math.min(.35,.5*.10*L/(V*.15));return 1+dir*imp}
function stockPush(cc,k,L,dir){const fam=keyFam(k);const kk=fam==='dsl'?'dsl':'gas';const V=C[cc].vol*1e6*2.5;G.M.stock[cc][kk]=clamp(G.M.stock[cc][kk]+dir*L/(V*8),.5,1.5)}
function marketBuy(s,k,L){
 L=Math.floor(L);if(L<=0)return{ok:0,m:'Quantità non valida'};if(k.startsWith('cr:'))return{ok:0,m:'Il greggio si compra a parte (con consegna)'};
 if(k.startsWith('fin:')&&finfo(k.slice(4)).cx)return{ok:0,m:'I tuoi carburanti si producono nel laboratorio'};
 if(siteTot(s)+inboundTo(s)+L>s.cap)return{ok:0,m:'Spazio insufficiente nel sito'};
 const px=keyPrice(k,s.cc)*1.006*impactMul(s.cc,L,+1),cost=px*L;if(G.cash<cost)return{ok:0,m:'Cassa insufficiente ('+eurM(cost)+')'};
 G.cash-=cost;addInv(s,k,L,px);stockPush(s.cc,k,L,-1);return{ok:1,m:'Acquistati '+lit(L)+' di '+keyName(k)+' a '+pr(px)+' €/L'}}
function marketSell(s,k,L){
 L=Math.floor(Math.min(L,s.inv[k]||0));if(L<=0)return{ok:0,m:'Nessuna giacenza'};
 const px=keyPrice(k,s.cc)*.994*impactMul(s.cc,L,-1),c=s.cost[k]||0;takeInv(s,k,L);G.cash+=px*L;G.fin.rev+=px*L;G.fin.cogs+=c*L;stockPush(s.cc,k,L,+1);
 return{ok:1,m:'Venduti '+lit(L)+' di '+keyName(k)+' a '+pr(px)+' €/L · margine '+eurM((px-c)*L),prof:(px-c)*L}}
function buyCrude(s,id,bbl){
 if(s.type!=='refinery')return{ok:0,m:'Il greggio arriva solo alle raffinerie'};bbl=Math.floor(bbl);if(bbl<=0)return{ok:0,m:'Quantità non valida'};const L=bbl*159,cr=CR[id];
 if(siteTot(s)+inboundTo(s)+L>s.cap)return{ok:0,m:'Spazio insufficiente nella raffineria'};
 const uc=(G.M.brent+cr.diff)/G.M.fx/159+.002,cost=uc*L;if(G.cash<cost)return{ok:0,m:'Cassa insufficiente ('+eurM(cost)+')'};
 G.cash-=cost;G.ships.push({id:'h'+(G.nid++),to:s.id,key:'cr:'+id,L,uc,eta:G.t+cr.lead*1440,mode:'nave',from:'Terminal '+cr.n.split(' (')[0]});
 return{ok:1,m:'Ordinati '+num(bbl)+' bbl di '+cr.n.split(' (')[0]+' · arrivo tra '+cr.lead+' giorni'}}
const MODES={truck:{n:'Autocisterna',r:.0110,v:600},rail:{n:'Ferrocisterna',r:.0075,v:400},ship:{n:'Nave cisterna',r:.0035,v:450}};
function transferCost(a,b,mode){const d=dist(a,b),m=MODES[mode],cost=m.r*d/100+.002+(a.cc!==b.cc?.003:0);return{d,cost,days:Math.max(.2,d/m.v+.15)}}
function transferInv(a,b,k,L,mode){
 L=Math.floor(Math.min(L,a.inv[k]||0));if(L<=0)return{ok:0,m:'Nessuna giacenza da spostare'};if(a===b)return{ok:0,m:'Sito di partenza e arrivo coincidono'};
 if(siteTot(b)+inboundTo(b)+L>b.cap)return{ok:0,m:'Il sito di destinazione non ha spazio'};
 const t=transferCost(a,b,mode);if(mode==='ship'&&t.d<150)return{ok:0,m:'Per la nave cisterna servono almeno 150 km'};if(typeof logOwns==='function'&&logOwns(mode))t.cost=logRate(mode,t.d,L)+(a.cc!==b.cc?.003:0);
 const fr=t.cost*L;if(G.cash<fr)return{ok:0,m:'Cassa insufficiente per il trasporto'};if(typeof logCommit==='function')logCommit(mode,t.d,L);
 const c=a.cost[k]||0;takeInv(a,k,L);G.cash-=fr;G.ships.push({id:'h'+(G.nid++),to:b.id,key:k,L,uc:c+t.cost,eta:G.t+Math.round(t.days*1440),mode:MODES[mode].n,from:a.name});
 return{ok:1,m:'Spediti '+lit(L)+' a '+b.name+' ('+num(t.d)+' km, '+t.days.toFixed(1).replace('.',',')+' giorni, '+eurM(fr)+')'}}
function processShips(){
 for(let i=G.ships.length-1;i>=0;i--){const x=G.ships[i];if(x.eta>G.t)continue;G.ships.splice(i,1);const s=siteById(x.to);if(!s)continue;
  const free=Math.max(0,s.cap-siteTot(s)),L=Math.min(x.L,free);if(L>0)addInv(s,x.key,L,x.uc);
  if(L<x.L){const over=x.L-L,px=Math.max(keyPrice(x.key,s.cc)*.97,x.uc*.97);G.cash+=px*over;G.fin.other-=Math.max(0,(x.uc-px)*over);note('Sito '+s.name+' pieno: '+lit(over)+' venduti d\'urgenza a sconto','warn')}
  note('🚢 '+s.name+': arrivati '+lit(L)+' di '+keyName(x.key),'ok')}}

/* ---------- siti ---------- */
function siteCost(type,cc,size){const pi=C[cc].pi;if(type==='depot')return size*.35*pi;return size*5000*pi}
function mkSite(type,cc,city,size,name,loc){
 const c=C[cc].cities.find(x=>x.n===city)||C[cc].cities[0];
 const s={id:'x'+(G.nid++),type,name:name||(type==='refinery'?'Raffineria ':'Deposito ')+(loc&&loc.addr?loc.addr.split(',').slice(0,2).join(',').slice(0,40):c.n),cc,lat:loc?loc.lat:c.lat,lng:loc?loc.lng:c.lng,addr:loc&&loc.addr||'',inv:{},cost:{},val:siteCost(type,cc,size)};
 if(type==='refinery'){s.capb=size;s.cap=size*159*14;s.util=.9;s.feed='brent';s.autoCrude=1;s.autoSell=1}else s.cap=size;return s}
function buySite(type,cc,city,size,loc){const v=siteCost(type,cc,size);if(G.cash<v)return{ok:0,m:'Cassa insufficiente ('+eurM(v)+')'};
 G.cash-=v;const s=mkSite(type,cc,city,size,null,loc);G.sites.push(s);return{ok:1,m:s.name+' acquistato per '+eurM(v),s}}
function sellSite(s){if(siteTot(s)>0||G.ships.some(x=>x.to===s.id))return{ok:0,m:'Svuota il sito prima di venderlo'};G.cash+=s.val*.75;G.sites=G.sites.filter(x=>x!==s);return{ok:1,m:'Sito venduto per '+eurM(s.val*.75)}}
function expandSite(s){const add=s.type==='depot'?s.cap*.25:s.cap*.25,v=s.val*.2;if(G.cash<v)return{ok:0,m:'Servono '+eurM(v)};G.cash-=v;s.cap+=add;s.val+=v;return{ok:1,m:'Capacità ampliata di '+lit(add)}}
function sitesWorth(){if(!G.sites)return 0;let v=0;for(const s of G.sites){v+=s.val*.8;for(const k in s.inv)v+=s.inv[k]*(s.cost[k]||0)}for(const x of G.ships)v+=x.L*x.uc;return v}
function refineryMargin(s){ // margine lordo stimato per barile
 const cr=CR[s.feed],cc=s.cc;let rev=0;for(const id in cr.y){const p=id==='fo'?.68*brentL():compPxL(id,cc);rev+=cr.y[id]*p}
 const crude=(G.M.brent+cr.diff)/G.M.fx/159;return(rev-crude)*159-4.5}
function runRefinery(s){
 if(typeof refPre==='function'&&refPre(s))return;
 const cr=CR[s.feed],key='cr:'+s.feed;G.cash-=s.capb*.35;G.fin.opex+=s.capb*.35;
 let L=Math.min(s.capb*159*s.util,s.inv[key]||0);if(typeof refEff==='function')L*=refEff(s);if(L<1000)return;
 const opex=L/159*3.8,crudeCost=(s.cost[key]||0)*L;takeInv(s,key,L);G.cash-=opex;
 const vals={};let wsum=0;for(const id in cr.y){vals[id]=id==='fo'?.68*brentL():compPxL(id,s.cc)}
 const foRev=L*cr.y.fo*vals.fo;G.cash+=foRev;
 const totalCost=Math.max(0,crudeCost+opex-foRev);G.fin.cogs+=0;
 for(const id in cr.y){if(id==='fo')continue;wsum+=cr.y[id]*vals[id]}
 for(const id in cr.y){if(id==='fo')continue;const vol=L*cr.y[id],uc=totalCost*(cr.y[id]*vals[id]/wsum)/vol;addInv(s,'c:'+id,vol,uc)}
 s.lastRun=L}

/* ---------- laboratorio ---------- */
const compsOf=fam=>Object.values(COMP).filter(c=>c.fam===fam);
function evalRecipe(fam,rec,add,cc){
 let tot=0;for(const k in rec)if(COMP[k]&&COMP[k].fam===fam)tot+=rec[k];if(tot<=0)return null;add=add||{};
 const P={ron:0,cn:0,d:0,s:0,bz:0,rvpi:0,eth:0,fame:0,cost:0,oxm:0,m:0,hvo:0,mon:0,ar:0,ol:0,et:0,pah:0,vi:0,fli:0,cf:0};
 for(const k in rec){const c=COMP[k];if(!c||c.fam!==fam)continue;const x=rec[k]/tot;P.d+=x*c.d;P.s+=x*(c.s||0);P.cost+=x*compPxL(k,cc);
  if(fam==='gas'){P.ron+=x*c.ron;P.bz+=x*(c.bz||0);P.rvpi+=x*Math.pow(c.rvp,1.25);if(c.eth)P.eth+=x;P.oxm+=x*c.d*(c.ox||0);P.m+=x*c.d;P.mon+=x*(c.mon||c.ron-8);P.ar+=x*(c.ar||0);P.ol+=x*(c.ol||0);if(c.et)P.et+=x}
  else{P.cn+=x*c.cn;P.pah+=x*(c.pah||0);P.vi+=x*(c.vi||3);P.fli+=x/(c.fl||66);P.cf+=x*(c.cf||-8);if(c.fame)P.fame+=x;if(k==='hvo')P.hvo+=x}}
 if(fam==='gas'){P.rvp=Math.pow(P.rvpi,.8);P.ox=P.m?P.oxm/P.m*100:0;P.ron+=4*(1-Math.exp(-(add.oct||0)/1500))}
 else P.cn+=10*(1-Math.exp(-(add.ci||0)/1200));
 let ac=0;for(const a in add)if(ADD[a])ac+=(add[a]||0)*ADD[a].c;P.addCost=ac;P.cost+=ac+.003;P.eth*=100;P.fame*=100;P.hvo*=100;P.et*=100;P.fl=P.fli?1/P.fli:0;return P}
const cfppWinter=t=>{const d=dateOf(t),m=d.getUTCMonth(),g=d.getUTCDate();return m===11||m<2||(m===10&&g>=15)||(m===2&&g<=15)};
function specCheck(fam,P,tier,add){
 const is=[];if(!P)return{ok:false,issues:['Ricetta vuota']};
 if(fam==='gas'){const lim=isSummer(G.t)?60:90;
  {const mr=tier==='prem'&&!premAdd('gas',add)?98:95;if(P.ron<mr)is.push('Ottano RON '+P.ron.toFixed(1)+' sotto il minimo '+mr+(tier==='prem'?' (un premium da 95 ottani richiede detergente ≥200 ppm e anti-depositi ≥100 o antiattrito ≥60)':''))}
  if(P.s>10)is.push('Zolfo '+P.s.toFixed(0)+' ppm (max 10)');if(P.bz>1)is.push('Benzene '+P.bz.toFixed(2)+'% (max 1%)');
  if(P.eth>10.01)is.push('Etanolo '+P.eth.toFixed(1)+'% (max 10% — E10)');if(P.ox>3.71)is.push('Ossigeno '+P.ox.toFixed(2)+'% (max 3,7%)');
  if(P.rvp>lim)is.push('Tensione di vapore '+P.rvp.toFixed(0)+' kPa (max '+lim+' in '+(isSummer(G.t)?'estate':'inverno')+')');
  if(P.d<720||P.d>775)is.push('Densità '+P.d.toFixed(0)+' kg/m³ (720–775)');
  if(P.mon<85)is.push('MON '+P.mon.toFixed(1)+' sotto il minimo 85');if(P.ar>35)is.push('Aromatici '+P.ar.toFixed(1)+'% (max 35%)');if(P.ol>18)is.push('Olefine '+P.ol.toFixed(1)+'% (max 18%)');if(P.et>22)is.push('Eteri '+P.et.toFixed(1)+'% (max 22%)')}
 else{
  if(P.hvo>=98){if(P.cn<70)is.push('Cetano '+P.cn.toFixed(1)+' sotto il minimo 70 (EN 15940 classe A)');if(P.d<765||P.d>800)is.push('Densità '+P.d.toFixed(0)+' kg/m³ (EN 15940: 765–800)');if(P.s>5)is.push('Zolfo '+P.s.toFixed(0)+' ppm (EN 15940: max 5)');if(P.fame>.5)is.push('FAME '+P.fame.toFixed(1)+'% (EN 15940: max 0,5%)');return{ok:!is.length,issues:is,std:'EN 15940 (HVO100, gasolio paraffinico)'}}
  {const mc=tier==='prem'&&!premAdd('dsl',add)?55:51;if(P.cn<mc)is.push('Cetano '+P.cn.toFixed(1)+' sotto il minimo '+mc+(tier==='prem'?' (un premium a cetano 51 richiede detergente ≥200 ppm e lubrificante ≥100)':''))}
  if(P.s>10)is.push('Zolfo '+P.s.toFixed(0)+' ppm (max 10)');{const b10=add&&add.b10;if(P.fame>(b10?10.01:7.01))is.push('FAME '+P.fame.toFixed(1)+'% (max '+(b10?'10% — B10, EN 16734':'7% — B7')+')')}
  if(P.d<820||P.d>845)is.push('Densità '+P.d.toFixed(0)+' kg/m³ (820–845)');
  if(P.pah>8)is.push('IPA '+P.pah.toFixed(1)+'% (max 8%)');if(P.fl<55)is.push('Punto di infiammabilità '+P.fl.toFixed(0)+' °C (min 55)');if(P.vi<2||P.vi>4.5)is.push('Viscosità '+P.vi.toFixed(2)+' mm²/s (2–4,5)');{const w=cfppWinter(G.t),lm=w?-10:0;if(P.cf>lm)is.push('CFPP '+P.cf.toFixed(0)+' °C sopra il limite '+lm+' °C ('+(w?'inverno 15 nov–15 mar':'estate 16 mar–14 nov')+'): serve più cherosene')}}
 return{ok:!is.length,issues:is,std:fam==='gas'?'EN 228':'EN 590'}}
function qualityScore(fam,P,add){add=add||{};const c=x=>clamp(x,0,1);
 if(fam==='gas')return c(.5*c((P.ron-95)/8)+.25*c((add.det||0)/300)+.1*c((add.fm||0)/100)+.15*(1-c(P.bz)));
 return c(.45*c((P.cn-51)/14)+.25*c((add.det||0)/300)+.15*c((add.lub||0)/200)+.15*c((add.cf||0)/300))}
function saveProduct(o){
 const P=evalRecipe(o.fam,o.rec,o.add,o.cc);const sp=specCheck(o.fam,P,o.tier,o.add);if(!P)return{ok:0,m:'Ricetta vuota'};if(!sp.ok)return{ok:0,m:'Fuori specifica: '+sp.issues[0]};
 if(!o.name||o.name.length<2)return{ok:0,m:'Dai un nome al carburante'};
 const tot=Object.values(o.rec).reduce((a,b)=>a+b,0),rec={};for(const k in o.rec)if(o.rec[k]>0&&COMP[k]&&COMP[k].fam===o.fam)rec[k]=o.rec[k]/tot;
 const Q=qualityScore(o.fam,P,o.add);let p=o.edit?G.products.find(x=>x.id===o.edit):null;
 if(!p){p={id:'cx'+(G.nid++),cx:1,u:'L',prem:0,created:G.t};G.products.push(p)}
 Object.assign(p,{n:o.name,fam:o.fam,tier:o.tier,col:o.col,pp:o.pp||0,rec,add:Object.assign({},o.add),P,Q,ref:o.cc,spec:sp.std,logo:o.logo||null});
 if(p.pp)for(const st of G.stations)if(st.fuels.includes(p.id)){st.prices[p.id]=p.pp;st.auto[p.id]={m:'follow',d:Math.round((p.pp-avgComp(st,cmpKey(p.id)))*1000)/1000}}
 if(typeof checkGoals==='function')checkGoals();return{ok:1,m:'Carburante «'+p.n+'» salvato',p}}
function recipeNeeds(p,L){const n={};for(const k in p.rec)n['c:'+k]=p.rec[k]*L;return n}
function produce(s,pid,L){
 const p=G.products.find(x=>x.id===pid)||(typeof stdProd==='function'?stdProd(pid):null);if(!p)return{ok:0,m:'Prodotto sconosciuto'};L=Math.floor(L);if(L<=0)return{ok:0,m:'Quantità non valida'};
 const need=recipeNeeds(p,L);for(const k in need)if((s.inv[k]||0)<need[k]-.5)return{ok:0,m:'Manca '+keyName(k)+': servono '+lit(need[k])+', ci sono '+lit(s.inv[k]||0)};
 if(siteTot(s)+inboundTo(s)>s.cap)return{ok:0,m:'Sito pieno'};
 const sp=specCheck(p.fam,evalRecipe(p.fam,p.rec,p.add,s.cc),p.tier,p.add);if(!sp.ok)return{ok:0,m:'Oggi la miscela è fuori specifica: '+sp.issues[0]};
 let c=0;for(const k in need){c+=(s.cost[k]||0)*need[k];takeInv(s,k,need[k])}
 let ac=0;for(const a in p.add)if(ADD[a])ac+=(p.add[a]||0)*ADD[a].c;const labor=.003*L;G.cash-=ac*L+labor;c+=ac*L+labor;
 {const r=p.rec||{},cic=((r.fame||0)*.35+(r.eth||0)*.14+(r.hvo||0)*.04)*L;if(cic>0){G.cash+=cic;c-=cic;G.fin.other+=cic}}
 addInv(s,'fin:'+p.id,L,c/L);return{ok:1,m:'Prodotti '+lit(L)+' di «'+p.n+'» a '+pr(c/L)+' €/L'}}

/* ---------- forniture a stazioni ---------- */
function depotQuotes(st,f){
 const key='fin:'+f,out=[];
 for(const s of G.sites){const have=s.inv[key]||0;if(have<1000)continue;const d=dist(s,st);if(d>1200)continue;
  const c0=s.cost[key]||0;
  out.push({id:'dep:'+s.id,n:s.name+' ('+Math.round(d)+' km)',p:c0+(typeof logRate==='function'?logRate('truck',d,20000):.0105*d/100+.003),pf:L=>c0+(typeof logRate==='function'?logRate('truck',d,L):.0105*d/100+.003),lead:Math.max(6,Math.round(d/600*24+4)),min:5000,max:Math.floor(have/1000)*1000,
   take:L=>{if((s.inv[key]||0)<L-.5)return false;takeInv(s,key,L);if(typeof logCommit==='function')logCommit('truck',d,L);return true}})}
 if(FU[f]&&G.mode==='magnate')out.push({id:'spot',n:'Acquisto sul mercato spot',p:wFuel(f,st.cc)+.022,lead:12+Math.floor(hs(st.id+f+dayOf(G.t))*14),min:5000});
 return out.sort((a,b)=>a.p-b.p)}

/* ---------- reti e contratti ---------- */
function buyStation(o){
 const c=C[o.cc],v=(o.price||ROAD[o.road].cost*c.pi*(.92+.16*hs(o.cc+o.lat.toFixed(2)+o.lng.toFixed(2))))*(o.ratio||1);if(G.cash<v)return{ok:0,m:'Cassa insufficiente ('+eurM(v)+')'};
 G.cash-=v;const st=mkStation({name:o.name||'Stazione '+(G.stations.length+1),cc:o.cc,lat:o.lat,lng:o.lng,road:o.road,brand:G.mode==='magnate'?'own':o.brand,fuels:o.fuels||['b95','d'],val:v,real:o.real,tm:o.tm});
 for(const f of st.fuels){st.tanks[f].vol=Math.round(st.tanks[f].cap*.3/1000)*1000;st.tanks[f].cost=wFuel(cmpKey(f),o.cc)+.02}
 G.stations.push(st);stRates(st);return{ok:1,m:st.name+' acquistata per '+eurM(v),st}}
function sellStation(st){if(G.stations.length<2)return{ok:0,m:'Tieni almeno una stazione'};let inv=0;for(const f of st.fuels)inv+=st.tanks[f].vol*st.tanks[f].cost;const v=st.val*.8+inv;G.cash+=v;
 const ix=G.stations.indexOf(st);G.stations.splice(ix,1);if(G.active>=G.stations.length||ix<G.active)G.active=Math.max(0,Math.min(G.active-(ix<G.active?1:0),G.stations.length-1));return{ok:1,m:'Stazione venduta per '+eurM(v)}}
const FIRM=['Trasporti','Autolinee','Logistica','Agricola','Cooperativa','Autoservizi','Edilizia','Noleggi','Distribuzione','Taxi'];
function genOffers(){
 if(!G.sites.length)return;G.offers=G.offers.filter(o=>o.exp>G.t);let tries=0;
 while(G.offers.length<4&&tries++<25){const ccs=Object.keys(C),cc=ccs[rint(0,ccs.length-1)],city=C[cc].cities[rint(0,2)];
  const near=G.sites.map(s=>dist(s,city)).sort((a,b)=>a-b)[0];if(near>900)continue;
  const mine=G.products.filter(p=>p.spec&&p.P),useMine=mine.length&&Math.random()<.6;let fid,Q=.2,tier='std';
  if(useMine){const p=mine[rint(0,mine.length-1)];fid=p.id;Q=p.Q;tier=p.tier}else{fid=['b95','d','b98','dp'][rint(0,3)];tier=finfo(fid).tier;Q=tier==='prem'?.55:.2}
  const mk=.016+Math.random()*.02+(Q-(tier==='prem'?.55:.2))*.05+G.co.rep/100*.008;
  G.offers.push({id:'o'+(G.nid++),who:FIRM[rint(0,FIRM.length-1)]+' '+city.n,cc,lat:city.lat,lng:city.lng,fid,Lw:rint(3,40)*10000,mk:Math.round(mk*1000)/1000,weeks:rint(4,26),exp:G.t+7*1440})}}
function acceptOffer(id){const i=G.offers.findIndex(o=>o.id===id);if(i<0)return{ok:0,m:'Offerta scaduta'};const o=G.offers.splice(i,1)[0];G.contracts.push(Object.assign({},o,{start:G.t,end:G.t+o.weeks*7*1440,fail:0,sold:0}));return{ok:1,m:'Contratto firmato con '+o.who}}
function dailyContracts(){
 for(let i=G.contracts.length-1;i>=0;i--){const c=G.contracts[i];if(G.t>=c.end){G.contracts.splice(i,1);if(c.sup)srEnd(c);note('Contratto con '+c.who+' concluso','ok');continue}
  const need=c.Lw/7*(c.fr?frFactor(c):1),key='fin:'+c.fid;let got=0;if((c.fr||c.sup)&&G.affAuto!==false&&typeof affSupply==='function')affSupply(c,need);
  const ds=G.sites.map(s=>({s,d:dist(s,c)})).filter(x=>x.d<1200&&(x.s.inv[key]||0)>1).sort((a,b)=>a.d-b.d);
  for(const x of ds){if(got>=need)break;const take=takeInv(x.s,key,need-got);if(take<=0)continue;got+=take;const fr=(typeof logRate==='function'?logRate('truck',x.d,take,1):.0105*x.d/100+.003),price=wFuel(cmpKey(c.fid),c.cc)+((cmpKey(c.fid)==='d'||cmpKey(c.fid)==='dp')&&typeof dslWin==='function'?dslWin(c.cc):0)+c.mk+(finfo(c.fid).cx?(finfo(c.fid).Q-(finfo(c.fid).tier==='prem'?.55:.2))*.05:0);
   const rev=take*price,cg=take*(x.s.cost[key]||(price-.02)),fc=take*fr;G.cash+=rev-fc;G.fin.rev+=rev;G.fin.cogs+=cg;G.fin.opex+=fc;c.sold+=take}
  if(got<need*.9){c.fail++;const pen=(need-got)*.06;G.cash-=pen;G.fin.other-=pen;G.co.rep=clamp(G.co.rep-.3,0,100);if(c.fail>=5){if(c.sup)srBreak(c);note('❌ '+c.who+' ha rescisso il contratto: consegne mancate','bad');G.contracts.splice(i,1)}}else c.fail=0}}

/* ---------- cicli ---------- */
function hourlyMag(h){if(G.mode!=='magnate'&&!G.sites.length)return;processShips()}
function inboundCrude(s){let t=0;for(const x of G.ships)if(x.to===s.id&&x.key.startsWith('cr:'))t+=x.L;return t}
function refineryAuto(s){
 if(s.autoCrude){const run=s.capb*159*s.util,lead=CR[s.feed].lead,have=(s.inv['cr:'+s.feed]||0)+inboundCrude(s),target=run*(lead+4);
  if(have<run*(lead+2)){const room=(s.cap-siteTot(s)-inboundTo(s))*.8,bbl=Math.floor(Math.min(target-have,room)/159/1000)*1000;if(bbl>=1000)buyCrude(s,s.feed,bbl)}}
 if(s.autoSell){for(const k in s.inv){if(k.startsWith('c:')&&s.inv[k]>s.cap*.04)marketSell(s,k,s.inv[k]-s.cap*.02)}}}
function dailyMag(){
 if(G.mode!=='magnate')return;
 for(const s of G.sites){if(s.type==='depot'){const c=s.cap*.00004;G.cash-=c;G.fin.opex+=c}else{refineryAuto(s);runRefinery(s)}}
 dailyContracts();genOffers();genBrandOffers();listedStations();
 const hq=(900+G.stations.length*45+G.sites.length*300)*(G.scen==='startup'&&G.sites.length<=3?.5:1);G.cash-=hq;G.fin.opex+=hq;{const ii=Math.max(0,Math.min(G.cash,1e8))*.02/365;G.cash+=ii;G.fin.other+=ii}
 {const own=G.stations.filter(s=>s.brand==='own'||!s.aff),av=own.length?own.reduce((q,s)=>q+(s.rep||0),0)/own.length:0;G.co.rep=clamp(G.co.rep+(G.stations.length>10?.02:0)+G.products.filter(p=>p.Q>.5).length*.01-.01+Math.max(0,av-G.co.rep)*.004,0,100)}}

/* ---------- partenza magnate ---------- */
function setupMagnate(o){
 const cc=o.cc,cs=C[cc].cities,L=cs[0],scen=o.scen;
 const neigh=Object.keys(C).filter(k=>k!==cc).map(k=>({k,d:dist(C[cc].cities[0],C[k].cities[0])})).sort((a,b)=>a.d-b.d).slice(0,3).map(x=>x.k);
 G.mode='magnate';G.bo=[];G.sites=[];G.products=[];G.contracts=[];G.offers=[];G.ships=[];
 const addSt=(c,city,road,n)=>{const ct=C[c].cities.find(x=>x.n===city)||C[c].cities[0];const j=()=>(Math.random()-.5)*.08;
  const r=buyStationFree({name:'Stazione '+ct.n+' '+n,cc:c,lat:ct.lat+j(),lng:ct.lng+j(),road});return r};
 if(scen==='startup'){G.cash=30e6;G.co.rep=25;const d=mkSite('depot',cc,L.n,10e6);G.sites.push(d);G.cash-=d.val;addSt(cc,L.n,'main',1);}
 else if(scen==='regional'){G.cash=250e6;G.co.rep=45;const r=mkSite('refinery',cc,cs[Math.min(1,cs.length-1)].n,30000);G.sites.push(r);const d=mkSite('depot',cc,L.n,40e6);G.sites.push(d);G.cash-=r.val+d.val;
  addInv(r,'cr:brent',30000*159*4,(G.M.brent/G.M.fx)/159);
  [['main',0],['hwy',1],['urban',0],['main',2],['rural',1],['urban',2]].forEach((x,i)=>addSt(cc,cs[x[1]].n,x[0],i+1))}
 else{G.cash=1.5e9;G.co.rep=70;const r1=mkSite('refinery',cc,cs[0].n,100000),r2=mkSite('refinery',neigh[0],C[neigh[0]].cities[0].n,60000);G.sites.push(r1,r2);
  const ds=[mkSite('depot',cc,cs[1].n,80e6),mkSite('depot',neigh[1],C[neigh[1]].cities[0].n,60e6),mkSite('depot',neigh[2],C[neigh[2]].cities[0].n,50e6)];G.sites.push(...ds);for(const s of G.sites)G.cash-=s.val;
  addInv(r1,'cr:brent',100000*159*3,(G.M.brent/G.M.fx)/159);addInv(r2,'cr:azeri',60000*159*3,(G.M.brent+1.5)/G.M.fx/159);
  const spots=[cc,cc,cc,cc,cc,cc,cc,cc,neigh[0],neigh[0],neigh[0],neigh[0],neigh[1],neigh[1],neigh[1],neigh[2],neigh[2],neigh[2]];const roads=['hwy','main','urban','main','rural','urban'];
  spots.forEach((c,i)=>addSt(c,C[c].cities[i%3].n,roads[i%6],i+1))}
 for(const st of G.stations){for(const f of st.fuels){st.tanks[f].vol=Math.round(st.tanks[f].cap*.6/1000)*1000;st.tanks[f].cost=wFuel(f,st.cc)+.02}}
 G.active=0;for(const st of G.stations)stRates(st);genOffers()}
function buyStationFree(o){const st=mkStation({name:o.name,cc:o.cc,lat:o.lat,lng:o.lng,road:o.road,brand:'own',fuels:['b95','d'],val:ROAD[o.road].cost*C[o.cc].pi});for(const f of st.fuels){st.tanks[f].vol=Math.round(st.tanks[f].cap*.5/1000)*1000;st.tanks[f].cost=wFuel(f,o.cc)+.02}G.stations.push(st);G.cash-=st.val;return st}

/* ---------- obiettivi ---------- */
const GOALS=[
 {id:'nw1',n:'Patrimonio da 1 M€',f:()=>netWorth()>=1e6},{id:'nw2',n:'Patrimonio da 10 M€',f:()=>netWorth()>=1e7},{id:'nw3',n:'Patrimonio da 100 M€',f:()=>netWorth()>=1e8},
 {id:'nw4',n:'Patrimonio da 1 miliardo',f:()=>netWorth()>=1e9},{id:'st5',n:'Rete da 5 stazioni',f:()=>G.stations.length>=5},{id:'st25',n:'Rete da 25 stazioni',f:()=>G.stations.length>=25},
 {id:'st100',n:'Rete da 100 stazioni',f:()=>G.stations.length>=100},{id:'cc3',n:'Presenza in 3 paesi',f:()=>new Set(G.stations.map(s=>s.cc)).size>=3},
 {id:'cc8',n:'Presenza in 8 paesi',f:()=>new Set(G.stations.map(s=>s.cc)).size>=8},{id:'own',n:'Crei il tuo primo carburante',f:()=>G.products.length>=1},
 {id:'ref',n:'Possiedi una raffineria',f:()=>G.sites.some(s=>s.type==='refinery')},{id:'combo',n:'Combo da 8 al distributore',f:()=>G.stations.some(s=>s.combo>=8)}];
function checkGoals(){if(typeof dailyExt==='function'&&G.xd!==dayOf(G.t)){G.xd=dayOf(G.t);dailyExt()}if(typeof checkObj==='function')checkObj();G.goals=G.goals||{};for(const g of GOALS)if(!G.goals[g.id]&&g.f()){G.goals[g.id]=G.t;note('🏆 Obiettivo raggiunto: '+g.n,'ok')}}
const RIVALS=[['Shell',18500],['TotalEnergies',9800],['BP / Aral',8600],['Eni',5400],['Esso',4600],['Repsol',3600],['Circle K',3200],['Orlen',2800],['OMV',2100],['MOL',2000],['Galp',1500],['Q8',1450],['IP',3800]];
