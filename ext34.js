/* ---------- ext34: distributori reali incorporati ----------
   Italia: anagrafica e prezzi del ministero (MIMIT, IODL 2.0). Estero: zone attorno alle città del gioco da OpenStreetMap (ODbL), dove scaricate.
   Posizione e marchio sono veri; il prezzo parte dallo scarto reale rispetto alla mediana nazionale e poi segue il mercato del gioco. */
/* Marchi verificati sull'elenco MIMIT del 24/12/2026: in Italia nessun impianto Esselunga, Gulf, E.Leclerc o BP; Carrefour e Total solo residui; Api e IP sono un'unica bandiera */
for(const k of ['esselunga','api'])if(BR[k])BR[k].off=1;
if(BR.bp&&!BR.bp.cty)BR.bp.cty=Object.keys(C);
for(const k of ['bp','gulf','leclerc','carrefour','total'])if(BR[k]&&BR[k].cty)BR[k].cty=BR[k].cty.filter(c=>c!=='IT');
if(!BR.lukoil)BR.lukoil={id:'lukoil',n:'Lukoil',c:'#d5212e',c2:'#ffffff',pull:1.01,mk:.024,pg:'Ecto 100',pd:'Ecto Diesel',cty:[],real:1};
const PUM={list:[],cc:{},date:'',osm:'',town:[],nb:{}};
/* un impianto: pochi numeri in memoria, il resto si ricava dalle tabelle del Paese (sono più di 150.000) */
class PumX{constructor(T,a,o,b,p,d){this.T=T;this.lat=a/1e4;this.lng=o/1e4;this.k=b;this.p=p;this.dp=d}
 get cc(){return this.T.cc}get hwy(){return !!(this.k&1)}get bo(){return this.T.bo[this.k>>1]}get bc(){const b=this.bo;return b?b.c:'#8896a6'}get bn(){return this.T.b[this.k>>1]||'Pompa bianca'}get brand(){const b=this.bo;return b?b.n:this.bn}
 get addr(){return this.T.c[this.p]}get name(){return this.bn+' '+this.addr}get emb(){return 1}get id(){return'p'+this.T.cc+Math.round(this.lat*1e4)+'_'+Math.round(this.lng*1e4)}
 get rp(){if(!this.dp)return undefined;const z={};for(const g in this.dp)z[g]=Math.round((compTarget(this.T.cc,g,0)+this.dp[g])*1000)/1000;return z}}
function pumRd(x){const s=atob(x);let i=0;const V=()=>{let n=0,m=1,c;do{c=s.charCodeAt(i++);n+=(c&127)*m;m*=128}while(c>127);return n};return{V,Z:()=>{const n=V();return n&1?-(n+1)/2:n/2},more:()=>i<s.length}}
function pumDec(e,cc,pz){const R=pumRd(e.x),T={cc,b:e.b,c:e.c,bo:e.b.map(n=>n?pumBr(n):null)},o=[],un=n=>{n--;return(n&1?-(n+1)/2:n/2)/1000};let la=0,lo=0;
 while(R.more()){la+=R.Z();lo+=R.Z();const b=R.V(),p=R.V();let d=null;if(pz){const q=R.V(),r=R.V();if(q||r){d={};if(q)d.b95=un(q);if(r)d.d=un(r)}}o.push(new PumX(T,la,lo,b,p,d))}
 if(e.q){const Q=pumRd(e.q),n=new Uint16Array(e.c.length);for(const x of o)n[x.p]++;let a=0,b=0;e.c.forEach((t,i)=>{a+=Q.Z();b+=Q.Z();PUM.town.push([t,a/100,b/100,n[i],cc])})}
 PUM.cc[cc]=o;PUM.list=PUM.list.concat(o)}
/* marchio del gioco solo se il nome coincide davvero: «Totalgas» non è TotalEnergies */
const PUMB={};for(const b of Object.values(BR))if(!b.off)for(const k of[b.n,b.id]){const a=k.toLowerCase().replace(/[^a-z0-9]/g,'');if(!PUMB[a])PUMB[a]=b}
function pumBr(n){return PUMB[n.toLowerCase().replace(/[^a-z0-9]/g,'')]||null}
if(typeof PUMPS!=='undefined'){PUM.date=PUMPS.date;PUM.osm=PUMPS.osm||'';pumDec(PUMPS.it,'IT',1);for(const e of PUMPS.eu)if(C[e.cc])pumDec(e,e.cc,0);
 /* un marchio è proposto solo nei Paesi dove ha davvero degli impianti */
 for(const b of Object.values(BR))b.cty=(b.cty||Object.keys(C)).filter(c=>!PUM.cc[c]);
 for(const cc in PUM.cc){const n=PUM.nb[cc]={};for(const x of PUM.cc[cc]){const b=x.bo;if(b)n[b.id]=(n[b.id]||0)+1}const mn=Math.max(2,Math.min(8,PUM.cc[cc].length/400));for(const k in n)if(n[k]>=mn&&!(cc==='IT'&&/^(carrefour|total)$/.test(k)))BR[k].cty.push(cc)}}
/* i marchi più diffusi nel Paese per primi */
brandsFor=(o=>function(cc){const n=PUM.nb[cc],l=o(cc);return n?l.sort((a,b)=>(n[b.id]||0)-(n[a.id]||0)):l})(brandsFor);
/* EU.list resta l'elenco usato ovunque: ai dati scaricati si aggiungono quelli incorporati, senza doppioni */
{let v=EU.list||[];const mix=()=>{const it=v.some(x=>x.cc==='IT'),b=EU.box;return v.concat(PUM.list.filter(x=>x.cc==='IT'?!it:!(b&&v.length&&x.lat>b[0]&&x.lng>b[1]&&x.lat<b[2]&&x.lng<b[3])))};let c=mix();
 Object.defineProperty(EU,'list',{get:()=>c,set(n){v=(n||[]).filter(x=>!x.emb);c=mix()}})}
const pumD2=(x,la,lo,cl)=>{const a=(x.lat-la)*111,b=(x.lng-lo)*111*cl;return a*a+b*b};
nearReal=(o=>function(st){const L=PUM.cc[st.cc]||EU.list;if(!L.length)return o(st);const own=new Set(typeof G!=='undefined'&&G&&G.stations?G.stations.map(s=>s.osm).filter(Boolean):[]),cl=Math.cos(st.lat*Math.PI/180),n={hwy:3,main:5,urban:7,rural:4}[st.road]||4,src=EU.list.length>PUM.list.length||!PUM.cc[st.cc]?EU.list:L;
 let out=[];for(const R of st.road==='hwy'?[30,60]:[4,10,20,40,80]){out=[];for(const x of src){if(x.cc!==st.cc||Math.abs(x.lat-st.lat)*111>R||st.road==='hwy'&&!x.hwy||st.road!=='hwy'&&x.hwy)continue;const d=Math.sqrt(pumD2(x,st.lat,st.lng,cl));if(d>=.06&&d<=R)out.push({d,x})}if(out.length>=3)break}
 if(out.length<3&&st.road==='hwy'){const a=[];for(const x of src){if(x.cc!==st.cc||x.hwy)continue;const d=Math.sqrt(pumD2(x,st.lat,st.lng,cl));if(d>=.06&&d<=40)a.push({d,x})}out=out.concat(a.sort((p,q)=>p.d-q.d).slice(0,3-out.length))}
 if(own.size)out=out.filter(q=>!own.has(q.x.id));return out.sort((a,b)=>a.d-b.d).slice(0,n).map(q=>q.x)})(nearReal);
genComps=(o=>function(st,real){const r=o(st,real),src=real&&real.length?real:nearReal(st);if(src.length)for(const c of st.comps){const x=src.find(q=>Math.abs(q.lat-c.lat)<1e-7&&Math.abs(q.lng-c.lng)<1e-7);if(x){c.osm=x.id;if(x.emb){c.n=x.brand;c.pl=x.addr;c.b=x.bo?x.bo.id:'white'}}}return r})(genComps);
/* sceglie un impianto reale a caso che rispetta la condizione, senza passare tutti i 24.000 */
function pumPick(cond,max){const L=EU.list,n=L.length;if(!n)return null;let i=rint(0,n-1);const st=[7919,10007,12553,15013][rint(0,3)];for(let k=0;k<Math.min(n,max==null?6000:max);k++){i=(i+st)%n;if(cond(L[i]))return L[i]}return null}
function pumNear(cc,lat,lng,road,R){const L=(PUM.cc[cc]||[]).filter(x=>x.hwy===(road==='hwy')&&pumD2(x,lat,lng,Math.cos(lat*Math.PI/180))<R*R&&!G.stations.some(s=>s.osm===x.id));return L.length?L[rint(0,L.length-1)]:null}
/* le stazioni di partenza e quelle in vendita stanno dove c'è davvero un distributore */
buyStationFree=(o=>function(a){const x=PUM.cc[a.cc]&&!a.osm&&pumNear(a.cc,a.lat,a.lng,a.road,a.road==='hwy'?35:8);if(x)a=Object.assign({},a,{lat:x.lat,lng:x.lng});const n=G.stations.length,r=o(a),s=G.stations[n];if(x&&s){s.osm=x.id;s.addr=x.addr;s.was=x.brand}return r})(buyStationFree);
/* il nome identifica l'affiliata nei contratti: deve essere unico */
function pumWho(n){const T=new Set(G.contracts.map(c=>c.who.replace(' (affiliata)','')).concat((G.bo||[]).map(o=>o.who)));let k=1,w=n;while(T.has(w))w=n+' '+(++k);return w}
const pumOffer=x=>({id:'b'+(G.nid++),kind:'fr',who:pumWho(x.name+(x.addr&&!x.emb?' · '+x.addr:'')),osm:x.id,cur:x.brand||'indipendente',cc:x.cc||countryOf(x)||nearestCountry(x),lat:x.lat,lng:x.lng,road:x.hwy?'hwy':'main',Lw:rint(2,8)*10000*(x.hwy?1.6:1),mk:offMk(x.lat,x.lng),weeks:rint(52,156),exp:G.t+10*1440,real:1});
const pumTag=o=>o.osm?'<small class="pos">📍 impianto reale'+(o.pl?' · '+esc(o.pl):'')+'</small>':'<small class="muted">generato dal gioco</small>';
function pumCard(){const it=(PUM.cc.IT||[]).length;if(!it)return'';const e=Object.keys(PUM.cc).filter(c=>c!=='IT').sort((a,b)=>PUM.cc[b].length-PUM.cc[a].length),me=G.stations.filter(s=>s.osm).length;
 return card('Distributori reali',`<p><b>${num(PUM.list.length)}</b> impianti veri in ${e.length+1} Paesi, con posizione e marchio: <b>${num(it)}</b> impianti italiani veri dall'elenco del ministero del ${esc(PUM.date)}${e.length?', gli altri da OpenStreetMap ('+esc(PUM.osm)+')':''}. ${me?num(me)+' tue stazioni su '+G.stations.length+' stanno sul posto di un impianto reale.':''}</p>
 ${e.length?`<details><summary>Impianti per Paese</summary><p>${e.map(c=>esc(C[c].n)+' '+num(PUM.cc[c].length)).join(' · ')}</p></details>`:''}
 <p class="muted">All'estero la mappa è compilata da volontari: qualche impianto può mancare, essere chiuso o senza marchio. Prezzi, vendite, caratteri e trattative sono di gioco. Fonti: MIMIT, Osservatorio prezzi carburanti (IODL 2.0)${e.length?' · © OpenStreetMap contributors (ODbL)':''}.</p>`)}
{const b=PAN.day;PAN.day=()=>b()+pumCard()}
