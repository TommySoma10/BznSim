/* ===== v2.6: scelta erogatori all'avvio + grafica stazione rinnovata ===== */
/* ---- wizard erogatori ---- */
const pumpUnit=(t,nz)=>PTYPE[t].cost+NZ[nz].cost;
function pumpWizCost(w){const p=C[w.cc].pi,L=w.pumps||[];let s=0;for(const c of L)s+=pumpUnit(c.t,c.nz);return Math.round((s-2*pumpUnit('std',2))*p*.8)}
function pumpWizApply(st,w){const L=(w.pumps||[]).map(c=>({t:c.t,nz:c.nz,fu:(c.fu||[]).slice(0,c.nz)}));if(!L.length)return;st.pcfg=L;st.pumps=L.length;st.val+=pumpWizCost(w);st.disp=[];if(typeof ensureDisp==='function')ensureDisp(st)}
function pumpWiz(w){const L=w.pumps=w.pumps||[{t:'std',nz:2},{t:'std',nz:2}],c=pumpWizCost(w);
 const rows=L.map((x,i)=>`<div class="row wrap"><b style="min-width:5rem">Erogatore ${i+1}</b><select data-ch="wpt" data-i="${i}">${opt(Object.keys(PTYPE).map(k=>[k,PTYPE[k].n]),x.t)}</select><select data-ch="wpz" data-i="${i}">${opt(Object.keys(NZ).map(k=>[k,NZ[k].n+' pistola']),String(x.nz))}</select>${fuSel(x,w.fuels,'wpf',i)}<span class="muted">${x.t==='hgv'?'camion · solo extraurbane':x.t==='fast'?'riempie più in fretta':'auto'}</span></div>`).join('');
 return`<h3 style="margin-top:1rem">Erogatori</h3><p class="muted">Quanti erogatori vuoi e di che tipo. Due standard a doppia pistola sono già compresi nel prezzo; ogni modifica cambia il costo (adesso ${c>=0?'+':'−'}${eur(Math.abs(c))}). Potrai aggiungerne o cambiarli in gioco, fino a 6.</p>
 <div class="row wrap"><label>Numero</label>${[1,2,3,4,5,6].map(n=>`<button class="btn sm ${L.length===n?'pri':''}" data-a="wpn" data-n="${n}">${n}</button>`).join('')}</div>${rows}
 ${L.some(x=>x.t==='hgv')&&w.road==='urban'?'<p class="neg">Gli erogatori per camion in città non attirano mezzi pesanti.</p>':''}`}
/* carburante per pistola */
function fuSel(c,fuels,ch,i){let h='';for(let k=0;k<c.nz;k++){const v=(c.fu&&c.fu[k])||'';h+=`<select data-ch="${ch}" data-i="${i}" data-k="${k}" title="Pistola ${k+1}">${opt([['','Pistola '+(k+1)+': qualsiasi']].concat(fuels.filter(f=>finfo(f).u!=='kWh').map(f=>[f,'Pistola '+(k+1)+': '+fuelName(null,f)])),v)}</select>`}return h}
function fuAcc(p,f){return !p.fu||!p.fu.some(x=>x)||p.fu.some(x=>!x)||p.fu.includes(f)}
function fuOk(st,c,car){if(fuAcc(c,car.f))return true;return !st.pcfg.some(p=>(p.t==='hgv')===(c.t==='hgv')&&fuAcc(p,car.f))}
function pumpWizKeep(){const n=$('#wname');if(n)W.name=n.value}
ACT.wpn=el=>{pumpWizKeep();const n=+el.dataset.n,L=W.pumps;while(L.length<n)L.push({t:'std',nz:2});L.length=n;renderWizard()};
CHG.wpt=el=>{pumpWizKeep();W.pumps[+el.dataset.i].t=el.value;renderWizard()};
CHG.wpf=el=>{pumpWizKeep();const c=W.pumps[+el.dataset.i];c.fu=c.fu||[];c.fu[+el.dataset.k]=el.value;renderWizard()};
CHG.pcF=el=>{const st=activeSt(),c=st.pcfg[+el.dataset.i];c.fu=c.fu||[];c.fu[+el.dataset.k]=el.value;clearCars(st);stRates(st);renderMain()};
CHG.wpz=el=>{pumpWizKeep();const c=W.pumps[+el.dataset.i];c.nz=+el.value;if(c.fu)c.fu.length=c.nz;renderWizard()};

/* ---- grafica: sfondo ---- */
let _gfxTex=null;
function gfxTex(){if(_gfxTex)return _gfxTex;const c=document.createElement('canvas');c.width=AW;c.height=AH;const x=c.getContext('2d');let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<2600;i++){x.fillStyle='rgba('+(r()<.5?'255,255,255':'0,0,0')+','+(.015+r()*.03)+')';x.fillRect(r()*AW,128+r()*312,1+r()*2,1+r()*2)}
 for(let i=0;i<9;i++){x.fillStyle='rgba(10,12,14,'+(.04+r()*.04)+')';x.beginPath();x.ellipse(60+r()*(AW-120),170+r()*250,10+r()*16,4+r()*7,r()*3,0,6.3);x.fill()}
 x.strokeStyle='rgba(0,0,0,.09)';x.lineWidth=1;for(let i=0;i<7;i++){x.beginPath();let px=r()*AW,py=140+r()*290;x.moveTo(px,py);for(let k=0;k<5;k++){px+=r()*40-12;py+=r()*20-10;x.lineTo(px,py)}x.stroke()}
 return _gfxTex=c}
function gfxBack(ctx,st,night,shopW){const b=brandObj(st),W=AW;
 ctx.drawImage(gfxTex(),0,0);
 // marciapiede e cordolo
 ctx.fillStyle='#59626b';ctx.fillRect(0,116,W,12);ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(0,126,W,2);
 ctx.fillStyle='#6a747e';for(let x=0;x<W;x+=48)ctx.fillRect(x,116,2,10);
 // tendone del negozio a strisce
 const sx=36;ctx.save();for(let i=0,n=Math.floor(shopW/22);i<n;i++){ctx.fillStyle=i%2?'#f6f8fa':b.c;ctx.beginPath();ctx.moveTo(sx+i*22,42);ctx.lineTo(sx+(i+1)*22,42);ctx.lineTo(sx+(i+1)*22,52);ctx.arc(sx+i*22+11,52,11,0,Math.PI);ctx.closePath();ctx.fill()}ctx.restore();
 // porta d'ingresso con vetro
 const dx=sx+shopW/2-20;ctx.fillStyle='#2a3440';rr(ctx,dx-3,56,46,58,4);ctx.fill();ctx.fillStyle=night>0?'rgba(255,236,170,.9)':'rgba(170,215,240,.95)';rr(ctx,dx,59,18,52,3);ctx.fill();rr(ctx,dx+22,59,18,52,3);ctx.fill();
 ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.moveTo(dx+3,59);ctx.lineTo(dx+10,59);ctx.lineTo(dx+3,80);ctx.fill();ctx.fillStyle='#cfd6dd';ctx.fillRect(dx+16,82,2,12);ctx.fillRect(dx+22,82,2,12);
 // vasi con piante
 for(const px of[sx+14,sx+shopW-24]){ctx.fillStyle='#7a5a3a';rr(ctx,px-8,106,16,12,3);ctx.fill();ctx.fillStyle='#2f8a4d';ctx.beginPath();ctx.arc(px,102,10,0,6.3);ctx.fill();ctx.fillStyle='#3fae62';ctx.beginPath();ctx.arc(px-4,99,6,0,6.3);ctx.fill()}
 // siepi e lampioni sul bordo strada
 for(let x=60;x<W-40;x+=240){ctx.fillStyle='#2f7d46';rr(ctx,x,426,64,10,5);ctx.fill();ctx.fillStyle='#3d9a58';rr(ctx,x+4,423,56,6,3);ctx.fill()}
 for(let x=150;x<W;x+=320){ctx.fillStyle='#39424b';ctx.fillRect(x,404,3,32);ctx.fillRect(x,404,14,3);ctx.fillStyle=night>0?'#ffe9a8':'#c9d1d8';ctx.fillRect(x+10,406,8,3);
  if(night>0){ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(x+14,410,2,x+14,410,90);g.addColorStop(0,'rgba(255,232,160,'+(.35*Math.min(1,night*1.7))+')');g.addColorStop(1,'rgba(255,232,160,0)');ctx.fillStyle=g;ctx.fillRect(x-80,340,190,150);ctx.restore()}}
 // stalli e frecce di senso
 ctx.strokeStyle='rgba(255,255,255,.22)';ctx.lineWidth=2;for(let x=W-300;x<W-130;x+=34){ctx.beginPath();ctx.moveTo(x,392);ctx.lineTo(x,426);ctx.stroke()}
 // aria/acqua
 if(st.air>0){const ax=W-150,ay=372;ctx.fillStyle='#2b5d8a';rr(ctx,ax,ay,18,40,4);ctx.fill();ctx.fillStyle='#fff';ctx.font='700 8px Arial';ctx.textAlign='center';ctx.fillText('ARIA',ax+9,ay+14);ctx.fillStyle='#10161c';ctx.fillRect(ax+4,ay+18,10,6)}
 // ombra del negozio
 ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(36,114,shopW,6);if(typeof gfxSeasonBack==='function')gfxSeasonBack(ctx,st,night,shopW)}

/* ---- grafica: erogatori per tipo ---- */
function gfxPumps(ctx,st,b,night){const n=st.pumps,pc=st.pcfg||[],P=PUMPY;
 for(let i=0;i<n;i++){const x=dispX(i),c=pc[i]||{t:'std',nz:2},ty=c.t,w=ty==='hgv'?48:ty==='fast'?30:34,h=ty==='hgv'?84:ty==='fast'?86:78;
  // isola in cemento con cordolo giallo/nero
  ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(x,P+58,44,8,0,0,6.3);ctx.fill();
  ctx.fillStyle='#aab3bb';rr(ctx,x-42,P+30,84,26,6);ctx.fill();ctx.fillStyle='#8f99a2';rr(ctx,x-42,P+50,84,6,3);ctx.fill();
  ctx.save();ctx.beginPath();rr(ctx,x-42,P+30,84,26,6);ctx.clip();ctx.fillStyle='#e8c53a';for(let k=-4;k<9;k++){ctx.beginPath();ctx.moveTo(x-42+k*12,P+44);ctx.lineTo(x-42+k*12+6,P+44);ctx.lineTo(x-42+k*12+2,P+56);ctx.lineTo(x-42+k*12-4,P+56);ctx.fill()}ctx.restore();
  for(const bx of[x-46,x+46]){ctx.fillStyle='#d9dde1';rr(ctx,bx-3,P+8,6,38,3);ctx.fill();ctx.fillStyle='#d6322a';ctx.fillRect(bx-3,P+16,6,6);ctx.fillRect(bx-3,P+28,6,6)}
  // corpo erogatore
  const bw=w,bx=x-bw/2,by=P+34-h+10,col=ty==='hgv'?'#2d6a3a':ty==='fast'?'#1b2330':b.c;
  ctx.fillStyle='#0d1216';rr(ctx,bx-2,by-2,bw+4,h+4,8);ctx.fill();
  let g=ctx.createLinearGradient(bx,0,bx+bw,0);g.addColorStop(0,col);g.addColorStop(.5,'rgba(255,255,255,.22)');g.addColorStop(1,col);
  ctx.fillStyle=col;rr(ctx,bx,by,bw,h,7);ctx.fill();ctx.fillStyle=g;rr(ctx,bx,by,bw,h,7);ctx.fill();
  // testa con logo
  ctx.fillStyle=ty==='fast'?b.c:'#e9edf0';rr(ctx,bx+2,by+2,bw-4,12,5);ctx.fill();ctx.fillStyle=b.c2||'#fff';ctx.fillRect(bx+3,by+13,bw-6,2);
  // display
  const gl=night>0?.9:.5;ctx.fillStyle='#071014';rr(ctx,bx+5,by+19,bw-10,18,3);ctx.fill();ctx.fillStyle='rgba(255,178,26,'+(gl+.1)+')';ctx.font='700 10px "Chakra Petch",Arial';ctx.textAlign='center';ctx.fillText('0.00',x,by+32);
  if(night>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,190,60,.18)';rr(ctx,bx+3,by+17,bw-6,22,4);ctx.fill();ctx.restore()}
  // tastierina e spie colore carburante
  ctx.fillStyle='rgba(255,255,255,.55)';for(let k=0;k<3;k++)ctx.fillRect(bx+6+k*((bw-16)/3+2),by+42,(bw-16)/3,4);
  st.fuels.slice(0,6).forEach((f,k)=>{ctx.fillStyle=finfo(f).col;ctx.beginPath();ctx.arc(bx+7+k*((bw-14)/5),by+54,2.4,0,6.3);ctx.fill()});
  // distintivi per tipo
  ctx.textAlign='center';ctx.font='700 8px "Chakra Petch",Arial';
  if(ty==='fast'){ctx.fillStyle='#ffd24a';ctx.fillText('⚡FAST',x,by+68);ctx.fillStyle='rgba(111,184,232,.9)';ctx.fillRect(bx+3,by+h-6,bw-6,2)}
  else if(ty==='hgv'){ctx.fillStyle='#fff';ctx.fillText('TIR · HGV',x,by+68);ctx.fillStyle='#e8c53a';ctx.fillRect(bx+3,by+h-6,bw-6,3)}
  else{ctx.fillStyle='rgba(255,255,255,.8)';ctx.fillText(String(i+1),x,by+68)}
  // pistole (una per lato fino a nz), manichette
  const nz=c.nz||1,hs=ty==='hgv'?7:5;
  for(let k=0;k<nz;k++){const side=k%2?1:-1,hx=x+side*(bw/2+(Math.floor(k/2)*5)),hy=by+36+Math.floor(k/2)*12;
   ctx.fillStyle='#161b20';rr(ctx,hx-(side>0?-1:hs+1),hy,hs+2,14,3);ctx.fill();
   const f=(c.fu&&c.fu[k])||st.fuels[k%Math.max(1,st.fuels.length)];ctx.fillStyle=f&&FU[f]?finfo(f).col:'#888';ctx.fillRect(hx-(side>0?-2:hs),hy+3,hs,3);ctx.fillRect(hx-(side>0?-2:hs),hy+9,hs,2)}
  // cartello numero sopra la pensilina
  ctx.fillStyle='rgba(8,12,16,.75)';rr(ctx,x-9,P-66,18,12,3);ctx.fill();ctx.fillStyle='#fff';ctx.font='700 9px "Chakra Petch",Arial';ctx.fillText(String(i+1),x,P-57)}
 // pilastri della pensilina
 const cx0=dispX(0)-84,cx1=dispX(n-1)+84;for(const px of[cx0+10,cx1-10].concat(n>3?[(cx0+cx1)/2]:[])){ctx.fillStyle='rgba(30,36,42,.9)';ctx.fillRect(px-4,P-58,8,150);ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(px-4,P-58,2,150);ctx.fillStyle=b.c;ctx.fillRect(px-4,P+70,8,6)}
 // luci sotto la pensilina
 for(let i=0;i<n;i++){const x=dispX(i);ctx.fillStyle=night>0?'#fff4c4':'#d8dde2';rr(ctx,x-16,P-54,32,4,2);ctx.fill()}
 if(typeof gfxSeasonTop==='function')gfxSeasonTop(ctx,st,b,night);
 ctx.textAlign='left'}
