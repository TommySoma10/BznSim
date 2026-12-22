/* ---------- ext24: logistica propria (autocisterne e navi cisterna) ----------
   Prima i trasporti si pagavano solo a tariffa esterna (€/L per 100 km). Ora il magnate può comprare mezzi propri:
   costo fisso al giorno (autista, assicurazione, manutenzione) + costo a viaggio (carburante, usura); capacità limitata al giorno.
   Quando i mezzi propri sono pieni, il resto viaggia a tariffa esterna. Vale per: consegne dai depositi alle stazioni, consegne alle affiliate,
   spedizioni fra siti con camion o nave. */
const LOGV={truck:{n:'Autocisterna',ic:'🚚',cap:30000,price:190000,fix:130,km:.95,out:(d)=>.0105*d/100+.003,unit:'L'},
 ship:{n:'Nave cisterna costiera',ic:'🚢',cap:6e6,price:18e6,fix:9000,km:30,out:(d)=>.0035*d/100+.002,unit:'L'}};
const LOGSELL=.6,LOGBOOK=.7;   /* rivendita al 60% del prezzo; valore a patrimonio 70% */
function logS(){G.lg=G.lg||{truck:0,ship:0,day:-1,used:{truck:0,ship:0},st:{ownL:0,outL:0,saved:0,fix:0}};
 const dy=dayOf(G.t);if(G.lg.day!==dy){G.lg.day=dy;G.lg.used={truck:0,ship:0}}return G.lg}
const logOwns=m=>!!LOGV[m]&&logS()[m]>0;
/* viaggi possibili in un giorno su d km */
function logTrips(m,d){return m==='truck'?Math.max(1,Math.floor(10/(2*d/60+1.5))):1/(2*d/450+1)}
function logFree(m,d){const s=logS(),n=s[m]||0;if(!n)return 0;return Math.max(0,n*LOGV[m].cap*logTrips(m,d)-s.used[m])}
/* costo a viaggio dei mezzi propri per portare 'own' litri: il giro (andata e ritorno) costa 2·d·€/km e i carichi di più consegne si consolidano: si paga in proporzione ai litri */
const logTripCost=(m,d,own)=>own/LOGV[m].cap*2*d*LOGV[m].km;
/* €/L per spostare L litri per d km oggi; commit=1 registra l'uso. Senza mezzi propri o a capacità esaurita: tariffa esterna */
function logRate(m,d,L,commit){const V=LOGV[m];if(!V)return 0;L=Math.max(1,L);const out=V.out(d);let own=Math.min(L,logFree(m,d));if(own>0&&logTripCost(m,d,own)>own*out)own=0;
 if(own<=0){if(commit)logS().st.outL+=L;return out}
 const cost=logTripCost(m,d,own)+(L-own)*out;if(commit)logBook(m,d,own,L-own);return cost/L}
function logBook(m,d,own,rest){const s=logS(),V=LOGV[m];s.used[m]+=own;s.st.ownL+=own;s.st.outL+=rest;s.st.saved+=own*V.out(d)-logTripCost(m,d,own)}
const V0=m=>LOGV[m];
function logCommit(m,d,L){if(!LOGV[m]||!logOwns(m))return;let own=Math.min(L,logFree(m,d));if(own>0&&logTripCost(m,d,own)>own*V0(m).out(d))own=0;if(own<=0)return;logBook(m,d,own,L-own)}
function logDaily(){if(G.mode!=='magnate')return;const s=logS();let f=0;for(const m in LOGV)f+=(s[m]||0)*LOGV[m].fix;if(f>0){G.cash-=f;G.fin.opex+=f;s.st.fix+=f}}
{const o=dailyMag;dailyMag=function(){const r=o.apply(this,arguments);logDaily();return r}}
{const o=sitesWorth;sitesWorth=function(){let v=o.apply(this,arguments);if(G.lg)for(const m in LOGV)v+=(G.lg[m]||0)*LOGV[m].price*LOGBOOK;return v}}
ACT.logbuy=el=>{const m=el.dataset.m,n=+el.dataset.n||1,V=LOGV[m];if(!V)return;const c=V.price*n;if(G.cash<c)return toast('Servono '+eurM(c),'warn');
 G.cash-=c;logS()[m]+=n;note('🚚 Acquistat'+(n>1?'i ':'o ')+n+' × '+V.n.toLowerCase(),'ok');renderMain()};
ACT.logsell=el=>{const m=el.dataset.m,V=LOGV[m],s=logS();if(!V||s[m]<1)return;s[m]--;G.cash+=V.price*LOGSELL;note('Venduto 1 × '+V.n.toLowerCase()+' ('+eurM(V.price*LOGSELL)+')','');renderMain()};
function logCard(){const s=logS(),st=s.st;const rows=Object.keys(LOGV).map(m=>{const V=LOGV[m],n=s[m]||0,cap100=n*V.cap*logTrips(m,100);
  return`<tr><td>${V.ic} <b>${V.n}</b><br><small class="muted">${num(V.cap)} L · ${eur(V.fix)}/giorno ciascuna + ${V.km.toString().replace('.',',')} €/km</small></td><td class="r">${n}</td>
  <td class="r"><small class="muted">${n?num(cap100)+' L/giorno a 100 km':'—'}</small></td>
  <td class="r"><button class="btn xs" data-a="logbuy" data-m="${m}" data-n="1" ${G.cash<V.price?'disabled':''}>+1 · ${eurM(V.price)}</button>${m==='truck'?` <button class="btn xs" data-a="logbuy" data-m="${m}" data-n="5" ${G.cash<V.price*5?'disabled':''}>+5</button>`:''} <button class="btn xs" data-a="logsell" data-m="${m}" ${n<1?'disabled':''}>Vendi 1</button></td></tr>`}).join('');
 const tot=st.ownL+st.outL,fix=(s.truck||0)*LOGV.truck.fix+(s.ship||0)*LOGV.ship.fix;
 return card('Logistica propria',`<p class="muted">Oggi trasporti dai depositi alle stazioni e alle affiliate a tariffa esterna (circa ${num(LOGV.truck.out(100)*100,1)} c€/L per 100 km). Con mezzi tuoi paghi un costo fisso al giorno e meno al viaggio: conviene se li riempi. Quando sono pieni, il resto va a tariffa esterna.</p>
 <div class="scroll"><table class="tbl"><thead><tr><th>Mezzo</th><th class="r">Posseduti</th><th class="r">Capacità</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
 <p class="muted">Costi fissi: <b>${eur(fix)}/giorno</b> · trasportati con mezzi propri: <b>${tot?Math.round(st.ownL/tot*100):0}%</b> (${num(st.ownL)} L) · risparmio sul trasporto esterno: <b>${eurM(st.saved)}</b> · costi fissi pagati: <b>${eurM(st.fix)}</b> · bilancio: <b class="${st.saved-st.fix>=0?'pos':'neg'}">${eurM(st.saved-st.fix)}</b></p>`)}
{const b=PAN.cont;PAN.cont=()=>G.mode==='magnate'?b()+logCard():b()}
