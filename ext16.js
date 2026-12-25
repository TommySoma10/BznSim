function wCC(){const ks=Object.keys(C),w=ks.map(k=>C[k].cities.length),t=w.reduce((a,b)=>a+b,0);let r=Math.random()*t;for(let i=0;i<ks.length;i++){r-=w[i];if(r<=0)return ks[i]}return ks[0]}
/* ===== v2.9: magnate = rete di affiliati; offerte dalle stazioni, niente gestione diretta ===== */
const FRM_OSM=()=>(typeof EU!=='undefined'&&EU.list)?EU.list:[];
function frTaken(id){return G.contracts.some(c=>c.osm===id)||(G.bo||[]).some(o=>o.osm===id)}
function presenceOk(p){const pts=G.sites.concat(G.stations);return pts.length&&pts.some(s=>dist(s,p)<900)}
function genBrandOffers(){
 G.bo=(G.bo||[]).filter(o=>o.exp>G.t);if(G.mode!=='magnate')return;
 const open=G.bo.filter(o=>o.kind==='fr').length,nfr=G.contracts.filter(c=>c.fr).length/2;
 const f=(typeof frFactor==='function'&&G.contracts.length)?1:1,pol=(G.co.floor&&G.co.floor.b95)?Math.max(.3,Math.min(1,1-(G.co.floor.b95/Math.max(.5,mktAvg(G.co.cc,'b95'))-1)*6)):1;
 const p=clamp((.14+G.co.rep/250+Math.min(.2,G.stations.length*.012)+nfr*.004)*pol,.04,.6);
 if(open<6&&Math.random()<p){
  const real=FRM_OSM().filter(x=>!frTaken(x.id)&&presenceOk(x)&&(!x.bo||x.bo.id!=='own'));let o=null;
  if(real.length&&Math.random()<.85){const x=real[rint(0,real.length-1)],rd=x.hwy?'hwy':'main';
   o={id:'b'+(G.nid++),kind:'fr',who:x.name+(x.addr?' · '+x.addr:''),osm:x.id,cur:x.brand||'indipendente',cc:x.cc,lat:x.lat,lng:x.lng,road:rd,Lw:rint(2,8)*10000*(x.hwy?1.6:1),mk:offMk(x.lat,x.lng),weeks:rint(52,156),exp:G.t+10*1440,real:1}}
  else{for(let k=0;k<20&&!o;k++){const cc=wCC(),city=C[cc].cities[rint(0,C[cc].cities.length-1)];if(!presenceOk(city))continue;
   o={id:'b'+(G.nid++),kind:'fr',who:'Stazione indipendente '+city.n,cur:'indipendente',cc,lat:city.lat+rnd(-.3,.3),lng:city.lng+rnd(-.3,.3),road:['main','urban','rural','hwy'][rint(0,3)],Lw:rint(2,8)*10000,mk:offMk(city.lat,city.lng),weeks:rint(52,156),exp:G.t+10*1440}}}
  if(o){G.bo.push(o);note('🏷️ Offerta di affiliazione da «'+o.who.split(' · ')[0]+'» ('+C[o.cc].n+')','ok')}}
 if(G.stations.length>2&&Math.random()<.04){const st=G.stations[rint(0,G.stations.length-1)];if(!st.sale)G.bo.push({id:'b'+(G.nid++),kind:'bid',sid:st.id,who:FIRM[rint(0,FIRM.length-1)]+' Holding',price:Math.round(st.val*rnd(.85,1.35)),exp:G.t+7*1440})}}
/* accettazione: segna i contratti con l'identità della stazione */
{const old=ACT.boacc;ACT.boacc=el=>{const o=(G.bo||[]).find(x=>x.id===el.dataset.id);const n0=G.contracts.length;old(el);
 if(o&&o.kind==='fr'&&G.contracts.length>n0)for(const c of G.contracts.slice(n0)){c.osm=o.osm;c.name=o.who}
 if(TAB==='mappa'){renderMapSide();refreshMapLayer(false)}}}
{const old=ACT.bodec;ACT.bodec=el=>{old(el);if(TAB==='mappa'){renderMapSide();refreshMapLayer(false)}}}
/* affiliati sulla mappa */
function mapAffil(pts){if(G.mode!=='magnate'||!MAPS.lay)return;const seen={};
 for(const c of G.contracts){if(!c.fr||seen[c.who])continue;seen[c.who]=1;if(c.lat==null)continue;pts.push([c.lat,c.lng]);
  const cc=c.cc,vat=C[cc].vat,fl=(G.co.floor||{}).b95||0,ce=(G.co.ceil||{}).b95||1e9;let px=compTarget(cc,'b95',0)+.012*(1+vat);px=Math.min(ce,Math.max(fl,px));
  L.marker([c.lat,c.lng],{icon:L.divIcon({className:'',html:`<div class="pill-mk own" style="--c:${G.co.c1}">🤝 ${pr(px)}</div>`,iconSize:[86,26],iconAnchor:[43,13]})}).bindPopup(`<b>${esc((c.name||c.who).replace(' (affiliata)',''))}</b><br>Affiliata al tuo marchio · ${esc(C[cc].n)}<br>Prezzo stimato ${pr(px)} €/L<br><small>Ricarico +${num(c.mk*100,1)} c/L · scade tra ${Math.max(0,Math.round((c.end-G.t)/10080))} sett.</small>`).addTo(MAPS.lay)}}
/* barra laterale della mappa: offerte e rete */
{const base=renderMapSide;renderMapSide=function(){base();const s=$('#mapSide');if(!s||G.mode!=='magnate')return;
 for(const c of s.querySelectorAll('.card'))if(c.querySelector('[data-a=mapbuy]'))c.remove();
 const offs=(G.bo||[]).filter(o=>o.kind==='fr'),aff=new Set(G.contracts.filter(c=>c.fr).map(c=>c.who)).size;
 const rows=offs.map(offerRow).join('')||'<p class="muted">Nessuna offerta al momento. Le stazioni ti scrivono se il tuo marchio è conosciuto, vicino a loro e con prezzi minimi ragionevoli.</p>';
 s.insertAdjacentHTML('afterbegin',card('Offerte di affiliazione ('+offs.length+')',`<p class="muted">Le stazioni affiliate restano dei loro proprietari: si propongono da sole per esporre il tuo marchio. Rete affiliata: <b>${aff}</b> stazioni.</p><div class="slist">${rows}</div>`))}}
ACT.oflook=el=>{const o=(G.bo||[]).find(x=>x.id===el.dataset.id);if(o&&MAPS.g)MAPS.g.setView([o.lat,o.lng],14)};
/* rete: cambio insegna per stazione (da scheda Marchio) */
function netCard(){const rows=G.stations.map(st=>{const d=st.last||{L:{},rev:0,cogs:0,shop:0,shopC:0},u=d.rev-d.cogs+d.shop-d.shopC,p=C[st.cc].pi,bl=brandsFor(st.cc),
  opts=[['own','Il tuo marchio'],['white','Pompa bianca']].concat(bl.map(b=>[b.id,b.n]));
  return`<tr><td><b>${esc(st.name)}</b><br><small class="muted">${esc(C[st.cc].n)} · ${esc(ROAD[st.road].n)} · utile ieri ${eurM(u)}</small></td><td><select id="nrb-${st.id}">${opt(opts,st.brand)}</select></td><td><button class="btn xs" data-a="netrb" data-id="${st.id}">Cambia</button></td></tr>`}).join('');
 return card('La tua rete di stazioni',`<p class="muted">Le stazioni di proprietà lavorano da sole (prezzi in linea col mercato e dentro la tua politica prezzi, rifornimenti automatici). Qui scegli l'insegna di ognuna: tuo marchio, pompa bianca o affiliazione a un marchio concorrente. Cambiare costa 25.000 € (40.000 € per un marchio concorrente), moltiplicati per il costo della vita del paese.</p><div class="scroll"><table class="tbl"><tbody>${rows}</tbody></table></div>`)}
ACT.netrb=el=>{const st=G.stations.find(s=>s.id===el.dataset.id),b=($('#nrb-'+el.dataset.id)||{}).value;if(!st||!b||b===st.brand)return;const aff=b!=='own'&&b!=='white';
 if(!spend((aff?40000:25000)*C[st.cc].pi,st))return;st.brand=b;if(typeof clampPx==='function')for(const f of st.fuels)st.prices[f]=Math.round(clampPx(st,f,st.prices[f])*1000)/1000;stRates(st);toast('Insegna cambiata: '+brandObj(st).n,'ok');renderMain()};
{const b=PAN.brand;PAN.brand=()=>b()+netCard()}
{const old=ACT.gpick;ACT.gpick=el=>{if(G.mode!=='magnate')return old(el);const r=GRES[+el.dataset.i];if(r&&MAPS.g)MAPS.g.setView([r.lat,r.lng],15)}}
