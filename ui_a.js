/* ===== UI: schermate, procedura guidata, mappe, ciclo di gioco ===== */
const ACT={},CHG={};
const SPEEDS=[0,2.5,5,10,30,90],SPLBL=['⏸','▶','▶▶','▶▶▶','⏩','⏭'];
let W=null,TAB='arcade',MAPS={},LASTSAVE=0;
const TILES={
 voyager:{n:'Mappa chiara',u:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',a:'Esri, HERE, Garmin, © OpenStreetMap'},
 sat:{n:'Satellite',u:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',a:'Esri World Imagery'},
 osm:{n:'OpenStreetMap',u:'https://tile.openstreetmap.org/{z}/{x}/{y}.png',a:'© OpenStreetMap'},
 topo:{n:'Topografica',u:'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',a:'© OpenTopoMap, © OpenStreetMap',nz:17},
 esrit:{n:'Esri Topo',u:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',a:'Esri'},
 osmfr:{n:'OSM Francia',u:'https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png',a:'© OpenStreetMap France',nz:19},
 dark:{n:'Scura',u:'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',a:'Esri, HERE, Garmin',nz:16}};
function show(id){for(const s of $$('.screen'))s.hidden=s.id!==id}
function toast(msg,kind){if(kind==='quiet')return;const b=$('#toasts');if(!b)return;const d=document.createElement('div');d.className='toast '+(kind||'');d.textContent=msg;b.appendChild(d);d.onclick=()=>d.remove();const ph=document.body.classList.contains('phone')||innerWidth<700;while(b.children.length>(ph?2:5))b.firstChild.remove();setTimeout(()=>d.remove(),kind==='news'?(ph?6000:9000):(ph?3500:5000))}
function ask(msg,yes,opts){opts=opts||{};const m=$('#modal');m.hidden=false;m.innerHTML=`<div class="dlg"><p>${msg}</p><div class="row end"><button class="btn" data-a="mclose">${opts.no||'Annulla'}</button><button class="btn pri" data-a="myes">${opts.yes||'Conferma'}</button></div></div>`;ACT.myes=()=>{m.hidden=true;yes()};ACT.mclose=()=>{m.hidden=true}}
function info(html){const m=$('#modal');m.hidden=false;m.innerHTML=`<div class="dlg wide">${html}<div class="row end"><button class="btn pri" data-a="mclose">Chiudi</button></div></div>`;ACT.mclose=()=>{m.hidden=true}}
function msgRes(r){toast(r.m,r.ok?'ok':'warn');return r.ok}

/* ---------- mappe ---------- */
function initMap(id,center,zoom){
 if(typeof L==='undefined'){const e=document.getElementById(id);if(e)e.innerHTML='<div class="nomap"><b>Mappa non disponibile</b><br>La libreria cartografica non si è caricata (sei offline?). Il gioco funziona lo stesso: usa i pulsanti delle città.</div>';return null}
 const m=L.map(id,{zoomControl:true,attributionControl:true}).setView(center,zoom),base={};let first=null;
 for(const k in TILES){const t=TILES[k];const lay=L.tileLayer(t.u,{attribution:t.a,subdomains:t.sub||'abc',maxZoom:19,maxNativeZoom:t.nz||19,detectRetina:false});base[t.n]=lay;if(!first)first=lay;lay.on('tileerror',()=>{const e=document.getElementById(id);if(e&&!e.querySelector('.tilewarn')){const d=document.createElement('div');d.className='tilewarn';d.textContent='Tile della mappa non raggiungibili: controlla la connessione o cambia livello (in alto a destra). I marker funzionano comunque.';e.appendChild(d)}})}
 first.addTo(m);L.control.layers(base,null,{position:'topright'}).addTo(m);return m}
function pump(c){return L.divIcon({className:'',html:`<div class="mk" style="--c:${c}">⛽</div>`,iconSize:[34,34],iconAnchor:[17,17]})}
function pill(txt,c,own){return L.divIcon({className:'',html:`<div class="pill-mk ${own?'own':''}" style="--c:${c}">${txt}</div>`,iconSize:[78,26],iconAnchor:[39,13]})}
async function fetchReal(lat,lng){
 const q='[out:json][timeout:10];nwr(around:2500,'+lat+','+lng+')["amenity"="fuel"];out center 30;';
 try{const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),9000);
  const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:'data='+encodeURIComponent(q),headers:{'Content-Type':'application/x-www-form-urlencoded'},signal:ctl.signal});clearTimeout(to);
  const j=await r.json();const me={lat,lng};
  return(j.elements||[]).map(e=>({name:(e.tags&&(e.tags.name||e.tags.operator))||'',brand:(e.tags&&(e.tags.brand||e.tags.operator||e.tags.name))||'',lat:e.lat!=null?e.lat:e.center&&e.center.lat,lng:e.lon!=null?e.lon:e.center&&e.center.lon})).filter(x=>x.lat!=null&&dist(me,x)>.08).sort((a,b)=>dist(me,a)-dist(me,b)).slice(0,7)}
 catch(e){return[]}}

/* ---------- home ---------- */
function showHome(){
 if(G){G.speedPrev=G.speed}
 show('home');$('#continueBtn').hidden=!hasSave();$('#version').textContent='v1.0 · valori economici indicativi · prezzi del petrolio simulati'}
function ledTick(){const e=$('#ledrows');if(!e||$('#home').hidden)return;const a=[['Benzina 95',1.70+Math.random()*.06],['Diesel',1.62+Math.random()*.06],['GPL',.78+Math.random()*.04]];e.innerHTML=a.map(r=>`<div><span>${r[0]}</span><b>${r[1].toFixed(3).replace('.',',')}</b></div>`).join('')}

/* ---------- procedura guidata ---------- */
function startWizard(mode){
 const cc=(W&&W.cc)||'IT';
 W={mode,step:1,cc,lat:C[cc].cities[0].lat,lng:C[cc].cities[0].lng,road:'main',brand:'',fuels:['b95','d'],name:'',diff:'normal',pumps:[{t:'std',nz:2},{t:'std',nz:2}],all:false,real:null,
  co:{name:'',c1:'#e5322d',c2:'#ffffff',shape:'hex',sym:'',scen:'regional'}};
 const bs=brandsFor(cc);W.brand=bs[0]?bs[0].id:'white';show('wizard');renderWizard()}
function brandTile(b,sel){const l=logoOf(b);return`<button class="tile ${sel?'sel':''}" data-a="wbrand" data-id="${b.id}">${logoSVG(l,38)}<span><b>${esc(b.n)}</b><small>${b.id==='white'?'Prezzi bassi, nessun vincolo, fornitore a scelta':'Richiamo '+(b.pull>=1?'+':'')+Math.round((b.pull-1)*100)+'% · ricarico '+num(b.mk*100,1)+' c/L'}</small></span></button>`}
function renderWizard(){
 const w=W,box=$('#wbody'),mag=w.mode==='magnate';const steps=mag?['Sede e scenario','Identità','Avvio']:['Dove','Compagnia','Carburanti','Avvio'];
 $('#wsteps').innerHTML=steps.map((s,i)=>`<span class="${i+1===w.step?'on':i+1<w.step?'done':''}">${i+1}. ${s}</span>`).join('');
 let h='';
 const cOpts=Object.values(C).sort((a,b)=>a.n.localeCompare(b.n)).map(c=>`<option value="${c.code}" ${c.code===w.cc?'selected':''}>${esc(c.n)}</option>`).join('');
 if(!mag&&w.step===1){
  h=`<div class="split"><div class="side"><h2>Dove apri il tuo distributore?</h2>${addrBox()}<label>Paese</label><select id="wcc" data-ch="wcc">${cOpts}</select>
  <label>Città</label><div class="chips">${C[w.cc].cities.map((c,i)=>`<button class="btn sm" data-a="wcity" data-i="${i}">${esc(c.n)}</button>`).join('')}</div>
  <label>Tipo di strada</label><div class="col">${Object.keys(ROAD).map(k=>`<button class="tile ${w.road===k?'sel':''}" data-a="wroad" data-id="${k}"><span><b>${ROAD[k].n}</b><small>${ROAD[k].lbl} · ~${eurM(ROAD[k].cost*C[w.cc].pi)}</small></span></button>`).join('')}</div>
  <p class="muted" id="wreal">Clicca sulla mappa per scegliere il punto esatto. Se sei online cerco i distributori reali intorno.</p></div><div class="mapbox"><div id="wmap"></div></div></div>`}
 else if(!mag&&w.step===2){
  const bl=brandsFor(w.cc),all=Object.values(BR).filter(b=>!b.off&&!bl.includes(b));
  h=`<h2>Con chi lavori?</h2><p class="muted">Una compagnia ti dà richiamo e rifornimenti garantiti, ma ti lega ai suoi prezzi. La pompa bianca costa meno e sceglie ogni giorno il fornitore più conveniente.</p>
  <div class="tiles">${brandTile(WHITE,w.brand==='white')}${bl.map(b=>brandTile(b,w.brand===b.id)).join('')}</div>
  <div class="row"><button class="btn sm" data-a="wall">${w.all?'Nascondi':'Mostra'} le compagnie di altri paesi (${all.length})</button></div>
  ${w.all?`<div class="tiles">${all.map(b=>brandTile(b,w.brand===b.id)).join('')}</div>`:''}`}
 else if(!mag&&w.step===3){
  const fl=Object.values(FU);
  h=`<h2>Cosa eroghi?</h2><p class="muted">Ogni carburante richiede un serbatoio. Potrai aggiungerne altri più avanti.</p><div class="tiles">${fl.map(f=>`<button class="tile ${w.fuels.includes(f.id)?'sel':''}" data-a="wfuel" data-id="${f.id}"><i class="dot" style="background:${f.col}"></i><span><b>${esc(f.n)}</b><small>${f.fam==='gas'?'Benzina':f.fam==='dsl'?'Gasolio':f.fam==='lpg'?'GPL':f.fam==='cng'?'Metano (€/kg)':'Diesel rinnovabile'}</small></span></button>`).join('')}</div>
  <div class="grid2"><div><label>Nome della stazione</label><input id="wname" value="${esc(w.name)}" placeholder="es. Area di servizio Brianza Est" maxlength="40"></div>
  <div><label>Difficoltà</label><select id="wdiff" data-ch="wdiff"><option value="easy" ${w.diff==='easy'?'selected':''}>Facile — capitale €600.000</option><option value="normal" ${w.diff==='normal'?'selected':''}>Normale — capitale €400.000</option><option value="hard" ${w.diff==='hard'?'selected':''}>Difficile — capitale €280.000</option></select></div></div>${typeof pumpWiz==='function'?pumpWiz(w):''}`}
 else if(!mag){
  const st0=ROAD[w.road].cost*C[w.cc].pi+(typeof pumpWizCost==='function'?pumpWizCost(w):0),cash={easy:600e3,normal:400e3,hard:280e3}[w.diff],b=w.brand==='white'?WHITE:BR[w.brand];
  h=`<h2>Riepilogo</h2><div class="card"><div class="row">${logoSVG(logoOf(b),48)}<div><b>${esc(w.name||'Stazione '+C[w.cc].cities[0].n)}</b><br><span class="muted">${esc(b.n)} · ${ROAD[w.road].n} · ${esc(C[w.cc].n)}</span></div></div>
  <table class="tbl"><tr><td>Acquisto della stazione</td><td class="r">${eur(st0)}</td></tr><tr><td>Capitale iniziale</td><td class="r">${eur(cash)}</td></tr><tr><td><b>Cassa dopo l'acquisto</b></td><td class="r"><b>${eur(cash-st0)}</b></td></tr>
  <tr><td>Carburanti</td><td class="r">${w.fuels.map(f=>FU[f].n).join(', ')}</td></tr><tr><td>Concorrenti</td><td class="r">${w.real&&w.real.length?w.real.length+' reali dalla mappa':'generati in base alla zona'}</td></tr></table></div>`}
 else if(mag&&w.step===1){
  const sc={startup:['Start-up','Un deposito, una stazione, €30 milioni. Parti da trader e miscelatore.'],regional:['Compagnia regionale','Una raffineria piccola, un deposito, 6 stazioni e €250 milioni.'],major:['Major europea','Due raffinerie, tre depositi in 3 paesi, 18 stazioni e €1,5 miliardi.']};
  h=`<div class="split"><div class="side"><h2>Fonda la tua compagnia</h2>${addrBox('Indirizzo della sede (facoltativo)')}<label>Paese della sede</label><select id="wcc" data-ch="wcc2">${cOpts}</select>
  <label>Scenario di partenza</label><div class="col">${Object.keys(sc).map(k=>`<button class="tile ${w.co.scen===k?'sel':''}" data-a="wscen" data-id="${k}"><span><b>${sc[k][0]}</b><small>${sc[k][1]}</small></span></button>`).join('')}</div></div>
  <div class="mapbox"><div id="wmap"></div></div></div>`}
 else if(mag&&w.step===2){
  h=`<h2>Dai un volto alla compagnia</h2><div class="split"><div class="side"><label>Nome della compagnia</label><input id="cname" data-ch="cprev" value="${esc(w.co.name)}" placeholder="es. Nordvia Energy" maxlength="26">${logoEditor(w.co,'c')}</div><div class="card center"><div id="cprev"></div></div></div>`}
 else{
  const c=w.co,sc={startup:'Start-up',regional:'Compagnia regionale',major:'Major europea'}[c.scen];
  h=`<h2>Pronto a partire?</h2><div class="card"><div class="row">${logoSVG({shape:c.shape,sym:c.sym||(c.name||'?').slice(0,2).toUpperCase(),c1:c.c1,c2:c.c2},60)}<div><b>${esc(c.name||'La mia compagnia')}</b><br><span class="muted">${esc(sc)} · sede in ${esc(C[w.cc].n)}</span></div></div></div>
  <p class="muted">Nel Laboratorio potrai creare i tuoi carburanti: scegli i componenti, il numero di cetano o di ottano, il nome, il colore della pompa e il logo. Poi li vendi alla tua rete e ai clienti all'ingrosso.</p>`}
 box.innerHTML=h;
 const last=mag?3:4;$('#wprev').hidden=w.step===1;$('#wnext').textContent=w.step===last?'Avvia la partita':'Avanti';
 if(w.step===1)setTimeout(initWizardMap,30);if(mag&&w.step===2)updateLogoPreview('c',w.co)}
function logoEditor(o,p){
 return`<label>Forma</label><div class="chips">${Object.keys(SHAPES).map(s=>`<button class="btn sm ${o.shape===s?'pri':''}" data-a="lshape" data-p="${p}" data-id="${s}">${{circle:'Cerchio',hex:'Esagono',shield:'Scudo',drop:'Goccia',star:'Stella',diamond:'Rombo',bolt:'Fulmine',square:'Quadrato'}[s]}</button>`).join('')}</div>
 <div class="grid2"><div><label>Simbolo (1–3 caratteri)</label><input id="${p}sym" data-ch="${p}prev" value="${esc(o.sym||'')}" maxlength="3" placeholder="NV"></div><div class="row"><div><label>Colore 1</label><input type="color" id="${p}c1" data-ch="${p}prev" value="${o.c1}"></div><div><label>Colore 2</label><input type="color" id="${p}c2" data-ch="${p}prev" value="${o.c2}"></div></div></div>`}
function readLogo(p,o){const g=id=>document.getElementById(p+id);if(g('sym'))o.sym=g('sym').value;if(g('c1'))o.c1=g('c1').value;if(g('c2'))o.c2=g('c2').value;if(p==='c'&&$('#cname'))o.name=$('#cname').value;return o}
function updateLogoPreview(p,o){readLogo(p,o);const e=document.getElementById(p+'prev');if(!e)return;const sym=o.sym||(o.name||'?').slice(0,2).toUpperCase();
 e.innerHTML=logoSVG({shape:o.shape,sym,c1:o.c1,c2:o.c2},120)+`<div class="totem"><div class="th" style="background:${o.c1};color:${lum(o.c1)>.6?'#111':'#fff'}">${esc((o.name||'LA MIA COMPAGNIA').toUpperCase())}</div><div class="tr"><span>Benzina 95</span><b>1,719</b></div><div class="tr"><span>Diesel</span><b>1,654</b></div><div class="tr"><span>Super Diesel</span><b>1,799</b></div></div>`}
function initWizardMap(){
 const w=W;if(MAPS.w){MAPS.w.remove();MAPS.w=null}const m=initMap('wmap',[w.lat,w.lng],w.mode==='magnate'?6:13);MAPS.w=m;if(!m)return;
 if(w.mode==='magnate'){return}
 let mk=L.marker([w.lat,w.lng],{icon:pump('#e5322d')}).addTo(m),cl=L.layerGroup().addTo(m);
 const place=async(lat,lng)=>{w.lat=lat;w.lng=lng;mk.setLatLng([lat,lng]);cl.clearLayers();autoRoadW(lat,lng);const r=$('#wreal');if(r)r.textContent='Cerco i distributori reali intorno…';
  const real=await fetchReal(lat,lng);if(w.lat!==lat)return;w.real=real;real.forEach(x=>L.circleMarker([x.lat,x.lng],{radius:7,color:'#fff',weight:2,fillColor:'#ef4136',fillOpacity:.9}).bindTooltip(x.brand||x.name||'Distributore').addTo(cl));
  if(r)r.textContent=real.length?real.length+' distributori reali trovati nei dintorni: saranno i tuoi concorrenti.':'Nessun dato reale raggiungibile: genero i concorrenti in base alla zona.'};
 m.on('click',e=>place(e.latlng.lat,e.latlng.lng));w.placeFn=place;w.mapMk=mk;place(w.lat,w.lng)}
function wizNext(){
 const w=W,mag=w.mode==='magnate',last=mag?3:4;
 if(!mag&&w.step===3){w.name=($('#wname')||{}).value||''}
 if(mag&&w.step===2){readLogo('c',w.co);if(!w.co.name.trim()){toast('Scegli un nome per la compagnia','warn');return}}
 if(!mag&&w.step===3&&!w.fuels.length){toast('Scegli almeno un carburante','warn');return}
 if(w.step===last){mag?startMagnate():startStation();return}
 w.step++;renderWizard()}
function wizPrev(){W.step=Math.max(1,W.step-1);renderWizard()}

/* ---------- avvio partita ---------- */
function blankGame(mode,cash,co){
 G={v:1,mode,t:420,tf:420,speed:2,cash,debt:0,nid:1,active:0,co,stations:[],sites:[],products:[],contracts:[],offers:[],ships:[],news:[],log:[],M:newMarket(),fin:newFin(),goals:{},nwh:[],diff:(typeof W!=='undefined'&&W&&W.diff)||'normal'};
 recalcCrack()}
function startStation(){
 const w=W,cash={easy:600e3,normal:400e3,hard:280e3}[w.diff],b=w.brand==='white'?WHITE:BR[w.brand];
 blankGame('station',cash,{name:b.n,c1:b.c,c2:b.c2,logo:null,rep:30,cc:w.cc});
 const st=mkStation({name:w.name||'Stazione '+C[w.cc].cities[0].n,cc:w.cc,lat:w.lat,lng:w.lng,road:w.road,brand:w.brand,fuels:w.fuels,real:w.real,tm:w.tm});st.addr=w.addr||'';
 if(typeof pumpWizApply==='function')pumpWizApply(st,w);
 for(const f of st.fuels){const t=st.tanks[f];t.vol=Math.round(t.cap*.55/1000)*1000;t.cost=wFuel(cmpKey(f),w.cc)+.015+(brandObj(st).mk||0)}
 G.stations.push(st);G.cash-=st.val;stRates(st);enterGame()}
function startMagnate(){
 const w=W;blankGame('magnate',0,{name:w.co.name,c1:w.co.c1,c2:w.co.c2,logo:{shape:w.co.shape,sym:w.co.sym||w.co.name.slice(0,2).toUpperCase(),c1:w.co.c1,c2:w.co.c2},rep:30,cc:w.cc});
 setupMagnate({cc:w.cc,scen:w.co.scen});enterGame()}
function enterGame(){
 TAB=G.mode==='magnate'?'pan':'arcade';G.speed=G.speed||2;show('game');buildTabs();buildArcadeSide();setTab(TAB,true);updateTop();if(typeof checkGoals==='function')checkGoals();
 if(!window.__loop){window.__loop=true;requestAnimationFrame(frame)}}

/* ---------- ciclo ---------- */
let LASTF=performance.now(),ACC=0,UIT=0,PANT=0;
function frame(now){
 const dt=Math.min(.25,(now-LASTF)/1000);LASTF=now;
 if(G&&!$('#game').hidden){
  const sp=SPEEDS[G.speed]||0;if(sp>0){ACC+=dt*sp;let n=0;while(ACC>=1&&n<240){step();ACC-=1;n++}if(n>=240)ACC=0}
  G.tf=G.t+(sp>0?ACC:0);
  if(TAB==='arcade'){const cv=$('#cv');drawArcade(cv)}
  UIT+=dt;if(UIT>.3){UIT=0;updateTop();if(TAB==='arcade')updateArcadeSide()}
  PANT+=dt;if(PANT>2){PANT=0;if(TAB!=='arcade')refreshMain()}
  if(now-LASTSAVE>45000){LASTSAVE=now;saveGame()}}
 requestAnimationFrame(frame)}
function updateTop(){
 if(!G)return;const st=activeSt();
 $('#tDate').textContent=fmtDate(G.t)+' · '+fmtTime(G.t);$('#tCash').textContent=eurM(G.cash);$('#tCash').className=G.cash<0?'neg':'';
 $('#tBrent').textContent='Brent $'+G.M.brent.toFixed(1).replace('.',',');$('#tNW').textContent=eurM(netWorth());
 $$('#speed button').forEach((b,i)=>b.classList.toggle('pri',i===G.speed));
 const b=brandObj(st);$('#tBrand').innerHTML=logoSVG(logoOf(b),28)+'<span>'+esc(G.mode==='magnate'?G.co.name:(st.name))+'</span>';
 const sel=$('#stSel');if(sel){if(G.stations.length>1){sel.hidden=false;const sig=G.stations.map(s=>s.id+s.name).join('|')+G.active;if(sel.dataset.sig!==sig){sel.dataset.sig=sig;sel.innerHTML=G.stations.map((s,i)=>`<option value="${i}" ${i===G.active?'selected':''}>${esc(s.name)} (${C[s.cc].n})</option>`).join('')}}else sel.hidden=true}}
function buildTabs(){
 const mag=G.mode==='magnate';
 const T=mag?[['pan','🏢','Panoramica'],['mappa','🗺️','Rete'],['siti','🏭','Siti'],['flussi','🔀','Flussi'],['lab','🧪','Laboratorio'],['comm','🌍','Commercio'],['cont','🤝','Contratti'],['brand','🏷️','Marchio'],['corp','🏛️','Società'],['merc','📈','Mercato'],['fin','💶','Finanze'],['rep','📊','Report'],['rank','🏆','Classifica'],['day','📅','Giornata'],['ana','🔬','Analisi'],['loy','💳','Fedeltà'],['obj','🎯','Obiettivi'],['mod','🧩','Mod']]
  :[['arcade','🕹️','Distributore'],['prezzi','⛽','Prezzi'],['serb','🛢️','Serbatoi'],['serv','🏪','Servizi'],['mappa','🗺️','Mappa'],['merc','📈','Mercato'],['fin','💶','Finanze'],['rep','📊','Report'],['rank','🏆','Classifica'],['day','📅','Giornata'],['ana','🔬','Analisi'],['loy','💳','Fedeltà'],['obj','🎯','Obiettivi'],['mod','🧩','Mod']];
 $('#tabs').innerHTML=T.map(t=>`<button data-a="tab" data-id="${t[0]}" id="tab-${t[0]}"><i>${t[1]}</i><span>${t[2]}</span></button>`).join('')}
function setTab(id,force){
 if(G&&G.mode==='magnate'&&['arcade','prezzi','serb','serv'].includes(id))id='pan';if(id===TAB&&!force){}TAB=id;$$('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.id===id));
 $('#view-arcade').hidden=id!=='arcade';$('#view-map').hidden=id!=='mappa';$('#view-main').hidden=id==='arcade'||id==='mappa';
 if(id==='arcade'){buildArcadeSide()}else if(id==='mappa'){buildMapView()}else{renderMain()}
 window.scrollTo(0,0)}
function renderMain(){const m=$('#view-main');m.innerHTML=(PAN[TAB]||(()=>'<p>…</p>'))();if(typeof afterPanel==='function')afterPanel(TAB)}
function refreshMain(){
 if(TAB==='arcade'||TAB==='mappa'||TAB==='lab'||TAB==='mod')return;const m=$('#view-main'),a=document.activeElement;
 if(a&&m.contains(a)&&/INPUT|SELECT|TEXTAREA/.test(a.tagName))return;
 const keep={};m.querySelectorAll('input[id],select[id],textarea[id]').forEach(e=>{if(!e.dataset.nokeep)keep[e.id]=e.type==='checkbox'?e.checked:e.value});const sc=m.scrollTop,ws=window.scrollY;
 renderMain();for(const id in keep){const e=document.getElementById(id);if(e&&!e.dataset.nokeep){if(e.type==='checkbox')e.checked=keep[id];else e.value=keep[id]}}m.scrollTop=sc;window.scrollTo(0,ws)}

/* ---------- arcade: pannello laterale ---------- */
function buildArcadeSide(){
 const st=activeSt();if(!st)return;ensureDisp(st);
 const side=$('#arcSide');
 side.innerHTML=`<div class="card"><div class="row between"><b id="aName">${esc(st.name)}</b><span class="chip" id="aRep"></span></div>
 <div class="kv"><div><small>Oggi</small><b id="aL">0 L</b></div><div><small>Incasso</small><b id="aRev">€0</b></div><div><small>Margine</small><b id="aMar">€0</b></div><div><small>Persi</small><b id="aLost">0</b></div></div></div>
 <div class="card"><b>Carburanti</b><div id="aFuels">${st.fuels.map(f=>`<div class="fr" id="af-${f}"><i class="dot" style="background:${finfo(f).col}"></i><div class="grow"><div class="row between"><span>${esc(fuelName(st,f))}</span><b class="px" id="apx-${f}"></b></div><div class="bar"><i id="abar-${f}"></i></div><small class="muted" id="avol-${f}"></small></div>
  <div class="col tight"><button class="btn xs" data-a="pxd" data-f="${f}" data-d="0.01">+</button><button class="btn xs" data-a="pxd" data-f="${f}" data-d="-0.01">−</button></div></div>`).join('')}</div>
 <button class="btn sm wide" data-a="tab" data-id="serb">Ordina carburante</button></div>
 <div class="card hint"><b>Come si gioca</b><p>Le auto arrivano da sole. Tocca un'auto mentre fa il pieno per accelerare: <b>fermati quando la barra entra nella zona dorata</b> per il PERFETTO e la mancia. Se tocchi troppo, sversi. Assumi addetti per automatizzare.</p></div>`;
 side.dataset.sid=st.id;updateArcadeSide()}
function updateArcadeSide(){
 const st=activeSt();if(!st)return;const side=$('#arcSide');if(side.dataset.sid!==st.id||side.querySelectorAll('.fr').length!==st.fuels.length){buildArcadeSide();return}
 const d=st.day;let L=0;for(const f in d.L)L+=d.L[f];const set=(id,t)=>{const e=document.getElementById(id);if(e&&e.textContent!==t)e.textContent=t};
 set('aL',num(L)+' L');set('aRev',eur(d.rev+d.shop+d.tips));set('aMar',eur(d.rev-d.cogs+d.shop-d.shopC+d.tips));set('aLost',String(d.lost));set('aRep','Reputazione '+Math.round(st.rep));
 for(const f of st.fuels){const t=st.tanks[f],pc=100*t.vol/t.cap;set('apx-'+f,pr(st.prices[f]));const b=document.getElementById('abar-'+f);if(b){b.style.width=pc+'%';b.className=pc<15?'low':''}set('avol-'+f,num(t.vol)+' / '+num(t.cap)+' '+finfo(f).u+(pendingVol(st,f)?' · in arrivo '+num(pendingVol(st,f)):''))}
 const q=$('#hudQ');if(q){let w=0;for(const c of st.cars)if(c.state==='queue'||c.state==='road')w++;q.textContent='In coda: '+w+(st.combo>1?' · Combo x'+st.combo:'')}}

/* ---------- vista mappa di gioco ---------- */
function buildMapView(){
 const v=$('#view-map');if(!v.dataset.built){v.dataset.built=1;v.innerHTML='<div class="mapbox big"><div id="gmap"></div></div><div id="mapSide" class="mapside"></div>'}
 if(typeof L==='undefined'){if(!MAPS.g){$('#gmap').innerHTML='<div class="nomap"><b>Mappa non disponibile</b><br>Libreria cartografica non caricata (sei offline?).</div>'}renderMapSide();return}
 if(!MAPS.g){MAPS.g=initMap('gmap',[activeSt().lat,activeSt().lng],G.mode==='magnate'?6:15);MAPS.lay=L.layerGroup().addTo(MAPS.g);MAPS.osm=L.layerGroup().addTo(MAPS.g);MAPS.g.on('moveend',()=>osmLoad());
  MAPS.g.on('click',e=>{if(MAPS.buy)mapBuyAt(e.latlng.lat,e.latlng.lng)})}
 setTimeout(()=>{MAPS.g.invalidateSize();refreshMapLayer(true)},60);renderMapSide()}
function refreshMapLayer(fit){
 if(!MAPS.g||!MAPS.lay)return;MAPS.lay.clearLayers();const pts=[];
 for(const st of G.stations){const b=brandObj(st),k=st.fuels.includes('b95')?'b95':st.fuels[0];pts.push([st.lat,st.lng]);
  L.marker([st.lat,st.lng],{icon:pill((k?pr(st.prices[k]):''),b.c,1)}).bindPopup(`<b>${esc(st.name)}</b><br>${esc(b.n)} · ${C[st.cc].n}${G.mode==='magnate'?'':`<br><a href="#" data-a="mapact" data-id="${st.id}">Gioca qui</a>`}`).addTo(MAPS.lay)}
 if(G.mode==='station'||MAPS.g.getZoom()>=11){for(const st of G.stations)for(const c of st.comps){const b=BR[c.b]||WHITE;L.marker([c.lat,c.lng],{icon:pill(pr(c.px[cmpKey(st.fuels[0])]||c.px.b95),b.c)}).bindTooltip(esc(c.n)).addTo(MAPS.lay)}}
 for(const s of G.sites){pts.push([s.lat,s.lng]);L.marker([s.lat,s.lng],{icon:L.divIcon({className:'',html:`<div class="mk site">${s.type==='refinery'?'🏭':'🛢️'}</div>`,iconSize:[34,34],iconAnchor:[17,17]})}).bindTooltip(esc(s.name)).addTo(MAPS.lay)}
 if(typeof mapAffil==='function')mapAffil(pts);
 if(fit&&pts.length>1){MAPS.g.fitBounds(pts,{padding:[40,40],maxZoom:9})}else if(fit&&pts.length===1){MAPS.g.setView(pts[0],15)}}
