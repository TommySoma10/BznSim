/* ===== UI: pannelli di gioco ===== */
const PAN={};
const spend=(c,st,f)=>{if(G.cash<c){toast('Cassa insufficiente: servono '+eur(c),'warn');return false}G.cash-=c;if(st)st.val+=c*(f==null?.6:f);return true};
const opt=(arr,sel)=>arr.map(a=>`<option value="${a[0]}" ${String(a[0])===String(sel)?'selected':''}>${esc(a[1])}</option>`).join('');
const card=(t,b,cls)=>`<div class="card ${cls||''}">${t?`<h3>${t}</h3>`:''}${b}</div>`;
const kpi=(l,v,s)=>`<div class="kpi"><small>${l}</small><b>${v}</b>${s?`<em>${s}</em>`:''}</div>`;
function setPrice(f,v){const st=activeSt();if(!(v>0))return;const c=clampPx(st,f,v);if(Math.abs(c-v)>.0004)toast('Limite di prezzo: '+pr(c)+' ('+priceBand(st,f).src+')','warn');st.prices[f]=Math.round(c*1000)/1000;st.auto[f].m='manual';stRates(st)}
function mini(l){return logoSVG(l,22)}

/* ---------- PREZZI ---------- */
PAN.prezzi=()=>{
 const st=activeSt(),c=C[st.cc];
 const rows=st.fuels.map(f=>{const t=st.tanks[f],k=cmpKey(f),avg=avgComp(st,k),P=st.prices[f],ex=excise(finfo(f).fam,st.cc),cost=t.cost+ex,mar=P/(1+c.vat)-cost,a=st.auto[f],sh=st.shares[f]||0,dl=(P/avg-1)*100;
  return`<tr><td><i class="dot" style="background:${finfo(f).col}"></i> <b>${esc(fuelName(st,f))}</b>${finfo(f).cx?' <span class="chip">tuo</span>':''}<small class="muted only-phone"><br>costo ${pr(t.cost+ex)} · ${num(t.vol)} ${finfo(f).u}</small></td>
  <td class="r">${pr(t.cost+ex)}<small class="muted"><br>${num(t.vol)} ${finfo(f).u}</small></td>
  <td class="r pxc"><div class="pxw"><button class="btn xs" data-a="pxd" data-f="${f}" data-d="-0.01">−.01</button><button class="btn xs" data-a="pxd" data-f="${f}" data-d="-0.001">−.001</button>
   <input type="number" step="0.001" id="pxin-${f}" data-nokeep data-ch="pxin" data-f="${f}" value="${P.toFixed(3)}"><button class="btn xs" data-a="pxd" data-f="${f}" data-d="0.001">+.001</button><button class="btn xs" data-a="pxd" data-f="${f}" data-d="0.01">+.01</button></div></td>
  <td class="r">${pr(avg)}</td><td class="r ${dl>1?'neg':dl<-1?'pos':''}">${dl>=0?'+':''}${num(dl,1)}%</td><td class="r ${mar<.02?'neg':'pos'}">${num(mar*100,1)} c</td><td class="r">${num(sh*100,0)}%</td>
  <td>${a.m==='follow'?`<span class="chip on">Segue il mercato ${a.d?(a.d>0?'+':'')+num(a.d*100,1)+' c':''}</span>`:`<button class="btn xs" data-a="follow" data-f="${f}">Segui il mercato</button>`}</td></tr>`}).join('');
 const ct=st.comps.map(o=>{const b=BR[o.b]||WHITE;return`<tr><td>${mini(logoOf(b))} ${esc(o.n)}</td><td class="r">${num(dist(st,o),1)} km</td>${['b95','d'].map(k=>`<td class="r">${pr(o.px[k])}</td>`).join('')}</tr>`}).join('');
 return card('Listino della stazione',`<div class="scroll"><table class="tbl tblpx"><thead><tr><th>Carburante</th><th class="r">Costo pieno<small> (€/L, con accise)</small></th><th class="r">Prezzo alla pompa (IVA ${num(c.vat*100,0)}% inclusa)</th><th class="r">Mercato</th><th class="r">Δ</th><th class="r">Margine netto</th><th class="r">Quota</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
 <p class="muted">Il margine è calcolato al netto di IVA e accise, sul costo del carburante nel serbatoio. Prezzi più alti dei concorrenti riducono la tua quota di clienti: il giusto equilibrio è tutto il gioco.</p>`)+
 card('Concorrenti nei dintorni',`<div class="scroll"><table class="tbl"><thead><tr><th>Impianto</th><th class="r">Distanza</th><th class="r">Benzina 95</th><th class="r">Diesel</th></tr></thead><tbody>${ct}</tbody></table></div>`)};
ACT.pxd=el=>{const st=activeSt(),f=el.dataset.f;setPrice(f,st.prices[f]+ +el.dataset.d);if(TAB!=='arcade')renderMain();else updateArcadeSide()};
CHG.pxin=el=>{setPrice(el.dataset.f,+el.value);renderMain()};
ACT.follow=el=>{const st=activeSt(),f=el.dataset.f;st.auto[f]={m:'follow',d:Math.round((st.prices[f]-avgComp(st,cmpKey(f)))*1000)/1000};renderMain()};

/* ---------- SERBATOI ---------- */
PAN.serb=()=>{
 const st=activeSt();
 const cards=st.fuels.map(f=>{const t=st.tanks[f],pc=100*t.vol/t.cap,qs=brandQuotes(st,f),pend=pendingVol(st,f),free=t.cap-t.vol-pend,fi=finfo(f),ex=excise(fi.fam,st.cc),r=st.reord[f];
  const ql=[];for(let q=5000;q<=free;q+=5000)ql.push([q,num(q)+' '+fi.u]);
  const ords=st.orders.filter(o=>o.f===f).map(o=>`<li>${num(o.L)} L da ${esc(o.n)} · arrivo ${fmtDate(o.eta)} ${fmtTime(o.eta)}</li>`).join('');
  return`<div class="card"><div class="row between"><b><i class="dot" style="background:${fi.col}"></i> ${esc(fuelName(st,f))}</b><span>${num(t.vol)} / ${num(t.cap)} ${fi.u}</span></div>
  <div class="bar big"><i style="width:${pc}%" class="${pc<15?'low':''}"></i></div><small class="muted">Costo medio nel serbatoio ${pr(t.cost)} €/L + accise ${pr(ex)}</small>${ords?`<ul class="ords">${ords}</ul>`:''}
  ${qs.length?`<div class="row wrap"><select id="os-${f}" data-ch="osup" data-f="${f}">${qs.map(q=>`<option value="${q.id}" ${st.sup[f]===q.id?'selected':''}>${esc(q.n)} — ${pr(q.p+ex)} €/L, ${q.lead} h</option>`).join('')}</select>
  <select id="oq-${f}">${opt(ql,Math.min(10000,free))}</select><button class="btn pri sm" data-a="order" data-f="${f}" ${ql.length?'':'disabled'}>Ordina</button></div>`:'<p class="muted">Nessun fornitore disponibile per questo prodotto: producilo nel Laboratorio o acquistalo dal mercato.</p>'}
  <div class="row wrap tight"><label class="chk"><input type="checkbox" id="ro-${f}" data-ch="ro" data-f="${f}" ${r.on?'checked':''}> Riordino automatico</label>
  <label>sotto <input type="number" id="rmin-${f}" data-ch="rmin" data-f="${f}" value="${r.min}" step="1000" min="0" class="sm"></label><label>ordina <input type="number" id="rqty-${f}" data-ch="rqty" data-f="${f}" value="${r.qty}" step="5000" min="5000" class="sm"></label></div></div>`}).join('');
 return`<div class="grid2">${cards}</div>`};
ACT.order=el=>{const st=activeSt(),f=el.dataset.f,L=+($('#oq-'+f)||{}).value,q=($('#os-'+f)||{}).value;const r=placeOrder(st,f,L,q);msgRes(r);renderMain()};
CHG.osup=el=>{activeSt().sup[el.dataset.f]=el.value};CHG.ro=el=>{activeSt().reord[el.dataset.f].on=el.checked};
CHG.rmin=el=>{activeSt().reord[el.dataset.f].min=Math.max(0,+el.value)};CHG.rqty=el=>{activeSt().reord[el.dataset.f].qty=Math.max(5000,+el.value)};

/* ---------- SERVIZI ---------- */
function upgrades(st){const p=C[st.cc].pi;return[
 {t:'Erogatore aggiuntivo',d:'Un\'altra isola: più auto servite insieme nelle ore di punta.',lv:st.pumps+' / 6',cost:16000*p*(1+.2*(st.pumps-2)),ok:st.pumps<6,go:()=>{st.pumps++}},
 {t:['Minimarket','Market più grande','Supermarket'][Math.min(st.shop,2)],d:'Più acquisti per ogni cliente, margine sul 33%.',lv:['Chiosco','Minimarket','Market','Supermarket'][st.shop],cost:[25000,60000,120000][Math.min(st.shop,2)]*p,ok:st.shop<3,go:()=>{st.shop++}},
 {t:st.wash?'Lavaggio premium':'Impianto di autolavaggio',d:'Un servizio in più che attira clienti e porta ricavi con margine alto.',lv:['No','Base','Premium'][st.wash],cost:[35000,90000][Math.min(st.wash,1)]*p,ok:st.wash<2,go:()=>{st.wash++}},
 {t:'Colonnina di ricarica elettrica',d:'Ricavi dalla ricarica e immagine moderna.',lv:st.ev+' / 4',cost:22000*p,ok:st.ev<4,go:()=>{st.ev++}},
 {t:'Carta fedeltà',d:'+5% di clienti abituali.',lv:st.loy?'Attiva':'No',cost:15000*p,ok:!st.loy,go:()=>{st.loy=1}},
 {t:'Campagna marketing (7 giorni)',d:'+6% di richiamo; costa 180 € al giorno mentre è attiva.',lv:st.mkt?'In corso':'No',cost:2500*p,ok:!st.mkt,go:()=>{st.mkt=1;st.mktEnd=G.t+7*1440}}]}
PAN.serv=()=>{
 const st=activeSt(),o=stOpex(st),p=C[st.cc].pi;
 const ups=upgrades(st).map((u,i)=>`<div class="card up"><div class="row between"><b>${u.t}</b><span class="chip">${u.lv}</span></div><p class="muted">${u.d}</p><button class="btn pri sm" data-a="upg" data-i="${i}" ${u.ok?'':'disabled'}>${u.ok?'Acquista · '+eurM(u.cost):'Al massimo'}</button></div>`).join('');
 const missing=Object.values(FU).filter(f=>!st.fuels.includes(f.id)).concat(G.products.filter(x=>x.spec&&x.P&&!st.fuels.includes(x.id)));
 const tankUp=st.fuels.map(f=>`<button class="btn sm" data-a="tank" data-f="${f}">+${finfo(f).u==='kg'?'5.000 kg':'10.000 L'} ${esc(fuelName(st,f))} · ${eurM(8000*p)}</button>`).join('');
 const brands=Object.values(BR).filter(b=>!b.off&&(!b.cty||b.cty.includes(st.cc)));
 return`<div class="grid3">${ups}</div>`+
 card('Personale',`<div class="row wrap"><div class="stf"><b>Addetti al rifornimento</b><br><span class="muted">${st.staff.att} · velocizzano i pieni (105 €/giorno ciascuno)</span><div class="row"><button class="btn xs" data-a="staff" data-k="att" data-d="-1">−</button><button class="btn xs pri" data-a="staff" data-k="att" data-d="1">+</button></div></div>
 <div class="stf"><b>Addetti alle pulizie</b><br><span class="muted">${st.staff.clean} · stazione più pulita (75 €/giorno)</span><div class="row"><button class="btn xs" data-a="staff" data-k="clean" data-d="-1">−</button><button class="btn xs pri" data-a="staff" data-k="clean" data-d="1">+</button></div></div>
 <div class="stf"><b>Pulizia straordinaria</b><br><span class="muted">Pulizia ${Math.round(st.clean)}%</span><div class="row"><button class="btn sm" data-a="clean">Pulisci · €150</button></div></div></div>`)+
 card('Serbatoi e carburanti',`<div class="row wrap">${tankUp}</div><h4>Aggiungi un carburante</h4><div class="row wrap">${missing.map(f=>`<button class="btn sm" data-a="addfuel" data-id="${f.id}"><i class="dot" style="background:${f.col}"></i> ${esc(f.n)} · ${eurM(12000*p)}</button>`).join('')||'<span class="muted">Li eroghi tutti.</span>'}</div>
 ${st.fuels.length>1?`<h4>Smetti di erogare</h4><div class="row wrap">${st.fuels.map(f=>`<button class="btn xs" data-a="rmfuel" data-id="${f}">${esc(fuelName(st,f))}</button>`).join('')}</div>`:''}`)+
 card('Costi giornalieri di gestione',`<table class="tbl"><tr><td>Stipendi</td><td class="r">${eur(o.wages)}</td></tr><tr><td>Utenze</td><td class="r">${eur(o.util)}</td></tr><tr><td>Manutenzione</td><td class="r">${eur(o.maint)}</td></tr><tr><td>Insegna / canone</td><td class="r">${eur(o.brand)}</td></tr><tr><td>Marketing e fedeltà</td><td class="r">${eur(o.mkt+o.loy)}</td></tr><tr><td><b>Totale al giorno</b></td><td class="r"><b>${eur(stOpexTot(st))}</b></td></tr></table>`)+
 (G.mode==='station'?card('Cambio insegna',`<p class="muted">Cambiare compagnia modifica richiamo, ricarico e fornitori. Costo ${eurM(25000*p)}.</p><div class="row wrap"><select id="rebrand">${opt([['white','Pompa bianca']].concat(brands.map(b=>[b.id,b.n])),st.brand)}</select><button class="btn sm" data-a="rebrand">Cambia insegna</button></div>`):'')+
 (G.stations.length>1?card('',`<button class="btn warn sm" data-a="sellst">Vendi questa stazione (${eurM(st.val*.8)} + scorte)</button>`):'')};
ACT.upg=el=>{const st=activeSt(),u=upgrades(st)[+el.dataset.i];if(u.ok&&spend(u.cost,st)){u.go();stRates(st);toast(u.t+': fatto','ok')}renderMain()};
ACT.tank=el=>{const st=activeSt(),f=el.dataset.f;if(spend(8000*C[st.cc].pi,st)){st.tanks[f].cap+=finfo(f).u==='kg'?5000:10000;toast('Serbatoio ampliato','ok')}renderMain()};
ACT.addfuel=el=>{const st=activeSt();if(spend(12000*C[st.cc].pi,st)){addFuel(st,el.dataset.id,0);stRates(st);toast('Nuovo carburante in vendita: ordinane le prime scorte','ok')}renderMain()};
ACT.rmfuel=el=>{ask('Smettere di erogare questo carburante? Le scorte vengono vendute al 90% del costo.',()=>{removeFuel(activeSt(),el.dataset.id);renderMain()})};
ACT.staff=el=>{const st=activeSt(),k=el.dataset.k,v=st.staff[k]+ +el.dataset.d;if(v>=0&&v<=(k==='att'?4:2)){st.staff[k]=v;stRates(st)}renderMain()};
ACT.clean=()=>{const st=activeSt();if(spend(150,st,0)){st.clean=100}renderMain()};
ACT.rebrand=()=>{const st=activeSt(),b=$('#rebrand').value;if(b===st.brand)return;if(spend(25000*C[st.cc].pi,st)){st.brand=b;const bo=brandObj(st);G.co.name=bo.n;G.co.c1=bo.c;G.co.c2=bo.c2;stRates(st);toast('Nuova insegna: '+bo.n,'ok')}renderMain()};
ACT.sellst=()=>{const st=activeSt();ask('Vendere «'+esc(st.name)+'»?',()=>{clearCars(st);const r=sellStation(st);msgRes(r);buildArcadeSide();renderMain()})};

/* ---------- MAPPA / RETE ---------- */
function renderMapSide(){
 const s=$('#mapSide');if(!s)return;
 const rows=G.stations.map((st,i)=>{const d=st.last,L=Object.values(d.L).reduce((a,b)=>a+b,0),low=st.fuels.some(f=>st.tanks[f].vol<st.tanks[f].cap*.12),b=brandObj(st);
  return`<div class="srow ${i===G.active?'act':''}"><div>${mini(logoOf(b))} <b>${esc(st.name)}</b><br><small class="muted">${C[st.cc].n} · ${ROAD[st.road].n} · ${lzOf(st).z.ic} ${lzOf(st).z.n} · ieri ${num(L)} L · utile ${eurM(d.rev-d.cogs+d.shop-d.shopC)} ${low?'· <span class="neg">scorte basse</span>':''}</small></div>${G.mode==='magnate'?'':`<div class="row"><button class="btn xs ${i===G.active?'pri':''}" data-a="play" data-i="${i}">Gioca</button></div>`}</div>`}).join('');
 s.innerHTML=card('Le tue stazioni ('+G.stations.length+')',`<div class="slist">${rows}</div>`)+card('Espansione',`<p class="muted">Compra un nuovo distributore: ${G.mode==='magnate'?'sarà a insegna tua e rifornito dai tuoi depositi.':'avrà la tua stessa insegna.'}</p><button class="btn pri wide" data-a="mapbuy">${MAPS.buy?'Annulla: clicca sulla mappa…':'Compra una nuova stazione'}</button>`)}
ACT.play=el=>{switchStation(+el.dataset.i);setTab('arcade')};
ACT.mapact=(el,e)=>{e.preventDefault();const i=G.stations.findIndex(s=>s.id===el.dataset.id);if(i>=0){switchStation(i);setTab('arcade')}};
ACT.mapbuy=()=>{MAPS.buy=!MAPS.buy;renderMapSide();if(MAPS.buy)toast('Clicca sulla mappa dove vuoi la nuova stazione','ok')};
function nearestCC(lat,lng){let best='IT',bd=1e9;for(const k in C)for(const c of C[k].cities){const d=dist({lat,lng},c);if(d<bd){bd=d;best=k}}return best}
function mapBuyAt(lat,lng,addr,nm){
 MAPS.buy=false;renderMapSide();window.NB_TM=1;const near=osmNear(lat,lng),adj=1-.02*Math.min(6,near);const cc=nearestCC(lat,lng),m=$('#modal');m.hidden=false;
 const cOpts=Object.values(C).sort((a,b)=>a.n.localeCompare(b.n)).map(c=>[c.code,c.n]);
 const draw=()=>{const cc2=$('#nb-cc').value,rd=$('#nb-road').value,v=ROAD[rd].cost*C[cc2].pi*adj;$('#nb-price').textContent=lzLine(cc2,lat,lng,rd)+' · Prezzo circa '+eurM(v)+(near?' · concorrenti entro 1,2 km: '+near+' (−'+Math.round((1-adj)*100)+'%)':'')};
 m.innerHTML=`<div class="dlg"><h3>Nuova stazione</h3><label>Nome</label><input id="nb-name" value="${esc(nm||('Stazione '+C[cc].cities[0].n+' '+(G.stations.length+1)))}"><label>Paese</label><select id="nb-cc">${opt(cOpts,cc)}</select><label>Strada</label><select id="nb-road">${opt(Object.keys(ROAD).map(k=>[k,ROAD[k].n+' — '+ROAD[k].lbl]),'main')}</select><p id="nb-roadnote" class="muted"></p><p id="nb-price" class="muted"></p><label>La tua offerta (% del prezzo richiesto)</label><select id="nb-off">${[85,90,95,100,105].map(x=>`<option value="${x}" ${x===100?'selected':''}>${x}%${x<95?' — rischio di rifiuto':''}</option>`).join('')}</select><div class="row end"><button class="btn" data-a="mclose">Annulla</button><button class="btn pri" data-a="nbgo">Acquista</button></div></div>`;
 ACT.mclose=()=>{m.hidden=true};$('#nb-cc').onchange=draw;$('#nb-road').onchange=draw;draw();autoRoadBuy(lat,lng);
 ACT.nbgo=()=>{const ratio=+$('#nb-off').value/100;if(Math.random()>clamp((ratio-.84)/.16,.04,1)){toast('Il venditore ha rifiutato l\'offerta: rilancia','warn');return}const r=buyStation({name:$('#nb-name').value,cc:$('#nb-cc').value,lat,lng,road:$('#nb-road').value,brand:activeSt().brand,ratio,tm:window.NB_TM||1,price:ROAD[$('#nb-road').value].cost*C[$('#nb-cc').value].pi*adj});m.hidden=true;if(r.ok&&r.st)r.st.addr=addr||'';if(msgRes(r)){refreshMapLayer();renderMapSide();checkGoals()}}}
function switchStation(i){if(i===G.active||!G.stations[i])return;clearCars(activeSt());const o=activeSt();G.active=i;stRates(o);stRates(activeSt());buildArcadeSide()}

/* ---------- MERCATO ---------- */
PAN.merc=()=>{
 const st=activeSt(),cc=st.cc,c=C[cc],M=G.M;
 const rows=Object.values(C).map(k=>({k,b:compTarget(k.code,'b95',0),d:compTarget(k.code,'d',0)})).sort((a,b)=>a.d-b.d);
 const news=G.news.slice(0,12).map(n=>`<li><b>${esc(n.n)}</b> <small class="muted">${fmtDate(n.t)}</small><br>${esc(n.x)}</li>`).join('')||'<li class="muted">Nessuna notizia per ora.</li>';
 const act=M.eff.filter(e=>e.k!=='dem').length;
 return`<div class="kpis">${kpi('Brent','$'+num(M.brent,2),'€'+num(M.brent/M.fx,2)+' al barile')}${kpi('Cambio EUR/USD',num(M.fx,3))}${kpi('Crack benzina',num(M.cG*159,1)+' €/bbl')}${kpi('Crack gasolio',num(M.cD*159,1)+' €/bbl')}</div>`+
 card('Brent — ultimi 120 giorni',`<canvas id="brentCv" class="chart"></canvas>`)+
 `<div class="grid2">`+card('Come si forma il prezzo in '+esc(c.n),`<table class="tbl"><thead><tr><th>€/L</th><th class="r">Benzina 95</th><th class="r">Diesel</th></tr></thead>
 <tr><td>Prezzo all'ingrosso (netto)</td><td class="r">${pr(wFuel('b95',cc))}</td><td class="r">${pr(wFuel('d',cc))}</td></tr><tr><td>Logistica e margine di rete</td><td class="r">${pr(c.lm)}</td><td class="r">${pr(c.lm)}</td></tr>
 <tr><td>Accisa</td><td class="r">${pr(excise('gas',cc))}</td><td class="r">${pr(excise('dsl',cc))}</td></tr><tr><td>IVA ${num(c.vat*100,1)}%</td><td class="r">${pr((wFuel('b95',cc)+c.lm+excise('gas',cc))*c.vat)}</td><td class="r">${pr((wFuel('d',cc)+c.lm+excise('dsl',cc))*c.vat)}</td></tr>
 <tr><td><b>Prezzo alla pompa tipico</b></td><td class="r"><b>${pr(compTarget(cc,'b95',0))}</b></td><td class="r"><b>${pr(compTarget(cc,'d',0))}</b></td></tr></table>`)+card('Notizie dal mercato',`<ul class="news">${news}</ul>${act?`<p class="muted">${act} fattori straordinari attivi sui prezzi.</p>`:''}`)+`</div>`+
 card('Prezzi alla pompa in Europa (gasolio crescente)',`<div class="scroll tall"><table class="tbl"><thead><tr><th>Paese</th><th class="r">Benzina 95</th><th class="r">Diesel</th></tr></thead><tbody>${rows.map(r=>`<tr class="${r.k.code===cc?'hl':''}"><td>${esc(r.k.n)}</td><td class="r">${pr(r.b)}</td><td class="r">${pr(r.d)}</td></tr>`).join('')}</tbody></table></div>`)};
function lineChart(cv,arr,col,fmt){
 if(!cv||!arr.length)return;const dpr=Math.min(2,window.devicePixelRatio||1),w=cv.clientWidth||600,h=cv.clientHeight||180;cv.width=w*dpr;cv.height=h*dpr;const x=cv.getContext('2d');x.scale(dpr,dpr);
 const mn=Math.min(...arr),mx=Math.max(...arr),pad=(mx-mn)*.1||1,lo=mn-pad,hi=mx+pad,P=34;x.clearRect(0,0,w,h);x.strokeStyle='rgba(255,255,255,.08)';x.fillStyle='#8c9aab';x.font='11px "Chakra Petch",sans-serif';x.lineWidth=1;
 for(let i=0;i<=4;i++){const y=8+(h-24)*i/4;x.beginPath();x.moveTo(P,y);x.lineTo(w-6,y);x.stroke();x.textAlign='right';x.fillText(fmt(hi-(hi-lo)*i/4),P-4,y+4)}
 const X=i=>P+(w-P-8)*(arr.length>1?i/(arr.length-1):1),Y=v=>8+(h-24)*(1-(v-lo)/(hi-lo));x.beginPath();arr.forEach((v,i)=>i?x.lineTo(X(i),Y(v)):x.moveTo(X(i),Y(v)));x.strokeStyle=col;x.lineWidth=2;x.stroke();
 x.lineTo(X(arr.length-1),h-16);x.lineTo(X(0),h-16);x.closePath();const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,col+'55');g.addColorStop(1,col+'00');x.fillStyle=g;x.fill();
 x.beginPath();x.arc(X(arr.length-1),Y(arr[arr.length-1]),4,0,6.3);x.fillStyle=col;x.fill()}
function afterPanel(t){if(t==='merc')lineChart($('#brentCv'),G.M.hist.slice(-120),'#ffb21a',v=>'$'+v.toFixed(0));if(t==='fin')lineChart($('#nwCv'),G.nwh.slice(-200),'#3cc8e8',v=>eurM(v));if(t==='lab')updateLab();if(t==='mod')modInit()}

/* ---------- FINANZE ---------- */
PAN.fin=()=>{
 const f=G.fin,pf=f.rev-f.cogs-f.opex-f.int+f.other,nw=netWorth(),maxDebt=Math.max(200000,nw*.8);
 const hist=f.hist.slice(-8).reverse().map(h=>`<tr><td>${h.m}</td><td class="r">${eurM(h.rev)}</td><td class="r">${eurM(h.cogs)}</td><td class="r">${eurM(h.opex)}</td><td class="r ${h.net<0?'neg':'pos'}">${eurM(h.net)}</td></tr>`).join('');
 const goals=GOALS.map(g=>`<li class="${G.goals[g.id]?'done':''}">${G.goals[g.id]?'✔':'○'} ${g.n}</li>`).join('');
 const canMag=G.mode==='station'&&nw>=6e6&&G.cash>=4.5e6;
 return`<div class="kpis">${kpi('Cassa',eurM(G.cash))}${kpi('Patrimonio netto',eurM(nw))}${kpi('Debiti',eurM(G.debt))}${kpi('Utile del mese',eurM(pf))}</div>`+
 card('Patrimonio nel tempo',`<canvas id="nwCv" class="chart"></canvas>`)+
 `<div class="grid2">`+card('Conto economico del mese in corso',`<table class="tbl"><tr><td>Ricavi (carburante, shop, servizi)</td><td class="r">${eurM(f.rev)}</td></tr><tr><td>Costo del venduto (incl. accise)</td><td class="r">−${eurM(f.cogs)}</td></tr><tr><td>Costi di gestione</td><td class="r">−${eurM(f.opex)}</td></tr><tr><td>Interessi</td><td class="r">−${eurM(f.int)}</td></tr><tr><td>Altro</td><td class="r">${eurM(f.other)}</td></tr><tr><td><b>Utile prima delle imposte</b></td><td class="r"><b>${eurM(pf)}</b></td></tr></table><p class="muted">Le imposte (24%) si pagano alla chiusura del mese.</p>`)+
 card('Finanziamenti',`<p class="muted">Interesse ~7% annuo. Puoi indebitarti fino a ${eurM(maxDebt)}.</p><div class="row wrap">${[5e4,25e4,1e6,1e7,1e8].map(v=>`<button class="btn sm" data-a="loan" data-v="${v}" ${G.debt+v>maxDebt?'disabled':''}>+ ${eurM(v)}</button>`).join('')}</div><div class="row wrap"><button class="btn sm" data-a="repay" data-v="${Math.min(G.debt,Math.max(0,G.cash))}" ${G.debt>0?'':'disabled'}>Rimborsa tutto il possibile</button></div>`)+`</div>`+
 (hist?card('Ultimi mesi',`<table class="tbl"><thead><tr><th>Mese</th><th class="r">Ricavi</th><th class="r">Costo venduto</th><th class="r">Gestione</th><th class="r">Netto</th></tr></thead>${hist}</table>`):'')+
 card('Obiettivi',`<ul class="goals">${goals}</ul>`)+
 (G.mode==='station'?card('Diventa un magnate',`<p>Fonda la tua compagnia petrolifera: scegli nome, colori e logo, crea i tuoi carburanti nel laboratorio e commercia in tutta Europa. Servono almeno <b>€6 milioni</b> di patrimonio e <b>€4,5 milioni</b> in cassa per il costo di avviamento (include un deposito).</p><button class="btn pri" data-a="gomag" ${canMag?'':'disabled'}>Fonda la compagnia</button>`):'')+
 card('Partita',`<div class="row wrap"><button class="btn sm" data-a="save">Salva ora</button><button class="btn sm" data-a="slots">💾 Salvataggi</button><button class="btn sm" data-a="export">Esporta salvataggio</button></div>`)};
ACT.loan=el=>{G.cash+=+el.dataset.v;G.debt+=+el.dataset.v;renderMain()};
ACT.repay=el=>{const v=Math.min(+el.dataset.v,G.debt);G.cash-=v;G.debt-=v;renderMain()};
ACT.save=()=>{toast(saveGame()?'Partita salvata':'Salvataggio non disponibile in questo browser',saveGame()?'ok':'warn')};
ACT.export=()=>{try{const b=new Blob([JSON.stringify(G,(k,v)=>(k==='cars'||k==='disp'||k==='rq')?undefined:v)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='benzinaio-simulator-salvataggio.json';a.click()}catch(e){toast('Esportazione non riuscita','warn')}};
ACT.gomag=()=>{
 const m=$('#modal');m.hidden=false;const o={name:'',c1:'#e5322d',c2:'#ffffff',shape:'hex',sym:''};ACT.__fo=o;
 m.innerHTML=`<div class="dlg wide"><h3>Fonda la tua compagnia</h3><div class="split"><div class="side"><label>Nome</label><input id="cname" data-ch="cprev" maxlength="26" placeholder="es. Nordvia Energy">${logoEditor(o,'c')}</div><div class="card center"><div id="cprev"></div></div></div><div class="row end"><button class="btn" data-a="mclose">Annulla</button><button class="btn pri" data-a="gomag2">Fonda · €4,5 M</button></div></div>`;
 ACT.mclose=()=>{m.hidden=true};updateLogoPreview('c',o);
 ACT.gomag2=()=>{readLogo('c',o);if(!o.name.trim()){toast('Scegli un nome','warn');return}if(G.cash<4.5e6)return;m.hidden=true;
  G.cash-=4.5e6;G.mode='magnate';G.co.name=o.name;G.co.c1=o.c1;G.co.c2=o.c2;G.co.logo={shape:o.shape,sym:o.sym||o.name.slice(0,2).toUpperCase(),c1:o.c1,c2:o.c2};G.co.rep=Math.max(30,G.co.rep);
  const st=activeSt(),d=mkSite('depot',st.cc,nearestCityName(st),10e6);d.val=3.5e6*C[st.cc].pi;G.sites.push(d);for(const s of G.stations)s.brand='own';
  buildTabs();setTab('pan',true);toast('Nasce «'+o.name+'»! Hai un deposito e tutte le stazioni passano alla tua insegna.','ok')}};
function nearestCityName(st){let b=C[st.cc].cities[0].n,bd=1e9;for(const c of C[st.cc].cities){const d=dist(st,c);if(d<bd){bd=d;b=c.n}}return b}

/* ---------- PANORAMICA (magnate) ---------- */
PAN.pan=()=>{
 const nw=netWorth(),mine=G.stations.length;let L=0,Ld=0;for(const s of G.stations)for(const f in s.last.L)L+=s.last.L[f];
 const rv=rvList().concat([{n:G.co.name,v:myNet(),me:1}]).sort((a,b)=>b.v-a.v),mx=rv[0].v;
 const ref=G.sites.filter(s=>s.type==='refinery').map(s=>`<tr><td>${esc(s.name)}</td><td class="r">${num(s.capb)} bbl/g</td><td class="r ${refineryMargin(s)<0?'neg':'pos'}">${num(refineryMargin(s),1)} €/bbl</td></tr>`).join('');
 const log=G.log.slice(0,10).map(l=>`<li class="${l.k}">${fmtDate(l.t)} · ${esc(l.m)}</li>`).join('');
 return`<div class="kpis">${kpi('Cassa',eurM(G.cash))}${kpi('Patrimonio',eurM(nw))}${kpi('Stazioni',mine,'venduti ieri '+lit(L))}${kpi('Reputazione',Math.round(G.co.rep)+'/100')}</div>`+
 `<div class="grid2">`+card('Come sei messo',`<table class="tbl"><tr><td>Siti (raffinerie e depositi)</td><td class="r">${G.sites.length}</td></tr><tr><td>Carburanti a marchio tuo</td><td class="r">${G.products.length}</td></tr><tr><td>Contratti di fornitura attivi</td><td class="r">${G.contracts.length}</td></tr><tr><td>Spedizioni in viaggio</td><td class="r">${G.ships.length}</td></tr><tr><td>Paesi con stazioni</td><td class="r">${new Set(G.stations.map(s=>s.cc)).size}</td></tr></table>
 ${ref?`<h4>Raffinerie</h4><table class="tbl">${ref}</table>`:''}`)+card('Dimensione della rete (stime indicative in Europa)',`<div class="rank">${rv.map(r=>`<div class="rk ${r.me?'me':''}"><span>${esc(r.n)}</span><i style="width:${Math.max(1.5,100*r.v/mx)}%"></i><b>${num(r.v)}</b></div>`).join('')}</div>`)+`</div>`+
 card('Prossimi passi',`<ul class="goals"><li>Compra greggio e raffinalo nei <b>Siti</b> (o acquista componenti sul mercato).</li><li>Crea il tuo carburante nel <b>Laboratorio</b> e sceglie cetano, nome, colore e logo.</li><li>Produci un lotto, spediscilo ai depositi e rifornisci le tue <b>stazioni</b>.</li><li>Firma <b>contratti</b> con clienti all'ingrosso e sfrutta le differenze di prezzo tra paesi in <b>Commercio</b>.</li></ul>`)+
 card('Ultime notizie',`<ul class="news">${log||'<li class="muted">Niente di nuovo.</li>'}</ul>`)};

/* ---------- SITI ---------- */
let SITE={id:null,op:'buyc',item:'',qty:'',dest:'',mode:'truck'};
PAN.siti=()=>{
 if(!G.sites.length)return card('Nessun sito','<p>Non possiedi ancora raffinerie o depositi.</p>')+buySiteCard();
 let s=siteById(SITE.id)||G.sites[0];SITE.id=s.id;const tot=siteTot(s),inb=inboundTo(s);
 const inv=Object.keys(s.inv).sort().map(k=>{const mid=keyPrice(k,s.cc),c=s.cost[k]||0;return`<tr><td>${esc(keyName(k))}</td><td class="r">${lit(s.inv[k])}</td><td class="r">${pr(c)}</td><td class="r">${pr(mid)}</td><td class="r ${mid-c<0?'neg':'pos'}">${eurM((mid-c)*s.inv[k])}</td></tr>`}).join('')||'<tr><td colspan="5" class="muted">Magazzino vuoto</td></tr>';
 const ships=G.ships.filter(x=>x.to===s.id).map(x=>`<li>${lit(x.L)} di ${esc(keyName(x.key))} da ${esc(x.from)} (${esc(x.mode)}) · arrivo ${fmtDate(x.eta)}</li>`).join('');
 let refUi='';
 if(s.type==='refinery'){const cr=CR[s.feed],run=Math.min(s.capb*159*s.util,s.inv['cr:'+s.feed]||0),days=(s.inv['cr:'+s.feed]||0)/(s.capb*159*s.util||1);
  const apOn=!!(s.autoCrude&&s.autoSell);
  refUi=`<h4>Raffinazione</h4><div class="card inner" style="padding:10px;margin:6px 0"><b>${apOn?'✅ Pilota automatico attivo':'⚙️ Gestione manuale'}</b><p class="muted" style="margin:4px 0">${apOn?'Compro io il greggio in tempo e vendo i componenti in eccesso. Tu devi solo scegliere che greggio lavorare.':'Attiva il pilota automatico: compra greggio e vende i componenti al posto tuo.'}</p><small class="muted">Margine ${num(refineryMargin(s),1)} €/bbl · scorta greggio ${num(days,1)} giorni</small><div class="row wrap" style="margin-top:6px"><button class="btn pri sm" data-a="refauto">${apOn?'Passa a manuale':'Attiva pilota automatico'}</button></div></div><details><summary><b>Impostazioni avanzate</b></summary><div class="grid2"><div><label>Greggio da lavorare</label><select id="rf_feed" data-ch="rffeed">${opt(Object.values(CR).map(c=>[c.id,c.n]),s.feed)}</select><small class="muted">API ${cr.api} · zolfo ${cr.s}% · differenziale ${cr.diff>=0?'+':''}${cr.diff} $/bbl · consegna in ${cr.lead} giorni</small></div>
  <div><label>Utilizzo impianto: ${Math.round(s.util*100)}%</label><input type="range" id="rf_util" data-ch="rfutil" min="40" max="100" value="${Math.round(s.util*100)}"><small class="muted">Margine lordo stimato ${num(refineryMargin(s),1)} €/bbl · scorta di greggio per ${num(days,1)} giorni · oggi lavora ${num(run/159)} bbl</small></div></div>
  <div class="row wrap"><label class="chk"><input type="checkbox" id="rf_ac" data-ch="rfac" ${s.autoCrude?'checked':''}> Acquista greggio in automatico (copre i tempi di consegna)</label><label class="chk"><input type="checkbox" id="rf_as" data-ch="rfas" ${s.autoSell?'checked':''}> Vendi in automatico i componenti in eccesso sul mercato</label></div>${typeof refMaint==='function'?refMaint(s):''}</details>`}
 const keys=Object.keys(s.inv).map(k=>[k,keyName(k)+' ('+lit(s.inv[k])+')']);
 const buyItems=compsAll().map(c=>['c:'+c.id,c.n]).concat(GEN.map(g=>['fin:'+g,finfo(g).n+' (prodotto finito)']));
 let item=SITE.item;const opsel=SITE.op,ops=[['buyc','Compra sul mercato (componenti e prodotti)'],['sell','Vendi sul mercato']].concat(s.type==='refinery'?[['crude','Ordina greggio']]:[]).concat([['move','Sposta in un altro sito'],['make','Produci un tuo carburante']]);
 let fields='';
 if(opsel==='crude')fields=`<div><label>Qualità di greggio</label><select id="so_item">${opt(Object.values(CR).map(c=>[c.id,c.n+' · '+num((G.M.brent+c.diff)/G.M.fx,1)+' €/bbl']),item)}</select></div><div><label>Barili</label><input type="number" id="so_qty" step="10000" min="0" value="${SITE.qty||100000}"></div>`;
 else if(opsel==='buyc')fields=`<div><label>Prodotto</label><select id="so_item" data-ch="soitem">${opt(buyItems,item||buyItems[0][0])}</select></div><div><label>Litri</label><input type="number" id="so_qty" step="50000" min="0" value="${SITE.qty||500000}"></div>`;
 else if(opsel==='sell')fields=`<div><label>Dalla giacenza</label><select id="so_item">${opt(keys,item)}</select></div><div><label>Litri</label><input type="number" id="so_qty" step="50000" min="0" value="${SITE.qty||500000}"></div>`;
 else if(opsel==='move'){const others=G.sites.filter(x=>x!==s);fields=`<div><label>Prodotto</label><select id="so_item">${opt(keys,item)}</select></div><div><label>Litri</label><input type="number" id="so_qty" step="50000" min="0" value="${SITE.qty||500000}"></div><div><label>Destinazione</label><select id="so_dest" data-ch="soitem">${opt(others.map(x=>[x.id,x.name+' ('+C[x.cc].n+')']),SITE.dest||(others[0]||{}).id)}</select></div><div><label>Mezzo</label><select id="so_mode" data-ch="soitem">${opt(Object.keys(MODES).map(k=>[k,MODES[k].n]),SITE.mode)}</select></div>`;
  const d=siteById(SITE.dest)||others[0];if(d){const t=transferCost(s,d,SITE.mode);fields+=`<p class="muted full">${num(t.d)} km · ${num(t.cost*1000,1)} €/1000 L · ${t.days.toFixed(1).replace('.',',')} giorni</p>`}}
 else if(opsel==='make'){const ps=G.products.concat(['b95','b98','d','dp','hvo'].map(stdProd));fields=ps.length?`<div><label>Carburante (standard o tuo)</label><select id="so_item" data-ch="soitem">${opt(ps.map(p=>[p.id,p.n]),item||ps[0].id)}</select></div><div><label>Litri da produrre</label><input type="number" id="so_qty" step="50000" min="0" value="${SITE.qty||500000}"></div>`:'<p class="muted full">Crea prima un carburante nel Laboratorio.</p>';
  const p=ps.find(x=>x.id===(item||(ps[0]||{}).id));if(p){const need=recipeNeeds(p,+(SITE.qty||500000));fields+=`<table class="tbl full"><thead><tr><th>Serve</th><th class="r">Necessario</th><th class="r">In magazzino</th></tr></thead>${Object.keys(need).map(k=>`<tr><td>${esc(keyName(k))}</td><td class="r">${lit(need[k])}</td><td class="r ${(s.inv[k]||0)<need[k]?'neg':'pos'}">${lit(s.inv[k]||0)}</td></tr>`).join('')}</table>`}}
 return card('Sito',`<div class="row wrap"><select id="so_site" data-ch="sosite">${opt(G.sites.map(x=>[x.id,(x.type==='refinery'?'🏭 ':'🛢️ ')+x.name+' — '+C[x.cc].n]),s.id)}</select><span class="chip">${lit(tot)} / ${lit(s.cap)}${inb?' (+'+lit(inb)+' in arrivo)':''}</span></div>
 <div class="bar big"><i style="width:${Math.min(100,100*tot/s.cap)}%"></i></div>${refUi}`+
 `<div class="row wrap"><button class="btn sm" data-a="expand">Amplia capacità +25% · ${eurM(s.val*.2)}</button><button class="btn sm warn" data-a="sellsite">Vendi sito (${eurM(s.val*.75)})</button></div>`)+
 card('Magazzino',`<div class="scroll"><table class="tbl"><thead><tr><th>Prodotto</th><th class="r">Quantità</th><th class="r">Costo medio €/L</th><th class="r">Mercato €/L</th><th class="r">Plusvalenza</th></tr></thead><tbody>${inv}</tbody></table></div>${ships?`<h4>In arrivo</h4><ul class="ords">${ships}</ul>`:''}`)+
 card('Operazioni',`${s.type==='refinery'?'<div class="row wrap"><button class="btn pri sm" data-a="qcrude">🛢️ Ordina greggio per 10 giorni</button><button class="btn sm" data-a="qsell">💶 Vendi tutti i componenti</button></div>':''}<details ${s.type==='refinery'?'':'open'}><summary><b>Altre operazioni</b></summary><div class="row wrap"><select id="so_op" data-ch="soop">${opt(ops,opsel)}</select></div><div class="grid2 ops">${fields}</div><button class="btn pri" data-a="siteop">Esegui</button></details>`)+buySiteCard()};
const compsAll=()=>Object.values(COMP);
function buySiteCard(){
 const cc=SITE.bcc||G.co.cc,type=SITE.btype||'depot',sizes=type==='depot'?[5e6,10e6,20e6,40e6,80e6]:[30000,60000,100000,250000],size=sizes.includes(+SITE.bsize)?+SITE.bsize:sizes[1];
 const cOpts=Object.values(C).sort((a,b)=>a.n.localeCompare(b.n)).map(c=>[c.code,c.n]);
 return card('Acquista un nuovo sito',`<div class="row wrap"><select id="bs_type" data-ch="bsform">${opt([['depot','Deposito'],['refinery','Raffineria']],type)}</select><select id="bs_cc" data-ch="bsform">${opt(cOpts,cc)}</select><select id="bs_city">${opt(C[cc].cities.map(c=>[c.n,c.n]))}</select>
 <select id="bs_size" data-ch="bsform">${opt(sizes.map(v=>[v,type==='depot'?lit(v):num(v)+' bbl/giorno']),size)}</select><button class="btn pri sm" data-a="buysite">Acquista · ${eurM(siteCost(type,cc,size))}</button></div>
 <h4>Indirizzo esatto (facoltativo)</h4><p class="muted">Se lo inserisci, il sito non sta in centro città: viene messo proprio lì. Scrivi via, numero e città, poi premi Cerca; oppure inserisci le coordinate.</p>
 <div class="row wrap"><input id="bs_addr" placeholder="es. Via Giovanni XXIII 12, Seregno" value="${esc((SITE.loc&&SITE.loc.q)||'')}" style="flex:1;min-width:200px"><button class="btn sm" data-a="bsgeo">📍 Cerca indirizzo</button></div>
 <div class="row wrap"><input id="bs_lat" type="number" step="0.0001" placeholder="Latitudine" value="${SITE.loc?SITE.loc.lat:''}" style="width:130px"><input id="bs_lng" type="number" step="0.0001" placeholder="Longitudine" value="${SITE.loc?SITE.loc.lng:''}" style="width:130px"><button class="btn sm" data-a="bscoord">Usa coordinate</button>${SITE.loc?'<button class="btn sm warn" data-a="bsclr">Torna alla città</button>':''}</div>
 <p class="${SITE.loc?'pos':'muted'}">${SITE.loc?'📍 Posizione scelta: '+esc(SITE.loc.addr||'coordinate')+' ('+SITE.loc.lat.toFixed(4)+', '+SITE.loc.lng.toFixed(4)+')':'Posizione: centro della città selezionata.'}</p>`)}
CHG.bsform=()=>{SITE.btype=$('#bs_type').value;SITE.bcc=$('#bs_cc').value;SITE.bsize=$('#bs_size').value;renderMain()};
ACT.buysite=()=>{const r=buySite($('#bs_type').value,$('#bs_cc').value,$('#bs_city').value,+$('#bs_size').value,SITE.loc||null);if(r.ok)SITE.loc=null;if(msgRes(r)){SITE.id=r.s.id;if(typeof refreshMapLayer==='function')refreshMapLayer()}renderMain()};
CHG.sosite=el=>{SITE.id=el.value;SITE.item='';renderMain()};CHG.soop=el=>{SITE.op=el.value;SITE.item='';SITE.qty='';renderMain()};
CHG.soitem=()=>{const g=id=>($('#'+id)||{}).value;SITE.item=g('so_item');SITE.qty=g('so_qty');SITE.dest=g('so_dest')||SITE.dest;SITE.mode=g('so_mode')||SITE.mode;renderMain()};
ACT.qcrude=()=>{const s=siteById(SITE.id);if(!s||s.type!=='refinery')return;const room=(s.cap-siteTot(s)-inboundTo(s))*.8,want=s.capb*s.util*10,bbl=Math.floor(Math.min(want,room/159)/1000)*1000;if(bbl<1000){toast('Non c\'è spazio nel sito','warn');return}msgRes(buyCrude(s,s.feed,bbl));renderMain()};ACT.qsell=()=>{const s=siteById(SITE.id);if(!s)return;let n=0;for(const k of Object.keys(s.inv)){if((k.startsWith('c:')||k.startsWith('fin:'))&&s.inv[k]>1000){marketSell(s,k,s.inv[k]);n++}}toast(n?'Venduti '+n+' prodotti sul mercato':'Niente da vendere',n?'ok':'warn');renderMain()};ACT.refauto=()=>{const s=siteById(SITE.id);if(!s)return;const on=!(s.autoCrude&&s.autoSell);s.autoCrude=on;s.autoSell=on;renderMain()};CHG.rfac=el=>{siteById(SITE.id).autoCrude=el.checked};CHG.rfas=el=>{siteById(SITE.id).autoSell=el.checked};CHG.rffeed=el=>{siteById(SITE.id).feed=el.value;renderMain()};CHG.rfutil=el=>{siteById(SITE.id).util=+el.value/100;renderMain()};
ACT.expand=()=>{msgRes(expandSite(siteById(SITE.id)));renderMain()};
ACT.sellsite=()=>{ask('Vendere questo sito?',()=>{msgRes(sellSite(siteById(SITE.id)));SITE.id=null;renderMain()})};
ACT.siteop=()=>{const s=siteById(SITE.id),g=id=>($('#'+id)||{}).value,item=g('so_item'),qty=+g('so_qty');let r;
 if(SITE.op==='crude')r=buyCrude(s,item,qty);else if(SITE.op==='buyc')r=marketBuy(s,item,qty);else if(SITE.op==='sell')r=marketSell(s,item,qty);
 else if(SITE.op==='move')r=transferInv(s,siteById(g('so_dest')),item,qty,g('so_mode'));else r=produce(s,item,qty);
 msgRes(r);renderMain()};

/* ---------- LABORATORIO ---------- */
let LAB=null;
function labInit(fam){LAB={fam:fam||'gas',name:'',tier:'prem',col:'#3cc8e8',rec:fam==='dsl'?{ulsd:73,hvo:20,fame:7}:{ref:38,fcc:22,alk:15,isom:15,eth:10},add:fam==='dsl'?{ci:1000,det:250,lub:100}:{det:250,fm:60},edit:null,cc:G.co.cc,logo:{shape:'drop',sym:'',c1:'#3cc8e8',c2:'#ffffff',on:false}}}
PAN.lab=()=>{
 if(!LAB)labInit('gas');const L0=LAB,comps=compsOf(L0.fam),adds=Object.keys(ADD).filter(a=>ADD[a].fams.includes(L0.fam));
 const prods=G.products.map(p=>`<div class="prod"><div class="row between"><b><i class="dot" style="background:${p.col}"></i> ${esc(p.n)}</b><span class="chip ${p.spec?'on':''}">${p.fam==='gas'?'RON '+num(p.P.ron,1):'Cetano '+num(p.P.cn,1)}</span></div>
  <div class="bar"><i style="width:${p.Q*100}%"></i></div><small class="muted">Qualità ${Math.round(p.Q*100)}/100 · ${p.spec} · costo ${pr(p.P.cost)} €/L</small>
  <div class="row wrap"><button class="btn xs" data-a="labedit" data-id="${p.id}">Modifica</button><button class="btn xs" data-a="labsell" data-id="${p.id}">Vendi in tutta la rete</button><button class="btn xs warn" data-a="labdel" data-id="${p.id}">Elimina</button></div></div>`).join('')||'<p class="muted">Nessun carburante ancora. Crea il primo qui accanto.</p>';
 const sl=comps.map(c=>`<div class="sl"><label>${esc(c.n)} <b id="lv-${c.id}">${L0.rec[c.id]||0}%</b></label><input type="range" min="0" max="100" step="1" data-lab="rec" data-id="${c.id}" value="${L0.rec[c.id]||0}"></div>`).join('');
 const sa=adds.map(a=>`<div class="sl"><label>${esc(ADD[a].n)} <b id="lv-${a}">${L0.add[a]||0} ppm</b></label><input type="range" min="0" max="${ADD[a].max}" step="10" data-lab="add" data-id="${a}" value="${L0.add[a]||0}"></div>`).join('');
 return`<div class="split lab"><div class="col"><h3>I tuoi carburanti</h3>${prods}</div><div class="col">
 <div class="card"><div class="row wrap"><button class="btn ${L0.fam==='gas'?'pri':''}" data-a="labfam" data-id="gas">⛽ Benzina</button><button class="btn ${L0.fam==='dsl'?'pri':''}" data-a="labfam" data-id="dsl">🛢️ Diesel</button><button class="btn" data-a="labbase">📜 Ricetta base ${L0.fam==='gas'?'EN 228 (E10)':'EN 590 (B7)'}</button>${L0.fam==='dsl'?'<button class="btn" data-a="labbasehvo">🌱 HVO100 (EN 15940)</button>':''}<span class="muted">${L0.edit?'Modifica di un carburante esistente':'Nuova miscela'}</span></div>
 <div class="grid2"><div><label>Nome commerciale</label><input id="lab_name" data-lab="name" maxlength="28" value="${esc(L0.name)}" placeholder="${L0.fam==='gas'?'es. Titan 100':'es. Diesel Nord+ 60'}"></div>
 <div><label>Fascia</label><select id="lab_tier" data-lab="tier">${opt([['std','Standard'],['prem','Premium']],L0.tier)}</select></div></div>
${L0.fam==='dsl'?`<div class="row wrap"><label class="chk"><input type="checkbox" data-lab="b10" ${L0.add.b10?'checked':''}> Gasolio B10 (EN 16734): FAME fino al 10%</label></div>`:''}
 <div class="row wrap"><div><label>Prezzo alla pompa personalizzato (€/L, IVA inclusa)</label><input type="number" id="lab_pp" data-lab="pp" step="0.01" min="0.5" max="4" value="${L0.pp||''}" placeholder="vuoto = consigliato"></div><small class="muted">Lascia vuoto per usare il prezzo consigliato; sulle pompe resta agganciato al mercato mantenendo la tua distanza.</small></div>
 <div class="row wrap"><div><label>Colore della pompa</label><input type="color" id="lab_col" data-lab="col" value="${L0.col}"></div><div class="grow"><label class="chk"><input type="checkbox" id="lab_logo_on" data-lab="logoon" ${L0.logo.on?'checked':''}> Logo del prodotto</label>${L0.logo.on?logoEditor(L0.logo,'p'):''}</div></div></div>
 <div class="grid2 labg"><div class="card"><h4>Ricetta (componenti, % del volume)</h4>${sl}<h4>Additivi</h4>${sa}<div class="row wrap"><button class="btn sm" data-a="labnorm">Normalizza a 100%</button><select id="lab_cc" data-lab="cc">${opt(Object.values(C).sort((a,b)=>a.n.localeCompare(b.n)).map(c=>[c.code,'Prezzi di '+c.n]),L0.cc)}</select></div></div>
 <div class="labres"><div class="card" id="labOut"></div><button class="btn pri wide" data-a="labsave">${L0.edit?'Aggiorna il carburante':'Salva il carburante'}</button></div></div></div></div>`};
function updateLab(){
 const o=$('#labOut');if(!LAB||!o)return;const L0=LAB,P=evalRecipe(L0.fam,L0.rec,L0.add,L0.cc);if(!P){o.innerHTML='<p class="muted">Aggiungi dei componenti.</p>';return}
 const sp=specCheck(L0.fam,P,L0.tier,L0.add),Q=qualityScore(L0.fam,P,L0.add),Qref=L0.tier==='prem'?.55:.2,tot=Object.keys(L0.rec).filter(k=>COMP[k]&&COMP[k].fam===L0.fam).reduce((a,k)=>a+(L0.rec[k]||0),0);
 const key=L0.fam==='gas'?(L0.tier==='prem'?'b98':'b95'):(P.hvo>=98?'hvo':(L0.tier==='prem'?'dp':'d')),gen=wFuel(key,L0.cc),sugg0=compTarget(L0.cc,key,0)+(Q-Qref)*.12,sugg=(+L0.pp>0)?+L0.pp:sugg0,mar=sugg/(1+C[L0.cc].vat)-excise(L0.fam,L0.cc)-P.cost-.015;
 const row=(a,b,ok)=>`<tr><td>${a}</td><td class="r ${ok===false?'neg':ok===true?'pos':''}">${b}</td></tr>`;
 let rows='';if(L0.fam==='gas'){rows=row('Numero di ottano RON',num(P.ron,1),P.ron>=(L0.tier==='prem'&&!premAdd('gas',L0.add)?98:95))+row('Tensione di vapore',num(P.rvp,0)+' kPa',P.rvp<=(isSummer(G.t)?60:90))+row('Etanolo',num(P.eth,1)+'%',P.eth<=10.01)+row('Ossigeno',num(P.ox,2)+'%',P.ox<=3.71)+row('MON — min 85',num(P.mon,1),P.mon>=85)+row('Benzene — max 1%',num(P.bz,2)+'%',P.bz<=1)+row('Aromatici — max 35%',num(P.ar,1)+'%',P.ar<=35)+row('Olefine — max 18%',num(P.ol,1)+'%',P.ol<=18)+row('Eteri — max 22%',num(P.et,1)+'%',P.et<=22)}
 else{const nh=P.hvo>=98;rows=row('Numero di cetano',num(P.cn,1),P.cn>=(nh?70:(L0.tier==='prem'&&!premAdd('dsl',L0.add)?55:51)))+row('FAME (biodiesel) — max '+(nh?'0,5%':(L0.add.b10?'10% (B10)':'7% (B7)')),num(P.fame,1)+'%',P.fame<=(nh?.5:(L0.add.b10?10.01:7.01)))+row('HVO',num(P.hvo,1)+'%')+row('Densità — '+(nh?'765–800':'820–845'),num(P.d,0)+' kg/m³',nh?P.d>=765&&P.d<=800:P.d>=820&&P.d<=845)+(nh?'':row('IPA — max 8%',num(P.pah,1)+'%',P.pah<=8)+row('Flash point — min 55 °C',num(P.fl,0)+' °C',P.fl>=55)+row('Viscosità 40 °C — 2–4,5',num(P.vi,2)+' mm²/s',P.vi>=2&&P.vi<=4.5)+row('CFPP — max '+(cfppWinter(G.t)?'−10':'0')+' °C',num(P.cf,0)+' °C',P.cf<=(cfppWinter(G.t)?-10:0)))}
 rows+=row('Zolfo — max '+(L0.fam==='dsl'&&P.hvo>=98?5:10),num(P.s,0)+' ppm',P.s<=(L0.fam==='dsl'&&P.hvo>=98?5:10));if(L0.fam==='gas')rows+=row('Densità',num(P.d,0)+' kg/m³',P.d>=720&&P.d<=775);
 o.innerHTML=`<h4>Risultato — norma ${sp.std}</h4><div class="row between"><span class="chip ${sp.ok?'on':'bad'}">${sp.ok?'In specifica: vendibile':'Fuori specifica'}</span><span class="muted">Somma componenti ${tot}% (normalizzata)</span></div>
 ${sp.ok?'':`<ul class="neg">${sp.issues.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`}<table class="tbl">${rows}</table><div class="bar"><i style="width:${Q*100}%"></i></div><small class="muted">Qualità percepita ${Math.round(Q*100)}/100 (riferimento fascia ${Math.round(Qref*100)})</small>
 <table class="tbl"><tr><td>Costo di produzione</td><td class="r">${pr(P.cost)} €/L</td></tr><tr><td>Di cui additivi</td><td class="r">${pr(P.addCost)} €/L</td></tr><tr><td>Prezzo all'ingrosso generico (${key})</td><td class="r">${pr(gen)} €/L</td></tr><tr><td>Prezzo alla pompa ${(+L0.pp>0)?'(tuo)':'consigliato'}</td><td class="r">${pr(sugg)} €/L</td></tr><tr><td>Margine stimato al distributore</td><td class="r ${mar<0?'neg':'pos'}">${num(mar*100,1)} c/L</td></tr></table>`}
document.addEventListener('input',e=>{const t=e.target;if(!t.dataset||!t.dataset.lab||!LAB)return;const k=t.dataset.lab;
 if(k==='rec'){LAB.rec[t.dataset.id]=+t.value;const l=$('#lv-'+t.dataset.id);if(l)l.textContent=t.value+'%'}
 else if(k==='add'){LAB.add[t.dataset.id]=+t.value;const l=$('#lv-'+t.dataset.id);if(l)l.textContent=t.value+' ppm'}
 else if(k==='pp')LAB.pp=t.value===''?0:+t.value;else if(k==='name')LAB.name=t.value;else if(k==='col')LAB.col=t.value;updateLab()});
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset||!t.dataset.lab||!LAB)return;const k=t.dataset.lab;if(k==='tier'){LAB.tier=t.value;updateLab()}else if(k==='cc'){LAB.cc=t.value;updateLab()}else if(k==='logoon'){LAB.logo.on=t.checked;renderMain()}else if(k==='b10'){if(t.checked)LAB.add.b10=1;else delete LAB.add.b10;renderMain()}});
ACT.labbase=()=>{const f=LAB.fam,w=cfppWinter(G.t);let nm,tx;if(f==='gas'){LAB.rec={ref:38,fcc:22,alk:15,isom:15,eth:10};nm='Benzina 95 base';tx='EN 228'}else if(LAB.hv){LAB.rec={hvo:100};nm='HVO100 base';tx='EN 15940'}else{LAB.rec=w?{ulsd:67,kero:20,hvo:6,fame:7}:{ulsd:93,fame:7};nm='Gasolio base';tx='EN 590 '+(w?'invernale':'estivo')}LAB.add={};LAB.tier='std';LAB.pp=0;if(!LAB.name||/base$/.test(LAB.name))LAB.name=nm;renderMain();toast('Ricetta base conforme ('+tx+'), senza additivi','ok')};
ACT.labbasehvo=()=>{LAB.hv=1;ACT.labbase();LAB.hv=0};
ACT.labfam=el=>{const nm=LAB?LAB.name:'';labInit(el.dataset.id);LAB.name=nm;renderMain()};
ACT.labnorm=()=>{const ks=Object.keys(LAB.rec).filter(k=>COMP[k]&&COMP[k].fam===LAB.fam),t=ks.reduce((a,k)=>a+(LAB.rec[k]||0),0);if(t>0)for(const k of ks)LAB.rec[k]=Math.round(100*(LAB.rec[k]||0)/t);renderMain()};
ACT.labsave=()=>{LAB.name=$('#lab_name').value;if(LAB.logo.on)readLogo('p',LAB.logo);const r=saveProduct({fam:LAB.fam,rec:LAB.rec,add:LAB.add,cc:LAB.cc,name:LAB.name.trim(),tier:LAB.tier,col:LAB.col,pp:+LAB.pp>0?+LAB.pp:0,edit:LAB.edit,logo:LAB.logo.on?{shape:LAB.logo.shape,sym:LAB.logo.sym||LAB.name.slice(0,2).toUpperCase(),c1:LAB.logo.c1,c2:LAB.logo.c2}:null});
 if(msgRes(r)){const nm=LAB.fam;labInit(nm);renderMain()}};
ACT.labedit=el=>{const p=G.products.find(x=>x.id===el.dataset.id);if(!p)return;LAB={fam:p.fam,name:p.n,tier:p.tier,col:p.col,rec:Object.fromEntries(Object.entries(p.rec).map(([k,v])=>[k,Math.round(v*100)])),add:Object.assign({},p.add),edit:p.id,pp:p.pp||0,cc:p.ref||G.co.cc,logo:Object.assign({shape:'drop',sym:'',c1:p.col,c2:'#ffffff',on:!!p.logo},p.logo||{})};renderMain()};
ACT.labdel=el=>{const id=el.dataset.id;if(G.stations.some(s=>s.fuels.includes(id))){toast('È ancora in vendita in qualche stazione','warn');return}G.products=G.products.filter(p=>p.id!==id);renderMain()};
ACT.labsell=el=>{const id=el.dataset.id;let n=0;for(const s of G.stations)if(!s.fuels.includes(id)){addFuel(s,id,0);stRates(s);n++}toast('Messo in vendita in '+n+' stazioni: ora serve produrlo e rifornirle','ok');renderMain()};
ACT.pshape=()=>{};

/* ---------- COMMERCIO ---------- */
let COMM={cc:null,fuel:'d',site:null};
PAN.comm=()=>{
 const cc=COMM.cc||G.co.cc,c=C[cc],cOpts=Object.values(C).sort((a,b)=>a.n.localeCompare(b.n)).map(x=>[x.code,x.n]);
 const rows=GEN.map(g=>{const mid=wFuel(g,cc);return`<tr><td>${esc(finfo(g).n)}</td><td class="r">${pr(mid*.994)}</td><td class="r"><b>${pr(mid)}</b></td><td class="r">${pr(mid*1.006)}</td><td class="r">${pr(compTarget(cc,g,0))}</td></tr>`}).join('');
 const crows=Object.values(COMP).map(x=>`<tr><td>${esc(x.n)}</td><td class="r">${pr(compPxL(x.id,cc))}</td><td class="r">${num(compPxL(x.id,cc)*1000,0)} €/m³</td></tr>`).join('');
 const rc=Object.values(CR).map(x=>`<tr><td>${esc(x.n)}</td><td class="r">${num((G.M.brent+x.diff)/G.M.fx,2)} €/bbl</td><td class="r">$${num(G.M.brent+x.diff,2)}</td></tr>`).join('');
 const fuel=COMM.fuel,sites=G.sites,src=siteById(COMM.site)||sites[0];
 const arb=Object.values(C).map(k=>{const p=wFuel(fuel,k.code),home=src?wFuel(fuel,src.cc):wFuel(fuel,G.co.cc);let fr=0;if(src)fr=transferCost(src,k.cities[0],'truck').cost;return{k,p,diff:p-home*1.006,net:p*.994-home*1.006-fr,fr}}).sort((a,b)=>b.net-a.net);
 return card('Mercato spot',`<div class="row wrap"><select id="cm_cc" data-ch="cmcc">${opt(cOpts,cc)}</select><span class="muted">Prezzi netti di accisa e IVA, in €/L. Vendere o comprare grandi volumi sposta il prezzo.</span></div>
 <div class="grid2"><div class="scroll"><table class="tbl"><thead><tr><th>Prodotto finito</th><th class="r">Denaro</th><th class="r">Medio</th><th class="r">Lettera</th><th class="r">Pompa</th></tr></thead><tbody>${rows}</tbody></table></div>
 <div class="scroll"><table class="tbl"><thead><tr><th>Componente</th><th class="r">€/L</th><th class="r"></th></tr></thead><tbody>${crows}</tbody></table></div></div>
 <div class="scroll"><table class="tbl"><thead><tr><th>Greggio</th><th class="r">€/bbl</th><th class="r">$/bbl</th></tr></thead><tbody>${rc}</tbody></table></div><p class="muted">Per comprare, vendere o spostare merce apri la scheda Siti.</p>`)+
 card('Arbitraggio tra paesi',`<div class="row wrap"><select id="cm_fuel" data-ch="cmf">${opt(GEN.map(g=>[g,finfo(g).n]),fuel)}</select>${sites.length?`<select id="cm_site" data-ch="cmf">${opt(sites.map(s=>[s.id,s.name]),(src||{}).id)}</select>`:''}</div>
 <p class="muted">Compri nel paese del sito di partenza e rivendi altrove: il margine netto tiene conto di spread di mercato e trasporto in autocisterna fino alla prima città.</p>
 <div class="scroll tall"><table class="tbl"><thead><tr><th>Paese</th><th class="r">Prezzo €/L</th><th class="r">Differenza</th><th class="r">Trasporto</th><th class="r">Margine netto</th></tr></thead><tbody>${arb.slice(0,14).map(r=>`<tr><td>${esc(r.k.n)}</td><td class="r">${pr(r.p)}</td><td class="r">${r.diff>=0?'+':''}${num(r.diff*100,1)} c</td><td class="r">${num(r.fr*100,1)} c</td><td class="r ${r.net>0?'pos':'neg'}">${r.net>=0?'+':''}${num(r.net*100,1)} c/L</td></tr>`).join('')}</tbody></table></div>`)};
CHG.cmcc=el=>{COMM.cc=el.value;renderMain()};CHG.cmf=()=>{COMM.fuel=$('#cm_fuel').value;COMM.site=($('#cm_site')||{}).value||null;renderMain()};

/* ---------- CONTRATTI ---------- */
PAN.cont=()=>{
 const offers=G.offers.filter(o=>!o.kind).map(o=>{const fi=finfo(o.fid),price=wFuel(cmpKey(o.fid),o.cc)+o.mk;const near=G.sites.map(s=>({s,d:dist(s,o)})).sort((a,b)=>a.d-b.d)[0];
  return`<tr><td><b>${esc(o.who)}</b><br><small class="muted">${esc(C[o.cc].n)}${near?' · '+num(near.d)+' km dal tuo sito più vicino':''}</small></td><td>${esc(fi.n)}</td><td class="r">${num(o.Lw)} L/sett.</td><td class="r">${pr(price)} €/L<br><small class="muted">mercato + ${num(o.mk*100,1)} c</small></td><td class="r">${o.weeks} sett.</td><td><button class="btn pri xs" data-a="accept" data-id="${o.id}">Firma</button></td></tr>`}).join('')||'<tr><td colspan="6" class="muted">Nessuna offerta al momento: ne arrivano di nuove ogni giorno vicino ai tuoi depositi.</td></tr>';
 const act=G.contracts.map(c=>`<tr><td>${esc(c.who)}</td><td>${esc(finfo(c.fid).n)}</td><td class="r">${num(c.Lw)} L/sett.</td><td class="r">${lit(c.sold)}</td><td class="r">${Math.max(0,Math.round((c.end-G.t)/10080))} sett.</td><td class="r ${c.fail?'neg':'pos'}">${c.fail?c.fail+' mancate':'regolare'}</td></tr>`).join('')||'<tr><td colspan="6" class="muted">Nessun contratto attivo.</td></tr>';
 return card('Offerte di fornitura',`<p class="muted">Consegni ogni giorno 1/7 del volume settimanale dal deposito più vicino con scorta. Se manca merce paghi una penale e perdi reputazione; dopo 5 mancanze consecutive il cliente rescinde.</p><div class="scroll"><table class="tbl"><thead><tr><th>Cliente</th><th>Prodotto</th><th class="r">Volume</th><th class="r">Prezzo</th><th class="r">Durata</th><th></th></tr></thead><tbody>${offers}</tbody></table></div>`)+
 card('Contratti attivi',`<div class="scroll"><table class="tbl"><thead><tr><th>Cliente</th><th>Prodotto</th><th class="r">Volume</th><th class="r">Consegnato</th><th class="r">Restano</th><th class="r">Stato</th></tr></thead><tbody>${act}</tbody></table></div>`)};
ACT.accept=el=>{msgRes(acceptOffer(el.dataset.id));renderMain()};

/* ---------- MOD ---------- */
const MODEX={name:'Pacchetto di esempio',brands:[{id:'nova',name:'Nova Energia',color:'#7c3aed',color2:'#ffffff',pull:1.04,markup:0.03,premiumPetrol:'Nova Max 100',premiumDiesel:'Nova Max Diesel',countries:['IT','CH']}],fuels:[{id:'e85',name:'Bioetanolo E85',fam:'gas',unit:'L',premium:-0.02,color:'#9be15d',tier:'std'}],components:[{id:'bio2',name:'Bionafta avanzata',fam:'gas',factor:1.2,props:{ron:100,rvp:40,d:750,s:0,bz:0,ox:0}}],events:[{name:'Evento personalizzato',text:'Descrizione che vedrai nelle notizie.',effects:[{k:'brent',v:0.1,days:5}]}]};
PAN.mod=()=>{
 const ms=loadMods();
 return card('Mod',`<p>Aggiungi <b>compagnie petrolifere, carburanti, paesi, componenti, greggi ed eventi</b> incollando un file JSON. Le novità valgono da subito per scelte e mercato; i marchi nuovi compaiono nelle nuove partite.</p>
 <div class="row wrap"><button class="btn sm" data-a="modex">Inserisci l'esempio</button><label class="btn sm">Carica un file<input type="file" id="modfile" accept=".json,application/json" hidden></label></div>
 <textarea id="modtxt" spellcheck="false" placeholder='{"name":"Il mio mod","brands":[{"id":"...","name":"..."}]}'></textarea><div class="row wrap"><button class="btn pri" data-a="modapply">Applica il mod</button><button class="btn" data-a="modexp">Copia tutti i mod</button></div>
 <p class="muted">Campi: <code>brands</code> (id, name, color, color2, pull, markup, premiumPetrol, premiumDiesel, countries), <code>fuels</code> (id, name, fam: gas|dsl|lpg|cng|hvo, unit, premium, color, tier, compareWith), <code>countries</code> (code, name, vat, excisePetrol, exciseDiesel, margin, traffic, dieselShare, lpgShare, volume, cost, cities: [[nome, lat, lng]]), <code>components</code>, <code>crudes</code> (con yields), <code>events</code>.</p>`)+
 card('Mod installati ('+ms.length+')',ms.map((m,i)=>`<div class="row between"><span>${esc(m.name||'Senza nome')}</span><button class="btn xs warn" data-a="modrm" data-i="${i}">Rimuovi</button></div>`).join('')||'<p class="muted">Nessun mod installato.</p>')};
function modInit(){const f=$('#modfile');if(f)f.onchange=()=>{const r=new FileReader();r.onload=()=>{$('#modtxt').value=r.result};if(f.files[0])r.readAsText(f.files[0])}}
ACT.modex=()=>{$('#modtxt').value=JSON.stringify(MODEX,null,2)};
ACT.modapply=()=>{let m;try{m=JSON.parse($('#modtxt').value)}catch(e){toast('JSON non valido: '+e.message,'warn');return}
 if(typeof m!=='object'||!m){toast('Il mod deve essere un oggetto JSON','warn');return}const log=applyMod(m);if(!log.length){toast('Nessun elemento riconosciuto nel mod','warn');return}
 const ms=loadMods();ms.push(m);saveMods(ms);toast('Mod applicato: '+log.length+' elementi ('+log.slice(0,3).join(', ')+(log.length>3?'…':'')+')','ok');if(!$('#modal').hidden){info(PAN.mod());modInit()}else renderMain()};
ACT.modrm=el=>{const ms=loadMods();ms.splice(+el.dataset.i,1);saveMods(ms);toast('Mod rimosso: ricarica la pagina per cancellare gli elementi già attivi','ok');renderMain()};
ACT.modexp=()=>{const t=JSON.stringify(loadMods(),null,2);try{navigator.clipboard.writeText(t).then(()=>toast('Copiato negli appunti','ok'),()=>{$('#modtxt').value=t})}catch(e){$('#modtxt').value=t}};
