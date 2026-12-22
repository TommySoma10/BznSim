/* ===== ext7: manutenzione raffinerie, difficoltà concorrenti, scheda Analisi ===== */

/* ---------- raffinerie: usura, guasti, fermata programmata ---------- */
function refPre(s){
 s.wear=s.wear||0;
 if(s.down>0){s.down--;if(s.down<=0){s.down=0;if(s.turn){s.turn=0;s.wear=3;note('🏭 '+s.name+': fermata programmata conclusa, impianto come nuovo','ok')}else{s.wear=Math.max(s.wear-25,40);note('🏭 '+s.name+': riparazione completata, si riparte','ok')}}return true}
 s.wear=Math.min(100,s.wear+.08+.1*s.util);
 if(s.wear>70&&Math.random()<(s.wear-70)*.0025){s.down=rint(5,12);const c=s.val*.01;G.cash-=c;G.fin.other-=c;note('🚨 Guasto alla raffineria '+s.name+': ferma per '+s.down+' giorni · riparazione '+eurM(c),'warn');return true}
 return false}
function refEff(s){const w=s.wear||0;return w>55?Math.max(.7,1-(w-55)/150):1}
function refMaint(s){
 const w=Math.round(s.wear||0),cost=s.val*.025,st=s.down>0?(s.turn?'🔧 In fermata programmata: '+s.down+' giorni':'🚨 Ferma per guasto: '+s.down+' giorni'):'In funzione';
 return`<h4>Manutenzione</h4><div class="pbar"><i style="width:${w}%"></i></div><p class="muted">Usura ${w}% · ${st}${w>55&&!s.down?' · resa ridotta del '+Math.round((1-refEff(s))*100)+'%':''}. Oltre il 70% di usura aumenta il rischio di guasto.</p>
 <button class="btn sm" data-a="refturn" data-id="${s.id}" ${s.down>0||G.cash<cost?'disabled':''}>Fermata programmata (10 giorni) · ${eurM(cost)}</button>`}
ACT.refturn=el=>{const s=G.sites.find(x=>x.id===el.dataset.id);if(!s)return;const c=s.val*.025;
 ask('Fermare '+s.name+' per 10 giorni per la manutenzione generale ('+eurM(c)+')? Torna come nuova.',()=>{G.cash-=c;G.fin.opex+=c;s.down=10;s.turn=1;renderMain()},{yes:'Ferma e ripara'})};

/* ---------- difficoltà dei concorrenti ---------- */
CHG.rxlvl=el=>{G.rxLvl=+el.value};
{const b=PAN.day;PAN.day=()=>b()+card('Concorrenti',`<div class="row wrap"><label>Reazione ai tuoi prezzi</label><select data-ch="rxlvl">${opt([['0','Tranquilli'],['1','Normali'],['2','Aggressivi']],String(G.rxLvl==null?1:G.rxLvl))}</select><span class="muted">Quanto spesso rispondono quando li batti sul prezzo e quante promozioni lanciano.</span></div>`)}

/* ---------- scheda Analisi ---------- */
function anAgg(a){const o={L:0,rev:0,mg:0,sh:0,kwh:0,fl:{},mgf:{},cc:{},st:{}};
 for(const d of a){for(const f in d.L){o.L+=d.L[f];o.fl[f]=(o.fl[f]||0)+d.L[f]}for(const f in d.mgf||{})o.mgf[f]=(o.mgf[f]||0)+d.mgf[f];
  o.rev+=d.rev;o.mg+=d.rev-d.cogs;o.sh+=d.shopM||0;o.kwh+=d.kwh||0;
  for(const c in d.byCc){const x=o.cc[c]=o.cc[c]||{L:0,mg:0};x.L+=d.byCc[c].L;x.mg+=d.byCc[c].mg}
  for(const i in d.bySt){const x=o.st[i]=o.st[i]||{n:d.bySt[i].n,mg:0};x.mg+=d.bySt[i].mg}}
 return o}
const dl=(a,b)=>b>0?` <small class="${a>=b?'pos':'neg'}">${a>=b?'▲':'▼'} ${Math.abs(Math.round((a/b-1)*100))}%</small>`:'';
function bar(v,mx,col){return`<div class="pbar"><i style="width:${Math.round(clamp(v/Math.max(mx,1e-9),0,1)*100)}%;${col?'background:'+col:''}"></i></div>`}
PAN.ana=()=>{
 const R=G.rep||[];if(R.length<3)return card('Analisi','<p class="muted">Servono almeno 3 giorni di gioco completati per mostrare l\'analisi.</p>');
 const c=anAgg(R.slice(-30)),p=anAgg(R.slice(-60,-30)),n=Math.min(30,R.length),hasP=R.length>=40;
 let h=card('Ultimi '+n+' giorni'+(hasP?' rispetto ai 30 precedenti':''),`<div class="kpis"><div class="kpi"><small>Litri</small><b>${num(c.L)}${hasP?dl(c.L,p.L):''}</b></div><div class="kpi"><small>Margine carburante</small><b>${eurM(c.mg)}${hasP?dl(c.mg,p.mg):''}</b></div><div class="kpi"><small>Margine €/L</small><b>${c.L?(c.mg/c.L).toFixed(3).replace('.',','):'–'}${hasP&&p.L?dl(c.mg/c.L,p.mg/p.L):''}</b></div><div class="kpi"><small>Negozio e servizi</small><b>${eurM(c.sh)}${hasP?dl(c.sh,p.sh):''}</b></div></div>`);
 const fk=Object.keys(c.fl).filter(f=>c.fl[f]>0).sort((a,b)=>c.fl[b]-c.fl[a]);
 if(fk.length&&Object.keys(c.mgf).length){const mx=Math.max(...fk.map(f=>(c.mgf[f]||0)/c.fl[f]));
  h+=card('Margine per carburante (€/L, ultimi '+n+' giorni)',fk.map(f=>{const m=(c.mgf[f]||0)/c.fl[f];return`<div class="obj sl-it"><div class="row wrap"><b>${esc(finfo(f).n)}</b><span>${m.toFixed(3).replace('.',',')} €/L · ${num(c.fl[f])} L</span></div>${bar(m,mx,finfo(f).col)}</div>`}).join(''))}
 const st=activeSt();
 if(st){const rows=st.fuels.map(f=>{const k=cmpKey(f),a=avgComp(st,k),P=st.prices[f],t=st.tanks[f],ex=excise(finfo(f).fam,st.cc),mg=P/(1+C[st.cc].vat)-t.cost-ex;return`<tr class="sl-it"><td>${esc(finfo(f).n)}</td><td class="r">${pr(P)}</td><td class="r">${a?pr(a):'–'}</td><td class="r ${a&&P>a?'neg':'pos'}">${a?(P/a>=1?'+':'')+((P/a-1)*100).toFixed(1).replace('.',',')+'%':'–'}</td><td class="r">${mg.toFixed(3).replace('.',',')}</td><td class="r">${Math.round((st.shares[f]||0)*100)}%</td></tr>`}).join('');
  h+=card('Confronto con i concorrenti vicini — '+esc(st.name),`<div class="scroll"><table class="tbl"><thead><tr><th>Carburante</th><th class="r">Tuo prezzo</th><th class="r">Media vicina</th><th class="r">Differenza</th><th class="r">Margine €/L</th><th class="r">Quota</th></tr></thead><tbody>${rows}</tbody></table></div>`)}
 const cc=Object.keys(c.cc).filter(k=>c.cc[k].L>0).sort((a,b)=>c.cc[b].mg-c.cc[a].mg);
 if(cc.length>1)h+=card('Per paese',`<div class="scroll"><table class="tbl"><thead><tr><th>Paese</th><th class="r">Litri</th><th class="r">Margine</th><th class="r">€/L</th></tr></thead><tbody>${cc.map(k=>`<tr class="sl-it"><td>${esc(C[k].n)}</td><td class="r">${num(c.cc[k].L)}</td><td class="r">${eurM(c.cc[k].mg)}</td><td class="r">${(c.cc[k].mg/c.cc[k].L).toFixed(3).replace('.',',')}</td></tr>`).join('')}</tbody></table></div>`);
 if(hasP&&G.stations.length>1){const d=Object.keys(c.st).map(i=>({n:c.st[i].n,d:c.st[i].mg-((p.st[i]||{}).mg||0)})).filter(x=>p.st[Object.keys(c.st).find(i=>c.st[i].n===x.n)]).sort((a,b)=>b.d-a.d),up=d.slice(0,3),dn=d.slice(-3).reverse();
  if(d.length>=4)h+=card('Cosa è cambiato tra le stazioni (margine)',`<p><b>Migliorano</b></p><ul>${up.map(x=>`<li class="sl-it">${esc(x.n)} <span class="pos">+${eurM(x.d)}</span></li>`).join('')}</ul><p><b>Peggiorano</b></p><ul>${dn.map(x=>`<li class="sl-it">${esc(x.n)} <span class="${x.d<0?'neg':'pos'}">${x.d<0?'−':'+'}${eurM(Math.abs(x.d))}</span></li>`).join('')}</ul>`)}
 return h};
