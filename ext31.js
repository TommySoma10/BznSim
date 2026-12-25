/* ---------- ext31: fedeltà personalizzabile in ogni regola ----------
   Campi facoltativi di G.lp (assenti nei salvataggi vecchi = comportamento di prima). */
const LPAPP={card:['Tessera di plastica',1,1],app:['Solo app',.8,.75],both:['Tessera e app',1.15,.8]};   /* iscrizioni, abbandoni */
const LPART={no:['Nessuno',1,0,0],sup:['Supermercato',1.35,.002,.0025],bar:['Catena di ristoranti',1.15,.0015,.0015],fly:['Compagnia aerea',1.1,.004,.004],ass:['Assicurazione auto',1.2,.001,.001]};   /* iscrizioni, valore al cliente, costo sul fatturato */
const LPPK={no:['Nessuno',0],caf:['Un caffè al mese',14],lav:['Un lavaggio al mese',70],ass:['Soccorso stradale',25],par:['Corsia preferenziale',8]};   /* valore annuo percepito € */
const LPD=['Lun','Mar','Mer','Gio','Ven','Sab','Dom'];
const lpHr=(P,h)=>P.hw&&P.hw.m!==1&&(P.hw.a<P.hw.b?h>=P.hw.a&&h<P.hw.b:h>=P.hw.a||h<P.hw.b)?P.hw.m:1;
const lpFm=(P,f)=>P.fm&&P.fm[f]!=null?P.fm[f]:1;
function lpEff(st,P){let L=0,s=0;const l=(st.last||{}).L||{};for(const f of st.fuels){const x=(l[f]||0)+1;L+=x;s+=x*lpFm(P,f)}
 let H=0,h=0;PROF.forEach((p,i)=>{H+=p;h+=p*lpHr(P,i)});return{f:L?s/L:1,d:P.dm?P.dm.reduce((a,b)=>a+b,0)/7:1,h:h/H}}
const lpRed=P=>P.exp?1-.45*Math.exp(-P.exp/9):1;   /* quota dei punti che viene davvero usata */
lpStats=(o=>function(st,P){P=P||lpProg(st);if(!P)return null;if(P.brand)return o.call(this,st,P);
 const e=lpEff(st,P),mn=P.min?Math.exp(-P.min/60):1,rd=lpRed(P),Q=Object.assign({},P,{ppe:P.ppe*e.f*e.d*e.h*mn}),S=o.call(this,st,Q),pt=LPART[P.part||'no'],ap=LPAPP[P.app||'card'];
 const T=S.T,pkv=T.reduce((a,t,i)=>a+LPPK[t.pk||'no'][1]*S.fr[i],0);
 S.pkv=pkv;S.rho=S.rho*(1-(1-rd)*1.3)+pkv/1500+(P.bd||0)*S.vb/1500+pt[2];S.attr=1-Math.exp(-S.rho/.015);
 S.boost=.22*S.attr*S.s;S.shopF=1+.12*S.attr*S.s;S.join=.03*(.4+S.attr)*(1+(P.welcome||0)/400)*pt[1]*ap[1]*(1+Math.min(.5,(P.ref||0)/1000));S.ppeE=Q.ppe;return S})(lpStats);
/* i punti in più su un carburante, un giorno o una fascia oraria spostano lì i clienti con la carta */
function lpFuelK(st,f){const P=lpProg(st);if(!P||P.brand)return 1;const e=lpEff(st,P);return clamp(lpFm(P,f)/Math.max(.05,e.f)*(P.dm?P.dm[dowOf(G.t)]/Math.max(.05,e.d):1)*lpHr(P,hourOf(G.t))/e.h,0,3)}
dailyLoy=(o=>function(){
 const P=G.lpm==='own'&&G.lp;if(!P)return o.apply(this,arguments);
 const m0=G.stations.map(s=>s.lm||0),ppe=P.ppe,r=o.apply(this,arguments);
 G.stations.forEach((st,i)=>{if(!lpProg(st)){st.lpd=null;st.lm=m0[i]*.985;return}
  const S=lpStats(st,P),d=st.last||ZS(),rd=lpRed(P),pt=LPART[P.part||'no'],ap=LPAPP[P.app||'card'],M=m0[i],nw=st.lpd.new;
  const y=dowOf(G.t-60),e=lpEff(st,P),dk=P.dm?P.dm[y]/Math.max(.05,e.d):1;
  /* correzione dei punti già contabilizzati: regole per carburante/giorno/ora, minimo, scadenza, extra su lavaggi e ricarica, compleanni, amici */
  const base=(d.rev||0)*S.s*S.mm,ex=base*(S.ppeE*dk-P.ppe),add=(P.wp||0)*(d.served||0)*.07*st.wash*S.s+(P.ep||0)*(d.kwh||0)*S.s+(P.bd||0)*M/365+(P.ref||0)*nw*.25;
  const e0=st.lpd.pts,e1=Math.max(0,e0+ex+add),dc=(e1*rd-e0)*S.vb*.65*.6;
  const churn=.004*ap[2]*(1-.5*Math.min(1,(P.wb||0)/5)),back=M*(.004-churn);
  const c=dc+M*S.pkv*.45/365+(d.rev||0)*S.s*pt[3]+(P.app==='app'?0:nw*.25)+(P.app&&P.app!=='card'?4*C[st.cc].pi:0)+M*.0008*35*(P.wb||0)/100;
  st.lm+=back;st.lpb=Math.max(0,(st.lpb||0)+e1-e0);if(P.exp)st.lpb*=1-1/(P.exp*30)*.45;
  st.lpd.pts=e1;st.lpd.cost+=c;G.cash-=c;G.fin.opex+=c;G.lpt.cost+=c;G.lpt.pts+=e1-e0});return r})(dailyLoy);
function lpAdvCard(P,st){const fs=[...new Set(G.stations.flatMap(s=>s.fuels))],hw=P.hw||{a:14,b:17,m:1},X=(k,v,o)=>numIn(v,'lpx',Object.assign({f:k,w:4.5},o||{})),S=(k,a,v)=>`<select data-ch="lpx" data-f="${k}">${opt(a,v)}</select>`,T=P.tiers;
 return card('Punti su misura',`<p class="muted">Moltiplicatori: 1 = normale, 2 = punti doppi, 0 = niente punti. Spostano i clienti con la carta verso quel carburante, giorno o orario.</p>
 <h4>Per carburante</h4><div class="row wrap">${fs.map(f=>`<label>${esc(finfo(f).n)} × ${numIn(lpFm(P,f),'lpfm',{f,s:.1,w:4})}</label>`).join('')}</div>
 <h4>Per giorno</h4><div class="row wrap">${LPD.map((n,i)=>`<label>${n} × ${numIn(P.dm?P.dm[i]:1,'lpdm',{i,s:.1,w:4})}</label>`).join('')}</div>
 <h4>Fascia oraria</h4><div class="row wrap"><label>Dalle ${X('ha',hw.a)}</label><label>alle ${X('hb',hw.b)}</label><label>punti × ${X('hm',hw.m,{s:.1})}</label></div>
 <h4>Altri modi per guadagnare punti</h4><div class="row wrap"><label>Ogni lavaggio ${X('wp',P.wp||0)}</label><label>Ogni kWh ricaricato ${X('ep',P.ep||0,{s:.1})}</label><label>Compleanno ${X('bd',P.bd||0)}</label><label>Amico invitato ${X('ref',P.ref||0)}</label></div>`)
 +card('Regole del programma',`<div class="row wrap"><label>Spesa minima per avere punti € ${X('min',P.min||0)}</label><label>I punti scadono dopo ${S('exp',[[0,'mai'],[6,'6 mesi'],[12,'12 mesi'],[24,'24 mesi'],[36,'36 mesi']],P.exp||0)}</label><label>Supporto ${S('app',Object.keys(LPAPP).map(k=>[k,LPAPP[k][0]]),P.app||'card')}</label><label>Partner ${S('part',Object.keys(LPART).map(k=>[k,LPART[k][0]]),P.part||'no')}</label><label>Sconto a chi non torna da un po' (c€/L) ${X('wb',P.wb||0,{s:.5})}</label></div>
 <h4>Vantaggio fisso per livello</h4><div class="row wrap">${T.map((t,i)=>`<label>${esc(t.n)} <select data-ch="lppkt" data-i="${i}">${opt(Object.keys(LPPK).map(k=>[k,LPPK[k][0]]),t.pk||'no')}</select></label>`).join('')}</div>
 ${G.stations.length>1?`<details><summary>Dove vale (${G.stations.filter(s=>!(P.no||[]).includes(s.id)).length} stazioni su ${G.stations.length})</summary><div class="row wrap">${G.stations.map(s=>`<label><input type="checkbox" ${(P.no||[]).includes(s.id)?'':'checked'} data-ch="lpno" data-i="${s.id}"> ${esc(s.name)}</label>`).join('')}</div></details>`:''}
 <p class="muted">La scadenza riduce i premi da pagare ma rende la carta meno attraente. App e partner portano iscritti e hanno un costo ogni giorno.</p>`)}
const lpUpd=()=>{for(const s of G.stations)stRates(s);renderMain()};
CHG.lpfm=el=>{(G.lp.fm=G.lp.fm||{})[el.dataset.f]=clamp(+el.value||0,0,5);lpUpd()};
CHG.lpdm=el=>{(G.lp.dm=G.lp.dm||[1,1,1,1,1,1,1])[+el.dataset.i]=clamp(+el.value||0,0,5);lpUpd()};
CHG.lppkt=el=>{G.lp.tiers[+el.dataset.i].pk=el.value;lpUpd()};
CHG.lpno=el=>{const P=G.lp,id=el.dataset.i;P.no=(P.no||[]).filter(x=>x!==id);if(!el.checked)P.no.push(id);lpUpd()};
CHG.lpx=el=>{const P=G.lp,k=el.dataset.f,v=+el.value||0;if(k==='ha'||k==='hb'||k==='hm'){const h=P.hw=P.hw||{a:14,b:17,m:1};if(k==='hm')h.m=clamp(v,0,5);else h[k[1]]=clamp(Math.round(v),0,24)}
 else if(k==='app'||k==='part')P[k]=el.value;else P[k]=clamp(v,0,{wp:500,ep:10,bd:5000,ref:5000,min:100,exp:60,wb:10}[k]);lpUpd()};
