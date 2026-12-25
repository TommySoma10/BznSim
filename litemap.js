/* ===== Lite: mappa stilizzata disegnata dal gioco (nessuna immagine, nessuna rete) =====
   Confini, laghi, autostrade e strade principali: Natural Earth; province: openpolis; comuni e aree abitate: ricavati dagli impianti MIMIT (indicativi). */
const SM={maps:[],pal:{
 day:{sea:'#9fd0e6',sea2:'#b4dcec',sea3:'#cbe8f3',land:['#eee7d2','#e6e5c9','#f3e6cd','#e3ead3','#efe9dc'],town:'#dcd0b8',coast:'#6fa9c4',cb:'#a58f76',ab:'#c9bb9f',pb:'#d8ccb2',lake:'#9fd0e6',mw:'#f2952f',mc:'#b9651a',rd:'#ffffff',rc:'#c2b394',tx:'#3a3f4a',halo:'#fffaf0',sub:'#8d7f68',seat:'#4a86a3',dot:'#4a4f5a'},
 night:{sea:'#0e2233',sea2:'#13293c',sea3:'#1a3348',land:['#2b3d4c','#2f4350','#283a4b','#31444c','#2d4048'],town:'#3d5262',coast:'#4f7690',cb:'#8fa3b5',ab:'#4b6172',pb:'#3b4f5f',lake:'#0e2233',mw:'#e0902f',mc:'#7a4a14',rd:'#8094a5',rc:'#23333f',tx:'#e8eef4',halo:'#16232e',sub:'#8ea3b5',seat:'#5f8ba6',dot:'#dfe7ee'}},
 seas:[['Mar Tirreno',39.9,12.2],['Mar Adriatico',43,15.1],['Mar Ligure',43.55,8.9],['Mar Ionio',38.2,18],['Mar Mediterraneo',38.6,5.6],['Mare del Nord',56,3.2],['Mar Baltico',56.6,18.8],['Golfo di Biscaglia',45.4,-4.6],['Mar Nero',43.4,33.5],['Mar Egeo',38.6,25],['Oceano Atlantico',47.5,-11]]};
try{SM.k=localStorage.getItem('bs_smk')||'day'}catch(e){SM.k='day'}
if(!SM.pal[SM.k])SM.k='day';
const smX=lng=>(lng+180)/360*256,smY=lat=>{const s=Math.sin(lat*Math.PI/180);return(.5-Math.log((1+s)/(1-s))/(4*Math.PI))*256};
/* dati compressi → anelli in coordinate mondo (zoom 0) con il loro riquadro */
function smDec(x){const s=atob(x),out=[];let i=0;const V=()=>{let n=0,m=1,c;do{c=s.charCodeAt(i++);n+=(c&127)*m;m*=128}while(c>127);return n},Z=()=>{const n=V();return n&1?-(n+1)/2:n/2};let a=0,b=0;
 while(i<s.length){const nr=V(),g={r:[],b:[1e9,1e9,-1e9,-1e9]};for(let k=0;k<nr;k++){const n=V(),p=new Float64Array(n*2);for(let j=0;j<n;j++){a+=Z();b+=Z();const X=smX(a/100),Y=smY(b/100);p[2*j]=X;p[2*j+1]=Y;if(X<g.b[0])g.b[0]=X;if(Y<g.b[1])g.b[1]=Y;if(X>g.b[2])g.b[2]=X;if(Y>g.b[3])g.b[3]=Y}g.r.push(p)}out.push(g)}
 return out}
/* tinte: regioni che si toccano non hanno la stessa */
function smTint(L){const at=new Map(),nb=L.map(()=>new Set());L.forEach((g,i)=>{for(const p of g.r)for(let j=0;j<p.length;j+=2){const k=p[j].toFixed(4)+','+p[j+1].toFixed(4),o=at.get(k);if(o){for(const q of o)if(q!==i){nb[q].add(i);nb[i].add(q)}if(!o.includes(i))o.push(i)}else at.set(k,[i])}});
 L.forEach((g,i)=>{const u=new Set([...nb[i]].map(q=>L[q].t));let t=i%5;for(let k=0;k<5&&u.has(t);k++)t=(t+1)%5;g.t=t})}
function smName(n){return n.replace(/ (Di|Del|Della|Delle|Dei|Degli|Dell'|In|Al|Alla|Allo|Ai|Sul|Sulla|Con|E|Da|A|La|Le|Lo|Sull'|Nel|Nell'|D')(?=[ A-Z])/g,m=>m.toLowerCase())}
function smInit(){if(SM.d)return;SM.d={};for(const k in MAPK)SM.d[k]=smDec(MAPK[k]);smTint(SM.d.a);smTint(SM.d.c);
 const T=new Map(),have=new Set();SM.city=[];for(const cc in C)C[cc].cities.forEach((c,i)=>{have.add(c.n);SM.city.push({n:c.n,x:smX(c.lng),y:smY(c.lat),w:i?500:1000})});
 for(const x of PUM.list){if(x.cc!=='IT')continue;const X=smX(x.lng),Y=smY(x.lat),L=T.get(x.addr)||[];let g=L.find(g=>Math.abs(g.x[0]-X)<.15&&Math.abs(g.y[0]-Y)<.15);if(!g){g={n:x.addr,x:[],y:[]};L.push(g);T.set(x.addr,L)}g.x.push(X);g.y.push(Y)}
 const md=a=>a.slice().sort((p,q)=>p-q)[a.length>>1];for(const L of T.values())for(const g of L)if(!have.has(g.n))SM.city.push({n:smName(g.n),x:md(g.x),y:md(g.y),w:g.x.length});
 SM.city.sort((a,b)=>b.w-a.w);{const g=SM.city.slice(),near=(x,y)=>g.some(c=>c.w>=500&&Math.abs(c.x-x)<.07&&Math.abs(c.y-y)<.07);for(const t of PUM.town){const x=smX(t[2]),y=smY(t[1]);if(!have.has(t[0])&&!near(x,y))SM.city.push({n:t[0],x,y,w:Math.min(400,t[3])})}SM.city.sort((a,b)=>b.w-a.w)}
 const N=PUM.list.length;SM.px=new Float32Array(N);SM.py=new Float32Array(N);PUM.list.forEach((x,i)=>{SM.px[i]=smX(x.lng);SM.py[i]=smY(x.lat)});
 const R={};for(const q of PROV){const r=R[q[5]]=R[q[5]]||[0,0,0];r[0]+=q[2]*q[4];r[1]+=q[3]*q[4];r[2]+=q[4]}SM.reg=Object.keys(R).map(n=>[n,R[n][0]/R[n][2],R[n][1]/R[n][2]])}
const SMLayer=L.Renderer.extend({options:{padding:.35},_updatePaths(){},
 _initContainer(){this._container=document.createElement('canvas');this._container.className='smcanvas'},
 _destroyContainer(){L.DomUtil.remove(this._container);delete this._container},
 _update(){if(this._map._animatingZoom&&this._bounds)return;L.Renderer.prototype._update.call(this);const b=this._bounds,c=this._container,sz=b.getSize(),r=Math.min(2,window.devicePixelRatio||1);L.DomUtil.setPosition(c,b.min);c.width=sz.x*r;c.height=sz.y*r;c.style.width=sz.x+'px';c.style.height=sz.y+'px';this._r=r;this._sz=sz;if(this._map===MAPS.g&&MAPS.osm)smLoad();else this.draw()},
 draw(){const g=this._container.getContext('2d'),r=this._r;g.setTransform(r,0,0,r,0,0);this.paint(g,this._sz)},
 paint(g,sz){smInit();const m=this._map,z=m.getZoom(),P=SM.pal[SM.k],k=Math.pow(2,z),o=m.getPixelOrigin().add(this._bounds.min),ox=o.x,oy=o.y,W=sz.x,H=sz.y,D=SM.d,
  vis=G=>G.b[2]*k-ox>-20&&G.b[0]*k-ox<W+20&&G.b[3]*k-oy>-20&&G.b[1]*k-oy<H+20,
  /* linee morbide: ogni vertice diventa una curva tra i punti medi */
  tr=(p,cl)=>{const n=p.length/2,X=j=>p[2*j]*k-ox,Y=j=>p[2*j+1]*k-oy;if(n<3||z<5){g.moveTo(X(0),Y(0));for(let j=1;j<n;j++)g.lineTo(X(j),Y(j));if(cl)g.closePath();return}
   if(cl){const e=n-1;g.moveTo((X(e-1)+X(0))/2,(Y(e-1)+Y(0))/2);for(let j=0;j<e;j++){const q=(j+1)%e;g.quadraticCurveTo(X(j),Y(j),(X(j)+X(q))/2,(Y(j)+Y(q))/2)}g.closePath()}
   else{g.moveTo(X(0),Y(0));for(let j=1;j<n-1;j++)g.quadraticCurveTo(X(j),Y(j),j===n-2?X(n-1):(X(j)+X(j+1))/2,j===n-2?Y(n-1):(Y(j)+Y(j+1))/2)}},
  path=(L,cl)=>{g.beginPath();for(const G of L)for(const p of G.r)tr(p,cl)},st=(c,w,d)=>{g.strokeStyle=c;g.lineWidth=w;g.setLineDash(d||[]);g.stroke()};
  g.lineJoin=g.lineCap='round';g.fillStyle=P.sea;g.fillRect(0,0,W,H);
  const c=D.c.filter(vis),a=D.a.filter(vis),h=Math.min(1.6,.6+z/12);path(c,1);st(P.sea2,26*h);st(P.sea3,12*h);st(P.coast,2.4);
  for(const G of c){g.beginPath();for(const p of G.r)tr(p,1);g.fillStyle=P.land[G.t];g.fill('evenodd');if(z<5){g.setLineDash([]);g.strokeStyle=P.land[G.t];g.lineWidth=.6;g.stroke()}}
  if(z>=5){for(const G of a){g.beginPath();for(const p of G.r)tr(p,1);g.fillStyle=P.land[G.t];g.fill('evenodd');g.strokeStyle=P.land[G.t];g.lineWidth=1;g.setLineDash([]);g.stroke()}}
  const VP=[];if(z>=8){const m0=.012*k,x0=(ox-m0)/k,x1=(ox+W+m0)/k,y0=(oy-m0)/k,y1=(oy+H+m0)/k,X=SM.px,Y=SM.py;for(let i=0;i<X.length;i++)if(X[i]>x0&&X[i]<x1&&Y[i]>y0&&Y[i]<y1)VP.push(i);
   const rr=Math.max(2.5,.0042*k),M=new Map(),S=.012;g.beginPath();for(const i of VP){if(PUM.list[i].hwy)continue;const x=X[i]*k-ox,y=Y[i]*k-oy;g.moveTo(x,y);g.lineTo(x+.01,y);if(z<9)continue;
     const a=Math.floor(X[i]/S),b=Math.floor(Y[i]/S),c=[];for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)for(const j of M.get((a+u)*1e6+b+v)||[]){const d=Math.hypot(X[j]-X[i],Y[j]-Y[i]);if(d<S)c.push([d,j])}c.sort((p,q)=>p[0]-q[0]);for(const e of c.slice(0,4)){g.moveTo(x,y);g.lineTo(X[e[1]]*k-ox,Y[e[1]]*k-oy)}
     const q=a*1e6+b;M.has(q)?M.get(q).push(i):M.set(q,[i])}st(P.town,rr*2)}
  path(D.l.filter(vis),1);g.fillStyle=P.lake;g.fill();st(P.coast,1);
  if(z>=8){path(D.i.filter(vis),1);st(P.pb,1.2,[4,4])}
  if(z>=5){path(a,1);st(P.ab,z>=8?1.8:.9,z>=8?[7,5]:[])}
  path(c,1);st(P.cb,z>=7?2.2:1.3);
  if(z>=6){const s=D.s.filter(vis),w=z<8?1.1:z<10?2.4:z<12?4:6;path(s);if(z>=8)st(P.rc,w+1.6);st(P.rd,w)}
  if(z>=5){const s=D.m.filter(vis),w=z<7?1.4:z<9?2.8:z<11?4.5:z<13?7:9;path(s);if(z>=7)st(P.mc,w+1.8);st(P.mw,w);if(z>=11)st(P.halo,1.2,[9,8])}
  g.setLineDash([]);
  if(z>=10&&this.options.pumps)for(const i of VP){const x=SM.px[i]*k-ox,y=SM.py[i]*k-oy;g.beginPath();g.arc(x,y,z>=12?6:4,0,6.2832);g.fillStyle=PUM.list[i].bc;g.fill();g.strokeStyle='#fff';g.lineWidth=1.5;g.stroke()}
  /* scritte senza sovrapposizioni: prima gli ostacoli (stazioni, depositi, prezzi medi), poi le città per importanza */
  const B=[],hit=q=>B.some(b=>q[0]<b[2]&&q[2]>b[0]&&q[1]<b[3]&&q[3]>b[1]),ob=(la,ln,w,t,u)=>{const x=smX(ln)*k-ox,y=smY(la)*k-oy;B.push([x-w,y-t,x+w,y+u])};
  if(m===MAPS.g)for(const q of SM.ob||[])B.push([q[0]-ox,q[1]-oy,q[2]-ox,q[3]-oy]);
  const wr=(t,x,y,c)=>{g.strokeStyle=P.halo;g.lineWidth=3.2;g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)};g.textBaseline='middle';
  if(z<=8&&z>=4){g.textAlign='center';g.font='italic '+(z<6?11:14)+'px Georgia,serif';g.fillStyle=P.seat;for(const s of SM.seas){const x=smX(s[2])*k-ox,y=smY(s[1])*k-oy,w=g.measureText(s[0]).width/2+4,q=[x-w,y-9,x+w,y+9];if(hit(q))continue;B.push(q);g.fillText(s[0],x,y)}}
  const mn=z<5?1000:z<7?500:z<8?55:z<9?24:z<10?12:z<11?5:z<12?2:1,ff='"Chakra Petch",Inter,system-ui,sans-serif';
  for(const t of SM.city){if(t.w<mn)break;const x=t.x*k-ox,y=t.y*k-oy;if(x<-40||y<-20||x>W+40||y>H+20)continue;const big=t.w>=500,f=big?(z<6?11:z<9?13:17):t.w>=24?(z<9?11:14):(z<11?11:12.5);g.font=(big?'700 ':'600 ')+f+'px '+ff;const w=g.measureText(t.n).width,hh=f/2+2,dd=z<10?6:0;
   const Q=dd?[[x+dd,y,'left'],[x,y+hh+6,'center'],[x,y-hh-6,'center'],[x-dd,y,'right'],[x,y+hh+15,'center'],[x,y-hh-15,'center']]:[0,26,-26,44,-44,62,-62].flatMap(d=>big||!d?[[x,y+d,'center'],[x+50,y+d,'center'],[x-50,y+d,'center']]:Math.abs(d)<27?[[x,y+d,'center']]:[]);
   for(const q of Q){const l=q[2]==='left'?q[0]:q[2]==='right'?q[0]-w:q[0]-w/2,r=[l-3,q[1]-hh,l+w+3,q[1]+hh];if(hit(r))continue;B.push(r);if(dd){g.beginPath();g.arc(x,y,big?3.4:2.2,0,6.2832);g.fillStyle=P.dot;g.fill();g.strokeStyle=P.halo;g.lineWidth=1.2;g.stroke()}g.textAlign=q[2];wr(t.n,q[0],q[1],P.tx);break}}
  if(z>=6&&z<=8){g.textAlign='center';g.font='700 '+(z<7?9:z<8?12:15)+'px '+ff;for(const r of SM.reg){const t=r[0].toUpperCase().split('').join('\u200a'),x=smX(r[2])*k-ox,y=smY(r[1])*k-oy,w=g.measureText(t).width/2+3,q=[x-w,y-8,x+w,y+8];if(hit(q))continue;B.push(q);wr(t,x,y,P.sub)}}}});
geoBase=function(m){if(!m.getPane('geo')){const p=m.createPane('geo');p.style.zIndex=150}const ly=new SMLayer({pane:'geo',pumps:m.getContainer().id==='wmap'}).addTo(m);SM.maps=SM.maps.filter(x=>x._map).concat(ly);m.setMaxZoom(14);m.setMinZoom(4);
 if(m.attributionControl){m.attributionControl.setPrefix(false);m.attributionControl.addAttribution('Natural Earth, openpolis, MIMIT, © OpenStreetMap')}
 const bg=()=>{m.getContainer().style.background=SM.pal[SM.k].sea};bg();
 const c=L.control({position:'topright'});c.onAdd=()=>{const d=L.DomUtil.create('div','smtog');const t=()=>{d.innerHTML='<button type="button" aria-label="Mappa giorno o notte">'+(SM.k==='day'?'🌙 Notte':'☀️ Giorno')+'</button>'};t();L.DomEvent.disableClickPropagation(d);d.addEventListener('click',()=>{SM.k=SM.k==='day'?'night':'day';try{localStorage.setItem('bs_smk',SM.k)}catch(e){}t();bg();ly._update()});return d};c.addTo(m);
 if(m.getContainer().id==='gmap'){const q=L.control({position:'bottomleft'});q.onAdd=()=>{const d=L.DomUtil.create('div','smleg');d.innerHTML='<i style="background:#3fb96a"></i>economico <i style="background:#e0a526"></i>medio <i style="background:#e5534b"></i>caro';return d};q.addTo(m)}
 L.control.scale({imperial:false,position:'bottomleft',maxWidth:90}).addTo(m)};
/* cartellini: colore del marchio a sinistra, prezzo a destra, bordo verde/giallo/rosso = economico/medio/caro */
const smSign=(bc,ini,tx,col)=>L.divIcon({className:'',html:`<div class="smsign" style="--b:${bc};--p:${col}"><i>${esc(ini)}</i><b>${tx}</b></div>`,iconSize:[66,24],iconAnchor:[33,28]});
const smIni=n=>/^pompa bianca/i.test(n)?'PB':n.replace(/[^A-Za-z0-9 ]/g,'').split(' ').filter(Boolean).slice(0,2).map((w,i,a)=>a.length>1?w[0]:w.slice(0,2)).join('').toUpperCase()||'?';
pill=(o=>function(t,c,own){return own?L.divIcon({className:'smown',html:`<div class="smmine" style="--c:${c}">⛽ <b>${t}</b><em></em></div>`,iconSize:[84,28],iconAnchor:[42,14]}):o(t,c,own)})(pill);
euStations=function(){const z=MAPS.g.getZoom(),b=MAPS.g.getBounds().pad(.08),key=EU.fk,s=b.getSouth(),n=b.getNorth(),w=b.getWest(),e=b.getEast(),V=[],skip=new Set(G.stations.map(x=>x.osm).filter(Boolean)),of=new Set((G.bo||[]).map(o=>o.osm).filter(Boolean)),rv=new Set();
 for(const st of G.stations)for(const c of st.comps)if(c.osm)rv.add(c.osm);
 for(const x of EU.list)if(x.lat>s&&x.lat<n&&x.lng>w&&x.lng<e&&!skip.has(x.id))V.push(x);
 const col=x=>{const px=estPx(x,key);return[px,pxCol(px-compTarget(x.cc,key,0))]},add=(l)=>l.addTo(MAPS.osm);
 if(z<12){const M=new Map(),S=z<9?74:62;for(const x of V){const p=MAPS.g.project([x.lat,x.lng]),k=Math.floor(p.x/S)+','+Math.floor(p.y/S),g=M.get(k)||{n:0,x:0,y:0,l:[],o:0};g.n++;g.x+=p.x;g.y+=p.y;if(g.l.length<10)g.l.push(x);if(of.has(x.id))g.o++;M.set(k,g)}
  for(const g of [...M.values()].sort((a,b)=>b.n-a.n)){const cx=g.x/g.n;let cy=g.y/g.n;const d=Math.round(Math.min(40,22+4*Math.log2(g.n))),bx=()=>[cx-d/2-1,cy-d/2-1,cx+d/2+1,cy+d/2+1];for(const dy of[0,-24,24,-46,46]){cy=g.y/g.n+dy;if(!smHit(bx()))break}SM.ob.push(bx());const ll=MAPS.g.unproject([cx,cy]);let a=0,t=0;for(const x of g.l){const p=estPx(x,key);a+=p;t+=p-compTarget(x.cc,key,0)}a/=g.l.length;
   add(L.marker(ll,{icon:L.divIcon({className:'',html:`<div class="smclu${g.o?' of':''}" style="--p:${pxCol(t/g.l.length)};width:${d}px;height:${d}px">${g.n}</div>`,iconSize:[d,d],iconAnchor:[d/2,d/2]}),zIndexOffset:-500}).bindTooltip(num(g.n)+' distributori · media '+pr(a)+' €/L').on('click',()=>MAPS.g.setView(ll,Math.min(14,z+2))))}return}
 const B=SM.ob;V.sort((a,b)=>(of.has(b.id)+rv.has(b.id))-(of.has(a.id)+rv.has(a.id)));
 V.slice(0,900).forEach(x=>{const[px,c0]=col(x),o=of.has(x.id),c=o?'#ffd24a':c0,p=MAPS.g.project([x.lat,x.lng]),r=[p.x-35,p.y-29,p.x+35,p.y+1],free=!smHit(r);if(free)B.push(r);
  const pop=`<b>${esc(x.brand||'Indipendente')}</b> · ${esc(smName(x.addr||''))}${x.hwy?' · autostrada':''}<br><b>${pr(px)} €/L</b> <small>${x.dp&&x.dp[key]!=null?'(prezzo di gioco, scarto reale)':'(stima del gioco)'}</small>${rv.has(x.id)?'<br>Tuo concorrente diretto':''}${o?'<br><b>★ Ha inviato un\'offerta di affiliazione</b> (scheda Marchio)':''}${sbBtn(x)}`;
  add(sbPop(free?L.marker([x.lat,x.lng],{icon:smSign(x.bc,smIni(x.brand||'?'),pr(px),c)}):L.circleMarker([x.lat,x.lng],{radius:6,color:'#fff',weight:2,fillColor:c,fillOpacity:1}),pop))})};
const smHit=r=>SM.ob.some(q=>r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1]);
const smKey=()=>{const c=MAPS.g.getCenter(),s=MAPS.g.getSize();return[c.lat,c.lng,MAPS.g.getZoom(),s.x,s.y,EU.on,EU.fk,G.t].join()};
/* prezzi medi per Paese, senza accavallarsi tra loro e con le mie stazioni */
euOverview=function(){const key=EU.fk,z=MAPS.g.getZoom(),rows=Object.keys(C).map(cc=>({cc,p:compTarget(cc,key,0),c:C[cc].cities[0]})).sort((a,b)=>a.p-b.p),n=rows.length;rows.forEach((r,i)=>{r.col=i<n/3?'#3fb96a':i>=2*n/3?'#e5534b':'#e0a526'});
 rows.sort((a,b)=>C[b.cc].cities.length-C[a.cc].cities.length);for(const r of rows){if(z>=7&&PUM.cc[r.cc])continue;const p=MAPS.g.project([r.c.lat,r.c.lng]);let q=null;for(const dy of[0,-20,20,-40,40]){const b=[p.x-33,p.y+dy-11,p.x+33,p.y+dy+11];if(!smHit(b)){q=b;break}}if(!q)continue;SM.ob.push(q);
  L.marker(MAPS.g.unproject([p.x,q[1]+11]),{icon:ppx(r.cc+' '+pr(r.p),r.col,'cc')}).bindTooltip(esc(C[r.cc].n)+' · prezzo medio stimato '+pr(r.p)+' €/L').on('click',()=>MAPS.g.setView([r.c.lat,r.c.lng],10)).addTo(MAPS.osm)}};
function smLoad(){if(!MAPS.g||!MAPS.osm||!G)return;const z=MAPS.g.getZoom();SM.key=smKey();SM.ob=[];smTidy();MAPS.osm.clearLayers();if(EU.on){if(z<10)euOverview();if(z>=7)euStations()}for(const y of SM.maps)if(y._map===MAPS.g&&y._container)y.draw()}
osmLoad=async function(){if(MAPS.g&&MAPS.osm&&G&&smKey()!==SM.key)smLoad()};
/* le mie stazioni vicine diventano un solo cartellino con il numero; i depositi si spostano sopra */
function smTidy(){if(!MAPS.g||!MAPS.lay)return;const own=[],pj=l=>MAPS.g.project(l.getLatLng());MAPS.lay.eachLayer(l=>{const e=l instanceof L.Marker&&l.getElement();if(!e||!e.classList.contains('smown'))return;const p=pj(l),h=own.find(o=>Math.abs(o.p.x-p.x)<84&&Math.abs(o.p.y-p.y)<30),em=e.querySelector('em');em.textContent='';e.style.display='';if(h){h.n++;e.style.display='none';h.em.textContent='×'+h.n}else{own.push({p,n:1,em});SM.ob.push([p.x-44,p.y-17,p.x+48,p.y+17])}});
 MAPS.lay.eachLayer(l=>{const e=l instanceof L.Marker&&l.getElement(),s=e&&e.querySelector('.mk.site');if(!s)return;const p=pj(l);let b;for(const[x,y]of[[0,0],[0,-34],[0,34],[38,-34],[-38,-34],[62,0],[-62,0],[38,34],[-38,34],[0,-68],[0,68]]){b=[p.x+x-18,p.y+y-18,p.x+x+18,p.y+y+18];s.style.transform=`translate(${x}px,${y}px)`;if(!smHit(b))break}SM.ob.push(b)});
 MAPS.lay.eachLayer(l=>{const e=l instanceof L.Marker&&l.getElement();if(e&&!e.classList.contains('smown')&&e.querySelector('.pill-mk')){const p=pj(l);SM.ob.push([p.x-43,p.y-13,p.x+43,p.y+13])}})}
refreshMapLayer=(o=>function(f){o(f);if(!MAPS.g)return;if(f&&G.stations.length===1&&!(G.sites||[]).length)MAPS.g.setView([G.stations[0].lat,G.stations[0].lng],13,{animate:false});
 /* i concorrenti reali sono già disegnati con il cartellino: niente doppioni */
 const real=[];for(const s of G.stations)for(const c of s.comps)if(c.osm)real.push(c);MAPS.lay.eachLayer(l=>{if(l instanceof L.Marker&&EU.on){const q=l.getLatLng(),e=l.options.icon&&l.options.icon.options;if(e&&e.className===''&&/pill-mk "/.test(e.html||'')&&real.some(c=>c.lat===q.lat&&c.lng===q.lng))MAPS.lay.removeLayer(l)}});
 smLoad()})(refreshMapLayer);
