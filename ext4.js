/* ===== ext4: auto elettriche animate, riepilogo giornaliero, eventi, obiettivi, salvataggi multipli ===== */

/* ---------- 1. AUTO ELETTRICHE ANIMATE ---------- */
const EVBX=104,evBayY=i=>180+i*62+17;
function evPos(c){
 const bx=EVBX,by=evBayY(c.bay);
 if(c.state==='enter'){const u=clamp((G.tf-c.t0)/2.5,0,1),d1=bx+70,d2=ROADY-by,s=u*(d1+d2);
  if(s<d1)return{x:-70+s,y:ROADY,a:0};return{x:bx,y:ROADY-(s-d1),a:-90}}
 if(c.state==='leave'){const u=clamp((G.tf-c.t0)/2.5,0,1),d2=ROADY-by,s=u*(d2+AW+80-bx);
  if(s<d2)return{x:bx,y:by+s,a:90};return{x:bx+(s-d2),y:ROADY,a:0}}
 return{x:bx,y:by,a:-90}}
function evTick(st){
 if(typeof evWaitTick==='function')evWaitTick(st);if(!st.evcars)st.evcars=[];const nb=st.evc?Math.min(4,st.evc.length):0,L=st.evcars;
 if(!nb){st.evcars=[];return}
 const n=pois(st.evRate||0);
 for(let i=0;i<n;i++){let mx=-1;for(const c of L)mx=Math.max(mx,c.bay);const b=mx+1;if(b>=nb){if(typeof evWaitAdd==='function')evWaitAdd(st);break}
  const kw=CHGR[st.evc[b].t].kw;L.push({ev:1,id:++CAR_ID,bay:b,state:'enter',t0:G.t,t1:0,kw,dur:clamp(1500/kw*rnd(.8,1.25),5,30),col:CARCOLS[rint(0,CARCOLS.length-1)],truck:0,i:-1,row:0})}
 for(let k=L.length-1;k>=0;k--){const c=L[k];
  if(c.state==='enter'){if(G.t-c.t0>=2.5){c.state='charge';c.t1=G.t;if(G.speed<=3)sfx('chg')}}
  else if(c.state==='charge'){if(G.t-c.t1>=c.dur&&!L.some(o=>o.bay>c.bay)){c.state='leave';c.t0=G.t;floatTxt(EVBX+10,evBayY(c.bay)-44,'⚡ ricaricata','#6fe0a0')}}
  else if(c.state==='leave'){if(G.t-c.t0>=2.5)L.splice(k,1)}}
}
function evDraw(ctx,st,night){
 if(typeof wxDraw==='function')wxDraw(ctx,st);
 if(typeof evExtra==='function')evExtra(ctx,st);
 if(typeof gfxExtra==='function')gfxExtra(ctx,st);
 if(!st.evcars||!st.evcars.length)return;
 for(const c of st.evcars){
  drawCar(ctx,st,c,night);const p=evPos(c);
  ctx.save();ctx.fillStyle='#0e6b4a';ctx.beginPath();ctx.arc(p.x,p.y,9,0,6.3);ctx.fill();ctx.fillStyle='#e8fff4';ctx.font='700 12px Arial';ctx.textAlign='center';ctx.fillText('⚡',p.x,p.y+4);ctx.restore();
  if(c.state==='charge'){
   const pg=clamp((G.tf-c.t1)/c.dur,0,1),ey=evBayY(c.bay)-17;
   ctx.strokeStyle='#1a1d21';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(62,ey+17);ctx.quadraticCurveTo(76,ey+30,p.x-17,p.y+4);ctx.stroke();
   ctx.strokeStyle='#4cf0a0';ctx.lineWidth=2;ctx.setLineDash([4,6]);ctx.lineDashOffset=-performance.now()/50;ctx.beginPath();ctx.moveTo(62,ey+17);ctx.quadraticCurveTo(76,ey+30,p.x-17,p.y+4);ctx.stroke();ctx.setLineDash([]);
   const bx=p.x-26,by=p.y-50;ctx.fillStyle='rgba(8,12,16,.82)';rr(ctx,bx-4,by-14,60,30,6);ctx.fill();
   ctx.fillStyle='#4cf0a0';ctx.font='600 10px "Chakra Petch",Arial';ctx.textAlign='left';ctx.fillText('⚡ '+Math.round(pg*100)+'% · '+c.kw+' kW',bx,by-2);
   ctx.fillStyle='#2b3540';rr(ctx,bx,by+4,52,6,3);ctx.fill();ctx.fillStyle='#4cf0a0';rr(ctx,bx,by+4,Math.max(2,52*pg),6,3);ctx.fill()}}
}

/* ---------- 2. EVENTI DI MERCATO AMPLIATI ---------- */
EVENTS.push(
 {n:'Frana su un\'arteria principale',t:'Un tratto chiuso al traffico: calano i passaggi nella zona.',e:[{k:'dem',cc:'?',v:-.14,tot:4}]},
 {n:'Nuova tassa sul carbonio',t:'Un governo introduce un\'imposta sul CO₂ dei carburanti: le accise salgono stabilmente.',e:[{k:'exc',cc:'?',v:.03,tot:9999,fixed:1}]},
 {n:'Bonus carburante per le famiglie',t:'Un aiuto statale spinge i consumi.',e:[{k:'dem',cc:'?',v:.06,tot:12}]},
 {n:'Crisi diplomatica sulle forniture',t:'Timori sulle rotte energetiche: Brent e gasolio in rialzo.',e:[{k:'brent',v:.1,tot:7},{k:'cd',v:.04,tot:14}]},
 {n:'Uragano nel Golfo del Messico',t:'Piattaforme ferme e raffinerie in difficoltà: i margini sulla benzina salgono.',e:[{k:'cg',v:.045,tot:10},{k:'brent',v:.05,tot:5}]},
 {n:'Nuovo giacimento offshore',t:'Una grande scoperta rassicura il mercato: il Brent scende.',e:[{k:'brent',v:-.09,tot:10}]},
 {n:'Cyberattacco a un oleodotto',t:'Distribuzione bloccata: premio locale su benzina e gasolio.',e:[{k:'bas',cc:'?',fam:'gas',v:.07,tot:6},{k:'bas',cc:'?',fam:'dsl',v:.07,tot:6}]},
 {n:'Tempesta di neve',t:'Pochi automobilisti in giro.',e:[{k:'dem',cc:'?',v:-.12,tot:3}],only:'winter'},
 {n:'Settimana dei ponti',t:'Tutti in viaggio: traffico in aumento.',e:[{k:'dem',cc:'*',v:.09,tot:5}]},
 {n:'Embargo sul greggio',t:'Sanzioni internazionali: il petrolio schizza.',e:[{k:'brent',v:.15,tot:6},{k:'cd',v:.03,tot:20}]},
 {n:'Calo dei dazi sulle importazioni',t:'Prodotto estero più economico: i premi locali scendono.',e:[{k:'bas',cc:'?',fam:'dsl',v:-.04,tot:15},{k:'bas',cc:'?',fam:'gas',v:-.04,tot:15}]},
 {n:'Incentivi all\'auto elettrica',t:'Nuove immatricolazioni di EV: cala un po\' la domanda di carburante tradizionale.',e:[{k:'dem',cc:'?',v:-.03,tot:30}]},
 {n:'Ondata di caldo record',t:'Meno spostamenti nelle ore centrali, più turismo nei weekend.',e:[{k:'dem',cc:'*',v:.04,tot:7}],only:'summer'},
 {n:'Guerra dei prezzi tra le compagnie',t:'Le grandi insegne tagliano i prezzi per conquistare quote.',e:[{k:'cmp',cc:'?',v:-.05,tot:12}]},
 {n:'Aumento del prezzo del gas',t:'Costi energetici alle stelle: raffinazione più cara.',e:[{k:'cg',v:.03,tot:14},{k:'cd',v:.035,tot:14}]},
 {n:'Sciopero generale',t:'Paese semi-fermo per un giorno.',e:[{k:'dem',cc:'?',v:-.18,tot:2}]}
);

/* ---------- 3. RIEPILOGO GIORNALIERO ---------- */
function sumData(n){
 const R=G.rep||[],cur=R.slice(-n),prev=R.slice(-2*n,-n),agg=a=>{const o={L:0,rev:0,mg:0,sh:0,kwh:0};for(const d of a){for(const f in d.L)o.L+=d.L[f];o.rev+=d.rev;o.mg+=d.rev-d.cogs;o.sh+=d.shopM||0;o.kwh+=d.kwh||0}return o};
 return{c:agg(cur),p:agg(prev),last:cur[cur.length-1],n:cur.length}}
const dlt4=(a,b)=>b>0?`<small class="${a>=b?'pos':'neg'}">${a>=b?'▲':'▼'} ${Math.abs(Math.round((a/b-1)*100))}%</small>`:'';
function sumHtml(n){
 const S=sumData(n),c=S.c,p=S.p,M=G.M;
 if(!S.n)return'<p class="muted">Ancora nessun giorno completato: il riepilogo compare dalla prima mezzanotte.</p>';
 const nh=G.nwh||[],nwd=nh.length>n?nh[nh.length-1]-nh[nh.length-1-n]:0,bh=M.hist,bd=bh.length>n?bh[bh.length-1]/bh[bh.length-1-n]-1:0;
 const k=(l,v,d)=>`<div class="kpi"><small>${l}</small><b>${v}</b>${d||''}</div>`;
 let h=`<div class="kpis">${k('Litri venduti',num(c.L),dlt4(c.L,p.L))}${k('Ricavi carburante',eurM(c.rev),dlt4(c.rev,p.rev))}${k('Margine carburante',eurM(c.mg),dlt4(c.mg,p.mg))}${k('Margine negozio e servizi',eurM(c.sh),dlt4(c.sh,p.sh))}${c.kwh>0?k('Energia erogata',num(c.kwh)+' kWh',dlt4(c.kwh,p.kwh)):''}</div>`;
 h+=`<p class="muted">Patrimonio ${nwd>=0?'+':'−'}${eurM(Math.abs(nwd))} · Brent ${bd>=0?'▲':'▼'} ${Math.abs(bd*100).toFixed(1).replace('.',',')}%</p>`;
 if(n===1&&S.last&&G.stations.length>1){const rows=Object.values(S.last.bySt).sort((a,b)=>b.mg-a.mg),top=rows.slice(0,5);
  h+=`<div class="scroll"><table class="tbl"><thead><tr><th>Stazione</th><th class="r">Litri</th><th class="r">Margine</th></tr></thead><tbody>${top.map(r=>`<tr><td>${esc(r.n)} <small class="muted">${r.cc}</small></td><td class="r">${num(r.L)}</td><td class="r">${eurM(r.mg)}</td></tr>`).join('')}</tbody></table></div>`+(rows.length>5?`<p class="muted">… e altre ${rows.length-5} stazioni.</p>`:'')}
 const low=[];for(const st of G.stations)for(const f of st.fuels){const t=st.tanks[f];if(t.vol<t.cap*.15)low.push(esc(st.name)+' · '+esc(finfo(f).n))}
 if(low.length)h+=`<p class="neg">⚠️ Scorte basse (${low.length}): ${low.slice(0,5).join(', ')}${low.length>5?'…':''}</p>`;
 if(G.bo&&G.bo.length)h+=`<p>🏷️ Hai <b>${G.bo.length}</b> offerte per marchio/stazioni da valutare.</p>`;
 if(typeof wxLine==='function')h+=wxLine();
 const nw=(G.news||[]).filter(x=>x.t>=G.t-1440*n).slice(0,4);if(nw.length)h+='<p><b>Notizie</b></p><ul class="news">'+nw.map(x=>`<li>📰 ${esc(x.n)}</li>`).join('')+'</ul>';
 const od=(G.objLog||[]).filter(x=>x.t>=G.t-1440*n);if(od.length)h+='<p><b>Obiettivi raggiunti</b></p><ul>'+od.map(x=>`<li>🎯 ${esc(x.n)} · +${eurM(x.rw)}</li>`).join('')+'</ul>';
 return h}
function sumModal(n){
 const m=$('#modal');if(!m.hidden)return;
 G.spPrev=G.speed||2;G.speed=0;ACC=0;m.hidden=false;
 m.innerHTML=`<div class="dlg wide"><h3>📅 ${n>1?'Riepilogo della settimana':'Riepilogo di '+fmtDate(G.t-1440)}</h3>${sumHtml(n)}<div class="row wrap end"><label class="muted">Mostra:</label><select data-ch="sumode">${opt([['day','ogni giorno'],['week','ogni settimana'],['off','mai']],G.sumMode||'day')}</select><button class="btn pri" data-a="dclose">Continua</button></div></div>`}
ACT.dclose=()=>{$('#modal').hidden=true;if(G&&G.speed===0)G.speed=G.spPrev||2;updateTop()};
CHG.sumode=el=>{G.sumMode=el.value};
PAN.day=()=>{
 const sts=G.stations,sum=f=>sts.reduce((a,s)=>a+f(s.day),0),L=sum(d=>Object.values(d.L).reduce((a,b)=>a+b,0));
 return card('Oggi, finora',`<div class="kpis"><div class="kpi"><small>Litri</small><b>${num(L)}</b></div><div class="kpi"><small>Ricavi carburante</small><b>${eurM(sum(d=>d.rev))}</b></div><div class="kpi"><small>Negozio e servizi</small><b>${eurM(sum(d=>d.shop))}</b></div><div class="kpi"><small>Clienti persi</small><b>${num(sum(d=>d.lost))}</b></div></div>`)+
  card('Ieri',sumHtml(1))+card('Ultimi 7 giorni',sumHtml(7))+
  card('Impostazioni',`<div class="row wrap"><label>Riepilogo automatico</label><select data-ch="sumode">${opt([['day','ogni giorno'],['week','ogni settimana'],['off','mai']],G.sumMode||'day')}</select></div>`)};

/* ---------- 4. OBIETTIVI E SFIDE ---------- */
const nMyCc=()=>new Set(G.stations.map(s=>s.cc)).size;
const lead=()=>{let n=0;for(const cc of new Set(G.stations.map(s=>s.cc))){try{const r=ccTable(cc).rows;if(r[0]&&r[0].me)n++}catch(e){}}return n};
const rankMe=()=>{const me=myNet();return 1+rvList().filter(r=>r.v>me).length};
const OBJ=[
 {id:'L1',n:'Vendi 100.000 litri',f:()=>[G.tot.L,1e5],rw:5e3},{id:'L2',n:'Vendi 1 milione di litri',f:()=>[G.tot.L,1e6],rw:25e3},
 {id:'L3',n:'Vendi 10 milioni di litri',f:()=>[G.tot.L,1e7],rw:12e4},{id:'L4',n:'Vendi 100 milioni di litri',m:'m',f:()=>[G.tot.L,1e8],rw:6e5},
 {id:'D30',n:'Gestisci l\'attività per 30 giorni',f:()=>[G.tot.days,30],rw:3e3},{id:'D365',n:'Un anno intero di gestione',f:()=>[G.tot.days,365],rw:3e4},
 {id:'SH1',n:'50.000 € di vendite nel negozio',f:()=>[G.tot.shop,5e4],rw:4e3},{id:'SH2',n:'1 milione di vendite nel negozio',f:()=>[G.tot.shop,1e6],rw:4e4},
 {id:'PF1',n:'100 rifornimenti perfetti',m:'s',f:()=>[G.tot.perfect,100],rw:2500},{id:'PF2',n:'1.000 rifornimenti perfetti',m:'s',f:()=>[G.tot.perfect,1000],rw:15e3},
 {id:'KW1',n:'Eroga 10.000 kWh',f:()=>[G.tot.kwh,1e4],rw:5e3},{id:'KW2',n:'Eroga 500.000 kWh',f:()=>[G.tot.kwh,5e5],rw:4e4},
 {id:'EV4',n:'Una stazione con 4 colonnine',f:()=>[Math.max(0,...G.stations.map(s=>(s.evc||[]).length)),4],rw:8e3},
 {id:'EV350',n:'Installa una colonnina ultraveloce',f:()=>[G.stations.some(s=>(s.evc||[]).some(c=>c.t==='dc350'))?1:0,1],rw:1e4},
 {id:'REP',n:'Reputazione media almeno 80',f:()=>[Math.round(G.stations.reduce((a,s)=>a+s.rep,0)/Math.max(1,G.stations.length)),80],rw:6e3},
 {id:'BD1',n:'Giorno da 6.000 € di incassi',m:'s',f:()=>[Math.round(G.tot.best),6e3],rw:6e3},
 {id:'BD2',n:'Giorno da 500.000 € di incassi',m:'m',f:()=>[Math.round(G.tot.best),5e5],rw:25e4},
 {id:'CH3',n:'Tre stazioni',m:'s',f:()=>[G.stations.length,3],rw:15e3},
 {id:'ST50',n:'Rete da 50 stazioni',m:'m',f:()=>[G.stations.length,50],rw:3e5},
 {id:'CC15',n:'Presenza in 15 paesi',m:'m',f:()=>[nMyCc(),15],rw:5e5},
 {id:'FR5',n:'5 affiliati in franchising',m:'m',f:()=>[Math.floor(G.contracts.filter(c=>c.fr).length/2),5],rw:12e4},
 {id:'LD1',n:'Primo in un paese',m:'m',f:()=>[lead(),1],rw:4e5},{id:'LD3',n:'Primo in tre paesi',m:'m',f:()=>[lead(),3],rw:15e5},
 {id:'RK10',n:'Entra nella top 10 europea',m:'m',f:()=>[Math.max(0,14-rankMe()),4],rw:8e5},{id:'RK1',n:'Diventa la prima rete d\'Europa',m:'m',f:()=>[rankMe()===1?1:0,1],rw:5e6},
 {id:'NODEBT',n:'Azzera i debiti con 100.000 € in cassa',f:()=>[G.debt<=0&&G.cash>=1e5?1:0,1],rw:5e3}
];
const objList=()=>OBJ.filter(o=>!o.m||(o.m==='m')===(G.mode==='magnate'));
function chalNew(){
 const R=(G.rep||[]).slice(-7),n=Math.max(1,R.length);let L=0,mg=0,sh=0,kwh=0;for(const d of R){for(const f in d.L)L+=d.L[f];mg+=d.rev-d.cogs;sh+=d.shopM||0;kwh+=d.kwh||0}
 const base=R.length>=3?7/n:0,hasEv=G.stations.some(s=>(s.evc||[]).length),opts=[];
 const rnd5=(v,s)=>Math.max(s,Math.round(v/s)*s);
 opts.push({key:'L',n:'Vendi litri in 7 giorni',target:rnd5(base?L*base*1.04:3000*G.stations.length,100),u:'L'});
 opts.push({key:'mg',n:'Margine carburante in 7 giorni',target:rnd5(base?mg*base*1.03:600*G.stations.length,50),u:'€'});
 opts.push({key:'sh',n:'Margine negozio e servizi in 7 giorni',target:rnd5(base?sh*base*1.06:250*G.stations.length,25),u:'€'});
 if(G.mode==='station')opts.push({key:'pf',n:'Rifornimenti perfetti in 7 giorni',target:25,u:''});
 if(hasEv)opts.push({key:'kwh',n:'Eroga energia in 7 giorni',target:rnd5(base?kwh*base*1.08:300,50),u:'kWh'});
 const o=opts[rint(0,opts.length-1)],rw=Math.max(1500,Math.round((base?mg*base:600)*.1/100)*100);
 G.ch=Object.assign(o,{start:G.t,end:G.t+7*1440,cur:0,rw})}
function checkObj(){
 if(!G||!G.stations||!G.stations.length)return;
 G.tot=G.tot||{};const T=G.tot;for(const k of['L','rev','shop','kwh','perfect','days','best','lastT'])T[k]=T[k]||0;
 const sumDay={L:0,mg:0,sh:0,kwh:0,pf:0,inc:0,shr:0};
 if(T.lastT!==G.t){T.lastT=G.t;T.days++;
  for(const st of G.stations){const d=st.last||{};const l=Object.values(d.L||{}).reduce((a,b)=>a+b,0);sumDay.L+=l;sumDay.mg+=(d.rev||0)-(d.cogs||0);sumDay.sh+=(d.shop||0)-(d.shopC||0);sumDay.shr+=d.shop||0;sumDay.kwh+=d.kwh||0;sumDay.pf+=d.perfect||0;sumDay.inc+=(d.rev||0)+(d.shop||0)}
  T.L+=sumDay.L;T.shop+=sumDay.shr;T.kwh+=sumDay.kwh;T.perfect+=sumDay.pf;T.best=Math.max(T.best,sumDay.inc)
  // sfida settimanale
  if(!G.ch)chalNew();
  const ch=G.ch;ch.cur+={L:sumDay.L,mg:sumDay.mg,sh:sumDay.sh,kwh:sumDay.kwh,pf:sumDay.pf}[ch.key];
  if(G.t>=ch.end){if(ch.cur>=ch.target){G.cash+=ch.rw;G.fin.other+=ch.rw;G.chDone=(G.chDone||0)+1;note('🎯 Sfida settimanale vinta: '+ch.n+' · +'+eurM(ch.rw),'ok')}else note('Sfida settimanale non riuscita: '+ch.n,'warn');chalNew()}
  G.pendSum=1}
 G.obj=G.obj||{};G.objLog=G.objLog||[];
 for(const o of objList()){if(G.obj[o.id])continue;const[c,t]=o.f();if(c>=t){G.obj[o.id]=G.t;G.cash+=o.rw;G.fin.other+=o.rw;G.objLog.unshift({t:G.t,n:o.n,rw:o.rw});if(G.objLog.length>60)G.objLog.pop();note('🎯 Obiettivo: '+o.n+' · +'+eurM(o.rw),'ok')}}
 if(G.pendSum){G.pendSum=0;const mode=G.sumMode||'day';if((G.rep||[]).length&&(mode==='day'||(mode==='week'&&T.days%7===0)))sumModal(mode==='week'?7:1)}
}
const pbar=(c,t)=>`<div class="pbar"><i style="width:${Math.round(clamp(c/t,0,1)*100)}%"></i></div>`;
PAN.obj=()=>{
 G.tot=G.tot||{L:0,rev:0,shop:0,kwh:0,perfect:0,days:0,best:0};G.obj=G.obj||{};
 const ch=G.ch,L=objList(),done=L.filter(o=>G.obj[o.id]).length;
 const chH=ch?card('Sfida della settimana',`<p><b>${esc(ch.n)}</b></p>${pbar(ch.cur,ch.target)}<p class="muted">${num(ch.cur)} / ${num(ch.target)} ${ch.u} · scade tra ${Math.max(0,Math.ceil((ch.end-G.t)/1440))} giorni · premio <b>${eurM(ch.rw)}</b> · sfide vinte: ${G.chDone||0}</p>`):card('Sfida della settimana','<p class="muted">La prima sfida parte a mezzanotte.</p>');
 const rows=L.map(o=>{const[c,t]=o.f(),d=!!G.obj[o.id];return`<div class="obj ${d?'done':''}"><div class="row wrap"><b>${d?'✔':'○'} ${esc(o.n)}</b><span class="muted">premio ${eurM(o.rw)}</span></div>${pbar(d?t:c,t)}${d?'':`<small class="muted">${num(Math.min(c,t))} / ${num(t)}</small>`}</div>`}).join('');
 return chH+card('Obiettivi ('+done+' / '+L.length+')',rows)}

/* ---------- 5. SALVATAGGI MULTIPLI ---------- */
const SLOTS=8,SLK=n=>'benzinaio_sim_slot_'+n,SLMETA='benzinaio_sim_slotmeta',SLLAST='benzinaio_sim_lastslot';
const slMeta=()=>{try{return JSON.parse(localStorage.getItem(SLMETA)||'{}')}catch(e){return{}}};
const slGet=n=>{try{return localStorage.getItem(SLK(n))}catch(e){return null}};
const slReplacer=(k,v)=>(k==='cars'||k==='disp'||k==='rq'||k==='evcars')?undefined:v;
function metaOf(g){const nh=g.nwh||[];return{name:g.mode==='magnate'?(g.co&&g.co.name)||'Compagnia':((g.stations[0]&&g.stations[0].name)||'Stazione'),mode:g.mode,t:g.t,cash:Math.round(g.cash),nw:nh.length?nh[nh.length-1]:0,n:g.stations.length,at:Date.now()}}
function slMigrate(){try{const m=slMeta();if(m.mig)return;const s=localStorage.getItem(SAVEKEY);if(s&&!slGet(1)){localStorage.setItem(SLK(1),s);try{m[1]=metaOf(JSON.parse(s))}catch(e){}}m.mig=1;localStorage.setItem(SLMETA,JSON.stringify(m))}catch(e){}}
function slFree(){const m=slMeta();for(let n=1;n<=SLOTS;n++)if(!slGet(n))return n;let o=1,t=Infinity;for(let n=1;n<=SLOTS;n++){const a=(m[n]&&m[n].at)||0;if(a<t){t=a;o=n}}return o}
function saveGame(){
 if(!G)return false;try{if(!G.slot)G.slot=slFree();const s=JSON.stringify(G,slReplacer);localStorage.setItem(SLK(G.slot),s);
  const m=slMeta();m[G.slot]=metaOf(G);m.mig=1;localStorage.setItem(SLMETA,JSON.stringify(m));localStorage.setItem(SLLAST,String(G.slot));return true}catch(e){if(!saveGame.w){saveGame.w=1;try{toast('Spazio del browser pieno: elimina uno slot da 💾 Salvataggi','warn')}catch(x){}}return false}}
function hasSave(){slMigrate();for(let n=1;n<=SLOTS;n++)if(slGet(n))return true;return false}
function slInstall(g,n){for(const st of g.stations){st.cars=[];st.disp=[];st.rq=[];st.evcars=[]}G=g;G.slot=n;for(const st of G.stations)ensureSt(st);G.bo=G.bo||[];
 for(const k in G.M.eff)if(G.M.eff[k].left==null)G.M.eff[k].left=1;try{localStorage.setItem(SLLAST,String(n))}catch(e){}}
function loadSlot(n){try{const s=slGet(n);if(!s)return false;slInstall(JSON.parse(s),n);return true}catch(e){return false}}
function loadGame(){slMigrate();let n=+(localStorage.getItem(SLLAST)||0);if(!n||!slGet(n)){n=0;for(let i=1;i<=SLOTS;i++)if(slGet(i)){n=i;break}}return n?loadSlot(n):false}
ACT.save=()=>{const ok=saveGame();toast(ok?'Partita salvata nello slot '+G.slot:'Salvataggio non disponibile in questo browser',ok?'ok':'warn')};
function slotsModal(){
 slMigrate();const m=$('#modal'),M=slMeta();m.hidden=false;
 const rows=[];for(let n=1;n<=SLOTS;n++){const s=slGet(n),i=M[n],cur=G&&G.slot===n;
  rows.push(`<tr class="${cur?'me':''}"><td>${n}</td>${s?`<td><b>${esc(i?i.name:'Partita')}</b>${cur?' <small class="pos">in corso</small>':''}<br><small class="muted">${i?(i.mode==='magnate'?'Magnate':'Benzinaio')+' · '+i.n+' stazioni · '+fmtDate(i.t)+' · '+eurM(i.nw||0)+' · salvato '+new Date(i.at).toLocaleString('it-IT',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):''}</small></td>`:'<td class="muted">— vuoto —</td>'}<td class="r">${s?`<button class="btn xs pri" data-a="sload" data-n="${n}">Carica</button> `:''}${G?`<button class="btn xs" data-a="ssave" data-n="${n}">Salva qui</button> `:''}${s?`<button class="btn xs" data-a="sexp" data-n="${n}">Esporta</button> <button class="btn xs warn" data-a="sdel" data-n="${n}">Elimina</button>`:''}</td></tr>`)}
 m.innerHTML=`<div class="dlg wide"><h3>💾 Salvataggi</h3><p class="muted">Il gioco salva in automatico nello slot in corso. Puoi tenere fino a ${SLOTS} partite diverse, esportarle in un file e importarle su un altro dispositivo.</p><div class="scroll"><table class="tbl"><tbody>${rows.join('')}</tbody></table></div><div class="row wrap end"><label class="btn sm" for="simp">📥 Importa file</label><input type="file" id="simp" accept=".json,application/json" data-ch="simp" hidden><button class="btn pri" data-a="sclose">Chiudi</button></div>${typeof bkCard==='function'?bkCard():''}</div>`}
ACT.slots=()=>slotsModal();
ACT.sclose=()=>{$('#modal').hidden=true;if(G&&G.speed===0&&G.spPrev)G.speed=G.spPrev;if(typeof showHomeBtn==='function')showHomeBtn();const b=$('#continueBtn');if(b)b.hidden=!hasSave()};
ACT.sload=el=>{const n=+el.dataset.n;if(G)saveGame();if(loadSlot(n)){applyAllMods();$('#modal').hidden=true;enterGame();toast('Partita caricata dallo slot '+n,'ok')}else toast('Salvataggio non leggibile','warn')};
ACT.ssave=el=>{const n=+el.dataset.n,go=()=>{G.slot=n;const ok=saveGame();toast(ok?'Salvato nello slot '+n:'Spazio del browser insufficiente','ok');slotsModal()};
 if(slGet(n)&&G.slot!==n)ask('Lo slot '+n+' contiene un\'altra partita. Sovrascriverla?',go,{yes:'Sovrascrivi'});else go()};
ACT.sdel=el=>{const n=+el.dataset.n;ask('Eliminare definitivamente lo slot '+n+'?',()=>{try{localStorage.removeItem(SLK(n));const m=slMeta();delete m[n];localStorage.setItem(SLMETA,JSON.stringify(m))}catch(e){}if(G&&G.slot===n)G.slot=0;slotsModal()},{yes:'Elimina'})};
ACT.sexp=el=>{try{const n=+el.dataset.n;if(G&&G.slot===n)saveGame();const b=new Blob([slGet(n)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='benzinaio-slot'+n+'.json';a.click()}catch(e){toast('Esportazione non riuscita','warn')}};
CHG.simp=el=>{const f=el.files&&el.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const g=JSON.parse(r.result);if(!g||!g.stations||!g.M||!g.mode)throw 0;const n=slFree();localStorage.setItem(SLK(n),JSON.stringify(g));const m=slMeta();m[n]=metaOf(g);localStorage.setItem(SLMETA,JSON.stringify(m));toast('Importato nello slot '+n,'ok')}catch(e){toast('File di salvataggio non valido','warn')}slotsModal()};r.readAsText(f)};
