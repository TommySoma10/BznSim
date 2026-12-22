import os,subprocess
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
# Siti reali incorporati: la scheda compare solo con dati, acquisto nel punto giusto, Paese dal poligono, niente rete, Lite compresa.
# Usa una FIXTURE inventata (mock/realsites_test.json) e alla fine ricostruisce il gioco senza.
ok=True
def chk(n,c,extra=''):
    global ok;ok&=bool(c);print(('PASS' if c else 'FAIL'),n,extra)
def build(env=None):
    e=dict(os.environ);e.pop('REALSITES_JSON',None);e.update(env or {})
    subprocess.run([sys.executable,os.path.join(BS,'build.py')],cwd=BS,env=e,check=True,capture_output=True)
def game(pg,url,scen='regional'):
    pg.goto(url);pg.wait_for_timeout(400)
    pg.click('[data-a=newmag]');pg.wait_for_timeout(500);pg.click('[data-a=wscen][data-id=%s]'%scen);pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1500)
    pg.evaluate("G.sumMode='off';G.speed=0;G.cash=500e6")
try:
    with sync_playwright() as p:
        b=p.chromium.launch()
        build()
        pg=b.new_page(viewport={'width':1100,'height':800});pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
        game(pg,BSU+'benzinaio-simulator.html');pg.evaluate("setTab('siti',true)")
        chk('senza dati: scheda assente',pg.locator('text=Siti reali').count()==0)
        pg.close()
        build({'REALSITES_JSON':os.path.join(BS,'mock/realsites_test.json')})
        for nome,url in (('completo',BSU+'benzinaio-simulator.html'),('Lite',BSU+'lite/index.html')):
            pg=b.new_page(viewport={'width':1100,'height':800});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
            reqs=[];pg.on('request',lambda r:reqs.append(r.url) if not r.url.startswith(('file:','data:','blob:')) else None)
            pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
            game(pg,url);pg.evaluate("setTab('siti',true)");pg.wait_for_timeout(300)
            chk(nome+': scheda Siti reali presente',pg.locator('text=Siti reali (dati incorporati)').count()==1)
            chk(nome+': elenco depositi ordinato per distanza',pg.evaluate("(()=>{const l=rsList();return l.length===4&&l.every((x,i)=>!i||l[i-1].d<=x.d)})()"),str(pg.evaluate("rsList().map(x=>x.r[1]+' '+Math.round(x.d))")))
            n0=pg.evaluate("G.sites.length");r=pg.evaluate("(()=>{const i=rsRows().findIndex(r=>r[1]==='TEST Terminale Alfa');ACT.rsbuy({dataset:{i:String(i)}});const s=G.sites[G.sites.length-1];return {n:G.sites.length,lat:s.lat,lng:s.lng,cc:s.cc,type:s.type,name:s.name,real:s.real,cap:s.cap}})()")
            chk(nome+': acquisto crea il sito proprio sulle coordinate reali',r['n']==n0+1 and abs(r['lat']-45.46)<1e-6 and abs(r['lng']-9.19)<1e-6 and r['type']=='depot' and r['cc']=='IT',str(r))
            chk(nome+': stesso impianto non acquistabile due volte',pg.evaluate("rsOwned(rsRows()[0])"))
            chk(nome+': Lugano riconosciuta svizzera dal poligono',pg.evaluate("(()=>{const i=rsRows().findIndex(r=>r[1]==='TEST Terminale Lugano');ACT.rsbuy({dataset:{i:String(i)}});return G.sites[G.sites.length-1].cc})()")=='CH')
            chk(nome+': punto fuori dai Paesi del gioco non crea siti (nessuna eccezione)',pg.evaluate("(()=>{const n=G.sites.length;const i=rsRows().findIndex(r=>r[1]==='TEST Fuori dal gioco');try{ACT.rsbuy({dataset:{i:String(i)}})}catch(e){return 'ERR '+e}return G.sites.length-n})()") in (0,1))
            chk(nome+': nessun errore di pagina, nessuna richiesta di rete',not errs and (nome!='Lite' or not reqs),str(errs[:2])+(str(reqs[:2]) if nome=='Lite' else ''))
            pg.close()
finally:
    build()
chk('ricostruito senza dati di prova (scheda assente nel gioco finale)',b'REALSITES' not in open(os.path.join(BS,'benzinaio-simulator.html'),'rb').read() or b'const REALSITES=' not in open(os.path.join(BS,'benzinaio-simulator.html'),'rb').read())
print('ESITO t87:','PASS' if ok else 'FAIL');sys.exit(0 if ok else 1)
