/* ext21: prodotti standard producibili, rifornimento automatico affiliate */
const STD={
 b95:{fam:'gas',tier:'std',rec:{ref:.38,fcc:.22,alk:.15,isom:.15,eth:.10},add:{}},
 b98:{fam:'gas',tier:'prem',rec:{ref:.40,alk:.30,etbe:.20,fcc:.10},add:{det:250,fm:60}},
 d:{fam:'dsl',tier:'std',add:{}},
 dp:{fam:'dsl',tier:'prem',add:{det:250,lub:100}},
 hvo:{fam:'dsl',tier:'std',rec:{hvo:1},add:{}}};
function stdProd(id){const b=STD[id];if(!b)return null;let rec=b.rec;if(!rec)rec=cfppWinter(G.t)?{ulsd:.67,kero:.20,hvo:.06,fame:.07}:{ulsd:.93,fame:.07};
 return{id,n:finfo(id).n,fam:b.fam,tier:b.tier,rec,add:b.add,std:1}}
function affSupply(c,need){
 const key='fin:'+c.fid,p=G.products.find(x=>x.id===c.fid)||stdProd(c.fid);if(!p)return;
 const cand=G.sites.map(s=>({s,d:dist(s,c)})).filter(x=>x.d<1200);if(!cand.length)return;
 let have=0;for(const x of cand)have+=x.s.inv[key]||0;if(have>=need*1.2)return;
 const L0=Math.floor(Math.max(need*8-have,need*2)/1000)*1000;if(L0<1000)return;
 let best=null,bs=-1e9;for(const x of cand){const s=x.s,free=s.cap-siteTot(s)-inboundTo(s);if(free<L0*1.05)continue;
  let cov=0;for(const k in p.rec)cov+=Math.min(1,(s.inv['c:'+k]||0)/(p.rec[k]*L0))*p.rec[k];const sc=cov*60-x.d;if(sc>bs){bs=sc;best=x.s}}
 if(!best)return;const s=best;
 for(const k in p.rec){const miss=Math.ceil(p.rec[k]*L0-(s.inv['c:'+k]||0));if(miss>0){const r=marketBuy(s,'c:'+k,miss);if(!r.ok)return}}
 produce(s,c.fid,L0)}
{const b=PAN.cont;PAN.cont=()=>card('Rifornimento affiliate',`<label class="chk"><input type="checkbox" data-ch="affauto" ${G.affAuto!==false?'checked':''}> Rifornisci automaticamente le affiliate dai miei siti</label><p class="muted">Se manca scorta, il sito più adatto usa i componenti delle tue raffinerie (o li compra sul mercato) e produce il carburante: benzina 95/98, gasolio, premium e HVO standard, oppure i tuoi carburanti.</p>`)+b()}
CHG.affauto=el=>{G.affAuto=el.checked};

/* pilota automatico: manutenzione preventiva delle unità oltre l'80% di usura */
{const ra=refineryAuto;refineryAuto=function(s){ra(s);if(!(s.autoCrude&&s.autoSell)||s.down>0||typeof refU!=='function')return;const u=refU(s);
 for(const x of RU){if(u[x[0]]>80){const c=s.val*x[5]*.8;if(G.cash>c*4){G.cash-=c;G.fin.opex+=c;s.down=3;s.revU=x[0];s.turn=0;note('🔧 Pilota automatico: revisione di '+x[1].toLowerCase()+' in '+s.name,'ok');break}}}}}
