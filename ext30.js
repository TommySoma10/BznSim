/* ---------- ext30: raccolta punti a tempo e decisioni che scadono ---------- */
/* ==== RACCOLTA PUNTI: bollini, catalogo di premi tuo, durata, soglie, scorte, pubblicità: tutto modificabile ==== */
const RPCAT={casa:{ic:'🍳',n:'Casa e cucina',ap:m=>m>=8||m<=1?1.1:.95,pz:[['Set di bicchieri',5,12,0],['Padella',9,20,0],['Asciugamani',12,20,4.9]]},
 mare:{ic:'🏖️',n:'Estate e mare',ap:m=>m>=4&&m<=7?1.25:.7,pz:[['Telo mare',7,15,0],['Borsa frigo',10,25,0]]},
 bimbi:{ic:'🧸',n:'Peluche e giochi',ap:m=>m>=10?1.3:1,pz:[['Peluche',5.5,15,0],['Peluche gigante',14,25,4.9]]},
 tech:{ic:'🎧',n:'Tecnologia',ap:()=>1.05,pz:[['Auricolari',16,40,0],['Caricatore da auto',7,20,0]]},
 buoni:{ic:'⛽',n:'Buoni carburante',ap:()=>.85,cash:1,pz:[['Buono da 5 €',5,25,0],['Buono da 10 €',10,45,0]]},
 mio:{ic:'🎁',n:'Catalogo mio',ap:()=>1,pz:[['Il mio premio',8,20,0]]}};
const RPIC=['🎁','🍳','🏖️','🧸','🎧','⛽','⚽','🏍️','☕','🎄'];
const RPADV=[{n:'Solo locandine',k:.75,c:150},{n:'Radio e social locali',k:1,c:600},{n:'Campagna massiccia',k:1.2,c:1800}];
const RPDBL={no:'mai',wk:'nel fine settimana',feri:'dal lunedì al venerdì',notte:'la notte (22–6)'};
const rpPz=k=>RPCAT[k].pz.map(p=>({n:p[0],c:p[1],b:p[2],con:p[3],q:0}));
const rpNew=k=>({cat:k,name:RPCAT[k].n,ic:RPCAT[k].ic,days:60,epb:25,adv:1,dbl:'no',prem:1,shop:0,rit:15,no:[],pz:rpPz(k)});
let RPF=rpNew('casa');
const rpOn=()=>!!(G&&G.rp&&G.rp.st==='on');
const rpDblOn=f=>{const w=dowOf(G.t)>=5,h=hourOf(G.t);return f.dbl==='wk'?w:f.dbl==='feri'?!w:f.dbl==='notte'?(h>=22||h<6):false};
const RPDSH={no:0,wk:.27,feri:.73,notte:.09};
const rpIn=(f,st)=>!(f.no||[]).includes(st.id);
const rpBoost=st=>{if(!rpOn()||!st.rpp)return 1;const f=G.rp.f;return 1+.5*st.rpp*(G.rp.end-dayOf(G.t)<=14?1.3:1)*(f.dbl==='no'?1:rpDblOn(f)?1+.6*(1-RPDSH[f.dbl]):1-.6*RPDSH[f.dbl])};
const RPPR=['b98','b100','dp'];
const rpFuel=(st,k)=>rpOn()&&st.rpp&&RPPR.includes(k)?1+.45*st.rpp*(G.rp.f.prem-1):1;
const rpAffN=()=>G.mode==='magnate'?G.contracts.filter(c=>c.fr).length:0;
const rpMul=f=>1+RPDSH[f.dbl]+.06*(f.prem-1);   /* bollini in più per giorni doppi e premium */
function rpModel(f){const K=RPCAT[f.cat],mul=rpMul(f),eb=f.epb/mul,reach=4.3*f.days;let W=0,ret=0,done=0;
 const L=f.pz.map(p=>{const sp=Math.max(1,p.b*eb),r=Math.max(0,p.c*(K.cash?1:1.6)-p.con)/sp,d=1/(1+Math.pow(sp/reach,3)),w=r*d+1e-6;W+=w;ret+=r*w;done+=d*w;return{w,d,b:p.b,unit:Math.max(0,p.c-p.con/1.22)}});
 ret/=W;done/=W;for(const x of L)x.w/=W;
 const tired=G.rpEnd!=null&&dayOf(G.t)-G.rpEnd<120?.7:1,vario=1+.05*Math.min(3,f.pz.length-1);
 return{L,ret,done,tired,mul,p:clamp(.55*K.ap(dateOf(G.t).getUTCMonth())*RPADV[f.adv].k*vario*(1-Math.exp(-ret/.02))*(.35+.65*done)*tired,0,.7)}}
const rpSts=f=>G.stations.filter(s=>rpIn(f,s));
const rpSetup=f=>(RPADV[f.adv].c+400)*piAny()*rpSts(f).length+rpAffN()*120;
const rpGross=(st,f)=>(((st.last||{}).rev||0)+(f.shop?((st.last||{}).shop||0):0))*(1+C[st.cc].vat);
const rpAffDay=()=>G.mode==='magnate'?G.contracts.filter(c=>c.fr).reduce((a,c)=>a+c.Lw/7*1.7,0):0;
function rpGain(st,at){const v=Object.values(st.shares||{}),sh=v.length?v.reduce((a,b)=>a+b,0)/v.length:.25,bf=at/(sh*at+1-sh),d=st.last||{};return((d.rev||0)-(d.cogs||0)+(d.shop||0)-(d.shopC||0))*(1-1/bf)}
function rpEst(f){const M=rpModel(f),S=rpSts(f),avp=M.p*.8,B=(S.reduce((a,s)=>a+rpGross(s,f),0)+rpAffDay())*f.days*avp/f.epb*M.mul,pcs=M.L.map(x=>Math.round(B*M.done*.8*x.w/x.b));
 return{M,pcs,gain:S.reduce((a,s)=>a+rpGain(s,1+.5*avp),0)*f.days,cost:rpSetup(f)+pcs.reduce((a,n,i)=>a+n*M.L[i].unit,0),setup:rpSetup(f)}}
function rpDaily(){const R=G.rp;if(!R)return;const f=R.f,dy=dayOf(G.t),K=RPCAT[f.cat];
 for(let i=R.po.length-1;i>=0;i--)if(R.po[i].eta<=dy){R.stock[R.po[i].j]+=R.po[i].q;note('📦 Arrivati '+num(R.po[i].q)+' × '+f.pz[R.po[i].j].n+' per la raccolta punti','ok');R.po.splice(i,1)}
 if(R.st==='on'){const M=rpModel(f);M.p=M.p/M.tired*R.tired;let g=0,ps=0;const S=rpSts(f);
  for(const st of S){st.rpp=(st.rpp||0)+(M.p*(R.short?.6:1)-(st.rpp||0))*.06;ps+=st.rpp;g+=rpGross(st,f)*st.rpp;R.inc+=rpGain(st,1+.5*st.rpp*(R.end-dy<=14?1.3:1))}
  const pm=ps/Math.max(1,S.length);g+=rpAffDay()*pm;R.p=pm;const B=g/f.epb*M.mul;R.bol+=B;M.L.forEach((x,j)=>R.pend[j]+=B*M.done*.8*x.w/x.b)}
 const left=R.end-dy,h=R.st==='on'?(left<=14?.12:.04):.16;let sh=0;
 f.pz.forEach((p,j)=>{const want=R.pend[j]*h,give=K.cash?want:Math.min(want,R.stock[j]);if(want-give>.5)sh=1;if(give<=0)return;R.pend[j]-=give;R.given+=give;if(!K.cash)R.stock[j]-=give;
  const c=(K.cash?give*p.c:0)-give*p.con/1.22;R.cost+=c;G.cash-=c;G.fin.opex+=c});
 if(sh){for(const st of rpSts(f))st.rep=clamp(st.rep-.25,0,100);if(!R.short)note('😠 Premi finiti: i clienti con la tessera piena protestano. Riordina o perdi reputazione','bad')}R.short=sh;
 if(R.st==='on'&&left===14)note('🏁 Raccolta punti: ultime due settimane, parte la corsa ai bollini. Controlla la scorta premi','warn');
 if(R.st==='on'&&left<=0){R.st='close';R.close=dy+f.rit;for(const st of G.stations)st.rpp=0;note('🎁 Raccolta punti finita: '+f.rit+' giorni per ritirare i premi','ok')}
 if(R.st==='close'&&dy>=R.close)rpFinish()}
function rpFinish(){const R=G.rp,f=R.f,K=RPCAT[f.cat];let rest=0,back=0;if(!K.cash)f.pz.forEach((p,j)=>{const n=Math.floor(R.stock[j]);rest+=n;back+=n*p.c*.3});G.cash+=back;G.fin.opex-=back;R.cost-=back;
 G.rph=G.rph||[];G.rph.unshift({n:f.name,ic:f.ic,days:f.days,inc:R.inc,cost:R.cost,given:R.given,rest});if(G.rph.length>8)G.rph.pop();G.rpEnd=dayOf(G.t);G.rp=null;
 const net=G.rph[0].inc-G.rph[0].cost;note('🎁 Bilancio raccolta punti: margine in più stimato '+eurM(G.rph[0].inc)+', costi '+eurM(G.rph[0].cost)+' → '+(net>=0?'guadagno ':'perdita ')+eurM(Math.abs(net))+(rest>0?' · '+num(rest)+' premi avanzati svenduti':''),net>=0?'ok':'warn')}
function rpPay(c){if(G.cash<c){toast('Cassa insufficiente: servono '+eurM(c),'warn');return false}G.cash-=c;G.fin.opex+=c;return true}
CHG.rpc=el=>{const no=RPF.no;RPF=Object.assign(rpNew(el.value),{no});renderMain()};
CHG.rpf=el=>{const k=el.dataset.f,v=el.value,n=+v||0;
 if(k==='name')RPF.name=v.trim().slice(0,28)||'Raccolta punti';else if(k==='ic'||k==='dbl')RPF[k]=v;else if(k==='days')RPF.days=clamp(Math.round(n),14,180);else if(k==='epb')RPF.epb=clamp(n,1,100);
 else if(k==='adv')RPF.adv=n;else if(k==='prem')RPF.prem=clamp(n,1,3);else if(k==='rit')RPF.rit=clamp(Math.round(n),5,60);else if(k==='shop')RPF.shop=el.checked?1:0;renderMain()};
CHG.rpz=el=>{const p=RPF.pz[+el.dataset.i],k=el.dataset.f,n=+el.value||0;if(!p)return;if(k==='n')p.n=el.value.trim().slice(0,28)||'Premio';else if(k==='c')p.c=clamp(n,.5,500);else if(k==='b')p.b=clamp(Math.round(n),1,500);else if(k==='con')p.con=clamp(n,0,200);else p.q=clamp(Math.round(n),0,1e6);renderMain()};
CHG.rpsit=el=>{const id=el.dataset.i;RPF.no=RPF.no.filter(x=>x!==id);if(!el.checked)RPF.no.push(id);renderMain()};
ACT.rpzadd=()=>{if(RPF.pz.length<6)RPF.pz.push({n:'Nuovo premio',c:RPCAT[RPF.cat].cash?5:8,b:20,con:0,q:0});renderMain()};
ACT.rpzdel=el=>{if(RPF.pz.length>1)RPF.pz.splice(+el.dataset.i,1);renderMain()};
ACT.rpq=()=>{rpEst(RPF).pcs.forEach((n,i)=>RPF.pz[i].q=Math.ceil(n*1.1/10)*10);renderMain()};
const rpBuy=f=>RPCAT[f.cat].cash?0:f.pz.reduce((a,p)=>a+p.q*p.c,0);
ACT.rpgo=()=>{if(G.rp)return;const f=JSON.parse(JSON.stringify(RPF)),K=RPCAT[f.cat],M=rpModel(f);if(!rpSts(f).length){toast('Scegli almeno una stazione','warn');return}if(!K.cash&&f.pz.every(p=>p.q<1)){toast('Ordina i premi: tocca «Usa la stima»','warn');return}
 const c=rpSetup(f)+rpBuy(f);if(!rpPay(c))return;const dy=dayOf(G.t);G.rp={st:'on',f,start:dy,end:dy+f.days,stock:f.pz.map(p=>K.cash?0:p.q),pend:f.pz.map(()=>0),given:0,bol:0,cost:c,inc:0,po:[],p:0,tired:M.tired};
 for(const s of G.stations)s.rpp=0;toast('Raccolta punti partita!','ok');note('🎁 Parte la raccolta punti «'+esc(f.name)+'»: '+f.days+' giorni','ok');renderMain()};
ACT.rpre=el=>{const R=G.rp;if(!R)return;const q=+el.dataset.q,j=+el.dataset.i,c=q*R.f.pz[j].c*1.25;if(!rpPay(c))return;R.cost+=c;R.po.push({j,q,eta:dayOf(G.t)+5});toast('Riordino urgente: arrivo in 5 giorni','ok');renderMain()};
ACT.rpstop=()=>{const R=G.rp;if(!R||R.st!=='on')return;ask('Chiudere ora la raccolta? I clienti con la tessera a metà ci restano male (reputazione −3), ma smetti di spendere.',()=>{for(const s of rpSts(R.f))s.rep=clamp(s.rep-3,0,100);R.end=dayOf(G.t);R.st='close';R.close=R.end+R.f.rit;for(const s of G.stations){s.rpp=0;stRates(s)}renderMain()},{yes:'Chiudi la raccolta'})};
function rpHist(){const h=G.rph||[];return h.length?`<h4>Raccolte passate</h4><ul class="news">${h.map(x=>`<li>${x.ic} ${esc(x.n)}, ${x.days} giorni: margine in più ${eurM(x.inc)}, costi ${eurM(x.cost)} → <b class="${x.inc>=x.cost?'pos':'neg'}">${eurM(x.inc-x.cost)}</b></li>`).join('')}</ul>`:''}
function rpCard(){const R=G.rp;
 if(R){const f=R.f,K=RPCAT[f.cat],dy=dayOf(G.t),left=(R.st==='on'?R.end:R.close)-dy;let low=0;
  const rows=f.pz.map((p,j)=>{const inA=R.po.filter(x=>x.j===j).reduce((a,x)=>a+x.q,0),q=Math.max(10,Math.ceil(R.pend[j]/10)*10);if(!K.cash&&R.stock[j]+inA<R.pend[j])low=1;
   return`<tr><td>${esc(p.n)}<br><small class="muted">${p.b} bollini${p.con?' + '+eur(p.con,2):''}</small></td><td class="r">${num(R.pend[j])}</td>${K.cash?'':`<td class="r">${num(R.stock[j])}${inA?'<br><small>+'+num(inA)+' in arrivo</small>':''}</td><td><button class="btn xs" data-a="rpre" data-i="${j}" data-q="${q}">+${num(q)} · ${eurM(q*p.c*1.25)}</button></td>`}</tr>`}).join('');
  return card(f.ic+' '+esc(f.name),`<div class="bar big"><i style="width:${R.st==='on'?clamp(100*(dy-R.start)/f.days,0,100):100}%"></i></div><p>${R.st==='on'?'Ancora <b>'+left+' giorni</b>'+(left<=14?' · 🏁 corsa finale':''):'Finita: ancora '+left+' giorni per ritirare i premi'}</p>
  <div class="kpis">${kpi('Clienti che raccolgono',Math.round((R.p||0)*100)+'%')}${kpi('Premi ritirati',num(R.given))}${kpi('Margine in più (stima)',eurM(R.inc))}${kpi('Costi finora',eurM(R.cost))}</div>
  <div class="scroll"><table class="tbl"><thead><tr><th>Premio</th><th class="r">Tessere piene</th>${K.cash?'':'<th class="r">Scorta</th><th>Riordina (+25%)</th>'}</tr></thead><tbody>${rows}</tbody></table></div>
  ${low?'<p class="neg"><b>La scorta non copre le tessere già piene.</b></p>':''}${R.st==='on'?'<button class="btn sm warn" data-a="rpstop">Chiudi in anticipo</button>':''}`)}
 const f=RPF,K=RPCAT[f.cat],E=rpEst(f),net=E.gain-E.cost,sel=(k,a,v)=>`<select data-ch="rpf" data-f="${k}">${opt(a,v)}</select>`,N=(v,k,o)=>numIn(v,'rpf',Object.assign({f:k,w:5},o||{}));
 return card('🎁 Raccolta punti',`<p class="muted">Bollini a ogni rifornimento e premi a tessera piena, per qualche settimana. Non serve la carta fedeltà. Soglia troppo alta e nessuno finisce la tessera; troppo bassa e regali margine.</p>
 <div class="row wrap"><label>Parti da <select data-ch="rpc">${opt(Object.keys(RPCAT).map(k=>[k,RPCAT[k].ic+' '+RPCAT[k].n]),f.cat)}</select></label><label>Nome <input maxlength="28" value="${esc(f.name)}" data-ch="rpf" data-f="name"></label><label>Simbolo ${sel('ic',RPIC.map(x=>[x,x]),f.ic)}</label></div>
 <div class="row wrap"><label>Durata in giorni ${N(f.days,'days')}</label><label>Un bollino ogni € ${N(f.epb,'epb')}</label><label>Bollini doppi ${sel('dbl',Object.entries(RPDBL),f.dbl)}</label><label>Sui premium ${sel('prem',[[1,'bollini normali'],[2,'bollini ×2'],[3,'bollini ×3']],f.prem)}</label><label>Giorni per il ritiro ${N(f.rit,'rit')}</label><label>Pubblicità ${sel('adv',RPADV.map((a,i)=>[i,a.n]),f.adv)}</label><label><input type="checkbox" ${f.shop?'checked':''} data-ch="rpf" data-f="shop"> Bollini anche nel negozio</label></div>
 <div class="scroll"><table class="tbl"><thead><tr><th>Premio</th><th class="r">Ti costa €</th><th class="r">Bollini</th><th class="r">Cliente paga €</th>${K.cash?'':'<th class="r">Ordina</th>'}<th class="r">Stima</th><th></th></tr></thead><tbody>${f.pz.map((p,i)=>`<tr><td><input maxlength="28" style="width:9rem" value="${esc(p.n)}" data-ch="rpz" data-i="${i}" data-f="n"></td><td class="r">${numIn(p.c,'rpz',{i,f:'c',s:.1,w:4.5})}</td><td class="r">${numIn(p.b,'rpz',{i,f:'b',mn:1,w:4})}</td><td class="r">${numIn(p.con,'rpz',{i,f:'con',s:.1,w:4.5})}</td>${K.cash?'':`<td class="r">${numIn(p.q,'rpz',{i,f:'q',s:10,w:5})}</td>`}<td class="r">${num(E.pcs[i])}</td><td>${f.pz.length>1?`<button class="btn xs warn" data-a="rpzdel" data-i="${i}">✕</button>`:''}</td></tr>`).join('')}</tbody></table></div>
 <div class="row wrap">${f.pz.length<6?'<button class="btn sm" data-a="rpzadd">+ Aggiungi premio</button>':''}${K.cash?'':'<button class="btn sm" data-a="rpq">Usa la stima</button>'}</div>
 ${G.stations.length>1?`<details><summary>Stazioni che partecipano (${rpSts(f).length} su ${G.stations.length})</summary><div class="row wrap">${G.stations.map(s=>`<label><input type="checkbox" ${rpIn(f,s)?'checked':''} data-ch="rpsit" data-i="${s.id}"> ${esc(s.name)}</label>`).join('')}</div></details>`:''}
 <div class="kpis">${kpi('Clienti attesi',Math.round(E.M.p*100)+'%')}${kpi('Finiscono la tessera',Math.round(E.M.done*100)+'%')}${kpi('Margine in più',eurM(E.gain))}${kpi('Costo previsto',eurM(E.cost))}${kpi('Risultato stimato',`<span class="${net>=0?'pos':'neg'}">${eurM(net)}</span>`)}</div>
 ${E.M.tired<1?'<p class="neg">I clienti hanno appena finito una raccolta: interesse ridotto fino a 120 giorni dall\'ultima.</p>':''}<p class="muted">Stima sulle vendite di ieri${G.stations.every(s=>!((s.last||{}).rev))?' (non ci sono ancora: aspetta domani)':''}. I concorrenti possono rispondere; i premi avanzati si svendono al 30%.</p>
 <button class="btn pri" data-a="rpgo">Lancia la raccolta · ${eurM(E.setup+rpBuy(f))}</button>${rpHist()}`)}
{const b=PAN.loy;PAN.loy=()=>rpCard()+b()}
frFactor=(o=>function(c){return o(c)*(rpOn()?1+.2*(G.rp.p||0):1)})(frFactor);

/* ==== DECISIONI: situazioni con scadenza e conseguenze vere ==== */
const locDem=st=>{let f=1;for(const x of st.loc||[])f*=x.f;return f*lzVol(st)};
const locAdd=(st,f,d,n)=>{(st.loc=st.loc||[]).push({f,d,n});stRates(st)};
const dcSt=x=>G.stations.find(s=>s.id===x.s)||activeSt(),dcPi=x=>C[dcSt(x).cc].pi;
const dcRep=v=>{if(G.mode==='magnate')G.co.rep=clamp(G.co.rep+v*(v<0?.35:.5),0,100);for(const s of G.stations)s.rep=clamp(s.rep+v*(v<0&&G.mode==='magnate'?.5:1),0,100)};
const freeBuy=st=>st.brand==='white'||st.brand==='own';
/* ogni voce: ok = condizione, mk = dati, t = testo, o = scelte [etichetta, azione → messaggio]; l'ultima scelta è quella che scatta alla scadenza */
const DCS={
 lotto:{ic:'🛢️',n:'Partita in saldo',m:'station',ok:st=>freeBuy(st)&&st.tanks.d&&st.tanks.d.cap-st.tanks.d.vol-pendingVol(st,'d')>6000,mk:st=>({L:Math.floor((st.tanks.d.cap-st.tanks.d.vol-pendingVol(st,'d'))/1000)*1000,p:wFuel('d',st.cc)-.03}),
  t:x=>`Un trader deve liberarsi di ${num(x.L)} L di gasolio a 3 centesimi sotto il mercato. Se il Brent scende nei prossimi giorni, però, li avrai pagati cari.`,
  o:x=>[['Compra · '+eur(x.L*(x.p+excise('dsl',dcSt(x).cc))),()=>{const st=dcSt(x),L=Math.min(x.L,st.tanks.d.cap-st.tanks.d.vol-pendingVol(st,'d')),c=L*(x.p+excise('dsl',st.cc));if(L<1000)return 0;if(G.cash<c)return 0;G.cash-=c;st.orders.push({f:'d',L,p:x.p,eta:G.t+600,n:'partita in saldo',cost:c});return'Ordinati '+num(L)+' L'}],['Lascia perdere',()=>'Hai lasciato la partita ad altri']]},
 festa:{ic:'🎪',n:'Festa in paese',ok:()=>1,mk:()=>({}),t:x=>`Vicino a ${esc(dcSt(x).name)} c'è una festa per tre giorni. Con uno striscione e più personale puoi prenderti il traffico.`,
  o:x=>[['Sponsorizza · '+eur(450*dcPi(x)),()=>rpPay(450*dcPi(x))?(locAdd(dcSt(x),1.3,3,'festa'),'Più clienti per tre giorni'):0],['Ignora',()=>(locAdd(dcSt(x),1.06,3,'festa'),'Qualche cliente di passaggio in più')]]},
 lavori:{ic:'🚧',n:'Cantiere davanti all\'ingresso',ok:()=>1,mk:()=>({}),t:x=>`Il comune apre un cantiere davanti a ${esc(dcSt(x).name)} per 10 giorni.`,
  o:x=>[['Segnaletica e accesso provvisorio · '+eur(700*dcPi(x)),()=>rpPay(700*dcPi(x))?(locAdd(dcSt(x),.92,10,'cantiere'),'Perdi solo pochi clienti'):0],['Aspetta che finisca',()=>(locAdd(dcSt(x),.74,10,'cantiere'),'Il cantiere ti toglie un quarto dei clienti per 10 giorni')]]},
 flotta:{ic:'🚐',n:'Ditta di consegne',ok:st=>st.fuels.includes('d'),mk:()=>({}),t:x=>`Una ditta di consegne vuole rifornirsi solo da ${esc(dcSt(x).name)} per 60 giorni, ma chiede un contributo fisso subito.`,
  o:x=>[['Accetta · '+eur(900*dcPi(x)),()=>rpPay(900*dcPi(x))?(locAdd(dcSt(x),1.07,60,'ditta di consegne'),'+7% di clienti per 60 giorni'):0],['Rifiuta',()=>'La ditta va da un concorrente']]},
 paga:{ic:'🧑‍🔧',cd:75,n:'Il personale chiede un premio',ok:()=>1,mk:()=>({}),t:()=>'Dopo settimane pesanti il personale chiede un premio una tantum.',
  o:x=>[['Paga · '+eurM(350*piAny()*G.stations.length),()=>rpPay(350*piAny()*G.stations.length)?(dcRep(2.5),'Servizio migliore: reputazione in salita'):0],['Di\' di no',()=>(dcRep(-2),'Malumore: il servizio ne risente')]]},
 accise:{ic:'🏛️',cd:120,n:'Accise in aumento tra 3 giorni',ok:st=>!eff('exc',st.cc),mk:st=>({cc:st.cc}),t:x=>`In ${esc(C[x.cc].n)} le accise salgono di 3 centesimi tra tre giorni, per tre settimane. L'accisa si paga all'ordine: riempire ora costa meno.`,
  o:x=>[['Riempi tutti i serbatoi',()=>{let n=0;for(const st of G.stations)if(st.cc===x.cc)for(const f of st.fuels){const L=Math.floor((st.tanks[f].cap-st.tanks[f].vol-pendingVol(st,f))/1000)*1000;if(L>=5000&&placeOrder(st,f,L,st.sup[f]).ok)n+=L}G.dcx=(G.dcx||[]).concat([{d:dayOf(G.t)+3,cc:x.cc}]);return n?'Ordinati '+num(n)+' L prima dell\'aumento':'Serbatoi già pieni'}],['Non fare niente',()=>{G.dcx=(G.dcx||[]).concat([{d:dayOf(G.t)+3,cc:x.cc}]);return'Pagherai l\'accisa nuova sui prossimi ordini'}]]},
 cargo:{ic:'🚢',n:'Petroliera senza cliente',m:'magnate',ok:()=>G.sites.some(s=>s.type==='refinery'&&s.cap-siteTot(s)-inboundTo(s)>2e7),mk:()=>{const s=G.sites.find(s=>s.type==='refinery'&&s.cap-siteTot(s)-inboundTo(s)>2e7);return{r:s.id,L:Math.floor(Math.min(4e7,(s.cap-siteTot(s)-inboundTo(s))*.6)/159000)*159000}},
  t:x=>`Un carico di ${lit(x.L)} di greggio ha perso il compratore: te lo danno 3 $/barile sotto il Brent, ma va pagato subito.`,
  o:x=>[['Compra',()=>{const s=siteById(x.r);if(!s||siteTot(s)+inboundTo(s)+x.L>s.cap)return 0;const uc=(G.M.brent-3)/G.M.fx/159,c=uc*x.L;if(G.cash<c)return 0;G.cash-=c;G.ships.push({id:'h'+(G.nid++),to:s.id,key:'cr:'+s.feed,L:x.L,uc,eta:G.t+4*1440,mode:'nave',from:'Carico in mare',j:1});if(typeof flTag==='function')flTag('ext');return'In arrivo tra 4 giorni'}],['Lascia perdere',()=>'Il carico va a un altro raffinatore']]},
 affil:{ic:'🤝',n:'Gli affiliati chiedono aiuto',m:'magnate',ok:()=>rpAffN()>=4,mk:()=>({}),t:()=>'La concorrenza stringe i margini e i gestori affiliati chiedono un contributo per restare competitivi.',
  o:()=>[['Contribuisci · '+eurM(1500*rpAffN()),()=>rpPay(1500*rpAffN())?(dcRep(2.5),'Gli affiliati apprezzano: marchio più forte'):0],['Rifiuta',()=>(dcRep(-3),'Gli affiliati si lamentano in pubblico')]]},
 motor:{ic:'🏍️',n:'Raduno di motociclisti',ok:st=>st.road!=='urban',mk:()=>({}),t:x=>`Domenica un raduno passa da ${esc(dcSt(x).name)}. Vogliono un punto di ristoro.`,
  o:x=>[['Organizza il ristoro · '+eur(300*dcPi(x)),()=>rpPay(300*dcPi(x))?(locAdd(dcSt(x),1.45,1,'raduno'),dcSt(x).rep=clamp(dcSt(x).rep+1.5,0,100),'Giornata piena e ottimo passaparola'):0],['Solo carburante',()=>(locAdd(dcSt(x),1.12,1,'raduno'),'Qualche moto in più')]]},
 cartello:{ic:'🤫',n:'Proposta sottobanco',ok:st=>st.comps.length>1,mk:st=>({c:st.comps[0].n}),t:x=>`Il gestore ${esc(x.c)} propone di tenere tutti i prezzi alti. È un cartello, ed è vietato: puoi segnalarlo all'autorità garante.`,
  o:x=>[['Segnala all\'autorità',()=>{for(const o of dcSt(x).comps)if(o.n===x.c){o.aj=Math.min(o.aj||0,0);o.tr=30}dcRep(2);return'Multa a loro, buona stampa per te'}],['Accetta',()=>{if(Math.random()<.4){const m=9000*dcPi(x);G.cash-=m;G.fin.other-=m;dcRep(-6);return'Scoperti: multa di '+eurM(m)+' e reputazione a picco'}for(const o of dcSt(x).comps){o.aj=.04;o.tr=25;o.now=1}return'Per qualche settimana i prezzi in zona restano alti'}],['Rifiuta e basta',()=>'Hai rifiutato']]},
 cloni:{ic:'💳',n:'Carte clonate al self',ok:()=>1,mk:()=>({}),t:x=>`La banca segnala un lettore manomesso a ${esc(dcSt(x).name)}.`,
  o:x=>[['Cambia i lettori · '+eur(800*dcPi(x)),()=>rpPay(800*dcPi(x))?'Lettori nuovi: nessun cliente truffato':0],['Chiudi il self per 2 giorni',()=>(locAdd(dcSt(x),.7,2,'self chiuso'),'Self chiuso, meno clienti')],['Non fare nulla',()=>{dcSt(x).rep=clamp(dcSt(x).rep-6,0,100);return'Clienti truffati: la reputazione crolla'}]]},
 pompa:{ic:'🔧',n:'Una pompa perde colpi',ok:()=>1,mk:()=>({}),t:x=>`Il tecnico dice che una pompa di ${esc(dcSt(x).name)} può rompersi da un momento all'altro.`,
  o:x=>[['Ripara subito · '+eur(650*dcPi(x)),()=>rpPay(650*dcPi(x))?'Pompa sistemata':0],['Rischia',()=>Math.random()<.5?(locAdd(dcSt(x),.65,5,'pompa rotta'),'Si è rotta: 5 giorni a mezzo servizio'):'Ti è andata bene, regge ancora']]},
 sport:{ic:'⚽',n:'Sponsor della squadra locale',ok:()=>1,mk:()=>({}),t:x=>`La squadra vicino a ${esc(dcSt(x).name)} cerca uno sponsor per la stagione.`,
  o:x=>[['Sponsorizza · '+eur(1500*dcPi(x)),()=>rpPay(1500*dcPi(x))?(locAdd(dcSt(x),1.06,90,'sponsor sportivo'),'+6% di clienti per 90 giorni'):0],['No, grazie',()=>Math.random()<.5?(locAdd(dcSt(x),.98,60,'sponsor rivale'),'Ha firmato un concorrente'):'La squadra trova altri fondi']]},
 video:{ic:'📱',n:'Video virale contro di te',ok:()=>1,mk:()=>({}),t:x=>`Un cliente di ${esc(dcSt(x).name)} mostra i bagni sporchi in un video che sta girando.`,
  o:x=>[['Pulizia straordinaria e scuse · '+eur(400*dcPi(x)),()=>rpPay(400*dcPi(x))?(dcSt(x).clean=100,dcSt(x).rep=clamp(dcSt(x).rep+1,0,100),'La risposta piace più del video'):0],['Ignora',()=>(dcSt(x).rep=clamp(dcSt(x).rep-5,0,100),'Il video gira per giorni')]]},
 scioperoB:{ic:'✊',cd:90,n:'Sciopero dei benzinai',ok:()=>1,mk:()=>({}),t:x=>`Per due giorni i gestori della zona di ${esc(dcSt(x).name)} chiudono. Aderisci o resti aperto?`,
  o:x=>[['Resta aperto',()=>{const st=dcSt(x);locAdd(st,1.5,2,'gli altri scioperano');st.rep=clamp(st.rep-1,0,100);return'Coda alle pompe: controlla le scorte. La categoria non gradisce'}],['Aderisci',()=>(locAdd(dcSt(x),.15,2,'sciopero'),dcRep(1.5),'Due giorni quasi fermi, ma hai la stima dei colleghi')]]},
 stampa:{ic:'📰',n:'Inchiesta sulla qualità',m:'magnate',ok:()=>1,mk:()=>({}),t:()=>'Un giornale prepara un\'inchiesta sulla qualità dei carburanti e chiede se vuoi aprire i laboratori ai controlli.',
  o:()=>[['Apri i laboratori · '+eurM(60000),()=>rpPay(60000)?(dcRep(2),'Controlli superati: buona pubblicità'):0],['Nessun commento',()=>Math.random()<.5?(dcRep(-4),'L\'articolo insinua dubbi sul tuo marchio'):'L\'inchiesta parla di altri']]}};
const EVF=[['Pochi',.12,6],['Normali',.3,3],['Tanti',.6,1]];
CHG.evf=el=>{G.evF=+el.value};
{const b=PAN.day;PAN.day=()=>b()+card('Eventi',`<div class="row wrap"><label>Quante decisioni ti arrivano <select data-ch="evf">${opt(EVF.map((e,i)=>[i,e[0]]),G.evF==null?1:G.evF)}</select></label></div>`)}
function dcDaily(){const dy=dayOf(G.t);G.dc=G.dc||[];
 for(const st of G.stations)if(st.loc){for(const x of st.loc)x.d--;st.loc=st.loc.filter(x=>x.d>0)}
 for(const x of (G.dcx||[]).filter(x=>x.d<=dy)){G.M.eff.push({k:'exc',cc:x.cc,v:.03,tot:21,left:21,fixed:1});note('🏛️ '+C[x.cc].n+': accise +3 centesimi per tre settimane','news')}G.dcx=(G.dcx||[]).filter(x=>x.d>dy);
 for(const x of G.dc.filter(x=>x.exp<=dy))dcDo(x,-1);
 const E=EVF[G.evF==null?1:G.evF],mg=G.mode==='magnate';if(G.dc.length<(mg?4:2)&&dy-(G.dcL==null?-9:G.dcL)>=(mg?Math.max(1,E[2]-1):E[2])&&dy>=2&&(dy-Math.max(0,G.dcL||0)>=(E[2]>4?16:9)||Math.random()<E[1]*(mg?1.5:1))){const st=G.stations[rint(0,G.stations.length-1)];let ks=Object.keys(DCS).filter(k=>!(G.dcK||[]).includes(k)&&dy-((G.dcT||{})[k]??-999)>=(DCS[k].cd||(mg?45:25))&&(!DCS[k].m||DCS[k].m===G.mode)&&DCS[k].ok(st));if(!ks.length)return;if(mg&&Math.random()<.65){const big=ks.filter(k=>DCS[k].m==='magnate');if(big.length)ks=big}
  const k=ks[rint(0,ks.length-1)];G.dc.push(Object.assign(DCS[k].mk(st),{id:'q'+(G.nid++),k,s:st.id,exp:dy+3}));G.dcL=dy;(G.dcT=G.dcT||{})[k]=dy;G.dcK=[k].concat(Array.isArray(G.dcK)?G.dcK:[]).slice(0,G.mode==='magnate'?9:5);note('❗ '+DCS[k].ic+' '+DCS[k].n+': hai 3 giorni per decidere ('+(G.mode==='magnate'?'Panoramica':'Giornata')+')','warn')}}
function dcDo(x,i){const D=DCS[x.k],os=D.o(x),n=i<0?os.length-1:i,r=os[n][1]();if(!r){toast('Non è possibile: cassa o spazio insufficiente','warn');return false}
 G.dc=G.dc.filter(y=>y.id!==x.id);note(D.ic+' '+D.n+(i<0?' (scaduta)':'')+': '+r,i<0?'':'ok');return true}
ACT.dcgo=el=>{const x=(G.dc||[]).find(y=>y.id===el.dataset.id);if(x)dcDo(x,+el.dataset.i);renderMain()};
function dcCard(){const L=G.dc||[],ef=[];for(const st of G.stations)for(const x of st.loc||[])ef.push(esc(st.name)+': '+esc(x.n)+' '+pcS(x.f)+' ('+x.d+' g)');if(!L.length&&!ef.length)return'';
 return card('❗ Da decidere',(L.map(x=>{const D=DCS[x.k];return`<div class="dcx"><b>${D.ic} ${D.n}</b> <small class="muted">scade tra ${Math.max(0,x.exp-dayOf(G.t))} giorni</small><p>${D.t(x)}</p><div class="row wrap">${D.o(x).map((o,i)=>`<button class="btn sm ${i?'':'pri'}" data-a="dcgo" data-id="${x.id}" data-i="${i}">${o[0]}</button>`).join('')}</div></div>`}).join('')||'<p class="muted">Nessuna decisione in sospeso.</p>')+(ef.length?`<p class="muted">In corso: ${ef.slice(0,6).join(' · ')}</p>`:''))}
{const b=PAN.day;PAN.day=()=>dcCard()+b()}
{const b=PAN.pan;PAN.pan=()=>dcCard()+b()}
updateTop=(o=>function(){const r=o.apply(this,arguments);const t=document.getElementById(G&&G.mode==='magnate'?'tab-pan':'tab-day');if(t)t.classList.toggle('bdg',!!(G&&G.dc&&G.dc.length));return r})(updateTop);
dailyExt=(o=>function(){const r=o.apply(this,arguments);if(G&&G.stations&&G.stations.length){rpDaily();dcDaily();for(const st of G.stations)stRates(st)}return r})(dailyExt);
