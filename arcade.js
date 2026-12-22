/* ===== ARCADE: auto, pompe, tocco, disegno su canvas ===== */
let CAR_ID=0,FLOATS=[],MUTE=false,AC=null;
const AW=960,AH=540,ROADY=478,R1Y=292,R2Y=376,PUMPY=222;
const dispX=i=>170+i*120;
function sfx(k){if(MUTE)return;if(k==='eng'||k==='door'||k==='chg'){const n=performance.now();if(n-(sfx.l||0)<600)return;sfx.l=n}try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.connect(g);g.connect(AC.destination);const t=AC.currentTime;
 const P={tap:[520,.05,'square',.025],perf:[760,.2,'triangle',.08],cash:[640,.1,'sine',.05],bad:[150,.22,'sawtooth',.05],eng:[85,.35,'sawtooth',.012],door:[1040,.16,'sine',.03],chg:[1500,.1,'triangle',.025]}[k];if(!P)return;o.type=P[2];o.frequency.setValueAtTime(P[0],t);if(k==='perf')o.frequency.exponentialRampToValueAtTime(1300,t+.14);
 g.gain.setValueAtTime(P[3],t);g.gain.exponentialRampToValueAtTime(.0001,t+P[1]);o.start(t);o.stop(t+P[1]+.02)}catch(e){}}
function ensureDisp(st){while(st.disp.length<st.pumps)st.disp.push({r1:null,r2:null});if(!st.rq)st.rq=[]}
function placeCar(st,car){
 for(let i=0;i<st.pumps;i++){const d=st.disp[i];if(okPump(st,i,car)&&!d.r1&&!d.r2){d.r1=car;car.i=i;car.row=1;return true}}
 for(let i=0;i<st.pumps;i++){const d=st.disp[i];if(okPump(st,i,car)&&d.r1&&!d.r2){d.r2=car;car.i=i;car.row=2;return true}}
 return false}
function spawnCar(st,f,L,truck){
 ensureDisp(st);const car={truck:!!truck,id:++CAR_ID,f,L,state:'enter',from:'road',t0:G.t,row:0,i:-1,pat:G.t+16+rint(0,6),col:CARCOLS[rint(0,CARCOLS.length-1)],tap:0,fs:0,D:0,pat0:0};
 car.pat0=car.pat-G.t;
 if(placeCar(st,car)){st.cars.push(car);if(G.speed<=3)sfx('eng')}
 else if(st.rq.length<5){car.state='road';st.rq.push(car);st.cars.push(car)}
 else{st.day.lost++;st.rep=clamp(st.rep-.01,0,100)}}
function progress(c){return(G.tf-c.fs)/c.D+c.tap}
function startFill(st,c){c.state='fill';c.fs=G.t;const sp=1+.7*Math.min(1,st.staff.att/Math.max(1,st.pumps));c.D=(3+c.L/(c.truck?40:12))/(sp*pumpSpeed(st,c.i))}
function removeFromSlots(st,c){const d=st.disp[c.i];if(d){if(d.r1===c)d.r1=null;if(d.r2===c)d.r2=null}const q=st.rq.indexOf(c);if(q>=0)st.rq.splice(q,1)}
function carPos(st,c){
 if(c.ev)return evPos(c);
 const bx=dispX(Math.max(0,c.i)),by=c.row===2?R2Y:R1Y;
 if(c.state==='road'){const idx=Math.max(0,st.rq.indexOf(c));return{x:70+idx*92,y:ROADY,a:0}}
 if(c.state==='enter'){
  if(c.from==='r2'){const u=clamp((G.tf-c.t0)/1,0,1);return{x:bx,y:R2Y+(R1Y-R2Y)*u,a:-90}}
  const u=clamp((G.tf-c.t0)/2,0,1),d1=bx+70,d2=ROADY-by,s=u*(d1+d2);
  if(s<d1)return{x:-70+s,y:ROADY,a:0};return{x:bx,y:ROADY-(s-d1),a:-90}}
 if(c.state==='leave'){
  const u=clamp((G.tf-c.t0)/3,0,1),px=[bx,AW-34,AW-34,AW+80],py=[R1Y,R1Y,ROADY,ROADY];
  const seg=[Math.abs(px[1]-px[0]),Math.abs(py[2]-py[1]),Math.abs(px[3]-px[2])],T=seg[0]+seg[1]+seg[2];let s=u*T;
  if(s<seg[0])return{x:bx+s,y:R1Y,a:0};s-=seg[0];if(s<seg[1])return{x:AW-34,y:R1Y+s,a:90};s-=seg[1];return{x:AW-34+s,y:ROADY,a:0}}
 return{x:bx,y:by,a:-90}}
function floatTxt(x,y,txt,col){FLOATS.push({x,y,txt,col,b:performance.now()})}
function finishCar(st,c,o){
 o=o||{};const tk=st.tanks[c.f];
 if(!tk||tk.vol<1){st.day.lost++;removeFromSlots(st,c);c.state='leave';c.t0=G.t;return}
 let tip=0;
 if(o.perfect){st.combo++;tip=rnd(.8,2.2)*(1+.25*Math.min(8,st.combo));st.day.perfect++}
 if(o.spill){st.combo=0;st.day.spill++;const loss=3+c.L*.03;G.cash-=loss;G.fin.other-=loss;st.rep=clamp(st.rep-.2,0,100)}
 const rev=bookSale(st,c.f,c.L,{tip,perfect:o.perfect});
 const p=carPos(st,c);
 if(o.perfect){floatTxt(p.x,p.y-60,'PERFETTO! +'+eur(tip,2)+(st.combo>1?'  x'+st.combo:''),'#ffd24a');sfx('perf')}
 else if(o.spill){floatTxt(p.x,p.y-60,'TROPPO! sversato','#ff5a4a');sfx('bad')}
 else{floatTxt(p.x,p.y-50,'+'+eur(rev,2),'#6fe0a0');sfx('cash')}
 removeFromSlots(st,c);c.state='leave';c.t0=G.t}
function tapCar(st,c){
 if(c.state!=='fill')return;c.tap+=.09;const p=progress(c);sfx('tap');
 if(p>1.04)finishCar(st,c,{spill:1});else if(p>=.93)finishCar(st,c,{perfect:1})}
function carsTick(st){
 ensureDisp(st);if(typeof evTick==='function')evTick(st);
 for(let i=0;i<st.pumps;i++){const d=st.disp[i];if(!d.r1&&d.r2){const c=d.r2;d.r2=null;d.r1=c;c.row=1;c.state='enter';c.from='r2';c.t0=G.t}}
 while(st.rq.length){const c=st.rq[0];st.rq.shift();if(placeCar(st,c)){c.state='enter';c.from='road';c.t0=G.t}else{st.rq.unshift(c);break}}
 for(let k=st.cars.length-1;k>=0;k--){const c=st.cars[k];
  if(c.state==='enter'){const dur=c.from==='road'?2:1;if(G.t-c.t0>=dur){if(c.row===1)startFill(st,c);else c.state='queue'}}
  else if(c.state==='queue'||c.state==='road'){if(G.t>c.pat){const p=carPos(st,c);removeFromSlots(st,c);st.cars.splice(k,1);st.day.lost++;st.day.timeout++;st.rep=clamp(st.rep-.06,0,100);st.combo=0;floatTxt(p.x,p.y-40,'😠 se ne va','#ff8a6a')}}
  else if(c.state==='fill'){if(progress(c)>=1)finishCar(st,c,{})}
  else if(c.state==='leave'){if(G.t-c.t0>=3)st.cars.splice(k,1)}}
}
function clearCars(st){if(!st)return;st.evcars=[];for(const c of st.cars.slice()){if(c.state==='fill'||c.state==='enter'||c.state==='queue')bookSale(st,c.f,c.L)}st.cars=[];st.disp=[];st.rq=[]}

/* ---------- loghi ---------- */
const SHAPES={circle:'M50 4a46 46 0 1 0 .001 0z',hex:'M50 4 L90 27 L90 73 L50 96 L10 73 L10 27 Z',shield:'M50 4 L90 16 L90 52 C90 76 70 90 50 97 C30 90 10 76 10 52 L10 16 Z',
 drop:'M50 4 C50 4 88 44 88 64 C88 84 71 96 50 96 C29 96 12 84 12 64 C12 44 50 4 50 4 Z',star:'M50 5 L61 38 L96 38 L68 59 L78 93 L50 72 L22 93 L32 59 L4 38 L39 38 Z',
 diamond:'M50 3 L95 50 L50 97 L5 50 Z',bolt:'M58 3 L18 56 L45 56 L38 97 L82 40 L54 40 Z',square:'M16 8 H84 Q92 8 92 16 V84 Q92 92 84 92 H16 Q8 92 8 84 V16 Q8 8 16 8 Z'};
const P2D={};
function logoOf(b){if(b.logo)return b.logo;const ini=(b.n||'?').replace(/[^A-Za-z0-9+]/g,'').slice(0,2).toUpperCase();const l={shape:'circle',sym:ini,c1:b.c||'#888',c2:b.c2||'#fff'};if(b.img)l.img=b.img;return l}
function lum(hex){const h=(hex||'#888').replace('#','');const n=parseInt(h.length===3?h.split('').map(x=>x+x).join(''):h,16);return(.299*(n>>16)+.587*((n>>8)&255)+.114*(n&255))/255}
function logoSVG(l,size){size=size||36;if(l.img)return`<img class="logo" width="${size}" height="${size}" src="${esc(l.img)}" alt="" style="border-radius:50%;object-fit:contain;background:#fff;border:2px solid ${l.c1||'#888'};box-sizing:border-box">`;const f2=l.c2||'#fff',txt=lum(l.c1)>.6?'#111':'#fff';const sym=esc(l.sym||'');
 return`<svg width="${size}" height="${size}" viewBox="0 0 100 100" class="logo"><path d="${SHAPES[l.shape]||SHAPES.circle}" fill="${l.c1}" stroke="${f2}" stroke-width="6"/><text x="50" y="${sym.length>2?62:64}" text-anchor="middle" font-family="Chakra Petch,Arial,sans-serif" font-weight="700" font-size="${sym.length>2?30:sym.length>1?38:46}" fill="${txt}">${sym}</text></svg>`}
const LIMG={};function drawImg(ctx,u,x,y,s){let i=LIMG[u];if(!i){i=LIMG[u]=new Image();i.onload=()=>{i.ok=1};i.onerror=()=>{i.bad=1};i.src=u}if(!i.ok)return false;ctx.save();ctx.beginPath();ctx.arc(x,y,s/2,0,7);ctx.fillStyle='#fff';ctx.fill();ctx.clip();const r=Math.min(s/i.width,s/i.height)*.92,w=i.width*r,h=i.height*r;ctx.drawImage(i,x-w/2,y-h/2,w,h);ctx.restore();return true}
function drawLogo(ctx,l,x,y,s){if(l.img&&drawImg(ctx,l.img,x,y,s))return;const k=s/100;ctx.save();ctx.translate(x-s/2,y-s/2);ctx.scale(k,k);const p=P2D[l.shape]||(P2D[l.shape]=new Path2D(SHAPES[l.shape]||SHAPES.circle));
 ctx.fillStyle=l.c1;ctx.fill(p);ctx.lineWidth=6;ctx.strokeStyle=l.c2||'#fff';ctx.stroke(p);const sym=l.sym||'';ctx.fillStyle=lum(l.c1)>.6?'#111':'#fff';ctx.textAlign='center';ctx.font='700 '+(sym.length>2?30:sym.length>1?38:46)+'px "Chakra Petch",Arial,sans-serif';ctx.fillText(sym,50,sym.length>2?62:64);ctx.restore()}

/* ---------- disegno ---------- */
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function nightF(){const h=hourOf(G.t)+(G.t%60)/60;if(h>=7&&h<18)return 0;if(h>=18&&h<21)return(h-18)/3*.55;if(h>=21||h<5)return .55;if(h<7)return .55*(7-h)/2;return 0}
function drawCar(ctx,st,c,night){
 const p=carPos(st,c);ctx.save();ctx.translate(p.x,p.y);ctx.rotate((p.a+90)*Math.PI/180);if(c.truck)ctx.scale(1.12,1.4);
 ctx.fillStyle='rgba(0,0,0,.35)';rr(ctx,-19,-33,40,74,9);ctx.fill();
 ctx.fillStyle='#111';ctx.fillRect(-22,-22,5,14);ctx.fillRect(17,-22,5,14);ctx.fillRect(-22,14,5,14);ctx.fillRect(17,14,5,14);
 ctx.fillStyle=c.col;rr(ctx,-18,-36,36,72,10);ctx.fill();
 ctx.fillStyle='rgba(0,0,0,.22)';rr(ctx,-18,-4,36,40,8);ctx.fill();
 ctx.fillStyle='#9fd0e6';rr(ctx,-14,-24,28,13,4);ctx.fill();rr(ctx,-14,13,28,10,4);ctx.fill();
 ctx.fillStyle='rgba(255,255,255,.16)';rr(ctx,-14,-9,28,22,5);ctx.fill();
 ctx.fillStyle=night?'#fff6c0':'#e9e4c0';ctx.fillRect(-15,-36,7,3);ctx.fillRect(8,-36,7,3);
 ctx.fillStyle='#b22';ctx.fillRect(-15,33,7,3);ctx.fillRect(8,33,7,3);
 ctx.restore();
 if(night>0&&(c.state==='enter'||c.state==='leave')){ctx.save();ctx.globalCompositeOperation='lighter';const hx=Math.cos(p.a*Math.PI/180),hy=Math.sin(p.a*Math.PI/180);const g=ctx.createRadialGradient(p.x+hx*60,p.y+hy*60,4,p.x+hx*60,p.y+hy*60,80);g.addColorStop(0,'rgba(255,240,170,'+(.35*night*1.6)+')');g.addColorStop(1,'rgba(255,240,170,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x+hx*60,p.y+hy*60,80,0,6.3);ctx.fill();ctx.restore()}
}
function drawArcade(cv){
 const st=activeSt();if(!st||!cv)return;const ctx=cv.getContext('2d'),W=AW,H=AH,t=performance.now(),night=nightF(),b=brandObj(st),lg=logoOf(b),n=st.pumps;
 const dpr=Math.min(2,window.devicePixelRatio||1),cw=cv.clientWidth||W;if(cv.width!==Math.round(cw*dpr)){cv.width=Math.round(cw*dpr);cv.height=Math.round(cw*dpr*H/W)}
 ctx.setTransform(cv.width/W,0,0,cv.width/W,0,0);
 // sfondo
 let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2b3138');g.addColorStop(1,'#242a31');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#3a4249';ctx.fillRect(0,128,W,330);
 ctx.strokeStyle='rgba(255,255,255,.07)';ctx.lineWidth=2;for(let x=40;x<W;x+=120){ctx.beginPath();ctx.moveTo(x,340);ctx.lineTo(x,448);ctx.stroke()}
 // strada
 ctx.fillStyle='#1d2126';ctx.fillRect(0,440,W,100);ctx.strokeStyle='#d8b84a';ctx.lineWidth=3;ctx.setLineDash([26,22]);ctx.beginPath();ctx.moveTo(0,ROADY+34);ctx.lineTo(W,ROADY+34);ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle='#4b535b';ctx.fillRect(0,436,W,6);
 // negozio
 const shopW=300+st.shop*60;ctx.fillStyle='#d5dbe2';rr(ctx,36,16,shopW,98,10);ctx.fill();ctx.fillStyle='#b4bdc7';rr(ctx,36,16,shopW,16,8);ctx.fill();
 ctx.fillStyle=b.c;ctx.fillRect(36,28,shopW,10);ctx.fillStyle=b.c2||'#fff';ctx.fillRect(36,38,shopW,3);
 ctx.fillStyle='rgba(120,190,230,.85)';for(let i=0;i<4+st.shop;i++){rr(ctx,52+i*(shopW-30)/(4+st.shop),56,(shopW-60)/(4+st.shop)-8,44,4);ctx.fill()}
 if(night>0){ctx.fillStyle='rgba(255,230,150,'+(.5*Math.min(1,night*2))+')';for(let i=0;i<4+st.shop;i++){rr(ctx,52+i*(shopW-30)/(4+st.shop),56,(shopW-60)/(4+st.shop)-8,44,4);ctx.fill()}}
 drawLogo(ctx,lg,64,25,34);ctx.fillStyle='#fff';ctx.font='700 18px "Chakra Petch",Arial';ctx.textAlign='left';ctx.fillStyle=lum(b.c)>.6?'#111':'#fff';ctx.fillText((b.n||'').slice(0,22).toUpperCase(),90,34);
 ctx.fillStyle='#1b2530';ctx.font='600 11px "Chakra Petch",Arial';ctx.fillText(['KIOSK','MINIMARKET','MARKET','SUPERMARKET'][st.shop]+(st.food?' · '+['','BAR','RISTORANTE','AUTOGRILL'][st.food]:''),shopW-170,108);
 if(st.wash>0){const wx=shopW+56,ww=Math.min(210,W-wx-200);if(ww>60){ctx.fillStyle='#9aa7b4';rr(ctx,wx,22,ww,86,8);ctx.fill();ctx.fillStyle='#2b5d8a';rr(ctx,wx+8,40,ww-16,60,6);ctx.fill();ctx.fillStyle='#fff';ctx.font='700 13px "Chakra Petch",Arial';ctx.fillText('CAR WASH'+(st.wash>1?' ★':''),wx+10,34)}}
 if(st.ev>0){for(let i=0;i<Math.min(4,st.ev);i++){const ex=40,ey=180+i*62;ctx.fillStyle='#0e6b4a';rr(ctx,ex,ey,22,34,5);ctx.fill();ctx.fillStyle='#9ff0c8';ctx.fillRect(ex+5,ey+6,12,8);ctx.fillStyle='#e8fff4';ctx.font='700 10px Arial';ctx.fillText('⚡',ex+6,ey+30)}}
 if(typeof gfxBack==='function')gfxBack(ctx,st,night,shopW);
 // pensilina (sotto)
 const cx0=dispX(0)-84,cx1=dispX(n-1)+84;
 // auto
 const order={enter:1,queue:1,road:1,fill:2,leave:1};
 for(const c of st.cars)drawCar(ctx,st,c,night);
 // manichette e barre
 for(const c of st.cars){const p=carPos(st,c);
  if(c.state==='fill'){const x=dispX(c.i),pg=clamp(progress(c),0,1.1);ctx.strokeStyle='#1a1d21';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x+15,PUMPY+20);ctx.bezierCurveTo(x+34,PUMPY+60,p.x+30,p.y-60,p.x+12,p.y-14);ctx.stroke();
   ctx.strokeStyle=finfo(c.f).col;ctx.lineWidth=2;ctx.setLineDash([5,6]);ctx.lineDashOffset=-t/40;ctx.beginPath();ctx.moveTo(x+15,PUMPY+20);ctx.bezierCurveTo(x+34,PUMPY+60,p.x+30,p.y-60,p.x+12,p.y-14);ctx.stroke();ctx.setLineDash([]);
   const bx=p.x-32,by=p.y-68,bw=64;ctx.fillStyle='rgba(8,12,16,.82)';rr(ctx,bx-4,by-14,bw+8,32,6);ctx.fill();
   ctx.fillStyle=finfo(c.f).col;ctx.beginPath();ctx.arc(bx+6,by-5,4,0,6.3);ctx.fill();ctx.fillStyle='#fff';ctx.font='600 11px "Chakra Petch",Arial';ctx.textAlign='left';ctx.fillText(num(Math.min(c.L,pg*c.L))+'/'+c.L+(finfo(c.f).u==='kg'?' kg':' L'),bx+14,by-1);
   ctx.fillStyle='#2b3540';rr(ctx,bx,by+5,bw,7,3);ctx.fill();ctx.fillStyle='rgba(255,210,74,.95)';ctx.fillRect(bx+bw*.93,by+5,bw*.07+bw*.04,7);ctx.fillStyle=pg>1?'#ff5a4a':'#4cd685';rr(ctx,bx,by+5,Math.max(2,bw*Math.min(1,pg)),7,3);ctx.fill();
   if(pg>.2&&pg<.93&&Math.floor(t/260)%2===0){ctx.fillStyle='#ffd24a';ctx.font='700 12px "Chakra Petch",Arial';ctx.textAlign='center';ctx.fillText('TOCCA!',p.x,by-22)}}
  else if(c.state==='queue'||c.state==='road'){const left=clamp((c.pat-G.tf)/c.pat0,0,1),bx=p.x-24,by=p.y-(c.state==='road'?48:50);
   ctx.fillStyle='rgba(8,12,16,.78)';rr(ctx,bx-3,by-12,54,24,5);ctx.fill();ctx.fillStyle=finfo(c.f).col;ctx.beginPath();ctx.arc(bx+7,by-3,4,0,6.3);ctx.fill();ctx.fillStyle='#fff';ctx.font='600 10px "Chakra Petch",Arial';ctx.textAlign='left';ctx.fillText(c.L+(finfo(c.f).u==='kg'?' kg':' L'),bx+15,by);
   ctx.fillStyle='#2b3540';ctx.fillRect(bx,by+5,48,4);ctx.fillStyle=left>.4?'#6fb8e8':left>.2?'#ffb21a':'#ff5a4a';ctx.fillRect(bx,by+5,48*left,4)}}
 // pensilina (sopra le auto, trasparente)
 ctx.fillStyle=night>0?'rgba(235,240,246,.30)':'rgba(240,244,248,.34)';rr(ctx,cx0,PUMPY-70,cx1-cx0,206,10);ctx.fill();
 ctx.fillStyle=b.c;rr(ctx,cx0,PUMPY-70,cx1-cx0,12,5);ctx.fill();ctx.fillStyle=b.c2||'#fff';ctx.fillRect(cx0,PUMPY-58,cx1-cx0,3);
 ctx.fillStyle=b.c;ctx.fillRect(cx0,PUMPY+126,cx1-cx0,5);
 if(night>0){ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const x=dispX(i),g2=ctx.createRadialGradient(x,PUMPY+30,6,x,PUMPY+30,120);g2.addColorStop(0,'rgba(255,238,190,'+(.45*night*1.7)+')');g2.addColorStop(1,'rgba(255,238,190,0)');ctx.fillStyle=g2;ctx.fillRect(x-130,PUMPY-90,260,250)}ctx.restore()}
 // isole e pompe
 for(let i=0;i<n;i++){const x=dispX(i);ctx.fillStyle='#9ca5ae';rr(ctx,x-34,PUMPY-44,68,98,8);ctx.fill();ctx.fillStyle='#5b646d';rr(ctx,x-34,PUMPY-44,68,8,4);ctx.fill();
  ctx.fillStyle=b.c;rr(ctx,x-19,PUMPY-34,38,66,6);ctx.fill();ctx.fillStyle='#10161c';rr(ctx,x-13,PUMPY-28,26,16,3);ctx.fill();ctx.fillStyle='#ffb21a';ctx.font='700 9px "Chakra Petch",Arial';ctx.textAlign='center';ctx.fillText('0.00',x,PUMPY-16);
  st.fuels.slice(0,7).forEach((f,k)=>{ctx.fillStyle=finfo(f).col;ctx.beginPath();ctx.arc(x-12+k*4.2,PUMPY+4,2.4,0,6.3);ctx.fill()});
  ctx.fillStyle=b.c2||'#fff';ctx.fillRect(x-19,PUMPY+14,38,5);const pc=st.pcfg[i]||{};if(pc.t&&pc.t!=='std'){ctx.fillStyle=pc.t==='hgv'?'#2d6a3a':'#c2410c';rr(ctx,x-17,PUMPY+22,34,14,3);ctx.fill();ctx.fillStyle='#fff';ctx.font='700 9px Arial';ctx.textAlign='center';ctx.fillText(pc.t==='hgv'?'HGV':'FAST',x,PUMPY+32)}ctx.fillStyle='#10161c';for(let q=0;q<(pc.nz||1);q++)ctx.fillRect(x-20+q*7,PUMPY+40,4,10)}
 if(typeof gfxPumps==='function')gfxPumps(ctx,st,b,night);
 if(typeof evDraw==='function')evDraw(ctx,st,night);
 // totem prezzi
 const tx=W-124,ty=140,rowsN=Math.max(2,st.fuels.length),th=44+rowsN*26;
 ctx.fillStyle='#10151b';rr(ctx,tx,ty,112,th,8);ctx.fill();ctx.fillStyle=b.c;rr(ctx,tx,ty,112,32,8);ctx.fill();ctx.fillRect(tx,ty+20,112,12);drawLogo(ctx,lg,tx+18,ty+16,24);
 ctx.fillStyle=lum(b.c)>.6?'#111':'#fff';ctx.font='700 12px "Chakra Petch",Arial';ctx.textAlign='left';ctx.fillText((b.n||'').slice(0,10).toUpperCase(),tx+34,ty+20);
 st.fuels.forEach((f,k)=>{const y=ty+36+k*26,fi=finfo(f);ctx.fillStyle=fi.col;ctx.fillRect(tx+8,y+4,5,18);ctx.fillStyle='#b9c4cf';ctx.font='600 10px "Chakra Petch",Arial';ctx.textAlign='left';ctx.fillText(fuelName(st,f).replace('Benzina','Benz.').replace(/ \(.*\)/,'').slice(0,9),tx+17,y+11);
  ctx.fillStyle='#ffb21a';ctx.font='700 15px "Chakra Petch",Arial';ctx.textAlign='right';const tk=st.tanks[f];ctx.fillText(tk.vol<5?'— —':pr(st.prices[f]),tx+104,y+22);ctx.fillStyle=tk.vol<5?'#ff5a4a':'transparent'})
 ctx.fillStyle='#2a323b';ctx.fillRect(tx+54,ty+th,4,H-ty-th-90);
 // notte
 if(night>0){ctx.fillStyle='rgba(8,14,38,'+night+')';ctx.fillRect(0,0,W,H);ctx.save();ctx.globalCompositeOperation='lighter';
  const glow=ctx.createRadialGradient(tx+56,ty+th/2,10,tx+56,ty+th/2,120);glow.addColorStop(0,'rgba(255,190,60,'+(.28*night*1.7)+')');glow.addColorStop(1,'rgba(255,190,60,0)');ctx.fillStyle=glow;ctx.fillRect(tx-80,ty-60,260,th+120);ctx.restore()}
 // testi fluttuanti
 const now=performance.now();FLOATS=FLOATS.filter(f=>now-f.b<1500);
 for(const f of FLOATS){const a=(now-f.b)/1500;ctx.globalAlpha=1-a*a;ctx.fillStyle='#000';ctx.font='700 16px "Chakra Petch",Arial';ctx.textAlign='center';ctx.fillText(f.txt,f.x+1,f.y-a*40+1);ctx.fillStyle=f.col;ctx.fillText(f.txt,f.x,f.y-a*40);ctx.globalAlpha=1}
 // combo
 if(st.combo>1){ctx.fillStyle='rgba(8,12,16,.72)';rr(ctx,W/2-70,H-30,140,24,8);ctx.fill();ctx.fillStyle='#ffd24a';ctx.font='700 14px "Chakra Petch",Arial';ctx.textAlign='center';ctx.fillText('COMBO x'+st.combo,W/2,H-13)}
 ctx.textAlign='left'}
function arcadeClick(ev,cv){
 const st=activeSt();if(!st)return;const r=cv.getBoundingClientRect(),x=(ev.clientX-r.left)*AW/r.width,y=(ev.clientY-r.top)*AH/r.height;let best=null,bd=1e9;
 for(const c of st.cars){if(c.state!=='fill')continue;const p=carPos(st,c),d=Math.hypot(p.x-x,(p.y-y)*.8);if(d<bd&&d<70){bd=d;best=c}}
 if(best)tapCar(st,best);else{for(const c of st.cars){if(c.state==='fill')continue}}}
