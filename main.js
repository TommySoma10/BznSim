/* ===== MAIN: eventi e avvio ===== */
const HOWTO=`<h3>Come si gioca</h3>
<p><b>Distributore.</b> Le auto arrivano da sole. Tocca un'auto mentre fa il pieno per accelerare e <b>fermati nella zona dorata</b> della barra: PERFETTO, mancia e combo. Se esageri, sversi. Gli addetti automatizzano il servizio.</p>
<p><b>Prezzi.</b> Più alto del mercato perdi clienti, più basso guadagni poco. Il margine è calcolato su costo del carburante in serbatoio, accise e IVA reali del paese.</p>
<p><b>Scorte.</b> Ordina in tempo: le consegne impiegano ore. Con la pompa bianca scegli ogni giorno il fornitore più conveniente; con un'insegna hai fornitura garantita e più richiamo.</p>
<p><b>Magnate.</b> Compra greggio, raffinalo, crea i tuoi carburanti nel laboratorio (ottano, cetano, additivi, nome, colore, logo), spostali tra depositi e paesi, firma contratti e vendi sul mercato spot dove il prezzo paga di più.</p>
<p class="muted">Valori di accise, IVA e consumi sono indicativi; il prezzo del petrolio è simulato. Barra spaziatrice: pausa.</p>`;
ACT.tab=el=>setTab(el.dataset.id);
ACT.spd=el=>{G.speed=+el.dataset.i;updateTop()};
ACT.mute=el=>{MUTE=!MUTE;el.textContent=MUTE?'🔇':'🔊'};
ACT.gohome=()=>{
 if(G&&!$('#game').hidden){ask('Torni alla Home? La partita viene salvata.',()=>{saveGame();showHome()},{yes:'Salva ed esci',no:'Resta'})}
 else{if(MAPS.w){MAPS.w.remove();MAPS.w=null}showHome()}};
ACT.newst=()=>startWizard('station');ACT.newmag=()=>startWizard('magnate');
ACT.cont=()=>{if(loadGame()){applyAllMods();enterGame()}else toast('Nessun salvataggio trovato','warn')};
ACT.howto=()=>info(HOWTO);
ACT.homemods=()=>{info(PAN.mod());modInit()};
ACT.wnext=wizNext;ACT.wprev=wizPrev;
ACT.wbrand=el=>{W.brand=el.dataset.id;$$('[data-a=wbrand]').forEach(b=>b.classList.toggle('sel',b.dataset.id===W.brand))};
ACT.wall=()=>{W.all=!W.all;renderWizard()};
ACT.wfuel=el=>{const i=W.fuels.indexOf(el.dataset.id);if(i>=0)W.fuels.splice(i,1);else W.fuels.push(el.dataset.id);el.classList.toggle('sel',i<0)};
ACT.wcity=el=>{const c=C[W.cc].cities[+el.dataset.i];W.lat=c.lat;W.lng=c.lng;if(MAPS.w){MAPS.w.setView([c.lat,c.lng],13);if(W.placeFn)W.placeFn(c.lat,c.lng)}};
ACT.wroad=el=>{W.road=el.dataset.id;$$('[data-a=wroad]').forEach(b=>b.classList.toggle('sel',b.dataset.id===W.road))};
ACT.wscen=el=>{W.co.scen=el.dataset.id;$$('[data-a=wscen]').forEach(b=>b.classList.toggle('sel',b.dataset.id===W.co.scen))};
ACT.lshape=el=>{const p=el.dataset.p,o=p==='c'?((W&&!$('#wizard').hidden)?W.co:ACT.__fo):LAB.logo;readLogo(p,o);o.shape=el.dataset.id;
 $$('[data-a=lshape][data-p='+p+']').forEach(b=>b.classList.toggle('pri',b.dataset.id===o.shape));if(p==='c')updateLogoPreview('c',o)};
CHG.wcc=el=>{W.cc=el.value;const bs=brandsFor(W.cc);W.brand=bs[0]?bs[0].id:'white';W.lat=C[W.cc].cities[0].lat;W.lng=C[W.cc].cities[0].lng;W.real=null;renderWizard()};
CHG.wcc2=el=>{W.cc=el.value;if(MAPS.w)MAPS.w.setView([C[W.cc].cities[0].lat,C[W.cc].cities[0].lng],6)};
CHG.wdiff=el=>{W.diff=el.value};
CHG.cprev=()=>{const o=(W&&!$('#wizard').hidden)?W.co:ACT.__fo;updateLogoPreview('c',o)};
CHG.pprev=()=>{if(LAB)readLogo('p',LAB.logo)};
CHG.stsel=el=>{switchStation(+el.value)};

document.addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(a&&ACT[a.dataset.a]){if(a.tagName==='A')e.preventDefault();ACT[a.dataset.a](a,e)}});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.ch&&CHG[t.dataset.ch])CHG[t.dataset.ch](t,e)});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset&&(t.dataset.ch==='cprev'||t.dataset.ch==='pprev')&&CHG[t.dataset.ch])CHG[t.dataset.ch](t,e)});
document.addEventListener('keydown',e=>{if(e.code==='Space'&&G&&!$('#game').hidden&&!/INPUT|TEXTAREA|SELECT|BUTTON/.test(document.activeElement.tagName)){e.preventDefault();if(G.speed>0){G.lastSp=G.speed;G.speed=0}else G.speed=G.lastSp||2;updateTop()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G)saveGame()});
document.addEventListener('pointerdown',e=>{if(e.target.id==='cv'&&G){arcadeClick(e,e.target)}});
window.addEventListener('resize',()=>{if(MAPS.g)MAPS.g.invalidateSize()});
document.addEventListener('DOMContentLoaded',()=>{
 applyAllMods();
 $('#speed').innerHTML=SPLBL.map((s,i)=>`<button class="btn xs" data-a="spd" data-i="${i}" title="${i?['1x','2x','4x','12x','36x'][i-1]:'Pausa'}">${s}</button>`).join('');
 showHome();setInterval(ledTick,1400);ledTick();
 window.__BS={get G(){return G}}});
