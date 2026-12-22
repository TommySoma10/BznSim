"""Utility comuni ai test: rende deterministico Math.random (seed da env BS_SEED, default 1).
Importato da ogni tNN.py. Non modifica il gioco, solo la pagina sotto test."""
import os
SEED=int(os.environ.get('BS_SEED','1'))
INIT="""(()=>{let a=%d>>>0;const r=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};Math.random=r;window.__seedRnd=s=>{a=s>>>0}})()"""
def _patch():
    from playwright.sync_api import _generated as g  # noqa
    from playwright.sync_api import Browser, BrowserContext
    on=Browser.new_page
    def new_page(self,*a,**k):
        pg=on(self,*a,**k);pg.add_init_script(INIT%SEED);return pg
    Browser.new_page=new_page
    oc=Browser.new_context
    def new_context(self,*a,**k):
        c=oc(self,*a,**k);c.add_init_script(INIT%SEED);return c
    Browser.new_context=new_context
def _patch_click():
    from playwright.sync_api import Page
    oc=Page.click
    def click(self,selector,*a,**k):
        # un modale di evento casuale (sciopero, riepilogo...) può coprire il bersaglio: lo chiudo con l'ultimo tasto e riprovo
        if (selector.startswith('#tab-') or 'gohome' in selector) and 'timeout' not in k:
            try:
                return oc(self,selector,*a,timeout=2500,**k)
            except Exception:
                n=0
                while n<5 and self.evaluate("!!document.getElementById('modal')&&!document.getElementById('modal').hidden"):
                    self.evaluate("(()=>{const b=[...document.querySelectorAll('#modal button')];if(b.length)b[0].click();else document.getElementById('modal').hidden=true})()");self.wait_for_timeout(150);n+=1
        return oc(self,selector,*a,**k)
    Page.click=click
try:
    _patch_click()
except Exception as e:
    print('tlib: patch click fallita',e)
try:
    _patch()
except Exception as e:
    print('tlib: patch fallita',e)
