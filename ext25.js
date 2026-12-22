/* ---------- ext25: flussi fisici e di cassa (magnate) ----------
   Un registro giornaliero che osserva le funzioni già esistenti senza cambiarne il comportamento: prima e dopo ogni operazione
   confronta le giacenze di ogni sito, i carichi in viaggio e la cassa. Quel che cambia è attribuito alla categoria dell'operazione
   (acquisto greggio, raffinazione, spedizioni, contratti...). Le operazioni annidate (es. dailyMag → raffinazione) sono contate una volta sola:
   a ogni livello si registra solo la parte che i livelli interni non hanno già registrato. */
const FLK=60;
const FLC={crude:'Acquisto greggio',arrive:'Arrivi e vendite d\'urgenza a sito pieno',refine:'Raffinazione',blend:'Miscelazione in laboratorio',spotbuy:'Acquisti sul mercato spot',spotsell:'Vendite sul mercato spot',ship:'Trasporti fra i tuoi siti',contr:'Contratti di fornitura',orders:'Ordini di rifornimento delle stazioni',logfix:'Costi fissi dei mezzi propri',daily:'Sede, depositi e interessi'};
let FLST=[];
function flB(){const f=G.fl=G.fl||{days:[],cur:null};if(!f.cur)f.cur={d:dayOf(G.t),cash0:G.cash,c:{},s:{},lk:{}};return f}
function flSnap(){const o={s:{},t:{}};for(const s of G.sites){let cr=0,c=0,fin=0;for(const k in s.inv){const v=s.inv[k];if(k.charCodeAt(1)===114)cr+=v;else if(k.charCodeAt(0)===99)c+=v;else fin+=v}o.s[s.id]=[cr,c,fin]}
 for(const x of G.ships)o.t[x.to]=(o.t[x.to]||0)+x.L;return o}
function flTag(fid){for(const x of G.ships)if(!x.t0){x.t0=G.t;x.fid=fid;const b=flB().cur,k=fid+'>'+x.to;b.lk[k]=(b.lk[k]||0)+x.L}}
function flWrap(cat,fn,after){return function(){
 if(!G||G.mode!=='magnate'||!G.sites||window.FLOFF)return fn.apply(this,arguments);
 const sn=flSnap(),c0=G.cash,fr={cash:0,s:{}};FLST.push(fr);let r;
 try{r=fn.apply(this,arguments)}finally{FLST.pop()}
 const sn2=flSnap(),D={cash:G.cash-c0,s:{}};
 for(const id in sn2.s){const a=sn.s[id]||[0,0,0],b=sn2.s[id];D.s[id]=[b[0]-a[0],b[1]-a[1],b[2]-a[2],(sn2.t[id]||0)-(sn.t[id]||0)]}
 const par=FLST[FLST.length-1];if(par){par.cash+=D.cash;for(const id in D.s){const p=par.s[id]||(par.s[id]=[0,0,0,0]);for(let i=0;i<4;i++)p[i]+=D.s[id][i]}}
 const b=flB().cur,ec=D.cash-fr.cash;let any=Math.abs(ec)>1e-6;const S={};
 for(const id in D.s){const z=fr.s[id]||[0,0,0,0],e=D.s[id].map((v,i)=>v-z[i]);if(e.some(v=>Math.abs(v)>.5)){S[id]=e;any=true}}
 if(any){const c=b.c[cat]||(b.c[cat]=[0,0,0,0,0]);c[0]+=ec;
  for(const id in S){const e=S[id],q=b.s[id]||(b.s[id]={}),z=q[cat]||(q[cat]=[0,0,0,0]);for(let i=0;i<4;i++){z[i]+=e[i];c[i+1]+=e[i]}}}
 if(after)after.apply(this,[r].concat([].slice.call(arguments)));
 return r}}
function flRotate(){const f=flB(),b=f.cur;let sum=0;for(const k in b.c)sum+=b.c[k][0];b.res=(G.cash-b.cash0)-sum;b.cash1=G.cash;
 f.days.push(b);if(f.days.length>FLK)f.days.shift();f.cur={d:dayOf(G.t),cash0:G.cash,c:{},s:{},lk:{}}}
buyCrude=flWrap('crude',buyCrude,()=>flTag('ext'));
processShips=flWrap('arrive',processShips);
runRefinery=flWrap('refine',runRefinery);
produce=flWrap('blend',produce);
marketBuy=flWrap('spotbuy',marketBuy);
marketSell=flWrap('spotsell',marketSell);
transferInv=flWrap('ship',transferInv,(r,a)=>flTag(a&&a.id));
dailyContracts=flWrap('contr',dailyContracts);
if(typeof placeOrder==='function')placeOrder=flWrap('orders',placeOrder);
if(typeof logDaily==='function')logDaily=flWrap('logfix',logDaily);
{const w=flWrap('daily',dailyMag);dailyMag=function(){if(G&&G.mode==='magnate'&&G.sites&&!window.FLOFF)flRotate();return w.apply(this,arguments)}}

/* ---------- aggregazione ---------- */
let FLV={n:30};
function flAgg(n){const f=flB(),ds=f.days.slice(-n),A={n:ds.length,c:{},s:{},lk:{},res:0,cash:0,daily:[]};
 for(const b of ds){let net=b.cash1-b.cash0;A.cash+=net;A.res+=b.res||0;A.daily.push({d:b.d,net});
  for(const k in b.c){const z=A.c[k]||(A.c[k]=[0,0,0,0,0]);for(let i=0;i<5;i++)z[i]+=b.c[k][i]}
  for(const id in b.s)for(const k in b.s[id]){const q=A.s[id]||(A.s[id]={}),z=q[k]||(q[k]=[0,0,0,0]);for(let i=0;i<4;i++)z[i]+=b.s[id][k][i]}
  for(const k in b.lk)A.lk[k]=(A.lk[k]||0)+b.lk[k]}
 return A}
const flSum=(q,cats,i)=>cats.reduce((t,c)=>t+(q&&q[c]?q[c][i]:0),0);
function flSite(A,id){const q=A.s[id]||{};
 const inv=(c,i)=>flSum(q,[c],i);
 const arrivi=['arrive','spotbuy'].reduce((t,c)=>t+Math.max(0,inv(c,0)+inv(c,1)+inv(c,2)),0);
 const lavorati=-inv('refine',0),prodotti=inv('blend',2),comp=inv('refine',1);
 let spediti=0;{const z=q.ship;if(z)spediti=-(z[0]+z[1]+z[2])}
 const consegnati=-(inv('contr',2)+inv('orders',2)),spot=-(inv('spotsell',0)+inv('spotsell',1)+inv('spotsell',2));
 return{arrivi,lavorati,prodotti,comp,spediti,consegnati,spot}}
function flTotals(){let cr=0,c=0,fin=0,cap=0,tr=0;for(const s of G.sites){cap+=s.cap;for(const k in s.inv){const v=s.inv[k];if(k.startsWith('cr:'))cr+=v;else if(k.startsWith('c:'))c+=v;else fin+=v}}for(const x of G.ships)tr+=x.L;return{cr,c,fin,cap,tr}}

/* ---------- allarmi e suggerimenti ---------- */
function flAlerts(A){const out=[],sug=[],n=Math.max(1,A.n);
 const dem={};for(const s of G.sites)dem[s.id]=flSite(A,s.id).consegnati/n;
 for(const s of G.sites){const tot=siteTot(s),inb=inboundTo(s),fill=(tot+inb)/s.cap;
  if(fill>.93)out.push({k:'warn',t:`${s.name}: ${Math.round(fill*100)}% pieno contando i carichi in arrivo. Ciò che non entra viene venduto d'urgenza a sconto.`});
  if(s.type==='refinery'){const have=s.inv['cr:'+s.feed]||0,run=s.capb*159*s.util;
   const inb=inboundCrude(s);
   if(have+inb<run*.999)out.push({k:'bad',t:`${s.name}: greggio per ${(have/run).toFixed(1).replace('.',',')} giorni di lavorazione${inb?', ne arrivano '+lit(inb)+' (non bastano)':' e nessun carico in arrivo'}${s.autoCrude?'':' (acquisto automatico spento)'}. Lavorerà a ritmo ridotto.`});
   else if(have<run*.999)out.push({k:'warn',t:`${s.name}: in magazzino solo ${(have/run).toFixed(1).replace('.',',')} giorni di greggio, ma ne arrivano ${lit(inb)}: finché non arrivano lavora a ritmo ridotto.`})}
  else{let fin=0;for(const k in s.inv)if(k.startsWith('fin:'))fin+=s.inv[k];const dd=dem[s.id];
   if(dd>0){const cov=fin/dd;if(cov<5)out.push({k:'bad',t:`${s.name}: prodotti finiti per ${cov.toFixed(1).replace('.',',')} giorni al ritmo degli ultimi ${A.n} giorni (${lit(dd)}/giorno).`});else if(cov<10)out.push({k:'warn',t:`${s.name}: copertura ${Math.round(cov)} giorni.`});
    if(cov<7){let best=null;for(const a of G.sites){if(a===s||a.type!=='depot')continue;for(const k in a.inv){if(!k.startsWith('fin:'))continue;const av=a.inv[k],da=dem[a.id]||0,ex=av-Math.max(da*20,1e4);if(ex<2e4)continue;const d=dist(a,s);if(d>1500)continue;
      const L=Math.floor(Math.min(ex*.8,dd*14,s.cap-siteTot(s)-inboundTo(s))/1000)*1000;if(L<5000)continue;if(!best||d<best.d)best={a,k,L,d}}}
     if(best)sug.push({t:`Sposta ${lit(best.L)} di ${keyName(best.k)} da ${best.a.name} a ${s.name} (${num(best.d)} km)`,from:best.a.id,to:s.id,k:best.k,L:best.L,mode:best.d>700?'rail':'truck'})}}
   else if(fin>s.cap*.2&&A.n>=7)out.push({k:'info',t:`${s.name}: ${lit(fin)} di prodotti finiti fermi, nessuna consegna negli ultimi ${A.n} giorni. Capitale immobilizzato: vendili sul mercato o spostali.`})}}
 for(const c of G.contracts)if(c.fail>0)out.push({k:c.fail>=3?'bad':'warn',t:`Contratto con ${c.who}: consegne mancate (${c.fail}/5). Alla quinta il cliente rescinde.`});
 const urg=A.c.arrive?A.c.arrive[0]:0;if(urg>0)out.push({k:'warn',t:`Negli ultimi ${A.n} giorni hai venduto d'urgenza carichi arrivati a sito pieno, per ${eurM(urg)}.`});
 return{out,sug}}
ACT.flxfer=el=>{const d=el.dataset,r=transferInv(siteById(d.from),siteById(d.to),d.k,+d.l,d.mode);note(r.m,r.ok?'ok':'warn');renderMain()};
ACT.flper=el=>{FLV.n=+el.dataset.n;renderMain()};

/* ---------- diagramma ---------- */
function flSvg(A){
 const refs=G.sites.filter(s=>s.type==='refinery'),deps=G.sites.filter(s=>s.type!=='refinery');
 const L=[[{id:'ext',n:'Terminal greggio',ext:1},{id:'spb',n:'Acquisti spot',ext:1}],refs,deps,[{id:'cli',n:'Clienti e stazioni',ext:1},{id:'sps',n:'Vendite spot',ext:1}]];
 const W=900,NW=124,NH=40,GAP=16,XS=[6,262,518,770];const rows=Math.max(...L.map(c=>c.length),1),H=rows*(NH+GAP)+GAP+6;
 const pos={};L.forEach((col,ci)=>{const h=col.length*(NH+GAP)-GAP,y0=(H-h)/2;col.forEach((nd,i)=>pos[nd.id]={x:XS[ci],y:y0+i*(NH+GAP),ci,nd})});
 const E={};const add=(a,b,v,t)=>{if(v<1||!pos[a]||!pos[b])return;const k=a+'>'+b+'>'+t;E[k]=(E[k]||0)+v};
 for(const k in A.lk){const[a,b]=k.split('>');add(a,b,A.lk[k],a==='ext'?'crude':'ship')}
 for(const s of G.sites){const q=A.s[s.id]||{},f=flSite(A,s.id);
  const sb=Math.max(0,flSum(q,['spotbuy'],0)+flSum(q,['spotbuy'],1)+flSum(q,['spotbuy'],2));add('spb',s.id,sb,'spot');
  add(s.id,'cli',f.consegnati,'sale');add(s.id,'sps',f.spot,'spotsell')}
 const COL={crude:'#c98a3b',ship:'#4aa3ff',spot:'#e0b43a',spotsell:'#e0b43a',sale:'#2aa563'};
 const mx=Math.max(1,...Object.values(E));let svg='',lab='';const P={};
 for(const k in E){const[a,b,t]=k.split('>'),p=pos[a],q=pos[b],v=E[k],w=(1+7*Math.sqrt(v/mx)).toFixed(1);
  let x1=p.x+NW,y1=p.y+NH/2,x2=q.x,y2=q.y+NH/2,d;
  const oi=(P[a]=(P[a]||0)+1)-1;
  if(q.ci>p.ci){const m=(x1+x2)/2;d=`M${x1},${y1}C${m},${y1} ${m},${y2} ${x2},${y2}`;lab+=`<text x="${x1+6}" y="${y1-4-oi*11}" class="el">${lit(v)}</text>`}
  else{x2=q.x+NW;const bx=Math.max(x1,x2)+34;d=`M${x1},${y1}C${bx},${y1} ${bx},${y2} ${x2},${y2}`;lab+=`<text x="${x1+6}" y="${y1-4-oi*11}" class="el">${lit(v)}</text>`}
  svg+=`<path d="${d}" fill="none" stroke="${COL[t]}" stroke-opacity=".75" stroke-width="${w}"/>`}
 let nodes='';for(const id in pos){const{x,y,nd}=pos[id];let fill='#1a2430',sub='';
  if(!nd.ext){const tot=siteTot(nd),inb=inboundTo(nd),f=(tot+inb)/nd.cap;fill=f>.93?'#5a2323':f>.75?'#54451d':'#1d3a2c';sub=`${Math.round(tot/nd.cap*100)}% · ${lit(tot)}${inb?' · ↘'+lit(inb):''}`}
  nodes+=`<rect x="${x}" y="${y}" width="${NW}" height="${NH}" rx="7" fill="${fill}" stroke="#34465a"/><text x="${x+6}" y="${y+16}" class="nn">${esc((nd.n||nd.name||'').slice(0,20))}</text>${sub?`<text x="${x+6}" y="${y+31}" class="ns">${esc(sub)}</text>`:''}`}
 const nE=Object.keys(E).length;
 return`<div class="scroll"><svg class="flsvg" viewBox="0 0 ${W} ${H}" style="min-width:760px;width:100%;height:auto"><style>.flsvg text{fill:#cfd8e3;font:10.5px system-ui,sans-serif}.flsvg .nn{font-weight:700;font-size:11px}.flsvg .ns{fill:#9fb0c4;font-size:9.5px}.flsvg .el{stroke:#0e141b;stroke-width:3px;paint-order:stroke;font-size:10px}</style>${svg}${nodes}${lab}</svg></div>
 <p class="muted"><span style="color:#c98a3b">■</span> greggio · <span style="color:#4aa3ff">■</span> spedizioni fra siti · <span style="color:#2aa563">■</span> consegne a clienti e stazioni · <span style="color:#e0b43a">■</span> mercato spot. Spessore ∝ litri negli ultimi ${A.n} giorni.${nE?'':' Ancora nessun movimento registrato.'}</p>`}

/* ---------- pannello ---------- */
function flTransit(){if(!G.ships.length)return'<p class="muted">Nessun carico in viaggio.</p>';
 const rows=G.ships.slice().sort((a,b)=>a.eta-b.eta).map(x=>{const s=siteById(x.to),tot=Math.max(1,x.eta-(x.t0||x.eta-1)),pr=Math.max(0,Math.min(100,100*(1-(x.eta-G.t)/tot))),left=Math.max(0,x.eta-G.t);
  const eta=left>=1440?(left/1440).toFixed(1).replace('.',',')+' g':Math.max(1,Math.round(left/60))+' h';
  return`<tr><td>${esc(x.from||'—')} → ${esc(s?s.name:'?')}<br><small class="muted">${esc(keyName(x.key))} · ${esc(x.mode||'')}</small></td><td class="r">${lit(x.L)}</td><td style="min-width:90px"><div class="bar"><i style="width:${pr.toFixed(0)}%"></i></div></td><td class="r">${eta}</td></tr>`}).join('');
 return`<div class="scroll tall"><table class="tbl"><thead><tr><th>Carico</th><th class="r">Litri</th><th>Avanzamento</th><th class="r">Arrivo</th></tr></thead><tbody>${rows}</tbody></table></div>`}
function flSiteTable(A){const n=Math.max(1,A.n);
 const rows=G.sites.map(s=>{const f=flSite(A,s.id),tot=siteTot(s),fill=tot/s.cap;let fin=0;for(const k in s.inv)if(k.startsWith('fin:'))fin+=s.inv[k];
  const dd=f.consegnati/n,cov=dd>0?fin/dd:null;
  return`<tr><td>${s.type==='refinery'?'🏭':'🛢️'} ${esc(s.name)}</td><td class="r">${f.arrivi?lit(f.arrivi):'—'}</td><td class="r">${f.lavorati?lit(f.lavorati):'—'}</td><td class="r">${(f.comp+f.prodotti)?lit(f.comp+f.prodotti):'—'}</td><td class="r">${f.spediti>0?lit(f.spediti):'—'}</td><td class="r">${f.consegnati>0?lit(f.consegnati):'—'}</td><td class="r">${f.spot>0?lit(f.spot):'—'}</td><td class="r">${lit(tot)} <small class="muted">${Math.round(fill*100)}%</small></td><td class="r">${cov==null?'—':cov>=100?'>100 g':num(cov,1)+' g'}</td></tr>`}).join('');
 return`<div class="scroll"><table class="tbl"><thead><tr><th>Sito</th><th class="r">Arrivi</th><th class="r">Lavorato</th><th class="r">Prodotto</th><th class="r">Spedito</th><th class="r">Consegnato</th><th class="r">Spot</th><th class="r">Giacenza</th><th class="r">Copertura</th></tr></thead><tbody>${rows}</tbody></table></div>`}
function flCash(A){const cats=Object.keys(FLC).filter(k=>A.c[k]&&Math.abs(A.c[k][0])>=1);
 const rows=cats.map(k=>{const v=A.c[k][0];return`<tr><td>${FLC[k]}</td><td class="r ${v>=0?'pos':'neg'}">${eurM(v)}</td><td class="r"><small class="muted">${eur(v/Math.max(1,A.n))}/giorno</small></td></tr>`}).join('');
 const mx=Math.max(1,...A.daily.map(x=>Math.abs(x.net))),bw=Math.max(3,Math.floor(640/Math.max(1,A.daily.length))-2);
 const bars=A.daily.map((x,i)=>{const h=Math.round(34*Math.abs(x.net)/mx);return`<rect x="${i*(bw+2)}" y="${x.net>=0?36-h:36}" width="${bw}" height="${Math.max(1,h)}" fill="${x.net>=0?'#2aa563':'#d9534f'}"><title>${fmtDate(x.d*1440)}: ${eurM(x.net)}</title></rect>`}).join('');
 return`<div class="scroll"><table class="tbl"><thead><tr><th>Voce (su ${A.n} giorni)</th><th class="r">Cassa</th><th class="r"></th></tr></thead><tbody>${rows}
 <tr><td>Altro: vendite delle stazioni, personale, tasse, eventi e tutto ciò che non passa dalle operazioni qui sopra <small class="muted">(non attribuito)</small></td><td class="r ${A.res>=0?'pos':'neg'}">${eurM(A.res)}</td><td class="r"><small class="muted">${eur(A.res/Math.max(1,A.n))}/giorno</small></td></tr>
 <tr><td><b>Variazione di cassa</b></td><td class="r ${A.cash>=0?'pos':'neg'}"><b>${eurM(A.cash)}</b></td><td></td></tr></tbody></table></div>
 <div class="scroll"><svg viewBox="0 0 ${Math.max(60,A.daily.length*(bw+2))} 72" style="width:100%;min-width:300px;height:72px"><line x1="0" x2="100%" y1="36" y2="36" stroke="#34465a"/>${bars}</svg></div>
 <p class="muted">Ogni voce è la variazione di cassa causata da quella operazione, misurata prima e dopo; la riga «Altro» è la differenza fra la variazione totale e la somma delle voci, non una stima.</p>`}
PAN.flussi=()=>{
 if(G.mode!=='magnate')return card('Flussi','<p class="muted">Disponibile in modalità magnate.</p>');
 const A=flAgg(FLV.n),T=flTotals(),al=flAlerts(A);
 const per=[7,30,60].map(n=>`<button class="btn xs ${FLV.n===n?'pri':''}" data-a="flper" data-n="${n}">${n} giorni</button>`).join(' ');
 const alh=al.out.length?`<ul class="goals">${al.out.map(a=>`<li class="${a.k}">${a.k==='bad'?'🔴':a.k==='warn'?'🟠':'🔵'} ${esc(a.t)}</li>`).join('')}</ul>`:'<p class="muted">Nessun problema di flusso rilevato.</p>';
 const sg=al.sug.length?'<h4>Suggerimenti</h4>'+al.sug.map(s=>`<div class="row wrap" style="gap:.5rem;align-items:center"><span>${esc(s.t)}</span><button class="btn xs" data-a="flxfer" data-from="${s.from}" data-to="${s.to}" data-k="${s.k}" data-l="${s.L}" data-mode="${s.mode}">Esegui</button></div>`).join(''):'';
 const empty=A.n<1?'<p class="muted">Il registro parte da oggi: dopo un giorno di gioco compaiono i flussi.</p>':'';
 return`<div class="kpis">${kpi('Greggio in giacenza',lit(T.cr))}${kpi('Componenti',lit(T.c))}${kpi('Prodotti finiti',lit(T.fin))}${kpi('In viaggio',lit(T.tr),G.ships.length+' carichi')}${kpi('Riempimento',Math.round(100*(T.cr+T.c+T.fin)/Math.max(1,T.cap))+'%')}</div>`+
 card('Periodo',`<div class="row wrap" style="gap:.4rem">${per}</div>${empty}`)+
 card('Allarmi e colli di bottiglia',alh+sg)+
 card('Dove va il carburante',flSvg(A))+
 card('Carichi in viaggio',flTransit())+
 card('Bilancio fisico per sito',flSiteTable(A)+'<p class="muted">Arrivi = acquisti arrivati e spot; Lavorato = greggio entrato in raffinazione; Prodotto = componenti e carburanti finiti ottenuti; Consegnato = a contratti e stazioni; Copertura = prodotti finiti ÷ consegne medie giornaliere.</p>')+
 card('Flussi di cassa',flCash(A))};
