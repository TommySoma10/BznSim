/* ---------- ext35: comprare un distributore vero dalla mappa (magnate) ----------
   Tocchi un impianto, vedi zona e richiesta, fai un'offerta: il proprietario accetta, controbatte, rifiuta o riceve il rilancio di un rivale. */
const SBMAX=5,SBF={x:100};
const sbInit=()=>G.sb=G.sb||{neg:[],no:{},n:0};
const sbFind=id=>EU.list.find(x=>String(x.id)===String(id));
const sbMine=id=>G.stations.find(s=>s.osm!=null&&String(s.osm)===String(id));
const sbTown=x=>x.emb?x.addr:(x.addr||x.name||'').slice(0,40);
/* tipo di strada: autostrada se è un'area di servizio, altrimenti da quanti impianti ci sono intorno */
function sbRoad(x){if(x.hwy)return'hwy';const cl=Math.cos(x.lat*Math.PI/180);let n=0;for(const y of PUM.cc[x.cc]||EU.list)if(Math.abs(y.lat-x.lat)<.028&&pumD2(y,x.lat,x.lng,cl)<9&&++n>9)return'urban';return n>=3?'main':'rural'}
/* richiesta: circa quattro volte il valore base, cioè diversi anni di guadagni; marchi forti e zone dove sei già presente costano di più */
function sbInfo(x){const road=sbRoad(x),h=hs('sb'+x.id),cl=Math.cos(x.lat*Math.PI/180),near=G.stations.filter(s=>s.cc===x.cc&&pumD2(s,x.lat,x.lng,cl)<225).length,co=G.ma&&Object.values(maInit().co).find(c=>x.bo&&c.n.split(' / ').includes(x.bo.n)),
 ask=Math.round(ROAD[road].cost*C[x.cc].pi*4*(x.bo?x.bo.pull:.92)*(.9+.2*hs('sv'+x.id))*(1+.04*Math.min(10,near))/1000)*1000,
 r=clamp(.8+.42*h+(x.bo?.04:-.03)+(co?(co.h-.5)*.2:0),.7,1.35);
 return{road,near,co,ask,r,mood:r<.88?['🟢','vuole vendere, puoi trattare']:r<1.02?['🟡','valuta offerte serie']:r<1.15?['🟠','non ha fretta, chiede un premio']:['🔴','non pensa di vendere: serve un\'offerta molto alta']}}
const sbOpen=()=>sbInit().neg.length+((G.fz&&G.fz.neg)||[]).length;
const sbLog=(m,k)=>note(m,k||'news');
function sbOffer(id,p){const S=sbInit(),x=sbFind(id),dy=dayOf(G.t);if(!x)return{ok:0,m:'Impianto non trovato'};if(sbMine(id))return{ok:0,m:'È già tuo'};if(frTaken(x.id)&&G.contracts.some(c=>c.osm===x.id))return{ok:0,m:'È già affiliato al tuo marchio'};
 if(S.neg.some(n=>n.id===id))return{ok:0,m:'Stai già trattando questo impianto'};if((S.no[id]||0)>dy)return{ok:0,m:'Il proprietario non vuole parlarti per altri '+(S.no[id]-dy)+' giorni'};if(typeof fzExcl==='function'&&fzExcl(x))return{ok:0,m:'Hai promesso l\'esclusiva di zona a un affiliato vicino'};if(typeof fzNeg==='function'&&fzNeg(x.id))return{ok:0,m:'Stai già trattando un franchising con questo impianto'};if(sbOpen()>=SBMAX)return{ok:0,m:'Il tuo ufficio segue al massimo '+SBMAX+' trattative insieme'};
 p=Math.round(p);if(!(p>0))return{ok:0,m:'Offerta non valida'};if(G.cash<p)return{ok:0,m:'Non hai i fondi: servono '+eurM(p)};const i=sbInfo(x);
 S.neg.push({id,n:x.brand||'Indipendente',t:sbTown(x),cc:x.cc,lat:x.lat,lng:x.lng,road:i.road,v:i.ask,r:i.ask*i.r*rnd(.97,1.04),p,day:dy+rint(1,3),st:'wait',k:1,hs:[['tu',p]]});return{ok:1,m:'Offerta inviata: risposta in 1–3 giorni'}}
/* incassa l'accordo: la stazione passa al tuo marchio ed esce dai concorrenti delle altre tue stazioni */
function sbTake(o){const n=G.stations.length;buyStationFree({name:'Stazione '+o.t+' '+(n+1),cc:o.cc,lat:o.lat,lng:o.lng,road:o.road,osm:o.id});const s=G.stations[n];if(!s)return null;G.cash+=s.val-o.p;s.val=o.p;s.osm=o.id;s.addr=o.t;s.was=o.n;stRates(s);
 for(const q of G.stations)if(q!==s&&q.comps.length>1){const i=q.comps.findIndex(c=>c.osm===o.id);if(i>=0)q.comps.splice(i,1)}
 G.bo=(G.bo||[]).filter(b=>b.osm!==o.id);return s}
function sbClose(o,p){const S=sbInit();S.neg=S.neg.filter(y=>y!==o);if(G.cash<p){S.no[o.id]=dayOf(G.t)+30;sbLog('💥 '+o.n+' '+o.t+': affare saltato, non avevi i fondi','bad');return null}
 o.p=p;const first=!G.stations.some(s=>s.cc===o.cc),s=sbTake(o);if(!s)return null;S.n++;sbLog('🔑 '+o.n+' '+o.t+' ('+C[o.cc].n+') è tua per '+eurM(p)+(first?'. Prima stazione in questo Paese!':''),'ok');if(typeof checkGoals==='function')checkGoals();if(TAB==='mappa'&&typeof refreshMapLayer==='function')refreshMapLayer();return s}
function sbDaily(){const S=sbInit(),dy=dayOf(G.t);for(const k in S.no)if(S.no[k]<=dy)delete S.no[k];
 for(const o of S.neg.slice()){const nm=o.n+' '+o.t,end=(d,m)=>{S.neg=S.neg.filter(y=>y!==o);S.no[o.id]=dy+d;sbLog(m,'warn')};
  if(o.st==='counter'){if(dy>=o.exp)end(15,'⌛ '+nm+': trattativa chiusa, nessuna risposta');continue}if(dy<o.day)continue;const q=o.p/o.r;
  if(q>=1&&!o.riv&&Math.random()<.12){const R=RIVALS.map(r=>r[0]).filter(n=>n!==o.n);o.riv=R[rint(0,R.length-1)];o.r=o.p*rnd(1.04,1.12);o.ask=Math.ceil(o.r/1000)*1000;o.st='counter';o.exp=dy+4;(o.hs=o.hs||[]).push([o.riv,o.ask]);sbLog('🔥 '+o.riv+' rilancia su '+nm+': servono '+eurM(o.ask),'warn')}
  else if(q>=1)sbClose(o,o.p);
  else if(q>=.78&&o.k<4){o.st='counter';/* a ogni giro cede un po' se ti avvicini, si irrigidisce se resti fermo */const L=(o.hs||[]).filter(h=>h[0]==='tu');if(L.length>1){const up=(L[L.length-1][1]-L[L.length-2][1])/o.v;o.r*=up>.03?.985:1.015}o.ask=Math.ceil(Math.min(o.ask||1e12,Math.max(o.r,o.p*1.01)*(1+(1-q)*.3))/1000)*1000;o.exp=dy+5;(o.hs=o.hs||[]).push(['lui',o.ask]);sbLog('📨 '+nm+' controbatte: chiede '+eurM(o.ask),'warn')}
  else end(q<.6?40:20,'🚪 '+nm+(q<.6?': offerta giudicata ridicola':': offerta rifiutata'))}}
dailyExt=(o=>function(){const r=o.apply(this,arguments);if(G&&G.mode==='magnate'&&G.stations&&G.stations.length)sbDaily();return r})(dailyExt);
/* la scheda sta sulla mappa e non sul cartellino: se la mappa si sposta e ridisegna, resta aperta */
function sbPop(l,html){return l.on('click',()=>L.popup({autoPanPadding:[14,14],offset:[0,-14]}).setLatLng(l.getLatLng()).setContent(html).openOn(MAPS.g))}
/* pulsante nella scheda dell'impianto sulla mappa */
function sbBtn(x){if(!G||G.mode!=='magnate')return'';if(G.contracts.some(c=>c.osm===x.id))return'<br><small>🤝 Affiliato al tuo marchio</small>';const n=sbInit().neg.find(o=>o.id===x.id);return`<br><button class="btn pri sm" style="margin-top:6px" data-a="sbopen" data-id="${esc(String(x.id))}">${n?'📨 Trattativa in corso':'💰 Compra'}</button>${n?'':fzBtn(x)}`}
const sbYes=(l,a,id,c)=>`<button class="btn ${c||''}" data-a="${a}" data-id="${esc(String(id))}">${l}</button>`;
function sbNegHtml(o){const dy=dayOf(G.t);return`<div class="dcx"><b>${esc(o.n)} ${esc(o.t)}</b> <small class="muted">${esc(C[o.cc].n)} · ${ROAD[o.road].n.toLowerCase()}</small><p>${o.st==='wait'?'Hai offerto '+eurM(o.p)+': aspetti la risposta.':(o.riv?'🔥 '+esc(o.riv)+' ha rilanciato. ':'')+'Chiede <b>'+eurM(o.ask)+'</b> (tu '+eurM(o.p)+'), risposta entro '+Math.max(0,o.exp-dy)+' giorni.'}</p>${(o.hs||[]).length>1?'<p class="muted">'+o.hs.map(h=>esc(h[0])+' '+eurM(h[1])).join(' → ')+'</p>':''}<div class="row wrap">${o.st==='counter'?sbYes('Accetta','sbacc',o.id,'sm pri')+(o.k<4?`<label>Rilancia € <input type="number" step="5000" min="0" id="sbr_${esc(String(o.id))}" value="${Math.round((o.p+o.ask)/2000)*1000}" style="width:8rem"></label>`+sbYes('Rilancia','sbmid',o.id,'sm'):''):''}${sbYes('Vedi','sbsee',o.id,'sm')}${sbYes('Ritirati','sbout',o.id,'sm')}</div></div>`}
function sbDlg(id){const x=sbFind(id);if(!x)return;const o=sbInit().neg.find(n=>n.id===x.id);if(o){info('<h3>Trattativa</h3>'+sbNegHtml(o));return}
 const i=sbInfo(x),no=(sbInit().no[x.id]||0)-dayOf(G.t),p=i.ask*SBF.x/100,dep=G.sites.some(s=>dist(s,x)<=1200);
 info(`<div id="sbbox"><h3>${esc(x.brand||'Indipendente')} · ${esc(sbTown(x))}</h3><p>${esc(C[x.cc].n)} · ${esc(ROAD[i.road].n)} · ${esc(lzLine(x.cc,x.lat,x.lng,i.road))}</p>
 <p>${i.mood[0]} Il proprietario ${esc(i.mood[1])}.${i.co&&i.co.h<.3?' Il marchio è in crisi: è più disposto a cedere.':''}</p>
 <p>Valore stimato <b>${eurM(i.ask)}</b>${i.near?` (hai già ${num(i.near)} ${i.near===1?'stazione':'stazioni'} entro 15 km: il prezzo sale)`:''}. Cassa ${eurM(G.cash)}.</p>
 <label>La tua offerta <select data-ch="sbx" data-id="${esc(String(x.id))}">${opt([70,80,90,95,100,105,110,120,135].map(v=>[v,v+'% · '+eurM(i.ask*v/100)]),SBF.x)}</select></label>
 <p class="muted">${dep?'Un tuo sito è abbastanza vicino per rifornirla, se ha il prodotto in magazzino.':'Nessun tuo sito entro 1.200 km: comprerà sul mercato, che costa di più.'} Passa al tuo marchio con serbatoi mezzi pieni.</p>
 ${no>0?`<p class="neg">Non ti riceve per altri ${no} giorni.</p>`:''}<div class="row end"><button class="btn pri" data-a="sbsend" data-id="${esc(String(x.id))}" ${no>0||G.cash<p?'disabled':''}>${G.cash<p&&!(no>0)?'Fondi insufficienti':'Invia l\'offerta di '+eurM(p)}</button></div></div>`)}
const sbRef=()=>{if(TAB==='mappa'){renderMapSide();if(typeof refreshMapLayer==='function')refreshMapLayer()}else renderMain();updateTop()};
const sbNeg=el=>sbInit().neg.find(o=>String(o.id)===el.dataset.id);
ACT.sbopen=el=>{if(MAPS.g)MAPS.g.closePopup();sbDlg(el.dataset.id)};
CHG.sbx=el=>{SBF.x=+el.value||100;sbDlg(el.dataset.id)};
ACT.sbsend=el=>{const x=sbFind(el.dataset.id);if(!x)return;const r=sbOffer(x.id,sbInfo(x).ask*SBF.x/100);if(msgRes(r)){$('#modal').hidden=true;sbRef()}};
ACT.sbacc=el=>{const o=sbNeg(el);if(!o)return;if(G.cash<o.ask){toast('Cassa insufficiente: servono '+eurM(o.ask),'warn');return}$('#modal').hidden=true;sbClose(o,o.ask);sbRef()};
ACT.sbmid=el=>{const o=sbNeg(el);if(!o||o.st!=='counter')return;const f=document.querySelector('#modal:not([hidden]) #sbr_'+CSS.escape(el.dataset.id))||document.getElementById('sbr_'+el.dataset.id),p=Math.round(+(f&&f.value));if(!(p>0)){toast('Scrivi una cifra','warn');return}if(p>=o.ask){ACT.sbacc(el);return}if(p<=o.p){toast('Rilancia sopra la tua offerta di '+eurM(o.p),'warn');return}if(G.cash<p){toast('Cassa insufficiente: servono '+eurM(p),'warn');return}o.p=p;o.k++;(o.hs=o.hs||[]).push(['tu',p]);o.st='wait';o.day=dayOf(G.t)+1;$('#modal').hidden=true;toast('Nuova offerta: '+eurM(p),'ok');sbRef()};
ACT.sbout=el=>{const o=sbNeg(el);if(!o)return;const S=sbInit();S.neg=S.neg.filter(y=>y!==o);S.no[o.id]=dayOf(G.t)+7;$('#modal').hidden=true;sbRef()};
ACT.sbsee=el=>{const o=sbNeg(el);if(!o)return;$('#modal').hidden=true;if(TAB!=='mappa')setTab('mappa',true);setTimeout(()=>{if(MAPS.g)MAPS.g.setView([o.lat,o.lng],13)},120)};
/* riquadro accanto alla mappa: come si fa, dove andare, trattative aperte */
const SBG={cc:''};
CHG.sbcc=el=>{SBG.cc=el.value;renderMapSide()};
CHG.sbct=el=>{const c=C[SBG.cc||G.co.cc].cities[+el.value];if(c&&MAPS.g){MAPS.g.setView([c.lat,c.lng],12);const m=$('#gmap');if(m)m.scrollIntoView({block:'center',behavior:'smooth'})}};
function sbCard(){const S=sbInit(),cc=C[SBG.cc]?SBG.cc:G.co.cc,L=Object.values(C).sort((a,b)=>a.n.localeCompare(b.n)).map(c=>[c.code,c.n]),ab=new Set(G.stations.map(s=>s.cc));
 return card('🔑 Compra o proponi il franchising',`<p>Avvicinati finché vedi i cartellini, tocca un distributore e scegli <b>Compra</b> (diventa tuo) o <b>Franchising</b> (resta del proprietario, con il tuo marchio). Vale in Italia e all'estero.</p>
 <div class="row wrap"><label>Paese <select data-ch="sbcc">${opt(L,cc)}</select></label><label>Vai a <select data-ch="sbct"><option value="">scegli la città</option>${C[cc].cities.map((c,i)=>`<option value="${i}">${esc(c.n)}</option>`).join('')}</select></label></div>
 ${S.neg.length?`<h4>Acquisti in trattativa</h4>`+S.neg.map(sbNegHtml).join(''):''}${fzNegs()}<p class="muted">Trattative aperte: ${sbOpen()} di ${SBMAX}.</p><p class="muted">Hai stazioni in ${num(ab.size)} ${ab.size===1?'Paese':'Paesi'}. Comprate dalla mappa: ${num(S.n)}.</p>`)}
renderMapSide=(o=>function(){o();const s=$('#mapSide');if(s&&G&&G.mode==='magnate')s.insertAdjacentHTML('afterbegin',sbCard())})(renderMapSide);
updateTop=(o=>function(){const r=o.apply(this,arguments);if(G&&G.mode==='magnate'){const e=document.getElementById('tab-mappa');if(e)e.classList.toggle('bdg',!!(G.sb&&G.sb.neg.some(x=>x.st==='counter')||G.fz&&G.fz.neg.some(x=>x.st==='counter')))}return r})(updateTop);
