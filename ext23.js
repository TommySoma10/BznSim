/* ---------- ext23: coperture, flotte, gare autostradali, carta di rete, guerre di prezzo, fotovoltaico, eventi locali, strumenti ---------- */
const isMag23=()=>G.mode==='magnate';
const rn23=(a,b)=>a+Math.random()*(b-a);
/* startup: reti piccole con margini un po' migliori */
{const o=offMk;offMk=function(a,b){let m=o(a,b);{const n=(G.contracts||[]).filter(c=>c.fr).length;if(G.scen==='startup'&&n<80)m=Math.min(.09,m+.035*(1-n/80))}return m}}

/* ===== MAGNATE: coperture sul prezzo del greggio (swap) ===== */
const HD23=[[100000,'100 mila barili'],[500000,'500 mila barili'],[1000000,'1 milione di barili'],[5000000,'5 milioni di barili']];
const hedgeMtM=h=>(h.dir*(G.M.brent-h.k)*h.bbl)/G.M.fx;
ACT.hedge=()=>{const bbl=+$('#hd_b').value,mo=+$('#hd_m').value,dir=+$('#hd_d').value;G.hedges=G.hedges||[];if(G.hedges.length>=6)return toast('Massimo 6 coperture aperte','warn');
 const fee=bbl*G.M.brent/G.M.fx*.005;if(G.cash<fee)return toast('Cassa insufficiente per la commissione','warn');G.cash-=fee;G.fin.other-=fee;
 G.hedges.push({id:'h'+(G.nid++),bbl,k:+G.M.brent.toFixed(2),dir,open:G.t,end:G.t+mo*30*1440});note('🛡️ Copertura aperta: '+num(bbl)+' bbl a '+G.M.brent.toFixed(1)+' $ ('+(dir>0?'protegge dai rialzi':'protegge dai ribassi')+')','ok');renderMain()};
ACT.hedgeclose=el=>{const i=G.hedges.findIndex(h=>h.id===el.dataset.id);if(i<0)return;const h=G.hedges[i],v=hedgeMtM(h);G.cash+=v;G.fin.other+=v;G.hedges.splice(i,1);note('🛡️ Copertura chiusa: '+eurM(v),v>=0?'ok':'warn');renderMain()};
function hedgeCard(){G.hedges=G.hedges||[];
 const rows=G.hedges.map(h=>{const v=hedgeMtM(h);return`<div class="row between" style="padding:3px 0"><span>${h.dir>0?'📈':'📉'} <b>${num(h.bbl)} bbl</b> a ${h.k.toFixed(1)} $ <small class="muted">scade tra ${Math.max(0,Math.round((h.end-G.t)/1440))} giorni · ora ${v>=0?'+':''}${eurM(v)}</small></span><button class="btn xs warn" data-a="hedgeclose" data-id="${h.id}">Chiudi ora</button></div>`}).join('');
 return card('Coperture sul prezzo del greggio',`<p class="muted">Blocchi il prezzo del Brent di oggi (${G.M.brent.toFixed(1)} $). Chi copre i <b>rialzi</b> incassa se il greggio sale e paga se scende; chi copre i <b>ribassi</b> fa l'opposto. Si regola in contanti alla scadenza. Commissione 0,5% sul valore.</p>${rows||'<p class="muted">Nessuna copertura aperta.</p>'}
 <div class="row wrap"><select id="hd_b">${opt(HD23,500000)}</select><select id="hd_m">${opt([[3,'3 mesi'],[6,'6 mesi'],[12,'12 mesi']],6)}</select><select id="hd_d">${opt([[1,'Copro i rialzi'],[-1,'Copro i ribassi']],1)}</select><button class="btn sm" data-a="hedge">Apri copertura</button></div>`)}

/* ===== MAGNATE: flotte (carte carburante) ===== */
const FN23=['Trasporti Rossi','Logistica Nord','Autolinee Alfa','Corriere Express','Bus Metropolitano','Edilizia Verdi','Agrifleet','Tir Europa','Taxi Cooperativa','Noleggio Veloce'];
ACT.fleetok=el=>{const i=(G.fo||[]).findIndex(o=>o.id===el.dataset.id);if(i<0)return;const o=G.fo.splice(i,1)[0];G.fleets=G.fleets||[];G.fleets.push({...o,end:G.t+365*1440,sold:0});note('🚛 Contratto flotta firmato con '+o.n,'ok');renderMain()};
ACT.fleetno=el=>{G.fo=(G.fo||[]).filter(o=>o.id!==el.dataset.id);renderMain()};
ACT.fleetend=el=>{const f=(G.fleets||[]).find(x=>x.id===el.dataset.id);if(!f)return;G.co.rep=clamp(G.co.rep-1,0,100);G.fleets=G.fleets.filter(x=>x!==f);note('Contratto flotta disdetto: '+f.n+' (reputazione −1)','warn');renderMain()};
function fleetDaily(){G.fo=(G.fo||[]).filter(o=>o.exp>G.t);G.fleets=G.fleets||[];
 const own=G.stations.filter(s=>s.fuels.includes('d'));
 if(own.length>=3&&G.fo.length<3&&Math.random()<.03+G.co.rep/4000){const ccs=[...new Set(own.map(s=>s.cc))],cc=ccs[rint(0,ccs.length-1)];G.fo.push({id:'f'+(G.nid++),n:FN23[rint(0,FN23.length-1)],cc,L:rint(2,12)*10000,disc:Math.round(rn23(.03,.07)*200)/200,exp:G.t+8*1440});note('🚛 Una flotta chiede un contratto in '+C[cc].n,'ok')}
 for(let i=G.fleets.length-1;i>=0;i--){const f=G.fleets[i];if(G.t>=f.end){note('🚛 Contratto flotta scaduto: '+f.n,'');G.fleets.splice(i,1);continue}
  const cand=own.filter(s=>s.cc===f.cc&&s.tanks.d&&s.tanks.d.vol>800).sort((a,b)=>b.tanks.d.vol-a.tanks.d.vol)[0];
  if(!cand){G.co.rep=clamp(G.co.rep-.03,0,100);continue}
  const Ld=f.L/30,P=cand.prices.d,vat=1+C[cand.cc].vat;cand.prices.d=P-f.disc*vat;const r=bookSale(cand,'d',Ld);cand.prices.d=P;f.sold+=Ld;if(r<=0)G.co.rep=clamp(G.co.rep-.03,0,100)}}
function fleetCard(){G.fo=G.fo||[];G.fleets=G.fleets||[];
 const of=G.fo.map(o=>`<div class="row between" style="padding:3px 0"><span>📨 <b>${esc(o.n)}</b> <small class="muted">${C[o.cc].n} · ${num(o.L)} L/mese di gasolio · sconto ${eur(o.disc,3)}/L · scade tra ${Math.max(0,Math.round((o.exp-G.t)/1440))} gg</small></span><span><button class="btn xs pri" data-a="fleetok" data-id="${o.id}">Firma</button> <button class="btn xs" data-a="fleetno" data-id="${o.id}">Rifiuta</button></span></div>`).join('');
 const ac=G.fleets.map(f=>`<div class="row between" style="padding:3px 0"><span>🚛 <b>${esc(f.n)}</b> <small class="muted">${C[f.cc].n} · ${num(f.L)} L/mese · −${eur(f.disc,3)}/L · fino a ${dateOf(f.end).toLocaleDateString('it-IT')}</small></span><button class="btn xs warn" data-a="fleetend" data-id="${f.id}">Disdici</button></span></div>`).join('');
 return card('Flotte e carte carburante',`<p class="muted">Le flotte comprano volumi fissi di gasolio nelle tue stazioni a prezzo scontato. Se le stazioni di quel paese restano senza gasolio, la reputazione cala. Contratto di 12 mesi.</p>${ac||'<p class="muted">Nessun contratto attivo.</p>'}${of?'<h4>Richieste</h4>'+of:''}`)}

/* ===== MAGNATE: gare per le aree di servizio autostradali ===== */
const TR23=['A1 tratto nord','A4 Pianura','A22 Brennero','E40 corridoio','A7 costiera','A14 Adriatica','Autoroute del Sol','Tangenziale Est','Autobahn Ovest','Ruta Mediterránea'];
ACT.tbid=el=>{const t=(G.tn||[]).find(o=>o.id===el.dataset.id);if(!t)return;const m=+($('#tb_'+t.id)||{value:1}).value;G.tn=G.tn.filter(o=>o!==t);
 const p=clamp(.12+(m-.9)*1.5+G.co.rep/300,.08,.95);if(Math.random()>p){note('🛣️ Gara «'+t.n+'» persa (offerta '+Math.round(m*100)+'% del canone base)','warn');return renderMain()}
 const cs=C[t.cc].cities,ct=cs[rint(0,cs.length-1)],inv=ROAD.hwy.cost*C[t.cc].pi*.35*t.a;if(G.cash<inv){note('🛣️ Gara vinta ma senza i '+eurM(inv)+' per costruire le aree: concessione persa','warn');return renderMain()}
 G.cash-=inv;for(let i=0;i<t.a;i++){const j=()=>(Math.random()-.5)*.5,st=buyStationFree({name:'Area di servizio '+t.n+' '+(i+1),cc:t.cc,lat:ct.lat+j(),lng:ct.lng+j(),road:'hwy'});const s=st&&st.id!==undefined?st:G.stations[G.stations.length-1];if(s){G.cash+=s.val;s.conc=Math.round(t.fee*m);s.concEnd=G.t+5*365*1440}}
 note('🛣️ Gara «'+t.n+'» vinta: '+t.a+' aree di servizio in '+C[t.cc].n+', canone '+eurM(t.fee*m)+'/anno ciascuna, 5 anni','ok');renderMain()};
ACT.tskip=el=>{G.tn=(G.tn||[]).filter(o=>o.id!==el.dataset.id);renderMain()};
function tenderDaily(){G.tn=(G.tn||[]).filter(o=>o.exp>G.t);if(G.co.rep>=30&&G.tn.length<2&&Math.random()<.012){const ccs=[...new Set(G.stations.map(s=>s.cc))],cc=ccs[rint(0,ccs.length-1)],a=rint(2,4);G.tn.push({id:'t'+(G.nid++),n:TR23[rint(0,TR23.length-1)],cc,a,fee:Math.round(rn23(60,160)*1000*C[cc].pi),exp:G.t+20*1440});note('🛣️ Nuova gara autostradale: '+a+' aree di servizio in '+C[cc].n,'ok')}
 for(const s of G.stations)if(s.conc){const c=s.conc/365;G.cash-=c;G.fin.opex+=c;if(G.t>=s.concEnd){s.conc=Math.round(s.conc*1.1);s.concEnd=G.t+5*365*1440;note('🛣️ Concessione di «'+s.name+'» rinnovata con canone più alto','')}}}
function tenderCard(){G.tn=G.tn||[];const conc=G.stations.filter(s=>s.conc);
 const rows=G.tn.map(t=>`<div style="padding:4px 0"><b>🛣️ ${esc(t.n)}</b> <small class="muted">${C[t.cc].n} · ${t.a} aree · canone base ${eurM(t.fee)}/anno per area · investimento ${eurM(ROAD.hwy.cost*C[t.cc].pi*.35*t.a)} · scade tra ${Math.max(0,Math.round((t.exp-G.t)/1440))} gg</small><div class="row wrap"><select id="tb_${t.id}">${opt([[.9,'Offerta 90% (rischiosa)'],[1,'Offerta 100%'],[1.15,'Offerta 115%'],[1.3,'Offerta 130% (sicura)']],1)}</select><button class="btn sm pri" data-a="tbid" data-id="${t.id}">Partecipa</button> <button class="btn sm" data-a="tskip" data-id="${t.id}">Ignora</button></div></div>`).join('');
 return card('Gare per aree di servizio autostradali',`<p class="muted">Vinci tratte di autostrada: più offri e più è probabile vincere (conta anche la reputazione). Le aree hanno molto traffico ma pagano un canone annuo e il prezzo non può superare la media dei concorrenti di oltre il 3%.</p>${rows||'<p class="muted">Nessuna gara aperta ora.</p>'}${conc.length?`<small class="muted">Aree in concessione: ${conc.length} · canoni ${eurM(conc.reduce((q,s)=>q+s.conc,0))}/anno</small>`:''}`)}
{const o=clampPx;clampPx=function(st,f,P){P=o(st,f,P);if(st.conc){const a=avgComp(st,cmpKey(f));if(a)P=Math.min(P,a*1.03)}return P}}

/* ===== MAGNATE: carta fedeltà di rete ===== */
ACT.netloy=()=>{const l=G.stations.filter(s=>!s.loy),c=l.reduce((q,s)=>q+15000*C[s.cc].pi,0);if(!l.length)return;if(!spend(c))return;for(const s of l){s.loy=1;s.val+=15000*C[s.cc].pi*.2;stRates(s)}note('💳 Carta fedeltà attivata su '+l.length+' stazioni','ok');renderMain()};
const netLoyCard=()=>{const l=G.stations.filter(s=>!s.loy);return card('Carta fedeltà di rete',`<p class="muted">+5% di clienti abituali su ogni stazione dove è attiva. Ora in ${G.stations.length-l.length} su ${G.stations.length}.</p>${l.length?`<button class="btn sm pri" data-a="netloy">Attiva sulle altre ${l.length} (${eurM(l.reduce((q,s)=>q+15000*C[s.cc].pi,0))})</button>`:''}`)};

{const b=PAN.cont;PAN.cont=()=>isMag23()?hedgeCard()+fleetCard()+tenderCard()+netLoyCard()+b():b()}

/* ===== guerre di prezzo dei concorrenti ===== */
{const o=updateComps;updateComps=function(st){o(st);const w=st.war;
 if(w&&w.end>G.t){for(const c of st.comps)for(const g in c.px)c.px[g]=Math.round(c.px[g]*(1-w.d)*1000)/1000}
 else if(w){delete st.war;if(G.stations[G.active]===st||isMag23())note('⚔️ La guerra di prezzo vicino a «'+st.name+'» è finita','')}
 else{const v=Object.values(st.shares||{}),sh=v.length?v.reduce((a,b)=>a+b,0)/v.length:0;if(sh>.55&&Math.random()<.025){st.war={end:G.t+rint(5,12)*1440,d:Math.round(rn23(.015,.035)*1000)/1000};if(G.stations[G.active]===st||(isMag23()&&G.stations.length<=12))note('⚔️ I concorrenti vicino a «'+st.name+'» tagliano i prezzi del '+(st.war.d*100).toFixed(1).replace('.',',')+'% per reagire al tuo successo','warn')}}}}

/* ===== STAZIONE: fotovoltaico ===== */
const solarSave=st=>{const mo=dateOf(G.t).getUTCMonth(),k=3.4+2.6*Math.sin((mo-2.5)/12*Math.PI*2),raw=(st.solar||0)*k*.2;return Math.min(raw,stOpex(st).util*.7)};
{const o=stOpexTot;stOpexTot=function(st){const v=o(st);return st.solar?Math.max(0,v-solarSave(st)):v}}
ACT.solar=()=>{const st=activeSt(),kw=+$('#sol_kw').value,c=kw*1300*C[st.cc].pi;if(!spend(c,st,.5))return;st.solar=(st.solar||0)+kw;stRates(st);toast('Impianto fotovoltaico installato','ok');renderMain()};
function solarCard(){const st=activeSt();return card('Fotovoltaico',`<p class="muted">Pannelli sulla pensilina: tagliano la bolletta elettrica (fino al 70%), soprattutto d'estate. ${st.solar?`Installati <b>${st.solar} kW</b>, risparmio oggi circa ${eur(solarSave(st))} al giorno.`:'Rientro in circa 5-6 anni.'}</p><div class="row wrap"><select id="sol_kw">${opt([[20,'20 kW · '+eurM(20*1300*C[st.cc].pi)],[50,'50 kW · '+eurM(50*1300*C[st.cc].pi)],[100,'100 kW · '+eurM(100*1300*C[st.cc].pi)]],20)}</select><button class="btn sm pri" data-a="solar">Installa</button></div>`)}
{const b=PAN.serv;PAN.serv=()=>b()+solarCard()}

/* ===== eventi locali ===== */
const LEV23=[['🎪 Fiera in zona',1.25,3,['urban','main'],null],['🧳 Esodo di vacanza',1.3,4,['hwy','main'],'summer'],['🚇 Sciopero dei trasporti',1.12,2,['urban'],null],['🚧 Cantiere sulla strada',.75,10,['main','rural','hwy'],null],['🌧️ Maltempo',.85,2,null,null],['⚽ Partita o concerto',1.2,1,['urban'],null]];
function localEvDaily(){const sum=isSummer(G.t);for(const st of G.stations){if(st.lev&&st.lev.end<=G.t){if(G.stations[G.active]===st)note('Finito: '+st.lev.n.replace(/^\S+\s/,'')+' vicino a «'+st.name+'»','');delete st.lev}
  if(!st.lev&&Math.random()<.012){const pool=LEV23.filter(e=>(!e[3]||e[3].includes(st.road))&&(!e[4]||(e[4]==='summer'&&sum)));if(!pool.length)continue;const e=pool[rint(0,pool.length-1)];st.lev={n:e[0],m:e[1],end:G.t+e[2]*1440};
   if(G.stations[G.active]===st||(isMag23()&&G.stations.length<=8))note(e[0]+' vicino a «'+st.name+'»: domanda '+(e[1]>1?'+':'')+Math.round((e[1]-1)*100)+'% per '+e[2]+' gg',e[1]>1?'ok':'warn')}}}
{const o=stRates;stRates=function(st){o(st);if(st.lev&&st.lev.end>G.t){for(const f in st.rates)st.rates[f]*=st.lev.m;st.demand*=st.lev.m}}}
const levCard=()=>{const l=G.stations.filter(s=>s.lev&&s.lev.end>G.t);return card('Eventi locali in corso',l.length?l.map(s=>`<div>${s.lev.n} · <b>${esc(s.name)}</b> <small class="muted">domanda ${s.lev.m>1?'+':''}${Math.round((s.lev.m-1)*100)}% ancora ${Math.max(1,Math.round((s.lev.end-G.t)/1440))} gg${s.war?' · ⚔️ guerra di prezzo':''}</small></div>`).join(''):'<p class="muted">Nessun evento particolare vicino alle tue stazioni.</p>')};

/* ===== strumenti: margini, confronto partite, esportazione ===== */
function marginCard(){const sts=isMag23()?G.stations:[activeSt()],L={},M={};for(const s of sts){const d=s.last;if(!d||!d.L)continue;for(const f in d.L){L[f]=(L[f]||0)+d.L[f];M[f]=(M[f]||0)+((d.mgf||{})[f]||0)}}
 const rows=Object.keys(L).filter(f=>L[f]>0).map(f=>({f,l:L[f],m:M[f]/L[f]})).sort((a,b)=>b.m-a.m);if(!rows.length)return card('Margine per carburante','<p class="muted">Servono almeno una giornata di vendite.</p>');
 const mx=Math.max(.01,...rows.map(r=>Math.abs(r.m)));
 return card('Margine per carburante (ieri)',`<p class="muted">Utile lordo per litro, dopo costo del prodotto e accise${isMag23()?', su tutte le tue stazioni':''}.</p>`+rows.map(r=>`<div style="margin:4px 0"><div class="row between"><span>${esc(finfo(r.f).n||r.f)}</span><b class="${r.m<0?'neg':''}">${eur(r.m,3)}/L</b></div><div class="pbar"><i style="width:${Math.round(Math.abs(r.m)/mx*100)}%;${r.m<0?'background:var(--bad,#c33)':''}"></i></div><small class="muted">${num(r.l)} L venduti</small></div>`).join(''))}
function compareCard(){const m=slMeta(),cur=metaOf(G),rows=[{...cur,cur:1,slot:'in corso'}];for(let i=1;i<=SLOTS;i++)if(m[i])rows.push({...m[i],slot:'slot '+i});
 rows.sort((a,b)=>b.nw-a.nw);const mx=Math.max(1,...rows.map(r=>Math.abs(r.nw)));
 return card('Confronto tra partite',`<table class="tbl" style="width:100%"><tr><th>Partita</th><th>Modalità</th><th class="r">Patrimonio</th><th class="r">Stazioni</th><th class="r">Data di gioco</th></tr>${rows.map(r=>`<tr><td>${r.cur?'▶ ':''}<b>${esc(r.name)}</b> <small class="muted">${r.slot}</small></td><td>${r.mode==='magnate'?'Magnate':'Stazione'}</td><td class="r">${eurM(r.nw)}</td><td class="r">${r.n}</td><td class="r">${dateOf(r.t).toLocaleDateString('it-IT')}</td></tr>`).join('')}</table>`+rows.slice(0,6).map(r=>`<div class="pbar" title="${esc(r.name)}"><i style="width:${Math.round(Math.max(0,r.nw)/mx*100)}%"></i></div>`).join(''))}
ACT.expcsv=()=>{const q=v=>'"'+String(v).replace(/"/g,'""')+'"',r=[['mese','ricavi','costo venduto','costi operativi','interessi','altro','utile','imposte','netto']];for(const h of G.fin.hist)r.push([h.m,h.rev,h.cogs,h.opex,h.int,h.other,h.profit,h.tax,h.net].map(x=>typeof x==='number'?Math.round(x):x));
 r.push([]);r.push(['stazione','paese','strada','litri ieri','ricavi ieri','costo ieri','reputazione']);for(const s of G.stations){const d=s.last||{L:{}};r.push([s.name,s.cc,s.road,Math.round(Object.values(d.L||{}).reduce((a,b)=>a+b,0)),Math.round(d.rev||0),Math.round(d.cogs||0),Math.round(s.rep||0)])}
 const csv=r.map(x=>x.map(q).join(';')).join('\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+csv],{type:'text/csv'}));a.download='benzinaio-dati.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);toast('Dati esportati in CSV','ok')};
{const b=PAN.ana;PAN.ana=()=>levCard()+marginCard()+compareCard()+card('Esporta',`<button class="btn sm" data-a="expcsv">Scarica i dati in CSV</button><p class="muted">Storico mensile e ultima giornata di ogni stazione.</p>`)+b()}

/* ===== ciclo giornaliero ===== */
{const o=dailyClose;dailyClose=function(){o();try{localEvDaily();if(isMag23()){fleetDaily();tenderDaily();hedgeDaily()}}catch(e){console.error(e)}}}
function hedgeDaily(){G.hedges=G.hedges||[];for(let i=G.hedges.length-1;i>=0;i--){const h=G.hedges[i];if(G.t>=h.end){const v=hedgeMtM(h);G.cash+=v;G.fin.other+=v;G.hedges.splice(i,1);note('🛡️ Copertura scaduta: '+eurM(v),v>=0?'ok':'warn')}}}

/* ===== le offerte di affiliazione arrivano solo da vicino: stesso paese e raggio che cresce con la rete ===== */
function presenceOk(p){const pts=G.sites.concat(G.stations);if(!pts.length)return false;const n=G.stations.length,R=clamp(100+n*10,100,600);
 if(!pts.some(s=>dist(s,p)<R))return false;
 if(n>=40)return true;
 const cc=(bestCell(p)||[])[0]||p.cc||nearestCountry(p),mine=new Set(pts.map(s=>s.cc||nearestCountry(s)));return mine.has(cc)}
