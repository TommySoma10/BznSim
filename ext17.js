/* ===== v3.0: controfferte, rete affiliati viva, eventi, meteo e stagioni sulla stazione ===== */
/* ---- offerte con controfferta ---- */
function offerRow(o){const mk=(o.mk*100).toFixed(1),n=o.tries||0;
 return`<div class="srow"><div><b>${esc(o.who)}</b><br><small class="muted">${esc(C[o.cc].n)} · oggi: ${esc(o.cur||'indipendente')} · ${num(o.Lw)} L/sett. · ricarico +${num(o.mk*100,1)} c/L · ${o.weeks} sett. · scade tra ${Math.max(1,Math.round((o.exp-G.t)/1440))} g${n?' · controfferte fatte: '+n:''}</small>
 <div class="row wrap" style="margin-top:.3rem"><label>Tua proposta</label><input type="number" step="0.1" min="0" style="width:4.6rem" id="cm-${o.id}" data-nokeep value="${mk}"> c/L <input type="number" step="4" min="12" style="width:4.6rem" id="cw-${o.id}" data-nokeep value="${o.weeks}"> sett. <button class="btn xs" data-a="bocnt" data-id="${o.id}">Contro-offerta</button></div></div>
 <div class="row"><button class="btn pri xs" data-a="boacc" data-id="${o.id}">Accetta</button><button class="btn xs" data-a="bodec" data-id="${o.id}">Rifiuta</button>${o.lat!=null?`<button class="btn xs" data-a="oflook" data-id="${o.id}">📍</button>`:''}</div></div>`}
function bocntP(o,mkC,wC){if(mkC<=o.mk*100+1e-9&&wC<=o.weeks)return 1;return clamp(.78+G.co.rep/300-Math.max(0,mkC-o.mk*100)*.34-Math.max(0,wC-o.weeks)/260-.12*(o.tries||0),.03,.97)}
ACT.bocnt=el=>{const o=(G.bo||[]).find(x=>x.id===el.dataset.id);if(!o)return toast('Offerta scaduta','warn');
 const mkC=clamp(+($('#cm-'+o.id)||{}).value||o.mk*100,0,6),wC=clamp(Math.round(+($('#cw-'+o.id)||{}).value||o.weeks),12,260),p=bocntP(o,mkC,wC);
 if(Math.random()<p){o.mk=Math.round(mkC*10)/1000;o.weeks=wC;toast('Controfferta accettata ('+Math.round(p*100)+'% di probabilità)','ok');ACT.boacc({dataset:{id:o.id}})}
 else{o.tries=(o.tries||0)+1;if(o.tries>=2||Math.random()<.4){G.bo=G.bo.filter(x=>x.id!==o.id);toast('«'+o.who.split(' · ')[0]+'» ha ritirato l\'offerta (probabilità era '+Math.round(p*100)+'%)','warn')}else toast('Controfferta rifiutata (probabilità '+Math.round(p*100)+'%): l\'offerta resta ma sono meno fiduciosi','warn');
  if(TAB==='mappa'){renderMapSide();refreshMapLayer(false)}else renderMain()}};
function offersCard(){const offs=(G.bo||[]).filter(o=>o.kind==='fr');return card('Offerte di affiliazione ('+offs.length+')',`<p class="muted">Una proposta con ricarico più alto o durata più lunga ha meno probabilità di essere accettata; migliora con la reputazione del marchio.</p><div class="slist">${offs.map(offerRow).join('')||'<p class="muted">Nessuna offerta al momento.</p>'}</div>`)}

/* ---- rete di affiliati: qualità, violazioni, rapporti mensili ---- */
const affGroups=()=>{const g={};for(const c of G.contracts)if(c.fr){const k=c.who;(g[k]=g[k]||{who:k,cs:[],name:(c.name||k).replace(' (affiliata)','')}).cs.push(c)}return Object.values(g)};
function affRec(g){G.aff=G.aff||{};let r=G.aff[g.who];if(!r){r=G.aff[g.who]={q:rint(38,95),viol:0,L:0,rev:0,ls:g.cs.reduce((a,c)=>a+c.sold,0),ins:null,fix:0,since:G.t}}return r}
function dailyAff(){if(G.mode!=='magnate')return;const grp=affGroups(),dom=dateOf(G.t).getUTCDate();G.affRep=G.affRep||[];
 const fl=(G.co.floor||{}).b95||0,tight=fl?Math.max(0,fl/Math.max(.5,mktAvg(G.co.cc,'b95'))-1):0;
 for(const g of grp){const r=affRec(g),sold=g.cs.reduce((a,c)=>a+c.sold,0),d=Math.max(0,sold-r.ls);r.ls=sold;r.L+=d;r.rev+=g.cs.reduce((a,c)=>a+c.mk*(d/g.cs.length),0);
  r.q=clamp(r.q+gauss()*.5+(r.fix>0?.9:0),5,100);if(r.fix>0)r.fix--;
  if(Math.random()<.004*(1+tight*8)*(r.q<50?2:1)){r.viol++;G.co.rep=clamp(G.co.rep-.08,0,100);note('⚠️ «'+g.name.split(' · ')[0]+'» ha venduto fuori dalla tua fascia di prezzo ('+r.viol+'ª violazione)','warn')}
  if(r.q<45){G.co.rep=clamp(G.co.rep-.005,0,100);if(Math.random()<.01)note('😠 Clienti scontenti alla stazione affiliata «'+g.name.split(' · ')[0]+'»: qualità scadente','warn')}
  if(r.viol>=4&&Math.random()<.02){dropAff(g,0,'ha lasciato il marchio dopo troppi richiami');continue}}
 for(const k in G.aff)if(!grp.some(g=>g.who===k))delete G.aff[k];
 if(dom===1&&grp.length&&G.affLast!==dayOf(G.t)){G.affLast=dayOf(G.t);let L=0,rev=0,best=null,worst=null;for(const g of grp){const r=affRec(g);L+=r.L;rev+=r.rev;if(!best||r.rev>best.r.rev)best={g,r};if(!worst||r.rev<worst.r.rev)worst={g,r}}
  const rep={t:G.t,n:grp.length,L:Math.round(L),rev:Math.round(rev),best:best.g.name.split(' · ')[0],worst:worst.g.name.split(' · ')[0],viol:grp.reduce((a,g)=>a+affRec(g).viol,0)};G.affRep.unshift(rep);G.affRep.length=Math.min(G.affRep.length,12);
  note('📋 Rapporto mensile affiliati: '+rep.n+' stazioni · '+num(rep.L)+' L · margine '+eurM(rep.rev)+' · migliore «'+rep.best+'»','ok');for(const g of grp){const r=affRec(g);r.L=0;r.rev=0}}}
function dropAff(g,pen,why){G.contracts=G.contracts.filter(c=>c.who!==g.who);if(G.aff)delete G.aff[g.who];if(pen>0){G.cash+=pen;G.fin.other+=pen}note('🤝 «'+g.name.split(' · ')[0]+'» '+why+(pen>0?' · penale incassata '+eurM(pen):''),pen>0?'ok':'warn');if(TAB==='mappa'&&MAPS.g)refreshMapLayer(false)}
const affFind=who=>affGroups().find(g=>g.who===who);
ACT.affins=el=>{const g=affFind(el.dataset.who);if(!g)return;const c=800*C[g.cs[0].cc].pi;if(!spend(c,null,0))return;const r=affRec(g);r.ins={q:Math.round(r.q),t:G.t};toast('Ispezione: qualità '+Math.round(r.q)+'/100','ok');renderMain()};
ACT.affric=el=>{const g=affFind(el.dataset.who);if(!g)return;const r=affRec(g);if(!r.ins)return;
 if(Math.random()<.8){r.fix=12;toast('Richiamo accolto: la stazione si adegua nelle prossime settimane','ok')}else{dropAff(g,0,'ha rifiutato le tue richieste e lascia il marchio')}renderMain()};
ACT.affrec=el=>{const g=affFind(el.dataset.who);if(!g)return;const r=affRec(g),rem=g.cs.reduce((a,c)=>a+c.Lw*c.mk*Math.max(0,(c.end-G.t)/10080),0)*.15;
 if(r.viol>=2)ask('Recedere dal contratto con «'+esc(g.name.split(' · ')[0])+'» per violazioni ripetute? Incassi una penale di '+eurM(rem)+'.',()=>{dropAff(g,rem,'è stata rimossa dal marchio per violazioni');renderMain()},{yes:'Recedi'});
 else ask('Recedere senza giusta causa? Paghi una penale di '+eurM(rem+fzBack(g))+(fzBack(g)?', compreso il canone da restituire':'')+'.',()=>{if(spend(rem+fzBack(g),null,0)){dropAff(g,0,'ha lasciato la rete (recesso)');renderMain()}},{yes:'Recedi e paga'})};
function affCard(){const grp=affGroups();if(!grp.length)return card('Rete affiliati','<p class="muted">Nessuna stazione affiliata: accetta un\'offerta per iniziare. Qui vedrai volumi, qualità, violazioni e rapporti mensili.</p>');
 const rows=grp.map(g=>({g,r:affRec(g)})).sort((a,b)=>b.r.rev-a.r.rev);
 const body=rows.map(({g,r},i)=>{const qs=r.ins?`${r.ins.q}/100${r.q<45?' 🔴':r.q>=70?' 🟢':' 🟡'}`:'?';
  return`<tr><td>${i===0&&rows.length>2?'🥇 ':i===rows.length-1&&rows.length>2?'🔻 ':''}<b>${esc(g.name.split(' · ')[0])}</b><br><small class="muted">${esc(C[g.cs[0].cc].n)} · ${Math.max(0,Math.round((g.cs[0].end-G.t)/10080))} sett.</small></td><td class="r">${num(r.L)} L<br><small class="muted">${eurM(r.rev)}</small></td><td class="r">${qs}</td><td class="r ${r.viol?'neg':''}">${r.viol}</td>
  <td><button class="btn xs" data-a="affins" data-who="${esc(g.who)}">Ispeziona</button>${r.ins&&r.ins.q<65?` <button class="btn xs" data-a="affric" data-who="${esc(g.who)}">Richiama</button>`:''} <button class="btn xs warn" data-a="affrec" data-who="${esc(g.who)}">Recedi</button></td></tr>`}).join('');
 const rp=(G.affRep||[]).slice(0,4).map(x=>`<li>${fmtDate(x.t)} · ${x.n} stazioni · ${num(x.L)} L · ${eurM(x.rev)} · migliore «${esc(x.best)}», ultima «${esc(x.worst)}»${x.viol?' · '+x.viol+' violazioni':''}</li>`).join('');
 return card('Rete affiliati ('+grp.length+')',`<p class="muted">Volumi e margine del mese in corso. La qualità si scopre con un'ispezione (800 € · costo della vita). Sotto 45 la reputazione del marchio cala; con 2 violazioni puoi recedere incassando una penale.</p>
 <div class="scroll"><table class="tbl"><thead><tr><th>Stazione</th><th class="r">Mese</th><th class="r">Qualità</th><th class="r">Viol.</th><th></th></tr></thead><tbody>${body}</tbody></table></div>${rp?'<h4>Rapporti mensili</h4><ul>'+rp+'</ul>':''}`)}
{const b=PAN.brand;PAN.brand=()=>offersCard()+affCard()+b()}

/* ---- nuovi eventi ---- */
const evAny=()=>G.stations[rint(0,G.stations.length-1)];
EVENTS.push(
 {n:'Crisi petrolifera',t:'Prezzi del greggio alle stelle per settimane: i consumi rallentano.',e:[{k:'brent',v:.22,tot:25},{k:'cd',v:.05,tot:25},{k:'dem',cc:'?',v:-.06,tot:25}]},
 {n:'Picchetti ai depositi',t:'Gli autotrasportatori bloccano i depositi: il gasolio scarseggia.',e:[{k:'bas',cc:'?',fam:'dsl',v:.06,tot:6},{k:'dem',cc:'?',v:-.05,tot:6}]},
 {n:'Il petrolio crolla dopo la tregua',t:'Calma sui mercati: il greggio scende e con lui i listini.',e:[{k:'brent',v:-.15,tot:12}]},
 {n:'Cantieri sulla tangenziale',t:'Per settimane il traffico devia: meno passaggi.',e:[{k:'dem',cc:'?',v:-.1,tot:12}]},
 {n:'Città deserta ad agosto',t:'Chiudono uffici e fabbriche: cala il traffico urbano.',only:'summer',e:[{k:'dem',cc:'?',v:-.06,tot:15}]},
 {n:'Controesodo di fine estate',t:'Tutti rientrano dalle vacanze: code e pieni a raffica.',only:'summer',e:[{k:'dem',cc:'?',v:.08,tot:4}]},
 {n:'Ispezione straordinaria sui prezzi',t:'La finanza controlla i cartelli prezzi in una stazione.',e:[],fn:()=>{const st=evAny();if(st&&typeof regFine==='function')regFine(st,1200*C[st.cc].pi,'ispezione straordinaria sui cartelli prezzi')}},
 {n:'Furto di carburante',t:'Una banda svuota un serbatoio con una pompa abusiva.',e:[],fn:()=>{const st=evAny();if(!st)return;const f=st.fuels.find(x=>st.tanks[x]&&finfo(x).u!=='kWh');if(!f)return;const tk=st.tanks[f],L=Math.min(tk.vol*.3,4000);tk.vol-=L;G.cash-=0;note('🚨 Furto a '+st.name+': spariti '+num(L)+' L di '+finfo(f).n,'warn')}},
 {n:'Carte clonate alla pompa',t:'Uno skimmer scoperto in una stazione: clienti furiosi.',e:[],fn:()=>{const st=evAny();if(!st)return;st.rep=clamp(st.rep-6,0,100);const c=2500*C[st.cc].pi;G.cash-=c;G.fin.opex+=c;note('💳 Skimmer trovato a '+st.name+': bonifica '+eurM(c),'warn')}},
 {n:'Recensione virale',t:'Un video sul tuo servizio fa il giro dei social: arrivano nuovi clienti.',e:[],fn:()=>{const st=evAny();if(!st)return;st.rep=clamp(st.rep+5,0,100);if(G.mode==='magnate')G.co.rep=clamp(G.co.rep+.6,0,100)}}
);

/* ---- meteo e stagioni sulla stazione ---- */
function dailySeason(){if(!G||!G.stations)return;G.snowL=G.snowL||{};for(const st of G.stations){const k=G.wx&&G.wx[st.cc],v=G.snowL[st.cc]||0;G.snowL[st.cc]=clamp(v+(k==='snow'?.3:k==='heat'?-.4:-.07),0,1)}}
const mo=()=>dateOf(G.t).getUTCMonth(),dy=()=>dateOf(G.t).getUTCDate();
function xmas(){const m=mo(),d=dy();return(m===11&&d>=8)||(m===0&&d<=6)}
function gfxSeasonBack(ctx,st,night,shopW){const k=G.wx&&G.wx[st.cc],m=mo(),W=AW,lvl=(G.snowL&&G.snowL[st.cc])||0,north=st.lat>=0;
 // siepi stagionali
 const hc=m>=8&&m<=10?['#a8651f','#c27a2a']:(m===11||m<=1)?['#3a5a48','#4a6a58']:m<=4?['#3d9a58','#52b36e']:['#2f7d46','#3d9a58'];
 for(let x=60;x<W-40;x+=240){ctx.fillStyle=hc[0];rr(ctx,x,426,64,10,5);ctx.fill();ctx.fillStyle=hc[1];rr(ctx,x+4,423,56,6,3);ctx.fill();
  if(m>=3&&m<=4){ctx.fillStyle='#ff9ac2';for(let i=0;i<7;i++){ctx.beginPath();ctx.arc(x+8+i*8,425+(i%2)*3,1.6,0,6.3);ctx.fill()}}
  if(lvl>0){ctx.fillStyle='rgba(255,255,255,'+(.85*lvl)+')';rr(ctx,x+2,421,60,5,3);ctx.fill()}}
 // pioggia: asfalto bagnato e pozzanghere
 if(k==='rain'){ctx.fillStyle='rgba(18,28,44,.2)';ctx.fillRect(0,128,W,312);
  const P=[[130,360,34],[330,400,28],[520,330,40],[700,395,30],[820,345,36],[250,320,24],[600,415,26]];for(const p of P){ctx.fillStyle='rgba(90,125,170,.28)';ctx.beginPath();ctx.ellipse(p[0],p[1],p[2],p[2]*.28,0,0,6.3);ctx.fill();ctx.fillStyle='rgba(220,235,255,.18)';ctx.beginPath();ctx.ellipse(p[0]-p[2]*.2,p[1]-1,p[2]*.45,p[2]*.07,0,0,6.3);ctx.fill();
   const t=performance.now()/500+p[0];ctx.strokeStyle='rgba(200,225,255,'+(.25+.2*Math.sin(t))+')';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(p[0]+Math.sin(t)*6,p[1],4+((t%3)),1.5+((t%3))*.3,0,0,6.3);ctx.stroke()}}
 // neve al suolo e sul tetto
 if(lvl>0){ctx.fillStyle='rgba(238,244,252,'+(.22*lvl)+')';ctx.fillRect(0,128,W,312);ctx.fillStyle='rgba(255,255,255,'+(.9*lvl)+')';ctx.fillRect(0,116,W,10);ctx.fillRect(0,432,W,6);
  rr(ctx,36,12,shopW,Math.max(2,8*lvl),4);ctx.fill();for(let i=0;i<14;i++){const sx=(i*137)%W,sy=140+(i*71)%280;ctx.fillStyle='rgba(255,255,255,'+(.5*lvl)+')';ctx.beginPath();ctx.ellipse(sx,sy,14,4,0,0,6.3);ctx.fill()}}
 // luci di Natale
 if(xmas()){const t=performance.now()/450,cols=['#ff4b4b','#ffd24a','#4bd0ff','#6dff7a'];for(let i=0,n=Math.floor(shopW/16);i<n;i++){const on=((i+Math.floor(t))%4);ctx.fillStyle=cols[on];ctx.globalAlpha=.55+.45*((i+Math.floor(t))%2);ctx.beginPath();ctx.arc(40+i*16,45+Math.sin(i*1.3)*3,2.4,0,6.3);ctx.fill()}ctx.globalAlpha=1;
  const tx=36+shopW+26,ty=104;ctx.fillStyle='#6b4a2a';ctx.fillRect(tx-3,ty-6,6,8);for(let l=0;l<3;l++){ctx.fillStyle=l%2?'#1f7a3a':'#2a9448';ctx.beginPath();ctx.moveTo(tx,ty-52+l*14);ctx.lineTo(tx-18+l*-3,ty-14+l*0);ctx.lineTo(tx+18+l*3,ty-14+l*0);ctx.closePath();ctx.fill()}
  for(let i=0;i<9;i++){ctx.fillStyle=cols[(i+Math.floor(t))%4];ctx.beginPath();ctx.arc(tx+Math.sin(i*2.1)*12,ty-44+i*4.2,2,0,6.3);ctx.fill()}ctx.fillStyle='#ffe066';ctx.beginPath();ctx.arc(tx,ty-56,4,0,6.3);ctx.fill()}}
function gfxSeasonTop(ctx,st,b,night){const k=G.wx&&G.wx[st.cc],m=mo(),W=AW,lvl=(G.snowL&&G.snowL[st.cc])||0,t=performance.now();ctx.save();
 // neve sulla pensilina e sulle pompe
 if(lvl>0){const cx0=dispX(0)-84,cx1=dispX(st.pumps-1)+84;ctx.fillStyle='rgba(255,255,255,'+(.95*lvl)+')';rr(ctx,cx0,PUMPY-74,cx1-cx0,Math.max(3,9*lvl),5);ctx.fill();for(let i=0;i<st.pumps;i++){const x=dispX(i);rr(ctx,x-15,PUMPY-48,30,Math.max(2,5*lvl),3);ctx.fill()}}
 // caldo: aria che ondeggia sull'asfalto
 if(k==='heat'){ctx.strokeStyle='rgba(255,240,200,.09)';ctx.lineWidth=2;for(let r=0;r<5;r++){ctx.beginPath();for(let x=0;x<=W;x+=12){const y=170+r*58+Math.sin(x/38+t/420+r)*3;x?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()}
  const g=ctx.createRadialGradient(W-40,130,10,W-40,130,260);g.addColorStop(0,'rgba(255,230,150,.22)');g.addColorStop(1,'rgba(255,230,150,0)');ctx.fillStyle=g;ctx.fillRect(0,120,W,420)}
 // nebbia: bordi sfumati
 if(k==='fog'){const g=ctx.createRadialGradient(W/2,AH/2+40,160,W/2,AH/2+40,W*.62);g.addColorStop(0,'rgba(205,215,225,.12)');g.addColorStop(1,'rgba(205,215,225,.55)');ctx.fillStyle=g;ctx.fillRect(0,120,W,AH)}
 // foglie d'autunno
 if(m>=9&&m<=10&&(!k||k==='sun'||k==='rain')){for(let i=0;i<14;i++){const x=(i*173+t*.035)%W,y=130+((i*89+t*.05+Math.sin(t/700+i)*10)%300);ctx.fillStyle=['#c2681c','#b34a1a','#d9a02e'][i%3];ctx.save();ctx.translate(x,y);ctx.rotate(t/500+i);ctx.beginPath();ctx.ellipse(0,0,4,2,0,0,6.3);ctx.fill();ctx.restore()}}
 // luci di Natale sulla pensilina
 if(xmas()){const cx0=dispX(0)-84,cx1=dispX(st.pumps-1)+84,cols=['#ff4b4b','#ffd24a','#4bd0ff','#6dff7a'],tt=Math.floor(t/450);for(let x=cx0+6,i=0;x<cx1;x+=14,i++){ctx.fillStyle=cols[(i+tt)%4];ctx.beginPath();ctx.arc(x,PUMPY-62+Math.sin(i)*1.5,2.3,0,6.3);ctx.fill()}}
 ctx.restore()}
