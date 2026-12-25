/* ---------- ext32: ogni distributore ha la sua zona; la rete del magnate vive ----------
   La zona decide quali carburanti si chiedono, in quali giorni e in quale stagione. Moltiplicatori di gioco, NON statistiche ufficiali.
   Il totale resta quello del Paese: la zona sposta la richiesta da un carburante all'altro. w=[feriali, sabato, domenica], s=estate. */
const LZ={centro:{ic:'🏙️',n:'Centro città',m:{b95:1.25,b98:1.4,b100:1.7,d:.65,dp:.9,lpg:.9,cng:1,hvo:1.1},w:[1.08,.95,.65],s:.85,trk:.2},
 resid:{ic:'🏘️',n:'Quartiere residenziale',m:{b95:1.15,b98:.95,b100:.9,d:.82,dp:.8,lpg:1.25,cng:1.2},w:[1,1.1,.9],s:.9,trk:.3},
 comm:{ic:'🛍️',n:'Zona commerciale',m:{b95:1.08,b98:.8,b100:.8,d:.92,dp:.8,lpg:1.2,cng:1.1},w:[.92,1.35,1.05],s:.98,trk:.6},
 ind:{ic:'🏭',n:'Zona industriale',m:{b95:.72,b98:.7,b100:.6,d:1.35,db10:1.4,dp:1.2,hvo:1.5,lpg:.9,cng:1.1},w:[1.18,.7,.4],s:.9,trk:1.5},
 logi:{ic:'📦',n:'Polo logistico',m:{b95:.55,b98:.5,b100:.4,d:1.55,db10:1.6,dp:1.3,hvo:2.2,lpg:.7,cng:1.3},w:[1.15,.8,.45],s:.97,trk:2.2},
 tur:{ic:'🏖️',n:'Zona turistica',m:{b95:1.2,b98:1.3,b100:1.4,d:.82,dp:1,lpg:.95,cng:.7},w:[.9,1.25,1.25],s:1.65,trk:.5},
 agri:{ic:'🚜',n:'Zona agricola',m:{b95:.8,b98:.55,b100:.4,d:1.35,db10:1.2,dp:.7,lpg:1.15,cng:.6,hvo:.8},w:[1.05,1,.75],s:1.1,trk:1},
 mont:{ic:'⛰️',n:'Zona di montagna',m:{b95:.92,b98:1.1,b100:1,d:1.15,dp:1.4,lpg:.7,cng:.4},w:[.85,1.3,1.3],s:1.2,trk:.7},
 pend:{ic:'🚗',n:'Strada dei pendolari',m:{b95:1,b98:.8,b100:.8,d:1.02,dp:.9,lpg:1.15,cng:1.1},w:[1.12,.85,.65],s:.88,trk:.9},
 long:{ic:'🛣️',n:'Lunga percorrenza',m:{b95:.8,b98:1.25,b100:1.2,d:1.22,dp:1.4,db10:1,hvo:1.3,lpg:.85,cng:.8},w:[.95,1.1,1.2],s:1.25,trk:1.2},
 conf:{ic:'🛂',n:'Vicino al confine',m:{b95:.95,b98:1.1,b100:1,d:1.12,dp:1.1,hvo:1.1,lpg:.8,cng:.7},w:[.95,1.2,1.1],s:1.15,trk:1.4}};
const LZR={urban:[['centro',.3],['resid',.4],['comm',.3]],main:[['pend',.3],['comm',.22],['ind',.25],['tur',.13],['logi',.1]],hwy:[['long',.62],['logi',.2],['tur',.1],['conf',.08]],rural:[['agri',.5],['tur',.18],['mont',.17],['resid',.15]]};
const LZG={gas:['b95','b98','b100'],dsl:['d','db10','dp','hvo'],alt:['lpg','cng']},lzG=k=>LZG.gas.includes(k)?'gas':LZG.dsl.includes(k)?'dsl':'alt';
function lzType(cc,lat,lng,road,elev){if(elev>700&&road!=='hwy')return'mont';let r=hs('lz'+(+lat).toFixed(3)+(+lng).toFixed(3)+road);for(const [k,p] of LZR[road]||LZR.main){r-=p;if(r<=0)return k}return(LZR[road]||LZR.main)[0][0]}
/* differenze regionali conosciute a grandi linee: metano in Emilia-Romagna e Marche, più GPL al Centro, più gasolio al Sud e nelle isole */
function lzReg(cc,lat,lng,k){let f=1;if(cc==='IT'){if(k==='cng')f*=lat>43&&lat<45.2&&lng>9.3&&lng<13.9?2.1:lat<41||lng<9.8&&lat<42?.35:.8;if(k==='lpg')f*=lat>41.5&&lat<45?1.2:.9;if(lat<41.3)f*=lzG(k)==='dsl'?1.1:k==='b98'||k==='b100'?.7:1}
 const c=C[cc].cities[0],km=Math.hypot(lat-c.lat,(lng-c.lng)*Math.cos(lat*Math.PI/180))*111;if((k==='b98'||k==='b100'||k==='dp')&&km<20)f*=1.25;return f}
function lzOf(st){const id=st.road+(+st.lat).toFixed(3);if(!st.lz||st.lz.id!==id)st.lz={id,t:lzType(st.cc,st.lat,st.lng,st.road,st.elev),d:{gas:0,dsl:0,alt:0,pr:0}};return{t:st.lz.t,z:LZ[st.lz.t]||LZ.pend,d:st.lz.d}}
const MIXK=['b95','b98','b100','d','db10','dp','hvo','lpg','cng'];
function lzMul(st,k){const o=lzOf(st),own=.88+.24*hs('lm'+st.id+k);return(o.z.m[k]||1)*own*lzReg(st.cc,st.lat,st.lng,k)*Math.exp(o.d[lzG(k)]+(k==='b98'||k==='b100'||k==='dp'?o.d.pr:0))*Math.max(.3,1+eff('mx',st.cc,k)+eff('mx',st.cc,lzG(k)))}
function stMix(st,k){const b=mixShare(st.cc,k);if(!MIXK.includes(k)||!b)return b;lzOf(st);const key=Math.floor(G.t/60)+'|'+G.M.eff.length+'|'+st.lz.t+'|'+st.lat;let c=LZC.get(st);
 if(!c||c.key!==key){let a=0,w=0;const v={};for(const x of MIXK){const m=mixShare(st.cc,x);a+=m;w+=v[x]=m*lzMul(st,x)}for(const x in v)v[x]*=a/w;c={key,v};LZC.set(st,c)}return c.v[k]}
const LZC=new WeakMap();
function lzVol(st){const z=lzOf(st).z,dw=dowOf(G.t),m=dateOf(G.t).getUTCMonth(),avg=(z.w[0]*5+z.w[1]+z.w[2])/7,w=(dw===5?z.w[1]:dw===6?z.w[2]:z.w[0])/avg;
 const s=m===6||m===7?z.s:m===5||m===8?(1+z.s)/2:1,ys=(2*z.s+(1+z.s)+8)/12;return w*(1+(s/ys-1)*(st.lat>=0?1:-1))}
const lzTop=(cc,lat,lng,t)=>MIXK.map(k=>[k,(LZ[t].m[k]||1)*lzReg(cc,lat,lng,k)]).filter(x=>mixShare(cc,x[0])>.008).sort((a,b)=>b[1]-a[1]);
function lzLine(cc,lat,lng,road){const t=lzType(cc,lat,lng,road,0),T=lzTop(cc,lat,lng,t);return LZ[t].ic+' '+LZ[t].n+': qui chiedono soprattutto '+T.slice(0,2).map(x=>FU[x[0]].n).join(' e ')+', poco '+FU[T[T.length-1][0]].n}
function lzHtml(st){const o=lzOf(st),T=MIXK.map(k=>[k,stMix(st,k)/Math.max(1e-6,mixShare(st.cc,k))]).filter(x=>mixShare(st.cc,x[0])>.008).sort((a,b)=>b[1]-a[1]),f=x=>esc(FU[x[0]].n)+' '+pcS(x[1]);
 return`<p>${o.z.ic} <b>${o.z.n}</b> · rispetto alla media del Paese: ${T.slice(0,3).map(f).join(', ')}, ${T.slice(-2).map(f).join(', ')}. ${o.z.w[2]<.7?'La domenica è quasi vuota.':o.z.w[1]>1.2?'Lavora di più nel fine settimana.':''}${o.z.s>1.3?' In estate esplode.':''}</p>`}
/* la zona cambia piano, e ogni tanto di colpo */
const LZCH={ind:['logi','Nella zona industriale apre un grande polo logistico: più gasolio e camion'],pend:['comm','Apre un centro commerciale: più benzina e più sabato'],agri:['tur','Nascono agriturismi e villaggi: arrivano i turisti'],resid:['centro','Il quartiere è diventato alla moda: più benzina e premium'],comm:['resid','Il centro commerciale chiude e lascia il posto alle case'],logi:['ind','Il polo logistico si ridimensiona: meno camion'],tur:['resid','La località perde turisti: restano i residenti'],centro:['comm','Il centro diventa pedonale e pieno di negozi: meno auto diesel']};
function lzDaily(){for(const st of G.stations){LZC.delete(st);const o=lzOf(st),d=st.lz.d;for(const k in d)d[k]=clamp(d[k]*.985+.018*gauss(),-.35,.35);
  if(Math.random()<.0007&&LZCH[o.t]){const [n,m]=LZCH[o.t];st.lz.t=n;const t='🏗️ '+st.name+': '+m;aiLog(st,m,'',0);note(t,'news')}}}

/* ---- notizie che spostano la richiesta da un carburante all'altro ---- */
EVENTS.push(
 {n:'Stop ai vecchi diesel nelle città',t:'I blocchi del traffico colpiscono il gasolio: chi può passa alla benzina o al GPL.',e:[{k:'mx',cc:'?',fam:'dsl',v:-.22,tot:35},{k:'mx',cc:'?',fam:'alt',v:.25,tot:35}]},
 {n:'Incentivi alle auto a gas',t:'Conversioni GPL e metano a prezzo scontato: officine piene.',e:[{k:'mx',cc:'?',fam:'alt',v:.45,tot:60}]},
 {n:'Boom del lavoro da casa',t:'Meno pendolari, più consegne a domicilio: cala la benzina, tiene il gasolio.',e:[{k:'mx',cc:'?',fam:'gas',v:-.12,tot:30},{k:'dem',cc:'?',v:-.04,tot:30}]},
 {n:'Test: i premium fanno bene al motore',t:'Una prova su una rivista spinge i carburanti premium.',e:[{k:'mx',cc:'?',fam:'b98',v:.5,tot:30},{k:'mx',cc:'?',fam:'b100',v:.5,tot:30},{k:'mx',cc:'?',fam:'dp',v:.4,tot:30}]},
 {n:'Le famiglie tagliano le spese',t:'Il premium resta alla pompa: si torna al carburante base.',e:[{k:'mx',cc:'?',fam:'b98',v:-.4,tot:40},{k:'mx',cc:'?',fam:'b100',v:-.4,tot:40},{k:'mx',cc:'?',fam:'dp',v:-.35,tot:40}]},
 {n:'Campagna del raccolto',t:'Trattori e camion al lavoro giorno e notte: gasolio richiestissimo.',e:[{k:'mx',cc:'?',fam:'dsl',v:.2,tot:25}],only:'summer'},
 {n:'Le aziende passano all\'HVO',t:'Le flotte cercano gasolio rinnovabile per i loro bilanci ambientali.',e:[{k:'mx',cc:'?',fam:'hvo',v:1.2,tot:60}]});

/* ---- magnate: mosse nazionali dei rivali ---- */
const ndCc=()=>{const a=[...new Set(G.stations.map(s=>s.cc))];return a[rint(0,a.length-1)]};
const ndSts=cc=>G.stations.filter(s=>s.cc===cc);
function ndBrand(cc){const n={};for(const s of ndSts(cc))for(const o of s.comps)if(o.b!=='white')n[o.b]=(n[o.b]||0)+1;const k=Object.keys(n);return k.length?k[rint(0,k.length-1)]:null}
function ndRival(){if(G.mode!=='magnate'||Math.random()>.035)return;const cc=ndCc(),b=ndBrand(cc);if(!b)return;const N=(BR[b]||{n:b}).n,t=rint(0,2);
 for(const s of ndSts(cc))for(const o of s.comps)if(o.b===b){if(t===0){o.aj=(o.aj||0)-.02;o.now=1}else if(t===1)aiCamp(o,1.14,21,'una campagna nazionale');else{o.aj=(o.aj||0)+.018;o.now=1}}
 note(['📉 '+N+' taglia i prezzi in tutta la rete ('+C[cc].n+')','🎁 '+N+' lancia una campagna premi nazionale ('+C[cc].n+')','📈 '+N+' alza i listini ('+C[cc].n+'): c\'è spazio per il margine'][t],t===2?'ok':'warn')}
const ndAdd=(cc,f,d,n)=>{for(const s of ndSts(cc))locAdd(s,f,d,n)};
const ndRef=()=>G.sites.filter(s=>s.type==='refinery'&&!(s.down>0));
const ndStop=(s,d)=>{s.down=d;s.revU=null;s.turn=0};
const ndN=x=>ndSts(x.cc).length*dcPi(x);
Object.assign(DCS,{
 naz:{ic:'⚔️',cd:75,n:'Attacco nazionale di un rivale',m:'magnate',ok:st=>!!ndBrand(st.cc),mk:st=>({cc:st.cc,b:ndBrand(st.cc)}),t:x=>`${esc((BR[x.b]||{n:x.b}).n)} vuole le tue quote in ${esc(C[x.cc].n)}: tre settimane di prezzi stracciati contro le tue ${ndSts(x.cc).length} stazioni.`,
  o:x=>{const hit=k=>{for(const s of ndSts(x.cc))for(const o of s.comps)if(o.b===x.b){o.aj=(o.aj||0)-.03*k;o.now=1;aiCamp(o,1+.12*k,21,'l\'attacco nazionale')}};return[
   ['Rispondi: −3 c/L per 10 giorni',()=>{hit(.5);const dy=dayOf(G.t);G.promos=G.promos||[];for(const s of ndSts(x.cc))G.promos.push({type:'fuel',val:3,s:dy,e:dy+10,h1:0,h2:24,all:0,st:s.id});return'Il rivale si ferma a metà, ma il tuo margine soffre'}],
   ['Punta su pubblicità e servizi · '+eurM(1800*ndN(x)),()=>rpPay(1800*ndN(x))?(hit(1),ndAdd(x.cc,1.1,21,'campagna nazionale'),'I clienti fedeli restano con te'):0],['Lascia sfogare',()=>(hit(1),'Il rivale ti toglie clienti per tre settimane')]]}},
 rete:{ic:'🏪',n:'Una stazione rivale in vendita',m:'magnate',ok:()=>1,mk:st=>{const c=C[st.cc].cities[rint(0,C[st.cc].cities.length-1)],road=['urban','main','hwy','rural'][rint(0,3)];const x=pumNear(st.cc,c.lat,c.lng,road,road==='hwy'?35:12);return{cc:st.cc,lat:x?x.lat:c.lat+rnd(-.06,.06),lng:x?x.lng:c.lng+rnd(-.06,.06),osm:x&&x.id,pb:x&&x.brand,road,nm:x?x.addr:c.n,p:Math.round(ROAD[road].cost*C[st.cc].pi*rnd(.62,.8))}},
  t:x=>`Un rivale in difficoltà svende un impianto ${x.pb?esc(x.pb)+' ':''}a ${esc(x.nm)} (${ROAD[x.road].n.toLowerCase()}) sotto il prezzo di mercato. ${esc(lzLine(x.cc,x.lat,x.lng,x.road))}.`,
  o:x=>[['Compra · '+eurM(x.p),()=>{if(G.cash<x.p)return 0;G.cash-=x.p;const r=buyStationFree({name:'Stazione '+x.nm+' '+(G.stations.length+1),cc:x.cc,lat:x.lat,lng:x.lng,road:x.road,osm:x.osm});const s=G.stations[G.stations.length-1];G.cash+=s.val;s.val=x.p;if(x.osm){s.osm=x.osm;s.addr=x.nm;s.was=x.pb}return s.name+' è tua'}],['Passa',()=>'L\'ha comprata un altro']]},
 flotN:{ic:'🚚',n:'Corriere nazionale cerca fornitore',m:'magnate',ok:()=>1,mk:st=>({cc:st.cc}),t:x=>`Un grande corriere vuole un'unica rete in ${esc(C[x.cc].n)} per 90 giorni e chiede un contributo per i lettori delle sue carte.`,
  o:x=>[['Accetta · '+eurM(1300*ndN(x)),()=>rpPay(1300*ndN(x))?(ndAdd(x.cc,1.07,90,'corriere nazionale'),'Furgoni in arrivo per 90 giorni'):0],['Rifiuta',()=>(ndAdd(x.cc,.985,90,'corriere dai rivali'),'Il corriere firma con un rivale')]]},
 raff:{ic:'🏭',cd:150,n:'Vibrazioni in raffineria',m:'magnate',ok:()=>ndRef().length>0,mk:()=>({r:ndRef()[0].id}),t:x=>`I tecnici di ${esc((siteById(x.r)||{name:'raffineria'}).name)} sentono vibrazioni anomale. Fermarsi un giorno ora o tirare avanti?`,
  o:x=>[['Ferma un giorno',()=>{const s=siteById(x.r);if(s)ndStop(s,1);return'Fermata breve, problema risolto'}],['Tira avanti',()=>{const s=siteById(x.r);if(s&&Math.random()<.4){ndStop(s,5);const c=s.val*.012;G.cash-=c;G.fin.opex+=c;return'Guasto grave: ferma 5 giorni e '+eurM(c)+' di riparazioni'}return'Falso allarme, si continua a produrre'}]]},
 sind:{ic:'✊',cd:180,n:'Vertenza in raffineria',m:'magnate',ok:()=>ndRef().length>0,mk:()=>({r:ndRef()[0].id}),t:x=>`Gli operai di ${esc((siteById(x.r)||{name:'raffineria'}).name)} chiedono un aumento e minacciano lo sciopero.`,
  o:x=>{const s=siteById(x.r),c=s?s.val*.006:1e5;return[['Accordo · '+eurM(c),()=>rpPay(c)?(dcRep(1),'Accordo firmato'):0],['Tieni duro',()=>{if(s&&Math.random()<.5){ndStop(s,3);dcRep(-1.5);return'Sciopero: raffineria ferma 3 giorni'}return'La protesta rientra da sola'}]]}},
 extra:{ic:'🏛️',cd:240,n:'Tassa sugli extraprofitti',m:'magnate',ok:st=>G.cash>2e6,mk:st=>({cc:st.cc}),t:x=>`Il governo (${esc(C[x.cc].n)}) discute una tassa straordinaria sulle compagnie petrolifere.`,
  o:()=>[['Investi in rinnovabili per evitarla · '+eurM(G.cash*.006),()=>rpPay(G.cash*.006)?(dcRep(2),'La norma ti esclude e l\'opinione pubblica apprezza'):0],['Aspetta il voto',()=>{if(Math.random()<.5){const t=G.cash*.015;G.cash-=t;G.fin.other-=t;return'Tassa approvata: paghi '+eurM(t)}return'La tassa salta in aula'}]]},
 hack:{ic:'🖥️',cd:90,n:'Attacco ai sistemi di pagamento',m:'magnate',ok:()=>1,mk:()=>({}),t:()=>'La sicurezza informatica vede tentativi di accesso ai pagamenti di tutta la rete.',
  o:()=>[['Aggiorna tutto · '+eurM(900*piAny()*G.stations.length),()=>rpPay(900*piAny()*G.stations.length)?'Sistemi protetti':0],['Spegni i pagamenti a distanza per un giorno',()=>{for(const s of G.stations)locAdd(s,.8,1,'pagamenti limitati');return'Un giorno zoppo, ma sicuro'}],['Ignora',()=>{if(Math.random()<.45){for(const s of G.stations)locAdd(s,.5,3,'casse bloccate');dcRep(-3);return'Casse bloccate in tutta la rete per 3 giorni'}return'I tentativi si fermano'}]]},
 green:{ic:'🌱',n:'Le flotte chiedono HVO',m:'magnate',ok:()=>1,mk:st=>({cc:st.cc}),t:x=>`Le aziende in ${esc(C[x.cc].n)} vogliono gasolio rinnovabile. Una campagna dedicata farebbe crescere la richiesta di HVO.`,
  o:x=>[['Lancia la campagna · '+eurM(700*ndN(x)),()=>rpPay(700*ndN(x))?(G.M.eff.push({k:'mx',cc:x.cc,fam:'hvo',v:1.5,tot:120,left:120}),dcRep(1),'Richiesta di HVO in forte crescita: attivalo dove manca'):0],['Non ora',()=>'Se ne occuperà qualcun altro']]}});
dailyExt=(o=>function(){if(G&&G.stations&&G.stations.length){lzDaily();ndRival()}return o.apply(this,arguments)})(dailyExt);
