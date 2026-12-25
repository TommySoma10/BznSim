/* ext22: gestore dei distributori (marchi) per nazione: modifica, rimozione, ripristino */
const BROVK='benzinaio_sim_brov_v1';
function loadBrov(){try{return JSON.parse(localStorage.getItem(BROVK)||'{}')}catch(e){return{}}}
function saveBrov(o){try{localStorage.setItem(BROVK,JSON.stringify(o))}catch(e){}}
function applyBrov(){const o=loadBrov();for(const id in o){const b=BR[id];if(b)Object.assign(b,o[id])}}
{const a=applyAllMods;applyAllMods=function(){const l=a();applyBrov();return l}}
let BRED=null;
const brUsed=id=>!!(G&&(G.stations.some(s=>s.brand===id||(s.comps||[]).some(c=>c.b===id))));
function brRow(b){const o=BRED===b.id;return`<div class="row between" style="padding:4px 0;border-bottom:1px solid var(--line,#2a3138)"><span><i class="dot" style="background:${esc(b.c)};box-shadow:0 0 0 2px ${esc(b.c2||'#fff')}"></i> <b>${esc(b.n)}</b> <small class="muted">peso ${num(b.pull||1,2)} · margine ${num((b.mk||0)*100,1)} c/L${b.mod?' · mod':''}</small></span><span><button class="btn xs" data-a="brEdit" data-id="${b.id}">Modifica</button> <button class="btn xs warn" data-a="brDel" data-id="${b.id}">Rimuovi</button></span></div>`+(o?brForm(b):'')}
function brForm(b){return`<div class="card" style="margin:6px 0"><div class="grid2"><div><label>Nome</label><input id="br_n" value="${esc(b.n)}" maxlength="24"></div><div><label>Paesi (codici separati da virgola, vuoto = tutti)</label><input id="br_cty" value="${esc((b.cty||[]).join(','))}" placeholder="IT,FR"></div>
<div><label>Colore principale</label><input type="color" id="br_c" value="${esc(b.c)}"></div><div><label>Colore secondario</label><input type="color" id="br_c2" value="${esc(b.c2||'#ffffff')}"></div>
<div><label>Peso (diffusione)</label><input type="number" id="br_pull" step=".05" min=".3" max="1.6" value="${b.pull||1}"></div><div><label>Margine di fornitura (€/L)</label><input type="number" id="br_mk" step=".005" min="0" max=".15" value="${b.mk||0}"></div>
<div><label>Benzina premium</label><input id="br_pg" value="${esc(b.pg||'')}" maxlength="24"></div><div><label>Diesel premium</label><input id="br_pd" value="${esc(b.pd||'')}" maxlength="24"></div></div>
<div class="row wrap"><button class="btn pri sm" data-a="brSave" data-id="${b.id}">Salva</button><button class="btn sm" data-a="brCancel">Annulla</button></div></div>`}
function brandMgr(){
 const all=Object.values(BR),act=all.filter(b=>!b.off),off=all.filter(b=>b.off);
 const groups={};for(const b of act){const ks=b.cty&&b.cty.length?b.cty:['*'];for(const k of ks)(groups[k]=groups[k]||[]).push(b)}
 const order=Object.keys(groups).sort((x,y)=>x==='*'?1:y==='*'?-1:(C[x]?C[x].n:x).localeCompare(C[y]?C[y].n:y));
 const html=order.map(k=>`<details ${BRED&&groups[k].some(b=>b.id===BRED)?'open':''}><summary><b>${k==='*'?'🌍 Tutti i paesi':esc(C[k]?C[k].n:k)}</b> <small class="muted">${groups[k].length} marchi</small></summary>${groups[k].sort((a,b)=>a.n.localeCompare(b.n)).map(brRow).join('')}</details>`).join('');
 return card('Distributori (marchi) per nazione',`<p class="muted">Modifica nome, colori, diffusione, margine, nomi dei premium e paesi di ogni marchio. I colori restano quelli che scegli: non cambiano da soli. Le modifiche valgono subito anche sulle stazioni già in mappa; rimuovere un marchio lo toglie dalle nuove partite e dalle scelte, ma le stazioni che lo usano restano.</p>${html||'<p class="muted">Nessun marchio.</p>'}
 ${off.length?`<h4>Rimossi</h4>${off.map(b=>`<div class="row between"><span><i class="dot" style="background:${esc(b.c)}"></i> ${esc(b.n)}</span><button class="btn xs" data-a="brRestore" data-id="${b.id}">Ripristina</button></div>`).join('')}`:''}`)}
const baseMod=PAN.mod;function baseJson(){const h=baseMod();const i=h.indexOf('<div class="card');const j=h.indexOf('<div class="card',i+10);return j>0?h.slice(i,j):h}
const brRefresh=()=>{if(typeof TAB!=='undefined'&&TAB==='mappa'&&typeof refreshMapLayer==='function'){try{renderMapSide();refreshMapLayer(false)}catch(e){}}const m=$('#modal');if(m&&!m.hidden){info(PAN.mod());if(typeof modInit==='function')modInit()}else renderMain()};
ACT.brEdit=el=>{BRED=BRED===el.dataset.id?null:el.dataset.id;brRefresh()};
ACT.brCancel=()=>{BRED=null;brRefresh()};
ACT.brSave=el=>{const id=el.dataset.id,b=BR[id];if(!b)return;const g=i=>($('#'+i)||{}).value;
 const n=(g('br_n')||'').trim();if(n.length<2){toast('Dai un nome al marchio','warn');return}
 const cty=(g('br_cty')||'').split(',').map(x=>x.trim().toUpperCase()).filter(x=>x&&C[x]);
 const v={n,c:g('br_c')||b.c,c2:g('br_c2')||b.c2,pull:Math.max(.3,Math.min(1.6,+g('br_pull')||1)),mk:Math.max(0,Math.min(.15,+g('br_mk')||0)),pg:g('br_pg')||n+' Super',pd:g('br_pd')||n+' Diesel+',cty:cty.length?cty:null};
 Object.assign(b,v);const o=loadBrov();o[id]=Object.assign(o[id]||{},v);saveBrov(o);BRED=null;toast('Marchio «'+n+'» aggiornato','ok');brRefresh()};
ACT.brDel=el=>{const id=el.dataset.id,b=BR[id];if(!b)return;
 ask('Rimuovere «'+b.n+'»? '+(brUsed(id)?'Le stazioni che lo usano restano, ma non sarà più proposto.':'Non sarà più proposto.'),()=>{
  const o=loadBrov();o[id]=Object.assign(o[id]||{},{off:1});saveBrov(o);b.off=1;
  if(b.mod){const ms=loadMods();for(const m of ms)if(m.brands)m.brands=m.brands.filter(x=>x.id!==id);saveMods(ms);if(!brUsed(id)){delete BR[id];delete o[id];saveBrov(o)}}
  BRED=null;brRefresh()},{yes:'Rimuovi'})};
ACT.brRestore=el=>{const id=el.dataset.id,b=BR[id];if(!b)return;delete b.off;const o=loadBrov();if(o[id]){delete o[id].off;saveBrov(o)}brRefresh()};

/* ---------- Mod guidati: moduli al posto del JSON ---------- */
let MF={k:'brand'};
const mfSlug=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'').slice(0,12)||('m'+Math.floor(Math.random()*9999));
const mfV=id=>($('#'+id)||{}).value;
function mfForm(){
 const ccs=Object.values(C).sort((a,b)=>a.n.localeCompare(b.n));
 if(MF.k==='brand')return`<div class="grid2"><div><label>Nome della compagnia</label><input id="mf_n" maxlength="24" placeholder="es. Alpina Petroli"></div><div><label>Diffusione</label><select id="mf_pull">${opt([[.8,'Piccola (pochi distributori)'],[1,'Media'],[1.2,'Grande (molti distributori)']],1)}</select></div>
 <div><label>Colore principale</label><input type="color" id="mf_c" value="#e53935"></div><div><label>Colore secondario</label><input type="color" id="mf_c2" value="#ffffff"></div>
 <div><label>Margine che ti applica (c/L)</label><input type="number" id="mf_mk" step=".5" min="0" max="15" value="3"></div><div><label>Nome benzina premium (facoltativo)</label><input id="mf_pg" maxlength="24" placeholder="es. Alpina Super"></div></div>
 <label>Paesi in cui è presente (nessuno = tutti)</label><div class="row wrap" style="gap:4px 12px">${ccs.map(c=>`<label class="chk"><input type="checkbox" class="mf_cty" value="${c.code}"> ${esc(c.n)}</label>`).join('')}</div>`;
 if(MF.k==='fuel')return`<div class="grid2"><div><label>Nome del carburante</label><input id="mf_n" maxlength="24" placeholder="es. Diesel Artico"></div><div><label>Tipo</label><select id="mf_fam">${opt([['gas','Benzina'],['dsl','Gasolio'],['hvo','HVO / diesel rinnovabile'],['lpg','GPL'],['cng','Metano']],'gas')}</select></div>
 <div><label>Fascia</label><select id="mf_tier">${opt([['std','Standard'],['prem','Premium']],'std')}</select></div><div><label>Colore della pompa</label><input type="color" id="mf_c" value="#2196f3"></div>
 <div><label>Differenza di prezzo rispetto al carburante base (c/L, anche negativa)</label><input type="number" id="mf_prem" step=".5" min="-20" max="40" value="0"></div></div><p class="muted">Il prezzo segue quello del carburante base del tipo scelto (benzina 95, gasolio, ecc.).</p>`;
 return`<div class="grid2"><div><label>Nome del paese</label><input id="mf_n" maxlength="24" placeholder="es. Slovacchia"></div><div><label>Codice (2-3 lettere)</label><input id="mf_code" maxlength="3" placeholder="SK"></div>
 <div><label>IVA (%)</label><input type="number" id="mf_vat" step="1" min="0" max="35" value="20"></div><div><label>Accisa benzina (€/L)</label><input type="number" id="mf_eP" step=".01" min="0" max="1" value="0.50"></div>
 <div><label>Accisa gasolio (€/L)</label><input type="number" id="mf_eD" step=".01" min="0" max="1" value="0.45"></div><div><label>Traffico</label><select id="mf_ci">${opt([[.6,'Basso'],[.8,'Medio'],[1.1,'Alto']],.8)}</select></div>
 <div><label>Quota diesel (%)</label><input type="number" id="mf_ds" step="1" min="10" max="80" value="50"></div><div><label>Livello dei costi</label><select id="mf_pi">${opt([[.6,'Basso (est Europa)'],[.8,'Medio'],[1,'Alto (ovest Europa)']],.8)}</select></div></div>
 <label>Città (una per riga: Nome; latitudine; longitudine)</label><textarea id="mf_cities" rows="4" placeholder="Bratislava; 48.1486; 17.1077&#10;Košice; 48.7164; 21.2611"></textarea>`}
function modGuide(){
 const kb=(k,t)=>`<button class="btn sm ${MF.k===k?'pri':''}" data-a="mfKind" data-id="${k}">${t}</button>`;
 return card('Crea un mod (senza JSON)',`<p class="muted">Scegli cosa vuoi aggiungere, compila il modulo e premi Aggiungi. I marchi nuovi compaiono nelle nuove partite; carburanti e paesi valgono da subito.</p>
 <div class="row wrap">${kb('brand','🏷️ Compagnia')}${kb('fuel','⛽ Carburante')}${kb('country','🌍 Paese')}${kb('comp','🧪 Componente')}${kb('crude','🛢️ Greggio')}${kb('event','📰 Evento')}</div>${mfForm()}
 <div class="row wrap" style="margin-top:8px"><button class="btn pri" data-a="mfAdd">Aggiungi</button><button class="btn sm" data-a="mfDownload">Scarica i miei mod (file)</button></div>`)}
ACT.mfKind=el=>{MF.k=el.dataset.id;brRefresh()};
function mfCommit(m){const log=applyMod(m);if(!log.length){toast('Niente da aggiungere','warn');return}const ms=loadMods();ms.push(m);saveMods(ms);toast('Aggiunto: '+log.join(', '),'ok');brRefresh()}
ACT.mfAdd=()=>{const n=(mfV('mf_n')||'').trim();if(n.length<2){toast('Scrivi un nome','warn');return}
 if(MF.k==='brand'){const id=mfSlug(n);if(BR[id]){toast('Esiste già un marchio con questo nome','warn');return}
  const cty=[...document.querySelectorAll('.mf_cty:checked')].map(e=>e.value);
  mfCommit({name:n,brands:[{id,name:n,color:mfV('mf_c'),color2:mfV('mf_c2'),pull:+mfV('mf_pull')||1,markup:(+mfV('mf_mk')||0)/100,premiumPetrol:(mfV('mf_pg')||'').trim()||undefined,countries:cty.length?cty:undefined}]})}
 else if(MF.k==='fuel'){const id=mfSlug(n);if(FU[id]){toast('Esiste già un carburante con questo nome','warn');return}
  mfCommit({name:n,fuels:[{id,name:n,fam:mfV('mf_fam'),tier:mfV('mf_tier'),color:mfV('mf_c'),premium:(+mfV('mf_prem')||0)/100}]})}
 else{const code=(mfV('mf_code')||'').trim().toUpperCase();if(!/^[A-Z]{2,3}$/.test(code)){toast('Il codice deve avere 2-3 lettere','warn');return}if(C[code]){toast('Codice già usato','warn');return}
  const cities=(mfV('mf_cities')||'').split('\n').map(l=>l.split(/[;,]/).map(x=>x.trim())).filter(a=>a.length>=3&&a[0]&&isFinite(+a[1])&&isFinite(+a[2])).map(a=>[a[0],+a[1],+a[2]]);
  if(!cities.length){toast('Aggiungi almeno una città: Nome; latitudine; longitudine','warn');return}
  mfCommit({name:n,countries:[{code,name:n,vat:(+mfV('mf_vat')||20)/100,excisePetrol:+mfV('mf_eP')||.5,exciseDiesel:+mfV('mf_eD')||.45,traffic:+mfV('mf_ci')||.8,dieselShare:(+mfV('mf_ds')||50)/100,cost:+mfV('mf_pi')||.8,volume:Math.max(4,cities.length*4),cities}]})}};
ACT.mfDownload=()=>{const t=JSON.stringify(loadMods(),null,2);try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'application/json'}));a.download='benzinaio-mod.json';document.body.appendChild(a);a.click();a.remove()}catch(e){ACT.modexp&&ACT.modexp()}};
function modSummary(m){const p=[];for(const [k,l] of [['brands','marchi'],['fuels','carburanti'],['countries','paesi'],['components','componenti'],['crudes','greggi'],['events','eventi']])if(m[k]&&m[k].length)p.push(m[k].length+' '+l+': '+m[k].slice(0,3).map(x=>x.name||x.id).join(', '));return p.join(' · ')||'vuoto'}
PAN.mod=()=>{const ms=loadMods();
 const list=card('Mod installati ('+ms.length+')',ms.map((m,k)=>`<div class="row between" style="padding:4px 0"><span><b>${esc(m.name||'Senza nome')}</b><br><small class="muted">${esc(modSummary(m))}</small></span><button class="btn xs warn" data-a="modrm" data-i="${k}">Rimuovi</button></div>`).join('')||'<p class="muted">Nessun mod installato.</p>');
 const brands=brandMgr();
 const adv=`<details><summary><b>Avanzato: incolla o carica un file JSON</b></summary>${baseJson()}</details>`;
 return modGuide()+list+brands+adv};


/* ---------- indirizzo esatto dei siti ---------- */
SITE.loc=null;
const bsKeep=()=>{SITE.btype=($('#bs_type')||{}).value||SITE.btype;SITE.bcc=($('#bs_cc')||{}).value||SITE.bcc;SITE.bsize=($('#bs_size')||{}).value||SITE.bsize};
function bsCheckCc(lat,lng){/* il punto deve essere nel paese scelto: tolleranza sulla distanza dalla città più vicina */
 const cc=SITE.bcc||G.co.cc,cs=C[cc].cities;let m=1e9;for(const c of cs)m=Math.min(m,dist({lat,lng},c));return m<450}
async function geocodeSite(q,cc){
 const url='https://nominatim.openstreetmap.org/search?format=json&limit=1&addressdetails=1&accept-language=it&q='+encodeURIComponent(q)+(cc&&C[cc]?'&countrycodes='+cc.toLowerCase():'');
 const r=await fetch(url,{headers:{Accept:'application/json'}});if(!r.ok)throw new Error('HTTP '+r.status);const j=await r.json();if(!j.length)return null;
 const x=j[0],a=x.address||{};return{lat:+x.lat,lng:+x.lon,addr:[a.road||'',a.house_number||'',a.town||a.city||a.village||''].filter(Boolean).join(' ').replace(/ (\S+)$/,', $1')||x.display_name.split(',').slice(0,3).join(','),cc:(a.country_code||'').toUpperCase()}}
ACT.bsgeo=async()=>{bsKeep();const q=(($('#bs_addr')||{}).value||'').trim();if(q.length<4){toast('Scrivi via, numero e città','warn');return}
 toast('Cerco l\'indirizzo…','ok');try{const r=await geocodeSite(q,SITE.bcc||G.co.cc);if(!r){toast('Indirizzo non trovato: controlla o usa le coordinate','warn');return}
  if(r.cc&&r.cc!==(SITE.bcc||G.co.cc)){if(C[r.cc]){SITE.bcc=r.cc}else{toast('L\'indirizzo è in un paese non presente nel gioco','warn');return}}
  SITE.loc={lat:r.lat,lng:r.lng,addr:r.addr,q};renderMain()}catch(e){toast('Ricerca non disponibile ora: inserisci latitudine e longitudine','warn')}};
ACT.bscoord=()=>{bsKeep();const la=+($('#bs_lat')||{}).value,ln=+($('#bs_lng')||{}).value;if(!isFinite(la)||!isFinite(ln)||(!la&&!ln)||Math.abs(la)>90||Math.abs(ln)>180){toast('Coordinate non valide','warn');return}
 if(!bsCheckCc(la,ln)){toast('Quel punto è troppo lontano dalle città del paese scelto','warn');return}
 SITE.loc={lat:la,lng:ln,addr:(($('#bs_addr')||{}).value||'').trim(),q:(($('#bs_addr')||{}).value||'').trim()};renderMain()};
ACT.bsclr=()=>{bsKeep();SITE.loc=null;renderMain()};
/* sposta un sito esistente nello stesso paese: costo 2% del valore */
ACT.sitemove=async()=>{const s=siteById(SITE.id);if(!s)return;const q=(($('#sm_addr')||{}).value||'').trim();if(q.length<4){toast('Scrivi via, numero e città','warn');return}
 const cost=s.free1?0:Math.round(s.val*.02);if(G.cash<cost){toast('Cassa insufficiente ('+eurM(cost)+')','warn');return}
 try{const r=await geocodeSite(q,s.cc);if(!r){toast('Indirizzo non trovato','warn');return}if(r.cc&&r.cc!==s.cc){toast('Il sito può spostarsi solo nello stesso paese','warn');return}
  ask('Spostare «'+s.name+'» in '+r.addr+' ('+eurM(cost)+')?',()=>{G.cash-=cost;G.fin.opex+=cost;delete s.free1;s.lat=r.lat;s.lng=r.lng;s.addr=r.addr;if(typeof refreshMapLayer==='function')try{refreshMapLayer()}catch(e){}renderMain()},{yes:'Sposta'})}catch(e){toast('Ricerca non disponibile ora','warn')}};
{const b=PAN.siti;PAN.siti=()=>{const h=b();const s=siteById(SITE.id);if(!s)return h;
 const card2=card('Indirizzo del sito',`<p>${s.addr?'📍 '+esc(s.addr):'Posizione: centro di '+esc(s.name)}</p><div class="row wrap"><input id="sm_addr" placeholder="Nuovo indirizzo: via, numero, città" style="flex:1;min-width:200px"><button class="btn sm" data-a="sitemove">Sposta (${s.free1?'gratis, la prima volta':eurM(s.val*.02)})</button></div>`);
 const i=h.indexOf('<div class="card',h.indexOf('Acquista un nuovo sito')>0?0:0);return h.replace(/(<div class="card [^"]*">(?:(?!<div class="card).)*?<h3>Magazzino<\/h3>)/s,card2+'$1')}}

/* ---------- zone delle affiliazioni: regioni, province, raggio; richieste dinamiche ---------- */
const IT_REG=[['Valle d\'Aosta',45.74,7.32,35],['Piemonte',45.0,7.9,120],['Lombardia',45.6,9.8,100],['Liguria',44.3,8.8,75],['Trentino-Alto Adige',46.4,11.3,70],['Veneto',45.6,11.9,85],['Friuli-Venezia Giulia',46.1,13.1,55],['Emilia-Romagna',44.5,11.1,110],['Toscana',43.4,11.1,100],['Umbria',42.95,12.5,55],['Marche',43.35,13.05,65],['Lazio',41.9,12.8,85],['Abruzzo',42.2,13.9,65],['Molise',41.65,14.6,40],['Campania',40.9,14.8,70],['Puglia',41.0,16.3,120],['Basilicata',40.5,16.1,60],['Calabria',39.1,16.4,100],['Sicilia',37.6,14.2,130],['Sardegna',40.1,9.0,130]];
const zOk=a=>a.kind==='prov'?PROV.some(q=>q[1]===a.key):a.kind==='reg'?PROV.some(q=>q[5]===a.key):a.kind==='adm'?ADM.some(x=>x[0]+'/'+x[1]===a.key):a.kind==='cc'?!!C[a.key]:true;
const affZones=()=>{G.affZ=G.affZ||{on:false,list:[]};if(!G.affZ.chk){G.affZ.chk=1;const n=G.affZ.list.length;G.affZ.list=G.affZ.list.filter(zOk);/* salvataggi con le vecchie zone approssimate: scarto quelle che non esistono più nei confini reali */
 if(G.affZ.list.length<n)setTimeout(()=>note('🗺️ '+(n-G.affZ.list.length)+' zona/e di affiliazione non esiste più con i nuovi confini reali: va reimpostata','warn'),0)}return G.affZ};
const CELLS=PROV.map(q=>['IT',q[0],q[2],q[3],q[4],q]).concat(ADM.map(q=>[q[0],q[1],q[2],q[3],q[4],q])),CELLK=new Map();
/* test punto-in-poligono sui confini reali (ZPOLY, da genzones.py): province italiane e suddivisioni estere */
const ZDEC=new Map(),zKey=q=>q[0]==='IT'?'P:'+q[5][1]:'A:'+q[0]+'/'+q[1];
function zdec(key){let z=ZDEC.get(key);if(z!==undefined)return z;const s=ZPOLY[key];if(!s){ZDEC.set(key,null);return null}
 const polys=[],bb=[90,-90,180,-180];
 for(const ps of s.split('/')){const rings=[];for(const rs of ps.split('|')){const v=rs.split(','),n=v.length>>1,a=new Float64Array(n*2);let la=0,ln=0;
   for(let i=0;i<n;i++){la+=parseInt(v[2*i],36);ln+=parseInt(v[2*i+1],36);a[2*i]=la/1000;a[2*i+1]=ln/1000}rings.push(a)}
  const r=rings[0];for(let i=0;i<r.length;i+=2){if(r[i]<bb[0])bb[0]=r[i];if(r[i]>bb[1])bb[1]=r[i];if(r[i+1]<bb[2])bb[2]=r[i+1];if(r[i+1]>bb[3])bb[3]=r[i+1]}polys.push(rings)}
 z={bb,polys};ZDEC.set(key,z);return z}
function inRing(a,lat,lng){let c=false;const n=a.length>>1;for(let i=0,j=n-1;i<n;j=i++){const yi=a[2*i],xi=a[2*i+1],yj=a[2*j],xj=a[2*j+1];if((yi>lat)!==(yj>lat)&&lng<(xj-xi)*(lat-yi)/(yj-yi)+xi)c=!c}return c}
function zIn(z,lat,lng){if(lat<z.bb[0]||lat>z.bb[1]||lng<z.bb[2]||lng>z.bb[3])return false;
 for(const rings of z.polys){if(!inRing(rings[0],lat,lng))continue;let hole=false;for(let h=1;h<rings.length;h++)if(inRing(rings[h],lat,lng)){hole=true;break}if(!hole)return true}return false}
function zEdgeKm(z,lat,lng){/* distanza (km) dal bordo più vicino: serve ai punti sulla costa che cadono appena fuori dal poligono semplificato */
 const kx=111.2*Math.cos(lat*Math.PI/180),ky=111.2;let m=1e9;
 for(const rings of z.polys){const a=rings[0],n=a.length>>1;for(let i=0,j=n-1;i<n;j=i++){const x1=(a[2*j+1]-lng)*kx,y1=(a[2*j]-lat)*ky,x2=(a[2*i+1]-lng)*kx,y2=(a[2*i]-lat)*ky,dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy;
   let t=l>0?-(x1*dx+y1*dy)/l:0;t=t<0?0:t>1?1:t;const d=Math.hypot(x1+t*dx,y1+t*dy);if(d<m)m=d}}return m}
const ZTOL_KM=12;
function bestCell(p){if(!p||p.lat<27||p.lat>72||p.lng<-32||p.lng>46)return null;const k=Math.round(p.lat*1000)+','+Math.round(p.lng*1000);if(CELLK.has(k))return CELLK.get(k);
 let res=null;const near=[];
 for(const q of CELLS){const z=zdec(zKey(q));if(!z)continue;if(zIn(z,p.lat,p.lng)){res=q;break}
  if(p.lat>=z.bb[0]-.15&&p.lat<=z.bb[1]+.15&&p.lng>=z.bb[2]-.25&&p.lng<=z.bb[3]+.25)near.push([q,z])}
 if(!res){let m=ZTOL_KM;for(const [q,z] of near){const d=zEdgeKm(z,p.lat,p.lng);if(d<m){m=d;res=q}}}
 if(CELLK.size>20000)CELLK.clear();CELLK.set(k,res);return res}
const countryOf=p=>{const q=bestCell(p);return q?q[0]:null};
function provOf(p){const q=bestCell(p);return q&&q[0]==='IT'?q[5]:null}
function admOf(p){const q=bestCell(p);return q&&q[0]!=='IT'?q:null}
const admKey=q=>q[0]+'/'+q[1];
function zHas(a,p){if(a.kind==='prov'){const q=provOf(p);return !!q&&q[1]===a.key}if(a.kind==='reg'){const q=provOf(p);return !!q&&q[5]===a.key}if(a.kind==='adm'){const q=admOf(p);return !!q&&admKey(q)===a.key}if(a.kind==='cc'){const q=bestCell(p);return !!q&&q[0]===a.key}return dist(p,a)<=a.r}
const inZones=p=>{const z=affZones();if(!z.on||!z.list.length)return true;return z.list.some(a=>zHas(a,p))};
function zoneCapacity(a){let A=Math.PI*a.r*a.r;if(a.kind==='prov'){const q=PROV.find(x=>x[1]===a.key);if(q)A=q[4]}else if(a.kind==='reg')A=PROV.filter(x=>x[5]===a.key).reduce((s,x)=>s+x[4],0);else if(a.kind==='adm'){const q=ADM.find(x=>admKey(x)===a.key);if(q)A=q[4]}else if(a.kind==='cc')A=CELLS.filter(x=>x[0]===a.key).reduce((s,x)=>s+x[4],0);return Math.max(4,Math.min(600,Math.round(A/120)))}
function zoneCount(a){return G.contracts.filter(c=>c.fr&&zHas(a,c)).length/2}
function nearestCountry(p){let best=null,m=1e9;for(const cc in C)for(const c of C[cc].cities){const d=dist(p,c);if(d<m){m=d;best=cc}}return best}
function nearestCity(p,cc){let best=null,m=1e9;for(const c of C[cc].cities){const d=dist(p,c);if(d<m){m=d;best=c}}return best}
function genBrandOffers(){
 G.bo=(G.bo||[]).filter(o=>o.exp>G.t&&(o.kind!=='fr'||inZones(o)));if(G.mode!=='magnate')return;
 const z=affZones(),act=z.on&&z.list.length;
 const open=G.bo.filter(o=>o.kind==='fr').length,nfr=G.contracts.filter(c=>c.fr).length/2;
 const pol=(G.co.floor&&G.co.floor.b95)?Math.max(.3,Math.min(1,1-(G.co.floor.b95/Math.max(.5,mktAvg(G.co.cc,'b95'))-1)*6)):1;
 let p=clamp((.14+G.co.rep/250+Math.min(.2,G.stations.length*.012)+nfr*.004)*pol,.04,.6),cap=6,area=null;
 if(act){/* dinamico: più zone = più richieste; zona satura = meno richieste */
  const free=z.list.map(a=>({a,s:Math.max(0,1-zoneCount(a)/zoneCapacity(a))})).filter(x=>x.s>0.02);
  if(!free.length)p=0;else{const tot=free.reduce((q,x)=>q+x.s,0);let r=Math.random()*tot;for(const x of free){r-=x.s;if(r<=0){area=x.a;break}}area=area||free[0].a;
   p=clamp(p*(.6+.8*free.reduce((q,x)=>q+x.s,0)/z.list.length)*(1+.15*Math.min(4,z.list.length-1)),0,.7);cap=Math.min(14,4+z.list.length*2)}}
 if(open<cap&&Math.random()<p){
  const bx=act?z.list.map(a=>[a.lat,a.lng,Math.max(a.r||0,150)/111]):null,rx=pumPick(x=>(act||!x.emb)&&(!act||bx.some(b=>Math.abs(x.lat-b[0])<b[2]&&Math.abs(x.lng-b[1])<b[2]*1.8))&&(!x.bo||x.bo.id!=='own')&&(act||presenceOk(x))&&inZones(x)&&!frTaken(x.id),act||EU.list.length>PUM.list.length?24500:0),real=rx?[rx]:[];let o=null;
  if(real.length&&(real[0].emb||Math.random()<.85)){const x=real[rint(0,real.length-1)];
   o=pumOffer(x)}
  else if(act&&area){let lat,lng,ok=false;for(let t=0;t<40&&!ok;t++){const ang=Math.random()*6.2832,rr=area.r*Math.sqrt(Math.random());lat=area.lat+rr*Math.cos(ang)/111;lng=area.lng+rr*Math.sin(ang)/(111*Math.cos(area.lat*Math.PI/180));ok=zHas(area,{lat,lng})}
   if(ok&&!PUM.cc[(bestCell({lat,lng})||[])[0]]){const q=provOf({lat,lng}),ad=admOf({lat,lng}),cc=q?'IT':(ad&&C[ad[0]]?ad[0]:nearestCountry({lat,lng})),city=nearestCity({lat,lng},cc),dd=dist({lat,lng},city);
   o={id:'b'+(G.nid++),kind:'fr',who:'Stazione indipendente '+((q||ad)&&dd>12?(q||ad)[q?0:1]+' ('+Math.round(dd)+' km da '+city.n+')':city.n+(dd>8?' ('+Math.round(dd)+' km)':'')),cur:'indipendente',cc,lat,lng,road:dd<6?'urban':['main','rural','hwy'][rint(0,2)],Lw:rint(2,8)*10000,mk:offMk(lat,lng),weeks:rint(52,156),exp:G.t+10*1440}}}
  else{for(let k=0;k<20&&!o;k++){const cc0=wCC(),c0=C[cc0].cities[rint(0,C[cc0].cities.length-1)],lat=c0.lat+rnd(-.3,.3),lng=c0.lng+rnd(-.3,.3);
   const cell=bestCell({lat,lng});if(!cell||!C[cell[0]])continue;/* il punto deve cadere davvero su terra, in un paese del gioco */
   const cc=cell[0],city=cc===cc0?c0:nearestCity({lat,lng},cc);if(!act&&!presenceOk({lat,lng,cc}))continue;if(PUM.cc[cc]){const x=pumNear(cc,lat,lng,Math.random()<.06?'hwy':'main',25);if(!x||frTaken(x.id))continue;o=pumOffer(x);break}
   o={id:'b'+(G.nid++),kind:'fr',who:'Stazione indipendente '+city.n,cur:'indipendente',cc,lat,lng,road:['main','urban','rural','hwy'][rint(0,3)],Lw:rint(2,8)*10000,mk:offMk(lat,lng),weeks:rint(52,156),exp:G.t+10*1440}}}
  if(o&&inZones(o)){G.bo.push(o);note('🏷️ Offerta di affiliazione da «'+o.who.split(' · ')[0]+'» ('+C[o.cc].n+')','ok')}}
 if(G.stations.length>2&&Math.random()<.04){const st=G.stations[rint(0,G.stations.length-1)];if(!st.sale)G.bo.push({id:'b'+(G.nid++),kind:'bid',sid:st.id,who:FIRM[rint(0,FIRM.length-1)]+' Holding',price:Math.round(st.val*rnd(.85,1.35)),exp:G.t+7*1440})}}
function zoneCard(){const z=affZones(),ccs=Object.values(C).sort((a,b)=>a.n.localeCompare(b.n)),zc=SITE.zc||'IT',cities=C[zc]?C[zc].cities:[];
 const rows=z.list.map((a,i)=>`<div class="row between" style="padding:3px 0"><span>📍 <b>${esc(a.label)}</b> <small class="muted">raggio ${a.r} km · ${num(zoneCount(a))}/${zoneCapacity(a)} affiliate</small></span><button class="btn xs warn" data-a="zdel" data-i="${i}">Togli</button></div>`).join('');
 const regs=[...new Set(PROV.map(q=>q[5]))].sort(),provs=PROV.slice().sort((a,b)=>a[0].localeCompare(b[0]));
 return card('Zone delle affiliazioni',`<label class="chk"><input type="checkbox" data-ch="zon" ${z.on?'checked':''}> Ricevi richieste solo dalle zone scelte</label>
 <p class="muted">Se attivo, le offerte di affiliazione arrivano soltanto dalle zone qui sotto e non da altre regioni. Più zone e più spazio libero = più richieste; una zona satura ne genera sempre meno. Regioni e province hanno confini approssimati (non ufficiali); le zone a raggio sono cerchi.</p>${rows||'<p class="muted">Nessuna zona: le richieste arrivano da ovunque tu sia presente.</p>'}
 ${zc!=='IT'&&ADM.some(x=>x[0]===zc)?`<div class="row wrap"><select id="z_adm"><option value="">— Regione / suddivisione —</option>${ADM.filter(x=>x[0]===zc).sort((x,y)=>x[1].localeCompare(y[1])).map(x=>`<option value="${esc(admKey(x))}">${esc(x[1])}</option>`).join('')}</select><button class="btn sm" data-a="zadm">+ Regione</button></div>`:''}
 ${zc==='IT'?`<div class="row wrap"><select id="z_reg"><option value="">— Regione —</option>${regs.map(r=>`<option value="${esc(r)}">${esc(r)}</option>`).join('')}</select><button class="btn sm" data-a="zreg">+ Regione</button></div>
 <div class="row wrap"><select id="z_prov"><option value="">— Provincia —</option>${provs.map(q=>`<option value="${q[1]}">${esc(q[0])} (${q[1]})</option>`).join('')}</select><button class="btn sm" data-a="zprov">+ Provincia</button></div>`:''}
 <div class="row wrap"><select id="z_cc" data-ch="zcc">${opt(ccs.map(c=>[c.code,c.n]),zc)}</select></div>
 <div class="row wrap"><select id="z_city">${opt(cities.map(c=>[c.n,c.n]))}</select><select id="z_r">${opt([[30,'Raggio 30 km'],[60,'Raggio 60 km'],[120,'Raggio 120 km'],[250,'Raggio 250 km']],30)}</select><button class="btn sm" data-a="zcity">+ Zona intorno alla città</button></div>
 <div class="row wrap"><button class="btn sm" data-a="zcc">+ Tutto il paese selezionato</button></div>`)}
CHG.zon=el=>{const z=affZones();z.on=el.checked;if(z.on)G.bo=(G.bo||[]).filter(o=>o.kind!=='fr'||inZones(o));renderMain()};
CHG.zcc=el=>{SITE.zc=el.value;renderMain()};
const zAdd=a=>{const z=affZones();if(z.list.some(x=>x.label===a.label))return;z.list.push(a);z.on=true;G.bo=(G.bo||[]).filter(o=>o.kind!=='fr'||inZones(o));renderMain()};
ACT.zreg=()=>{const k=($('#z_reg')||{}).value;if(!k)return;const ps=PROV.filter(q=>q[5]===k),A=ps.reduce((s,q)=>s+q[4],0),la=ps.reduce((s,q)=>s+q[2]*q[4],0)/A,ln=ps.reduce((s,q)=>s+q[3]*q[4],0)/A,r=Math.round(Math.max(...ps.map(q=>dist({lat:la,lng:ln},{lat:q[2],lng:q[3]})+Math.sqrt(q[4]/Math.PI))));zAdd({label:k,kind:'reg',key:k,lat:la,lng:ln,r})};
ACT.zprov=()=>{const k=($('#z_prov')||{}).value;const q=PROV.find(x=>x[1]===k);if(!q)return;zAdd({label:'Provincia di '+q[0],kind:'prov',key:k,lat:q[2],lng:q[3],r:Math.round(Math.sqrt(q[4]/Math.PI)*1.7)})};
ACT.zcity=()=>{const cc=SITE.zc||'IT',c=C[cc].cities.find(x=>x.n===$('#z_city').value),r=+$('#z_r').value;if(!c)return;zAdd({label:'Zona di '+c.n+' ('+r+' km)',lat:c.lat,lng:c.lng,r})};
ACT.zadm=()=>{const k=($('#z_adm')||{}).value;const q=ADM.find(x=>admKey(x)===k);if(!q)return;zAdd({label:q[1]+' ('+(C[q[0]]?C[q[0]].n:q[0])+')',kind:'adm',key:k,lat:q[2],lng:q[3],r:Math.round(Math.sqrt(q[4]/Math.PI)*1.7)})};
ACT.zcc=()=>{const cc=SITE.zc||'IT',cs=CELLS.filter(x=>x[0]===cc);if(cs.length){const A=cs.reduce((s,x)=>s+x[4],0),la=cs.reduce((s,x)=>s+x[2]*x[4],0)/A,ln=cs.reduce((s,x)=>s+x[3]*x[4],0)/A,r=Math.round(Math.max(...cs.map(x=>dist({lat:la,lng:ln},{lat:x[2],lng:x[3]})+Math.sqrt(x[4]/Math.PI)*1.7)));zAdd({label:C[cc].n+' (intero paese)',kind:'cc',key:cc,lat:la,lng:ln,r});return}
 const c2=C[cc].cities;if(!c2.length)return;const la=c2.reduce((q,c)=>q+c.lat,0)/c2.length,ln=c2.reduce((q,c)=>q+c.lng,0)/c2.length,r=Math.max(60,Math.round(Math.max(...c2.map(c=>dist({lat:la,lng:ln},c)))+60));zAdd({label:C[cc].n+' (intero paese)',lat:la,lng:ln,r})};
ACT.zdel=el=>{affZones().list.splice(+el.dataset.i,1);renderMain()};
{const b=PAN.cont;PAN.cont=()=>zoneCard()+b()}

{const sm=setupMagnate;setupMagnate=function(o){const r=sm(o);for(const s of G.sites)s.free1=1;return r}}
/* zone delle affiliazioni sulla mappa */
/* confini reali delle zone sulla mappa (poligoni ZPOLY); le zone a cerchio restano cerchi */
function zoneKeys(a){if(a.kind==='prov')return['P:'+a.key];if(a.kind==='reg')return PROV.filter(q=>q[5]===a.key).map(q=>'P:'+q[1]);if(a.kind==='adm')return['A:'+a.key];
 if(a.kind==='cc')return CELLS.filter(x=>x[0]===a.key).map(zKey);return[]}
function zoneRings(a){const out=[];for(const k of zoneKeys(a)){const z=zdec(k);if(!z)continue;for(const rings of z.polys)out.push(rings.map(r=>{const p=[];for(let i=0;i<r.length;i+=2)p.push([r[i],r[i+1]]);return p}))}return out}
{const rm=refreshMapLayer;refreshMapLayer=function(f){rm(f);try{if(MAPS.g&&MAPS.lay&&G&&G.affZ&&G.affZ.on)for(const a of G.affZ.list){const sty={color:'#e5322d',weight:1.2,fillOpacity:.1,fillColor:'#e5322d'},pl=zoneRings(a);
  if(pl.length)L.polygon(pl,sty).bindTooltip(a.label).addTo(MAPS.lay);else L.circle([a.lat,a.lng],{radius:a.r*1000,color:'#e5322d',weight:1.5,fillOpacity:.06,dashArray:'6 4'}).bindTooltip(a.label).addTo(MAPS.lay)}}catch(e){}}}
/* mod guidati: componenti, greggi, eventi */
{const f0=mfForm,a0=ACT.mfAdd;
 mfForm=function(){
  if(MF.k==='comp')return`<div class="grid2"><div><label>Nome</label><input id="mf_n" maxlength="24" placeholder="es. Bionafta avanzata"></div><div><label>Famiglia</label><select id="mf_cf">${opt([['gas','Componente benzina'],['dsl','Componente gasolio']],'gas')}</select></div>
   <div><label>Costo rispetto al prezzo base (×)</label><input type="number" id="mf_f" step=".01" min=".3" max="2.5" value="1.05"></div><div><label>Densità (kg/m³)</label><input type="number" id="mf_d" step="1" min="600" max="950" value="745"></div><div><label>Zolfo (ppm)</label><input type="number" id="mf_s" step="1" min="0" max="500" value="3"></div></div>
   <h4>Benzina</h4><div class="grid2"><div><label>RON</label><input type="number" id="mf_ron" value="95"></div><div><label>MON</label><input type="number" id="mf_mon" value="86"></div><div><label>Tensione di vapore (kPa)</label><input type="number" id="mf_rvp" value="50"></div><div><label>Benzene (%)</label><input type="number" id="mf_bz" step=".1" value="0"></div><div><label>Aromatici (%)</label><input type="number" id="mf_ar" value="0"></div><div><label>Olefine (%)</label><input type="number" id="mf_ol" value="0"></div></div>
   <h4>Gasolio</h4><div class="grid2"><div><label>Cetano</label><input type="number" id="mf_cn" value="52"></div><div><label>Viscosità (mm²/s)</label><input type="number" id="mf_vi" step=".1" value="3"></div><div><label>Punto di infiammabilità (°C)</label><input type="number" id="mf_fl" value="66"></div><div><label>CFPP (°C)</label><input type="number" id="mf_cf2" value="-8"></div><div><label>IPA (%)</label><input type="number" id="mf_pah" step=".1" value="4"></div></div>`;
  if(MF.k==='crude')return`<div class="grid2"><div><label>Nome del greggio</label><input id="mf_n" maxlength="24" placeholder="es. Ural"></div><div><label>Tipo (cambia le rese)</label><select id="mf_ct">${opt([['wti','Leggero e dolce'],['brent','Medio'],['arab','Pesante e acido']],'brent')}</select></div>
   <div><label>Differenziale vs Brent ($/bbl)</label><input type="number" id="mf_df" step=".5" value="-2"></div><div><label>Densità API</label><input type="number" id="mf_api" value="35"></div><div><label>Zolfo (%)</label><input type="number" id="mf_sf" step=".1" value=".5"></div><div><label>Giorni di consegna</label><input type="number" id="mf_ld" min="2" max="40" value="10"></div></div>`;
  if(MF.k==='event')return`<div class="grid2"><div><label>Nome dell'evento</label><input id="mf_n" maxlength="30" placeholder="es. Sciopero dei porti"></div><div><label>Cosa succede</label><select id="mf_ek">${opt([['brent','Il prezzo del greggio cambia'],['dem','La domanda dei clienti cambia'],['bas',"I prezzi all'ingrosso cambiano"]],'brent')}</select></div>
   <div><label>Variazione (%, anche negativa)</label><input type="number" id="mf_ev" value="10"></div><div><label>Durata (giorni)</label><input type="number" id="mf_ed" min="1" max="60" value="7"></div></div><label>Testo della notizia</label><input id="mf_et" maxlength="120" placeholder="Descrizione che vedrai nelle notizie">`;
  return f0()};
 ACT.mfAdd=()=>{if(!['comp','crude','event'].includes(MF.k))return a0();const n=(mfV('mf_n')||'').trim();if(n.length<2){toast('Scrivi un nome','warn');return}const id=mfSlug(n),N=k=>+mfV(k)||0;
  if(MF.k==='comp'){if(COMP[id]){toast('Esiste già','warn');return}const g=mfV('mf_cf')==='gas',pr={d:N('mf_d'),s:N('mf_s')};
   if(g)Object.assign(pr,{ron:N('mf_ron'),mon:N('mf_mon'),rvp:N('mf_rvp'),bz:N('mf_bz'),ar:N('mf_ar'),ol:N('mf_ol'),ox:0});else Object.assign(pr,{cn:N('mf_cn'),vi:N('mf_vi')||3,fl:N('mf_fl')||66,cf:N('mf_cf2'),pah:N('mf_pah')});
   mfCommit({name:n,components:[{id,name:n,fam:mfV('mf_cf'),factor:N('mf_f')||1,props:pr}]})}
  else if(MF.k==='crude'){if(CR[id]){toast('Esiste già','warn');return}mfCommit({name:n,crudes:[{id,name:n,diff:N('mf_df'),api:N('mf_api')||35,sulfur:N('mf_sf'),lead:Math.max(2,N('mf_ld')||10),yields:Object.assign({},CR[mfV('mf_ct')].y)}]})}
  else{mfCommit({name:n,events:[{name:n,text:(mfV('mf_et')||'').trim()||n,effects:[{k:mfV('mf_ek'),v:N('mf_ev')/100,days:Math.max(1,N('mf_ed')||7)}]}]})}}}

/* ---------- cruscotto della raffineria (magnate) ---------- */
function refDash(s){
 const run=Math.max(1,s.capb*159*s.util),inv=s.inv['cr:'+s.feed]||0,days=inv/run,inb=inboundCrude(s),cr=CR[s.feed],eff=typeof refEff==='function'?refEff(s):1,m=refineryMargin(s),ap=!!(s.autoCrude&&s.autoSell);
 const comps=Object.entries(s.inv).filter(([k,v])=>(k.startsWith('c:'))&&v>1000).map(([k,v])=>({k,v,val:v*keyPrice(k,s.cc)})).sort((a,b)=>b.val-a.val);
 const cv=comps.reduce((q,c)=>q+c.val,0),maxT=Math.max(1,...comps.map(c=>c.val));
 const down=s.down>0,low=days<cr.lead+2&&!inb||(days+inb/ (run) )<cr.lead+1;
 const status=down?`<span class="chip bad">🔧 Ferma ancora ${s.down} giorni</span>`:inv<run*.3&&!inb?`<span class="chip bad">⛽ Senza greggio</span>`:low&&!ap?`<span class="chip warn">⚠️ Scorta di greggio bassa</span>`:`<span class="chip on">✅ In funzione</span>`;
 const todo=[];
 if(!ap)todo.push('Attiva il <b>pilota automatico</b>: compra il greggio e vende i componenti al posto tuo.');
 if(!down&&!ap&&days+inb/run<cr.lead+2)todo.push('Scorta di greggio per '+num(days,1)+' giorni e consegna in '+cr.lead+': <b>ordina greggio</b>.');
 if(cv>s.cap*.04*.05)todo.push('Hai componenti per '+eurM(cv)+' in magazzino: <b>vendili</b> oppure <b>miscelali</b> in un carburante (sezione Operazioni).');
 if((s.wear||0)>70)todo.push('Usura al '+Math.round(s.wear)+'%: programma una <b>revisione</b> prima di un guasto.');
 if(m<0)todo.push('Il margine è negativo: scegli un greggio più conveniente o riduci l\'utilizzo.');
 if(!todo.length)todo.push('Tutto in ordine: non devi fare niente.');
 const box=(t,b)=>`<div class="card" style="flex:1 1 220px;min-width:0;margin:0"><h4 style="margin:0 0 6px">${t}</h4>${b}</div>`;
 return card('Raffineria in sintesi — '+esc(s.name),`<div class="row between wrap">${status}<span class="muted">${ap?'Pilota automatico attivo':'Gestione manuale'}</span></div>
 <p class="muted" style="margin:6px 0">Il greggio arriva, l'impianto lo trasforma in componenti, i componenti si vendono o diventano carburante.</p>
 <div class="row wrap" style="gap:8px;align-items:stretch">
 ${box('1 · Greggio',`<b>${esc(cr.n.split(' (')[0])}</b><br>Scorta: <b>${num(days,1)} giorni</b> (${num(inv/159/1000)}k bbl)<br>In arrivo: ${inb?num(inb/159/1000)+'k bbl':'—'}<br><small class="muted">consegna in ${cr.lead} giorni</small><div class="row wrap" style="margin-top:6px"><button class="btn pri sm" data-a="qcrude">Ordina 10 giorni</button></div>`)}
 ${box('2 · Impianto',`Utilizzo: <b>${Math.round(s.util*100)}%</b><br>Lavora oggi: <b>${down?0:num(Math.min(run,inv)*eff/159/1000,0)}k bbl</b><br>Margine: <b class="${m<0?'neg':'pos'}">${num(m,1)} €/bbl</b><br>Resa: ${Math.round(eff*100)}% · usura ${Math.round(s.wear||0)}%`)}
 ${box('3 · Prodotti',comps.length?`Valore in magazzino: <b>${eurM(cv)}</b><br>${comps.slice(0,4).map(c=>`<div style="display:flex;gap:6px;align-items:center;font-size:12px"><span style="width:70px">${esc(keyName(c.k))}</span><i style="display:block;height:6px;border-radius:3px;background:var(--accent,#4cd685);width:${Math.max(4,60*c.val/maxT)}px"></i><small class="muted">${lit(c.v)}</small></div>`).join('')}<div class="row wrap" style="margin-top:6px"><button class="btn sm" data-a="qsell">Vendi tutto</button></div>`:'Nessun componente in magazzino.<br><small class="muted">Compaiono quando l\'impianto lavora.</small>')}
 </div>
 <h4 style="margin:10px 0 4px">Cosa fare ora</h4><ul class="goals">${todo.map(t=>`<li>${t}</li>`).join('')}</ul>
 <div class="row wrap"><button class="btn sm ${ap?'':'pri'}" data-a="refauto">${ap?'Passa a manuale':'Attiva pilota automatico'}</button></div>`)}
{const b=PAN.siti;PAN.siti=()=>{const h=b();const s=siteById(SITE.id);if(!s||s.type!=='refinery')return h;
 return h.replace(/(<div class="card [^"]*"><h3>Sito<\/h3>)/,refDash(s).replace(/\$/g,'$$$$')+'$1')}}


/* ---------- start-up: obiettivi di avvio e spinta iniziale ---------- */
const STARTQ=[
 {n:'Firma le prime 2 affiliate',d:'Accetta due richieste nella scheda Contratti (valgono 4 contratti: benzina e gasolio)',f:()=>[G.contracts.filter(c=>c.fr).length/2,2],rw:20e3},
 {n:'Crea il tuo carburante',d:'Salva una ricetta nel Laboratorio',f:()=>[G.products.filter(p=>p.cx).length,1],rw:25e3},
 {n:'Produci 1 milione di litri',d:'Miscela carburante nei tuoi siti (Siti → Operazioni, o in automatico per le affiliate)',f:()=>[G.prodTot||0,1e6],rw:40e3},
 {n:'Arriva a 10 affiliate',d:'Più affiliate = più litri e più margine',f:()=>[G.contracts.filter(c=>c.fr).length/2,10],rw:80e3},
 {n:'Un secondo sito',d:'Compra un deposito o una raffineria',f:()=>[G.sites.length,2],rw:120e3},
 {n:'Reputazione 60',d:'Servi bene le affiliate e le tue stazioni',f:()=>[G.co.rep,60],rw:150e3}];
{const pr=produce;produce=function(s,pid,L){const r=pr(s,pid,L);if(r&&r.ok){G.prodTot=(G.prodTot||0)+Math.floor(L)}return r}}
{const sm=setupMagnate;setupMagnate=function(o){const r=sm(o);G.scen=o.scen;if(o.scen==='startup'){G.co.rep=40;G.sq={};for(let i=0;i<80&&G.bo.filter(q=>q.kind==='fr').length<3;i++)genBrandOffers()}return r}}
function startTick(){if(G.mode!=='magnate'||G.scen!=='startup')return;G.sq=G.sq||{};for(let i=0;i<STARTQ.length;i++){if(G.sq[i])continue;let v,t;try{[v,t]=STARTQ[i].f()}catch(e){continue}if(v>=t){G.sq[i]=1;G.cash+=STARTQ[i].rw;G.fin.other+=STARTQ[i].rw;note('🚀 Obiettivo di avvio completato: «'+STARTQ[i].n+'» · +'+eurM(STARTQ[i].rw),'ok')}}}
{const ct=campTick;campTick=function(){ct();startTick()}}
function startCard(){if(G.mode!=='magnate'||G.scen!=='startup')return'';G.sq=G.sq||{};const rows=STARTQ.map((q,i)=>{const d=!!G.sq[i],[v,t]=d?[1,1]:q.f();return`<div class="obj ${d?'done':''}"><div class="row wrap"><b>${d?'✔':'▶'} ${i+1}. ${esc(q.n)}</b><span class="muted">premio ${eurM(q.rw)}</span></div><small class="muted">${esc(q.d)}</small>${d?'':pbar(Math.min(v,t),t)+'<small class="muted">'+num(Math.min(v,t),v<10?1:0)+' / '+num(t)+'</small>'}</div>`}).join('');
 return card('Primi passi della start-up',`<p class="muted">Sei partito da poco: questi obiettivi ti guidano nei primi mesi e pagano un premio.</p>${rows}`)}
{const b=PAN.obj;PAN.obj=()=>startCard()+b()}
