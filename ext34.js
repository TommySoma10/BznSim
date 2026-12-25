/* ---------- ext34: distributori reali incorporati ----------
   Italia: anagrafica e prezzi del ministero (MIMIT, IODL 2.0). Estero: zone attorno alle città del gioco da OpenStreetMap (ODbL), dove scaricate.
   Posizione e marchio sono veri; il prezzo parte dallo scarto reale rispetto alla mediana nazionale e poi segue il mercato del gioco. */
/* Marchi verificati sull'elenco MIMIT del 24/12/2026: in Italia nessun impianto Esselunga, Gulf, E.Leclerc o BP; Carrefour e Total solo residui; Api e IP sono un'unica bandiera */
for(const k of ['esselunga','api'])if(BR[k])BR[k].off=1;
if(BR.bp&&!BR.bp.cty)BR.bp.cty=Object.keys(C);
for(const k of ['bp','gulf','leclerc','carrefour','total'])if(BR[k]&&BR[k].cty)BR[k].cty=BR[k].cty.filter(c=>c!=='IT');
const PUM={list:[],cc:{},date:''};
function pumDec(x,cc,B,P,med){const s=atob(x),o=[];let i=0,la=0,lo=0;const V=()=>{let n=0,m=1,c;do{c=s.charCodeAt(i++);n+=(c&127)*m;m*=128}while(c>127);return n},Z=()=>{const n=V();return n&1?-(n+1)/2:n/2},bos=B.map(n=>n?pumBr(n,cc):null);
 while(i<s.length){la+=Z();lo+=Z();const b=V(),k=b>>1,p=P[V()],q=V(),r=V(),un=n=>{n--;return(n&1?-(n+1)/2:n/2)/1000},dp={};if(q)dp.b95=un(q);if(r)dp.d=un(r);const bo=bos[k],nm=B[k]||'Pompa bianca';
  o.push({id:'p'+cc+la+'_'+lo,name:nm+' '+p,brand:bo?bo.n:nm,bn:nm,bo,bc:bo?bo.c:'#8896a6',lat:la/1e4,lng:lo/1e4,cc,hwy:!!(b&1),addr:p,emb:1,dp:q||r?dp:null,get rp(){if(!this.dp)return undefined;const z={};for(const g in this.dp)z[g]=Math.round((compTarget(cc,g,0)+this.dp[g])*1000)/1000;return z}})}
 return o}
/* marchio del gioco solo se il nome coincide davvero: «Totalgas» non è TotalEnergies */
function pumBr(n,cc){const a=n.toLowerCase().replace(/[^a-z0-9]/g,'');return Object.values(BR).find(b=>!b.off&&(b.n.toLowerCase().replace(/[^a-z0-9]/g,'')===a||b.id===a))||null}
if(typeof PUMPS!=='undefined'){PUM.date=PUMPS.date;PUM.list=pumDec(PUMPS.it.x,'IT',PUMPS.it.b,PUMPS.it.c);for(const e of PUMPS.eu)PUM.list=PUM.list.concat(pumDec(e.x,e.cc,e.b,e.c));for(const x of PUM.list)(PUM.cc[x.cc]=PUM.cc[x.cc]||[]).push(x)}
/* EU.list resta l'elenco usato ovunque: ai dati scaricati si aggiungono quelli incorporati, senza doppioni */
{let v=EU.list||[];const mix=()=>{const it=v.some(x=>x.cc==='IT'),b=EU.box;return v.concat(PUM.list.filter(x=>x.cc==='IT'?!it:!(b&&v.length&&x.lat>b[0]&&x.lng>b[1]&&x.lat<b[2]&&x.lng<b[3])))};let c=mix();
 Object.defineProperty(EU,'list',{get:()=>c,set(n){v=(n||[]).filter(x=>!x.emb);c=mix()}})}
const pumD2=(x,la,lo,cl)=>{const a=(x.lat-la)*111,b=(x.lng-lo)*111*cl;return a*a+b*b};
nearReal=(o=>function(st){const L=PUM.cc[st.cc]||EU.list;if(!L.length)return o(st);const cl=Math.cos(st.lat*Math.PI/180),n={hwy:3,main:5,urban:7,rural:4}[st.road]||4,src=EU.list.length>PUM.list.length||!PUM.cc[st.cc]?EU.list:L;
 let out=[];for(const R of st.road==='hwy'?[30]:[4,10,20]){out=[];for(const x of src){if(x.cc!==st.cc||Math.abs(x.lat-st.lat)>.3||st.road==='hwy'&&!x.hwy||st.road!=='hwy'&&x.hwy)continue;const d=Math.sqrt(pumD2(x,st.lat,st.lng,cl));if(d>=.06&&d<=R)out.push({d,x})}if(out.length>=2)break}
 if(out.length<2&&st.road==='hwy')for(const x of src){if(x.cc!==st.cc||x.hwy)continue;const d=Math.sqrt(pumD2(x,st.lat,st.lng,cl));if(d>=.06&&d<=10)out.push({d,x})}
 return out.sort((a,b)=>a.d-b.d).slice(0,n).map(q=>q.x)})(nearReal);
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
function pumCard(){const it=(PUM.cc.IT||[]).length;if(!it)return'';const e=Object.keys(PUM.cc).filter(c=>c!=='IT'),me=G.stations.filter(s=>s.osm).length;
 return card('Distributori reali',`<p><b>${num(it)}</b> impianti italiani veri, con posizione e marchio, dall'elenco del ministero del ${esc(PUM.date)}.${e.length?' All\'estero: '+e.map(c=>esc(C[c].n)+' ('+num(PUM.cc[c].length)+')').join(', ')+'.':''} ${me?num(me)+' tue stazioni su '+G.stations.length+' stanno sul posto di un impianto reale.':''}</p>
 <p class="muted">Negli altri Paesi i concorrenti sono generati dal gioco e segnati così in «Mercato locale». Le vendite, i caratteri e le trattative sono sempre inventati. Fonti: MIMIT, Osservatorio prezzi carburanti (IODL 2.0)${e.length?' · © OpenStreetMap contributors (ODbL)':''}.</p>`)}
{const b=PAN.day;PAN.day=()=>b()+pumCard()}
