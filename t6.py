import os
BS=os.environ.get('BS_DIR',os.path.dirname(os.path.abspath(__file__)));BSU='file://'+BS+'/'
import sys;sys.path.insert(0,BS);import tlib
import json,time
from playwright.sync_api import sync_playwright
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch()
    pg=b.new_page(viewport={'width':1280,'height':800})
    pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)))
    pg.on('console',lambda m:errs.append('CONSOLE '+m.text) if m.type=='error' and 'net::' not in m.text and 'Failed to load' not in m.text else None)
    pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
    pg.goto(BSU+'benzinaio-simulator.html'); pg.wait_for_timeout(300)
    pg.click('[data-a=newmag]'); pg.click('[data-a=wscen][data-id=major]'); pg.click('#wnext'); pg.fill('#cname','Atlas Petroli'); pg.click('#wnext'); pg.click('#wnext'); pg.wait_for_timeout(600)
    pg.evaluate("G.speed=0")
    r=pg.evaluate("""()=>{const t0=performance.now();
      const st0={cash:G.cash,nw:netWorth(),stations:G.stations.length,sites:G.sites.length};
      // autopilot refinery
      for(const s of G.sites)if(s.type==='refinery'){s.autoCrude=true;s.autoSell=true}
      for(let i=0;i<1440*120;i++)step();
      const ms=performance.now()-t0;
      const bad=[];for(const k of ['cash'])if(!isFinite(G[k]))bad.push(k);for(const s of G.stations){for(const f of s.fuels){if(!isFinite(s.prices[f])||!isFinite(s.tanks[f].vol)||!isFinite(s.tanks[f].cost))bad.push(s.name+f)}}
      for(const s of G.sites)for(const k in s.inv)if(!isFinite(s.inv[k])||!isFinite(s.cost[k]))bad.push(s.name+k);
      return {ms,st0,cash:G.cash,nw:netWorth(),bad,hist:G.fin.hist.slice(-3).map(h=>[h.m,Math.round(h.rev/1e6),Math.round(h.net/1e6)]),brent:G.M.brent,eff:G.M.eff.length,news:G.news.length}}""")
    print(json.dumps(r,indent=1))
    for t in ['pan','siti','lab','comm','cont','mappa','merc','fin']:
        pg.click('#tab-'+t); pg.wait_for_timeout(200)
    pg.screenshot(path='/tmp/m_fin.png')
    pg.click('#tab-pan'); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/m_pan.png')
    print('ERRS',errs[:10])
    b.close()
