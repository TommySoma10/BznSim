/* ===== ESTENSIONI: limiti di prezzo, affiliati, indirizzi, mappa paesi, pompe, prodotti ===== */
const ISO3={IT:'ITA',FR:'FRA',DE:'DEU',ES:'ESP',PT:'PRT',GB:'GBR',IE:'IRL',NL:'NLD',BE:'BEL',LU:'LUX',CH:'CHE',AT:'AUT',PL:'POL',CZ:'CZE',SK:'SVK',HU:'HUN',SI:'SVN',HR:'HRV',RS:'SRB',BA:'BIH',ME:'MNE',AL:'ALB',MK:'MKD',GR:'GRC',BG:'BGR',RO:'ROU',MD:'MDA',DK:'DNK',SE:'SWE',NO:'NOR',FI:'FIN',IS:'ISL',EE:'EST',LV:'LVA',LT:'LTU',MT:'MLT',CY:'CYP',TR:'TUR',UA:'UKR'};
const PTYPE={std:{n:'Standard',sp:1,cap:11,cost:16000,op:18},fast:{n:'Alta velocità',sp:1.6,cap:16,cost:28000,op:30},hgv:{n:'Camion (HGV)',sp:.9,cap:7,cost:38000,op:34}};
const NZ={1:{n:'Singola',cost:0,b:0},2:{n:'Doppia',cost:4000,b:.12},3:{n:'Tripla',cost:9000,b:.24},4:{n:'Quadrupla',cost:15000,b:.34}};
const SHOP=[
 {id:'caffe',n:'Caffè e bar',ic:'☕',ref:1.2,mg:.72,p:.10,lvl:0,food:0},{id:'snack',n:'Snack e dolci',ic:'🍫',ref:2.2,mg:.35,p:.12,lvl:0,food:0},
 {id:'bibite',n:'Bibite e acqua',ic:'🥤',ref:2,mg:.38,p:.12,lvl:0,food:0},{id:'giorn',n:'Giornali e riviste',ic:'📰',ref:2.5,mg:.22,p:.03,lvl:0,food:0},
 {id:'olio',n:'Olio motore e liquidi',ic:'🛢️',ref:14,mg:.30,p:.025,lvl:1,food:0},{id:'adblue',n:'AdBlue',ic:'💧',ref:12,mg:.40,p:.02,lvl:1,food:0},
 {id:'tab',n:'Tabacchi e gratta e vinci',ic:'🎟️',ref:6,mg:.10,p:.05,lvl:1,food:0},{id:'bombole',n:'Bombole gas',ic:'🔥',ref:28,mg:.20,p:.008,lvl:1,food:0},
 {id:'acc',n:'Accessori auto',ic:'🧰',ref:18,mg:.38,p:.012,lvl:2,food:0},{id:'spesa',n:'Alimentari e spesa',ic:'🛒',ref:11,mg:.28,p:.04,lvl:2,food:0},
 {id:'pan',n:'Panini e tavola calda',ic:'🥪',ref:6.5,mg:.62,p:.07,lvl:0,food:1},{id:'pasto',n:'Pasti completi',ic:'🍝',ref:13,mg:.58,p:.04,lvl:0,food:2},
 {id:'menu',n:'Menù camionisti',ic:'🍖',ref:12,mg:.55,p:.03,lvl:0,food:2,truck:1}];

function ensureSt(st){
 if(!st.pcfg){st.pcfg=[];for(let i=0;i<st.pumps;i++)st.pcfg.push({t:'std',nz:2})}
 st.food=st.food||0;st.mech=st.mech||0;st.tm=st.tm||1;if(!st.evc){st.evc=[];for(let i=0;i<(st.ev||0);i++)st.evc.push({t:'dc50'})}st.air=st.air||0;st.shower=st.shower||0;st.addr=st.addr||'';
 if(!st.prod)st.prod={};const k=.85+.3*(C[st.cc]?C[st.cc].pi:1);
 for(const p of SHOP)if(!st.prod[p.id])st.prod[p.id]={on:true,price:Math.round(p.ref*k*100)/100}}
const refPx=(st,p)=>p.ref*(.85+.3*C[st.cc].pi);
const hasHgv=st=>st.pcfg.some(c=>c.t==='hgv');
function pumpSpeed(st,i){const c=(st.pcfg&&st.pcfg[i])||{t:'std',nz:1};return PTYPE[c.t].sp*(1+NZ[c.nz].b)}
function pumpCap(st){let s=0;for(const c of st.pcfg)if(c.t!=='hgv')s+=PTYPE[c.t].cap*(1+NZ[c.nz].b*.8);return Math.max(s,4)}
function pumpOp(st){let s=0;for(const c of st.pcfg)s+=PTYPE[c.t].op+(c.nz-1)*2;return s}
function okPump(st,i,car){const c=st.pcfg[i]||{},hg=c.t==='hgv';if(!!car.truck!==hg)return false;return typeof fuOk==='function'?fuOk(st,c,car):true}
function truckRate(st,base0,h,dw){
 if(!hasHgv(st)||!st.tanks.d||st.road==='urban')return 0;const avg=avgComp(st,'d'),P=st.prices.d;if(!avg||!P)return 0;
 return base0*TPROF[h]*[1,1,1,1,.95,.6,.35][dw]*mixShare(st.cc,'d')*.12*(st.road==='hwy'?1.8:st.road==='main'?1:.4)*(1+.35*st.shower)*Math.exp(-14*(P/avg-1))}
function shopSale(st,d,x){
 const m=(1+.22*st.shop)*.58*(x||1)*(typeof hrShop==='function'?hrShop(st):1)*(typeof lpShopF==='function'?lpShopF(st):1)*(typeof promoSb==='function'?promoSb(st):1)*(typeof difShop==='function'?difShop():1);let tot=0,cg=0;
 for(const p of SHOP){const s=st.prod[p.id];if(!s||!s.on||p.lvl>st.shop||p.food>st.food||(p.mech||0)>st.mech||(p.ev&&!st.evc.length)||(p.truck&&!hasHgv(st)))continue;
  const k=clamp(Math.exp(-2.4*(s.price/refPx(st,p)-1)),0,2.2);
  if(Math.random()<p.p*m*k){const q=Math.random()<.25?2:1;tot+=s.price*q;cg+=s.price*q*(1-p.mg)}}
 if(tot>0){tot*=1-(typeof promoSd==='function'?promoSd(st):0);G.cash+=tot;G.fin.rev+=tot;G.fin.cogs+=cg;d.shop+=tot;d.shopC+=cg}}

/* ---------- limiti di prezzo ---------- */
function priceBand(st,f){
 const avg=avgComp(st,cmpKey(f))||0;
 if(G.mode==='magnate'&&!BR[st.brand]){const fl=(G.co.floor||{})[f]||0,ce=(G.co.ceil||{})[f]||0;return{lo:fl,hi:ce||1e9,src:(fl||ce)?'politica prezzi del tuo marchio':null}}
 if(st.brand==='white'||st.brand==='own')return{lo:0,hi:1e9,src:null};
 const b=brandObj(st),ex=finfo(f).cx?.1:0;
 return{lo:Math.round((avg-.045)*1000)/1000,hi:Math.round((avg+.085+ex)*1000)/1000,src:'fascia imposta da '+b.n}}
function clampPx(st,f,P){const b=priceBand(st,f);return Math.min(b.hi,Math.max(b.lo,P))}
function marginPrice(st,f,m){const fi=finfo(f),ex=excise(fi.fam,st.cc);const cost=fi.cx?st.tanks[f].cost:wFuel(cmpKey(f),st.cc)+.015+(brandObj(st).mk||0)+(typeof calL==='function'?calL(st.cc,fi.fam):0);return(cost+ex+m)*(1+C[st.cc].vat)}
function enforcePolicy(){for(const st of G.stations)for(const f of st.fuels){const c=clampPx(st,f,st.prices[f]);if(Math.abs(c-st.prices[f])>.0004)st.prices[f]=Math.round(c*1000)/1000;}for(const st of G.stations)stRates(st)}
ACT.fixm=el=>{const st=activeSt(),f=el.dataset.f,t=st.tanks[f],fi=finfo(f),cur=st.prices[f]/(1+C[st.cc].vat)-(fi.cx?t.cost:wFuel(cmpKey(f),st.cc)+.015+(brandObj(st).mk||0)+(typeof calL==='function'?calL(st.cc,fi.fam):0))-excise(fi.fam,st.cc);st.auto[f]={m:'margin',d:Math.max(.02,Math.round(cur*1000)/1000)};autoPrices(st);stRates(st);renderMain()};
CHG.fixmin=el=>{const st=activeSt(),f=el.dataset.f;st.auto[f]={m:'margin',d:Math.max(0,+el.value/100)};autoPrices(st);stRates(st);renderMain()};
{const base=PAN.prezzi;PAN.prezzi=()=>{const st=activeSt();
 const rows=st.fuels.map(f=>{const b=priceBand(st,f),a=st.auto[f];return`<tr><td><i class="dot" style="background:${finfo(f).col}"></i> ${esc(fuelName(st,f))}</td><td class="r">${b.lo?pr(b.lo):'—'}</td><td class="r">${b.hi<1e8?pr(b.hi):'—'}</td>
  <td>${a.m==='margin'?`<span class="chip on">Margine fisso</span> <input type="number" step="0.5" min="0" style="width:5rem" data-nokeep data-ch="fixmin" data-f="${f}" value="${(a.d*100).toFixed(1)}"> c/L`:`<button class="btn xs" data-a="fixm" data-f="${f}">Margine fisso</button>`}</td></tr>`}).join('');
 const src=st.fuels.map(f=>priceBand(st,f).src).find(x=>x);
 return base()+card('Limiti di prezzo e modalità automatiche',`<p class="muted">${src?'Il prezzo è vincolato: '+esc(src)+'. Non puoi andare fuori da questa fascia.':'Pompa bianca: prezzo completamente libero.'} Il petrolio muove il costo di acquisto: con «Segui il mercato» il tuo prezzo insegue i concorrenti, con «Margine fisso» tieni sempre lo stesso guadagno netto per litro (IVA e accise escluse) e il prezzo alla pompa si adegua al costo di sostituzione ogni mattina alle 6.</p>
 <div class="scroll"><table class="tbl"><thead><tr><th>Carburante</th><th class="r">Minimo</th><th class="r">Massimo</th><th>Modalità</th></tr></thead><tbody>${rows}</tbody></table></div>`)}}

/* ---------- indirizzi ---------- */
async function geocode(q){
 q=(q||'').trim();if(!q)return[];const m=q.match(/^(-?\d+[.,]\d+)\s*[,;\s]\s*(-?\d+[.,]\d+)$/);
 if(m)return[{lat:+m[1].replace(',','.'),lng:+m[2].replace(',','.'),name:'Coordinate '+q,cc:null}];
 try{const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),9000);
  const r=await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=6&accept-language=it&q='+encodeURIComponent(q),{signal:ctl.signal});clearTimeout(to);
  const j=await r.json();return j.map(x=>({lat:+x.lat,lng:+x.lon,name:x.display_name,cc:((x.address&&x.address.country_code)||'').toUpperCase()}))}
 catch(e){return null}}
function addrBox(lbl){return`<label>${lbl||'Indirizzo esatto'}</label><div class="row"><input id="waddr" placeholder="es. Via Milano 12, Seregno — oppure 45.64, 9.20" style="flex:1"><button class="btn sm pri" data-a="waddr">Cerca</button></div><div id="wres" class="col"></div><div class="row"><button class="btn sm" data-a="cpick">🗺️ Scegli il paese sulla mappa d'Europa</button></div>`}
function resList(id,res,act){const e=document.getElementById(id);if(!e)return;
 if(res===null){e.innerHTML='<p class="muted">Ricerca indirizzi non raggiungibile (serve internet). Puoi inserire le coordinate «lat, lng» oppure cliccare sulla mappa.</p>';return}
 e.innerHTML=res.length?res.map((r,i)=>`<button class="tile" data-a="${act}" data-i="${i}"><span><b>${esc(r.name.split(',').slice(0,2).join(','))}</b><small>${esc(r.name)}</small></span></button>`).join(''):'<p class="muted">Nessun risultato.</p>'}
ACT.waddr=async()=>{const q=$('#waddr').value;$('#wres').innerHTML='<p class="muted">Cerco…</p>';W.gres=await geocode(q);resList('wres',W.gres,'wpick')};
ACT.wpick=el=>{const r=W.gres[+el.dataset.i];if(!r)return;const cc=r.cc&&C[r.cc]?r.cc:nearestCC(r.lat,r.lng);
 if(cc!==W.cc){W.cc=cc;const bs=brandsFor(cc);W.brand=bs[0]?bs[0].id:'white';const s=$('#wcc');if(s)s.value=cc}
 W.lat=r.lat;W.lng=r.lng;W.addr=r.name;
 if(MAPS.w){MAPS.w.setView([r.lat,r.lng],W.mode==='magnate'?9:17);if(W.placeFn)W.placeFn(r.lat,r.lng)}
 $('#wres').innerHTML='<p class="muted">📍 '+esc(r.name)+'</p>'};
/* mappa di gioco: cerca e compra */
{const base=renderMapSide;renderMapSide=function(){base();const s=$('#mapSide');if(!s)return;
 s.insertAdjacentHTML('beforeend',card('Cerca un indirizzo',`<div class="row"><input id="gaddr" placeholder="Via, città — o lat, lng" style="flex:1"><button class="btn sm pri" data-a="gaddr">Vai</button></div><div id="gres" class="col"></div><p class="muted">Dal risultato puoi comprare la stazione proprio a quell'indirizzo.</p>`))}}
let GRES=[];
ACT.gaddr=async()=>{$('#gres').innerHTML='<p class="muted">Cerco…</p>';GRES=await geocode($('#gaddr').value);resList('gres',GRES,'gpick')};
ACT.gpick=el=>{const r=GRES[+el.dataset.i];if(!r)return;if(MAPS.g)MAPS.g.setView([r.lat,r.lng],17);mapBuyAt(r.lat,r.lng,r.name)};

/* ---------- mappa dei paesi ---------- */
function countryPicker(){
 const m=$('#modal');m.hidden=false;
 m.innerHTML=`<div class="dlg wide"><h3>Scegli il paese</h3><div class="mapbox" style="height:58vh"><div id="cpmap"></div></div><p class="muted" id="cpinfo">Passa sopra un paese per vedere le compagnie presenti; clicca per sceglierlo. ${Object.keys(C).length} paesi giocabili.</p><div class="row end"><button class="btn" data-a="mclose">Chiudi</button></div></div>`;
 ACT.mclose=()=>{m.hidden=true;if(MAPS.cp){MAPS.cp.remove();MAPS.cp=null}};
 const pick=cc=>{ACT.mclose();if(W.mode==='magnate'){CHG.wcc2({value:cc});const s=$('#wcc');if(s)s.value=cc}else CHG.wcc({value:cc})};
 const info=cc=>{const e=$('#cpinfo');if(e)e.innerHTML='<b>'+esc(C[cc].n)+'</b> · IVA '+Math.round(C[cc].vat*100)+'% · compagnie: '+esc(brandsFor(cc).map(b=>b.n).join(', ')||'solo pompe bianche')};
 setTimeout(()=>{const mp=initMap('cpmap',[52,14],4);MAPS.cp=mp;if(!mp)return;
  for(const cc in C){const c=C[cc].cities[0];L.circleMarker([c.lat,c.lng],{radius:8,color:'#fff',weight:2,fillColor:'#ef4136',fillOpacity:.9}).bindTooltip(C[cc].n).on('click',()=>pick(cc)).on('mouseover',()=>info(cc)).addTo(mp)}
  const info2=cc=>info(cc);
  for(const c of GEO){if(!c.c)continue;for(const ring of c.p){const pg=L.polygon(ring.map(q=>[q[1],q[0]]),{color:'#ef4136',weight:1.2,fillColor:'#ef4136',fillOpacity:.18});
   pg.on({click:()=>pick(c.c),mouseover:()=>{pg.setStyle({fillOpacity:.45});info2(c.c)},mouseout:()=>pg.setStyle({fillOpacity:.18})});pg.bindTooltip(C[c.c].n,{sticky:true});pg.addTo(mp)}}
  mp.invalidateSize();mp.fitBounds([[34,-11],[68,36]])},80)}
ACT.cpick=countryPicker;

/* ---------- servizi: erogatori, prodotti, serbatoi ---------- */
function upgrades(st){const p=C[st.cc].pi;return[
 {t:['Minimarket','Market più grande','Supermarket'][Math.min(st.shop,2)],d:'Più prodotti a catalogo e più acquisti per ogni cliente.',lv:['Chiosco','Minimarket','Market','Supermarket'][st.shop],cost:[25000,60000,120000][Math.min(st.shop,2)]*p,ok:st.shop<3,go:()=>{st.shop++}},
 {t:['Bar e tavola calda','Ristorante self-service','Autogrill completo'][Math.min(st.food,2)],d:'Panini, pasti caldi e menù camionisti: margini alti, ma stipendi e utenze in più.',lv:['No','Bar','Ristorante','Autogrill'][st.food],cost:[45000,110000,240000][Math.min(st.food,2)]*p,ok:st.food<3,go:()=>{st.food++}},
 {t:st.wash?'Lavaggio premium (tunnel)':'Autolavaggio',d:'Un servizio in più che attira clienti e porta ricavi con margine alto.',lv:['No','Base','Premium'][st.wash],cost:[35000,90000][Math.min(st.wash,1)]*p,ok:st.wash<2,go:()=>{st.wash++}},
 {t:['Gommista e controlli rapidi','Officina meccanica','Officina con revisioni'][Math.min(st.mech,2)],d:'Zona meccanico: cambio olio, gomme, freni, tagliandi e revisioni. Costa personale e utenze ogni giorno.',lv:['No','Base','Meccanica','Con revisioni'][st.mech],cost:[55000,140000,260000][Math.min(st.mech,2)]*p,ok:st.mech<3,go:()=>{st.mech++}},
 {t:'Aria e acqua gratuite',d:'Piccolo servizio che migliora la reputazione.',lv:st.air?'Attivo':'No',cost:4000*p,ok:!st.air,go:()=>{st.air=1}},
 {t:'Docce e area camionisti',d:'Attira i camion: +35% di traffico pesante (servono erogatori HGV).',lv:st.shower?'Attivo':'No',cost:38000*p,ok:!st.shower,go:()=>{st.shower=1}},
 {t:'Carta fedeltà',d:'+5% di clienti abituali.',lv:st.loy?'Attiva':'No',cost:15000*p,ok:!st.loy,go:()=>{st.loy=1}},
 {t:'Campagna marketing (7 giorni)',d:'+6% di richiamo; costa 180 € al giorno mentre è attiva.',lv:st.mkt?'In corso':'No',cost:2500*p,ok:!st.mkt,go:()=>{st.mkt=1;st.mktEnd=G.t+7*1440}}]}
function pumpsCard(st){
 const p=C[st.cc].pi,tOpt=Object.keys(PTYPE).map(k=>[k,PTYPE[k].n+' · '+eurM(PTYPE[k].cost*p)]),nOpt=[1,2,3,4].map(n=>[n,NZ[n].n+' ('+n+' '+(n>1?'pistole':'pistola')+')']);
 const rows=st.pcfg.map((c,i)=>`<tr><td>#${i+1}</td><td><select data-ch="pcT" data-i="${i}">${opt(Object.keys(PTYPE).map(k=>[k,PTYPE[k].n]),c.t)}</select></td><td><select data-ch="pcN" data-i="${i}">${opt(nOpt,c.nz)}</select>${typeof fuSel==='function'?fuSel(c,st.fuels,'pcF',i):''}</td><td class="r">${num(pumpSpeed(st,i),2)}×</td><td>${st.pcfg.length>1?`<button class="btn xs warn" data-a="pdel" data-i="${i}">Rimuovi</button>`:''}</td></tr>`).join('');
 const add=st.pcfg.length<6?`<div class="row wrap"><select id="np-t">${opt(tOpt,'std')}</select><select id="np-n">${opt(nOpt,2)}</select><button class="btn pri sm" data-a="padd">Aggiungi erogatore</button></div>`:'<p class="muted">Massimo 6 erogatori.</p>';
 return card('Erogatori ('+st.pcfg.length+' / 6)',`<p class="muted">Standard: auto. Alta velocità: pieni più rapidi. Camion (HGV): servono i mezzi pesanti, solo su strade extraurbane (più traffico in autostrada). Più pistole per erogatore = cambio carburante e servizio più veloci. Per ogni pistola puoi scegliere quale carburante eroga: i clienti vanno solo agli erogatori che hanno il loro carburante. Cambiare tipo costa la differenza.</p><div class="scroll"><table class="tbl"><thead><tr><th></th><th>Tipo</th><th>Pistole</th><th class="r">Velocità</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>${add}${hasHgv(st)&&st.road==='urban'?'<p class="neg">Gli HGV in città non attirano camion.</p>':''}`)}
function changePump(i,t,nz){const st=activeSt(),c=st.pcfg[i],p=C[st.cc].pi;const dc=Math.max(0,(PTYPE[t].cost+NZ[nz].cost)-(PTYPE[c.t].cost+NZ[c.nz].cost))*p*.8;if(dc>0&&!spend(dc,st))return false;c.t=t;c.nz=nz;if(c.fu)c.fu.length=nz;clearCars(st);stRates(st);return true}
CHG.pcT=el=>{const st=activeSt(),i=+el.dataset.i;changePump(i,el.value,st.pcfg[i].nz);renderMain()};
CHG.pcN=el=>{const st=activeSt(),i=+el.dataset.i;changePump(i,st.pcfg[i].t,+el.value);renderMain()};
ACT.padd=()=>{const st=activeSt(),t=$('#np-t').value,n=+$('#np-n').value,cost=(PTYPE[t].cost+NZ[n].cost)*C[st.cc].pi*(1+.15*(st.pcfg.length-2));if(st.pcfg.length>=6||!spend(cost,st))return renderMain();clearCars(st);st.pcfg.push({t,nz:n});st.pumps=st.pcfg.length;stRates(st);toast('Erogatore aggiunto','ok');renderMain()};
ACT.pdel=el=>{const st=activeSt();ask('Rimuovere questo erogatore? Non c\'è rimborso.',()=>{clearCars(st);st.pcfg.splice(+el.dataset.i,1);st.pumps=st.pcfg.length;stRates(st);renderMain()})};
function shopCard(st){
 const rows=SHOP.map(p=>{const s=st.prod[p.id],lock=p.lvl>st.shop?'Serve '+['','Minimarket','Market','Supermarket'][p.lvl]:p.food>st.food?'Serve '+['','Bar','Ristorante'][p.food]:(p.mech||0)>st.mech?'Serve officina '+['','(base)','(meccanica)','(con revisioni)'][p.mech]:p.ev&&!st.evc.length?'Servono colonnine':p.truck&&!hasHgv(st)?'Serve un erogatore HGV':'',ref=refPx(st,p);
  return`<tr class="${lock?'muted':''}"><td>${p.ic} ${esc(p.n)}</td><td>${lock?'<small>'+lock+'</small>':`<input type="checkbox" data-nokeep data-ch="pon" data-id="${p.id}" ${s.on?'checked':''}>`}</td><td class="r"><input type="number" step="0.1" min="0.1" style="width:5rem" data-nokeep data-ch="ppx" data-id="${p.id}" value="${s.price.toFixed(2)}" ${lock?'disabled':''}></td><td class="r">${eur(ref,2)}</td><td class="r">${Math.round(p.mg*100)}%</td></tr>`}).join('');
 return card('Prodotti in vendita',`<p class="muted">Scegli cosa vendere e a che prezzo: più alto del prezzo di riferimento vendi meno, più basso vendi di più. I prodotti si sbloccano con negozio e ristorazione.</p><div class="scroll"><table class="tbl"><thead><tr><th>Prodotto</th><th>In vendita</th><th class="r">Il tuo prezzo</th><th class="r">Riferimento</th><th class="r">Margine</th></tr></thead><tbody>${rows}</tbody></table></div>`)}
CHG.pon=el=>{activeSt().prod[el.dataset.id].on=el.checked};
CHG.ppx=el=>{const v=+el.value;if(v>0)activeSt().prod[el.dataset.id].price=Math.round(v*100)/100};
const TSIZES=[10000,20000,30000,40000,60000];
function tanksCard(st){
 const p=C[st.cc].pi,rows=st.fuels.map(f=>{const t=st.tanks[f],kg=finfo(f).u==='kg',k=kg?.6:1,o=TSIZES.map(x=>[x*k,num(x*k)+' '+finfo(f).u]);if(!o.some(a=>a[0]===t.cap))o.push([t.cap,num(t.cap)+' (attuale)']);o.sort((a,b)=>a[0]-b[0]);
  return`<tr><td><i class="dot" style="background:${finfo(f).col}"></i> ${esc(fuelName(st,f))}</td><td><select id="ts-${f}">${opt(o,t.cap)}</select></td><td><button class="btn sm" data-a="tsize" data-f="${f}">Applica</button></td></tr>`}).join('');
 return card('Dimensione dei serbatoi',`<p class="muted">Ingrandire costa ${eur(800*p)} ogni 1.000 L (sconto sopra i 40.000 L). Si può anche ridurre, ma senza rimborso e solo se la scorta ci sta.</p><table class="tbl"><tbody>${rows}</tbody></table>`)}
ACT.tsize=el=>{const st=activeSt(),f=el.dataset.f,t=st.tanks[f],n=+$('#ts-'+f).value;
 if(n>t.cap){const c=(n-t.cap)/1000*800*C[st.cc].pi*(n>=40000?.85:1);if(!spend(c,st))return;t.cap=n;toast('Serbatoio ingrandito','ok')}
 else if(n<t.cap){if(n<t.vol+pendingVol(st,f)){toast('Troppa scorta (o consegne in arrivo) per ridurlo','warn');return}t.cap=n;toast('Serbatoio ridotto','ok')}
 renderMain()};
{const base=PAN.serv;PAN.serv=()=>{const st=activeSt();ensureSt(st);
 const head=st.addr?`<p class="muted">📍 ${esc(st.addr)}</p>`:'';
 return head+base()+pumpsCard(st)+shopCard(st)+tanksCard(st)}}

/* ---------- MARCHIO: prezzi minimi, affiliati, offerte ---------- */
function mktAvg(cc,f){return compTarget(cc,cmpKey(f),0)}
function frFactor(c){const fl=(G.co.floor||{})[c.fid]||0,avg=mktAvg(c.cc,c.fid);return fl>avg?Math.max(.1,Math.exp(-14*(fl/avg-1))):1}
function mkFranchise(who,cc,lat,lng,Lw,mk,weeks){const fids=[['b95',.55],['d',.45]];for(const x of fids)G.contracts.push({id:'c'+(G.nid++),who:who+' (affiliata)',cc,lat,lng,fid:x[0],Lw:Math.round(Lw*x[1]/1000)*1000,mk,weeks,start:G.t,end:G.t+weeks*7*1440,fail:0,sold:0,fr:1})}
function genBrandOffers(){
 G.bo=(G.bo||[]).filter(o=>o.exp>G.t);if(G.mode!=='magnate'||G.bo.length>=5||Math.random()>.5)return;
 const r=Math.random(),ccs=Object.keys(C);
 if(r<.5&&G.sites.length){for(let k=0;k<20;k++){const cc=ccs[rint(0,ccs.length-1)],city=C[cc].cities[rint(0,2)];if(G.sites.map(s=>dist(s,city)).sort((a,b)=>a-b)[0]>900)continue;
  G.bo.push({id:'b'+(G.nid++),kind:'fr',who:'Stazione indipendente '+city.n,cc,lat:city.lat+rnd(-.05,.05),lng:city.lng+rnd(-.05,.05),Lw:rint(2,8)*10000,mk:offMk(city.lat,city.lng),weeks:rint(52,156),exp:G.t+10*1440});break}}
 else if(r<.8&&G.stations.length>2){const st=G.stations[rint(0,G.stations.length-1)];if(st.sale)return;G.bo.push({id:'b'+(G.nid++),kind:'bid',sid:st.id,who:FIRM[rint(0,FIRM.length-1)]+' Holding',price:Math.round(st.val*rnd(.85,1.35)),exp:G.t+7*1440})}
 else{const cc=ccs[rint(0,ccs.length-1)],city=C[cc].cities[rint(0,2)],rd=['main','urban','rural','hwy'][rint(0,3)];G.bo.push({id:'b'+(G.nid++),kind:'sale',who:'Venditore '+city.n,name:'Stazione '+city.n,cc,lat:city.lat+rnd(-.08,.08),lng:city.lng+rnd(-.08,.08),road:rd,price:Math.round(ROAD[rd].cost*C[cc].pi*rnd(.9,1.25)),exp:G.t+10*1440})}}
function sellStationAt(st,price){if(G.stations.length<2)return{ok:0,m:'Tieni almeno una stazione'};clearCars(st);let inv=0;for(const f of st.fuels)inv+=st.tanks[f].vol*st.tanks[f].cost;G.cash+=price+inv;
 const ix=G.stations.indexOf(st);G.stations.splice(ix,1);if(G.active>=G.stations.length||ix<G.active)G.active=Math.max(0,Math.min(G.active-(ix<G.active?1:0),G.stations.length-1));return{ok:1,m:st.name+' venduta per '+eurM(price)}}
function listedStations(){for(const st of G.stations.slice()){if(!st.sale)continue;if(G.stations.length<2){delete st.sale;continue}const ratio=st.sale.ask/Math.max(1,st.val),p=clamp(.35-(ratio-1)*1.1,.02,.5);
  if(Math.random()<p){const r=sellStationAt(st,st.sale.ask);if(r.ok)note('💶 '+r.m,'ok')}else if(--st.sale.days<=0){delete st.sale;note('Nessun acquirente per «'+st.name+'»: annuncio scaduto','')}}}
function respondFr(o,decl){G.bo=G.bo.filter(x=>x.id!==o.id)}
ACT.boacc=el=>{const o=(G.bo||[]).find(x=>x.id===el.dataset.id);if(!o)return toast('Offerta scaduta','warn'),renderMain();
 if(o.kind==='fr'){mkFranchise(o.who,o.cc,o.lat,o.lng,o.Lw,o.mk,o.weeks);toast('Affiliazione firmata: '+o.who,'ok')}
 else if(o.kind==='bid'){const st=G.stations.find(s=>s.id===o.sid);if(!st)toast('Stazione non più disponibile','warn');else msgRes(sellStationAt(st,o.price));if(typeof buildArcadeSide==='function')buildArcadeSide()}
 else if(o.kind==='sale'){const r=buyStation({name:o.name,cc:o.cc,lat:o.lat,lng:o.lng,road:o.road,brand:'own',price:o.price});msgRes(r)}
 G.bo=G.bo.filter(x=>x.id!==o.id);renderMain()};
ACT.bodec=el=>{G.bo=(G.bo||[]).filter(x=>x.id!==el.dataset.id);renderMain()};
ACT.frprop=()=>{const cc=$('#fp-cc').value,mk=(+$('#fp-mk').value)/100;
 if(!G.sites.length||G.sites.map(s=>dist(s,C[cc].cities[0])).sort((a,b)=>a-b)[0]>900)return toast('Nessun tuo sito entro 900 km da quel paese','warn');
 const city=C[cc].cities[rint(0,2)],avg=mktAvg(cc,'b95'),fl=(G.co.floor||{}).b95||0;
 const p=clamp(.62-(mk*100-1)*.22+G.co.rep/250-Math.max(0,fl/avg-1)*3,.04,.92);
 if(Math.random()<p){mkFranchise('Stazione '+city.n,cc,city.lat,city.lng,rint(6,30)*10000,mk,rint(52,156));toast('Proposta accettata: nuova stazione affiliata a '+city.n,'ok')}else toast('Proposta rifiutata (probabilità '+Math.round(p*100)+'%). Abbassa il ricarico o il prezzo minimo.','warn');renderMain()};
ACT.sellask=el=>{const st=G.stations.find(s=>s.id===el.dataset.id),v=+($('#ask-'+el.dataset.id)||{}).value;if(!st||!(v>0))return;if(G.stations.length<2)return toast('Tieni almeno una stazione','warn');st.sale={ask:Math.round(v),days:30};toast('Stazione messa in vendita a '+eurM(v),'ok');renderMain()};
ACT.sellno=el=>{const st=G.stations.find(s=>s.id===el.dataset.id);if(st)delete st.sale;renderMain()};
CHG.flr=el=>{G.co.floor=G.co.floor||{};G.co.floor[el.dataset.f]=Math.max(0,+el.value)||0;enforcePolicy();renderMain()};
CHG.cil=el=>{G.co.ceil=G.co.ceil||{};G.co.ceil[el.dataset.f]=Math.max(0,+el.value)||0;enforcePolicy();renderMain()};
PAN.brand=()=>{
 G.co.floor=G.co.floor||{};G.co.ceil=G.co.ceil||{};const hq=G.co.cc,fl=Object.values(FU).filter(f=>['b95','b98','b100','d','dp'].includes(f.id)).concat(G.products.filter(x=>x.spec&&x.P));
 const pol=fl.map(f=>{const avg=mktAvg(hq,f.id);return`<tr><td><i class="dot" style="background:${f.col}"></i> ${esc(f.n)}</td><td class="r">${pr(avg)}</td><td class="r"><input type="number" step="0.01" min="0" style="width:5.5rem" data-nokeep data-ch="flr" data-f="${f.id}" value="${(G.co.floor[f.id]||0).toFixed(3)}"></td><td class="r"><input type="number" step="0.01" min="0" style="width:5.5rem" data-nokeep data-ch="cil" data-f="${f.id}" value="${(G.co.ceil[f.id]||0).toFixed(3)}"></td></tr>`}).join('');
 const fr=G.contracts.filter(c=>c.fr).map(c=>`<tr><td>${esc(c.who)}</td><td>${esc(finfo(c.fid).n)}</td><td class="r">${num(c.Lw)} L/sett.</td><td class="r">+${num(c.mk*100,1)} c</td><td class="r">${Math.max(0,Math.round((c.end-G.t)/10080))} sett.</td><td class="r ${frFactor(c)<.9?'neg':''}">${frFactor(c)<.99?'volumi −'+Math.round((1-frFactor(c))*100)+'%':'regolare'}</td></tr>`).join('')||'<tr><td colspan="6" class="muted">Nessuna stazione affiliata.</td></tr>';
 const bo=(G.bo||[]).map(o=>{let d,pr2;if(o.kind==='fr'){d='Vuole entrare nel tuo marchio: '+num(o.Lw)+' L/sett., ricarico +'+num(o.mk*100,1)+' c/L, '+o.weeks+' sett.';pr2='Affiliazione'}
  else if(o.kind==='bid'){const st=G.stations.find(s=>s.id===o.sid);if(!st)return'';d='Offerta di acquisto per «'+esc(st.name)+'» (valore '+eurM(st.val)+')';pr2=eurM(o.price)}
  else{d='In vendita: '+esc(o.name)+' · '+esc(C[o.cc].n)+' · '+ROAD[o.road].n;pr2=eurM(o.price)}
  return`<tr><td><b>${esc(o.who)}</b><br><small class="muted">${d}</small></td><td class="r">${pr2}</td><td><button class="btn pri xs" data-a="boacc" data-id="${o.id}">${o.kind==='sale'?'Compra':o.kind==='bid'?'Vendi':'Accetta'}</button> <button class="btn xs" data-a="bodec" data-id="${o.id}">Rifiuta</button></td></tr>`}).join('')||'<tr><td colspan="3" class="muted">Nessuna offerta al momento: ne arrivano ogni pochi giorni.</td></tr>';
 const cOpts=Object.values(C).sort((a,b)=>a.n.localeCompare(b.n)).map(c=>[c.code,c.n]);
 const mine=G.stations.map(st=>st.sale?`<tr><td>${esc(st.name)}</td><td class="r">${eurM(st.sale.ask)} <small class="muted">(valore ${eurM(st.val)})</small></td><td><button class="btn xs" data-a="sellno" data-id="${st.id}">Ritira</button></td></tr>`:`<tr><td>${esc(st.name)}</td><td class="r"><input type="number" id="ask-${st.id}" style="width:8rem" data-nokeep value="${Math.round(st.val*1.1)}"></td><td><button class="btn xs" data-a="sellask" data-id="${st.id}">Metti in vendita</button></td></tr>`).join('');
 return card('Politica prezzi del marchio',`<p class="muted">Prezzi alla pompa minimi e massimi (IVA inclusa, €/L, 0 = nessun limite) validi per tutte le tue stazioni e per gli affiliati. Un minimo sopra il mercato protegge i margini ma fa perdere volumi agli affiliati; i prezzi delle tue stazioni vengono riportati subito dentro la fascia.</p><div class="scroll"><table class="tbl"><thead><tr><th>Carburante</th><th class="r">Mercato (${esc(C[hq].n)})</th><th class="r">Minimo</th><th class="r">Massimo</th></tr></thead><tbody>${pol}</tbody></table></div>`)+
 card('Offerte ricevute',`<div class="scroll"><table class="tbl"><tbody>${bo}</tbody></table></div>`)+
 card('Stazioni affiliate al tuo marchio',`<p class="muted">Rifornisci le affiliate dai tuoi depositi: incassi mercato + ricarico. Se scegli un prezzo minimo troppo alto, i loro volumi calano.</p><div class="scroll"><table class="tbl"><thead><tr><th>Affiliata</th><th>Prodotto</th><th class="r">Volume</th><th class="r">Ricarico</th><th class="r">Restano</th><th class="r">Stato</th></tr></thead><tbody>${fr}</tbody></table></div>
 <h4>Proponi un'affiliazione</h4><div class="row wrap"><select id="fp-cc">${opt(cOpts,hq)}</select><label>Ricarico c/L</label><input id="fp-mk" type="number" step="0.1" value="1.6" style="width:5rem"><button class="btn pri sm" data-a="frprop">Invia proposta</button></div><p class="muted">Più basso è il ricarico e più la tua reputazione è alta, più è probabile che accettino.</p>`)+
 card('Vendi una tua stazione',`<div class="scroll"><table class="tbl"><tbody>${mine}</tbody></table></div><p class="muted">Un prezzo vicino al valore trova acquirenti più in fretta; l'annuncio dura 30 giorni.</p>`)};
