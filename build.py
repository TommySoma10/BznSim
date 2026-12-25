import sys,os
parts=['data.js','data2.js','data3.js','core.js','arcade.js','lab.js','ui_a.js','ui_b.js','ext.js','ext2.js','ext3.js','ext4.js','ext5.js','ext6.js','ext7.js','ext8.js','ext9.js','ext10.js','ext11.js','ext12.js','ext13.js','ext14.js','ext15.js','ext16.js','ext17.js','ext18.js','ext19.js','ext20.js','ext21.js','prov.js','adm.js','zpoly.js','ext22.js','ext23.js','ext24.js','ext25.js','ext26.js','ext27.js','ext28.js','ext29.js','ext30.js','ext31.js','ext32.js','ext33.js','ext34.js','ext35.js','ext36.js','offmap_data.js','offmap.js','main.js']
rsp=os.environ.get('REALSITES_JSON',os.path.join(os.path.dirname(os.path.abspath(__file__)),'realsites.json'))
rs=''
if os.path.exists(rsp):
    import json as _j;rs='const REALSITES='+_j.dumps(_j.load(open(rsp)),ensure_ascii=False,separators=(',',':'))+';\n'
if os.path.exists('pumps.json'):rs+='const PUMPS='+open('pumps.json').read()+';\n'
js=rs+'\n'.join(open(p).read() for p in parts)
css=open('style.css').read()
sh=open('shell.html').read()
import base64,re
D=os.environ.get('LEAFLET_DIST','/tmp/lf/node_modules/leaflet/dist/').rstrip('/')+'/'
lfcss=open(D+'leaflet.css').read()
lfcss=re.sub(r'url\(images/([^)]+)\)',lambda m:'url(data:image/png;base64,'+base64.b64encode(open(D+'images/'+m.group(1),'rb').read()).decode()+')' if m.group(1).endswith('.png') else 'none',lfcss)
lfjs=open(D+'leaflet.js').read().replace('</script>','<\\/script>')
os.makedirs('vendor',exist_ok=True)
def build(out,phone):
    h=sh.replace('/*LFCSS*/',lfcss).replace('/*LFJS*/',lfjs).replace('/*CSS*/',css).replace('/*JS*/',js.replace('</script>','<\\/script>')).replace('/*BODYCLASS*/','phone' if phone else '')
    open(out,'w').write(h)
build('benzinaio-simulator.html',False)
build('benzinaio-simulator-iphone.html',True)
print(len(open('benzinaio-simulator.html').read())//1024,'KB')

# ---- versione Lite / PWA (stile Mercato Vivo) ----
import shutil
def build_lite():
    os.makedirs('lite',exist_ok=True)
    import json as _j,base64 as _b
    od=open('offmap_data.js').read();o=_j.loads(od[len('const OFFMAP='):].rstrip().rstrip(';'))
    def pack(gs):   # geometrie a 0,01 gradi: differenze zigzag/varint in base64 (vedi smDec in litemap.js)
        r=bytearray();p=[0,0]
        def v(n):
            while n>127:r.append(n&127|128);n>>=7
            r.append(n)
        for g in filter(None,gs):
            t,c=g['type'],g['coordinates']
            for poly in ([c] if t=='Polygon' else c if t=='MultiPolygon' else [[c]] if t=='LineString' else [[x] for x in c]):
                v(len(poly))
                for ring in poly:
                    v(len(ring))
                    for q in ring:
                        for k in (0,1):n=round(q[k]*100);d=n-p[k];p[k]=n;v(d*2 if d>=0 else -d*2-1)
        return _b.b64encode(bytes(r)).decode()
    lod='const OFFMAP={};const MAPK='+_j.dumps({k:pack(o[k]['geometries']) for k in o},separators=(',',':'))+';\n'
    js2=js.replace(od,lod)+'\n'+open('lite.js').read()+'\n'+open('litemap.js').read()
    h=sh.replace('/*LFCSS*/',lfcss+'\n'+open('litemap.css').read()+'\n.leaflet-control-layers,.tilewarn,.maptog{display:none!important}').replace('/*LFJS*/',lfjs).replace('/*CSS*/',css).replace('/*JS*/',js2.replace('</script>','<\\/script>')).replace('/*BODYCLASS*/','')
    h=re.sub(r'<link rel="preconnect"[^>]*>(<link rel="preconnect"[^>]*>)?','',h)
    h=re.sub(r'<link[^>]*fonts\.googleapis[^>]*>','',h)
    h=h.replace('</head>','<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><meta name="theme-color" content="#0c151d"><script>if("serviceWorker" in navigator&&location.protocol.startsWith("http"))addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}))</script></head>',1)
    h=h.replace('<title>Benzinaio Simulator</title>','<title>Benzinaio Lite</title>')
    open('lite/index.html','w').write(h)
    import hashlib;ver=hashlib.sha1(h.encode()).hexdigest()[:10]  # versione = impronta del contenuto: la cache si aggiorna solo se il gioco cambia
    open('lite/sw.js','w').write("const V='benzinaio-lite-%s';self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','icon-maskable-512.png'])).then(()=>self.skipWaiting()))});self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).catch(()=>caches.match('index.html'))))});\n"%ver)
    open('lite/manifest.webmanifest','w').write('{"name":"Benzinaio Lite","short_name":"Benzinaio","id":".","lang":"it","start_url":".","scope":".","display":"standalone","orientation":"any","background_color":"#0c151d","theme_color":"#0c151d","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png","purpose":"any"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any"},{"src":"icon-maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]}')
    from PIL import Image,ImageDraw
    def icon(n,k,name):
        im=Image.new('RGB',(n,n),'#0c151d');d=ImageDraw.Draw(im);T=lambda v:n*(.5+(v-50)/100*k);u=n/100*k
        d.rounded_rectangle([T(22),T(18),T(62),T(82)],6*u,fill='#f6b21b');d.rectangle([T(28),T(26),T(56),T(46)],fill='#0c151d')
        d.rectangle([T(14),T(78),T(70),T(86)],fill='#f6b21b');d.line([T(62),T(34),T(76),T(44),T(76),T(66)],fill='#f6b21b',width=max(1,int(5*u)));d.ellipse([T(72),T(62),T(82),T(72)],fill='#f6b21b')
        im.save('lite/'+name)
    for n in (180,192,512):icon(n,1,'icon-%d.png'%n)
    icon(512,.7,'icon-maskable-512.png')   # contenuto entro la zona sicura (cerchio centrale 80%) per le icone adattive Android
build_lite();print('lite',len(open('lite/index.html').read())//1024,'KB')
