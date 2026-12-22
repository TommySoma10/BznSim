from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':390,'height':800},service_workers='allow');pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    ext=[]
    ctx.route("**/*",lambda r:(r.continue_() if r.request.url.startswith(('http://localhost','http://127.0.0.1','data:')) else (ext.append(r.request.url),r.abort())))
    pg.goto('http://localhost:8765/');pg.wait_for_timeout(2500)
    print('sw',pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>!!(r&&r.active))"))
    ctx.set_offline(True);pg.reload();pg.wait_for_timeout(1500);print('ricaricata offline:',pg.title())
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
    pg.evaluate("document.querySelectorAll('.leaflet-container')[0].scrollIntoView()")
    pg.evaluate("Object.values(MAPS).find(x=>x&&x.setView).setView([46,10],5),0")
    pg.wait_for_timeout(700);pg.screenshot(path='/tmp/claude-0/offl/lite5.png')
    for i in range(4):pg.click('#wnext');pg.wait_for_timeout(200)
    pg.evaluate("G.sumMode='off';G.speed=0")
    for i in range(30):pg.evaluate("for(let d=0;d<1440;d++)step()")
    print('giorni giocati ok, cassa',pg.evaluate("Math.round(G.cash)"),'richieste esterne tentate (abortite):',len(ext),errs)
