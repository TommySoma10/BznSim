/* ===== ext10: programma fedeltà personalizzabile (carte, livelli, punti, premi, pacchetti) ===== */
const LP_ICONS=['💳','⭐','🏆','🦁','🔥','💎','🚀','🍀'],LP_K=1500;
const piAny=()=>{const s=G.stations[0];return s?C[s.cc].pi:1};
function lpDefault(name){return{name:name||'Club',col:'#ffb21a',ic:'💳',welcome:50,ppe:1,pps:2,since:G.t,
 tiers:[{n:'Base',min:0,disc:0,mult:1},{n:'Argento',min:1500,disc:.01,mult:1.3},{n:'Oro',min:4000,disc:.02,mult:1.6}],
 rewards:[{n:'Caffè',pts:150,val:1.2},{n:'Lavaggio',pts:500,val:6},{n:'Buono carburante 5 €',pts:600,val:5}],
 packs:[{n:'10 lavaggi',kind:'wash',qty:10,price:48}]}}
function lpBrandTpl(st){const b=brandObj(st);return{name:'Club '+b.n,col:b.c,ic:'💳',welcome:0,ppe:1,pps:1,brand:1,
 tiers:[{n:'Base',min:0,disc:0,mult:1},{n:'Plus',min:2500,disc:.005,mult:1.2}],rewards:[{n:'Caffè',pts:200,val:1.2},{n:'Lavaggio',pts:600,val:6}],packs:[]}}
function lpProg(st){const m=G.lpm;if(m==='own'&&G.lp)return st&&(G.lp.no||[]).includes(st.id)?null:G.lp;if(m==='brand'&&st&&st.brand!=='white'&&st.brand!=='own')return lpBrandTpl(st);return null}
const lpUnit=(st,k)=>{const f=.85+.3*C[st.cc].pi;return k==='wash'?6*f:k==='coffee'?1.4*f:1.7/(1+C[st.cc].vat)}
function lpStats(st,P){
 P=P||lpProg(st);if(!P)return null;
 const T=P.tiers.slice().sort((a,b)=>a.min-b.min),c=T.map(t=>Math.exp(-t.min/2500)),fr=T.map((t,i)=>c[i]-(c[i+1]||0));
 const sf=fr.reduce((a,b)=>a+b,0)||1;let dm=0,mm=0;T.forEach((t,i)=>{dm+=t.disc*fr[i]/sf;mm+=t.mult*fr[i]/sf});
 const vb=P.rewards.length?P.rewards.reduce((a,r)=>a+(r.pts>0?r.val/r.pts:0),0)/P.rewards.length:0;
 const rf=P.ppe*mm*vb+dm/1.7,rs=P.pps*mm*vb,rho=.75*rf+.25*rs,attr=1-Math.exp(-rho/.015);
 const M=st.lm||0,s=M/(M+LP_K);
 return{T,fr:fr.map(x=>x/sf),dm,mm,vb,rho,attr,M,s,boost:.22*attr*s,shopF:1+.12*attr*s,join:.03*(.4+attr)*(1+(P.welcome||0)/400)}}
const lpBoost=st=>{const S=lpStats(st);return S?S.boost*(typeof promoPts==='function'?promoPts(st):1):0};
const lpShopF=st=>{const S=lpStats(st);return S?S.shopF:1};
function dailyLoy(){
 if(!G.lpm||G.lpm==='off')return;G.lpt=G.lpt||{cost:0,pk:0,pkRev:0,pts:0};
 for(const st of G.stations){const P=lpProg(st);if(!P)continue;const S=lpStats(st,P),d=st.last||ZS(),pi=C[st.cc].pi,vat=C[st.cc].vat;
  const L=Object.values(d.L||{}).reduce((a,b)=>a+b,0),served=d.served||0,M=st.lm||0,nw=served*S.join;
  st.lm=Math.max(0,M*(1-.004)+nw);
  const earned=((d.rev||0)*P.ppe+(d.shop||0)*P.pps)*S.s*S.mm+nw*(P.welcome||0);
  st.lpb=(st.lpb||0)*.999+earned;
  const ptCost=earned*S.vb*.65*.6,disc=L*S.s*S.dm,adm=6*pi+(P.brand?L*.001:0);
  let pk=0,pkRev=0,pkC=0;
  for(const p of P.packs||[]){const list=p.qty*lpUnit(st,p.kind),dsc=1-(p.price/(1+vat))/Math.max(.01,list),at=clamp(1+dsc*5,.1,2.2),n=st.lm*.0006*at;
   const rev=n*p.price/(1+vat),cg=n*p.qty*lpUnit(st,p.kind)*(p.kind==='wash'?.4:p.kind==='coffee'?.35:.92);pk+=n;pkRev+=rev;pkC+=cg}
  const cost=ptCost+disc+adm;G.cash-=cost;G.fin.opex+=cost;
  if(pkRev){G.cash+=pkRev-pkC;G.fin.rev+=pkRev;G.fin.cogs+=pkC}
  st.lpd={cost,pts:earned,new:nw,pk,pkRev,disc};
  G.lpt.cost+=cost;G.lpt.pk+=pk;G.lpt.pkRev+=pkRev;G.lpt.pts+=earned}}
/* ---------- pannello ---------- */
const lpCard=(P,tier)=>`<div class="lpcard" style="background:linear-gradient(135deg,${P.col},#10161c 140%)"><span class="lpic">${P.ic}</span><b>${esc(P.name)}</b><small>${esc(tier||P.tiers[0].n)}</small></div>`;
const numIn=(v,ch,o)=>`<input type="number" step="${o.s||1}" min="${o.mn||0}" style="width:${o.w||5.5}rem" value="${v}" data-ch="${ch}"${o.i!=null?` data-i="${o.i}"`:''}${o.f?` data-f="${o.f}"`:''}>`;
PAN.loy=()=>{
 const st=activeSt(),m=G.lpm||'off',canBrand=G.mode==='station'&&st.brand!=='white'&&st.brand!=='own',P=m==='own'&&G.lp?G.lp:lpProg(st);
 let h=card('Programma fedeltà',`<p class="muted">Una carta fedeltà tutta tua: punti, livelli, premi e pacchetti. Vale anche per la pompa bianca e, da magnate, per tutta la rete. Più è generosa più clienti abituali ottieni, ma costa: sconti e punti vanno bilanciati con il margine.</p>
 <div class="row wrap"><label>Modalità</label><select data-ch="lpmode">${opt([['off','Nessun programma'],['own','Il mio programma personalizzato']].concat(canBrand?[['brand','Programma del marchio ('+esc(brandObj(st).n)+')']]:[]),m)}</select>${m==='own'&&!G.lp?`<button class="btn pri sm" data-a="lpnew">Crea il programma · ${eurM((G.mode==='magnate'?20000:5000)*piAny())}</button>`:''}</div>`);
 if(!P)return h;
 const S=lpStats(st,P),own=m==='own',ed=own;
 h+=card('La tua carta',`<div class="row wrap">${lpCard(P)}${own?`<div class="grow"><div class="row wrap"><label style="min-width:6rem">Nome</label><input maxlength="24" value="${esc(P.name)}" data-ch="lpname"></div>
 <div class="row wrap"><label style="min-width:6rem">Colore</label><input type="color" value="${P.col}" data-ch="lpcol"><label>Simbolo</label><select data-ch="lpic">${opt(LP_ICONS.map(x=>[x,x]),P.ic)}</select></div></div>`:'<p class="muted">Il programma del marchio ha regole fisse: nessun costo di creazione, ma paghi 0,1 c€ al litro al marchio.</p>'}</div>`);
 h+=card('Come si guadagnano i punti',own?`<div class="row wrap"><label>Punti per ogni € di carburante</label>${numIn(P.ppe,'lpppe',{s:.1,w:5})}<label>per ogni € nel negozio</label>${numIn(P.pps,'lppps',{s:.1,w:5})}<label>Punti di benvenuto</label>${numIn(P.welcome,'lpwel',{w:5})}</div>`:`<p>${P.ppe} punto per € di carburante · ${P.pps} per € nel negozio.</p>`);
 if(own)h+=lpAdvCard(P,st);
 h+=card('Livelli',`<div class="scroll"><table class="tbl"><thead><tr><th>Nome</th><th class="r">Da punti</th><th class="r">Sconto c€/L</th><th class="r">Punti ×</th>${ed?'<th></th>':''}</tr></thead><tbody>${P.tiers.map((t,i)=>`<tr class="sl-it">${ed?`<td><input maxlength="14" style="width:7rem" value="${esc(t.n)}" data-ch="lpt" data-i="${i}" data-f="n"></td><td class="r">${i?numIn(t.min,'lpt',{i,f:'min',w:5}):'0'}</td><td class="r">${numIn(Math.round(t.disc*1000)/10,'lpt',{i,f:'disc',s:.1,w:4})}</td><td class="r">${numIn(t.mult,'lpt',{i,f:'mult',s:.1,mn:1,w:4})}</td><td>${i?`<button class="btn xs warn" data-a="lptdel" data-i="${i}">✕</button>`:''}</td>`:`<td>${esc(t.n)}</td><td class="r">${num(t.min)}</td><td class="r">${(t.disc*100).toFixed(1).replace('.',',')}</td><td class="r">${t.mult}</td>`}</tr>`).join('')}</tbody></table></div>${ed&&P.tiers.length<5?'<button class="btn sm" data-a="lptadd">+ Aggiungi livello</button>':''}`);
 h+=card('Premi da riscattare',`<div class="scroll"><table class="tbl"><thead><tr><th>Premio</th><th class="r">Punti</th><th class="r">Valore €</th>${ed?'<th></th>':''}</tr></thead><tbody>${P.rewards.map((r,i)=>`<tr class="sl-it">${ed?`<td><input maxlength="24" style="width:10rem" value="${esc(r.n)}" data-ch="lprw" data-i="${i}" data-f="n"></td><td class="r">${numIn(r.pts,'lprw',{i,f:'pts',mn:1,w:5})}</td><td class="r">${numIn(r.val,'lprw',{i,f:'val',s:.1,w:4})}</td><td><button class="btn xs warn" data-a="lprdel" data-i="${i}">✕</button></td>`:`<td>${esc(r.n)}</td><td class="r">${num(r.pts)}</td><td class="r">${r.val}</td>`}</tr>`).join('')||'<tr><td colspan="4" class="muted">Nessun premio: i punti non servono a niente e la carta non attira clienti.</td></tr>'}</tbody></table></div>${ed&&P.rewards.length<8?`<div class="row wrap"><button class="btn xs" data-a="lprpre" data-k="coffee">+ Caffè</button><button class="btn xs" data-a="lprpre" data-k="wash">+ Lavaggio</button><button class="btn xs" data-a="lprpre" data-k="fuel">+ Buono carburante</button><button class="btn xs" data-a="lprpre" data-k="gift">+ Premio personalizzato</button></div>`:''}`);
 if(own)h+=card('Pacchetti prepagati',`<div class="scroll"><table class="tbl"><thead><tr><th>Pacchetto</th><th>Tipo</th><th class="r">Quantità</th><th class="r">Prezzo € (IVA inc.)</th><th class="r">Sconto</th><th></th></tr></thead><tbody>${P.packs.map((p,i)=>{const list=p.qty*lpUnit(st,p.kind)*(1+C[st.cc].vat),dsc=Math.round((1-p.price/list)*100);return`<tr class="sl-it"><td><input maxlength="24" style="width:9rem" value="${esc(p.n)}" data-ch="lppk" data-i="${i}" data-f="n"></td><td>${{wash:'Lavaggi',coffee:'Caffè',fuel:'Litri di carburante'}[p.kind]}</td><td class="r">${numIn(p.qty,'lppk',{i,f:'qty',mn:1,w:4})}</td><td class="r">${numIn(p.price,'lppk',{i,f:'price',s:.5,w:5})}</td><td class="r ${dsc<0?'neg':''}">${dsc}%</td><td><button class="btn xs warn" data-a="lppdel" data-i="${i}">✕</button></td></tr>`}).join('')||'<tr><td colspan="6" class="muted">Nessun pacchetto.</td></tr>'}</tbody></table></div>
 ${P.packs.length<6?`<div class="row wrap"><select id="lpk">${opt([['wash','10 lavaggi'],['coffee','20 caffè'],['fuel','100 L di carburante']],'wash')}</select><button class="btn sm" data-a="lppadd">+ Aggiungi pacchetto</button></div>`:''}<p class="muted">I pacchetti incassano subito: più lo sconto è alto più se ne vendono, ma meno guadagni su ognuno. Sotto lo 0% sconto di listino non conviene a nessuno.</p>`);
 const M=G.stations.reduce((a,s)=>a+(s.lm||0),0),cost=G.stations.reduce((a,s)=>a+((s.lpd&&s.lpd.cost)||0),0),pk=G.stations.reduce((a,s)=>a+((s.lpd&&s.lpd.pkRev)||0),0),liab=G.stations.reduce((a,s)=>a+(s.lpb||0),0)*S.vb*.6;
 h+=card('Come sta andando',`<div class="kpis"><div class="kpi"><small>Iscritti (rete)</small><b>${num(M)}</b></div><div class="kpi"><small>Quota clienti con carta</small><b>${Math.round(S.s*100)}%</b></div><div class="kpi"><small>Ritorno ai clienti</small><b>${(S.rho*100).toFixed(1).replace('.',',')}%</b></div><div class="kpi"><small>Più vendite stimate</small><b>+${(S.boost*100).toFixed(1).replace('.',',')}%</b></div><div class="kpi"><small>Costo ieri</small><b>${eurM(cost)}</b></div><div class="kpi"><small>Pacchetti ieri</small><b>${eurM(pk)}</b></div><div class="kpi"><small>Punti in circolazione (valore)</small><b>${eurM(liab)}</b></div></div>
 <p class="muted">Iscritti per livello (questa stazione): ${S.T.map((t,i)=>esc(t.n)+' '+Math.round(S.fr[i]*100)+'%').join(' · ')}</p><p class="muted">Un ritorno attorno all'1–2% è un buon equilibrio: sopra costa più di quanto rende.</p>`);
 return h};
/* ---------- azioni ---------- */
const lpRe=()=>{renderMain()};
CHG.lpmode=el=>{G.lpm=el.value;for(const s of G.stations)stRates(s);lpRe()};
ACT.lpnew=()=>{const c=(G.mode==='magnate'?20000:5000)*piAny();if(G.cash<c){toast('Cassa insufficiente','warn');return}G.cash-=c;G.fin.opex+=c;G.lp=lpDefault(G.mode==='magnate'?G.co.name:(G.stations[0]?G.stations[0].name:'Club'));{const st=G.stations[0];if(st)G.lp.packs[0].price=Math.round(10*lpUnit(st,'wash')*(1+C[st.cc].vat)*.86*2)/2}toast('Programma creato','ok');lpRe()};
CHG.lpname=el=>{G.lp.name=el.value.trim()||'Club';lpRe()};CHG.lpcol=el=>{G.lp.col=el.value;lpRe()};CHG.lpic=el=>{G.lp.ic=el.value;lpRe()};
CHG.lpppe=el=>{G.lp.ppe=clamp(+el.value||0,0,10);for(const s of G.stations)stRates(s);lpRe()};CHG.lppps=el=>{G.lp.pps=clamp(+el.value||0,0,20);lpRe()};CHG.lpwel=el=>{G.lp.welcome=clamp(Math.round(+el.value||0),0,2000);lpRe()};
CHG.lpt=el=>{const t=G.lp.tiers[+el.dataset.i],f=el.dataset.f;if(f==='n')t.n=el.value.trim()||'Livello';else if(f==='min')t.min=Math.max(1,Math.round(+el.value||0));else if(f==='disc')t.disc=clamp((+el.value||0)/100,0,.08);else t.mult=clamp(+el.value||1,1,4);G.lp.tiers.sort((a,b)=>a.min-b.min);G.lp.tiers[0].min=0;for(const s of G.stations)stRates(s);lpRe()};
ACT.lptadd=()=>{const T=G.lp.tiers,l=T[T.length-1];T.push({n:'Livello '+(T.length+1),min:l.min+2500,disc:Math.min(.08,l.disc+.005),mult:Math.min(4,+(l.mult+.2).toFixed(1))});lpRe()};
ACT.lptdel=el=>{G.lp.tiers.splice(+el.dataset.i,1);lpRe()};
CHG.lprw=el=>{const r=G.lp.rewards[+el.dataset.i],f=el.dataset.f;if(f==='n')r.n=el.value.trim()||'Premio';else r[f]=Math.max(f==='pts'?1:0,+el.value||0);lpRe()};
ACT.lprdel=el=>{G.lp.rewards.splice(+el.dataset.i,1);lpRe()};
ACT.lprpre=el=>{const k=el.dataset.k,pr={coffee:{n:'Caffè',pts:150,val:1.2},wash:{n:'Lavaggio',pts:500,val:6},fuel:{n:'Buono carburante 5 €',pts:600,val:5},gift:{n:'Premio',pts:1000,val:10}}[k];G.lp.rewards.push(Object.assign({},pr));lpRe()};
CHG.lppk=el=>{const p=G.lp.packs[+el.dataset.i],f=el.dataset.f;if(f==='n')p.n=el.value.trim()||'Pacchetto';else p[f]=Math.max(f==='qty'?1:0,+el.value||0);lpRe()};
ACT.lppdel=el=>{G.lp.packs.splice(+el.dataset.i,1);lpRe()};
ACT.lppadd=()=>{const k=$('#lpk').value,st=activeSt(),pk={wash:{n:'10 lavaggi',kind:'wash',qty:10},coffee:{n:'20 caffè',kind:'coffee',qty:20},fuel:{n:'100 L di carburante',kind:'fuel',qty:100}}[k];pk.price=Math.round(pk.qty*lpUnit(st,k)*(1+C[st.cc].vat)*.88*2)/2;G.lp.packs.push(pk);lpRe()};
