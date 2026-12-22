/* ===== ext6: personale e orari, concorrenti reattivi, società (acquisizioni, borsa), grafica e suoni ===== */

/* ---------- personale e orari ---------- */
function hrEns(st){if(!st.hr)st.hr={cash:1,night:0,wage:1,hrs:'24'};return st.hr}
const hrNeed=st=>1+Math.floor((st.shop||0)/1.5)+((st.food||0)>0?1:0);
const hrNight=h=>h>=22||h<6;
function hrF(st){const hr=hrEns(st),h=hourOf(G.t);let f=1;const r=hr.cash/hrNeed(st);
 f*=r<1?.82+.18*r:1+.02*Math.min(1,r-1);f*=hr.wage<1?.97:hr.wage>1?1.03:1;
 if(hrNight(h)){if(hr.hrs==='day')f*=.25;else if(!hr.night)f*=.75}return f*(typeof difDem==='function'?difDem():1)*(typeof promoDem==='function'?promoDem(st,h):1)}
function hrShop(st){const hr=hrEns(st),h=hourOf(G.t);if(hrNight(h)&&(hr.hrs==='day'||!hr.night))return 0;const r=hr.cash/hrNeed(st);return r<1?.8+.2*r:1}
function hrDaily(){let c=0;for(const st of G.stations){const hr=hrEns(st),pi=C[st.cc].pi;
  const cost=(((hr.cash-1)*85+(hr.hrs==='24'?hr.night*80:0))*hr.wage+(hr.wage-1)*110)*pi;c+=cost;
  st.rep=clamp(st.rep+(hr.wage-1)*.4+(hr.hrs==='24'&&hr.night?.08:0),0,100)}
 if(c){G.cash-=c;G.fin.opex+=c}}
function hrCard(st){const hr=hrEns(st),need=hrNeed(st),pi=C[st.cc].pi;
 const stp=(k,l,v,mx,mn)=>`<div class="row wrap"><label style="min-width:9rem">${l}</label><button class="btn xs" data-a="hr" data-k="${k}" data-d="-1">−</button><b>${v}</b><button class="btn xs" data-a="hr" data-k="${k}" data-d="1">+</button></div>`;
 return card('Personale e orari',`<p class="muted">Un negozio come il tuo richiede almeno <b>${need}</b> addett${need>1?'i':'o'} alla cassa: con meno personale le code fanno perdere clienti, con più il servizio migliora appena. Chi lavora di notte costa ${Math.round(80*pi*hr.wage)} €/giorno; senza personale notturno il negozio chiude e i distributori vendono meno.</p>
 ${stp('cash','Addetti cassa',hr.cash)}${hr.hrs==='24'?stp('night','Personale notturno',hr.night):''}
 <div class="row wrap"><label style="min-width:9rem">Orario</label><select data-ch="hrh">${opt([['24','Aperto 24 ore'],['day','Solo 6–22 (di notte self‑service)']],hr.hrs)}</select></div>
 <div class="row wrap"><label style="min-width:9rem">Stipendi</label><select data-ch="hrw">${opt([['0.9','Bassi (−10%)'],['1','Standard'],['1.15','Alti (+15%)']],String(hr.wage))}</select><span class="muted">Stipendi alti migliorano reputazione e servizio.</span></div>`)}
ACT.hr=el=>{const st=activeSt(),hr=hrEns(st),k=el.dataset.k,d=+el.dataset.d;hr[k]=clamp(hr[k]+d,k==='cash'?1:0,k==='cash'?8:3);stRates(st);renderMain()};
CHG.hrh=el=>{const st=activeSt();hrEns(st).hrs=el.value;stRates(st);renderMain()};
CHG.hrw=el=>{const st=activeSt();hrEns(st).wage=+el.value;stRates(st);renderMain()};
{const b=PAN.serv;PAN.serv=()=>b()+hrCard(activeSt())}

/* ---------- concorrenti reattivi ---------- */
const RXL=()=>[{war:.03,c0:.004,c1:.01,promo:.002},{war:.08,c0:.006,c1:.015,promo:.004},{war:.2,c0:.01,c1:.025,promo:.01}][G.rxLvl==null?1:G.rxLvl];
function dailyComp(){
 for(const st of G.stations){if(!st.comps||!st.comps.length)continue;let mine=0,avg=0,n=0;
  for(const f of st.fuels){const a=avgComp(st,cmpKey(f));if(a&&st.prices[f]){mine+=st.prices[f];avg+=a;n++}}
  if(!n)continue;const rel=mine/avg;
  for(const o of st.comps){if(!o.rx)o.rx={d:0,cut:0};
   if(o.rx.d>0){for(const g in o.px)o.px[g]=Math.round((o.px[g]-o.rx.cut)*1000)/1000;o.rx.d--;if(o.rx.d<=0)o.rx={d:0,cut:0}}
   else if(rel<.975&&Math.random()<RXL().war){o.rx={d:rint(3,6),cut:rnd(RXL().c0,RXL().c1)};if(G.mode==='station')note('⚔️ '+o.n+' abbassa i prezzi per risponderti','warn')}
   else if(Math.random()<RXL().promo){o.rx={d:2,cut:.03};if(G.mode==='station')note('🏷️ '+o.n+' lancia una promozione','warn')}}}}

/* ---------- società: acquisizioni e borsa ---------- */
const ACQP=.8e6,ACQD=210;
function ipoDivs(){const I=G.ipo;return I?I.divs:0}
function corpDaily(){
 if(G.mode!=='magnate')return;
 if(G.acqN)G.cash+=G.acqN*ACQD*(1+.1*gauss()),G.fin.other+=G.acqN*ACQD;
 const I=G.ipo;if(I){const nw=netWorth();I.px+=(nw/I.sh-I.px)*.12+I.px*.012*gauss();I.px=Math.max(1,I.px);I.h.push(+I.px.toFixed(2));if(I.h.length>400)I.h.shift();
  if(dateOf(G.t).getUTCDate()===2){const hs=G.fin.hist,lp=hs.length?hs[hs.length-1].profit:0,dv=Math.max(0,lp)*I.pct/100;if(dv>0){G.cash-=dv;G.fin.other-=dv;I.divs+=dv;note('💸 Dividendi agli azionisti: '+eurM(dv),'')}}}}
function ipoCard(){const nw=netWorth(),I=G.ipo;
 if(!I)return card('Borsa',`<p class="muted">Quota la compagnia: incassi capitale dagli investitori (meno il 4% di commissioni) e cedi una quota degli utili mensili come dividendi. Serve un patrimonio di almeno 50 M€ (oggi ${eurM(nw)}).</p><div class="row wrap"><select id="ipop">${opt([['15','Cedi il 15%'],['25','Cedi il 25%'],['40','Cedi il 40%']],'25')}</select><button class="btn pri sm" data-a="ipo" ${nw<5e7?'disabled':''}>Quota in borsa</button></div>`);
 const cost=I.px*I.sh*I.pct/100*1.1;
 return card('Borsa',`<div class="kpis"><div class="kpi"><small>Prezzo azione</small><b>€${I.px.toFixed(2)}</b></div><div class="kpi"><small>Capitalizzazione</small><b>${eurM(I.px*I.sh)}</b></div><div class="kpi"><small>Quota ceduta</small><b>${I.pct}%</b></div><div class="kpi"><small>Dividendi pagati</small><b>${eurM(I.divs)}</b></div></div><canvas id="ipoCv" class="chart"></canvas><button class="btn sm warn" data-a="buyback" ${G.cash<cost?'disabled':''}>Riacquista le azioni · ${eurM(cost)}</button>`)}
ACT.ipo=()=>{const nw=netWorth(),pct=+$('#ipop').value;if(nw<5e7)return;ask('Quotare la compagnia cedendo il '+pct+'% degli utili?',()=>{const sh=nw/50;G.ipo={pct,sh,px:50,h:[50],divs:0};const r=nw*pct/100*.96;G.cash+=r;note('📈 Quotazione completata: raccolti '+eurM(r),'ok');renderMain()},{yes:'Quota'})};
ACT.buyback=()=>{const I=G.ipo;if(!I)return;const c=I.px*I.sh*I.pct/100*1.1;if(G.cash<c){toast('Cassa insufficiente','warn');return}ask('Riacquistare tutte le azioni per '+eurM(c)+' e uscire dalla borsa?',()=>{G.cash-=c;G.ipo=null;note('Hai ritirato la compagnia dalla borsa','ok');renderMain()},{yes:'Riacquista'})};
ACT.acq=el=>{const i=+el.dataset.i,p=+el.dataset.p,r=RIVALS[i],v=Math.round(G.rv[r[0]]),n=Math.round(v*p/100),c=n*ACQP;
 if(G.cash<c){toast('Cassa insufficiente','warn');return}
 ask('Rilevare '+num(n)+' stazioni di '+r[0]+' per '+eurM(c)+'? Daranno circa '+eurM(n*ACQD)+' al giorno di utile e contano nella classifica.',()=>{G.cash-=c;G.rv[r[0]]=Math.max(100,G.rv[r[0]]-n);G.acqN=(G.acqN||0)+n;note('🏛️ Acquisite '+num(n)+' stazioni di '+r[0],'ok');renderMain()},{yes:'Acquista'})};
PAN.corp=()=>{
 rvInit();
 const rows=RIVALS.map((r,i)=>{const v=Math.round(G.rv[r[0]]);return`<tr class="sl-it"><td>${esc(r[0])}</td><td class="r">${num(v)}</td>${[5,10,25].map(p=>{const n=Math.round(v*p/100),c=n*ACQP;return`<td class="r"><button class="btn xs" data-a="acq" data-i="${i}" data-p="${p}" ${G.cash<c?'disabled':''}>${p}% · ${num(n)} staz.<br>${eurM(c)}</button></td>`}).join('')}</tr>`}).join('');
 return card('Acquisizioni',`<p class="muted">Puoi rilevare una parte della rete di un concorrente (circa ${eurM(ACQP)} per stazione). Le stazioni acquisite rendono ogni giorno e contano nella classifica. Rete acquisita finora: <b>${num(G.acqN||0)}</b> stazioni (≈ ${eurM((G.acqN||0)*ACQD)} al giorno).</p><div class="scroll"><table class="tbl"><thead><tr><th>Compagnia</th><th class="r">Stazioni</th><th class="r">5%</th><th class="r">10%</th><th class="r">25%</th></tr></thead><tbody>${rows}</tbody></table></div>`)+ipoCard()};
{const ap=afterPanel;afterPanel=function(t){ap(t);if(t==='corp'&&G.ipo)lineChart($('#ipoCv'),G.ipo.h.slice(-150),'#3cc8e8',v=>'€'+v.toFixed(0))}}

/* ---------- grafica: pedoni, lavaggio, tramonto ---------- */
function gfxExtra(ctx,st){
 const t=performance.now(),h=(G.tf/60)%24,hr=hrEns(st),open=!hrNight(Math.floor(h))||(hr.hrs==='24'&&hr.night>0);
 ctx.save();
 if((h>=17&&h<19.5)||(h>=6&&h<8)){ctx.fillStyle='rgba(255,140,60,.07)';ctx.fillRect(0,120,AW,AH)}
 if(open){const n=Math.min(5,1+(st.shop||0)+(st.food?1:0));
  for(let i=0;i<n;i++){const ph=((t/9000+i/n)%1),d=ph<.5?ph*2:(1-ph)*2,x0=136+i*20,y0=120,x1=x0+(i%2?-1:1)*(18+i*12),y1=168+((i*37)%52),x=x0+(x1-x0)*d,y=y0+(y1-y0)*d;
   if(ph<.02&&G.speed<=3)sfx('door');
   ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(x,y+5,5,2,0,0,6.3);ctx.fill();
   ctx.fillStyle=['#e8b4a0','#c98f6a','#f2d0b0'][i%3];ctx.beginPath();ctx.arc(x,y-7,3.2,0,6.3);ctx.fill();
   ctx.fillStyle=['#3a6ea5','#c0392b','#2e8b57','#7d5ba6','#d4a017'][i%5];rr(ctx,x-3.5,y-4,7,9,3);ctx.fill()}}
 if(st.wash>0){const shopW=300+st.shop*60,wx=shopW+56,ww=Math.min(210,AW-wx-200);
  if(ww>60&&(t/7000)%1<.55){const a=t/110;ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=3;
   for(const c of[.3,.7]){const cx=wx+ww*c,cy=68;ctx.beginPath();for(let k=0;k<6;k++){const an=a+k*Math.PI/3;ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(an)*11,cy+Math.sin(an)*11)}ctx.stroke()}
   ctx.fillStyle='rgba(140,200,255,.8)';for(let i=0;i<10;i++){const x=wx+8+((i*37+t*.05)%(ww-16)),y=44+((i*23+t*.09)%52);ctx.fillRect(x,y,1.6,4)}}}
 ctx.restore()}
