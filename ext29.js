/* ---------- ext29: concorrenti che ragionano ----------
   Ogni impianto vicino ha un carattere e una correzione di prezzo (aj, €/L senza IVA) che decide ogni notte guardando i prezzi della zona,
   il tuo prezzo, i clienti che sta perdendo, il giorno della settimana e le tue campagne. Non scende mai sotto un margine minimo. */
const AIT={disc:{ic:'🏷️',n:'Discount',d:'vuole essere il più economico della zona'},prem:{ic:'💎',n:'Premium',d:'tiene il prezzo e risponde con campagne'},
 foll:{ic:'👥',n:'Inseguitore',d:'copia il prezzo medio della zona'},aggr:{ic:'⚔️',n:'Aggressivo',d:'se gli porti via clienti scatena una guerra dei prezzi'},
 opp:{ic:'🎲',n:'Opportunista',d:'alza nel fine settimana e quando altri sono a secco'}};
const AIMIN=.04;   /* margine minimo €/L sotto cui nessuno scende */
function aiType(o){if(o.ty)return o.ty;const b=BR[o.b],mk=b?b.mk:.01,r=hs('ai'+o.b+o.n+(+o.lat).toFixed(3));
 return o.ty=mk<=.014?(r<.75?'disc':'foll'):mk>=.034?(r<.6?'prem':r<.8?'foll':'aggr'):r<.4?'foll':r<.7?'aggr':'opp'}
const compAtt=o=>(o.dry>0?.1:1)*(o.cmp?o.cmp.att:1);
function aiLog(st,msg,kind,loud){st.ml=st.ml||[];st.ml.unshift({t:G.t,m:msg});if(st.ml.length>10)st.ml.pop();
 if(loud&&(G.mode==='station'||(G.stations[G.active]===st)))note(msg+(G.mode==='magnate'?' ('+st.name+')':''),kind||'')}
function aiPull(st,o,ks){const ob=BR[o.b]||WHITE;let a=0;for(const k of ks)a+=ob.pull*compAtt(o)*Math.exp(-14*((o.px[k]||0)/avgComp(st,k)-1));return a/ks.length}
function aiMine(st,ks){let a=0,n=0;for(const k of ks){const f=st.fuels.find(x=>cmpKey(x)===k);if(!f)continue;n++;if(st.tanks[f].vol<500)continue;a+=brandObj(st).pull*rpBoost(st)*(.75+.5*st.rep/100)*Math.exp(-14*(st.prices[f]/avgComp(st,k)-1))}return n?a/n:0}
function aiCamp(o,att,d,why){o.cmp={att,d,why}}
function aiStation(st){
 const cs=st.comps;if(!cs||!cs.length)return;const ks=['b95','d'].filter(k=>st.fuels.some(f=>cmpKey(f)===k));if(!ks.length)return;
 const L=[.45,1,1.6][G.rxLvl==null?1:G.rxLvl],vat=1+C[st.cc].vat,lm=C[st.cc].lm,dw=dowOf(G.t),pm=o=>ks.reduce((a,k)=>a+(o.px[k]||0),0)/ks.length;
 const mine=ks.reduce((a,k)=>a+st.prices[st.fuels.find(f=>cmpKey(f)===k)],0)/ks.length;
 const A=cs.map(o=>aiPull(st,o,ks)),me=aiMine(st,ks),tot=A.reduce((a,b)=>a+b,0)+me,avg=(cs.reduce((a,o)=>a+pm(o),0)+mine)/(cs.length+1);
 const anyDry=cs.some(o=>o.dry>0)||me===0,myCamp=typeof rpOn==='function'&&rpOn();
 cs.forEach((o,i)=>{const ty=aiType(o),p=pm(o),sh=A[i]/Math.max(tot,1e-6);if(o.se==null)o.se=sh;const loss=sh/Math.max(o.se,1e-3)-1;o.se+=(sh-o.se)*.05;o.sh=sh;
  let aj=o.aj||0;const g=(mine-p)/vat;   /* negativo: sei più economico tu */
  const floor=-(lm+o.off-AIMIN),others=cs.filter(x=>x!==o&&!(x.dry>0)).map(pm).concat(me>0?[mine]:[]),mn=others.length?Math.min(...others):p;
  if(o.war>0){o.war--;aj+=((mine-.006-p)/vat)*.8*L;o.now=1;
   if(o.war===0||aj<=floor+.002){o.war=0;o.tr=21;aiLog(st,'🕊️ '+o.n+' smette la guerra dei prezzi: sta perdendo troppo','ok',1)}}
  else{
   aj*=.94;
   if(o.tr>0){o.tr--;aj*=.8}
   else if(ty==='disc'){if(p>mn-.004&&aj>floor*.55){aj+=clamp((mn-.006-p)/vat,-.012,0)*L;o.now=1}}
   else if(ty==='foll')aj+=.3*L*(avg-p)/vat;
   else if(ty==='aggr'){aj+=.12*L*(avg-p)/vat;if(g<-.012&&Math.random()<.10*L*clamp(-g/.02,.6,2.5)){o.war=rint(6,14);o.now=1;aiLog(st,'⚔️ '+o.n+' ti ha preso di mira: guerra dei prezzi','warn',1)}}
   else if(ty==='opp')aj+=(dw>=4?.007:dw===0?-.006:0)+(anyDry?.008:0);
   else if(ty==='prem'){aj+=.08*L*Math.max(0,g);if(!o.cmp&&loss<-.06&&Math.random()<.12*L){aiCamp(o,rnd(1.08,1.16),rint(14,35),'una campagna premi');aiLog(st,'🎁 '+o.n+' lancia '+o.cmp.why+' per riprendersi i clienti','warn',1)}}
   if(ty!=='disc'&&g>.015)aj+=.2*g;   /* se tu sali, c'è spazio per salire anche per loro */
  }
  if(myCamp&&!o.cmp&&!o.rk&&(ty==='prem'||ty==='aggr'||ty==='opp')&&Math.random()<.035*L){o.rk=1;aiCamp(o,rnd(1.05,1.12),rint(20,45),'una sua raccolta punti');aiLog(st,'🎁 '+o.n+' risponde alla tua raccolta punti con '+o.cmp.why,'warn',1)}
  if(!myCamp)o.rk=0;
  if(o.cmp){if(--o.cmp.d<=0)o.cmp=null}else if(Math.random()<.002*L){aiCamp(o,rnd(1.05,1.15),rint(10,30),['uno sconto con l\'app','lavaggio in omaggio','la riapertura dopo i lavori'][rint(0,2)]);aiLog(st,'📣 '+o.n+': '+o.cmp.why,'warn',1)}
  if(o.dry>0){if(--o.dry<=0)aiLog(st,'⛽ '+o.n+' ha di nuovo carburante','',0)}
  else if(Math.random()<(ty==='disc'?.004:.0015)*(eff('bas',st.cc,'dsl')>.02?4:1)){o.dry=rint(1,3);aiLog(st,'🚫 '+o.n+' è a secco: per qualche giorno i suoi clienti cercano altrove','ok',1)}
  o.aj=clamp(aj,floor,.045)});
 /* la zona cambia: chiusure e nuove aperture */
 if(cs.length>2&&Math.random()<.0008){const o=cs.slice().sort((a,b)=>a.sh-b.sh)[0];cs.splice(cs.indexOf(o),1);aiLog(st,'🔒 '+o.n+' chiude per sempre: meno concorrenza in zona','ok',1)}
 else if(cs.length<7&&Math.random()<.0008){const pool=brandsFor(st.cc),w=Math.random()<.4||!pool.length,b=w?Object.assign({},WHITE,{id:'white'}):pool[rint(0,pool.length-1)],a=Math.random()*6.28,d=rnd(.5,1.8)/111;
  const o={b:b.id,n:b.n,lat:st.lat+Math.sin(a)*d,lng:st.lng+Math.cos(a)*d/Math.cos(st.lat*Math.PI/180),off:rnd(-.012,.012)+(b.mk-.03)*.6,dev:{},px:{},aj:-.03};
  for(const k of GEN){o.dev[k]=rnd(-.008,.008);o.px[k]=compTarget(st.cc,k,o.off+o.dev[k]+o.aj)}aiCamp(o,1.15,30,'l\'apertura');cs.push(o);aiLog(st,'🆕 Apre '+b.n+' vicino a '+st.name+' con prezzi di lancio','warn',1);
  if(typeof refreshMapLayer==='function'&&TAB==='mappa')refreshMapLayer()}}
dailyComp=function(){for(const st of G.stations)aiStation(st)};

/* ---------- scheda mercato locale ---------- */
function aiCard(){const st=activeSt();if(!st||!st.comps.length)return'';const k=st.fuels.some(f=>cmpKey(f)==='b95')?'b95':'d',f=st.fuels.find(x=>cmpKey(x)===k),P=f?st.prices[f]:0;
 const rows=st.comps.slice().sort((a,b)=>a.px[k]-b.px[k]).map(o=>{const T=AIT[aiType(o)],s=[];if(o.dry>0)s.push('🚫 a secco');if(o.war>0)s.push('⚔️ in guerra con te');if(o.tr>0)s.push('🕊️ tregua');if(o.cmp)s.push('🎁 '+esc(o.cmp.why)+' ('+o.cmp.d+' g)');const g=(o.px[k]-P)*100;
  return`<tr><td>${T.ic} <b>${esc(o.n)}</b><br>${pumTag(o)}<br><small class="muted">${T.n}: ${T.d}</small></td><td class="r">${o.px[k].toFixed(3).replace('.',',')}<br><small class="${g<0?'neg':'pos'}">${g>0?'+':''}${g.toFixed(1).replace('.',',')} c</small></td><td class="r">${o.sh!=null?Math.round(o.sh*100)+'%':'—'}</td><td>${s.join('<br>')||'<span class="muted">normale</span>'}</td></tr>`}).join('');
 const tip=st.comps.some(o=>o.dry>0)?'Un concorrente è a secco: puoi alzare di 1–2 centesimi senza perdere quota.':st.comps.some(o=>o.war>0)?'C\'è una guerra dei prezzi. Chi ti attacca smette quando arriva al margine minimo: seguirlo costa, resistere con servizi e campagne spesso rende di più.':'';
 const lg=(st.ml||[]).slice(0,6).map(x=>`<li>${fmtDate(x.t)} · ${esc(x.m)}</li>`).join('');
 return card('Mercato locale: '+esc(st.name),`${tip?`<p><b>💡 ${tip}</b></p>`:''}<div class="scroll"><table class="tbl"><thead><tr><th>Concorrente</th><th class="r">${esc(finfo(k).n)}</th><th class="r">Quota</th><th>Cosa sta facendo</th></tr></thead><tbody>${rows}</tbody></table></div>${lg?`<h4>Ultime mosse</h4><ul class="news">${lg}</ul>`:''}<p class="muted">Scontro o convivenza dipendono da te: tagli di prezzo sopra 1,5 centesimi rischiano di far partire gli aggressivi.</p>`)}
{const b=PAN.day;PAN.day=()=>aiCard()+b()}
