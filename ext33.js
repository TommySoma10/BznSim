/* ---------- ext33: trattative fra compagnie (magnate) ----------
   Offerte per parte della rete o per l'intero marchio, controproposte, rilanci dei rivali, antitrust, fusioni fra altri,
   offerte per le tue stazioni e contratti di fornitura ai marchi piccoli. Dimensioni, prezzi e umori sono di gioco, non dati reali. */
const maVal=()=>ACQP*.75;   /* valore prudente a bilancio di una stazione acquisita */
const MA_SH=[5,10,25,50,100];
const maBig=n=>RIVALS.find(r=>r[0]===n);
function maInit(){rvInit();const M=G.ma=G.ma||{co:{},neg:[],own:[],log:[],n:0};
 for(const r of RIVALS)if(!M.co[r[0]])M.co[r[0]]={n:r[0],big:1,h:.45+.45*hs('mh'+r[0]),rel:0,no:0};
 const big=RIVALS.map(r=>r[0].toLowerCase());
 for(const cc of new Set([G.co.cc].concat(G.stations.map(s=>s.cc))))for(const b of brandsFor(cc)){if(!b.cty||M.co[b.n]||M.own.includes(b.n)||big.some(x=>x.split(' / ').includes(b.n.toLowerCase()))||Object.values(M.co).filter(c=>c.cc===cc).length>=5)continue;
  M.co[b.n]={n:b.n,b:b.id,cc,sz:Math.round(25+Math.pow(hs('ms'+b.id),2)*420),h:.2+.6*hs('mh'+b.id),rel:0,no:0}}
 return M}
const maSize=c=>c.big?Math.round(G.rv[c.n]||0):c.sz;
const maCut=(c,n)=>{if(c.big)G.rv[c.n]=Math.max(0,(G.rv[c.n]||0)-n);else c.sz=Math.max(0,c.sz-n)};
const maN=(c,p)=>p>=100?maSize(c):Math.max(1,Math.round(maSize(c)*p/100));
/* prezzo minimo che accetta: chi è in crisi vende sotto, chi sta bene chiede un premio; cedere tutto il marchio costa di più */
const maFac=(c,p)=>clamp(.72+.55*c.h-.1*clamp(c.rel/10,-1,1)+(p>=100?.22:p>=50?.08:0),.6,1.6);
const maBase=(c,p)=>maN(c,p)*ACQP;
const maMood=c=>c.h<.3?['🔴','in crisi, venderebbe']:c.h<.5?['🟠','ha bisogno di soldi']:c.h<.75?['🟢','sta bene']:['🔵','fortissima, difficile da convincere'];
const maLog=(m,k)=>{const M=maInit();M.log.unshift({t:G.t,m});if(M.log.length>12)M.log.pop();note(m,k||'news')};
function maOffer(n,pct,price){const M=maInit(),c=M.co[n],dy=dayOf(G.t);if(!c||maSize(c)<1)return{ok:0,m:'Azienda non disponibile'};
 if(c.no>dy)return{ok:0,m:n+' non vuole parlarti ancora per '+(c.no-dy)+' giorni'};if(M.neg.some(x=>x.n===n))return{ok:0,m:'C\'è già una trattativa con '+n};if(M.neg.length>=4)return{ok:0,m:'Massimo 4 trattative insieme'};
 if(G.cash<price)return{ok:0,m:'Non hai i fondi per garantire l\'offerta ('+eurM(price)+')'};const fee=Math.max(5000,price*.001);if(G.cash<price+fee)return{ok:0,m:'Servono anche '+eurM(fee)+' per i consulenti'};G.cash-=fee;G.fin.opex+=fee;
 M.neg.push({id:'n'+(G.nid++),n,pct,p:price,k:maN(c,pct),day:dy+rint(1,3),st:'wait',r:maFac(c,pct)*rnd(.95,1.08)*maBase(c,pct),round:1});return{ok:1,m:'Offerta inviata a '+n+': risposta in 1–3 giorni'}}
function maClose(x,p){const M=maInit(),c=M.co[x.n];if(G.cash<p){M.neg=M.neg.filter(y=>y!==x);c.no=dayOf(G.t)+40;c.rel-=4;dcRep(-1);maLog('💥 Affare con '+x.n+' saltato: non avevi i fondi','bad');return false}
 let k=Math.min(x.k,maSize(c));const tot=Object.values(G.rv).reduce((a,b)=>a+b,0)+myNet(),sh=(myNet()+k)/tot;let back=0;
 if(sh>.22&&k>500){const cut=Math.round(k*.2);back=cut*p/k*.85;maCut(c,cut);k-=cut;maLog('⚖️ L\'antitrust ti obbliga a rivendere '+num(cut)+' stazioni: rientrano '+eurM(back),'warn')}
 G.cash-=p-back;G.acqN=(G.acqN||0)+k;maCut(c,k);c.rel+=2;M.neg=M.neg.filter(y=>y!==x);M.n++;
 if(x.pct>=100||maSize(c)<1){M.own.push(x.n);if(c.big)G.rv[c.n]=0;delete M.co[x.n];const id=c.b||(Object.values(BR).find(b=>b.n===x.n)||{}).id;let v=0;
  if(id)for(const s of G.stations)for(let i=s.comps.length-1;i>=0;i--)if(s.comps[i].b===id&&s.comps.length>1){s.comps.splice(i,1);v++}
  for(const q of G.contracts.filter(q=>q.sup&&q.who.startsWith(x.n+' ')))q.end=G.t;
  maLog('🏛️ '+x.n+' è tuo: marchio e '+num(k)+' stazioni per '+eurM(p)+(v?' · '+v+' concorrenti in meno accanto alle tue stazioni':''),'ok')}
 else maLog('🤝 Accordo con '+x.n+': '+num(k)+' stazioni per '+eurM(p),'ok');
 for(const s of G.stations)stRates(s);return true}
function maStep(x){const M=G.ma,c=M.co[x.n],dy=dayOf(G.t);if(!c){M.neg=M.neg.filter(y=>y!==x);return}
 if(x.st==='counter'){if(dy>=x.exp){M.neg=M.neg.filter(y=>y!==x);c.no=dy+15;c.rel--;maLog('⌛ '+x.n+' chiude la trattativa: nessuna risposta alla controproposta','warn')}return}
 if(dy<x.day)return;const q=x.p/x.r;
 if(q>=1&&!x.riv&&Math.random()<(x.pct>=25?.28:.12)){const o=RIVALS.map(r=>r[0]).filter(n=>n!==x.n&&!M.own.includes(n)&&G.rv[n]>500);x.riv=o[rint(0,o.length-1)];x.r=x.p*rnd(1.04,1.12);x.ask=Math.ceil(x.r/1000)*1000;x.st='counter';x.exp=dy+4;maLog('🔥 '+x.riv+' rilancia su '+x.n+': per vincere servono '+eurM(x.ask),'warn');return}
 if(q>=1){maClose(x,x.p);return}
 if(q>=.75&&x.round<4){x.st='counter';x.ask=Math.ceil(x.r*(1+(1-q)*.35)/1000)*1000;x.exp=dy+5;maLog('📨 '+x.n+' controbatte: chiede '+eurM(x.ask)+' per '+num(x.k)+' stazioni','warn');return}
 M.neg=M.neg.filter(y=>y!==x);c.no=dy+(q<.5?45:20);c.rel-=q<.5?3:1;maLog('🚪 '+x.n+(q<.5?' si offende: offerta ridicola':' rifiuta la tua offerta'),'warn')}
function maDaily(){if(G.mode!=='magnate')return;const M=maInit(),dy=dayOf(G.t);for(const x of M.neg.slice())maStep(x);
 for(const c of Object.values(M.co)){c.h=clamp(c.h+(.5-c.h)*.002+.012*gauss(),.05,.95);c.rel*=.998;if(c.h>.42)c.cr=0;else if(c.h<.25&&!c.cr&&maSize(c)>0&&(c.cr=1)&&dy>3)maLog('🔴 '+c.n+' è in difficoltà e cerca compratori: è il momento di fare un\'offerta')}
 if(Math.random()<.016){const L=Object.values(M.co).filter(c=>c.big&&c.h>.5&&maSize(c)>1000),T=Object.values(M.co).filter(c=>c.h<.45&&maSize(c)>20&&!M.neg.some(x=>x.n===c.n));if(L.length&&T.length){const a=L[rint(0,L.length-1)],b=T[rint(0,T.length-1)];if(a!==b){const all=!b.big&&Math.random()<.4,n=maN(b,all?100:rint(4,12));G.rv[a.n]+=n;maCut(b,n);
  if(all){delete M.co[b.n];maLog('🏛️ '+a.n+' si compra '+b.n+' ('+num(n)+' stazioni): un marchio in meno sul mercato');for(const q of G.contracts.filter(q=>q.sup&&q.who.startsWith(b.n+' ')))q.end=Math.min(q.end,G.t+30*1440)}
  else{b.h=clamp(b.h+.15,0,1);maLog('🏛️ '+a.n+' rileva '+num(n)+' stazioni da '+b.n)}}}}
 srDaily()}
rvList=(o=>function(){const r=o();return r.filter(x=>x.v>0)})(rvList);

/* ---- fornitura ai marchi piccoli ---- */
const srCap=()=>G.sites.filter(s=>s.type==='refinery').reduce((a,s)=>a+s.capb*159*7*(s.util||.8),0);
const srStock=()=>G.sites.reduce((a,s)=>a+(s.inv['fin:b95']||0)+(s.inv['fin:d']||0),0);
const srGet=id=>(G.sreq||[]).find(x=>x.id===id);
const srSup=n=>G.contracts.some(c=>c.sup&&c.who===n+' (fornitura)');
function srMake(c,mine){const cap=srCap(),size=maSize(c)*22000*rnd(.25,.5),Lw=Math.max(40000,Math.round(Math.min(size,cap?cap*rnd(.02,.07):250000)/10000)*10000),ct=C[c.cc].cities,ci=ct[rint(0,ct.length-1)];
 return{id:'r'+(G.nid++),n:c.n,cc:c.cc,lat:ci.lat,lng:ci.lng,city:ci.n,Lw,weeks:[13,26,52][rint(0,2)],top:Math.round((.026+.016*(1-c.h)+.0006*clamp(c.rel,-8,8)+.004*gauss()*.5-(mine?.005:0))*1000)/1000,ask:0,round:0,exp:dayOf(G.t)+6}}
function srSign(x,mk){const w=x.n+' (fornitura)';for(const [f,p] of [['b95',.45],['d',.55]])G.contracts.push({id:'c'+(G.nid++),who:w,cc:x.cc,lat:x.lat,lng:x.lng,fid:f,Lw:Math.round(x.Lw*p/1000)*1000,mk,weeks:x.weeks,start:G.t,end:G.t+x.weeks*7*1440,fail:0,sold:0,sup:1});
 G.sreq=G.sreq.filter(y=>y!==x);const c=G.ma.co[x.n];if(c)c.rel+=3;maLog('🛢️ Fornirai '+x.n+': '+num(x.Lw)+' L a settimana a +'+num(mk*100,1)+' c/L per '+x.weeks+' settimane','ok')}
function srDrop(x,m,d){G.sreq=G.sreq.filter(y=>y!==x);const c=G.ma.co[x.n];if(c){c.rel-=1;c.sno=dayOf(G.t)+(d||30)}maLog(m,'warn')}
function srTry(x,mk){x.round++;if(mk<=x.top){srSign(x,mk);return'ok'}
 if(mk>x.top*1.6||x.round>=3){srDrop(x,'🚪 '+x.n+' va da un altro fornitore: prezzo troppo alto');return'no'}
 x.ask=Math.round((x.top*(.9+.1*Math.random()))*1000)/1000;return'counter'}
function srDaily(){const dy=dayOf(G.t);G.sreq=G.sreq||[];for(const x of G.sreq.filter(x=>x.exp<=dy))srDrop(x,'⌛ '+x.n+' non ha avuto risposta e si rifornisce altrove',20);
 if(!G.sites.length)return;const free=Object.values(G.ma.co).filter(c=>!c.big&&c.sz>10&&!srSup(c.n)&&!(c.sno>dy)&&!G.sreq.some(x=>x.n===c.n));
 if(G.sreq.length<3&&free.length&&Math.random()<.07+.08*G.co.rep/100){const c=free[rint(0,free.length-1)],x=srMake(c);G.sreq.push(x);note('🛢️ '+c.n+' ti chiede di rifornire la sua rete: '+num(x.Lw)+' L a settimana (Contratti)','warn')}}
function srEnd(c){const M=maInit(),n=c.who.replace(' (fornitura)',''),k=M.co[n];if(!k||k.big||srSup(n)||(G.sreq||[]).some(x=>x.n===n))return;k.rel+=2;const x=srMake(k);x.Lw=Math.round(x.Lw*1.1/10000)*10000;x.top+=.003;x.ren=1;(G.sreq=G.sreq||[]).push(x);note('🔁 '+n+' vuole rinnovare la fornitura','ok')}
function srBreak(c){const M=maInit(),n=c.who.replace(' (fornitura)',''),k=M.co[n];if(k){k.rel-=6;k.sno=dayOf(G.t)+120}dcRep(-1.5)}
ACT.srgo=el=>{const x=srGet(el.dataset.id);if(!x)return;const i=$('#sr_'+x.id),mk=el.dataset.v?+el.dataset.v:clamp((+i.value||0)/100,0,.3),r=srTry(x,mk);if(r==='counter')toast(x.n+' controbatte: al massimo +'+num(x.ask*100,1)+' c/L','warn');renderMain()};
ACT.srno=el=>{const x=srGet(el.dataset.id);if(x)srDrop(x,'Hai rifiutato la richiesta di '+x.n,45);renderMain()};
ACT.srask=el=>{const M=maInit(),c=M.co[el.dataset.n];if(!c||c.sno>dayOf(G.t)||srSup(c.n)||!G.sites.length)return;if((G.sreq||[]).some(x=>x.n===c.n))return setTab('cont');(G.sreq=G.sreq||[]).push(srMake(c,1));c.sno=dayOf(G.t)+20;toast(c.n+' ti ascolta: fai il prezzo nei Contratti','ok');setTab('cont')};
function srCard(){const L=G.sreq||[],st=srStock(),wk=G.contracts.filter(c=>c.sup).reduce((a,c)=>a+c.Lw,0);
 return card('🛢️ Marchi che chiedono carburante',(L.map(x=>`<div class="dcx"><b>${esc(x.n)}</b> · ${esc(C[x.cc].n)} <small class="muted">${x.ren?'rinnovo · ':''}risponde entro ${Math.max(0,x.exp-dayOf(G.t))} giorni</small><p>Vuole <b>${num(x.Lw)} L a settimana</b> (benzina e gasolio) per ${x.weeks} settimane, consegna a ${esc(x.city)}. Il tuo magazzino copre ${num(st/Math.max(1,x.Lw+wk)*7,0)} giorni.${x.ask?` Offre al massimo <b>+${num(x.ask*100,1)} c/L</b>.`:''}</p>
  <div class="row wrap"><label>Il tuo margine c/L <input id="sr_${x.id}" type="number" step="0.1" min="0" value="${num((x.ask||.028)*100,1).replace(',','.')}" style="width:5rem"></label><button class="btn sm pri" data-a="srgo" data-id="${x.id}">Proponi</button>${x.ask?`<button class="btn sm" data-a="srgo" data-id="${x.id}" data-v="${x.ask}">Accetta +${num(x.ask*100,1)} c</button>`:''}<button class="btn sm" data-a="srno" data-id="${x.id}">Rifiuta</button></div></div>`).join('')||`<p class="muted">Nessuna richiesta in sospeso.${G.sites.length?' I marchi piccoli arrivano da soli, oppure proponiti tu dalla scheda Società.':' Serve almeno un deposito o una raffineria.'}</p>`)+`<p class="muted">Oltre al prezzo all'ingrosso incassi il margine concordato. Se manchi le consegne paghi una penale; alla quinta il cliente se ne va.</p>`)}
{const b=PAN.cont;PAN.cont=()=>G.mode==='magnate'?srCard()+b():b()}

/* ---- scheda Società: trattative ---- */
let MAF={n:'',pct:10,x:100};
CHG.maf=el=>{const k=el.dataset.f;if(k==='n')MAF.n=el.value;else if(k==='pct')MAF.pct=+el.value;else MAF.x=clamp(+el.value||100,10,250);renderMain()};
ACT.mapick=el=>{MAF.n=el.dataset.n;renderMain();const e=document.getElementById('mabox');if(e)e.scrollIntoView({block:'center'})};
ACT.masend=()=>{const c=maInit().co[MAF.n];if(!c)return;const r=maOffer(MAF.n,MAF.pct,Math.round(maBase(c,MAF.pct)*MAF.x/100));toast(r.m,r.ok?'ok':'warn');renderMain()};
ACT.maacc=el=>{const x=maInit().neg.find(y=>y.id===el.dataset.id);if(!x)return;if(G.cash<x.ask){toast('Cassa insufficiente: servono '+eurM(x.ask),'warn');return}maClose(x,x.ask);renderMain()};
ACT.marel=el=>{const x=maInit().neg.find(y=>y.id===el.dataset.id);if(!x||x.st!=='counter')return;const p=Math.round((+$('#mr_'+x.id).value||0)*1e6);if(p<=x.p){toast('Devi offrire più di prima','warn');return}if(G.cash<p){toast('Cassa insufficiente','warn');return}x.p=p;x.round++;x.st='wait';x.day=dayOf(G.t)+rint(1,2);toast('Rilancio inviato','ok');renderMain()};
ACT.maend=el=>{const M=maInit(),x=M.neg.find(y=>y.id===el.dataset.id);if(!x)return;M.neg=M.neg.filter(y=>y!==x);const c=M.co[x.n];if(c)c.no=dayOf(G.t)+10;renderMain()};
function maCard(){const M=maInit(),dy=dayOf(G.t),L=Object.values(M.co).filter(c=>maSize(c)>0).sort((a,b)=>(a.big?1:0)-(b.big?1:0)||maSize(a)-maSize(b));if(!M.co[MAF.n]||maSize(M.co[MAF.n])<1)MAF.n=L.length?L[0].n:'';const c=M.co[MAF.n];
 const neg=M.neg.map(x=>`<div class="dcx"><b>${esc(x.n)}</b> · ${x.pct>=100?'intero marchio':x.pct+'% della rete'} (${num(x.k)} stazioni)<p>${x.st==='wait'?'Hai offerto '+eurM(x.p)+': aspetti la risposta.':(x.riv?'🔥 '+esc(x.riv)+' ha rilanciato. ':'')+'Chiedono <b>'+eurM(x.ask)+'</b> (tu '+eurM(x.p)+'), risposta entro '+Math.max(0,x.exp-dy)+' giorni.'}</p><div class="row wrap">${x.st==='counter'?`<button class="btn sm pri" data-a="maacc" data-id="${x.id}">Accetta · ${eurM(x.ask)}</button><label>Rilancia M€ <input id="mr_${x.id}" type="number" step="0.01" min="0" value="${((x.p+x.ask)/2e6).toFixed(2)}" style="width:6.5rem"></label><button class="btn sm" data-a="marel" data-id="${x.id}">Invia</button>`:''}<button class="btn sm" data-a="maend" data-id="${x.id}">Ritirati</button></div></div>`).join('');
 let form='';if(c){const base=maBase(c,MAF.pct),pr2=base*MAF.x/100,m=maMood(c),y=maN(c,MAF.pct)*ACQD*365/pr2;
  form=`<div id="mabox"><h4>Nuova offerta</h4><div class="row wrap"><label>Azienda <select data-ch="maf" data-f="n">${opt(L.map(x=>[x.n,x.n+' ('+num(maSize(x))+')']),MAF.n)}</select></label><label>Cosa compri <select data-ch="maf" data-f="pct">${opt(MA_SH.map(p=>[p,p>=100?'Intero marchio':p+'% della rete']),MAF.pct)}</select></label><label>Offerta, % del valore ${numIn(MAF.x,'maf',{f:'x',w:5})}</label></div>
  <p>${m[0]} ${esc(c.n)}: ${m[1]}. ${num(maN(c,MAF.pct))} stazioni, valore di riferimento ${eurM(base)}. Offri <b>${eurM(pr2)}</b>, resa circa ${num(y*100,1)}% l'anno.${c.no>dy?` <b class="neg">Non ti riceve per altri ${c.no-dy} giorni.</b>`:''}</p><button class="btn pri" data-a="masend" ${G.cash<pr2||c.no>dy?'disabled':''}>Invia l'offerta</button></div>`}
 const row=x=>{const m=maMood(x);return`<tr class="sl-it"><td><b>${esc(x.n)}</b>${x.cc?' <small class="muted">'+esc(C[x.cc].n)+'</small>':''}<br><small class="muted">${m[0]} ${m[1]}</small></td><td class="r">${num(maSize(x))}</td><td><button class="btn xs" data-a="mapick" data-n="${esc(x.n)}">Tratta</button>${!x.big&&G.sites.length?(srSup(x.n)?' <small class="pos">tuo cliente</small>':` <button class="btn xs" data-a="srask" data-n="${esc(x.n)}" ${x.sno>dy?'disabled':''}>Proponi fornitura</button>`):''}</td></tr>`};
 return card('🤝 Trattative e acquisizioni',`<p class="muted">Compra una parte della rete o l'intero marchio. Possono rifiutare, controbattere o far rilanciare un rivale. Offerte troppo basse chiudono la porta per settimane. Chi compra un marchio intero elimina anche i suoi impianti accanto ai tuoi.</p>${neg}${form}
 <p>Rete acquisita: <b>${num(G.acqN||0)}</b> stazioni, circa ${eurM((G.acqN||0)*ACQD)} al giorno.${M.own.length?' Marchi tuoi: '+M.own.map(esc).join(', ')+'.':''}</p>
 <div class="scroll"><table class="tbl"><thead><tr><th>Azienda</th><th class="r">Stazioni</th><th></th></tr></thead><tbody>${L.map(row).join('')}</tbody></table></div>${M.log.length?`<h4>Ultime mosse</h4><ul class="news">${M.log.slice(0,8).map(x=>`<li>${fmtDate(x.t)} · ${esc(x.m)}</li>`).join('')}</ul>`:''}`)}

/* ---- altre dinamiche fra aziende, come decisioni ---- */
Object.assign(DCS,{
 vendi:{ic:'💼',n:'Vogliono una tua stazione',m:'magnate',ok:()=>G.stations.length>3,mk:st=>{const M=maInit(),a=Object.values(M.co).filter(c=>c.big&&maSize(c)>500);return{b:a[rint(0,a.length-1)].n,k:Math.round(rnd(.95,1.55)*100)/100}},t:x=>{const st=dcSt(x);return`${esc(x.b)} offre <b>${eurM(st.val*x.k)}</b> per ${esc(st.name)} (valore ${eurM(st.val)}, utile di ieri ${eurM((st.last.rev||0)-(st.last.cogs||0)+(st.last.shop||0)-(st.last.shopC||0))}).`},
  o:x=>{const st=dcSt(x),sell=k=>{const n=st.name,v=st.val,r=sellStation(st);if(!r.ok)return 0;G.cash+=v*(k-.8);return n+' venduta a '+x.b+' per '+eurM(v*k)};return[['Vendi',()=>G.stations.includes(st)&&sell(x.k)],['Chiedi il 20% in più',()=>Math.random()<.4?sell(x.k*1.2):'Offerta ritirata'],['Tieni la stazione',()=>'Hai detto di no']]}},
 meglio:{ic:'🪝',n:'Un rivale corteggia un tuo cliente',m:'magnate',ok:()=>G.contracts.some(c=>c.sup),mk:()=>({w:G.contracts.find(c=>c.sup).who}),t:x=>`${esc(x.w.replace(' (fornitura)',''))} ha ricevuto un'offerta migliore da un altro fornitore.`,
  o:x=>{const cs=G.contracts.filter(c=>c.sup&&c.who===x.w);return[['Sconta 0,5 c/L',()=>{for(const c of cs)c.mk=Math.max(.002,Math.round((c.mk-.005)*1000)/1000);return'Il cliente resta'}],['Non cedere',()=>{if(Math.random()<.5){G.contracts=G.contracts.filter(c=>!cs.includes(c));return'Il cliente se ne va'}return'Era un bluff: il cliente resta'}]]}},
 socio:{ic:'🧷',n:'Un cliente di fornitura è in difficoltà',m:'magnate',ok:()=>G.contracts.some(c=>c.sup&&maInit().co[c.who.replace(' (fornitura)','')]),mk:()=>({n:G.contracts.find(c=>c.sup&&maInit().co[c.who.replace(' (fornitura)','')]).who.replace(' (fornitura)','')}),t:x=>`${esc(x.n)} non riesce a pagare le ultime consegne. Propone di cederti il 25% della rete a prezzo di saldo.`,
  o:x=>{const c=maInit().co[x.n];if(!c)return[['Archivia',()=>'L\'azienda non esiste più']];const n=maN(c,25),p=n*ACQP*.6;return[['Compra '+num(n)+' stazioni · '+eurM(p),()=>{if(G.cash<p)return 0;G.cash-=p;G.acqN=(G.acqN||0)+n;maCut(c,n);c.rel+=4;return num(n)+' stazioni entrano nella tua rete'}],['Dai tempo per pagare',()=>{c.rel+=5;c.h=clamp(c.h+.1,0,1);if(Math.random()<.3){const l=20000*piAny();G.cash-=l;G.fin.other-=l;return'Alla fine non paga: perdi '+eurM(l)}return'Si riprende e ti è riconoscente'}],['Pretendi il saldo',()=>{c.rel-=4;c.h=clamp(c.h-.1,.05,1);return'Paga, ma il rapporto si raffredda'}]]}}});
dailyExt=(o=>function(){const r=o.apply(this,arguments);if(G&&G.mode==='magnate'&&G.stations&&G.stations.length)maDaily();return r})(dailyExt);
updateTop=(o=>function(){const r=o.apply(this,arguments);if(G&&G.mode==='magnate'){const s=(id,v)=>{const e=document.getElementById('tab-'+id);if(e)e.classList.toggle('bdg',!!v)};s('corp',G.ma&&G.ma.neg.some(x=>x.st==='counter'));s('cont',(G.sreq||[]).length)}return r})(updateTop);
