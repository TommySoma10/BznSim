/* ---------- ext26: siti reali incorporati (raffinerie, terminali, depositi di OpenStreetMap) ----------
   I dati stanno nel file stesso (realsites.js, generato da fetch_real.py + build.py), quindi funzionano anche nella versione Lite offline.
   Senza realsites.json la scheda non compare. */
const RS={t:'d',q:'',size:''};
const rsRows=()=>typeof REALSITES==='undefined'?[]:REALSITES.rows;
function rsOwned(r){return G.sites.some(s=>Math.abs(s.lat-r[2])<.01&&Math.abs(s.lng-r[3])<.01)}
function rsList(){const ref=G.sites.length?G.sites[G.sites.length-1]:G.stations[0];const q=RS.q.trim().toLowerCase();
 return rsRows().map((r,i)=>({r,i,d:ref?dist(ref,{lat:r[2],lng:r[3]}):0})).filter(x=>x.r[0]===RS.t&&(!q||(x.r[1]+' '+x.r[4]).toLowerCase().includes(q))).sort((a,b)=>a.d-b.d)}
function rsCard(){if(G.mode!=='magnate'||!rsRows().length)return'';
 const sizes=RS.t==='d'?[5e6,10e6,20e6,40e6,80e6]:[30000,60000,100000,250000],size=sizes.includes(+RS.size)?+RS.size:sizes[1];
 const L=rsList().slice(0,12);
 const rows=L.map(x=>{const r=x.r,p={lat:r[2],lng:r[3]},cc=(typeof countryOf==='function'&&countryOf(p))||nearestCountry(p),ok=C[cc]&&!rsOwned(r),v=C[cc]?siteCost(RS.t==='r'?'refinery':'depot',cc,size):0;
  return`<tr><td>${esc(r[1])}${r[4]?`<br><small class="muted">${esc(r[4])}</small>`:''}</td><td>${C[cc]?esc(C[cc].n):'—'}</td><td class="r">${num(x.d)} km</td><td class="r"><button class="btn xs" data-a="rsbuy" data-i="${x.i}" ${ok&&G.cash>=v?'':'disabled'}>${rsOwned(r)?'Già tuo':'Acquista · '+eurM(v)}</button></td></tr>`}).join('');
 return card('Siti reali (dati incorporati)',`<div class="row wrap"><select id="rs_t" data-ch="rsform">${opt([['d','Depositi e terminali'],['r','Raffinerie']],RS.t)}</select><select id="rs_size" data-ch="rsform">${opt(sizes.map(v=>[v,RS.t==='d'?lit(v):num(v)+' bbl/giorno']),size)}</select><input id="rs_q" data-ch="rsform" placeholder="Cerca per nome o operatore" value="${esc(RS.q)}" style="flex:1;min-width:160px"></div>
 <p class="muted">Impianti realmente esistenti (${num(rsRows().filter(r=>r[0]===RS.t).length)} in elenco), dal più vicino al tuo ultimo sito. Acquistandone uno il sito viene messo proprio lì, con la capacità che scegli qui sopra, non quella reale. Funziona anche offline.</p>
 <div class="scroll"><table class="tbl"><thead><tr><th>Impianto</th><th>Paese</th><th class="r">Distanza</th><th></th></tr></thead><tbody>${rows||'<tr><td colspan="4" class="muted">Nessun risultato.</td></tr>'}</tbody></table></div>
 <p class="muted">Dati © OpenStreetMap contributors (ODbL).</p>`)}
CHG.rsform=()=>{RS.t=$('#rs_t').value;RS.size=$('#rs_size').value;RS.q=$('#rs_q').value;renderMain()};
ACT.rsbuy=el=>{const r=rsRows()[+el.dataset.i];if(!r)return;const p={lat:r[2],lng:r[3]},cc=(typeof countryOf==='function'&&countryOf(p))||nearestCountry(p);if(!C[cc])return toast('Paese non presente nel gioco','warn');
 const type=r[0]==='r'?'refinery':'depot',sizes=type==='depot'?[5e6,10e6,20e6,40e6,80e6]:[30000,60000,100000,250000],size=sizes.includes(+RS.size)?+RS.size:sizes[1];
 let city=C[cc].cities[0].n,m=1e9;for(const c of C[cc].cities){const d=dist(c,p);if(d<m){m=d;city=c.n}}
 const res=buySite(type,cc,city,size,{lat:p.lat,lng:p.lng,addr:r[1]});if(msgRes(res)){SITE.id=res.s.id;res.s.name=(type==='refinery'?'Raffineria ':'Deposito ')+r[1].slice(0,34);res.s.real=1;if(typeof refreshMapLayer==='function')refreshMapLayer()}renderMain()};
{const b=PAN.siti;PAN.siti=()=>{const h=b();return G.mode==='magnate'?h+rsCard():h}}
