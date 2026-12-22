/* ===== v2.5: normative per paese, raffinerie a unità, punti doppi, lotti aziendali ===== */
/* ---- normative ---- */
const REGD={stk:.05,bio:.0015,ev:0,insp:800};
const REGS={IT:{stk:.10,bio:.004,ev:8,insp:1800},FR:{stk:.08,bio:.005,ev:6,insp:2400},DE:{stk:.08,bio:.007,ev:6,insp:2600},ES:{stk:.07,bio:.003,ev:8,insp:1200},PT:{stk:.07,bio:.003,ev:8,insp:900},
 GB:{stk:.05,bio:.004,ev:0,insp:1500},NL:{stk:.07,bio:.006,ev:4,insp:2800},BE:{stk:.08,bio:.004,ev:6,insp:2000},CH:{stk:.07,bio:.002,ev:0,insp:3500},AT:{stk:.08,bio:.005,ev:6,insp:2200},PL:{stk:.06,bio:.002,ev:0,insp:700}};
const regOf=cc=>REGS[cc]||REGD;
const regCostL=(st,fam)=>(fam==='gas'||fam==='dsl')?regOf(st.cc).bio:0;
const regOp=st=>regOf(st.cc).insp*C[st.cc].pi/365;
function regFine(st,x,why){x=Math.round(x);G.cash-=x;G.fin.opex+=x;G.reg=G.reg||{fines:0,n:0,log:[]};G.reg.fines+=x;G.reg.n++;G.reg.log.unshift(fmtDate(G.t)+' · '+st.name+' · '+why+' · '+eur(x));G.reg.log.length=Math.min(G.reg.log.length,8);
 st.rep=clamp(st.rep-.3,0,100);if(!G.reg.last||G.t-G.reg.last>3*1440){note('⚖️ Multa a '+st.name+': '+why+' ('+eur(x)+')','warn');G.reg.last=G.t}}
function regDaily(){for(const st of G.stations){const r=regOf(st.cc),pi=C[st.cc].pi;
  for(const f of st.fuels){const tk=st.tanks[f];if(!tk||!tk.cap)continue;if(tk.vol<r.stk*tk.cap)regFine(st,90*pi*(1+(r.stk-tk.vol/tk.cap)*4),'scorta minima di sicurezza non rispettata ('+Math.round(r.stk*100)+'%)')}
  if(r.ev&&st.pumps>=r.ev&&!(st.ev>0))regFine(st,55*pi,'obbligo di colonnina di ricarica (≥'+r.ev+' pompe)');
  if(Math.random()<1/365&&st.clean<35)regFine(st,2500*pi,'ispezione: stazione sporca e non a norma')}}
{const dg=dailyGift;}
function regCard(){const ccs=[...new Set(G.stations.map(s=>s.cc))];
 const rows=ccs.map(cc=>{const r=regOf(cc),pi=C[cc].pi;return`<tr><td>${esc(C[cc].n)}</td><td class="r">${Math.round(r.stk*100)}%</td><td class="r">${(r.bio*100).toFixed(2).replace('.',',')} c/L</td><td class="r">${r.ev?'≥'+r.ev+' pompe':'—'}</td><td class="r">${eur(r.insp*pi)}/anno</td></tr>`}).join('');
 const g=G.reg||{fines:0,n:0,log:[]};
 return card('Normative del paese',`<p class="muted">Ogni paese impone regole: scorta minima nei serbatoi, quota di biocomponenti (costo in più al litro), colonnina obbligatoria per le stazioni grandi, ispezioni e costi di conformità. Le multe scattano ogni giorno in cui non le rispetti.</p>
 <div class="scroll"><table class="tbl"><thead><tr><th>Paese</th><th class="r">Scorta minima</th><th class="r">Biocomponenti</th><th class="r">Colonnina obbligatoria</th><th class="r">Ispezioni</th></tr></thead><tbody>${rows}</tbody></table></div>
 <p>Multe totali: <b>${eur(g.fines)}</b> (${g.n})</p>${g.log.length?'<ul>'+g.log.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':''}`)}
{const b=PAN.ana;PAN.ana=()=>regCard()+b()}

/* ---- raffinerie: unità ---- */
const RU=[['dist','Distillazione',.35,.08,.10,.012],['crk','Cracking',.25,.09,.12,.010],['hdt','Idrodesolforazione',.20,.07,.08,.008],['pwr','Utenze e caldaie',.20,.06,.06,.006]];
function refU(s){if(!s.u){const w=s.wear||0;s.u={};for(const u of RU)s.u[u[0]]=w}return s.u}
function refAvg(s){const u=refU(s);let a=0;for(const x of RU)a+=u[x[0]]*x[2];return a}
function refPre(s){const u=refU(s);s.fails=s.fails||0;
 if(s.down>0){s.down--;if(s.down<=0){s.down=0;
   if(s.turn){s.turn=0;for(const x of RU)u[x[0]]=3;note('🏭 '+s.name+': fermata generale conclusa, impianto come nuovo','ok')}
   else if(s.revU){u[s.revU]=3;note('🏭 '+s.name+': revisione completata ('+RU.find(x=>x[0]===s.revU)[1]+')','ok');s.revU=null}
   else{const k=s.failU||'dist';u[k]=Math.max(u[k]-30,35);s.failU=null;note('🏭 '+s.name+': riparazione completata, si riparte','ok')}}
  s.wear=refAvg(s);return true}
 for(const x of RU)u[x[0]]=Math.min(100,u[x[0]]+x[3]+x[4]*s.util);
 s.wear=refAvg(s);
 if(u.hdt>60){const x=s.capb*.1*(u.hdt-60)/40;G.cash-=x;G.fin.opex+=x}
 for(const x of RU){const w=u[x[0]];if(w>70&&Math.random()<(w-70)*.0022){s.down=x[0]==='dist'||x[0]==='pwr'?rint(5,12):rint(3,7);s.failU=x[0];s.fails++;const c=s.val*x[5];G.cash-=c;G.fin.other-=c;
   note('🚨 Guasto a '+x[1].toLowerCase()+' in '+s.name+': ferma '+s.down+' giorni · riparazione '+eurM(c),'warn');return true}}
 return false}
function refEff(s){const u=refU(s),f=w=>Math.max(0,(w-55)/45);return Math.max(.6,1-.3*f(u.dist)-.15*f(u.crk)-.1*f(u.pwr))}
function refMaint(s){const u=refU(s),w=Math.round(s.wear||0),cost=s.val*.025,st=s.down>0?(s.turn?'🔧 Fermata generale: '+s.down+' giorni':s.revU?'🔧 Revisione unità: '+s.down+' giorni':'🚨 Ferma per guasto: '+s.down+' giorni'):'In funzione';
 const rows=RU.map(x=>{const v=Math.round(u[x[0]]);return`<tr><td>${x[1]}</td><td style="width:40%"><div class="pbar"><i style="width:${v}%"></i></div></td><td class="r">${v}%</td><td class="r"><button class="btn xs" data-a="refrev" data-id="${s.id}" data-u="${x[0]}" ${s.down>0||G.cash<s.val*x[5]*.8?'disabled':''}>Revisione ${eurM(s.val*x[5]*.8)}</button></td></tr>`}).join('');
 return`<h4>Manutenzione per unità</h4><div class="scroll"><table class="tbl"><tbody>${rows}</tbody></table></div>
 <p class="muted">Usura media ${w}% · ${st}${refEff(s)<.995&&!s.down?' · resa ridotta del '+Math.round((1-refEff(s))*100)+'%':''} · guasti totali ${s.fails||0}. La distillazione limita la resa, il cracking e le utenze la riducono, l'idrodesolforazione consuma più energia. Una revisione ferma l'impianto 3 giorni.</p>
 <button class="btn sm" data-a="refturn" data-id="${s.id}" ${s.down>0||G.cash<cost?'disabled':''}>Fermata generale (10 giorni, tutto come nuovo) · ${eurM(cost)}</button>`}
ACT.refrev=el=>{const s=G.sites.find(x=>x.id===el.dataset.id);if(!s)return;const x=RU.find(y=>y[0]===el.dataset.u),c=s.val*x[5]*.8;if(s.down>0||G.cash<c)return;
 G.cash-=c;G.fin.opex+=c;s.down=3;s.revU=x[0];s.turn=0;renderMain()};

/* ---- punti doppi e lotti aziendali ---- */
const promoPts=st=>prmOn(st,hourOf(G.t)).some(p=>p.type==='pts')?1.7:1;
function gcLot(){const g=gcInit(),n=+(($('#gclotn')||{}).value)||100,dy=dayOf(G.t);
 if(g.lotD!=null&&dy-g.lotD<30){toast('Un lotto aziendale al mese','warn');return}
 const v=n*g.face,cash=v*.94;G.cash+=cash;g.liab+=v;g.sold+=n;g.cash+=cash;g.lotD=dy;g.lots=(g.lots||0)+1;toast('Lotto aziendale venduto: '+eur(cash),'ok');renderMain()}
ACT.gclot=gcLot;
