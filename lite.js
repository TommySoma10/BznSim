/* ===== versione Lite: tutto offline, mappa generica senza immagini, solo nomi delle città ===== */
const LITE=true;
{const nope=()=>Promise.reject(new TypeError('Versione Lite: nessuna connessione usata'));window.fetch=nope;}
OFFMAP.m=OFFMAP.s={type:'GeometryCollection',geometries:[]};
L.tileLayer=()=>L.layerGroup();
document.addEventListener('DOMContentLoaded',()=>{const f=()=>document.body.classList.toggle('phone',innerWidth<700);f();addEventListener('resize',f)});

/* ---- Lite: nessuna funzione di rete resta proposta ----
   Il gioco completo offre ricerca indirizzi, distributori reali (Overpass), prezzi MIMIT, quota (open-meteo), TomTom, mappe con immagini.
   Qui le schede e i tasti che le usano vengono tolti dalla pagina dopo ogni render, e i testi che parlano di internet vengono resi neutri. */
{
 const CARDS=['Cerca un indirizzo','Prezzi reali Italia e diagnostica','Rivali reali'];
 const TXT=[[/Strada non riconosciuta \(serve internet\): scegli tu il tipo\./g,'Scegli tu il tipo di strada.'],
  [/Nessun dato reale raggiungibile: genero i concorrenti in base alla zona\./g,'Concorrenti generati in base alla zona.'],
  [/Cerco i distributori reali intorno…/g,'Concorrenti generati in base alla zona.'],
  [/\(stima: non ancora verificata online\)/g,'(stima)'],
  [/Gestisci un distributore su mappe reali\./g,'Gestisci un distributore su una mappa semplificata, senza bisogno di internet.'],
  [/Posizioni e marchi vengono da OpenStreetMap; i prezzi sono una stima/g,'I prezzi sono una stima']];
 const kill=e=>{if(e&&e.parentNode)e.remove()};
 function sanitize(){
  document.querySelectorAll('.card').forEach(c=>{const h=c.querySelector('h3');if(h&&CARDS.includes(h.textContent.trim()))kill(c)});
  /* indirizzi: wizard (waddr), acquisto sito (bsgeo), spostamento (sitemove) */
  const w=document.getElementById('waddr');if(w){const r=w.closest('.row');const l=r&&r.previousElementSibling;if(l&&l.tagName==='LABEL')kill(l);kill(document.getElementById('wres'));kill(r)}
  document.querySelectorAll('[data-a=bsgeo]').forEach(b=>{kill(b)});
  document.querySelectorAll('[data-a=sitemove]').forEach(b=>{const c=b.closest('.card');kill(c)});
  document.querySelectorAll('[data-a=elev],[data-a=euzoom],[data-a=euretry],[data-a=nettest],[data-a=mmfetch],[data-a=wpick]').forEach(kill);
  const tt=document.querySelector('[data-ch=ttkey]');if(tt){const r=tt.closest('.row');const n=r&&r.nextElementSibling;if(n&&n.tagName==='P')kill(n);kill(r)}
  document.querySelectorAll('#eust').forEach(e=>{if(e.textContent)e.textContent=''});
  const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=tw.nextNode()){let t=n.nodeValue,o=t;if(t.length<12)continue;for(const [a,b] of TXT)t=t.replace(a,b);if(t!==o)n.nodeValue=t}
 }
 let pend=0;const sched=()=>{if(pend)return;pend=1;requestAnimationFrame(()=>{pend=0;try{sanitize()}catch(e){}})};
 document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(sched).observe(document.body,{childList:true,subtree:true,characterData:false});sched()});
 /* le funzioni che scrivono messaggi di rete non devono mostrarli */
 euStatus=()=>{};euZoomBtn=()=>{};euRetry=()=>{};
}
