/* ---------- ext27: attriti logistici (magnate) ----------
   Prima ogni carico (greggio, spedizioni fra siti) arrivava esattamente alla data prevista. Nella realtà i tempi variano:
   code ai terminal, maltempo, controlli, traffico. Qui: variazione normale dei tempi (quasi sempre un po' più lenti che da tabella)
   e una coda lunga di ritardi seri (circa 1 carico su 20 tarda da +50% a +150%). In più tre eventi che ritardano tutti i carichi in viaggio. */
const LGX={sd:.10,pBig:.05,bigLo:.5,bigHi:1.5,min:.95};
function lgFactor(){const g=typeof gauss==='function'?gauss():0;let f=1+Math.abs(g)*LGX.sd+.02;if(Math.random()<LGX.pBig)f+=LGX.bigLo+Math.random()*(LGX.bigHi-LGX.bigLo);return Math.max(LGX.min,f)}
function lgJitter(){if(!G||G.mode!=='magnate'||!G.ships)return;
 for(const x of G.ships){if(x.j)continue;x.j=1;const left=x.eta-G.t;if(left<=0)continue;const f=lgFactor(),ne=G.t+Math.round(left*f);x.eta=ne;x.delay=Math.round((ne-G.t-left)/1440*10)/10;
  if(f>1.3&&x.delay>=.5&&typeof note==='function'){const s=siteById(x.to);note('⏳ Carico in ritardo di '+num(x.delay,1)+' giorni verso '+(s?s.name:'?')+' ('+keyName(x.key)+', '+lit(x.L)+'): '+LGDELAY[rint(0,LGDELAY.length-1)],'warn')}}}
const LGDELAY=['coda al terminal','maltempo','controlli doganali','traffico sul percorso','attesa del pilota in porto','guasto al mezzo'];
buyCrude=(o=>function(){const r=o.apply(this,arguments);lgJitter();return r})(buyCrude);
transferInv=(o=>function(){const r=o.apply(this,arguments);lgJitter();return r})(transferInv);
function lgDelayAll(dMin,dMax,mode,why){if(!G||!G.ships||!G.ships.length)return 0;let n=0;
 for(const x of G.ships){if(mode&&(x.mode||'').toLowerCase().indexOf(mode)<0)continue;const d=dMin+Math.random()*(dMax-dMin);x.eta+=Math.round(d*1440);x.delay=Math.round(((x.delay||0)+d)*10)/10;n++}
 if(n&&G.mode==='magnate')note('⏳ '+why+': '+n+' carichi in viaggio rallentati di '+num(dMin,0)+'–'+num(dMax,0)+' giorni','warn');return n}
EVENTS.push(
 {n:'Tempesta nel Mediterraneo: porti chiusi',t:'Le navi aspettano fuori dai porti: i carichi via mare arrivano in ritardo.',e:[{k:'bas',v:.012,tot:5,cc:'?',fam:'dsl'}],fn(){lgDelayAll(2,6,'nav','Porti chiusi per maltempo')}},
 {n:'Sciopero degli autotrasportatori',t:'Strade bloccate: le consegne su gomma slittano e il trasporto costa di più.',e:[{k:'bas',v:.010,tot:4,cc:'?'}],fn(){lgDelayAll(1,3,'autocisterna','Sciopero dei camionisti')}},
 {n:'Congestione ai terminal di greggio',t:'Code alle banchine: ogni petroliera aspetta il suo turno.',e:[],fn(){lgDelayAll(1,4,'nave','Congestione ai terminal')}});
