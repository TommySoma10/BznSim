/* ===== v3.1: camion elettrici + hub di ricarica pesante, missioni di stagione, campionato, premi affiliati ===== */
/* ---- caricatori per camion e allaccio alla rete ---- */
CHGR.t350={n:'Truck 350 kW',kw:350,cost:165000,op:48,truck:1};CHGR.mcs={n:'MCS 1 MW (camion)',kw:1000,cost:480000,op:130,truck:1};
const gridOf=st=>{if(!st.grid){const kw=(st.evc||[]).reduce((a,c)=>a+CHGR[c.t].kw,0);st.grid=Math.max(800,Math.ceil(kw/200)*200)}return st.grid};
const evKw=st=>(st.evc||[]).reduce((a,c)=>a+CHGR[c.t].kw,0);
const etShare=(cc,t)=>{const y=Math.max(0,(t||0)/525600),p=clamp(fleet(cc,t).ev/.04,.4,3);return clamp(.012*p*(1+1.3*y),0,.4)};
function truckBase(st,h){const dw=dowOf(G.t);if(st.road==='urban')return 0;return(st.base0||0)*TPROF[h]*[1,1,1,1,.95,.6,.35][dw]*mixShare(st.cc,"d")*.007*(st.road==='hwy'?1.8:st.road==='main'?1:.4)*(1+.35*(st.shower||0))}
function truckRate(st,base0,h,dw){
 if(!hasHgv(st)||!st.tanks.d||st.road==='urban')return 0;const avg=avgComp(st,'d'),P=st.prices.d;if(!avg||!P)return 0;
 return base0*TPROF[h]*[1,1,1,1,.95,.6,.35][dw]*mixShare(st.cc,"d")*.007*(st.road==='hwy'?1.8:st.road==='main'?1:.4)*(1+.35*st.shower)*Math.exp(-14*(P/avg-1))*(1-etShare(st.cc,G.t))*(typeof criTrk==='function'?criTrk(st):1)}
function evHour(st,h){
 if(!st.evc||!st.evc.length||!st.base0)return;
 const cars=st.evc.filter(x=>!CHGR[x.t].truck),c=C[st.cc],f=fleet(st.cc,G.t),dw=dowOf(G.t),d=st.day,n0=d.evN||0;
 if(cars.length){
  const px=st.evPx||.55,k=Math.exp(-4*(px/.55-1)),nc=st.base0*EPROF[h]*EDOW[dw]*f.ev*.65*(.6+.4*Math.min(2,cars.length/2))*k*(.8+.4*st.rep/100);
  const cap=cars.reduce((a,x)=>a+CHGR[x.t].kw*.62,0),want=nc*28,kwh=Math.min(want,cap),sess=kwh/28;
  if(want>cap*1.1)d.evLost=(d.evLost||0)+(want-cap)/28;
  const rv=kwh*px/(1+c.vat),cg=(G.xe||1)*kwh*(.32+.02*(cars.some(x=>x.t==='dc350')?1:0))*(.9+.2*c.pi);
  G.cash+=rv;G.fin.rev+=rv;G.fin.cogs+=cg;d.shop+=rv;d.shopC+=cg;d.kwh=(d.kwh||0)+kwh;d.evN=(d.evN||0)+sess;
  const n=Math.min(40,Math.round(sess));for(let i=0;i<n;i++)shopSale(st,d,1.6);st.evRate=((d.evN||0)-n0)/60}
 else st.evRate=0;
 evTruckHour(st,h)}
function evTruckHour(st,h){const tr=st.evc.filter(x=>CHGR[x.t].truck);if(!tr.length||!(hasHgv(st)||true))return;const c=C[st.cc],d=st.day,share=etShare(st.cc,G.t);
 const px=st.evPxT||.52,k=Math.exp(-4*(px/.52-1)),trucks=truckBase(st,h)*60*share*k*(.8+.4*st.rep/100)*(hasHgv(st)?1.25:1)*(typeof criTrk==='function'?criTrk(st):1);
 const cap=tr.reduce((a,x)=>a+CHGR[x.t].kw*.7,0),want=trucks*320,kwh=Math.min(want,cap),sess=kwh/320;
 if(want>cap*1.1)d.etLost=(d.etLost||0)+(want-cap)/320;
 const rv=kwh*px/(1+c.vat),cg=(G.xe||1)*kwh*.3*(.9+.2*c.pi);G.cash+=rv;G.fin.rev+=rv;G.fin.cogs+=cg;d.shop+=rv;d.shopC+=cg;d.kwh=(d.kwh||0)+kwh;d.etK=(d.etK||0)+kwh;d.etN=(d.etN||0)+sess;
 G.tot=G.tot||{};G.tot.kwhT=(G.tot.kwhT||0)+kwh;
 const n=Math.min(10,Math.round(sess));for(let i=0;i<n;i++)shopSale(st,d,2.2)}
function evCard(st){
 const p=C[st.cc].pi,f=fleet(st.cc,G.t),d=st.day,grid=gridOf(st),kw=evKw(st),sh=etShare(st.cc,G.t);
 const rows=st.evc.map((c,i)=>`<tr><td>#${i+1}</td><td>${CHGR[c.t].n}${CHGR[c.t].truck?' 🚛':''}</td><td class="r">${CHGR[c.t].op} €/giorno</td><td><button class="btn xs warn" data-a="evdel" data-i="${i}">Rimuovi</button></td></tr>`).join('')||'<tr><td colspan="4" class="muted">Nessuna colonnina.</td></tr>';
 return card('Colonnine di ricarica ('+st.evc.length+' / 12)',`<p class="muted">Le auto elettriche sono oggi circa il <b>${Math.round(f.ev*100)}%</b> del traffico in ${esc(C[st.cc].n)} e crescono ogni anno. Più kW hai, più auto riesci a servire; chi ricarica si ferma e compra di più nel negozio.</p>
 <div class="scroll"><table class="tbl"><tbody>${rows}</tbody></table></div>
 ${st.evc.length<12?`<div class="row wrap"><select id="evt">${opt(Object.keys(CHGR).map(k=>[k,CHGR[k].n+' · '+eurM(CHGR[k].cost*p)]),'dc50')}</select><button class="btn pri sm" data-a="evadd">Aggiungi colonnina</button></div>`:''}
 <div class="row wrap"><label>Prezzo auto €/kWh (IVA incl.)</label><input type="number" step="0.01" min="0.2" style="width:5.5rem" data-nokeep data-ch="evpx" value="${(st.evPx||.55).toFixed(2)}"><span class="muted">Oggi: ${num((d.kwh||0)-(d.etK||0))} kWh · ${num(d.evN||0)} ricariche · ${num(d.evLost||0)} perse per mancanza di potenza</span></div>
 <h4>Hub per camion elettrici</h4><p class="muted">Quota di camion elettrici oggi: <b>${(sh*100).toFixed(1).replace('.',',')}%</b> del traffico pesante (cresce ogni anno). Servono caricatori <b>Truck 350 kW</b> o <b>MCS 1 MW</b> e una strada extraurbana; avere erogatori HGV e docce porta più camion. Ogni sosta ricarica circa 320 kWh.</p>
 <div class="row wrap"><label>Prezzo camion €/kWh</label><input type="number" step="0.01" min="0.2" style="width:5.5rem" data-nokeep data-ch="evpxt" value="${(st.evPxT||.52).toFixed(2)}"><span class="muted">Oggi: ${num(d.etK||0)} kWh · ${num(d.etN||0)} soste · ${num(d.etLost||0)} perse per mancanza di potenza</span></div>
 <div class="row wrap"><span>Allaccio alla rete: <b>${num(kw)}</b> / ${num(grid)} kW</span><button class="btn sm" data-a="gridup">Potenzia di 1 MW · ${eurM(120000*p)}</button></div>`)}
CHG.evpxt=el=>{const v=+el.value;if(v>0)activeSt().evPxT=Math.round(v*100)/100};
ACT.gridup=()=>{const st=activeSt();if(spend(120000*C[st.cc].pi,st)){st.grid=gridOf(st)+1000;toast('Allaccio potenziato: '+num(st.grid)+' kW','ok')}renderMain()};
function addCharger(st,t){const ch=CHGR[t];if(st.evc.length>=12){toast('Massimo 12 colonnine','warn');return false}
 if(evKw(st)+ch.kw>gridOf(st)){toast('Allaccio insufficiente ('+num(gridOf(st))+' kW): potenzialo prima','warn');return false}
 if(ch.truck&&st.road==='urban'){toast('I caricatori per camion servono su strade extraurbane o autostrade','warn');return false}
 if(!spend(ch.cost*C[st.cc].pi,st))return false;st.evc.push({t});st.ev=st.evc.length;return true}
ACT.evadd=()=>{const st=activeSt(),t=$('#evt').value;if(addCharger(st,t))toast('Colonnina aggiunta','ok');renderMain()};

/* ---- magnate: elettrificazione della rete (scheda Marchio) ---- */
function netEv(){const rows=G.stations.map(st=>{const kw=evKw(st);return`<tr><td><b>${esc(st.name)}</b><br><small class="muted">${esc(C[st.cc].n)} · ${esc(ROAD[st.road].n)} · ${num(kw)} / ${num(gridOf(st))} kW · ${(st.evc||[]).length} colonnine</small></td><td><select id="nec-${st.id}">${opt(Object.keys(CHGR).map(k=>[k,CHGR[k].n+' · '+eurM(CHGR[k].cost*C[st.cc].pi)]),'dc150')}</select></td><td><button class="btn xs" data-a="netchg" data-id="${st.id}">Installa</button> <button class="btn xs" data-a="netgrid" data-id="${st.id}">+1 MW</button></td></tr>`}).join('');
 return card('Ricarica elettrica e hub camion',`<p class="muted">Installa colonnine (anche per camion elettrici) nelle tue stazioni di proprietà. Servono un allaccio alla rete adeguato e, per i camion, una strada extraurbana.</p><div class="scroll"><table class="tbl"><tbody>${rows}</tbody></table></div>`)}
ACT.netchg=el=>{const st=G.stations.find(s=>s.id===el.dataset.id);if(!st)return;ensureSt(st);if(addCharger(st,$('#nec-'+st.id).value))toast('Colonnina installata a '+st.name,'ok');renderMain()};
ACT.netgrid=el=>{const st=G.stations.find(s=>s.id===el.dataset.id);if(st&&spend(120000*C[st.cc].pi,st)){st.grid=gridOf(st)+1000;toast('Allaccio potenziato','ok')}renderMain()};
{const b=PAN.brand;PAN.brand=()=>b()+(G.mode==='magnate'?netEv():'')}

/* ---- premi per la rete di affiliati e camion elettrici ---- */
const nAffil=()=>Math.floor(G.contracts.filter(c=>c.fr).length/2),affQ=()=>{const v=Object.values(G.aff||{});return v.length?v.reduce((a,r)=>a+r.q,0)/v.length:0};
OBJ.push({id:'AF1',n:'Il primo affiliato al tuo marchio',m:'m',f:()=>[nAffil(),1],rw:6e4},{id:'AF10',n:'10 affiliati in rete',m:'m',f:()=>[nAffil(),10],rw:3e5},
 {id:'AFQ',n:'Rete di qualità: 3+ affiliati con qualità media ≥ 70',m:'m',f:()=>[nAffil()>=3&&affQ()>=70?1:0,1],rw:25e4},
 {id:'AFV',n:'Sei rapporti mensili di fila senza violazioni',m:'m',f:()=>{const r=(G.affRep||[]).slice(0,6);return[r.length>=6&&r.every(x=>!x.viol)?1:0,1]},rw:2e5},
 {id:'HUB1',n:'Installa un caricatore per camion elettrici',f:()=>[G.stations.some(s=>(s.evc||[]).some(x=>CHGR[x.t].truck))?1:0,1],rw:25e3},
 {id:'ET1',n:'Ricarica 100.000 kWh ai camion',f:()=>[(G.tot||{}).kwhT||0,1e5],rw:8e4});

/* ---- missioni di stagione e campionato ---- */
const SEAS=['Inverno','Primavera','Estate','Autunno'];
function seasonOf(t){const d=dateOf(t),m=d.getUTCMonth(),y=d.getUTCFullYear()-(m<2?1:0),i=m===11||m<2?0:m<5?1:m<8?2:3,sm=[11,2,5,8][i],sy=i===0?(m<2?y:y):y;
 const st=Date.UTC(i===0&&m<2?y:y,sm,1),en=Date.UTC(i===0?(m<2?y+1:y+1):y,[2,5,8,11][i],1);return{id:y*4+i,i,y,name:SEAS[i]+' '+(i===0?y+'/'+String(y+1).slice(2):y),s:Math.max(0,(st-T0)/60000),e:(en-T0)/60000}}
const tG=()=>G.tot||{};
const MET={L:{f:()=>tG().L||0,rel:1,u:'L'},shop:{f:()=>tG().shop||0,rel:1,u:'€'},kwh:{f:()=>tG().kwh||0,rel:1,u:'kWh'},kwhT:{f:()=>tG().kwhT||0,rel:1,u:'kWh'},perf:{f:()=>tG().perfect||0,rel:1,u:''},
 aff:{f:nAffil,rel:1,u:''},mem:{f:()=>G.stations.reduce((a,s)=>a+(s.lm||0),0),rel:0,u:''},rep:{f:()=>G.mode==='magnate'?G.co.rep:G.stations.reduce((a,s)=>a+s.rep,0)/Math.max(1,G.stations.length),rel:0,u:''}};
function seaBase(){const R=(G.rep||[]).slice(-30),n=R.length,ns=Math.max(1,G.stations.length);let L=0,mg=0,sh=0,kwh=0;for(const d of R){for(const f in d.L)L+=d.L[f];mg+=d.rev-d.cogs;sh+=d.shopM||0;kwh+=d.kwh||0}
 return n>=5?{L:L/n,mg:mg/n,sh:sh/n,kwh:kwh/n,real:1}:{L:1400*ns,mg:260*ns,sh:90*ns,kwh:60*ns}}
function seaNew(){const S=seasonOf(G.t),b=seaBase(),days=Math.max(10,Math.round((S.e-Math.max(G.t,S.s))/1440)),mag=G.mode==='magnate',ev=G.stations.some(s=>(s.evc||[]).length),tr=G.stations.some(s=>(s.evc||[]).some(x=>CHGR[x.t].truck));
 const rw=Math.max(3000,Math.round(b.mg*days*.045/100)*100),M=[];
 const rel=(k,txt,fac,base)=>M.push({k,n:txt,t:Math.max(10,Math.round(base*days*fac/10)*10),rw});
 if(S.i===0){rel('L','Vendi carburante durante l\'inverno',1.05,b.L);rel('shop','Vendite del negozio: cioccolate calde e panettoni',1.08,b.sh);M.push({k:'rep',n:'Porta la reputazione a ',t:Math.round(clamp(MET.rep.f()+6,55,85)),rw})}
 else if(S.i===1){rel('L','Vendi carburante tra ponti e gite',1.08,b.L);if(mag)M.push({k:'aff',n:'Porta gli affiliati a ',t:nAffil()+2,rw});else M.push({k:'perf',n:'Rifornimenti perfetti in primavera',t:Math.round(10*days*Math.max(1,G.stations.length)),rw});if(ev)rel('kwh','Eroga energia elettrica',1.15,Math.max(20,b.kwh));else rel('shop','Vendite del negozio',1.1,b.sh)}
 else if(S.i===2){rel('L','Esodo estivo: vendi carburante',1.12,b.L);rel('shop','Vendite del negozio: gelati e bibite',1.12,b.sh);if((G.lpm||'off')!=='off')M.push({k:'mem',n:'Iscritti alla fedeltà: ',t:Math.max(50,Math.round(MET.mem.f()*1.2/10)*10),rw});else M.push({k:'rep',n:'Porta la reputazione a ',t:Math.round(clamp(MET.rep.f()+6,55,85)),rw})}
 else{rel('L','Vendi carburante in autunno',1.05,b.L);if(tr)rel('kwhT','Ricarica camion elettrici',1.0,Math.max(300,b.kwh*4));else if(ev)rel('kwh','Eroga energia elettrica',1.15,Math.max(20,b.kwh));else rel('shop','Vendite del negozio',1.08,b.sh);M.push({k:'rep',n:'Porta la reputazione a ',t:Math.round(clamp(MET.rep.f()+5,55,85)),rw})}
 for(const m of M){m.s0=MET[m.k].rel?MET[m.k].f():0;m.done=0}
 G.sea={id:S.id,name:S.name,s:S.s,e:S.e,miss:M,rw}}
function seaVal(m){const v=MET[m.k].f();return MET[m.k].rel?v-m.s0:v}
const seaPts=()=>{const s=G.sea;return s?s.miss.filter(m=>m.done).length:0};
function seaRivals(){if(!G.sea)return[];const sid=G.sea.id,done=seaPts();
 if(G.mode==='magnate'){const L=rvList().map(r=>({n:r.n,v:Math.round(r.v*(.88+.24*hs(r.n+sid)))}));L.push({n:G.co.name,v:Math.round(myNet()*(.92+.05*done)),me:1});return L.sort((a,b)=>b.v-a.v)}
 const st=activeSt();if(!st)return[];const k=st.fuels.includes('b95')?'b95':st.fuels[0],avg=avgComp(st,k),P=st.prices[k];if(!avg||!P)return[{n:st.name,v:100,me:1}];const K=14,b=brandObj(st);
 const me=b.pull*(.75+.5*st.rep/100)*(1+.04*st.shop+.03*st.wash)*Math.exp(-K*(P/avg-1)),L=st.comps.map(o=>({n:o.n,w:(BR[o.b]||WHITE).pull*Math.exp(-K*((o.px[k]||avg)/avg-1))*(.9+.2*hs(o.n+sid))}));const tot=me+L.reduce((a,x)=>a+x.w,0);
 return L.map(x=>({n:x.n,v:Math.round(1000*x.w/tot)/10})).concat([{n:st.name,v:Math.round(1000*me/tot)/10,me:1}]).sort((a,b)=>b.v-a.v)}
function seaTick(){if(!G||!G.stations||!G.stations.length)return;G.seaHist=G.seaHist||[];
 if(!G.sea)seaNew();const s=G.sea;
 for(const m of s.miss)if(!m.done&&seaVal(m)>=m.t){m.done=1;G.cash+=m.rw;G.fin.other+=m.rw;note('🏅 Missione di stagione completata: '+m.n+(MET[m.k].u?'':'')+' · +'+eurM(m.rw),'ok')}
 if(G.t>=s.e){const done=seaPts(),R=seaRivals(),pos=R.findIndex(x=>x.me)+1;let prize=0;
  if(done===s.miss.length&&done>0){const b=Math.round(s.rw*1.5);G.cash+=b;G.fin.other+=b;G.trophy=(G.trophy||0)+1;if(G.mode==='magnate')G.co.rep=clamp(G.co.rep+1,0,100);prize+=b;note('🏆 Stagione perfetta: tutte le missioni · bonus '+eurM(b),'ok')}
  if(pos>0&&pos<=3){const u=G.mode==='magnate'?Math.max(5e4,myNet()*8000):Math.max(2000,s.rw);const p=u*[3,2,1][pos-1];G.cash+=p;G.fin.other+=p;prize+=p;if(pos===1)G.trophy=(G.trophy||0)+1;note('🥇 Campionato '+s.name+': '+pos+'º posto · premio '+eurM(p),'ok')}
  G.seaHist.unshift({n:s.name,done:done+'/'+s.miss.length,pos,tot:R.length,prize:Math.round(prize)});G.seaHist.length=Math.min(8,G.seaHist.length);seaNew()}}
function seaCard(){if(!G.sea)seaNew();const s=G.sea,d=Math.max(0,Math.ceil((s.e-G.t)/1440));
 const rows=s.miss.map(m=>{const v=seaVal(m),pct=Math.round(clamp(v/m.t,0,1)*100),txt=(m.k==='rep'||m.k==='aff'||m.k==='mem')?m.n+num(m.t):m.n+' · '+num(m.t)+' '+MET[m.k].u;
  return`<div class="obj ${m.done?'done':''}"><div class="row wrap"><b>${m.done?'✔':'○'} ${esc(txt)}</b><span class="muted">premio ${eurM(m.rw)}</span></div>${pbar(Math.min(v,m.t),m.t)}<small class="muted">${num(Math.min(v,m.t))} / ${num(m.t)} ${MET[m.k].u}</small></div>`}).join('');
 const R=seaRivals(),pos=R.findIndex(x=>x.me)+1,top=R.slice(0,6),mx=top[0]?top[0].v||1:1,u=G.mode==='magnate'?'stazioni (stima)':'% del mercato locale';
 const lg=`<div class="rank2">${top.map((r,i)=>`<div class="rk2 ${r.me?'me':''}"><span>${i+1}</span><b>${esc(r.n)}</b><i style="width:${Math.max(2,r.v/mx*100)}%"></i><em>${num(r.v,G.mode==='magnate'?0:1)}</em></div>`).join('')}</div>`;
 const hist=(G.seaHist||[]).map(h=>`<li>${esc(h.n)} · missioni ${h.done} · ${h.pos?h.pos+'º su '+h.tot:'—'}${h.prize?' · premi '+eurM(h.prize):''}</li>`).join('');
 return card('Stagione: '+esc(s.name),`<p class="muted">Tre missioni per stagione (mancano ${d} giorni). Completarle tutte dà un bonus e un trofeo 🏆; chi chiude nei primi tre posti del campionato incassa un premio. Trofei: <b>${G.trophy||0}</b>.</p>${rows}`)+
  card('Campionato di stagione',`<p class="muted">${G.mode==='magnate'?'Reti di stazioni a confronto in Europa':'Quota di mercato tra le stazioni della tua zona'} · sei al <b>${pos||'—'}º posto</b> (${u}).</p>${lg}${hist?'<h4>Stagioni passate</h4><ul>'+hist+'</ul>':''}`)}
{const b=PAN.obj;PAN.obj=()=>seaCard()+b()}

/* ---- v3.1.1: distributori reali più robusti (più server, GET+POST, errori visibili, zoom assistito) ---- */
const OVP=['https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter','https://overpass.kumi.systems/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter'];
async function ovpFetch(q){const errs=[];
 for(const ep of OVP){for(const mode of['POST','GET']){
  try{const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),22000),qq='[out:json][timeout:25];nwr["amenity"="fuel"]('+q+');out center 700;';
   const r=mode==='POST'?await fetch(ep,{method:'POST',body:'data='+encodeURIComponent(qq),headers:{'Content-Type':'application/x-www-form-urlencoded'},signal:ctl.signal}):await fetch(ep+'?data='+encodeURIComponent(qq),{signal:ctl.signal});
   clearTimeout(to);if(r.ok){const j=await r.json();if(j&&j.elements)return{j,ep}}errs.push(ep.split('/')[2]+' '+mode+' → HTTP '+r.status)}
  catch(e){errs.push(ep.split('/')[2]+' '+mode+' → '+(e&&e.name==='AbortError'?'timeout':(e&&e.message)||'errore'))}}}
 return{j:null,errs}}
async function osmLoad(){
 if(!MAPS.g||!MAPS.osm||typeof L==='undefined')return;const z=MAPS.g.getZoom();MAPS.osm.clearLayers();
 if(!EU.on){euStatus('Distributori reali nascosti');return}
 if(z<9){euOverview();euStatus('Zoom '+z+': per vedere i singoli distributori avvicinati (serve zoom 9 o più). Usa i pulsanti + oppure tocca "Ingrandisci qui".');euZoomBtn(1);return}
 euZoomBtn(0);
 const v=MAPS.g.getBounds(),bx=EU.box;
 if(bx&&v.getSouth()>=bx[0]&&v.getWest()>=bx[1]&&v.getNorth()<=bx[2]&&v.getEast()<=bx[3]){euStations();return}
 if(EU.busy)return;EU.busy=1;const pad=.25,S=v.getSouth()-(v.getNorth()-v.getSouth())*pad,N=v.getNorth()+(v.getNorth()-v.getSouth())*pad,Wb=v.getWest()-(v.getEast()-v.getWest())*pad,E=v.getEast()+(v.getEast()-v.getWest())*pad,q=[S,Wb,N,E].map(x=>x.toFixed(4)).join(',');
 euStatus('Carico i distributori reali da OpenStreetMap…');
 const R=await ovpFetch(q);EU.busy=0;
 if(!R.j){EU.msg='❌ Distributori reali non caricati. Dettagli: '+R.errs.slice(0,4).join(' | ')+'. Probabile blocco di rete (anteprima dell\'app?) — apri il file in Safari o Chrome.';euStatus(EU.msg);euRetry(1);if(EU.list&&EU.list.length){MAPS.osm.clearLayers();euStations();euStatus(EU.msg)}return}
 euRetry(0);EU.msg='';EU.box=[S,Wb,N,E];
 EU.list=(R.j.elements||[]).map(e=>{const t=e.tags||{},la=e.lat!=null?e.lat:e.center&&e.center.lat,ln=e.lon!=null?e.lon:e.center&&e.center.lon;if(la==null)return null;const bo=osmBrand(t),nm=t.name||t.brand||t.operator||'Distributore';
  return{id:e.id,name:nm,brand:bo?bo.n:(t.brand||t.operator||''),bo,bc:bo?bo.c:'#8896a6',lat:la,lng:ln,cc:ccAt(la,ln),hwy:HWY_RE.test(nm+' '+(t.operator||'')+' '+(t.brand||'')+' '+(t['addr:street']||'')),addr:[t['addr:street'],t['addr:housenumber'],t['addr:city']].filter(Boolean).join(' ')}}).filter(Boolean);
 if(typeof MM!=='undefined'&&MM.list)EU.list=EU.list.filter(x=>x.cc!=='IT').concat(MM.list);
 OSM.list=EU.list;MAPS.osm.clearLayers();euStations();if(!EU.list.length)euStatus('Nessun distributore trovato in quest\'area (OpenStreetMap non ne ha qui).')}
function euZoomBtn(on){let b=$('#euzoom');const p=$('#eust');if(!p)return;if(on&&!b){p.insertAdjacentHTML('afterend','<button class="btn xs pri" id="euzoom" data-a="euzoom">🔍 Ingrandisci qui</button>')}else if(!on&&b)b.remove()}
function euRetry(on){let b=$('#euretry');const p=$('#eust');if(!p)return;if(on&&!b){p.insertAdjacentHTML('afterend','<button class="btn xs pri" id="euretry" data-a="euretry">↻ Riprova</button>')}else if(!on&&b)b.remove()}
ACT.euzoom=()=>{if(MAPS.g)MAPS.g.setZoom(Math.max(10,MAPS.g.getZoom()+2))};
ACT.euretry=()=>{EU.box=null;osmLoad()};

/* ---- v3.2: premium 95 additivata, standard senza additivi (EN 228 / EN 590) ---- */
function premAdd(fam,add){add=add||{};return fam==='gas'?((add.det||0)>=200&&((add.dep||0)>=100||(add.fm||0)>=60)):((add.det||0)>=200&&(add.lub||0)>=100)}
const SPEC={b98:{k:'b98s',v:'a95',adj:.026,mult:.9,n:'Benzina 95 additivata'},dp:{k:'dps',v:'a51',adj:.022,mult:.92,n:'Diesel 51 cetano additivato'}};
const adLvl=(st,f)=>{const fi=finfo(f);if(fi.cx)return 0;const k=fi.tier==='prem'?'addPre':'addStd';return st[k]!==undefined?st[k]:(st.addLvl||0)};
const spec95On=(st,f)=>!!(SPEC[f]&&st[SPEC[f].k]===SPEC[f].v);
const spec95Legit=(st,f)=>adLvl(st,f)>=2;
const spec95Mult=(st,f)=>f==='b100'?(adLvl(st,f)>=2?1:.85):spec95On(st,f)?(spec95Legit(st,f)?SPEC[f].mult:.72):1;
const adLvlC=(st,f)=>{const l=adLvl(st,f);return (l?ADDL[l].c:0)-(spec95On(st,f)?SPEC[f].adj:0)};
function specDaily(){for(const st of G.stations){if(!st.fuels)continue;for(const f in SPEC)if(st.fuels.includes(f)&&spec95On(st,f)&&!spec95Legit(st,f)){st.rep=clamp(st.rep-.15,0,100);if(!st.specWarn||G.t-st.specWarn>14*1440){st.specWarn=G.t;note('⚠️ '+st.name+': il "premium" a 95 ottani non ha un pacchetto di additivi sufficiente (serve almeno il livello Plus). I clienti se ne accorgono: reputazione in calo.','warn')}}}}
function addCard(st){const lv=(f)=>adLvl(st,f),stdF=st.fuels.some(f=>['b95','d','da'].includes(f)),preF=st.fuels.some(f=>['b98','b100','dp'].includes(f));
 const sel=(ch,cur)=>`<select data-ch="${ch}">${opt(ADDL.map((x,i)=>[String(i),x.n+(x.c?' · +'+x.c.toFixed(3).replace('.',',')+' €/L · richiamo +'+Math.round(x.f*100)+'%':'')]),String(cur))}</select>`;
 const spc=['b98','dp'].filter(f=>st.fuels.includes(f)).map(f=>{const S=SPEC[f],on=spec95On(st,f),leg=spec95Legit(st,f);return`<div class="row wrap"><label>${esc(fuelName(st,f).replace(' 95 additivata',''))}</label><select data-ch="specp" data-f="${f}">${opt([['std',f==='b98'?'98 ottani (premium classico)':'cetano 55 (premium classico)'],[S.v,f==='b98'?'95 ottani additivata':'cetano 51 additivato']],on?S.v:'std')}</select>${on?(leg?'<span class="muted">ok: pacchetto additivi sufficiente</span>':'<span class="bad">⚠ serve additivazione Plus o Top, altrimenti è un premium finto</span>'):''}</div>`}).join('');
 return card('Additivazione dei carburanti',`<p class="muted">Per le norme europee (EN 228 benzina, EN 590 gasolio) un carburante <b>standard</b> è conforme anche <b>senza additivi</b>: gli additivi non sono obbligatori e costano al litro. Servono per differenziarti e fidelizzare.</p>
 ${stdF?`<div class="row wrap"><label>Standard (95, diesel)</label>${sel('addstd',lv('b95'))}</div>`:''}
 ${preF?`<div class="row wrap"><label>Premium (98, diesel premium)</label>${sel('addpre',lv('b98'))}</div><p class="muted">Un premium può essere a <b>95 ottani, ma additivato</b> (detergenti, antiattrito…): costa meno da produrre perché non paghi i costi di ottanizzazione, ma i clienti lo percepiscono un po' meno pregiato di un vero 98. La <b>Benzina 100</b> è una nicchia (circa il 2% della benzina) che paga di più, ma con additivazione inferiore a Plus i clienti la trovano deludente.</p>${spc}`:''}
 <p class="muted">Gli additivi da banco (pulizia iniettori, antigelo, booster ottani…) li gestisci nella sezione negozio qui sotto.</p>`)}
CHG.addstd=el=>{const st=activeSt(),o=st.addLvl||0;if(st.addPre===undefined)st.addPre=o;st.addStd=+el.value;st.addLvl=0;stRates(st);renderMain()};
CHG.addpre=el=>{const st=activeSt(),o=st.addLvl||0;if(st.addStd===undefined)st.addStd=o;st.addPre=+el.value;st.addLvl=0;stRates(st);renderMain()};
CHG.addl=CHG.addstd;
CHG.specp=el=>{const st=activeSt(),f=el.dataset.f,S=SPEC[f];st[S.k]=el.value===S.v?S.v:'std';if(el.value===S.v&&!spec95Legit(st,f))toast('Per un premium credibile serve l\'additivazione Plus o Top','warn');stRates(st);renderMain()};
CHG.sxbase=el=>{SXF.base=el.value;renderMain()};

/* ricarico delle offerte: copre il trasporto dal deposito più vicino + 2,5–4,5 c/L */
function offMk(lat,lng){const ds=(G.sites||[]).map(s=>dist(s,{lat,lng})).sort((a,b)=>a-b),d=ds.length?ds[0]:250;return Math.round(Math.min(.09,.0105*d/100+.003+.03+Math.random()*.02+((G.contracts||[]).filter(c=>c.fr).length<20?.012:0))*1000)/1000}
