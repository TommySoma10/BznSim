/* ===== v2.7: backup dei salvataggi ===== */
const bkGet=()=>{G.bk=G.bk||{mode:'ask',every:30,last:dayOf(G.t),n:0};return G.bk};
function bkDownload(){try{if(G.slot)saveGame();const s=JSON.stringify(G,slReplacer),nm=(G.mode==='magnate'?(G.co&&G.co.name):(G.stations[0]&&G.stations[0].name)||'stazione')||'partita',
  d=dateOf(G.t).toISOString().slice(0,10),b=new Blob([s],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);
  a.download='benzinaio-backup-'+String(nm).replace(/[^\w]+/g,'-').toLowerCase()+'-'+d+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  const k=bkGet();k.last=dayOf(G.t);k.n++;try{localStorage.setItem('bs_bk_at',String(Date.now()))}catch(e){}return true}catch(e){toast('Backup non riuscito','warn');return false}}
function dailyBackup(){if(!G)return;const k=bkGet();if(k.mode==='off'||!k.every)return;const dy=dayOf(G.t);if(dy-k.last<k.every)return;
 if(k.mode==='auto'){if(bkDownload())toast('💾 Backup scaricato nei Download','ok');return}
 const m=$('#modal');if(m&&!m.hidden)return;k.last=dy-k.every+3;
 ask('💾 Sono passati '+k.every+' giorni di gioco dall\'ultimo backup. Scaricare un file di salvataggio da tenere al sicuro?',()=>{if(bkDownload())toast('Backup scaricato','ok')},{yes:'Scarica backup',no:'Più tardi'})}
function bkCard(){if(!G)return'';const k=bkGet();
 return`<div class="card" style="margin-top:.8rem"><h4>Backup automatico</h4><p class="muted">I salvataggi stanno nel browser: se cancelli i dati del sito li perdi. Un file di backup si può reimportare con «Importa file».</p>
 <div class="row wrap"><label>Modalità</label><select data-ch="bkmode">${opt([['ask','Chiedimi ogni tot giorni'],['auto','Scarica da solo ogni tot giorni'],['off','Nessun promemoria']],k.mode)}</select><label>Ogni</label><select data-ch="bkevery">${opt([[7,'7 giorni'],[30,'30 giorni'],[90,'90 giorni'],[365,'un anno']],k.every)}</select><button class="btn sm" data-a="bknow">Scarica ora</button></div>
 <p class="muted">Ultimo backup: ${k.n?'giorno di gioco '+k.last+' · '+k.n+' scaricati':'mai'}. Il download automatico può chiedere il permesso al browser la prima volta.</p></div>`}
CHG.bkmode=el=>{bkGet().mode=el.value;slotsModal()};CHG.bkevery=el=>{bkGet().every=+el.value;slotsModal()};
ACT.bknow=()=>{if(bkDownload()){toast('Backup scaricato','ok');slotsModal()}};
