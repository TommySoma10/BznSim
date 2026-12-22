/* ===== ext5: ricerca nelle schede, meteo, imprevisti e assicurazione, coda colonnine, TomTom ===== */

/* ---------- ricerca nelle schede lunghe ---------- */
const SQ={};
const QSEL='tbody tr,.rk2,.obj,.sl-it';
{const ap=afterPanel;afterPanel=function(t){ap(t);qsInit(t)}}
function qsInit(t){const m=$('#view-main');if(!m||t==='lab'||t==='mod'||t==='arcade')return;const n=m.querySelectorAll(QSEL).length;if(n<8)return;
 let b=document.getElementById('qs');if(!b){b=document.createElement('input');b.id='qs';b.type='search';b.placeholder='🔎 Cerca in questa scheda (nome, paese, carburante…)';b.className='qs';b.dataset.nokeep='1';m.prepend(b)}
 b.value=SQ[t]||'';qsApply()}
function qsApply(){const q=(SQ[TAB]||'').toLowerCase().trim(),m=$('#view-main');m.querySelectorAll(QSEL).forEach(r=>{r.hidden=!!q&&!r.textContent.toLowerCase().includes(q)})}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='qs'){SQ[TAB]=e.target.value;qsApply()}});

/* ---------- meteo ---------- */
const WX={sun:['☀️','Sereno',.01],rain:['🌧️','Pioggia',-.04],snow:['❄️','Neve',-.12],heat:['🔥','Caldo',.03],fog:['🌫️','Nebbia',-.03]};
function wxRoll(cc,lat,prev){
 if(prev&&Math.random()<.45)return prev;
 const mo=dateOf(G.t).getUTCMonth(),w=mo===11||mo<=1,s=mo>=5&&mo<=7,r=Math.random();
 if(w){if(lat>43&&r<.14)return'snow';if(r<.42)return'rain';if(r<.5)return'fog';return'sun'}
 if(s){if(r<(lat<46?.3:.2))return'heat';if(r<.42)return'rain';return'sun'}
 if(r<.27)return'rain';if(r<.32)return'fog';return'sun'}
const INC=[['Guasto a una pompa',300,1500],['Furto nel negozio',100,900],['Perdita da un serbatoio',500,3000],['Allagamento del piazzale',400,2500],['Vandalismo alla pensilina',150,1200]];
function dailyExt(){
 if(!G||!G.stations||!G.stations.length)return;
 const M=G.M;G.wx=G.wx||{};M.eff=M.eff.filter(e=>!e.w);const seen={};
 for(const st of G.stations)if(!seen[st.cc]){seen[st.cc]=st.lat}
 for(const cc in seen){const k=wxRoll(cc,seen[cc],G.wx[cc]);G.wx[cc]=k;M.eff.push({k:'dem',cc,v:WX[k][2],tot:1,left:1,w:1})}
 for(const cc in G.wx)if(!seen[cc])delete G.wx[cc];
 // imprevisti e assicurazione
 let tot=0,n=0,prem=0;
 for(const st of G.stations){const pi=C[st.cc].pi;
  if(G.ins)prem+=4*pi*(1+.25*st.pumps/2);
  if(Math.random()<.008){const i=INC[rint(0,INC.length-1)],cost=rnd(i[1],i[2])*pi,pay=G.ins?cost*.15:cost;tot+=pay;n++;st.rep=clamp(st.rep-1,0,100);
   if(G.mode==='station')note('⚠️ '+i[0]+': costo '+eurM(pay)+(G.ins?' (assicurazione ha coperto il resto)':''),'warn')}}
 if(prem){G.cash-=prem;G.fin.opex+=prem}
 if(tot){G.cash-=tot;G.fin.other-=tot;if(G.mode==='magnate')note('⚠️ '+n+' imprevisti oggi nella rete: '+eurM(tot),'warn')}
 if(typeof seasonNotes==='function')seasonNotes();if(typeof dailyLoy==='function')dailyLoy();if(typeof dailyGift==='function')dailyGift();if(typeof regDaily==='function')regDaily();if(typeof dailyBackup==='function')dailyBackup();if(typeof dailyAff==='function')dailyAff();if(typeof seaTick==='function')seaTick();if(typeof specDaily==='function')specDaily();if(typeof inspDaily==='function')inspDaily();if(typeof hr2Daily==='function')hr2Daily();if(typeof criDaily==='function')criDaily();if(typeof campTick==='function')campTick();if(typeof dailySeason==='function')dailySeason();if(typeof dailyComp==='function')dailyComp();if(typeof hrDaily==='function')hrDaily();if(typeof corpDaily==='function')corpDaily();
 for(const st of G.stations)stRates(st)}
function wxLine(){if(!G.wx)return'';const e=Object.keys(G.wx);if(!e.length)return'';return'<p class="muted">Meteo: '+e.slice(0,6).map(cc=>WX[G.wx[cc]][0]+' '+C[cc].n).join(' · ')+(e.length>6?' …':'')+'</p>'}
function wxDraw(ctx,st){
 const k=G.wx&&G.wx[st.cc];if(!k||k==='sun')return;const t=performance.now();ctx.save();
 if(k==='rain'){ctx.strokeStyle='rgba(170,200,235,.45)';ctx.lineWidth=1.4;ctx.beginPath();for(let i=0;i<90;i++){const x=(i*97+t*.25)%(AW+60)-30,y=(i*53+t*.7)%(AH-120)+120;ctx.moveTo(x,y);ctx.lineTo(x-5,y+14)}ctx.stroke()}
 else if(k==='snow'){ctx.fillStyle='rgba(255,255,255,.8)';for(let i=0;i<80;i++){const x=(i*89+Math.sin(t/900+i)*14+t*.03)%AW,y=(i*61+t*.08)%(AH-120)+120;ctx.beginPath();ctx.arc(x,y,2.2,0,6.3);ctx.fill()}}
 else if(k==='fog'){ctx.fillStyle='rgba(210,220,230,.22)';ctx.fillRect(0,120,AW,AH)}
 else if(k==='heat'){ctx.fillStyle='rgba(255,170,60,.07)';ctx.fillRect(0,120,AW,AH)}
 ctx.restore()}

/* ---------- colonnine: coda e lamentele ---------- */
function evWaitAdd(st){st.evwait=Math.min(3,(st.evwait||0)+1)}
function evExtra(ctx,st){
 if(!st.evc||!st.evc.length)return;
 if(st.evwait>0){ctx.save();ctx.fillStyle='rgba(8,12,16,.85)';rr(ctx,18,150,92,20,6);ctx.fill();ctx.fillStyle='#ffd24a';ctx.font='700 11px "Chakra Petch",Arial';ctx.textAlign='left';ctx.fillText('⏳ '+st.evwait+' in attesa',24,164);ctx.restore()}}
function evWaitTick(st){
 if(st.evwait>0&&Math.random()<.18){st.evwait--;floatTxt(60,170,'😠 coda troppo lunga','#ff8a6a')}
 if((st.evPx||.55)>.8&&Math.random()<.01)floatTxt(60,170,'💸 troppo caro','#ffb04a')}

/* ---------- TomTom (chiave facoltativa) ---------- */
const ttKey=()=>{try{return localStorage.getItem('bs_tt')||''}catch(e){return''}};
async function ttFlow(lat,lng){
 const k=ttKey();if(!k)return null;
 try{const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),8000);
  const r=await fetch('https://api.tomtom.com/traffic/services/4/flowSegmentData/absolute/10/json?point='+lat+','+lng+'&unit=KMPH&key='+encodeURIComponent(k),{signal:ctl.signal});clearTimeout(to);
  const j=(await r.json()).flowSegmentData;if(!j||!j.freeFlowSpeed)return null;
  const ratio=clamp(j.currentSpeed/j.freeFlowSpeed,.3,1.05),f=1+(1-ratio)*1.0+(j.freeFlowSpeed>=90?.05:0);
  return{f,txt:'velocità '+Math.round(j.currentSpeed)+' km/h su '+Math.round(j.freeFlowSpeed)+' a flusso libero'}}
 catch(e){return null}}
CHG.ttkey=el=>{try{localStorage.setItem('bs_tt',el.value.trim())}catch(e){}toast(el.value.trim()?'Chiave TomTom salvata':'Chiave TomTom rimossa','ok')};
CHG.insur=el=>{G.ins=el.checked};

/* ---------- pannello Giornata: meteo e opzioni ---------- */
{const b=PAN.day;PAN.day=()=>{
 const wx=G.wx?Object.keys(G.wx).map(cc=>`<span class="chip sl-it">${WX[G.wx[cc]][0]} ${esc(C[cc].n)} · ${WX[G.wx[cc]][1]} (${WX[G.wx[cc]][2]>=0?'+':''}${Math.round(WX[G.wx[cc]][2]*100)}% traffico)</span>`).join(' '):'';
 return b()+card('Meteo di oggi',wx?`<div class="row wrap">${wx}</div>`:'<p class="muted">Il meteo viene tirato a mezzanotte.</p>')+
 card('Assicurazione e dati',`<label class="row"><input type="checkbox" data-ch="insur" ${G.ins?'checked':''}> Assicurazione sugli imprevisti (guasti, furti, allagamenti): circa 4 € al giorno per stazione, rimborsa l'85% dei danni</label>
 <div class="row wrap"><label>Chiave TomTom (facoltativa)</label><input type="password" style="width:14rem" data-nokeep data-ch="ttkey" value="${esc(ttKey())}" placeholder="incolla qui la chiave"></div>
 <p class="muted">Con la chiave, la stima del traffico per una nuova stazione tiene conto anche della velocità reale rilevata da TomTom. Senza chiave resta la stima da OpenStreetMap.</p>`)}}
