/* ===== ESTENSIONI 2: mappa/satellite, loghi, report vendite, classifica viva, stazioni OSM acquistabili ===== */

/* ---------- mappa normale / satellite ---------- */
const SAT_LABELS='https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}';
function mapPref(){try{return localStorage.getItem('bs_map')||'voyager'}catch(e){return'voyager'}}
function initMap(id,center,zoom){
 if(typeof L==='undefined'){const e=document.getElementById(id);if(e)e.innerHTML='<div class="nomap"><b>Mappa non disponibile</b><br>La libreria cartografica non si è caricata. Il gioco funziona lo stesso: usa i pulsanti delle città.</div>';return null}
 const m=L.map(id,{zoomControl:true,attributionControl:true}).setView(center,zoom),layers={};
 const warn=()=>{const e=document.getElementById(id);if(e&&!e.querySelector('.tilewarn')){const d=document.createElement('div');d.className='tilewarn';d.textContent='Immagini della mappa non raggiungibili (offline o bloccate): mostro i confini semplificati. Se vedi il gioco nell\'anteprima dell\'app, apri il file con Safari o Chrome (tasto destro > Apri con). Stazioni e marker funzionano comunque.';e.appendChild(d)}};
 for(const k in TILES){const t=TILES[k];layers[k]=L.tileLayer(t.u,{attribution:t.a,subdomains:t.sub||'abc',maxZoom:19,maxNativeZoom:t.nz||19,detectRetina:false}).on('tileerror',warn)}
 geoBase(m);
 const lab=L.tileLayer(SAT_LABELS,{maxZoom:19,attribution:'Esri'});
 let cur=null;
 const setBase=k=>{if(!layers[k])k='voyager';for(const x in layers)if(m.hasLayer(layers[x]))m.removeLayer(layers[x]);if(m.hasLayer(lab))m.removeLayer(lab);
  layers[k].addTo(m);if(k==='sat')lab.addTo(m);cur=k;try{localStorage.setItem('bs_map',k)}catch(e){}
  const w=m.getContainer().querySelector('.maptog');if(w)w.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===k))};
 const ctl=L.control({position:'topright'});
 ctl.onAdd=()=>{const d=L.DomUtil.create('div','maptog');d.innerHTML=[['voyager','🗺️ Mappa'],['sat','🛰️ Satellite'],['osm','OSM'],['dark','Scura']].map(x=>`<button type="button" data-k="${x[0]}">${x[1]}</button>`).join('');
  L.DomEvent.disableClickPropagation(d);d.addEventListener('click',e=>{const k=e.target.dataset&&e.target.dataset.k;if(k)setBase(k)});return d};
 ctl.addTo(m);setBase(mapPref());return m}

/* ---------- loghi personalizzati ---------- */
function loadLogos(){try{return JSON.parse(localStorage.getItem('bs_logos')||'{}')}catch(e){return{}}}
function saveLogos(o){try{localStorage.setItem('bs_logos',JSON.stringify(o))}catch(e){toast('Memoria piena: logo troppo grande','warn')}}
function applyLogos(){const m=loadLogos();for(const id in m)if(BR[id])BR[id].img=m[id]}
function logoCard(){
 const m=loadLogos(),ids=Object.keys(BR).sort((a,b)=>BR[a].n.localeCompare(BR[b].n));
 return card('Loghi dei marchi',`<p class="muted">Per default ogni marchio ha un badge con le iniziali e i suoi colori. Se vuoi i loghi ufficiali, caricali tu (PNG, JPG o SVG) o incolla l'indirizzo di un'immagine: restano salvati nel tuo browser e compaiono nelle scelte, sul totem e sulla pensilina.</p>
 <div class="row wrap"><select id="logobr">${opt(ids.map(i=>[i,BR[i].n]),ids[0])}</select><label class="btn sm">Carica immagine<input type="file" id="logofile" accept="image/*" hidden></label></div>
 <div class="row wrap"><input id="logourl" placeholder="oppure https://…/logo.png" style="flex:1"><button class="btn pri sm" data-a="logourl">Imposta</button></div>
 <div class="row wrap">${Object.keys(m).map(i=>BR[i]?`<span class="chip">${logoSVG(logoOf(BR[i]),22)} ${esc(BR[i].n)} <button class="btn xs" data-a="logorm" data-id="${i}">✕</button></span>`:'').join('')||'<span class="muted">Nessun logo personalizzato.</span>'}</div>`)}
{const bm=PAN.mod;PAN.mod=()=>bm()+logoCard()}
function setLogo(id,u){const m=loadLogos();m[id]=u;saveLogos(m);applyLogos();toast('Logo impostato per '+BR[id].n,'ok');renderMain()}
ACT.logourl=()=>{const u=$('#logourl').value.trim();if(!/^https?:\/\//i.test(u)&&!u.startsWith('data:image/'))return toast('Indirizzo non valido','warn');setLogo($('#logobr').value,u)};
ACT.logorm=el=>{const m=loadLogos();delete m[el.dataset.id];saveLogos(m);if(BR[el.dataset.id])delete BR[el.dataset.id].img;renderMain()};
CHG.logofile=el=>{const f=el.files[0];if(!f)return;const id=$('#logobr').value,rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas'),k=Math.min(1,160/Math.max(im.width,im.height));c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);setLogo(id,c.toDataURL('image/png'))};im.onerror=()=>toast('Immagine non leggibile','warn');im.src=rd.result};rd.readAsDataURL(f)};
applyLogos();

/* ---------- resoconto vendite ---------- */
let RP={n:30};
function repLog(){
 if(!G||!G.stations)return;G.rep=G.rep||[];const d=dateOf(G.t-1440),o={d:d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0'),L:{},rev:0,cogs:0,shopM:0,byCc:{},bySt:{},mgf:{}};
 for(const st of G.stations){const dd=st.day;let l=0;for(const f in dd.L){o.L[f]=(o.L[f]||0)+dd.L[f];l+=dd.L[f]}
  for(const f in dd.mgf||{})o.mgf[f]=(o.mgf[f]||0)+dd.mgf[f];o.rev+=dd.rev;o.cogs+=dd.cogs;o.kwh=(o.kwh||0)+(dd.kwh||0);o.evN=(o.evN||0)+(dd.evN||0);o.shopM+=(dd.shop||0)-(dd.shopC||0);
  const c=o.byCc[st.cc]=o.byCc[st.cc]||{L:0,rev:0,mg:0};c.L+=l;c.rev+=dd.rev;c.mg+=dd.rev-dd.cogs;
  o.bySt[st.id]={n:st.name,cc:st.cc,L:l,rev:dd.rev,mg:dd.rev-dd.cogs}}
 G.rep.push(o);if(G.rep.length>800)G.rep.shift();{const k=G.rep.length-91;if(k>=0&&G.rep[k].bySt)G.rep[k].bySt=null}}
function repAgg(days){const t={L:{},rev:0,cogs:0,shopM:0,byCc:{},bySt:{},Lt:0};
 for(const d of days){for(const f in d.L){t.L[f]=(t.L[f]||0)+d.L[f];t.Lt+=d.L[f]}t.rev+=d.rev;t.cogs+=d.cogs;t.shopM+=d.shopM||0;
  for(const c in d.byCc){const x=t.byCc[c]=t.byCc[c]||{L:0,rev:0,mg:0};x.L+=d.byCc[c].L;x.rev+=d.byCc[c].rev;x.mg+=d.byCc[c].mg}
  for(const s in d.bySt){const x=t.bySt[s]=t.bySt[s]||{n:d.bySt[s].n,cc:d.bySt[s].cc,L:0,rev:0,mg:0};x.n=d.bySt[s].n;x.L+=d.bySt[s].L;x.rev+=d.bySt[s].rev;x.mg+=d.bySt[s].mg}}
 return t}
ACT.repn=el=>{RP.n=+el.dataset.n;renderMain()};
const dlt=(a,b)=>b>0?` <small class="${a>=b?'pos':'neg'}">${a>=b?'▲':'▼'} ${Math.abs(Math.round((a/b-1)*100))}%</small>`:'';
PAN.rep=()=>{
 const all=G.rep||[],days=all.slice(-RP.n),prev=all.slice(-2*RP.n,-RP.n),t=repAgg(days),p=repAgg(prev);
 const live={L:0,rev:0,mg:0};for(const st of G.stations){for(const f in st.day.L)live.L+=st.day.L[f];live.rev+=st.day.rev;live.mg+=st.day.rev-st.day.cogs}
 const mg=t.rev-t.cogs,pmg=p.rev-p.cogs;
 const btn=[7,30,90,365].map(n=>`<button class="btn xs ${RP.n===n?'pri':''}" data-a="repn" data-n="${n}">${n===365?'1 anno':n+' giorni'}</button>`).join(' ');
 const fl=Object.keys(t.L).sort((a,b)=>t.L[b]-t.L[a]).map(f=>`<tr><td><i class="dot" style="background:${finfo(f).col}"></i> ${esc(finfo(f).n)}</td><td class="r">${num(t.L[f])} L</td><td class="r">${t.Lt?Math.round(t.L[f]/t.Lt*100):0}%</td></tr>`).join('')||'<tr><td colspan="3" class="muted">Ancora nessun dato: il report si riempie a ogni fine giornata.</td></tr>';
 const cc=Object.keys(t.byCc).sort((a,b)=>t.byCc[b].L-t.byCc[a].L).map(c=>{const x=t.byCc[c];return`<tr><td>${esc(C[c]?C[c].n:c)}</td><td class="r">${num(x.L)} L</td><td class="r">${eurM(x.rev)}</td><td class="r">${eurM(x.mg)}</td><td class="r">${x.L?num(x.mg/x.L*100,1):0} c/L</td></tr>`}).join('');
 const stt=Object.values(t.bySt).sort((a,b)=>b.L-a.L).slice(0,15).map(x=>`<tr><td>${esc(x.n)}</td><td class="r">${num(x.L)} L</td><td class="r">${eurM(x.rev)}</td><td class="r ${x.mg<0?'neg':''}">${eurM(x.mg)}</td></tr>`).join('');
 const mo={};for(const d of all){const k=d.d.slice(0,7),x=mo[k]=mo[k]||{L:0,rev:0,mg:0};for(const f in d.L)x.L+=d.L[f];x.rev+=d.rev;x.mg+=d.rev-d.cogs}
 const mt=Object.keys(mo).slice(-12).reverse().map(k=>`<tr><td>${k}</td><td class="r">${num(mo[k].L)} L</td><td class="r">${eurM(mo[k].rev)}</td><td class="r">${eurM(mo[k].mg)}</td></tr>`).join('');
 return card('Report vendite di carburante',`<div class="row wrap">${btn}</div>
 <div class="grid3" style="margin-top:.6rem"><div class="kpi"><small>Litri venduti</small><b>${num(t.Lt)} L</b>${dlt(t.Lt,p.Lt)}</div><div class="kpi"><small>Ricavi carburante</small><b>${eurM(t.rev)}</b>${dlt(t.rev,p.rev)}</div><div class="kpi"><small>Margine lordo</small><b>${eurM(mg)}</b>${dlt(mg,pmg)}</div><div class="kpi"><small>Margine medio</small><b>${t.Lt?num(mg/t.Lt*100,1):0} c/L</b></div><div class="kpi"><small>Margine negozio e servizi</small><b>${eurM(t.shopM)}</b></div><div class="kpi"><small>Oggi finora</small><b>${num(live.L)} L</b><small>${eurM(live.rev)}</small></div></div>
 <h4>Litri al giorno</h4><canvas id="repCv" style="width:100%;height:180px"></canvas><h4>Margine al giorno</h4><canvas id="repCv2" style="width:100%;height:160px"></canvas>`)+
 card('Per carburante',`<table class="tbl"><tbody>${fl}</tbody></table>`)+
 (cc?card('Per paese',`<div class="scroll"><table class="tbl"><thead><tr><th>Paese</th><th class="r">Litri</th><th class="r">Ricavi</th><th class="r">Margine</th><th class="r">Per litro</th></tr></thead><tbody>${cc}</tbody></table></div>`):'')+
 (stt?card('Per stazione (prime 15)',`<div class="scroll"><table class="tbl"><thead><tr><th>Stazione</th><th class="r">Litri</th><th class="r">Ricavi</th><th class="r">Margine</th></tr></thead><tbody>${stt}</tbody></table></div>`):'')+
 (mt?card('Mese per mese',`<table class="tbl"><thead><tr><th>Mese</th><th class="r">Litri</th><th class="r">Ricavi</th><th class="r">Margine</th></tr></thead><tbody>${mt}</tbody></table>`):'')};
{const ap=afterPanel;afterPanel=function(t){ap(t);if(t==='rep'){const d=(G.rep||[]).slice(-RP.n);lineChart($('#repCv'),d.map(x=>Object.values(x.L).reduce((a,b)=>a+b,0)),'#4cd685',v=>num(v/1000)+'k');lineChart($('#repCv2'),d.map(x=>x.rev-x.cogs),'#ffb21a',v=>eurM(v))}}}

/* ---------- classifica viva ---------- */
function rvInit(){if(G.rv)return;G.rv={};G.rvh=[];for(const r of RIVALS)G.rv[r[0]]=r[1]}
function rvStep(){if(!G||!G.stations)return;rvInit();const mkt=1+.0004*(G.M?G.M.nd:0);
 for(const n in G.rv)if(G.rv[n]>0)G.rv[n]=Math.max(100,G.rv[n]*(1+.00025*gauss()+.00008*(n===G.co.name?0:1)*mkt));
 const day=Math.floor(G.t/1440);if(day%30===0){G.rvh.push({day,v:Object.assign({},G.rv)});if(G.rvh.length>40)G.rvh.shift()}}
function rvList(){rvInit();const old=G.rvh.length?G.rvh[Math.max(0,G.rvh.length-2)].v:null;return RIVALS.map(r=>({n:r[0],v:Math.round(G.rv[r[0]]),me:0,d:old?G.rv[r[0]]/old[r[0]]-1:0}))}
function myNet(){const fr=G.contracts.filter(c=>c.fr).length/2;return Math.round(G.stations.length+fr+(G.acqN||0))}
function ccTable(cc){
 const N=Math.round(C[cc].vol*200),bs=brandsFor(cc).concat([WHITE]),w=bs.map(b=>({n:b.n,w:Math.pow(b.pull||1,5)*(.6+hs(b.id+cc)*.8)*(b.cty&&b.cty[0]===cc?2.6:1)*(b.id==='white'?1.4:1)})),S=w.reduce((a,b)=>a+b.w,0);
 const rows=w.map(x=>({n:x.n,v:Math.round(N*x.w/S),me:0}));const mine=G.stations.filter(s=>s.cc===cc).length+G.contracts.filter(c=>c.fr&&c.cc===cc).length/2;
 if(mine>0)rows.push({n:G.co?G.co.name:'Tu',v:Math.round(mine),me:1});return{N,rows:rows.sort((a,b)=>b.v-a.v).slice(0,10)}}
const rankBars=rows=>{const mx=rows[0].v||1;return`<div class="rank2">${rows.map((r,i)=>`<div class="rk2 ${r.me?'me':''}"><span>${i+1}</span><b>${esc(r.n)}</b><i style="width:${Math.max(2,r.v/mx*100)}%"></i><em>${num(r.v)}${r.d?` <small class="${r.d>=0?'pos':'neg'}">${r.d>=0?'▲':'▼'}</small>`:''}</em></div>`).join('')}</div>`};
PAN.rank=()=>{
 const st=activeSt();let h='';
 if(G.mode==='magnate'){const eu=rvList().concat([{n:G.co.name,v:myNet(),me:1}]).sort((a,b)=>b.v-a.v),pos=eu.findIndex(x=>x.me)+1;
  h+=card('Europa: stazioni per compagnia',`<p class="muted">Sei al <b>${pos}º posto</b> su ${eu.length}. I numeri dei concorrenti sono stime che evolvono nel tempo (▲/▼ rispetto a un mese fa).</p>${rankBars(eu.slice(0,14).concat(pos>14?[eu[pos-1]]:[]))}`);
  const ccs=[...new Set(G.stations.map(s=>s.cc))];for(const cc of ccs){const t=ccTable(cc),pos2=t.rows.findIndex(x=>x.me)+1;h+=card(esc(C[cc].n)+' · circa '+num(t.N)+' stazioni',`<p class="muted">${pos2?'Sei al '+pos2+'º posto.':'Fuori dalle prime 10.'} Stime per marchio.</p>${rankBars(t.rows)}`)}}
 else{const t=ccTable(st.cc);h+=card(esc(C[st.cc].n)+': stazioni per marchio',`<p class="muted">Stime sulle circa ${num(t.N)} stazioni del paese.</p>${rankBars(t.rows)}`)}
 const f=st.fuels.includes('b95')?'b95':st.fuels[0],k=cmpKey(f);
 if(f){const me={n:st.name+' (tu)',b:st.brand,px:st.prices[f],d:0,me:1},list=st.comps.map(c=>({n:c.n,b:(BR[c.b]||WHITE).n,px:c.px[k]||c.px.b95,d:dist(st,c),me:0})).concat([{n:me.n,b:brandObj(st).n,px:me.px,d:0,me:1}]).sort((a,b)=>a.px-b.px),pos=list.findIndex(x=>x.me)+1;
  const shares=Object.values(st.shares||{}),sh=shares.length?shares.reduce((a,b)=>a+b,0)/shares.length:0;
  h+=card('Stazioni vicine a '+esc(st.name),`<p class="muted">Per prezzo del ${esc(finfo(f).n)}: sei <b>${pos}º su ${list.length}</b> (1º = più economico). Quota di mercato locale stimata: <b>${Math.round(sh*100)}%</b>.</p><div class="scroll"><table class="tbl"><thead><tr><th>#</th><th>Stazione</th><th>Marchio</th><th class="r">Prezzo</th><th class="r">Distanza</th></tr></thead><tbody>${list.map((x,i)=>`<tr class="${x.me?'me':''}"><td>${i+1}</td><td>${esc(x.n)}</td><td>${esc(x.b)}</td><td class="r">${pr(x.px)}</td><td class="r">${x.me?'—':num(x.d,1)+' km'}</td></tr>`).join('')}</tbody></table></div>`)}
 return h};

/* ---------- stazioni reali OpenStreetMap acquistabili ---------- */
const OSM={list:[],key:'',busy:0};
function osmNear(lat,lng){return OSM.list.filter(x=>dist({lat,lng},x)<1.2&&dist({lat,lng},x)>.03).length}
async function osmLoad(){
 if(!MAPS.g||!MAPS.osm||typeof L==='undefined')return;const z=MAPS.g.getZoom();
 if(z<12||G.mode!=='magnate'){MAPS.osm.clearLayers();OSM.key='';return}
 const b=MAPS.g.getBounds(),key=[b.getSouth(),b.getWest(),b.getNorth(),b.getEast()].map(x=>x.toFixed(2)).join(',');if(key===OSM.key||OSM.busy)return;OSM.key=key;OSM.busy=1;
 try{const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),12000);
  const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:'data='+encodeURIComponent('[out:json][timeout:15];nwr["amenity"="fuel"]('+key+');out center 90;'),headers:{'Content-Type':'application/x-www-form-urlencoded'},signal:ctl.signal});clearTimeout(to);
  const j=await r.json();OSM.list=(j.elements||[]).map(e=>{const t=e.tags||{},nm=t.name||t.brand||t.operator||'Distributore',br=(t.brand||t.operator||t.name||'').toLowerCase();
   const bo=Object.values(BR).find(x=>br&&(br.includes(x.n.toLowerCase())||x.n.toLowerCase().includes(br)));return{name:nm,brand:bo?bo.n:(t.brand||t.operator||''),bc:bo?bo.c:'#8896a6',lat:e.lat!=null?e.lat:e.center&&e.center.lat,lng:e.lon!=null?e.lon:e.center&&e.center.lon,addr:[t['addr:street'],t['addr:housenumber'],t['addr:city']].filter(Boolean).join(' ')}}).filter(x=>x.lat!=null);
  MAPS.osm.clearLayers();OSM.list.forEach((x,i)=>{L.circleMarker([x.lat,x.lng],{radius:7,color:'#fff',weight:2,fillColor:x.bc,fillOpacity:.95}).bindPopup(`<b>${esc(x.name)}</b><br>${esc(x.brand||'Indipendente')}${x.addr?'<br>'+esc(x.addr):''}<br><a href="#" data-a="osmbuy" data-i="${i}">Compra questa stazione</a>`).addTo(MAPS.osm)})}
 catch(e){OSM.key=''}OSM.busy=0}
ACT.osmbuy=el=>{const x=OSM.list[+el.dataset.i];if(!x)return;if(MAPS.g)MAPS.g.closePopup();mapBuyAt(x.lat,x.lng,x.addr||x.name,x.name)};

/* base offline: confini dei paesi, sempre disponibili sotto le immagini della mappa */
function geoBase(m){
 if(!m.getPane('geo')){const p=m.createPane('geo');p.style.zIndex=150}
 const r=L.canvas({pane:'geo',padding:.4});
 for(const c of GEO)for(const ring of c.p)L.polygon(ring.map(q=>[q[1],q[0]]),{pane:'geo',renderer:r,interactive:false,color:'#6b7c8f',weight:.8,fillColor:c.c?'#2a3f52':'#1d2a36',fillOpacity:1}).addTo(m);
 m.getContainer().style.background='#0c151d'}

/* ---------- riconoscimento del tipo di strada da OpenStreetMap ---------- */
const RD_RANK=['motorway','motorway_link','trunk','trunk_link','primary','primary_link','secondary','secondary_link','tertiary','tertiary_link','unclassified','residential','living_street'];
const RD_CACHE={};
async function detectRoad(lat,lng){
 const key=lat.toFixed(4)+','+lng.toFixed(4);if(RD_CACHE[key])return RD_CACHE[key];
 try{const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),9000);
  const q='[out:json][timeout:12];way(around:40,'+lat+','+lng+')["highway"];out tags 20;nwr(around:900,'+lat+','+lng+')["place"~"^(city|town|suburb|quarter|neighbourhood)$"];out tags 2;';
  const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:'data='+encodeURIComponent(q),headers:{'Content-Type':'application/x-www-form-urlencoded'},signal:ctl.signal});clearTimeout(to);
  const j=await r.json(),els=j.elements||[],ways=els.filter(e=>e.tags&&e.tags.highway&&RD_RANK.includes(e.tags.highway)),town=els.some(e=>e.tags&&e.tags.place);
  if(!ways.length)return null;
  ways.sort((a,b)=>RD_RANK.indexOf(a.tags.highway)-RD_RANK.indexOf(b.tags.highway));const w=ways[0],h=w.tags.highway.replace('_link',''),nm=w.tags.ref||w.tags.name||'';
  let road,why;
  if(h==='motorway'){road='hwy';why='Autostrada'}
  else if(h==='trunk'){road=town?'urban':'main';why='Superstrada'}
  else if(h==='primary'||h==='secondary'){road=town?'urban':'main';why=h==='primary'?'Strada principale':'Strada secondaria'}
  else{road=town?'urban':'rural';why='Strada locale'}
  return RD_CACHE[key]={road,label:why+(nm?' '+nm:'')+(town&&road==='urban'?' in centro abitato':'')}}
 catch(e){return null}}
async function autoRoadW(lat,lng){
 const col=document.querySelector('[data-a=wroad]');if(!col)return;const box=col.parentElement;let n=document.getElementById('wroadnote');
 if(!n){n=document.createElement('p');n.id='wroadnote';n.className='muted';box.after(n)}n.textContent='Riconosco la strada…';
 const r=await detectRoad(lat,lng);if(W.lat!==lat)return;
 if(!r){n.textContent='Strada non riconosciuta (serve internet): scegli tu il tipo.';return}
 W.road=r.road;document.querySelectorAll('[data-a=wroad]').forEach(b=>b.classList.toggle('sel',b.dataset.id===W.road));n.textContent='📍 Riconosciuto da OpenStreetMap: '+r.label+' → '+ROAD[r.road].n+'. Puoi cambiarlo.'}
async function autoRoadBuy(lat,lng){
 const n=document.getElementById('nb-roadnote');if(n)n.textContent='Riconosco la strada…';
 const r=await detectRoad(lat,lng),s=document.getElementById('nb-road');if(!s||!n)return;
 if(!r){n.textContent='Strada non riconosciuta (serve internet): scegli tu il tipo.';return}
 s.value=r.road;if(s.onchange)s.onchange();n.textContent='📍 Riconosciuto da OpenStreetMap: '+r.label+' → '+ROAD[r.road].n+'.'}
