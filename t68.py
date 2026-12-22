import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':390,'height':800});pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route("**/overpass**",lambda r:r.abort())
    pg.goto(BSU+'benzinaio-simulator-iphone.html');pg.wait_for_timeout(400)
    pg.click('[data-a=newmag]');pg.wait_for_timeout(500);pg.click('[data-a=wscen][data-id=major]');pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1500)
    pg.evaluate("G.sumMode='off';G.speed=0")
    pg.evaluate("applyMod({brands:[{id:'zz',name:'ZetaOil',color:'#ff0000',countries:['IT','FR']}]});saveMods([{name:'t',brands:[{id:'zz',name:'ZetaOil',color:'#ff0000',countries:['IT','FR']}]}])")
    pg.click('#tab-mod');pg.wait_for_timeout(300)
    t=pg.inner_text('body');print('gruppi','Distributori (marchi)' in t,'ZetaOil' in pg.inner_html('body'))
    pg.evaluate("ACT.brEdit({dataset:{id:'zz'}})");pg.wait_for_timeout(150)
    pg.fill('#br_n','ZetaPlus');pg.fill('#br_c','#00aa00') if False else pg.evaluate("document.getElementById('br_c').value='#00aa00'")
    pg.fill('#br_cty','IT');pg.click('[data-a=brSave]');pg.wait_for_timeout(200)
    print(pg.evaluate("[BR.zz.n,BR.zz.c,BR.zz.cty,JSON.parse(localStorage.getItem(BROVK)).zz.c]"))
    # persists across reload
    pg.reload();pg.wait_for_timeout(500);print('dopo reload',pg.evaluate("typeof BR!=='undefined'?[BR.zz&&BR.zz.n,BR.zz&&BR.zz.c]:null"))
    pg.click('[data-a=newmag]');pg.wait_for_timeout(500);pg.click('[data-a=wscen][data-id=major]');pg.click('#wnext');pg.fill('#cname','N');pg.click('#wnext');pg.click('#wnext');pg.wait_for_timeout(1200)
    pg.evaluate("G.sumMode='off';G.speed=0")
    pg.evaluate("BR.zz&&(BR.zz.off=1)");print('brandsFor IT contiene zz dopo off:',pg.evaluate("brandsFor('IT').some(b=>b.id==='zz')"))
    pg.evaluate("ACT.brRestore({dataset:{id:'zz'}})");print('ripristinato',pg.evaluate("brandsFor('IT').some(b=>b.id==='zz')"))
    pg.click('#tab-mod');pg.wait_for_timeout(200)
    pg.evaluate("ACT.brDel({dataset:{id:'zz'}})");pg.wait_for_timeout(150)
    pg.click('#modal .btn.pri, #modal .btn.warn >> nth=-1');pg.wait_for_timeout(200)
    print('rimosso',pg.evaluate("[!BR.zz,JSON.stringify(loadMods()),brandsFor('IT').some(b=>b.id==='zz')]"))
    print(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),errs)
