/* ===== v3.3: idrogeno, B10, controlli qualità, statistiche, prezzi reali MIMIT, diagnostica rete ===== */
function h2Install(st){const c=180000*C[st.cc].pi;if(!spend(c,st)){toast('Per l\'idrogeno serve un compressore a 700 bar: '+eurM(c),'warn');return false}toast('Compressore idrogeno installato ('+eurM(c)+')','ok');return true}

/* ---- controlli di qualità a campione ---- */
function inspDaily(){G.insp=G.insp||{n:0,ok:0,bad:0,fines:0};
 for(const st of G.stations){if(!st.fuels||!st.fuels.length||Math.random()>1/45)continue;G.insp.n++;const bad=[];
  for(const f of st.fuels){const fi=finfo(f);
   if(fi.cx){let P=fi.P;if(!fi.sx&&fi.rec&&typeof evalRecipe==='function')P=evalRecipe(fi.fam,fi.rec,fi.add,st.cc);if(P){const sp=specCheck(fi.fam,P,fi.tier,fi.add);if(!sp.ok)bad.push(fi.n+': '+sp.issues[0])}}
   else if(typeof spec95On==='function'&&spec95On(st,f)&&!spec95Legit(st,f))bad.push(fuelName(st,f)+': premium senza additivazione sufficiente');
   else if(f==='b100'&&adLvl(st,f)<2&&Math.random()<.5)bad.push('Benzina 100 non additivata come dichiarato')}
  if(bad.length){const x=Math.round((1800+900*bad.length)*C[st.cc].pi);G.insp.bad++;G.insp.fines+=x;regFine(st,x,'controllo qualità: '+bad[0]);st.rep=clamp(st.rep-1.5,0,100)}
  else{G.insp.ok++;G.insp.last=G.t;st.rep=clamp(st.rep+.4,0,100);note('🔬 Controllo qualità a '+st.name+': campioni conformi','ok')}}}

/* ---- statistiche ---- */
function seasonKey(ds){const m=+ds.slice(5,7);return m===12||m<=2?'Inverno':m<=5?'Primavera':m<=8?'Estate':'Autunno'}
function statChart(series,labels){const W=620,H=190,pl=46,pb=22,pt=8,pr=8,n=labels.length;if(n<2)return'<p class="muted">Servono almeno due giorni di dati.</p>';
 let mx=0,mn=0;for(const s of series)for(const v of s.v){mx=Math.max(mx,v);mn=Math.min(mn,v)}if(mx===mn)mx=mn+1;const X=i=>pl+(W-pl-pr)*i/(n-1),Y=v=>pt+(H-pt-pb)*(1-(v-mn)/(mx-mn));
 let g='';for(let k=0;k<=3;k++){const v=mn+(mx-mn)*k/3,y=Y(v);g+=`<line x1="${pl}" x2="${W-pr}" y1="${y}" y2="${y}" stroke="currentColor" opacity=".12"/><text x="${pl-5}" y="${y+3}" text-anchor="end" font-size="9" fill="currentColor" opacity=".6">${Math.round(v).toLocaleString('it-IT')}</text>`}
 const ls=series.map(s=>`<polyline fill="none" stroke="${s.c}" stroke-width="2" stroke-linejoin="round" points="${s.v.map((v,i)=>X(i).toFixed(1)+','+Y(v).toFixed(1)).join(' ')}"/>`).join('');
 return`<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;max-width:100%"><g>${g}</g>${ls}<text x="${pl}" y="${H-6}" font-size="9" fill="currentColor" opacity=".6">${labels[0]}</text><text x="${W-pr}" y="${H-6}" text-anchor="end" font-size="9" fill="currentColor" opacity=".6">${labels[n-1]}</text></svg>
 <div class="row wrap" style="gap:.8rem">${series.map(s=>`<span style="white-space:nowrap"><i style="display:inline-block;width:.8rem;height:.25rem;background:${s.c};vertical-align:middle;border-radius:2px"></i> ${esc(s.n)}</span>`).join('')}</div>`}
function statsCard(){const R=(G.rep||[]).slice(-90);if(R.length<3)return card('Statistiche',`<p class="muted">Le statistiche compaiono dopo qualche giorno di gioco.</p>`);
 const tot={};for(const d of R)for(const f in d.mgf||{}){tot[f]=(tot[f]||0)+d.mgf[f]}
 const fu=Object.keys(tot).sort((a,b)=>tot[b]-tot[a]).slice(0,5),sm=(a,k)=>{const o=[];for(let i=0;i<a.length;i++){let s=0,c=0;for(let j=Math.max(0,i-k+1);j<=i;j++){s+=a[j];c++}o.push(s/c)}return o};
 const ser=fu.map(f=>({n:fuelName(null,f),c:finfo(f).col,v:sm(R.map(d=>(d.mgf||{})[f]||0),7)})),labels=R.map(d=>d.d.slice(5).replace('-','/'));
 const R30=R.slice(-30),rows=fu.map(f=>{let L=0,m=0;for(const d of R30){L+=(d.L||{})[f]||0;m+=(d.mgf||{})[f]||0}return`<tr><td>${esc(fuelName(null,f))}</td><td class="r">${num(L)}</td><td class="r">${eurM(m)}</td><td class="r">${L?(m/L*100).toFixed(1).replace('.',','):'—'} c/L</td></tr>`}).join('');
 const S={};for(const d of(G.rep||[]).slice(-365)){const k=seasonKey(d.d),s=S[k]=S[k]||{n:0,L:0,mg:0,sh:0,kwh:0};s.n++;for(const f in d.L)s.L+=d.L[f];s.mg+=d.rev-d.cogs;s.sh+=d.shopM||0;s.kwh+=d.kwh||0}
 const srows=['Inverno','Primavera','Estate','Autunno'].filter(k=>S[k]).map(k=>{const s=S[k];return`<tr><td>${k}</td><td class="r">${num(s.L/s.n)}</td><td class="r">${eurM((s.mg+s.sh)/s.n)}</td><td class="r">${eurM(s.sh/s.n)}</td><td class="r">${num(s.kwh/s.n)}</td><td class="r">${s.n}</td></tr>`}).join('');
 const I=G.insp||{n:0,ok:0,bad:0,fines:0};
 return card('Statistiche · margine per carburante (media mobile 7 giorni, € al giorno)',statChart(ser,labels)+`<h4>Ultimi 30 giorni</h4><div class="scroll"><table class="tbl"><thead><tr><th>Carburante</th><th class="r">Litri</th><th class="r">Margine</th><th class="r">Margine/L</th></tr></thead><tbody>${rows}</tbody></table></div>
 <h4>Per stagione (media al giorno)</h4><div class="scroll"><table class="tbl"><thead><tr><th>Stagione</th><th class="r">Litri</th><th class="r">Margine totale</th><th class="r">di cui negozio</th><th class="r">kWh</th><th class="r">Giorni</th></tr></thead><tbody>${srows}</tbody></table></div>
 <p class="muted">Controlli qualità: <b>${I.n}</b> (conformi ${I.ok}, non conformi ${I.bad}, multe ${eurM(I.fines)}).</p>`)}
{const b=PAN.ana;PAN.ana=()=>statsCard()+b()}

/* ---- prezzi reali Italia (open data MIMIT, importati da CSV) ---- */
const MM={list:null,date:'',msg:''};
const MMURL=['https://www.mimit.gov.it/images/exportCSV/anagrafica_impianti_attivi.csv','https://www.mimit.gov.it/images/exportCSV/prezzo_alle_8.csv'];
function mmFuel(desc){const d=String(desc||'').toLowerCase();if(/gpl|metano|gnl|gnc|elettric|idrogeno|adblue|lubrif/.test(d))return null;
 if(/blue\s*diesel|diesel\s*\+|diesel\s*plus|v-?power\s*diesel|hi-?q|premium|supreme\s*diesel|excellium\s*diesel|ultimate\s*diesel|diesel\s*extra|e-?diesel|diesel\s*max/.test(d))return'dp';
 if(/hvo|xtl|bio/.test(d))return null;if(/gasolio|diesel/.test(d))return'd';
 if(/100/.test(d))return'b100';if(/blu[e]?\s*super|v-?power|hiperformance|supreme|98|plus|excellium|ultimate|super\s*\+|extra|top/.test(d))return'b98';if(/benzina|super/.test(d))return'b95';return null}
const mmNum=s=>{const v=parseFloat(String(s).replace(',','.'));return isFinite(v)?v:NaN};
function mmCsv(txt){const L=txt.split(/\r?\n/).filter(l=>l.trim());const R=L.map(l=>l.split(l.includes('|')?'|':';').map(c=>c.trim().replace(/^"|"$/g,'')));const h=R.findIndex(r=>r.some(c=>/id\s*impianto/i.test(c)));return{head:h>=0?R[h].map(c=>c.toLowerCase().replace(/[^a-z]/g,'')):null,rows:R.slice(h>=0?h+1:0),first:R[0]&&R[0].join(' ')}}
function mmBuild(texts){let reg=null,prz=null,date='';
 for(const t of texts){const c=mmCsv(t);const H=c.head;const isReg=H?H.includes('latitudine'):(c.rows[0]||[]).length>=9,isPrz=H?H.includes('prezzo'):(c.rows[0]||[]).length>=3&&(c.rows[0]||[]).length<=6;
  if(c.first&&/estrazione/i.test(c.first)&&!date)date=c.first.replace(/^.*?(\d{4}-\d{2}-\d{2}|\d{2}[\/-]\d{2}[\/-]\d{4}).*$/,'$1');
  const ix=(n,d)=>H&&H.indexOf(n)>=0?H.indexOf(n):d;
  if(isReg&&!reg){const a={id:ix('idimpianto',0),bf:ix('bandiera',2),tp:ix('tipoimpianto',3),nm:ix('nomeimpianto',4),ad:ix('indirizzo',5),co:ix('comune',6),la:ix('latitudine',8),lo:ix('longitudine',9)};reg=new Map();
   for(const r of c.rows){const la=mmNum(r[H&&r.length>H.length?r.length-2:a.la]),lo=mmNum(r[H&&r.length>H.length?r.length-1:a.lo]);if(!(la>35&&la<48&&lo>6&&lo<19))continue;reg.set(r[a.id],{la,lo,b:r[a.bf]||'',tp:r[a.tp]||'',nm:r[a.nm]||'',ad:[r[a.ad],r[a.co]].filter(Boolean).join(', ')})}}
  else if(isPrz&&!prz){const a={id:ix('idimpianto',0),ds:ix('desccarburante',1),pr:ix('prezzo',2),sf:ix('isself',3)};prz=new Map();
   for(const r of c.rows){const k=mmFuel(r[a.ds]);if(!k)continue;const p=mmNum(r[a.pr]);if(!(p>.8&&p<4))continue;const self=String(r[a.sf])==='1';let o=prz.get(r[a.id]);if(!o)prz.set(r[a.id],o={});const cur=o[k];if(!cur||(self&&!cur.s)||(self===!!cur.s&&p<cur.p))o[k]={p,s:self}}}}
 if(!reg||!prz)return null;const out=[];
 for(const[id,s]of reg){const pz=prz.get(id);if(!pz)continue;const rp={};for(const k in pz)rp[k]=pz[k].p;const bo=osmBrand({brand:s.b});out.push({id:'m'+id,name:s.nm||s.b||'Distributore',brand:bo?bo.n:s.b,bo,bc:bo?bo.c:'#8896a6',lat:s.la,lng:s.lo,cc:'IT',hwy:/autostrad/i.test(s.tp),addr:s.ad,rp})}
 return{list:out,date}}
function mmApply(r){MM.list=r.list;MM.date=r.date;EU.list=(EU.list||[]).filter(x=>x.cc!=='IT').concat(MM.list);EU.box=null;try{localStorage.setItem('bs_mimit',JSON.stringify({d:MM.date,l:MM.list.map(x=>[x.id,x.lat,x.lng,x.brand,x.name,x.hwy?1:0,x.addr,x.rp])}))}catch(e){}
 if(typeof osmLoad==='function')osmLoad();mmStatus('✅ Prezzi reali caricati: '+MM.list.length+' impianti italiani'+(MM.date?' ('+MM.date+')':'')+'. Zoom 9+ su una città italiana per vederli.')}
function mmRestore(){try{const j=JSON.parse(localStorage.getItem('bs_mimit')||'null');if(j&&j.l&&j.l.length){MM.date=j.d||'';MM.list=j.l.map(a=>{const bo=osmBrand({brand:a[3]});return{id:a[0],name:a[4],brand:a[3],bo,bc:bo?bo.c:'#8896a6',lat:a[1],lng:a[2],cc:'IT',hwy:!!a[5],addr:a[6],rp:a[7]}});EU.list=(EU.list||[]).filter(x=>x.cc!=='IT').concat(MM.list)}}catch(e){}}
mmRestore();
function mmStatus(t){MM.msg=t;const e=$('#mmst');if(e)e.textContent=t}
async function mmRead(files){try{const T=[];for(const f of files)T.push(await f.text());const r=mmBuild(T);if(!r||!r.list.length){mmStatus('❌ File non riconosciuti: servono sia l\'anagrafica impianti sia il file dei prezzi (CSV con separatore ;). Selezionali insieme.');return}mmApply(r)}catch(e){mmStatus('❌ Errore di lettura: '+(e&&e.message||e))}}
ACT.mmfetch=async()=>{mmStatus('Provo a scaricare i file dal ministero…');try{const T=[];for(const u of MMURL){const r=await fetch(u);if(!r.ok)throw new Error('HTTP '+r.status);T.push(await r.text())}const r=mmBuild(T);if(!r||!r.list.length)throw new Error('formato non riconosciuto');mmApply(r)}catch(e){mmStatus('❌ Download diretto non riuscito ('+(e&&e.message||'bloccato dal browser')+'). Scarica i due CSV dalla pagina del ministero e importali con il pulsante qui sotto.')}};
ACT.mmclear=()=>{MM.list=null;try{localStorage.removeItem('bs_mimit')}catch(e){}EU.list=(EU.list||[]).filter(x=>x.cc!=='IT');EU.box=null;if(typeof osmLoad==='function')osmLoad();mmStatus('Prezzi reali rimossi: tornano le stime.')};
document.addEventListener('change',e=>{const t=e.target;if(t&&t.id==='mmfile'&&t.files&&t.files.length)mmRead([...t.files])});

/* ---- diagnostica rete ---- */
const NT=[['Overpass (distributori reali)','https://overpass-api.de/api/status'],['Overpass alternativo','https://overpass.private.coffee/api/status'],['Mappa Esri','https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/5/17/11'],['Mappa OpenStreetMap','https://tile.openstreetmap.org/5/17/11.png'],['Ministero (CSV prezzi)',MMURL[1]]];
ACT.nettest=async()=>{const o=$('#nettest');if(!o)return;o.innerHTML='<p class="muted">Test in corso…</p>';const res=await Promise.all(NT.map(async([n,u])=>{const t0=performance.now();try{const c=new AbortController(),to=setTimeout(()=>c.abort(),9000);await fetch(u,{mode:'no-cors',signal:c.signal,cache:'no-store'});clearTimeout(to);return`<li>✅ ${esc(n)} · raggiungibile (${Math.round(performance.now()-t0)} ms)</li>`}catch(e){return`<li>❌ ${esc(n)} · bloccato o irraggiungibile (${esc(e&&e.name==='AbortError'?'timeout':e&&e.message||'errore')})</li>`}}));o.innerHTML='<ul>'+res.join('')+'</ul><p class="muted">Se tutto è bloccato, apri il file in Safari o Chrome invece che nell\'anteprima.</p>'};
{const b0=renderMapSide;renderMapSide=function(){b0();const s=$('#mapSide');if(!s||s.querySelector('#mmst'))return;
 s.insertAdjacentHTML('beforeend',card('Prezzi reali Italia e diagnostica',`<p class="muted">Per i distributori italiani puoi usare i <b>prezzi veri</b> dell'Osservatorio prezzi del ministero (dati aperti). Il browser spesso blocca il download diretto, perciò puoi scaricare a mano i due file CSV (anagrafica impianti e prezzi di oggi) dalla <a href="https://www.mimit.gov.it/it/open-data/elenco-dataset/carburanti-prezzi-praticati-e-anagrafica-degli-impianti" target="_blank" rel="noopener">pagina del ministero</a> e importarli insieme.</p>
  <div class="row wrap"><button class="btn xs" data-a="mmfetch">⬇️ Prova il download diretto</button><input type="file" id="mmfile" accept=".csv,text/csv,text/plain" multiple>${MM.list?'<button class="btn xs warn" data-a="mmclear">Rimuovi prezzi reali</button>':''}</div>
  <p class="muted" id="mmst">${esc(MM.msg||(MM.list?'Prezzi reali attivi: '+MM.list.length+' impianti'+(MM.date?' ('+MM.date+')':''):'Prezzi reali non caricati: si usano le stime del gioco.'))}</p>
  <div class="row wrap"><button class="btn xs" data-a="nettest">🩺 Test connessione</button></div><div id="nettest"></div>`))}}
