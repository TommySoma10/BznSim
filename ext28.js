/* ---------- ext28: domanda per singolo carburante, temperatura, previsioni e meteo ----------
   Quote delle varianti per Paese: ordini di grandezza ricordati, NON verificati su statistiche ufficiali.
   p98/p100 = quota sulla benzina, dp/db10/hvo = quota sul gasolio. */
const MIXV={def:{p98:.08,p100:.01,dp:.09,db10:.005,hvo:.003},
 IT:{p98:.015,p100:.025,dp:.10,db10:.001,hvo:.02},DE:{p98:.04,p100:.02,dp:.05,db10:.005,hvo:.006},FR:{p98:.18,p100:.005,dp:.07,db10:.02,hvo:.004},
 ES:{p98:.08,p100:.005,dp:.14,db10:.002,hvo:.01},PT:{p98:.08,p100:.003,dp:.12,db10:.002,hvo:.004},GB:{p98:.09,p100:.005,dp:.06,db10:.001,hvo:.003},
 BE:{p98:.16,p100:.01,dp:.07,db10:.005,hvo:.006},NL:{p98:.10,p100:.02,dp:.05,db10:.003,hvo:.03},LU:{p98:.15,p100:.01,dp:.06,db10:.005,hvo:.004},
 CH:{p98:.14,p100:.02,dp:.10,db10:.002,hvo:.006},AT:{p98:.04,p100:.03,dp:.08,db10:.002,hvo:.01},PL:{p98:.08,p100:.01,dp:.08,db10:.001,hvo:.002},
 SE:{p98:.08,p100:.005,dp:.04,db10:.002,hvo:.10},FI:{p98:.18,p100:.003,dp:.06,db10:.002,hvo:.05},DK:{p98:.03,p100:.02,dp:.05,db10:.002,hvo:.015},
 NO:{p98:.07,p100:.003,dp:.04,db10:.002,hvo:.03},GR:{p98:.02,p100:.07,dp:.08,db10:.001,hvo:.002},HR:{p98:.02,p100:.06,dp:.08,db10:.001,hvo:.002},SI:{p98:.02,p100:.07,dp:.07,db10:.001,hvo:.003}};
const mixVar=cc=>MIXV[cc]||MIXV.def;
/* chi non trova il suo carburante: quota che ripiega su un'altra pompa della stessa stazione (gli altri vanno altrove) */
const SPILL=[['b100','b98',.7],['b100','b95',.45],['b98','b95',.65],['b95','b98',.2],['dp','d',.9],['db10','d',.95],['hvo','d',.75],['d','dp',.25],['lpg','b95',.12],['cng','b95',.08]];
const DEMN=.93;   /* riallinea il volume totale: prima chi non trovava la variante era perso del tutto */
const GSEA=[.94,.95,.99,1,1.01,1.02,1.04,1.05,1.01,1,.98,1.01],DSEA=[.97,.98,1,1,1.01,1.01,1.01,.98,1.01,1.01,1,.98];
const SOUTH=['IT','ES','FR','PT','GR','HR','MT','CY'];
const famOf=k=>k==='hvo'?'dsl':finfo(k).fam;

/* ---- temperatura e previsioni ---- */
const wxLat=cc=>{for(const s of G.stations)if(s.cc===cc)return s.lat;return C[cc].cities[0].lat};
function wxNorm(cc){const la=Math.abs(wxLat(cc)),d=(G.t/1440+dateOf(0).getUTCMonth()*30.4)%365;return 30-.38*la-(3.5+.15*la)*Math.cos((d-20)/365*2*Math.PI)}
function wxTemp(cc){const a=(G.wxA||{})[cc]||0,k=(G.wx||{})[cc];let t=wxNorm(cc)+a;if(k==='heat')t=Math.max(t+4,30);else if(k==='snow')t=Math.min(t-2,0);else if(k==='rain')t-=1.5;else if(k==='fog')t-=1;return Math.round(t)}
wxRoll=(o=>function(cc,lat,prev){G.wxN=G.wxN||{};G.wxS=G.wxS||{};const k=G.wxN[cc]||o(cc,lat,prev);const nx=G.wxN[cc]=o(cc,lat,k);
 G.wxS[cc]=Math.random()<.85?nx:o(cc,lat,null);return k})(wxRoll);
dailyExt=(o=>function(){if(G&&G.stations){G.wxP=Object.assign({},G.wx);G.wxA=G.wxA||{};const seen={};
  for(const s of G.stations)if(!seen[s.cc]){seen[s.cc]=1;G.wxA[s.cc]=clamp((G.wxA[s.cc]||0)*.75+2.2*gauss(),-9,9)}pxRefDay()}
 return o.apply(this,arguments)})(dailyExt);
const wxOf=st=>(G.wx||{})[st.cc]||'sun';
const wkEnd=()=>dowOf(G.t)>=5;

/* ---- quanto pesa il tempo ---- */
function wxCar(st,fam){const k=wxOf(st),T=wxTemp(st.cc);let f=1;
 if(fam==='gas'||fam==='lpg'||fam==='cng')f*=1+.003*clamp(8-T,0,20)+.004*clamp(T-26,0,12);else f*=1+.002*clamp(5-T,0,20)+.003*clamp(T-26,0,12);
 if(wkEnd()&&st.road!=='urban')f*={sun:1.06,heat:1.09,rain:.92,snow:.85,fog:.96}[k]||1;else if(st.road==='urban'&&k==='rain')f*=1.05;
 const nx=(G.wxS||{})[st.cc];if(nx==='snow'&&k!=='snow')f*=1.12;   /* corsa al pieno prima della neve */
 return f}
const wxShop=st=>({heat:1.2,rain:.94,snow:.85,fog:.97}[wxOf(st)]||1);
const wxWash=st=>{const k=wxOf(st),p=(G.wxP||{})[st.cc];if(k==='rain')return .25;if(k==='snow')return .15;return p==='rain'||p==='snow'?1.9:1};
shopSale=(o=>function(st,d,x){return o.call(this,st,d,(x||1)*wxShop(st))})(shopSale);
function truckDem(st){const m=dateOf(G.t).getUTCMonth(),k=wxOf(st);let f=.92;if(m===7)f*=SOUTH.includes(st.cc)?.76:.92;else if(m===11)f*=.93;else if(m===0)f*=.95;if(k==='snow')f*=.78;return f*lzOf(st).z.trk}

/* ---- sensibilità al livello generale dei prezzi: se il pieno costa più del solito si gira un po' meno ---- */
function pxRefDay(){G.pxr=G.pxr||{};const seen={};for(const s of G.stations){if(seen[s.cc])continue;seen[s.cc]=1;const r=G.pxr[s.cc]=G.pxr[s.cc]||{};for(const k of['b95','d']){const a=avgComp(s,k);r[k]=r[k]?r[k]*.985+a*.015:a}}}
function pxLevel(st,k){const b=famOf(k)==='gas'?'b95':famOf(k)==='dsl'?'d':null,r=b&&G.pxr&&G.pxr[st.cc]&&G.pxr[st.cc][b];return r?clamp(Math.pow(avgComp(st,b)/r,-.3),.85,1.15):1}

/* ---- domanda del singolo carburante in questa stazione ---- */
function premShift(st,k,base){ /* premium troppo caro rispetto alla base (più di quanto fanno i concorrenti): parte dei clienti scende di gamma */
 const P=st.prices[k],B=st.prices[base];if(!P||!B)return 1;const g=(P/B)/(avgComp(st,k)/avgComp(st,base))-1;return clamp(Math.exp(-6*g),.35,1.6)}
function fuelMix(st,k){const has=x=>st.fuels.some(f=>cmpKey(f)===x);let v=stMix(st,k);
 const base=k==='b98'||k==='b100'?'b95':k==='dp'||k==='hvo'?'d':null;
 if(base&&has(base))v*=premShift(st,k,base);
 for(const [from,to,q] of SPILL){if(to!==k||from===k)continue;if(has(from)){if((from==='b98'||from==='b100')&&k==='b95'||(from==='dp'||from==='hvo')&&k==='d')v+=stMix(st,from)*(1-premShift(st,from,k))}
  else{if(from==='b100'&&k==='b95'&&has('b98'))continue;v+=stMix(st,from)*q}}
 return Math.max(0,v)}
function fuelToday(st,k){const fam=famOf(k),m=dateOf(G.t).getUTCMonth();return(fam==='gas'||fam==='lpg'?GSEA:fam==='dsl'?DSEA:[1,1,1,1,1,1,1,1,1,1,1,1])[m]*wxCar(st,fam)*pxLevel(st,k)}
function fuelDem(st,k){return fuelMix(st,k)*fuelToday(st,k)*DEMN*(typeof rpFuel==='function'?rpFuel(st,k):1)}

/* ---- scheda ---- */
const pcS=v=>{const p=Math.round((v-1)*100);return`<span class="${p>0?'pos':p<0?'neg':'muted'}">${p>0?'+':''}${p}%</span>`};
function demCard(){const st=activeSt();if(!st||!st.fuels.length)return'';const k=wxOf(st),T=wxTemp(st.cc),nx=(G.wxS||{})[st.cc];
 const rows=st.fuels.map(f=>{const kk=cmpKey(f),av=avgComp(st,kk),P=st.prices[f],gap=(P-av)*100,y=(st.last&&st.last.L||{})[f]||0;
  return`<tr><td>${esc(finfo(f).n)}</td><td class="r">${(fuelMix(st,kk)*DEMN*100).toFixed(1).replace('.',',')}%</td><td class="r">${pcS(fuelToday(st,kk))}</td><td class="r ${gap>0?'neg':'pos'}">${gap>0?'+':''}${gap.toFixed(1).replace('.',',')} c</td><td class="r">${Math.round((st.shares[f]||0)*100)}%</td><td class="r">${num(y)}</td></tr>`}).join('');
 const miss=['b98','b100','dp','hvo','lpg','cng'].filter(x=>FU[x]&&!st.fuels.some(f=>cmpKey(f)===x)).map(x=>{const lost=stMix(st,x)*(1-SPILL.filter(s=>s[0]===x&&st.fuels.some(f=>cmpKey(f)===s[1])).reduce((a,s)=>Math.max(a,s[2]),0));return[FU[x].n,lost]}).filter(x=>x[1]>.004).sort((a,b)=>b[1]-a[1]).slice(0,4);
 return card('Domanda per carburante',`<p>${WX[k][0]} <b>${WX[k][1]}, ${T} °C</b> a ${esc(st.name)}${nx?` · domani: ${WX[nx][0]} ${WX[nx][1].toLowerCase()} <small class="muted">(previsione affidabile circa 9 volte su 10)</small>`:''}</p>${lzHtml(st)}
 <div class="scroll"><table class="tbl"><thead><tr><th>Carburante</th><th class="r">Clienti in zona</th><th class="r">Oggi</th><th class="r">Tu − media</th><th class="r">Tua quota</th><th class="r">Litri ieri</th></tr></thead><tbody>${rows}</tbody></table></div>
 ${miss.length?`<p class="muted">Clienti che oggi perdi perché non hai: ${miss.map(x=>esc(x[0])+' ('+(x[1]*100).toFixed(1).replace('.',',')+'%)').join(', ')}.</p>`:''}
 <p class="muted">«Oggi» somma stagione, temperatura, meteo, fine settimana e livello dei prezzi. Lavaggio oggi ${pcS(wxWash(st))}, negozio ${pcS(wxShop(st))}${st.truckRate?', camion '+pcS(truckDem(st)/.92):''}. Se il premium costa troppo rispetto alla base, i clienti scendono di gamma.</p>`)}
{const b=PAN.day;PAN.day=()=>demCard()+b()}
