/* ===== ext9: insegna delle stazioni del magnate, carburante premium personalizzato del benzinaio ===== */

/* ---------- magnate: insegna della stazione (marchio tuo o pompa bianca) ---------- */
function mBrandCard(st){const p=C[st.cc].pi,cost=25000*p;
 return card('Insegna della stazione',`<p class="muted">Ora la stazione espone: <b>${st.brand==='white'?'Pompa bianca':'il tuo marchio'}</b>. Con la <b>pompa bianca</b> acquisti da fornitori e trader del paese (prezzi di mercato), ma perdi il richiamo del tuo marchio. Con il <b>tuo marchio</b> ti rifornisci dai tuoi depositi e raffinerie. Cambio: ${eurM(cost)}.</p>
 <div class="row wrap"><select id="mrb">${opt([['own','Il tuo marchio'],['white','Pompa bianca']],st.brand==='white'?'white':'own')}</select><button class="btn sm" data-a="mrebrand">Cambia insegna</button></div>`)}
ACT.mrebrand=()=>{const st=activeSt(),b=$('#mrb').value;if(b===st.brand)return;if(!spend(25000*C[st.cc].pi,st))return;st.brand=b;stRates(st);toast(b==='white'?'Stazione passata a pompa bianca':'Stazione col tuo marchio','ok');renderMain()};

/* ---------- benzinaio: crea il tuo carburante premium (con additivi) ---------- */
let SXF={fam:'gas',name:'',col:'#ff4fa3',add:{}};
function sxPreview(){const f=SXF.fam,P=f==='gas'?{ron:SXF.base==='add'?95:98,bz:.5,cn:0}:{cn:SXF.base==='add'?51:55,ron:0,bz:0};let ac=0;for(const a in SXF.add)if(ADD[a])ac+=(SXF.add[a]||0)*ADD[a].c;
 return{Q:qualityScore(f,P,SXF.add),ac,P}}
function sxCard(st){
 const f=SXF.fam,adds=Object.keys(ADD).filter(a=>ADD[a].fams.includes(f)),pv=sxPreview(),mine=G.products.filter(p=>p.cx&&p.sx),p=C[st.cc].pi;
 const sl=adds.map(a=>`<div class="sl"><label>${esc(ADD[a].n)} <b>${SXF.add[a]||0} ppm</b></label><input type="range" min="0" max="${ADD[a].max}" step="${Math.max(1,Math.round(ADD[a].max/60))}" value="${SXF.add[a]||0}" data-nokeep data-ch="sxadd" data-k="${a}"></div>`).join('');
 return card('Il tuo carburante premium',`<p class="muted">Crea una miscela premium con un tuo nome partendo da una base standard (98 ottani o cetano 55) e i tuoi additivi. Più additivi, più qualità e richiamo, ma il fornitore ti addebita il costo. Poi la aggiungi alla stazione dalla sezione «Aggiungi un carburante» qui sopra. Creazione: ${eurM(8000*p)}.</p>
 <div class="row wrap"><input id="sxn" maxlength="22" placeholder="Nome, es. Titan 100" value="${esc(SXF.name)}" data-nokeep data-ch="sxname"><select data-ch="sxfam">${opt([['gas','Benzina'],['dsl','Diesel']],f)}</select><select data-ch="sxbase">${opt([['std',f==='gas'?'Base 98 ottani':'Base cetano 55'],['add',f==='gas'?'Base 95 ottani + additivi':'Base cetano 51 + additivi']],SXF.base||'std')}</select><input type="color" value="${SXF.col}" data-nokeep data-ch="sxcol"></div>
 ${sl}<p class="muted">Qualità percepita ${Math.round(pv.Q*100)}/100 · costo degli additivi ${pv.ac.toFixed(4).replace('.',',')} €/L</p>
 <button class="btn pri sm" data-a="sxmake">Crea il carburante</button>
 ${mine.length?'<h4>I tuoi carburanti</h4><ul>'+mine.map(x=>`<li>${esc(x.n)} · qualità ${Math.round(x.Q*100)}/100 · ${x.fam==='gas'?'benzina':'diesel'}</li>`).join('')+'</ul>':''}`)}
CHG.sxname=el=>{SXF.name=el.value};CHG.sxcol=el=>{SXF.col=el.value};
CHG.sxfam=el=>{SXF.fam=el.value;SXF.add={};renderMain()};
CHG.sxadd=el=>{SXF.add[el.dataset.k]=+el.value;const n=$('#sxn');if(n)SXF.name=n.value;renderMain()};
document.addEventListener('input',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.ch==='sxadd'){const l=t.parentElement.querySelector('b');if(l)l.textContent=t.value+' ppm'}});
ACT.sxmake=()=>{const st=activeSt(),n=($('#sxn')||{}).value||SXF.name;SXF.name=n;
 if(!n||n.trim().length<2){toast('Dai un nome al carburante','warn');return}
 if(SXF.base==='add'&&!premAdd(SXF.fam,SXF.add)){toast(SXF.fam==='gas'?'Un premium a 95 ottani richiede detergente ≥200 ppm e anti-depositi ≥100 (o antiattrito ≥60)':'Un premium a cetano 51 richiede detergente ≥200 ppm e lubrificante ≥100','warn');return}
 if(!spend(8000*C[st.cc].pi,st,0))return;
 const pv=sxPreview(),f=SXF.fam,P=f==='gas'?{ron:SXF.base==='add'?95:98,bz:.5,cn:0,s:5,d:745,eth:10,ox:3.4,rvp:55,fame:0,hvo:0}:{cn:SXF.base==='add'?51:55,s:5,ron:0,bz:0,d:835,eth:0,ox:0,rvp:0,fame:5,hvo:0};
 const p={id:'cx'+(G.nid++),cx:1,sx:1,u:'L',prem:0,created:G.t,n:n.trim(),fam:f,tier:'prem',col:SXF.col,rec:{},add:Object.assign({},SXF.add),P,Q:pv.Q,addCost:pv.ac+.01,ref:st.cc,spec:f==='gas'?'EN 228':'EN 590',logo:null};
 G.products.push(p);toast('Carburante «'+p.n+'» creato: aggiungilo alla stazione','ok');SXF={fam:f,name:'',col:SXF.col,add:{}};renderMain()};
{const b=PAN.serv;PAN.serv=()=>b()+(G.mode==='station'?sxCard(activeSt()):mBrandCard(activeSt()))}
