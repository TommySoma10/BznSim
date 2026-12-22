import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys,json;sys.path.insert(0,BS);import tlib
from playwright.sync_api import sync_playwright
# Audit di layout: overflow orizzontale, elementi fuori schermo, tasti piccoli, testo tagliato, Home presente. Uso: python3 uxaudit.py [390|1100] [station|regional|major|startup]
W=int(sys.argv[1]) if len(sys.argv)>1 else 390;MODE=sys.argv[2] if len(sys.argv)>2 else 'station'
AUD="""(minTap)=>{const out={off:[],small:[],clip:[]};const vw=innerWidth;
 const vis=e=>{const r=e.getBoundingClientRect();if(r.width<=0||r.height<=0)return false;const s=getComputedStyle(e);if(s.visibility==='hidden'||s.display==='none'||+s.opacity===0)return false;return e.offsetParent!==null||s.position==='fixed'};
 const inScroll=e=>{for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const o=getComputedStyle(p).overflowX;if((o==='auto'||o==='scroll')&&p.scrollWidth>p.clientWidth+1)return true}return false};
 const lab=e=>(e.id?'#'+e.id:'')+(e.dataset&&e.dataset.a?'[a='+e.dataset.a+']':'')+' '+(e.className&&e.className.baseVal===undefined?String(e.className).slice(0,30):'')+' «'+(e.innerText||e.value||e.placeholder||'').trim().replace(/\\s+/g,' ').slice(0,28)+'»';
 for(const e of document.querySelectorAll('#view-main *,#top *,#tabs *,.arc *,#modal *')){if(!vis(e))continue;const r=e.getBoundingClientRect();
  if(r.right>vw+1&&!inScroll(e)&&!e.closest('.leaflet-container'))out.off.push(lab(e)+' r='+Math.round(r.right));
  if(/^(BUTTON|SELECT|INPUT|A)$/.test(e.tagName)&&e.type!=='hidden'&&e.type!=='checkbox'&&e.type!=='radio'&&(r.height<minTap||r.width<minTap)&&!e.closest('.leaflet-container'))out.small.push(lab(e)+' '+Math.round(r.width)+'x'+Math.round(r.height));
  const s=getComputedStyle(e);if((s.overflow==='hidden'||s.overflowX==='hidden'||s.textOverflow==='ellipsis')&&e.scrollWidth>e.clientWidth+2&&e.clientWidth>0&&e.children.length===0&&(e.innerText||'').trim().length>3&&!e.closest('.leaflet-container'))out.clip.push(lab(e)+' sw='+e.scrollWidth+' cw='+e.clientWidth)}
 out.ovf=document.documentElement.scrollWidth>vw+1;out.home=[...document.querySelectorAll('[data-a=gohome]')].some(e=>vis(e));return out}"""
rep={}
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':W,'height':844 if W<700 else 800},has_touch=W<700);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
    pg.goto(BSU+('benzinaio-simulator-iphone.html' if W<700 else 'benzinaio-simulator.html'));pg.wait_for_timeout(500)
    minTap=30
    def audit(name):
        r=pg.evaluate(AUD,minTap);rep[name]=r;return r
    audit('home')
    if MODE=='station':
        pg.click('[data-a=newst]');pg.wait_for_timeout(1200)
        for i in range(5):
            audit('wizard%d'%i);
            if i<4:pg.click('#wnext');pg.wait_for_timeout(300)
        pg.click('#wnext') if pg.locator('#wnext').is_visible() else None;pg.wait_for_timeout(800)
    else:
        pg.click('[data-a=newmag]');pg.wait_for_timeout(500);audit('wizardM0')
        pg.evaluate("W.co.scen='%s'"%MODE);pg.click('#wnext');pg.fill('#cname','Nordvia');audit('wizardM1');pg.click('#wnext');audit('wizardM2');pg.click('#wnext');pg.wait_for_timeout(1500)
    pg.evaluate("G.sumMode='off';G.speed=0;G.cash=2e8" if MODE!='station' else "G.sumMode='off';G.speed=0")
    for i in range(20 if MODE!='station' else 10):pg.evaluate("for(let d=0;d<1440;d++)step()")
    tabs=pg.evaluate("[...document.querySelectorAll('#tabs button')].filter(b=>b.offsetParent).map(b=>b.id)")
    os.makedirs('/tmp/claude-0/s/291157650292/scratchpad/shots',exist_ok=True)
    for t in tabs:
        pg.evaluate("document.getElementById('modal').hidden=true");pg.click('#'+t);pg.wait_for_timeout(500);audit(t)
        pg.screenshot(path='/tmp/claude-0/s/291157650292/scratchpad/shots/%s_%d_%s.png'%(MODE,W,t),full_page=True)
    print('modalita',MODE,'larghezza',W,'schede',len(tabs),'errori pagina',errs[:3])
    tot={'off':0,'small':0,'clip':0,'ovf':0,'nohome':0}
    for k,r in rep.items():
        tot['off']+=len(r['off']);tot['small']+=len(r['small']);tot['clip']+=len(r['clip']);tot['ovf']+=int(r['ovf']);tot['nohome']+=int(not r['home'] and k!='home')
        if r['off'] or r['small'] or r['clip'] or r['ovf'] or (not r['home'] and k!='home'):
            print('--',k,'overflow' if r['ovf'] else '','NOHOME' if (not r['home'] and k!='home') else '');
            for kk in ('off','small','clip'):
                for x in sorted(set(r[kk]))[:6]:print('   ',kk,x)
    print('TOTALI',tot)
