/* ===== v2.4: difficoltà, carte regalo, promozioni, cambio insegna verso concorrenti ===== */
const DIF={easy:{n:'Facile',dem:1,op:1,cost:.022,shop:1,d:'Margini generosi, costi ridotti: per imparare.'},
 normal:{n:'Normale',dem:.82,op:1.2,cost:.042,shop:.86,d:'Economia realistica: una stazione rende bene ma non fa miracoli.'},
 hard:{n:'Duro',dem:.72,op:1.4,cost:.07,shop:.78,d:'Margini sottili, costi alti, concorrenza spietata.'}};
const difP=()=>DIF[G.diff]||DIF.normal;
const difDem=()=>difP().dem,difOp=()=>difP().op,difCostL=()=>difP().cost,difShop=()=>difP().shop;
function difCard(){const cur=G.diff||'normal';
 return card('Livello di difficoltà',`<p class="muted">Cambia domanda, costi di gestione, costo del carburante al litro e margini del negozio. Si può cambiare in ogni momento.</p>
 <div class="row wrap"><select data-ch="gdiff">${opt(Object.keys(DIF).map(k=>[k,DIF[k].n]),cur)}</select></div>
 <p class="muted">${esc(DIF[cur].d)} Domanda ×${DIF[cur].dem} · costi ×${DIF[cur].op} · costo carburante +${(DIF[cur].cost*100).toFixed(1).replace('.',',')} c/L · negozio ×${DIF[cur].shop}</p>`)}
CHG.gdiff=el=>{G.diff=el.value;for(const st of G.stations)stRates(st);toast('Difficoltà: '+DIF[G.diff].n,'ok');renderMain()};
{const b=PAN.ana;PAN.ana=()=>difCard()+b()}

/* ---- carte regalo ---- */
const gcInit=()=>{G.gc=G.gc||{on:0,face:50,bonus:0,sold:0,red:0,exp:0,liab:0,cash:0}; return G.gc};
const giftLiab=()=>G.gc?G.gc.liab:0;
function dailyGift(){_prmDay();for(const st of G.stations){if(prmOn(st).some(p=>p.type==='pts')){const c=.004*((st.last||{}).rev||0);G.cash-=c;G.fin.opex+=c}}const g=G.gc;if(!g)return;const m=dateOf(G.t).getUTCMonth(),sea=m===11?3:m===1||m===4?1.5:m===10?1.4:1;
 if(g.on)for(const st of G.stations){const d=st.last||{served:150},pi=C[st.cc].pi,n=pois(clamp(.5*(d.served||0)/250*sea*(1+g.bonus/40)*(.7+.6*clamp(st.rep/100,0,1)),0,14));
  if(n>0){const v=n*g.face;G.cash+=v;g.liab+=v*(1+g.bonus/100);g.sold+=n;g.cash+=v}}
 if(g.liab>1){const r=g.liab*.022,rev=r/1.2,cogs=rev*.86;g.liab-=r;g.red+=r;G.fin.rev+=rev;G.fin.cogs+=cogs;
  const ex=g.liab*.0006;g.liab-=ex;g.exp+=ex;G.fin.rev+=ex/1.2}}
function gcCard(){const g=gcInit();
 return card('Carte regalo',`<p class="muted">Vendi buoni da spendere in stazione: incassi subito (cassa), ma finché non vengono usati sono un debito verso i clienti. Chi li usa spesso spende di più nel negozio; una piccola parte non viene mai spesa. A dicembre le vendite triplicano. Con un bonus (es. paghi 50, ricevi 55) vendi di più ma regali valore.</p>
 <div class="row wrap"><label><input type="checkbox" ${g.on?'checked':''} data-ch="gcon"> Vendi carte regalo</label><label>Taglio</label><select data-ch="gcface">${opt([[25,'25 €'],[50,'50 €'],[100,'100 €']],g.face)}</select><label>Bonus %</label>${numIn(g.bonus,'gcbon',{s:1,w:4})}</div>
 <div class="row wrap"><label>Lotto aziendale (−6%)</label><select id="gclotn">${opt([[50,'50 carte'],[200,'200 carte'],[500,'500 carte']],200)}</select><button class="btn sm" data-a="gclot">Vendi lotto</button><span class="muted">Aziende comprano carte in blocco: cassa subito, un lotto al mese.</span></div>
 <p>Carte vendute: <b>${g.sold}</b> · incassato <b>${eur(g.cash)}</b> · già usato <b>${eur(g.red)}</b> · scaduto <b>${eur(g.exp)}</b> · <b>da onorare ${eur(g.liab)}</b></p>`)}
CHG.gcon=el=>{gcInit().on=el.checked?1:0;renderMain()};CHG.gcface=el=>{gcInit().face=+el.value;renderMain()};CHG.gcbon=el=>{gcInit().bonus=clamp(+el.value||0,0,30);renderMain()};

/* ---- promozioni a tempo ---- */
const PRM_T={fuel:'Sconto carburante (c/L)',shop:'Sconto negozio (%)',pts:'Punti doppi (fedeltà)'};
let PRMF={type:'fuel',val:4,days:7,h1:0,h2:24,all:1};
const prmList=()=>(G.promos=G.promos||[]);
const prmOn=(st,h)=>{const dy=dayOf(G.t);return prmList().filter(p=>dy>=p.s&&dy<p.e&&(p.all||p.st===st.id)&&(h==null||(h>=p.h1&&h<p.h2)))};
const promoFd=(st,fam,L)=>{if(fam!=='gas'&&fam!=='dsl')return 0;let d=0;for(const p of prmOn(st,hourOf(G.t)))if(p.type==='fuel')d+=p.val/100;return d*L};
const promoSd=st=>{let d=0;for(const p of prmOn(st,hourOf(G.t)))if(p.type==='shop')d+=p.val/100;return Math.min(d,.6)};
const promoSb=st=>{let d=0;for(const p of prmOn(st,hourOf(G.t)))if(p.type==='shop')d+=p.val/100;return 1+Math.min(d*1.6,.8)};
const promoDem=(st,h)=>{let d=0;for(const p of prmOn(st,h))if(p.type==='fuel')d+=p.val/100;return 1+Math.min(d*4,.45)};
function prmCard(){const L=prmList(),dy=dayOf(G.t),pi=C[(activeSt()||{cc:'IT'}).cc].pi;
 const rows=L.filter(p=>p.e>dy).map((p,i)=>`<tr><td>${p.type==='fuel'?'Carburante −'+p.val+' c/L':p.type==='pts'?'Punti doppi':'Negozio −'+p.val+'%'}</td><td>${p.h1}–${p.h2} h</td><td>${p.all?'tutta la rete':esc((G.stations.find(s=>s.id===p.st)||{name:'?'}).name)}</td><td>${p.s>dy?'dal giorno +'+(p.s-dy):'ancora '+(p.e-dy)+' g'}</td><td><button class="btn xs" data-a="prmdel" data-i="${G.promos.indexOf(p)}">Annulla</button></td></tr>`).join('');
 const f=PRMF,cost=Math.round((120+45*f.days)*pi);
 return card('Promozioni a tempo',`<p class="muted">Lancia uno sconto per alcuni giorni (anche solo in certe ore, tipo happy hour): attira più clienti ma riduce il margine. Una campagna costa in pubblicità e dà un po' di reputazione.</p>
 <div class="row wrap"><select data-ch="prmt">${opt(Object.keys(PRM_T).map(k=>[k,PRM_T[k]]),f.type)}</select>${f.type==='pts'?'':`<label>Sconto</label>${numIn(f.val,'prmv',{s:1,w:4})}`}<label>Giorni</label>${numIn(f.days,'prmd',{s:1,w:4})}<label>Dalle</label>${numIn(f.h1,'prmh1',{s:1,w:4})}<label>alle</label>${numIn(f.h2,'prmh2',{s:1,w:4})}
 ${G.mode==='magnate'?`<label><input type="checkbox" ${f.all?'checked':''} data-ch="prmall"> Tutta la rete</label>`:''}<button class="btn pri sm" data-a="prmgo">Lancia (${eur(cost)})</button></div>
 ${rows?`<div class="scroll"><table class="tbl"><thead><tr><th>Promozione</th><th>Ore</th><th>Dove</th><th>Stato</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`:'<p class="muted">Nessuna promozione attiva.</p>'}`)}
CHG.prmt=el=>{PRMF.type=el.value;PRMF.val=el.value==='fuel'?4:el.value==='pts'?2:15;renderMain()};
CHG.prmv=el=>{PRMF.val=clamp(+el.value||1,1,PRMF.type==='fuel'?15:50)};
CHG.prmd=el=>{PRMF.days=clamp(Math.round(+el.value)||1,1,30);renderMain()};
CHG.prmh1=el=>{PRMF.h1=clamp(Math.round(+el.value)||0,0,23);if(PRMF.h2<=PRMF.h1)PRMF.h2=PRMF.h1+1;renderMain()};
CHG.prmh2=el=>{PRMF.h2=clamp(Math.round(+el.value)||24,1,24);if(PRMF.h1>=PRMF.h2)PRMF.h1=PRMF.h2-1;renderMain()};
CHG.prmall=el=>{PRMF.all=el.checked?1:0;renderMain()};
ACT.prmgo=()=>{const st=activeSt(),f=PRMF,all=G.mode==='magnate'?f.all:0;if(f.type==='pts'&&!lpProg(st)){toast('I punti doppi valgono solo con un programma fedeltà attivo: crealo qui sopra, oppure lancia una raccolta punti','warn');return}if(prmList().filter(p=>p.e>dayOf(G.t)).length>=5){toast('Massimo 5 promozioni attive','warn');return}
 const cost=Math.round((120+45*f.days)*C[st.cc].pi);if(!spend(cost,st))return;
 G.promos.push({type:f.type,val:f.val,s:dayOf(G.t),e:dayOf(G.t)+f.days,h1:f.h1,h2:f.h2,all:all?1:0,st:st.id});
 for(const s of G.stations)stRates(s);toast('Promozione lanciata','ok');renderMain()};
ACT.prmdel=el=>{const i=+el.dataset.i;if(G.promos&&G.promos[i])G.promos.splice(i,1);for(const s of G.stations)stRates(s);renderMain()};
{const b=PAN.loy;PAN.loy=()=>b()+gcCard()+prmCard()}
/* reputazione e pulizia promozioni scadute */
const _prmDay=()=>{if(!G.promos)return;const dy=dayOf(G.t);G.promos=G.promos.filter(p=>p.e>dy-1);for(const st of G.stations)if(prmOn(st).some(p=>p.type==='fuel'||p.type==='shop'))st.rep=clamp(st.rep+.15,0,100)};

/* ---- cambio insegna verso marchi dei concorrenti (magnate) ---- */
function mBrandCard(st){const p=C[st.cc].pi,cur=st.brand,bl=brandsFor(st.cc),nm=cur==='white'?'Pompa bianca':cur==='own'?'il tuo marchio':(BR[cur]||{n:cur}).n;
 const opts=[['own','Il tuo marchio'],['white','Pompa bianca']].concat(bl.map(b=>[b.id,b.n+' (affiliazione)']));
 return card('Insegna della stazione',`<p class="muted">Ora la stazione espone: <b>${esc(nm)}</b>. <b>Pompa bianca</b>: compri liberamente sul mercato ma non hai richiamo di marchio. <b>Marchio di un concorrente</b> (affiliazione): rifornimento a contratto con un margine al fornitore, fascia di prezzo imposta dal marchio e il suo richiamo; il tuo marchio sparisce da questa stazione. Cambiare costa ${eur(25000*p)} (affiliazione ${eur(40000*p)}).</p>
 <div class="row wrap"><select id="mrb">${opt(opts,cur)}</select><button class="btn sm" data-a="mrebrand">Cambia insegna</button></div>`)}
ACT.mrebrand=()=>{const st=activeSt(),b=$('#mrb').value;if(b===st.brand)return;const aff=b!=='own'&&b!=='white';
 if(!spend((aff?40000:25000)*C[st.cc].pi,st))return;st.brand=b;
 if(typeof clampPx==='function')for(const f of st.fuels)st.prices[f]=Math.round(clampPx(st,f,st.prices[f])*1000)/1000;
 stRates(st);toast('Insegna cambiata: '+brandObj(st).n,'ok');renderMain()};
