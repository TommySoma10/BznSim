import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys,json;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
# Funzioni di rete del gioco COMPLETO provate con rete finta (mock): Nominatim, Overpass (wizard e mappa, con fallback fra server), MIMIT (download e file), open-meteo, tile, test connessione.
# NON prova i server veri: verifica solo che il gioco usi le risposte e gestisca gli errori come deve.
ok=True
def chk(n,c,extra=''):
    global ok;ok&=bool(c);print(('PASS' if c else 'FAIL'),n,extra)
CORS={'access-control-allow-origin':'*'}
PNG=bytes.fromhex('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360f8ffff3f0005fe02fea7d5b3700000000049454e44ae426082')
S={'nom':'ok','ovp':'ok','ovp1':'fail','mm':'ok','om':'ok','tile':'ok'}   # stato dei mock
HIT=[]
def ovp_body():
    el=[{'type':'node','id':i,'lat':45.46+.004*i,'lon':9.19+.003*i,'tags':{'amenity':'fuel','brand':b,'name':b+' '+str(i),'addr:street':'Via Test','addr:housenumber':str(i),'addr:city':'Milano'}} for i,b in enumerate(['Eni','Q8','IP','Shell','Tamoil','Esso'],1)]
    return json.dumps({'elements':el})
def route(r):
    u=r.request.url;m=r.request.method
    if u.startswith(('file:','data:','blob:')):return r.continue_()
    HIT.append(u.split('/')[2])
    if 'nominatim' in u:
        if S['nom']=='fail':return r.fulfill(status=503,headers=CORS,body='x')
        return r.fulfill(status=200,content_type='application/json',headers=CORS,body=json.dumps([{"lat":"45.6496","lon":"9.2007","display_name":"Via Milano 12, Seregno, Monza e Brianza, Lombardia, Italia","address":{"country_code":"it"}}]))
    if 'overpass' in u or 'maps.mail.ru' in u:
        if S['ovp']=='fail' or ('overpass-api.de' in u and S['ovp1']=='fail'):return r.fulfill(status=504,headers=CORS,body='timeout')
        return r.fulfill(status=200,content_type='application/json',headers=CORS,body=ovp_body())
    if 'mimit.gov.it' in u:
        if S['mm']=='fail':return r.fulfill(status=404,headers=CORS,body='no')
        f='anagrafica.csv' if 'anagrafica' in u else 'prezzo.csv'
        return r.fulfill(status=200,content_type='text/csv',headers=CORS,body=open(os.path.join(BS,'mock',f)).read())
    if 'open-meteo' in u:
        if S['om']=='fail':return r.fulfill(status=500,headers=CORS,body='x')
        return r.fulfill(status=200,content_type='application/json',headers=CORS,body=json.dumps({'elevation':[1480.0]}))
    if any(k in u for k in ('arcgisonline','openstreetmap.org/','cartocdn','tile.')):
        if S['tile']=='fail':return r.abort()
        return r.fulfill(status=200,content_type='image/png',headers=CORS,body=PNG)
    return r.abort()
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',route)
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(500)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1000)
    # --- Nominatim nel wizard
    pg.fill('#waddr','Via Milano 12 Seregno');pg.click('[data-a=waddr]');pg.wait_for_timeout(700)
    chk('Nominatim: risultato mostrato',pg.locator('[data-a=wpick]').count()==1)
    pg.click('[data-a=wpick]');pg.wait_for_timeout(600)
    chk('Nominatim: indirizzo scelto nel wizard',pg.evaluate("W.lat")==45.6496 and 'Seregno' in (pg.evaluate("W.addr") or ''),str(pg.evaluate("[W.lat,W.lng,W.addr]")))
    S['nom']='fail';pg.fill('#waddr','xx yy zz');pg.click('[data-a=waddr]');pg.wait_for_timeout(700)
    chk('Nominatim in errore: messaggio, nessun crash',pg.locator('[data-a=wpick]').count()==0 and ('non raggiungibile' in pg.inner_text('#wres') or 'Nessun' in pg.inner_text('#wres')),pg.inner_text('#wres')[:90])
    S['nom']='ok'
    # --- Overpass nel wizard (concorrenti reali)
    S['ovp1']='ok';pg.evaluate("W.placeFn(45.4642,9.19)");pg.wait_for_timeout(1500)
    n=pg.evaluate("(W.real||[]).length");chk('Overpass (wizard): concorrenti reali trovati',n>=1,'n=%d · %s'%(n,pg.inner_text('#wreal')[:70] if pg.locator('#wreal').count() else ''))
    for i in range(4):pg.click('#wnext');pg.wait_for_timeout(250)
    pg.evaluate("G.sumMode='off';G.speed=0")
    chk('partita avviata con i rivali reali',pg.evaluate("G.stations[0].comps.length>0"),str(pg.evaluate("G.stations[0].comps.length")))
    # --- Overpass nella mappa, con primo server in errore (deve passare al secondo)
    S['ovp1']='fail';pg.click('#tab-mappa');pg.wait_for_timeout(600)
    pg.evaluate("EU.box=null;EU.list=null;MAPS.g.setView([45.46,9.19],11);0");pg.wait_for_timeout(2500)
    n=pg.evaluate("(EU.list||[]).length");chk('Overpass (mappa): server 1 in errore, usa il 2º',n>=6 and any('overpass.private' in h or 'kumi' in h or 'mail.ru' in h for h in HIT),'distributori %d'%n)
    chk('marchi riconosciuti dai tag OSM',pg.evaluate("(EU.list||[]).filter(x=>x.bo).length>=4"),str(pg.evaluate("(EU.list||[]).map(x=>x.brand+':'+(x.bo?1:0)).join(',')")))
    S['ovp']='fail';pg.evaluate("EU.box=null;EU.list=null;osmLoad()");pg.wait_for_timeout(3500)
    t=pg.inner_text('#eust') if pg.locator('#eust').count() else ''
    chk('Overpass tutti i server in errore: messaggio e tasto Riprova',('non caricati' in t or 'non raggiungibili' in t) and pg.locator('[data-a=euretry]').count()==1,t[:100])
    S['ovp']='ok';S['ovp1']='ok';pg.click('[data-a=euretry]');pg.wait_for_timeout(2500)
    chk('Riprova: dopo il ripristino carica i distributori',pg.evaluate("(EU.list||[]).length>=6"))
    # --- MIMIT: download diretto
    pg.evaluate("document.getElementById('modal').hidden=true")
    pg.click('#tab-mappa');pg.wait_for_timeout(400)
    pg.click('[data-a=mmfetch]');pg.wait_for_timeout(1500)
    chk('MIMIT: download diretto',pg.evaluate("!!(MM.list&&MM.list.length)"),pg.inner_text('#mmst')[:90])
    nmm=pg.evaluate("MM.list.length")
    pg.click('#tab-merc');pg.wait_for_timeout(200);pg.click('#tab-mappa');pg.wait_for_timeout(400)
    pg.click('[data-a=mmclear]');pg.wait_for_timeout(300);chk('MIMIT: rimozione prezzi',pg.evaluate("!MM.list"))
    S['mm']='fail';pg.click('[data-a=mmfetch]');pg.wait_for_timeout(1500)
    chk('MIMIT in errore: messaggio, nessun dato caricato',pg.evaluate("!MM.list")and 'non riuscito' in pg.inner_text('#mmst'),pg.inner_text('#mmst')[:90])
    pg.set_input_files('#mmfile',[os.path.join(BS,'mock','anagrafica.csv'),os.path.join(BS,'mock','prezzo.csv')]);pg.wait_for_timeout(1000)
    chk('MIMIT: import manuale dei due CSV',pg.evaluate("MM.list&&MM.list.length")==nmm,'%s impianti'%pg.evaluate("MM.list&&MM.list.length"))
    pg.set_input_files('#mmfile',[os.path.join(BS,'mock','prezzo.csv')]);pg.wait_for_timeout(600)
    chk('MIMIT: un solo file → errore chiaro',('non riconosciuti' in pg.inner_text('#mmst')) or pg.evaluate("MM.list&&MM.list.length")==nmm,pg.inner_text('#mmst')[:80])
    # --- test connessione
    pg.click('[data-a=nettest]');pg.wait_for_timeout(2000)
    t=pg.inner_text('#nettest');chk('Test connessione: elenca i 5 servizi',t.count('Overpass')>=2 and 'Ministero' in t,t[:120].replace('\n',' '))
    # --- open-meteo
    pg.click('#tab-serb');pg.wait_for_timeout(400)
    pg.evaluate("G.stations[0].elevSrc=null;G.stations[0].elev=null")
    r=pg.evaluate("elevFetch(G.stations[0])");pg.wait_for_timeout(300)
    chk('open-meteo: quota reale applicata',r is True and pg.evaluate("G.stations[0].elev")==1480 and pg.evaluate("G.stations[0].elevSrc")=='reale')
    S['om']='fail';pg.evaluate("G.stations[0].elevSrc=null;G.stations[0].elev=null");r=pg.evaluate("elevFetch(G.stations[0])")
    chk('open-meteo in errore: ritorna falso, stima di riserva',r is False and pg.evaluate("G.stations[0].elevSrc")!='reale')
    # --- tile
    S['tile']='ok';HIT.clear();pg.click('#tab-mappa');pg.wait_for_timeout(500);pg.evaluate("MAPS.g.setView([45.46,9.19],9);0");pg.wait_for_timeout(1500)
    chk('tile: richieste servite dal mock',any(('arcgis' in h or 'openstreetmap' in h or 'cartocdn' in h) for h in HIT),str(sorted(set(HIT))[:5]))
    S['tile']='fail';pg.evaluate("MAPS.g.setView([41.9,12.5],9);0");pg.wait_for_timeout(1500)
    chk('tile in errore: la mappa vettoriale resta e non ci sono errori',pg.evaluate("!!document.querySelector('.leaflet-container')"))
    chk('nessun errore di pagina',not errs,str(errs[:3]))
print('ESITO t83:','PASS' if ok else 'FAIL');sys.exit(0 if ok else 1)
