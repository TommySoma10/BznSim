/* ===== v2.8: prezzi realistici per paese + mappa Europa con tutti i distributori ===== */
/* adeguamento (€/L, IVA esclusa) che porta il livello dei prezzi a quello tipico reale, benzina/gasolio */
const CAL={IT:[.035,-.015],FR:[.085,.055],DE:[.125,.18],ES:[.105,.07],PT:[.19,.205],GB:[.075,.08],IE:[.07,.045],NL:[.185,.15],BE:[.06,.11],LU:[.155,.125],CH:[.26,.23],AT:[.115,.08],PL:[.015,.06],CZ:[.075,.1],SK:[.135,.13],HU:[.06,.1],SI:[.075,.055],HR:[.055,.005],RS:[.175,.22],BA:[.225,.245],ME:[.165,.165],AL:[.33,.27],MK:[.17,.175],GR:[.135,.22],BG:[.035,.08],RO:[.08,.145],MD:[.165,.16],DK:[.075,.06],SE:[-.095,.065],NO:[-.185,.03],FI:[.02,.135],IS:[.205,.26],EE:[.045,.04],LV:[.125,.13],LT:[.09,.145],MT:[-.07,-.125],CY:[.045,.075],TR:[-.46,-.445],UA:[.125,.08]};
const calL=(cc,fam)=>{const c=CAL[cc];if(!c)return 0;return fam==='gas'?c[0]:fam==='dsl'?c[1]:0};

/* ---- paese di un punto (poligoni dei confini) ---- */
let _ccBox=null;
function ccAt(lat,lng){
 if(!_ccBox){_ccBox=[];for(const c of GEO){if(!c.c)continue;for(const r of c.p){let a=1e9,b=-1e9,d=1e9,e=-1e9;for(const q of r){if(q[0]<a)a=q[0];if(q[0]>b)b=q[0];if(q[1]<d)d=q[1];if(q[1]>e)e=q[1]}_ccBox.push({c:c.c,r,a,b,d,e})}}}
 for(const o of _ccBox){if(lng<o.a||lng>o.b||lat<o.d||lat>o.e)continue;let ins=false;const r=o.r;for(let i=0,j=r.length-1;i<r.length;j=i++){const xi=r[i][0],yi=r[i][1],xj=r[j][0],yj=r[j][1];if((yi>lat)!==(yj>lat)&&lng<(xj-xi)*(lat-yi)/(yj-yi)+xi)ins=!ins}if(ins)return o.c}
 return nearestCC(lat,lng)}

/* ---- stima del prezzo di un distributore reale ---- */
const HWY_RE=/autostrad|autobahn|aire d|raststätte|rasthof|area di servizio|service area|autoroute|autopista|motorway|\bads\b|autogrill|tankstelle bab/i;
function osmBrand(t){const br=(t.brand||t.operator||t.name||'').toLowerCase();return br?Object.values(BR).find(x=>br.includes(x.n.toLowerCase())||x.n.toLowerCase().includes(br)||br.includes(x.id)):null}
function estPx(x,key){if(x.rp&&x.rp[key])return x.rp[key];const cc=x.cc,b=x.bo,base=compTarget(cc,key,0),day=Math.floor(G.t/1440);
 let off=b?(b.mk-.03)*.6:-.022;if(x.hwy)off+=.11;if(/lidl|aldi|esselunga|coop|conad|auchan|leclerc|carrefour|intermarch|mercadona|eroski|tesco|asda|sainsbury|costco|ipercoop|iper\b|self/i.test((x.name||'')+' '+(x.brand||'')))off-=.045;
 off+=(hs(String(x.id))-.5)*.02+(hs(x.id+'d'+day)-.5)*.006;return Math.round((base+off*(1+C[cc].vat))*1000)/1000}
const EU={fk:'b95',on:1,box:null,list:[],busy:0,msg:''};
const EUK=[['b95','Benzina 95'],['d','Diesel'],['b98','Benzina 98'],['b100','Benzina 100'],['dp','Diesel premium']];
const pxCol=(rel)=>rel<-.02?'#3fb96a':rel>.03?'#e5534b':'#e0a526';
const ppx=(txt,col,cls)=>L.divIcon({className:'',html:`<div class="ppx ${cls||''}" style="background:${col}">${txt}</div>`,iconSize:[cls==='cc'?64:46,cls==='cc'?20:16],iconAnchor:[cls==='cc'?32:23,8]});
function euOverview(){
 const key=EU.fk,rows=Object.keys(C).map(cc=>({cc,p:compTarget(cc,key,0),c:C[cc]})).sort((a,b)=>a.p-b.p),n=rows.length;
 rows.forEach((r,i)=>{const col=i<n/3?'#3fb96a':i>=2*n/3?'#e5534b':'#e0a526',c=r.c.cities[0];
  L.marker([c.lat,c.lng],{icon:ppx(r.cc+' '+pr(r.p),col,'cc')}).bindTooltip(esc(r.c.n)+' · prezzo medio stimato '+pr(r.p)+' €/L').on('click',()=>MAPS.g.setView([c.lat,c.lng],10)).addTo(MAPS.osm)})}
function euStations(){
 const z=MAPS.g.getZoom(),b=MAPS.g.getBounds().pad(.1),key=EU.fk,own=[];
 if(G.mode==='station')for(const st of G.stations){own.push(st);for(const c of st.comps)own.push(c)}
 let k=0;const dup=x=>own.some(o=>Math.abs(o.lat-x.lat)<.0004&&Math.abs(o.lng-x.lng)<.0006);
 for(const x of EU.list){if(!b.contains([x.lat,x.lng])||k>900)continue;if(own.length&&dup(x))continue;k++;
  const px=estPx(x,key),rel=px-compTarget(x.cc,key,0),col=(G.mode==='magnate'&&(G.bo||[]).some(o=>o.osm===x.id))?'#ffd24a':pxCol(rel);
  const pop=`<b>${esc(x.name)}</b><br>${esc(x.brand||'Indipendente')} · ${esc(C[x.cc]?C[x.cc].n:x.cc)}${x.hwy?' · autostrada/area di servizio':''}${x.addr?'<br>'+esc(x.addr):''}<br><b>${pr(px)} €/L</b> <small>${x.emb&&x.dp&&x.dp[key]!=null?'(prezzo di gioco, scarto reale)':x.rp&&x.rp[key]?'(prezzo reale MIMIT)':'(stima del gioco, non prezzo reale)'}</small>${G.mode==='magnate'?(G.bo||[]).some(o=>o.osm===x.id)?'<br><b>★ Ha inviato un\'offerta di affiliazione</b> (scheda Marchio)':'<br><small>Può inviarti un\'offerta per entrare nel tuo marchio.</small>':''}${sbBtn(x)}`;
  if(z>=12)sbPop(L.marker([x.lat,x.lng],{icon:ppx(pr(px),col)}),pop).addTo(MAPS.osm);
  else sbPop(L.circleMarker([x.lat,x.lng],{radius:5,color:'#fff',weight:1,fillColor:col,fillOpacity:.95}),pop).bindTooltip(pr(px)).addTo(MAPS.osm)}
 euStatus(EU.msg||('Distributori mostrati: '+k+' · prezzi stimati dal modello di mercato del gioco'))}
function euStatus(t){const e=$('#eust');if(e)e.textContent=t}
async function osmLoad(){
 if(!MAPS.g||!MAPS.osm||typeof L==='undefined')return;const z=MAPS.g.getZoom();MAPS.osm.clearLayers();
 if(!EU.on){euStatus('Distributori reali nascosti');return}
 if(z<10){euOverview();euStatus('Prezzo medio per paese · avvicinati (zoom 10+) per vedere ogni distributore');return}
 const v=MAPS.g.getBounds(),bx=EU.box;
 if(bx&&v.getSouth()>=bx[0]&&v.getWest()>=bx[1]&&v.getNorth()<=bx[2]&&v.getEast()<=bx[3]){euStations();return}
 if(EU.busy)return;EU.busy=1;const pad=.3,S=v.getSouth()-(v.getNorth()-v.getSouth())*pad,N=v.getNorth()+(v.getNorth()-v.getSouth())*pad,Wb=v.getWest()-(v.getEast()-v.getWest())*pad,E=v.getEast()+(v.getEast()-v.getWest())*pad,q=[S,Wb,N,E].map(x=>x.toFixed(4)).join(',');
 euStatus('Carico i distributori reali…');
 let j=null;for(const ep of['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter']){
  try{const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),20000);const r=await fetch(ep,{method:'POST',body:'data='+encodeURIComponent('[out:json][timeout:25];nwr["amenity"="fuel"]('+q+');out center 900;'),headers:{'Content-Type':'application/x-www-form-urlencoded'},signal:ctl.signal});clearTimeout(to);if(r.ok){j=await r.json();break}}catch(e){}}
 EU.busy=0;
 if(!j){EU.msg='Distributori reali non raggiungibili (rete bloccata?). Mappe e prezzi medi per paese funzionano.';euStatus(EU.msg);return}
 EU.msg='';EU.box=[S,Wb,N,E];
 EU.list=(j.elements||[]).map(e=>{const t=e.tags||{},la=e.lat!=null?e.lat:e.center&&e.center.lat,ln=e.lon!=null?e.lon:e.center&&e.center.lon;if(la==null)return null;const bo=osmBrand(t),nm=t.name||t.brand||t.operator||'Distributore';
  return{id:e.id,name:nm,brand:bo?bo.n:(t.brand||t.operator||''),bo,bc:bo?bo.c:'#8896a6',lat:la,lng:ln,cc:ccAt(la,ln),hwy:HWY_RE.test(nm+' '+(t.operator||'')+' '+(t.brand||'')+' '+(t['addr:street']||'')),addr:[t['addr:street'],t['addr:housenumber'],t['addr:city']].filter(Boolean).join(' ')}}).filter(Boolean);
 OSM.list=EU.list;MAPS.osm.clearLayers();euStations()}
CHG.mpf=el=>{EU.fk=el.value;osmLoad();renderMapSide()};
CHG.mpon=el=>{EU.on=el.checked?1:0;osmLoad()};
{const base=renderMapSide;renderMapSide=function(){base();const s=$('#mapSide');if(!s)return;const key=EU.fk;
 const rows=Object.keys(C).map(cc=>({cc,p:compTarget(cc,key,0)})).sort((a,b)=>a.p-b.p),mn=rows[0].p,mx=rows[rows.length-1].p;
 s.insertAdjacentHTML('afterbegin',card('Prezzi in Europa',`<div class="row wrap"><select data-ch="mpf">${opt(EUK,key)}</select><label><input type="checkbox" ${EU.on?'checked':''} data-ch="mpon"> Mostra i distributori</label><button class="btn xs" data-a="eufit">🌍 Vista Europa</button><button class="btn xs" data-a="euhome">📍 Le mie stazioni</button></div>
  <div class="eulg"><span><i style="background:#3fb96a"></i>economico</span><span><i style="background:#e0a526"></i>nella media</span><span><i style="background:#e5534b"></i>caro</span></div>
  <p class="muted" id="eust">…</p><p class="muted">Posizioni e marchi vengono da OpenStreetMap; i prezzi sono una stima del modello di mercato del gioco (paese, marchio, autostrada, giorno), non i prezzi reali del momento.</p>
  <details><summary>Classifica paesi (${EUK.find(x=>x[0]===key)[1]})</summary><div class="scroll" style="max-height:16rem"><table class="tbl"><tbody>${rows.map(r=>`<tr><td>${esc(C[r.cc].n)}</td><td class="r"><b>${pr(r.p)}</b></td><td style="width:34%"><div class="pbar"><i style="width:${Math.round(35+65*(r.p-mn)/Math.max(.01,mx-mn))}%"></i></div></td></tr>`).join('')}</tbody></table></div></details>`));
 setTimeout(osmLoad,50)}}

ACT.eufit=()=>{if(MAPS.g)MAPS.g.setView([49,10],5)};ACT.euhome=()=>{if(MAPS.g)refreshMapLayer(true)};
