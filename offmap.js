/* ===== mappa offline: confini vettoriali incorporati (Natural Earth, openpolis) + cache delle immagini già viste ===== */
function geoBase(m){
 if(!m.getPane('geo')){const p=m.createPane('geo');p.style.zIndex=150}
 const r=L.canvas({pane:'geo',padding:.4}),add=(g,o)=>L.geoJSON(g,Object.assign({pane:'geo',renderer:r,interactive:false},o)).addTo(m);
 add(OFFMAP.c,{style:{color:'#8aa0b5',weight:1.1,fillColor:'#25384a',fillOpacity:1}});
 add(OFFMAP.l,{style:{color:'#0c151d',weight:.5,fillColor:'#0c151d',fillOpacity:1}});
 add(OFFMAP.a,{style:{color:'#4a6178',weight:.5,fill:false}});
 add(OFFMAP.i,{style:{color:'#4a6178',weight:.6,fill:false}});
 const rs=add(OFFMAP.s,{style:{color:'#6b5d3a',weight:.9,fill:false}}),rm=add(OFFMAP.m,{style:{color:'#c9a24a',weight:1.5,fill:false}});
 const rz=()=>{const z=m.getZoom();rs.setStyle({opacity:z>=6?.9:0});rm.setStyle({weight:z>=8?2.4:1.5})};m.on('zoomend',rz);rz();
 m.getContainer().style.background='#0c151d';
 /* nomi delle città del gioco, visibili da zoom 6 */
 const grp=L.layerGroup(),mk=[];for(const cc in C)for(const c of C[cc].cities)mk.push(L.circleMarker([c.lat,c.lng],{pane:'geo',renderer:r,radius:2.5,color:'#cfd9e3',weight:1,fillColor:'#cfd9e3',fillOpacity:1,interactive:false}).bindTooltip(c.n,{permanent:true,direction:'right',offset:[4,0],className:'offcity'}));
 const upd=()=>{const on=m.getZoom()>=(typeof LITE!=='undefined'?5:6);for(const x of mk){if(on&&!grp.hasLayer(x))grp.addLayer(x);else if(!on&&grp.hasLayer(x))grp.removeLayer(x)}};grp.addTo(m);m.on('zoomend',upd);upd()}

/* cache delle immagini: ogni tile caricato online resta nel dispositivo e si rivede senza Internet */
const TC={db:null,n:0,open(){return TC.p||(TC.p=new Promise(res=>{try{const q=indexedDB.open('bs_tiles',1);q.onupgradeneeded=()=>q.result.createObjectStore('m');q.onsuccess=()=>{TC.db=q.result;res(TC.db)};q.onerror=()=>res(null)}catch(e){res(null)}}))},
 async get(u){const d=await TC.open();if(!d)return null;return new Promise(res=>{try{const r=d.transaction('m').objectStore('m').get(u);r.onsuccess=()=>res(r.result||null);r.onerror=()=>res(null)}catch(e){res(null)}})},
 async put(u,b){const d=await TC.open();if(!d)return;try{d.transaction('m','readwrite').objectStore('m').put(b,u);TC.n++}catch(e){}},
 async count(){const d=await TC.open();if(!d)return 0;return new Promise(res=>{try{const r=d.transaction('m').objectStore('m').count();r.onsuccess=()=>res(r.result);r.onerror=()=>res(0)}catch(e){res(0)}})},
 async clear(){const d=await TC.open();if(!d)return;try{d.transaction('m','readwrite').objectStore('m').clear()}catch(e){}}};
if(typeof L!=='undefined'){
 const CTile=L.TileLayer.extend({createTile(c,done){const img=document.createElement('img');img.alt='';img.setAttribute('role','presentation');const u=this.getTileUrl(c);
  const show=b=>{const o=URL.createObjectURL(b);img.onload=()=>{URL.revokeObjectURL(o);done(null,img)};img.onerror=e=>{URL.revokeObjectURL(o);done(e,img)};img.src=o};
  const direct=()=>{img.onload=()=>done(null,img);img.onerror=e=>done(e,img);img.src=u};
  TC.get(u).then(b=>{if(b)return show(b);if(navigator.onLine===false){return done(new Error('offline'),img)}
   fetch(u,{mode:'cors'}).then(r=>r.ok?r.blob():Promise.reject()).then(b=>{TC.put(u,b);show(b)}).catch(direct)}).catch(direct);return img}});
 L.tileLayer=(u,o)=>new CTile(u,o);
 /* pulsante «Offline» sulla mappa */
 const oi=initMap;initMap=function(id,center,zoom){const m=oi(id,center,zoom);if(!m)return m;
  const ctl=L.control({position:'topleft'});ctl.onAdd=()=>{const d=L.DomUtil.create('div','maptog');d.innerHTML='<button type="button">💾 Mappe offline</button>';L.DomEvent.disableClickPropagation(d);d.firstChild.addEventListener('click',()=>offDlg(m));return d};ctl.addTo(m);return m}}
const tx=(lng,z)=>Math.floor((lng+180)/360*Math.pow(2,z)),ty=(lat,z)=>{const r=lat*Math.PI/180;return Math.floor((1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*Math.pow(2,z))};
function baseLayer(m){let lay=null;m.eachLayer(l=>{if(l instanceof L.TileLayer&&l._url&&!/Reference/.test(l._url))lay=l});return lay}
function tileList(lay,bb,z0,z1){const out=[];for(let z=z0;z<=z1;z++){const x0=tx(bb[1],z),x1=tx(bb[3],z),y0=ty(bb[2],z),y1=ty(bb[0],z);for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)out.push(L.Util.template(lay._url,{s:'a',x,y,z,r:''}));if(out.length>60000)break}return out}
/* aree scaricabili: [etichetta, [sud, ovest, nord, est]] */
function offAreas(m){const A=[['view','Area visibile sulla mappa'],],bb={},b=m.getBounds();bb.view=[b.getSouth(),b.getWest(),b.getNorth(),b.getEast()];
 const box=cs=>{let a=90,w=180,n=-90,e=-180;for(const q of cs){const r=Math.sqrt(q[4]/Math.PI)*1.2,dl=r/111,dg=r/(111*Math.cos(q[2]*Math.PI/180));a=Math.min(a,q[2]-dl);n=Math.max(n,q[2]+dl);w=Math.min(w,q[3]-dg);e=Math.max(e,q[3]+dg)}return[a,w,n,e]};
 for(const rg of [...new Set(PROV.map(q=>q[5]))].sort()){A.push(['r:'+rg,'Italia · '+rg]);bb['r:'+rg]=box(PROV.filter(q=>q[5]===rg).map(q=>[0,0,q[2],q[3],q[4]]))}
 for(const cc of Object.keys(C).sort((x,y)=>C[x].n.localeCompare(C[y].n))){const cs=CELLS.filter(x=>x[0]===cc);if(!cs.length)continue;A.push(['c:'+cc,C[cc].n+' (intero paese)']);bb['c:'+cc]=box(cs.map(x=>[0,0,x[2],x[3],x[4]]))}
 return{A,bb}}
async function offDlg(m){const n=await TC.count(),{A,bb}=offAreas(m),lay=baseLayer(m);
 const LV=[[9,'Panoramica (strade principali)'],[11,'Provinciale (statali e provinciali)'],[13,'Dettagliato (quasi tutte le strade)'],[15,'Massimo (ogni via)']];
 info(`<h3>Mappe offline</h3><p>Il gioco ha già una <b>mappa vettoriale incorporata</b> (confini, regioni, province, autostrade e strade principali, città) che funziona senza Internet. Per vedere <b>tutte le strade</b> senza rete scarica prima le immagini dell'area, con il Wi-Fi: restano nel dispositivo.</p><p>Immagini salvate: <b id="tcn">${num(n)}</b></p>
 <div class="row wrap"><select id="tc_a">${opt(A,'view')}</select><select id="tc_z">${opt(LV,11)}</select></div><p class="muted" id="tcest"></p><div class="row wrap"><button class="btn pri sm" id="tcgo">Scarica</button> <button class="btn sm" id="tcstop" disabled>Ferma</button> <button class="btn sm warn" id="tcclr">Svuota la cache</button></div><p class="muted" id="tcst"></p><p class="muted">Usa il livello della mappa selezionato in alto a destra (consigliata «Mappa»; le immagini del satellite pesano molto di più). Il «Massimo» occupa spazio: una regione può richiedere centinaia di MB. I server delle mappe hanno limiti d'uso: scarica solo le aree che ti servono.</p>`);
 const MAX=20000;let list=[],stop=false;
 const est=()=>{if(!lay){$('#tcest').textContent='Nessun livello di mappa attivo.';return}const b=bb[$('#tc_a').value],z=+$('#tc_z').value,mz=lay.options.maxNativeZoom||18;list=tileList(lay,b,Math.max(3,Math.min(z,mz)>5?4:3),Math.min(z,mz));$('#tcest').innerHTML='Servono circa <b>'+num(list.length)+'</b> immagini (≈ '+num(list.length*18/1024,0)+' MB)'+(list.length>MAX?' — <b class="neg">troppe</b>: scegli un\'area o un livello più piccoli':'');$('#tcgo').disabled=!list.length||list.length>MAX};
 $('#tc_a').onchange=est;$('#tc_z').onchange=est;est();
 $('#tcclr').onclick=async()=>{await TC.clear();$('#tcn').textContent='0';$('#tcst').textContent='Cache svuotata.'};
 $('#tcstop').onclick=()=>{stop=true};
 $('#tcgo').onclick=async()=>{$('#tcgo').disabled=true;$('#tcstop').disabled=false;stop=false;let ok=0,ko=0,i=0,sk=0;const st=$('#tcst'),run=async()=>{while(i<list.length&&!stop){const u=list[i++];try{if(await TC.get(u))sk++;else{const r=await fetch(u,{mode:'cors'});if(!r.ok)throw 0;await TC.put(u,await r.blob());ok++}}catch(e){ko++}if((ok+ko+sk)%10===0)st.textContent='Fatto '+(ok+sk)+' / '+list.length+(ko?' · errori '+ko:'');await new Promise(r=>setTimeout(r,50))}};
  await Promise.all([run(),run(),run()]);st.textContent=(stop?'Fermato: ':'Fatto: ')+(ok+sk)+' immagini disponibili offline'+(ko?', '+ko+' non raggiungibili':'')+'.';$('#tcn').textContent=num(await TC.count());$('#tcstop').disabled=true;$('#tcgo').disabled=false}}
