/* ---------- ext36: franchising a condizioni trattate (magnate) ----------
   Il gestore tiene il suo impianto e mette la tua insegna; si trattano sei condizioni. Usa il sistema delle affiliate (forniture, qualità, violazioni). */
const FZT={fee:{n:'Canone d\'ingresso (lo paga lui)',v:[0,10,25,50,80],f:v=>v?eurM(v*1e3):'nessuno'},roy:{n:'Royalty sulle vendite',v:[0,.5,1,1.5,2,3],f:v=>v?num(v,1)+'%':'nessuna'},mk:{n:'Tuo margine sul carburante',v:[1,2,3,4,5,6,7],f:v=>v+' c/L'},
 con:{n:'Tuo contributo per insegna e lavori',v:[0,20,40,70,120],f:v=>v?eurM(v*1e3):'nessuno'},yrs:{n:'Durata',v:[1,2,3,5,8],f:v=>v+(v===1?' anno':' anni')},ex:{n:'Esclusiva di zona (3 km)',v:[0,1],f:v=>v?'sì':'no'}};
const FZK=Object.keys(FZT),FZF={T:{fee:25,roy:1,mk:3,con:20,yrs:3,ex:0},pr:90};
function fzInit(){const F=G.fz=G.fz||{neg:[],rec:{},no:{},n:0};return F}
const fzNeg=id=>fzInit().neg.find(o=>String(o.id)===String(id));
const fzRecs=()=>Object.entries(fzInit().rec);
const fzExcl=x=>{const cl=Math.cos(x.lat*Math.PI/180);return fzRecs().some(([,r])=>r.T.ex&&r.osm!==x.id&&pumD2(r,x.lat,x.lng,cl)<9)};
/* se recedi tu, restituisci la parte di canone non goduta */
const fzBack=g=>{const r=fzInit().rec[g.who],c=g.cs[0];return r?r.T.fee*1e3*C[r.cc].pi*clamp((c.end-G.t)/(r.T.yrs*52*10080),0,1):0};
const fzDepot=x=>G.sites.some(s=>s.type==='depot'&&dist(s,x)<=1200);
/* dati fissi dell'impianto: litri a settimana, quanto vale per lui il tuo marchio, carattere */
function fzCtx(id){const st=G.stations.find(s=>s.id===id);if(st){const L=Object.values(st.last.L||{}).reduce((a,b)=>a+b,0);return{id,own:1,n:st.name,t:st.addr||'',cc:st.cc,lat:st.lat,lng:st.lng,road:st.road,osm:st.osm,ind:1,Lw:Math.round(clamp(L*7,15000,140000)/1000)*1000,val:st.val}}
 const x=sbFind(id);if(!x)return null;const road=sbRoad(x);return{id:x.id,n:x.brand||'Indipendente',t:sbTown(x),cc:x.cc,lat:x.lat,lng:x.lng,road,osm:x.id,ind:x.bo?0:1,Lw:Math.round((2+5*hs('fz'+x.id))*({hwy:1.6,urban:1.15,main:1,rural:.65}[road])*10)*1000}}
/* quanto gli conviene, in euro al litro: positivo = ci sta. Tutto è riportato ai litri venduti in un anno */
function fzScore(c,T,pr2){const Y=c.Lw*52,pi=C[c.cc].pi,ben=.036+.046*clamp(G.co.rep,0,100)/100+(c.ind?.012:-.003)+(hs('fh'+c.id)-.5)*.024,net=compTarget(c.cc,'b95',0)/(1+C[c.cc].vat);
 return ben-T.mk/100-T.roy/100*net-(T.fee-T.con)*1e3*pi/T.yrs/Y-(T.yrs-1)*.0011+(T.ex?.006:0)-(c.own?((pr2||90)-90)/100*c.val/3/Y:0)}
/* trasporto dal deposito più vicino, euro al litro: lontano dai tuoi siti il franchising può rendere meno di quanto costa */
const fzTr=c=>{const d=G.sites.map(s=>dist(s,c)).sort((a,b)=>a-b)[0];return d==null?{d:0,e:0}:{d,e:logRate('truck',d,c.Lw/14)}};
const fzYear=(c,T)=>{const Y=c.Lw*52,net=compTarget(c.cc,'b95',0)/(1+C[c.cc].vat);return Y*(T.mk/100+net*T.roy/100-fzTr(c).e)};
/* cosa chiede in cambio: cambia una condizione alla volta, in ordine di carattere, finché gli conviene */
function fzWant(c,T,pr2,pat){const W=Object.assign({},T),or=['fee','roy','con','mk','ex','yrs'].sort((a,b)=>hs(a+c.id)-hs(b+c.id)),up={con:1,ex:1};let g=0;while(fzScore(c,W,pr2)+pat<0&&g++<40){let ch=0;for(const k of or){if(fzScore(c,W,pr2)+pat>=0)break;const v=FZT[k].v,i=v.indexOf(W[k]),j=i+(up[k]?1:-1);if(j<0||j>=v.length)continue;W[k]=v[j];ch=1}if(!ch)break}return fzScore(c,W,pr2)+pat>=0?W:null}
function fzPropose(id,T,pr2){const F=fzInit(),c=fzCtx(id),dy=dayOf(G.t);if(!c)return{ok:0,m:'Impianto non trovato'};if(fzNeg(id)||sbInit().neg.some(o=>o.id===id))return{ok:0,m:'C\'è già una trattativa su questo impianto'};
 if(!c.own&&(sbMine(c.osm)||G.contracts.some(q=>q.osm===c.osm)))return{ok:0,m:'Fa già parte della tua rete'};if(c.own&&G.stations.length<2)return{ok:0,m:'Tieni almeno una stazione tua'};if(!fzDepot(c))return{ok:0,m:'Serve un tuo deposito entro 1.200 km per rifornirlo'};
 if((F.no[id]||0)>dy)return{ok:0,m:'Non vuole parlarne per altri '+(F.no[id]-dy)+' giorni'};if(fzExcl(c))return{ok:0,m:'Hai promesso l\'esclusiva di zona a un affiliato vicino'};if(sbOpen()>=SBMAX)return{ok:0,m:'Il tuo ufficio segue al massimo '+SBMAX+' trattative insieme'};
 const cost=3000*C[c.cc].pi;if(G.cash<cost+T.con*1e3*C[c.cc].pi)return{ok:0,m:'Fondi insufficienti'};G.cash-=cost;G.fin.opex+=cost;F.neg.push(Object.assign(c,{T:Object.assign({},T),pr:pr2||90,st:'wait',day:dy+rint(1,3),k:1}));return{ok:1,m:'Proposta inviata ('+eurM(cost)+' di pratiche): risposta in 1–3 giorni'}}
function fzSign(o,T){const F=fzInit(),pi=C[o.cc].pi;F.neg=F.neg.filter(y=>y!==o);const fee=T.fee*1e3*pi,con=T.con*1e3*pi;if(G.cash<con){F.no[o.id]=dayOf(G.t)+30;note('💥 Franchising con '+o.n+' '+o.t+' saltato: mancavano i fondi per il contributo','bad');return null}
 if(o.own){const st=G.stations.find(s=>s.id===o.id);if(!st)return null;const v=st.val,r=sellStation(st);if(!r.ok){note(r.m,'warn');return null}G.cash+=v*(o.pr/100-.8)}
 const who=pumWho((o.n+' '+(o.own?'':o.t)).trim()),n0=G.contracts.length;mkFranchise(who,o.cc,o.lat,o.lng,o.Lw,T.mk/100,T.yrs*52);for(const c of G.contracts.slice(n0)){c.osm=o.osm;c.name=who;c.fzc=1}
 G.cash+=fee-con;G.fin.other+=fee;G.fin.opex+=con;G.bo=(G.bo||[]).filter(b=>b.osm!==o.osm||!b.osm);F.rec[who+' (affiliata)']={T:Object.assign({},T),osm:o.osm,lat:o.lat,lng:o.lng,cc:o.cc,ls:0,tot:fee-con,own:o.own?1:0};F.n++;
 for(const s of G.stations)if(o.osm&&s.comps.length>1){const i=s.comps.findIndex(c=>c.osm===o.osm);if(i>=0)s.comps.splice(i,1)}
 note('🤝 Franchising firmato: '+who+' ('+C[o.cc].n+'), '+FZT.yrs.f(T.yrs)+(fee?' · canone '+eurM(fee):''),'ok');if(TAB==='mappa'&&typeof refreshMapLayer==='function')refreshMapLayer();return who}
function fzDaily(){const F=fzInit(),dy=dayOf(G.t);for(const k in F.no)if(F.no[k]<=dy)delete F.no[k];
 /* royalty sui litri venduti ieri */
 let roy=0;for(const[w,r]of fzRecs()){const cs=G.contracts.filter(c=>c.who===w);if(!cs.length){delete F.rec[w];continue}const L=cs.reduce((a,c)=>a+c.sold,0),d=Math.max(0,L-r.ls);r.ls=L;const e=d*compTarget(r.cc,'b95',0)/(1+C[r.cc].vat)*r.T.roy/100;r.tot+=e;roy+=e}
 if(roy>0){G.cash+=roy;G.fin.other+=roy;F.roy=(F.roy||0)+roy}
 for(const o of F.neg.slice()){const nm=o.n+' '+o.t,end=(d,m)=>{F.neg=F.neg.filter(y=>y!==o);F.no[o.id]=dy+d;note(m,'warn')};if(o.own&&!G.stations.some(s=>s.id===o.id)){F.neg=F.neg.filter(y=>y!==o);continue}
  if(o.st==='counter'){if(dy>=o.exp)end(15,'⌛ '+nm+': trattativa di franchising scaduta');continue}if(dy<o.day)continue;
  const pat=.002*(o.k-1)+rnd(-.002,.002),s=fzScore(o,o.T,o.pr)+pat;if(s>=0){fzSign(o,o.T);continue}
  const W=s>-.045&&o.k<4?fzWant(o,o.T,o.pr,pat):null;if(W){o.W=W;o.st='counter';o.exp=dy+6;note('📨 '+nm+' risponde al franchising: chiede condizioni diverse','warn')}else end(s<-.06?40:20,'🚪 '+nm+' rifiuta il franchising: condizioni troppo pesanti')}}
dailyExt=(o=>function(){const r=o.apply(this,arguments);if(G&&G.mode==='magnate'&&G.stations&&G.stations.length)fzDaily();return r})(dailyExt);
/* ---- schermate ---- */
const fzId=id=>esc(String(id));
function fzBtn(x){const o=fzNeg(x.id);return` <button class="btn sm" style="margin-top:6px" data-a="fzopen" data-id="${fzId(x.id)}">${o?'📨 Franchising in trattativa':'🤝 Franchising'}</button>`}
const fzMood=(c,T,pr2)=>{const s=fzScore(c,T,pr2)+(hs('fn'+c.id)-.5)*.008;return s>.006?['🟢','dovrebbe accettare']:s>-.006?['🟡','incerto, forse accetta']:s>-.045?['🟠','chiederà condizioni migliori']:['🔴','rifiuterà quasi di sicuro']};
const fzDiff=(A,B)=>FZK.filter(k=>A[k]!==B[k]).map(k=>`<li>${esc(FZT[k].n)}: ${esc(FZT[k].f(A[k]))} → <b>${esc(FZT[k].f(B[k]))}</b></li>`).join('');
const fzList=T=>FZK.map(k=>esc(FZT[k].n)+' <b>'+esc(FZT[k].f(T[k]))+'</b>').join(' · ');
function fzNegHtml(o){const dy=dayOf(G.t),b=(l,a,c)=>`<button class="btn sm ${c||''}" data-a="${a}" data-id="${fzId(o.id)}">${l}</button>`;return`<div class="dcx"><b>🤝 ${esc(o.n)} ${esc(o.t)}</b> <small class="muted">${esc(C[o.cc].n)} · franchising${o.own?' della tua stazione':''}</small>${o.st==='wait'?'<p>Proposta inviata: aspetti la risposta.</p>':`<p>Chiede, entro ${Math.max(0,o.exp-dy)} giorni:</p><ul>${fzDiff(o.T,o.W)}</ul>`}<div class="row wrap">${o.st==='counter'?b('Accetta','fzacc','pri')+(o.k<4?b('Rilancia','fzopen2'):''):''}${b('Ritirati','fzout')}</div></div>`}
const fzNegs=()=>{const L=fzInit().neg;return L.length?'<h4>Franchising in trattativa</h4>'+L.map(fzNegHtml).join(''):''};
function fzDlg(id,again){const o=fzNeg(id);if(o&&!again){info('<h3>Franchising</h3>'+fzNegHtml(o));return}const c=o||fzCtx(id);if(!c)return;const T=FZF.T,m=fzMood(c,T,FZF.pr),no=(fzInit().no[id]||0)-dayOf(G.t),pi=C[c.cc].pi,dep=fzDepot(c),yr=fzYear(c,T),tr=fzTr(c);
 const eur1=k=>v=>(k==='fee'||k==='con')&&v?eurM(v*1e3*pi):FZT[k].f(v);
 info(`<div id="fzbox"><h3>🤝 Franchising · ${esc(c.n)} ${esc(c.t)}</h3><p>${esc(C[c.cc].n)} · ${esc(ROAD[c.road].n)} · circa ${num(c.Lw)} L a settimana. ${c.own?'Cedi la gestione: incassi il prezzo e la stazione resta con il tuo marchio.':'L\'impianto resta suo: mette la tua insegna e compra il tuo carburante.'}</p>
 <div class="grid2">${FZK.map(k=>`<label>${esc(FZT[k].n)} <select data-ch="fzt" data-k="${k}" data-id="${fzId(id)}">${opt(FZT[k].v.map(v=>[v,eur1(k)(v)]),T[k])}</select></label>`).join('')}${c.own?`<label>Prezzo di cessione <select data-ch="fzt" data-k="pr" data-id="${fzId(id)}">${opt([60,70,80,90,100].map(v=>[v,v+'% · '+eurM(c.val*v/100)]),FZF.pr)}</select></label>`:''}</div>
 <p>${m[0]} Il gestore ${m[1]}. Per te: circa <b class="${yr<0?'neg':''}">${eurM(yr)}</b> l'anno, tolto il trasporto (${num(tr.d)} km dal tuo sito più vicino, ${num(tr.e*100,1)} c/L)${yr<0?': <b class="neg">ci perdi</b>, alza il margine o scegli un impianto più vicino':''}${T.fee-T.con?', '+(T.fee>T.con?'più ':'meno ')+eurM(Math.abs(T.fee-T.con)*1e3*pi)+' alla firma':''}.</p>
 ${dep?'':'<p class="neg">Serve un tuo deposito entro 1.200 km per rifornirlo.</p>'}${no>0?`<p class="neg">Non vuole parlarne per altri ${no} giorni.</p>`:''}<p class="muted">Un marchio più conosciuto (reputazione ${num(G.co.rep)}) ottiene condizioni migliori. Con l'esclusiva non puoi comprare né affiliare altri impianti entro 3 km.</p>
 <div class="row end"><button class="btn pri" data-a="${o?'fzre':'fzsend'}" data-id="${fzId(id)}" ${no>0||!dep?'disabled':''}>${o?'Invia la nuova proposta':'Invia la proposta'}</button></div></div>`)}
const fzKey=el=>{const s=el.dataset.id;const o=fzNeg(s);if(o)return o.id;const st=G.stations.find(q=>q.id===s);if(st)return s;const x=sbFind(s);return x?x.id:s};
ACT.fzopen=el=>{if(MAPS.g)MAPS.g.closePopup();fzDlg(fzKey(el))};
ACT.fzopen2=el=>{const o=fzNeg(el.dataset.id);if(!o)return;FZF.T=Object.assign({},o.W||o.T);FZF.pr=o.pr;fzDlg(o.id,1)};
CHG.fzt=el=>{if(el.dataset.k==='pr')FZF.pr=+el.value;else FZF.T[el.dataset.k]=+el.value;const id=fzKey(el);fzDlg(id,!!fzNeg(id))};
ACT.fzsend=el=>{if(msgRes(fzPropose(fzKey(el),FZF.T,FZF.pr))){$('#modal').hidden=true;sbRef()}};
ACT.fzre=el=>{const o=fzNeg(el.dataset.id);if(!o)return;o.T=Object.assign({},FZF.T);o.pr=FZF.pr;o.k++;o.st='wait';o.day=dayOf(G.t)+1;delete o.W;$('#modal').hidden=true;toast('Nuova proposta inviata: risposta domani','ok');sbRef()};
ACT.fzacc=el=>{const o=fzNeg(el.dataset.id);if(!o||!o.W)return;if(G.cash<o.W.con*1e3*C[o.cc].pi){toast('Fondi insufficienti per il contributo','warn');return}$('#modal').hidden=true;fzSign(o,o.W);sbRef()};
ACT.fzout=el=>{const o=fzNeg(el.dataset.id),F=fzInit();if(!o)return;F.neg=F.neg.filter(y=>y!==o);F.no[o.id]=dayOf(G.t)+7;$('#modal').hidden=true;sbRef()};
function fzCard(){const R=fzRecs(),F=fzInit(),dy=G.t,mine=G.stations;return card('🤝 Franchising',`<p class="muted">Il gestore tiene l'impianto, usa il tuo marchio e compra il tuo carburante. Proponilo toccando un distributore sulla mappa, oppure cedi in gestione una stazione tua.</p>${fzNegs()}
 ${R.length?`<div class="scroll"><table class="tbl"><thead><tr><th>Affiliato</th><th>Condizioni</th><th class="r">Extra incassati</th></tr></thead><tbody>${R.map(([w,r])=>{const c=G.contracts.find(q=>q.who===w);return`<tr><td><b>${esc(w.replace(' (affiliata)',''))}</b><br><small class="muted">${esc(C[r.cc].n)} · ${c?Math.max(0,Math.round((c.end-dy)/10080)):0} sett.${r.T.ex?' · esclusiva':''}</small></td><td><small>${num(r.T.mk)} c/L · royalty ${esc(FZT.roy.f(r.T.roy))}</small></td><td class="r">${eurM(r.tot)}</td></tr>`}).join('')}</tbody></table></div><p class="muted">Extra = canone e royalty, meno il tuo contributo. Il margine sul carburante si aggiunge a parte. Royalty totali: ${eurM(F.roy||0)}.</p>`:'<p class="muted">Nessun contratto di franchising attivo.</p>'}
 ${mine.length>1?`<div class="row wrap"><label>Cedi in gestione <select id="fz_st">${opt(mine.map(s=>[s.id,s.name]),mine[0].id)}</select></label><button class="btn sm" data-a="fzown">Prepara la proposta</button></div>`:''}`)}
ACT.fzown=()=>{const v=($('#fz_st')||{}).value;if(v)fzDlg(v)};
{const b=PAN.cont;PAN.cont=()=>(G.mode==='magnate'?fzCard():'')+b()}
