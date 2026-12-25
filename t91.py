"""t91: distributori reali. Con MIMIT_DIR=<cartella dei due CSV> confronta ogni impianto del gioco con l'elenco originale."""
import sys,os
BS=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,BS)
src=open(BS+'/t90.py').read();exec(src[:src.index("with sync_playwright() as p:")])
D=os.environ.get('MIMIT_DIR');N={'Agip Eni':'Eni','Api-Ip':'IP','Pompe Bianche':'Pompa bianca','CONAD':'Conad','Ego':'EGO'}
off={}
if D:
    for l in open(D+'/anagrafica_impianti_attivi.csv',encoding='utf-8',errors='replace').read().splitlines()[2:]:
        a=l.split('|')
        try:off.setdefault((round(float(a[-2])*1e4),round(float(a[-1])*1e4)),set()).add(N.get(a[2].strip(),a[2].strip()).lower())
        except Exception:pass
def match(la,lo,b):
    x,y=round(la*1e4),round(lo*1e4)
    return any(b.lower() in off.get((x+i,y+j),()) for i in(-1,0,1) for j in(-1,0,1))
with sync_playwright() as p:
    b=p.chromium.launch()
    pg=start(b,'regional')
    r=pg.evaluate("""()=>({n:PUM.cc.IT.length,L:PUM.cc.IT.map(x=>[x.lat,x.lng,x.brand,x.hwy]),st:G.stations.map(s=>[s.cc,s.lat,s.lng,s.osm||'',s.was||'',s.road]),co:G.stations.filter(s=>s.cc==='IT').flatMap(s=>s.comps.map(c=>[c.lat,c.lng,c.n,c.osm||'',dist(s,c)])),br:brandsFor('IT').map(b=>b.n)})""")
    ck('impianti italiani incorporati',r['n']>23000,r['n'])
    it=[s for s in r['st'] if s[0]=='IT'];ck('stazioni italiane di partenza su impianti reali',it and all(s[3] for s in it),len(it))
    ck('tutti i concorrenti italiani sono impianti reali',r['co'] and all(c[3] for c in r['co']),len(r['co']));ck('concorrenti vicini (max 40 km)',max(c[4] for c in r['co'])<=40.5,round(max(c[4] for c in r['co']),1))
    ck('marchi senza impianti in Italia esclusi',not set(r['br'])&{'Esselunga','Gulf','E.Leclerc','BP','Carrefour','TotalEnergies'},r['br'])
    if off:
        ko=[x for x in r['L'] if not match(x[0],x[1],x[2])];ck('ogni impianto del gioco è nell\'elenco del ministero: posizione e marchio',not ko,(len(ko),ko[:5]))
        ko=[c for c in r['co'] if not match(c[0],c[1],c[2])]+[s for s in it if not match(s[1],s[2],s[4])];ck('stazioni e concorrenti in partita: idem',not ko,ko[:4])
        r2=pg.evaluate("([a,b])=>{const t=performance.now(),r=mmBuild([a,b]);return r&&[r.list.length,r.date,r.list[0].rp,Math.round(performance.now()-t)]}",[open(D+'/'+f,encoding='utf-8',errors='replace').read() for f in('anagrafica_impianti_attivi.csv','prezzo_alle_8.csv')])
        ck('importazione dei CSV veri del ministero (separatore |)',r2 and r2[0]>18000,r2)
    r=pg.evaluate("""()=>{G.co.rep=90;const o=[],bad=[];let mx=0;for(let i=0;i<400;i++){G.bo=[];const t=performance.now();genBrandOffers();mx=Math.max(mx,performance.now()-t);for(const x of G.bo)if(x.kind==='fr'){o.push(x.cc);if(x.cc==='IT'&&!x.osm)bad.push(x.who)}}return{n:o.length,it:o.filter(c=>c==='IT').length,bad:bad.slice(0,5),mx,sale:(()=>{const s=G.stations.find(s=>s.cc==='IT');let k=0;for(let i=0;i<40;i++)if(DCS.rete.mk(s).osm)k++;return k})()}}""")
    ck('affiliazioni italiane solo da impianti reali',r['it']>20 and not r['bad'],r);ck('impianti in vendita in Italia: reali',r['sale']>=38,r['sale']);ck('ricerca veloce (<250 ms)',r['mx']<250,round(r['mx']))
    r=pg.evaluate("()=>{const x=PUM.cc.IT.find(x=>x.addr==='Milano');G.contracts=[];const a=pumWho(x.name);mkFranchise(a,'IT',x.lat,x.lng,40000,.05,60);const b=pumWho(x.name);return[a,b]}");ck('nomi delle affiliate unici',r[0]!=r[1],r)
    r=pg.evaluate("()=>{const s=G.stations.find(s=>s.cc==='IT'),c=s.comps.map(c=>+(c.px.b95/avgComp(s,'b95')-1).toFixed(3));DAY(30);G.active=G.stations.indexOf(s);setTab('day',true);const t=document.body.innerText;return{c,card:t.includes('impianti italiani veri'),tag:t.includes('impianto reale'),nan:/NaN/.test(JSON.stringify(G)),save:JSON.stringify(G).length}}")
    ck('schermata: elenco e segni «impianto reale»',r['card'] and r['tag'],r);ck('salvataggio senza NaN e piccolo',not r['nan'] and r['save']<2e6)
    pg.evaluate("setTab('mappa',true)");pg.wait_for_timeout(600);r=pg.evaluate("()=>{MAPS.g.setView([45.4642,9.19],12);MAPS.osm.clearLayers();euStations();return MAPS.osm.getLayers().length}");ck('mappa di Milano: distributori reali visibili',r>60,r)
    if OUT:pg.wait_for_timeout(500);pg.screenshot(path=OUT+'/t91_mappa.png')
    # estero: ogni impianto del gioco deve stare nei dati grezzi di OpenStreetMap (FUEL_TSV=fuel.tsv), letti qui in modo indipendente
    r=pg.evaluate("()=>({cc:Object.keys(C).filter(c=>!PUM.cc[c]||PUM.cc[c].length<30),br:Object.keys(C).map(c=>[c,brandsFor(c).length]).filter(x=>x[1]<2),ab:['Alpetrol','Jugopetrol','Dracoil','Esselunga'].filter(n=>Object.keys(C).some(c=>brandsFor(c).some(b=>b.n===n))),city:Object.keys(C).flatMap(cc=>C[cc].cities.filter(c=>!pumNear(cc,c.lat,c.lng,'main',12)).map(c=>c.n)),n:PUM.list.length})")
    ck('tutti i Paesi del gioco hanno impianti reali',not r['cc'],r['cc']);ck('almeno due marchi reali per Paese (a Malta quasi tutti senza insegna)',all(x[0]=='MT' and x[1]>=1 for x in r['br']),r['br']);ck('marchi inesistenti esclusi',not r['ab'],r['ab']);ck('impianti reali accanto a ogni città del gioco',not r['city'],r['city'])
    f=os.environ.get('FUEL_TSV')
    if f:
        import re;P=set()
        for l in open(f,encoding='utf-8',errors='replace'):
            w=l.split('\t')[1] if l.count('\t') else '';n=re.findall(r'(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)',w)
            if n:
                X=[float(a) for a,_ in n];Y=[float(b) for _,b in n];P.add((round((min(Y)+max(Y))/2*1e4),round((min(X)+max(X))/2*1e4)))
        L=pg.evaluate("PUM.list.filter(x=>x.cc!=='IT').map(x=>[Math.round(x.lat*1e4),Math.round(x.lng*1e4),x.cc,x.brand])");ko=[x for x in L if not any((x[0]+i,x[1]+j) in P for i in(-1,0,1) for j in(-1,0,1))]
        ck('ogni impianto estero esiste nei dati grezzi OpenStreetMap',L and not ko,(len(L),len(ko),ko[:3]))
    r=pg.evaluate("()=>{const o=[];for(const cc of Object.keys(C))for(const road of ['main','hwy']){const c=C[cc].cities[0],n=G.stations.length;buyStationFree({name:'T',cc,lat:c.lat,lng:c.lng,road});const s=G.stations[n];o.push([cc,road,!!s.osm,s.comps.length,s.comps.filter(c=>c.osm).length])}return o}")
    ck('stazioni all\'estero: posto e concorrenti reali',all(x[2] and x[3]>0 and x[3]==x[4] for x in r if x[1]=='main') and all(x[3]==x[4] for x in r),r)
    ck('nessun errore',not pg.errs,pg.errs[:3])
print('ESITO:','PASS' if not bad else 'FAIL '+str(bad));sys.exit(1 if bad else 0)
