import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':1000,'height':760});pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    ctx.route("http**://**",lambda r:r.abort() if 'file:' not in r.request.url else r.continue_())
    pg.goto(BSU+'benzinaio-simulator.html');pg.wait_for_timeout(500)
    pg.click('text=Gestisci il tuo distributore');pg.wait_for_timeout(1500)
    pg.evaluate("document.querySelectorAll('.leaflet-container').forEach(e=>{})")
    print(pg.evaluate("Object.keys(MAPS)"))
    for z,c in [(5,[48,12]),(7,[45.6,9.5]),(9,[45.6,9.2])]:
        pg.evaluate("(a)=>{const m=Object.values(MAPS).find(x=>x&&x.setView);m.setView(a[0],a[1])}",[c,z]) if False else pg.evaluate("([c,z])=>{const m=Object.values(MAPS).find(x=>x&&x.setView);m.setView(c,z)}",[c,z]);pg.wait_for_timeout(800)
        pg.screenshot(path=f'/tmp/claude-0/offl/v{z}.png')
    print(errs)
