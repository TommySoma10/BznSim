"""t92: mappa stilizzata della Lite (disegno, nomi, segnalini, giorno/notte, nessuna rete) e presenza all'estero da magnate."""
import sys,os
BS=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,BS)
src=open(BS+'/t90.py').read();exec(src[:src.index("with sync_playwright() as p:")])
PIX="""()=>{const y=SM.maps.find(y=>y._map===MAPS.g),c=y._container,g=c.getContext('2d'),s=new Set();for(let i=4;i<c.width;i+=Math.ceil(c.width/40))for(let j=4;j<c.height;j+=Math.ceil(c.height/40))s.add([...g.getImageData(i,j,1,1).data].slice(0,3).join());return s.size}"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=start(b,'regional');net=[]
    pg.on('request',lambda r:net.append(r.url) if r.url.startswith('http') else None)
    pg.evaluate("setTab('mappa',true)");pg.wait_for_timeout(700)
    for z in (4,5,7,9,11,12,14):
        pg.evaluate("z=>MAPS.g.setView([45.4642,9.19],z,{animate:false})",z);pg.wait_for_timeout(120);n=pg.evaluate(PIX);ck(f'zoom {z}: mappa disegnata',n>=(2 if z==14 else 5),n)
    r=pg.evaluate("""()=>{const f=(n,a,b)=>{const c=SM.city.find(c=>c.n===n);return c&&Math.hypot((c.x-smX(b))*110,(c.y-smY(a))*110)};return{n:SM.city.length,d:[f('Milano',45.464,9.19),f('Bergamo',45.695,9.67),f('Lecce',40.352,18.17),f('Reggio di Calabria',38.11,15.65),f('Sassari',40.727,8.56)]}}""")
    ck('oltre 5000 comuni, posizioni giuste (<8 km circa)',r['n']>5000 and all(d is not None and d<10 for d in r['d'] if d is not None) and sum(d is not None for d in r['d'])>=4,r)
    r=pg.evaluate("""()=>{const o=[];for(const z of[7,9,10,11]){MAPS.g.setView([45.4642,9.19],z,{animate:false});SM.key='';osmLoad();let t=0;MAPS.osm.eachLayer(l=>{const m=/smclu.*>(\\d+)<\\/div>/.exec(l.options.icon&&l.options.icon.options.html||'');if(m)t+=+m[1]});const b=MAPS.g.getBounds().pad(.08),sk=new Set(G.stations.map(s=>s.osm));o.push([z,t,PUM.list.filter(x=>x.lat>b.getSouth()&&x.lat<b.getNorth()&&x.lng>b.getWest()&&x.lng<b.getEast()&&!sk.has(x.id)).length])}return o}""")
    ck('gruppi: la somma è esattamente il numero di impianti nell\'area',all(x[1]==x[2]>0 for x in r),r)
    r=pg.evaluate("""()=>{MAPS.g.setView([45.4642,9.19],13,{animate:false});SM.key='';osmLoad();const R=[...document.querySelectorAll('#gmap .smsign,#gmap .smmine')].filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect());let k=0;for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++)if(R[i].left<R[j].right-3&&R[i].right>R[j].left+3&&R[i].top<R[j].bottom-3&&R[i].bottom>R[j].top+3)k++;return[R.length,k,MAPS.osm.getLayers().length]}""")
    ck('cartellini non sovrapposti',r[0]>10 and r[1]==0,r)
    pg.evaluate("()=>{const l=MAPS.osm.getLayers().find(l=>l.options.icon);l.fire('click')}");pg.wait_for_timeout(300);ck('scheda dell\'impianto al tocco','€/L' in (pg.text_content('.leaflet-popup-content') or ''))
    pg.evaluate("MAPS.g.closePopup()");a=pg.evaluate("SM.k");pg.click('#gmap .smtog button');ck('giorno/notte',pg.evaluate("SM.k")!=a);pg.click('#gmap .smtog button')
    pg.click('#gmap .leaflet-control-zoom-out');pg.wait_for_timeout(700);k=pg.evaluate("SM.key===smKey()");ck('dopo lo zoom la mappa è aggiornata',k)
    r=pg.evaluate("()=>{const t=performance.now();for(let i=0;i<10;i++){SM.key='';osmLoad()}return Math.round((performance.now()-t)/10)}");ck('ridisegno veloce (<120 ms)',r<120,r)
    # estero: con un deposito in Francia le stazioni francesi chiedono l'affiliazione, senza no
    r=pg.evaluate("""()=>{const go=()=>{let n=0;G.co.rep=90;for(let i=0;i<1500;i++){G.bo=[];genBrandOffers();n+=G.bo.filter(x=>x.kind==='fr'&&x.cc==='FR').length}return n};const a=go(),m=buySite('depot','FR','Lione',5e6),b=go();G.bo=[];return[a,m.ok,b]}""")
    ck('estero: deposito in Francia → affiliazioni francesi',r[0]==0 and r[1] and r[2]>0,r)
    ck('nessuna richiesta di rete',not net,net[:3]);ck('nessun errore',not pg.errs,pg.errs[:3])
    pg=start(b,'st');pg.evaluate("setTab('mappa',true)");pg.wait_for_timeout(800);ck('stazione singola: rivali sulla mappa',pg.evaluate("document.querySelectorAll('#gmap .smsign').length")>3);ck('nessun errore (stazione)',not pg.errs,pg.errs[:3])
print('ESITO:','PASS' if not bad else 'FAIL '+str(bad));sys.exit(1 if bad else 0)
