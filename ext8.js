/* ===== ext8: additivi (laboratorio e benzinaio), gasolio invernale e alpino, quota reale ===== */

/* ---------- qualità dei prodotti con più additivi (saturano: dosi alte non rendono di più) ---------- */
function qualityScore(fam,P,add){add=add||{};const c=x=>clamp(x,0,1);let a=0;
 for(const k in ADD){const A=ADD[k];if(!A.fams.includes(fam)||!A.w[fam])continue;a+=A.w[fam]*(1-Math.exp(-(add[k]||0)/A.ref))}
 if(fam==='gas')return c(.5*c((P.ron-95)/8)+.15*(1-c(P.bz))+a);
 return c(.45*c((P.cn-51)/14)+a)}

/* ---------- additivi da benzinaio: prodotti da banco ---------- */
SHOP.push(
 {id:'ad_inj',n:'Additivo pulizia iniettori',ic:'🧴',ref:12,mg:.45,p:.004,lvl:1,food:0},
 {id:'ad_oct',n:'Additivo booster ottani',ic:'🏁',ref:14,mg:.45,p:.002,lvl:1,food:0},
 {id:'ad_dsl',n:'Additivo antigelo diesel',ic:'❄️',ref:11,mg:.45,p:.003,lvl:1,food:0},
 {id:'ad_dpf',n:'Pulizia filtro antiparticolato',ic:'🧪',ref:19,mg:.42,p:.0018,lvl:2,food:0},
 {id:'ad_wat',n:'Additivo antiacqua / antimuffa',ic:'💧',ref:9,mg:.48,p:.0025,lvl:1,food:0});

/* ---------- carburante "premium con additivi" per tutta la stazione ---------- */
const ADDL=[{n:'Nessuno',c:0,f:0},{n:'Base — detergente',c:.003,f:.06},{n:'Plus — detergente, antiattrito e protezione',c:.007,f:.12},{n:'Top — pacchetto completo',c:.012,f:.18}];
const addCostL=(st,fam,f)=>(fam==='gas'||fam==='dsl')?((typeof adLvlC==='function'?adLvlC(st,f):(st.addLvl?ADDL[st.addLvl].c:0))+(typeof difCostL==='function'?difCostL():0)+(typeof regCostL==='function'?regCostL(st,fam):0)+(typeof calL==='function'?calL(st.cc,fam):0)):0;
function addCard(st){const l=st.addLvl||0;
 return card('Additivazione dei carburanti',`<p class="muted">Aggiungi additivi a benzina e diesel: più clienti (e fedeli) ma un costo in più al litro, che paghi su ogni litro venduto.</p>
 <div class="row wrap"><select data-ch="addl">${opt(ADDL.map((x,i)=>[String(i),x.n+(x.c?' · +'+x.c.toFixed(3).replace('.',',')+' €/L · richiamo +'+Math.round(x.f*100)+'%':'')]),String(l))}</select></div>
 <p class="muted">Gli additivi da banco (pulizia iniettori, antigelo, booster ottani…) li gestisci nella sezione negozio qui sotto.</p>`)}
CHG.addl=el=>{const st=activeSt();st.addLvl=+el.value;stRates(st);renderMain()};
{const b=PAN.serv;PAN.serv=()=>addCard(activeSt())+b()}

/* ---------- stagionalità del gasolio ---------- */
const winterNow=t=>{const m=dateOf(t).getUTCMonth();return m>=10||m<=2};
const southSt=st=>st.lat<38||st.cc==='MT'||st.cc==='CY';
const winterSt=st=>winterNow(G.t)&&!southSt(st);
const dslWin=cc=>winterNow(G.t)&&cc!=='MT'&&cc!=='CY'?.03:0;
const dslPrem=(st,f)=>(G.mode==='station'&&finfo(f).cx)?(finfo(f).addCost||0):f==='da'?.04:((f==='d'||f==='dp')&&winterSt(st)?.012:0);
function dslLabel(st){if(!st)return'';return winterSt(st)?' (invernale)':''}
/* soglie di quota per paese (m) */
const THR_COLD=['AT','CH','DE','CZ','SK','PL','SI','LI','LU'],THR_MILD=['ES','PT','GR','CY','MT','HR','BG','AL','MK','ME','RS','TR'];
const thrOf=cc=>THR_COLD.includes(cc)?1000:THR_MILD.includes(cc)?1400:1200;
const ALP_REG=[{n:'Valle d\'Aosta',b:[45.45,45.99,6.8,7.95]},{n:'Trentino-Alto Adige',b:[45.65,47.1,10.35,12.5]}];
/* ripiego offline: località alpine note (lat, lng, quota m, raggio km) */
const HIGH_PTS=[[45.0,6.88,2035,12],[46.54,10.14,1816,12],[46.54,12.14,1224,14],[46.23,10.83,1522,12],[46.47,10.37,1225,12],[45.93,7.63,2050,12],[45.79,6.97,1224,12],[45.92,6.87,1035,12],[45.45,6.98,1850,14],[46.02,7.75,1608,12],[46.5,9.84,1822,12],[46.8,9.84,1560,12],[46.97,11.0,1377,12],[47.01,10.29,1377,12],[42.55,1.58,1023,14],[42.54,1.73,2080,10],[37.09,-3.39,2100,12],[44.13,10.6,1388,12],[41.85,14.08,1236,12],[46.1,7.1,1500,14],[46.62,8.6,1450,14],[46.65,11.15,1300,14]];
function elevFallback(st){let e=300;for(const p of HIGH_PTS)if(dist(st,{lat:p[0],lng:p[1]})<=p[3])e=Math.max(e,p[2]);return e}
function elevInit(st){
 if(st.elev==null){st.elev=elevFallback(st);st.elevSrc='stima'}
 alpAuto(st);
 if(typeof fetch==='function'&&st.elevSrc!=='reale')elevFetch(st)}
async function elevFetch(st){
 try{const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),8000);
  const r=await fetch('https://api.open-meteo.com/v1/elevation?latitude='+st.lat+'&longitude='+st.lng,{signal:ctl.signal});clearTimeout(to);
  const j=await r.json();if(j&&j.elevation&&j.elevation.length&&isFinite(j.elevation[0])){st.elev=Math.round(j.elevation[0]);st.elevSrc='reale';if(!st.alpR){st.alpR=1;alpAuto(st)}if(typeof stRates==='function')stRates(st);return true}}
 catch(e){}return false}
function regionOf(st){for(const r of ALP_REG)if(st.lat>=r.b[0]&&st.lat<=r.b[1]&&st.lng>=r.b[2]&&st.lng<=r.b[3])return r.n;return''}
function alpineZone(st){const el=st.elev==null?elevFallback(st):st.elev;return el>=thrOf(st.cc)||st.lat>=58||!!regionOf(st)}
/* stagione alpina: 1 da metà novembre a metà marzo, con transizione di due settimane */
function alpA(t){const d=dateOf(t),x=d.getUTCMonth()*31+d.getUTCDate();
 if(x>=325||x<=77)return 1;if(x>=311)return(x-311)/14;if(x>=77&&x<=93)return 1-(x-77)/16;return 0}
function altF(st){
 const r=st.rates,hasD=st.fuels.includes('d'),hasA=st.fuels.includes('da');st.alpLost=0;
 {const lb=typeof lpBoost==='function'?lpBoost(st):0;if(lb)for(const k in r)r[k]*=1+lb*lpFuelK(st,k)}
 // additivazione: più richiamo
 for(const k in r){const fm=finfo(k).fam;if(fm==='gas'||fm==='dsl'){const l=adLvl(st,k);if(l)r[k]*=1+ADDL[l].f}}
 const rd=(r.d||0)+(r.da||0);
 if(!hasD&&!hasA)return;
 const a=alpineZone(st)?alpA(G.t):0;
 if(hasD&&hasA){r.d=rd*(1-a);r.da=rd*a}
 else if(hasD){r.d=rd*(1-a);st.alpLost=rd*a}
 if(r.dp&&a>0){st.alpLost+=r.dp*a;r.dp*=(1-a)}}
function altHour(st){if(st.alpLost>.01){st.day.lost+=st.alpLost;st.rep=clamp(st.rep-Math.min(.3,st.alpLost*.004),0,100)}}
function seasonNotes(){
 if(!G||!G.stations||!G.stations.length)return;const d=dateOf(G.t),m=d.getUTCMonth(),dd=d.getUTCDate();
 const mag=G.mode==='magnate';
 if(m===10&&dd===1){note('❄️ Da oggi i fornitori consegnano gasolio invernale (tranne nel sud, dove resta quello normale)','');
  const miss=G.stations.filter(st=>alpineZone(st)&&!st.fuels.includes('da'));
  if(miss.length)note('🏔️ '+(mag?miss.length+' stazioni in zona alpina':miss[0].name)+': da metà novembre il gasolio normale non si vende più, serve il Diesel alpino','warn')}
 if(m===10&&dd===15){const miss=G.stations.filter(st=>alpineZone(st)&&!st.fuels.includes('da'));
  if(miss.length)note('🏔️ Inizia la stagione alpina: '+(mag?miss.length+' stazioni':miss[0].name)+' senza Diesel alpino stanno perdendo clienti','warn')}
 if(m===3&&dd===1)note('☀️ Tornano le consegne di gasolio estivo','')}
function altCard(st){
 const el=st.elev==null?elevFallback(st):st.elev,thr=thrOf(st.cc),zone=alpineZone(st),reg=regionOf(st),a=zone?alpA(G.t):0,has=st.fuels.includes('da');
 const why=reg?reg:st.lat>=58?'latitudine nordica':el>=thr?'quota oltre '+num(thr)+' m':'';
 let msg;
 if(zone){msg=a>=1?(has?'È piena stagione alpina: vendi Diesel alpino.':'⚠️ È piena stagione alpina e non hai il Diesel alpino: i clienti diesel non comprano il gasolio normale.'):a>0?'Transizione verso la stagione alpina: parte della domanda passa già all\'alpino.':'Stagione alpina da metà novembre a metà marzo.'+(has?'':' Aggiungi il Diesel alpino prima di novembre.')}
 else msg=winterSt(st)?'Questo inverno ricevi gasolio invernale (costa circa 1,2 c€/L in più).':southSt(st)?'Zona meridionale: tutto l\'anno gasolio normale.':'Fuori stagione: gasolio estivo.';
 return card('Gasolio stagionale e quota',`<p>📍 Quota: <b>${num(el)} m</b> <span class="muted">(${st.elevSrc==='reale'?'dato reale dal servizio di altimetria':'stima: non ancora verificata online'})</span> · Zona alpina: <b>${zone?'sì':'no'}</b>${why?' <span class="muted">('+why+')</span>':''}</p><p class="muted">${msg}</p>
 <div class="row wrap">${st.elevSrc==='reale'?'':'<button class="btn sm" data-a="elev">Verifica la quota online</button>'}${!has&&zone?'<span class="muted">Aggiungilo da «Aggiungi un carburante».</span>':''}</div>`)}
ACT.elev=async()=>{const st=activeSt();toast('Controllo la quota…','');const ok=await elevFetch(st);toast(ok?'Quota verificata: '+num(st.elev)+' m':'Servizio di altimetria non raggiungibile: resta la stima',ok?'ok':'warn');renderMain()};
{const b=PAN.serb;PAN.serb=()=>b()+altCard(activeSt())}
/* aggiunta automatica del Diesel alpino alle stazioni nuove in zona alpina */
function alpAuto(st){
 if(!st.fuels||!st.fuels.includes('d')||st.fuels.includes('da')||!alpineZone(st))return;
 addFuel(st,'da',.35);stRates(st);note('🏔️ '+st.name+': zona alpina, ho aggiunto il Diesel alpino (da metà novembre a metà marzo sostituisce il gasolio normale)','ok')}
