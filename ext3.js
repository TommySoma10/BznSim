/* ===== ESTENSIONI 3: parco veicoli, orari per tipo di veicolo, colonnine, officina, stima del traffico ===== */
const EV0={NO:.22,IS:.12,NL:.06,SE:.07,DK:.08,FI:.04,DE:.03,FR:.03,GB:.04,BE:.04,AT:.03,CH:.04,LU:.05,PT:.03,IT:.015,ES:.015,IE:.04,CZ:.01,PL:.008,EE:.03,LV:.01,LT:.01,SI:.015,GR:.01,HU:.015,SK:.01,HR:.01,CY:.01,MT:.02,TR:.012};
const TPROF=[.5,.45,.4,.4,.5,.7,.9,1,1,.95,.9,.9,.9,.9,.95,.95,.9,.8,.7,.6,.55,.5,.5,.5];   // camion: giornata di lavoro e notte
const EPROF=[.1,.05,.04,.04,.05,.1,.25,.5,.7,.75,.7,.75,.9,.85,.75,.8,.9,1,1,.9,.7,.5,.3,.18]; // elettriche: pausa pranzo e sera
const EDOW=[1,1,1,1,1.05,1.2,1.25];
function fleet(cc,t){const y=Math.max(0,(t||0)/525600),c=C[cc]||{ds:.4},ev=Math.min(.7,(EV0[cc]||.01)*Math.exp(.33*y));return{ev,ds:Math.max(.2,c.ds*(1-.025*y))}}
/* colonnine */
const CHGR={ac:{n:'AC 22 kW',kw:22,cost:9000,op:3},dc50:{n:'DC 50 kW',kw:50,cost:38000,op:14},dc150:{n:'DC 150 kW',kw:150,cost:85000,op:26},dc350:{n:'Ultra 350 kW',kw:350,cost:150000,op:44}};
const chargerOp=st=>(st.evc||[]).reduce((a,c)=>a+CHGR[c.t].op,0);
function evHour(st,h){
 if(!st.evc||!st.evc.length||!st.base0)return;
 const c=C[st.cc],f=fleet(st.cc,G.t),dw=dowOf(G.t),d=st.day,n0=d.evN||0;
 const px=st.evPx||.55,k=Math.exp(-4*(px/.55-1)),cars=st.base0*EPROF[h]*EDOW[dw]*f.ev*(.6+.4*Math.min(2,st.evc.length/2))*k*(.8+.4*st.rep/100);
 const cap=st.evc.reduce((a,x)=>a+CHGR[x.t].kw*.62,0),want=cars*28,kwh=Math.min(want,cap),sess=kwh/28;
 if(want>cap*1.1)d.evLost=(d.evLost||0)+(want-cap)/28;
 const rv=kwh*px/(1+c.vat),cg=kwh*(.27+.02*(st.evc.some(x=>x.t==='dc350')?1:0))*(.9+.2*c.pi);
 G.cash+=rv;G.fin.rev+=rv;G.fin.cogs+=cg;d.shop+=rv;d.shopC+=cg;d.kwh=(d.kwh||0)+kwh;d.evN=(d.evN||0)+sess;
 const n=Math.min(40,Math.round(sess));for(let i=0;i<n;i++)shopSale(st,d,1.6);st.evRate=((d.evN||0)-n0)/60}
function evCard(st){
 const rows=st.evc.map((c,i)=>`<tr><td>#${i+1}</td><td>${CHGR[c.t].n}</td><td class="r">${CHGR[c.t].op} €/giorno</td><td><button class="btn xs warn" data-a="evdel" data-i="${i}">Rimuovi</button></td></tr>`).join('')||'<tr><td colspan="4" class="muted">Nessuna colonnina.</td></tr>';
 const f=fleet(st.cc,G.t),d=st.day,p=C[st.cc].pi;
 return card('Colonnine di ricarica ('+st.evc.length+' / 8)',`<p class="muted">Le auto elettriche sono oggi circa il <b>${Math.round(f.ev*100)}%</b> del traffico in ${esc(C[st.cc].n)} e crescono ogni anno. Più kW hai, più auto riesci a servire; chi ricarica si ferma e compra di più nel negozio.</p>
 <div class="scroll"><table class="tbl"><tbody>${rows}</tbody></table></div>
 ${st.evc.length<8?`<div class="row wrap"><select id="evt">${opt(Object.keys(CHGR).map(k=>[k,CHGR[k].n+' · '+eurM(CHGR[k].cost*p)]),'dc50')}</select><button class="btn pri sm" data-a="evadd">Aggiungi colonnina</button></div>`:''}
 <div class="row wrap"><label>Prezzo €/kWh (IVA incl.)</label><input type="number" step="0.01" min="0.2" style="width:5.5rem" data-nokeep data-ch="evpx" value="${(st.evPx||.55).toFixed(2)}"><span class="muted">Oggi: ${num(d.kwh||0)} kWh · ${num(d.evN||0)} ricariche · ${num(d.evLost||0)} perse per mancanza di potenza</span></div>`)}
ACT.evadd=()=>{const st=activeSt(),t=$('#evt').value;if(st.evc.length>=8||!spend(CHGR[t].cost*C[st.cc].pi,st))return renderMain();st.evc.push({t});st.ev=st.evc.length;toast('Colonnina aggiunta','ok');renderMain()};
ACT.evdel=el=>{const st=activeSt();ask('Rimuovere la colonnina? Nessun rimborso.',()=>{st.evc.splice(+el.dataset.i,1);st.ev=st.evc.length;renderMain()})};
CHG.evpx=el=>{const v=+el.value;if(v>0)activeSt().evPx=Math.round(v*100)/100};
{const b=PAN.serv;PAN.serv=()=>{const st=activeSt();ensureSt(st);st.ev=st.evc.length;return b()+evCard(st)}}
/* prodotti auto e officina */
SHOP.push(
 {id:'tergi',n:'Tergicristalli',ic:'🧽',ref:16,mg:.42,p:.008,lvl:1,food:0},{id:'lamp',n:'Lampadine e fusibili',ic:'💡',ref:9,mg:.5,p:.006,lvl:1,food:0},
 {id:'kit',n:'Kit emergenza e gilet',ic:'🦺',ref:24,mg:.45,p:.004,lvl:1,food:0},{id:'cat',n:'Catene e accessori neve',ic:'⛓️',ref:45,mg:.3,p:.003,lvl:2,food:0},
 {id:'oil',n:'Cambio olio e filtri',ic:'🛢️',ref:85,mg:.45,p:.006,lvl:0,food:0,mech:1},{id:'gomme',n:'Gomme (vendita e montaggio)',ic:'🛞',ref:260,mg:.26,p:.0035,lvl:0,food:0,mech:1},
 {id:'batt',n:'Batterie auto',ic:'🔋',ref:120,mg:.32,p:.004,lvl:0,food:0,mech:1},{id:'freni',n:'Freni (pastiglie e dischi)',ic:'🛑',ref:190,mg:.34,p:.003,lvl:0,food:0,mech:2},
 {id:'tagl',n:'Tagliando completo',ic:'🔧',ref:230,mg:.40,p:.003,lvl:0,food:0,mech:2},{id:'clima',n:'Ricarica aria condizionata',ic:'❄️',ref:70,mg:.5,p:.002,lvl:0,food:0,mech:2},
 {id:'evdiag',n:'Controllo batteria e diagnosi EV',ic:'⚡',ref:60,mg:.55,p:.002,lvl:0,food:0,mech:2,ev:1},{id:'rev',n:'Revisione periodica',ic:'📋',ref:80,mg:.45,p:.004,lvl:0,food:0,mech:3});
/* ---------- stima del traffico da OpenStreetMap ---------- */
function trafficEstimate(m,road){
 const laneF=m.lanes>=4?1.35:m.lanes===3?1.2:m.lanes===2?1:m.lanes===1?.85:1,ms=m.ms||0,spF=ms>=110?1.1:ms>=80?1.05:ms>=50?1:ms>0?.85:1;
 const dens=clamp((m.bld||0)/500,0,1),densF=road==='hwy'?1:.8+.35*dens,amF=1+.18*clamp((m.am||0)/25,0,1),jF=1+((m.jn||0)>0?.08:0);
 return Math.round(clamp(laneF*spF*densF*amF*jF,.6,1.6)*100)/100}
async function detectRoad(lat,lng){
 const key=lat.toFixed(4)+','+lng.toFixed(4);if(RD_CACHE[key])return RD_CACHE[key];
 try{const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),12000),P=lat+','+lng;
  const q='[out:json][timeout:15];way(around:40,'+P+')["highway"];out tags 20;nwr(around:900,'+P+')["place"~"^(city|town|suburb|quarter|neighbourhood)$"];out tags 2;nwr(around:500,'+P+')["building"];out count;nwr(around:600,'+P+')["amenity"~"^(restaurant|cafe|fast_food|supermarket|school|hospital|marketplace|bank)$"];out count;node(around:150,'+P+')["highway"~"^(motorway_junction|traffic_signals)$"];out count;';
  const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:'data='+encodeURIComponent(q),headers:{'Content-Type':'application/x-www-form-urlencoded'},signal:ctl.signal});clearTimeout(to);
  const j=await r.json(),els=j.elements||[],ways=els.filter(e=>e.tags&&e.tags.highway&&RD_RANK.includes(e.tags.highway)),town=els.some(e=>e.tags&&e.tags.place),cn=els.filter(e=>e.type==='count').map(e=>+(e.tags&&e.tags.total)||0);
  if(!ways.length)return null;
  ways.sort((a,b)=>RD_RANK.indexOf(a.tags.highway)-RD_RANK.indexOf(b.tags.highway));const w=ways[0],h=w.tags.highway.replace('_link',''),nm=w.tags.ref||w.tags.name||'';
  let road,why;
  if(h==='motorway'){road='hwy';why='Autostrada'}else if(h==='trunk'){road=town?'urban':'main';why='Superstrada'}
  else if(h==='primary'||h==='secondary'){road=town?'urban':'main';why=h==='primary'?'Strada principale':'Strada secondaria'}else{road=town?'urban':'rural';why='Strada locale'}
  const meta={lanes:+w.tags.lanes||0,ms:parseInt(w.tags.maxspeed)||0,bld:cn[0]||0,am:cn[1]||0,jn:cn[2]||0},tm0=trafficEstimate(meta,road),tt=await ttFlow(lat,lng),tm=tt?Math.round(clamp(tm0*tt.f,.6,1.8)*100)/100:tm0;
  const det=[meta.lanes?meta.lanes+' corsie':'',meta.ms?'limite '+meta.ms:'','~'+meta.bld+' edifici',meta.am+' attività entro 600 m',meta.jn?'incrocio vicino':'',tt?'TomTom: '+tt.txt:''].filter(Boolean).join(', ');
  return RD_CACHE[key]={road,tm,label:why+(nm?' '+nm:'')+(town&&road==='urban'?' in centro abitato':''),det}}
 catch(e){return null}}
const tmTxt=r=>' Traffico stimato: '+(r.tm>=1?'+':'')+Math.round((r.tm-1)*100)+'% rispetto alla strada tipo ('+r.det+').';
async function autoRoadW(lat,lng){
 const col=document.querySelector('[data-a=wroad]');if(!col)return;const box=col.parentElement;let n=document.getElementById('wroadnote');
 if(!n){n=document.createElement('p');n.id='wroadnote';n.className='muted';box.after(n)}n.textContent='Riconosco la strada e stimo il traffico…';
 const r=await detectRoad(lat,lng);if(W.lat!==lat)return;
 if(!r){W.tm=1;n.textContent='Strada non riconosciuta (serve internet): scegli tu il tipo.';return}
 W.road=r.road;W.tm=r.tm;document.querySelectorAll('[data-a=wroad]').forEach(b=>b.classList.toggle('sel',b.dataset.id===W.road));n.textContent='📍 OpenStreetMap: '+r.label+' → '+ROAD[r.road].n+'.'+tmTxt(r)}
async function autoRoadBuy(lat,lng){
 const n=document.getElementById('nb-roadnote');if(n)n.textContent='Riconosco la strada e stimo il traffico…';
 const r=await detectRoad(lat,lng),s=document.getElementById('nb-road');if(!s||!n)return;
 if(!r){window.NB_TM=1;n.textContent='Strada non riconosciuta (serve internet): scegli tu il tipo.';return}
 window.NB_TM=r.tm;s.value=r.road;if(s.onchange)s.onchange();n.textContent='📍 OpenStreetMap: '+r.label+' → '+ROAD[r.road].n+'.'+tmTxt(r)}
/* ---------- report: parco veicoli e orari ---------- */
function mixRow(cc,y){const f=fleet(cc,y*525600),c=C[cc],r=1-f.ev-c.lpg-c.cng;return[['Benzina',(1-f.ds)*r,'#4cd685'],['Diesel',f.ds*r,'#ffb21a'],['GPL/metano',c.lpg+c.cng,'#9aa7b5'],['Elettriche',f.ev,'#3cc8e8']]}
function fleetCard(st){
 const cc=st.cc,yr=(G.t||0)/525600,rows=[0,1,3,5].map(a=>{const m=mixRow(cc,yr+a);return`<div class="fl"><span>${a?'Tra '+a+' '+(a===1?'anno':'anni'):'Oggi'}</span><div class="flb">${m.map(x=>`<i title="${x[0]} ${Math.round(x[1]*100)}%" style="width:${x[1]*100}%;background:${x[2]}"></i>`).join('')}</div><em>${Math.round(m[3][1]*100)}% EV</em></div>`}).join('');
 return card('Parco veicoli: '+esc(C[cc].n),`<p class="muted">Quota di auto per alimentazione che si fermano a fare il pieno. Le elettriche crescono ogni anno e tolgono clienti a benzina e diesel. I camion sono un segmento a parte e servono solo con erogatori HGV.</p>${rows}<div class="row wrap"><span class="chip"><i class="dot" style="background:#4cd685"></i>Benzina</span><span class="chip"><i class="dot" style="background:#ffb21a"></i>Diesel</span><span class="chip"><i class="dot" style="background:#9aa7b5"></i>GPL/metano</span><span class="chip"><i class="dot" style="background:#3cc8e8"></i>Elettriche</span></div>`)}
function hoursCard(){
 const W_=300,H_=120,pts=a=>a.map((v,i)=>(i*(W_-10)/23+5).toFixed(1)+','+(H_-8-v*(H_-16)).toFixed(1)).join(' '),ser=[['Auto',PROF,'#ffb21a'],['Camion',TPROF,'#9aa7b5'],['Elettriche',EPROF,'#3cc8e8']];
 return card('Orari: quando passa ogni tipo di veicolo',`<svg viewBox="0 0 ${W_} ${H_+14}" style="width:100%;max-width:640px">${[0,6,12,18,23].map(h=>`<text x="${(h*(W_-10)/23+5).toFixed(0)}" y="${H_+11}" fill="#8c9aab" font-size="8" text-anchor="middle">${h}:00</text>`).join('')}${ser.map(s=>`<polyline fill="none" stroke="${s[2]}" stroke-width="2" points="${pts(s[1])}"/>`).join('')}</svg>
 <div class="row wrap">${ser.map(s=>`<span class="chip"><i class="dot" style="background:${s[2]}"></i>${s[0]}</span>`).join('')}</div>
 <p class="muted">Auto: picchi al mattino (7–9) e alla sera (17–19), con più traffico nel fine settimana sulle strade extraurbane e in estate. Camion: lavorano di giorno e di notte, quasi spariscono la domenica. Elettriche: pausa pranzo e sera, e di più nel weekend. Le notti sono quasi vuote per tutti.</p>`)}
{const b=PAN.rep;PAN.rep=()=>{const dd=(G.rep||[]).slice(-RP.n),kwh=dd.reduce((a,x)=>a+(x.kwh||0),0),n=dd.reduce((a,x)=>a+(x.evN||0),0);
 return b()+(kwh>0?card('Ricarica elettrica nel periodo',`<div class="grid3"><div class="kpi"><small>Energia erogata</small><b>${num(kwh)} kWh</b></div><div class="kpi"><small>Ricariche</small><b>${num(n)}</b></div><div class="kpi"><small>Media per ricarica</small><b>${n?num(kwh/n,1):0} kWh</b></div></div>`):'')+fleetCard(activeSt())+hoursCard()}}
