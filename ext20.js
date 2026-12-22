/* ===== v3.4: rivali reali, personale, crisi e scenari, campagna ===== */
/* ---- 3. rivali reali ---- */
function nearReal(st){const L=(typeof EU!=='undefined'&&EU.list)||[],cl=Math.cos(st.lat*Math.PI/180),out=[];
 for(const x of L){if(x.cc!==st.cc)continue;const dx=(x.lng-st.lng)*111*cl,dy=(x.lat-st.lat)*111,d=Math.sqrt(dx*dx+dy*dy);if(d<.06||d>4)continue;out.push({d,x})}
 out.sort((a,b)=>a.d-b.d);return out.slice(0,{hwy:3,main:5,urban:7,rural:4}[st.road]||4).map(o=>o.x)}
function realTune(st,real){if(!real||!real.length)return;let n=0;
 for(const o of st.comps){const r=real.find(x=>x.rp&&Math.abs(x.lat-o.lat)<1e-7&&Math.abs(x.lng-o.lng)<1e-7);if(!r)continue;const vat=1+C[st.cc].vat,need={};
  for(const g in r.rp){if(o.dev[g]===undefined)continue;need[g]=(r.rp[g]-compTarget(st.cc,g,0))/vat}
  const ks=Object.keys(need);if(!ks.length)continue;const m=ks.reduce((a,g)=>a+need[g],0)/ks.length;o.off=clamp(m,-.12,.12);o.real=1;n++;
  for(const g of GEN)o.dev[g]=ks.includes(g)?clamp(need[g]-o.off,-.06,.06):o.dev[g]}
 st.realN=n}
ACT.realrv=()=>{const st=activeSt(),nr=nearReal(st);if(nr.length<2){toast('Nessun distributore reale vicino: apri la mappa, fai zoom 9+ sulla zona e riprova','warn');return}
 genComps(st,nr);stRates(st);toast('Rivali aggiornati: '+st.comps.length+' distributori reali vicini'+(st.realN?' · '+st.realN+' con prezzi veri':''),'ok');renderMain()};
function realCard(){const st=activeSt();if(!st||G.mode==='magnate')return'';const nr=nearReal(st),withP=nr.filter(x=>x.rp).length;
 return card('Rivali reali',`<p class="muted">Usa i distributori veri vicini (da OpenStreetMap, e con i prezzi del ministero se li hai importati nella mappa) come tuoi concorrenti. Rivali oggi: <b>${st.comps.length}</b>${st.realN?' · di cui '+st.realN+' con prezzo reale':''}. Disponibili vicino a te: <b>${nr.length}</b>${nr.length?' ('+withP+' con prezzo reale)':''}.</p>
 <button class="btn sm pri" data-a="realrv">Usa i distributori reali come rivali</button>${nr.length<2?'<p class="muted">Per caricarli apri la scheda Mappa e fai zoom 9+ sulla tua zona.</p>':''}`)}

/* ---- 5. morale, assenze, formazione e scioperi del personale (si somma a «Personale e orari») ---- */
const peOf=st=>st.pe||(st.pe={mor:70,tr:0,abs:0,low:0,strike:0});
const hrN=st=>{const h=hrEns(st);return h.cash+(h.hrs==='24'?h.night:0)+(st.staff?st.staff.att+st.staff.clean:0)+(st.food?1:0)+(st.mech?1:0)};
function hrMult(st){let f=1;const h=st.pe,n=hrN(st);
 if(h){f*=clamp(1+(h.mor-60)*.0009+.025*h.tr-(h.abs?.06*h.abs/n:0),.85,1.08);if(h.strike>0)f*=.15}
 for(const c of G.cri||[]){if(c.cc&&c.cc!==st.cc)continue;if(c.id==='benz')f*=c.mode==='close'?0:1.35;else if(c.id==='cyber')f*=.5;else if(c.id==='lotto'&&c.st===st.id)f*=.65}
 if(G.cap&&G.cap.cc===st.cc&&G.t<G.cap.end){for(const k of st.fuels){const fam=finfo(k).fam,m=fam==='gas'?G.cap.gas:fam==='dsl'?G.cap.dsl:0;if(m&&st.prices[k]>m)st.prices[k]=m}for(const o of st.comps)for(const g in o.px){const fam=finfo(g).fam,m=fam==='gas'?G.cap.gas:fam==='dsl'?G.cap.dsl:0;if(m&&o.px[g]>m)o.px[g]=m}}
 return f}
function hr2Daily(){for(const st of G.stations){const n=hrN(st),h=peOf(st),w=hrEns(st).wage;
  const served=(st.last&&st.last.served)||0,load=served/Math.max(1,n*320),base=46+(w-.9)/.25*34,tgt=base+4*h.tr-clamp((load-1.2)*10,0,20);
  h.mor=clamp(h.mor+(tgt-h.mor)*.15+gauss()*1.2,0,100);
  const p=clamp(.04+(60-h.mor)*.002-.01*h.tr,.01,.2);h.abs=0;for(let i=0;i<n;i++)if(Math.random()<p)h.abs++;
  if(h.strike>0){h.strike--;if(h.strike<=0){h.mor=50;h.low=0;note('✅ '+st.name+': il personale riprende il lavoro','ok')}}
  else{h.low=h.mor<35?h.low+1:Math.max(0,h.low-1);if(h.low>=8){h.strike=3;h.low=0;st.rep=clamp(st.rep-2,0,100);note('✊ Sciopero dei dipendenti a '+st.name+': morale troppo basso, servizio ridotto per 3 giorni. Rivedi gli stipendi e la formazione.','warn')}}
  if(h.mor>85)st.rep=clamp(st.rep+.05,0,100)}}
function peCard(){const st=activeSt();if(!st||G.mode==='magnate')return'';const h=peOf(st),n=hrN(st),p=C[st.cc].pi,lv=['nessuna','base','avanzata','eccellente'],col=h.mor>=65?'pos':h.mor<40?'neg':'';
 return card('Morale e formazione',`<p class="muted">Il morale dipende dagli stipendi (scelti in «Personale e orari»), dalla formazione e dal carico di lavoro. Morale alto: servizio migliore e meno assenze. Sotto il 35% per più giorni: sciopero dei dipendenti.</p>
 <div class="row wrap"><b>Morale <span class="${col}">${Math.round(h.mor)}%</span></b><span class="muted">${n} persone · assenti oggi: ${h.abs}${h.strike>0?' · 🚫 sciopero ('+h.strike+' g)':''}</span></div>${pbar(h.mor,100)}
 <div class="row wrap"><span>Formazione: <b>${lv[h.tr]}</b> (servizio +2,5% e meno assenze per livello)</span>${h.tr<3?`<button class="btn sm" data-a="hrtrain">Corso · ${eurM(1800*p*(h.tr+1))}</button>`:''}</div>`)}
ACT.hrtrain=()=>{const st=activeSt(),h=peOf(st);if(h.tr>=3)return;if(spend(1800*C[st.cc].pi*(h.tr+1),st)){h.tr++;h.mor=clamp(h.mor+4,0,100);toast('Formazione completata','ok')}renderMain()};
{const b=PAN.serv;PAN.serv=()=>b()+peCard()}

/* ---- 6. crisi e scenari ---- */
const G_CRI_NAMES={camion:'Sciopero dei camionisti',benz:'Sciopero dei benzinai',tetto:'Tetto ai prezzi',cyber:'Attacco informatico ai pagamenti',lotto:'Lotto di carburante contaminato',energia:'Crisi energetica'};
function criStart(id,days,x){G.cri=G.cri||[];const sts=G.stations.length?G.stations:null,cc=sts&&Math.random()<.85?sts[rint(0,sts.length-1)].cc:Object.keys(C)[rint(0,Object.keys(C).length-1)];
 const c=Object.assign({id,n:G_CRI_NAMES[id],s:G.t,end:G.t+days*1440,cc},x||{});G.cri=G.cri.filter(y=>!(y.id===id&&y.cc===cc));G.cri.push(c);return c}
const criOp=()=>(G.cri||[]).some(c=>c.id==='energia')?1.12:1;
const criTrk=st=>(G.cri||[]).some(c=>c.id==='camion'&&(!c.cc||c.cc===st.cc))?.25:1;
function criDaily(){if(!G.cri)G.cri=[];const keep=[];for(const c of G.cri){if(G.t>=c.end){note('✅ Fine crisi: '+c.n+(c.cc?' ('+C[c.cc].n+')':''),'ok');if(c.id==='tetto')G.cap=null}else keep.push(c)}G.cri=keep;G.xe=keep.some(c=>c.id==='energia')?1.7:1}
EVENTS.push(
 {n:'Sciopero dei camionisti',t:'I camion si fermano per qualche giorno: meno traffico pesante e rifornimenti più cari.',e:[{k:'bas',cc:'?',fam:'dsl',v:.03,tot:6}],fn:()=>{const c=criStart('camion',5);toast('🚛 Sciopero dei camionisti in '+C[c.cc].n+': traffico pesante −75% per 5 giorni','warn')}},
 {n:'Sciopero dei benzinai',t:'Le associazioni di categoria proclamano due giorni di chiusura degli impianti.',e:[],fn:()=>{const c=criStart('benz',2,{mode:'open'});const mine=G.stations.filter(s=>s.cc===c.cc);
   if(G.mode==='station'&&mine.length&&typeof ask==='function')ask('Sciopero nazionale dei benzinai in '+C[c.cc].n+' per 2 giorni. Se <b>aderisci</b> chiudi (vendite zero, reputazione +2). Se <b>resti aperto</b> vendi di più perché gli altri sono chiusi (+35%), ma rischi proteste (reputazione −3, morale −10).',()=>{c.mode='close';mine.forEach(s=>s.rep=clamp(s.rep+2,0,100));toast('Hai aderito allo sciopero: stazioni chiuse','ok')},{yes:'Aderisci (chiudi)',no:'Resta aperto'});
   if(c.mode!=='close'&&mine.length)setTimeout(()=>{if(c.mode!=='close')mine.forEach(s=>{s.rep=clamp(s.rep-3,0,100);peOf(s).mor=clamp(peOf(s).mor-10,0,100)})},0)}},
 {n:'Tetto ai prezzi',t:'Il governo impone un prezzo massimo alla pompa per tre settimane: i margini si assottigliano.',e:[],fn:()=>{const c=criStart('tetto',20);G.cap={cc:c.cc,gas:Math.round(compTarget(c.cc,'b95',0)*.975*1000)/1000,dsl:Math.round(compTarget(c.cc,'d',0)*.975*1000)/1000,end:c.end};toast('⚖️ Tetto ai prezzi in '+C[c.cc].n+': benzina max '+G.cap.gas.toFixed(3).replace('.',',')+' €/L, diesel max '+G.cap.dsl.toFixed(3).replace('.',',')+' €/L','warn')}},
 {n:'Attacco informatico ai pagamenti',t:'I circuiti di pagamento vanno in tilt: molte stazioni accettano solo contanti per due giorni.',e:[],fn:()=>{const c=criStart('cyber',2);const mine=G.stations.filter(s=>s.cc===c.cc);for(const s of mine){const x=3000*C[s.cc].pi;G.cash-=x;G.fin.opex+=x}}},
 {n:'Lotto di carburante contaminato',t:'Un fornitore consegna un lotto con acqua e sedimenti: pompe ferme e reclami.',e:[],fn:()=>{const st=G.stations[rint(0,Math.max(0,G.stations.length-1))];if(!st)return;const rec=G.insp&&G.insp.last&&G.t-G.insp.last<30*1440,f=st.fuels[rint(0,st.fuels.length-1)],tk=st.tanks[f];if(!tk)return;
   const loss=tk.vol*(rec?.07:.15),cost=loss*tk.cost+2500*C[st.cc].pi*(rec?.5:1);tk.vol-=loss;G.cash-=cost;G.fin.opex+=cost;st.rep=clamp(st.rep-(rec?2:5),0,100);criStart('lotto',3,{cc:st.cc,st:st.id});note('🧪 Lotto contaminato a '+st.name+' ('+fuelName(st,f)+'): perdi '+eurM(cost)+(rec?' (danno dimezzato: controlli recenti)':''),'warn')}},
 {n:'Crisi energetica',t:'Gas ed elettricità vanno alle stelle: colonnine e utenze costano molto di più per un mese.',e:[{k:'bio',cc:'*',v:.05,tot:30}],fn:()=>{criStart('energia',30,{cc:null});toast('⚡ Crisi energetica: ricariche e utenze più care per 30 giorni','warn')}});
function crisisCard(){const L=(G.cri||[]).map(c=>`<li><b>${esc(c.n)}</b>${c.cc?' · '+esc(C[c.cc].n):''} · ancora ${Math.max(0,Math.ceil((c.end-G.t)/1440))} giorni${c.id==='benz'?' · '+(c.mode==='close'?'hai aderito':'sei aperto'):''}</li>`).join('');
 const cap=G.cap&&G.t<G.cap.end?`<p>Tetto ai prezzi in ${esc(C[G.cap.cc].n)}: benzina ≤ ${G.cap.gas.toFixed(3).replace('.',',')} €/L, diesel ≤ ${G.cap.dsl.toFixed(3).replace('.',',')} €/L.</p>`:'';
 return card('Crisi in corso',L?'<ul>'+L+'</ul>'+cap:'<p class="muted">Nessuna crisi in corso. Ogni tanto scioperi, tetti ai prezzi, attacchi informatici, lotti contaminati o crisi energetiche mettono alla prova la tua stazione.</p>')}

/* ---- 7. campagna ---- */
const campCc=()=>{const s=new Set(G.stations.map(x=>x.cc));(G.sites||[]).forEach(x=>x.cc&&s.add(x.cc));return s.size};
const campFuels=()=>{const s=new Set();G.stations.forEach(x=>x.fuels.forEach(f=>s.add(f)));return s.size};
const CAMP=[
 {n:'La prima pompa',d:'Eroga 100.000 litri in totale',f:()=>[tG().L||0,1e5],rw:6e3},
 {n:'Il quartiere ti conosce',d:'Porta la reputazione media a 65',f:()=>[MET.rep.f(),65],rw:1e4},
 {n:'Più scelta',d:'Vendi almeno 4 carburanti diversi',f:()=>[campFuels(),4],rw:15e3},
 {n:'Qualità certificata',d:'Supera 3 controlli di qualità',f:()=>[(G.insp||{}).ok||0,3],rw:25e3},
 {n:'Verso l\'elettrico',d:'Installa colonnine per 400 kW totali',f:()=>[G.stations.reduce((a,s)=>a+evKw(s),0),400],rw:4e4},
 {n:'Una rete',d:'Gestisci 3 stazioni tra tue e affiliate',f:()=>[G.stations.length+nAffil(),3],rw:6e4},
 {n:'Oltre confine',d:'Opera in 3 paesi diversi',f:()=>[campCc(),3],rw:15e4},
 {n:'Il tuo impero',d:'Raggiungi un patrimonio netto di 10 milioni',f:()=>[netWorth(),1e7],rw:4e5}];
const ENDS={ipo:{n:'Quotazione in borsa',t:'Porti l\'azienda sul listino: capitale fresco e riflettori puntati.',cash:3e5,rep:3},exit:{n:'Vendita a un fondo',t:'Cedi il controllo a un fondo d\'investimento e incassi un premio.',pct:.03,rep:0},dyn:{n:'Dinastia di famiglia',t:'Resti indipendente e prepari il passaggio generazionale: il marchio cresce nel tempo.',cash:1e5,rep:6}};
function campTick(){if(!G.stations||!G.stations.length)return;const C0=G.camp=G.camp||{ch:0,end:null};
 if(!C0.d){C0.d={};for(let i=0;i<(C0.ch||0);i++)C0.d[i]=1}
 for(let i=0;i<CAMP.length;i++){if(C0.d[i])continue;const c=CAMP[i];let v,t;try{[v,t]=c.f()}catch(e){continue}if(!(v>=t))continue;C0.d[i]=1;G.cash+=c.rw;G.fin.other+=c.rw;note('🧭 Campagna — capitolo '+(i+1)+' «'+c.n+'» completato · +'+eurM(c.rw),'ok')}
 C0.ch=Object.keys(C0.d).length;
 if(C0.ch>=CAMP.length&&!C0.end&&!C0.ask){C0.ask=1;const m=$('#modal');if(m){m.hidden=false;m.innerHTML=`<div class="dlg"><p><b>Il tuo impero è realtà.</b> La campagna è completa: come vuoi il tuo finale? Il gioco continua comunque.</p><div class="col">${Object.keys(ENDS).map(k=>`<button class="btn pri" data-a="campend" data-k="${k}"><b>${ENDS[k].n}</b><br><small>${ENDS[k].t}</small></button>`).join('')}</div></div>`}}}
ACT.campend=el=>{const k=el.dataset.k,e=ENDS[k];if(!e||!G.camp)return;const b=e.cash||Math.round(netWorth()*e.pct);G.cash+=b;G.fin.other+=b;G.co&&(G.co.rep=clamp(G.co.rep+e.rep,0,100));G.trophy=(G.trophy||0)+3;G.camp.end=k;const m=$('#modal');if(m){m.hidden=true;m.innerHTML=''}note('🏁 Finale: '+e.n+' · +'+eurM(b)+' e 3 trofei','ok');renderMain()};
function campCard(){const C0=G.camp||{ch:0},D=C0.d||Object.fromEntries(Array.from({length:C0.ch||0},(_,i)=>[i,1])),rows=CAMP.map((c,i)=>{const done=!!D[i],[v,t]=done?[1,1]:c.f();
  return`<div class="obj ${done?'done':''}"><div class="row wrap"><b>${done?'✔':'▶'} ${i+1}. ${esc(c.n)}</b><span class="muted">premio ${eurM(c.rw)}</span></div><small class="muted">${esc(c.d)}</small>${done?'':pbar(Math.min(v,t),t)+'<small class="muted">'+num(Math.min(v,t))+' / '+num(t)+'</small>'}</div>`}).join('');
 const e=C0.end?ENDS[C0.end]:null;
 return card('Campagna: dalla prima pompa all\'impero',`<p class="muted">Otto capitoli da completare in qualsiasi ordine di gioco: ognuno paga un premio. Alla fine scegli il finale.</p>${rows}${e?`<p><b>Finale scelto: ${esc(e.n)}</b> — ${esc(e.t)}</p>`:''}`)}
{const b=PAN.obj;PAN.obj=()=>campCard()+b()}
{const b=PAN.ana;PAN.ana=()=>crisisCard()+realCard()+b()}
