# Benzinaio Simulator

Gioco gestionale in italiano: parti da una stazione di servizio e arrivi a una rete europea di distributori, depositi e raffinerie. JavaScript senza framework, nessun modulo; la build incolla i `.js` in un unico HTML.

## Giocare
- **Lite (offline, per iPhone/iPad/telefono/PC):** https://tommysoma10.github.io/BznSim/lite/ (cartella `lite/`, pubblicata con GitHub Pages). Si apre una volta con internet, poi *Condividi → Aggiungi a Home* (iOS) o *Installa app* e funziona senza rete. Le partite si salvano nel browser di ciascun dispositivo e non si sincronizzano.
- **Completo:** `benzinaio-simulator.html` (e `benzinaio-simulator-iphone.html`), con mappa e dati reali via rete (Nominatim, Overpass, prezzi MIMIT, tile). Va aperto in Chrome o Safari, non in un'anteprima.

## Costruire e provare
Vedi [README_BUILD.md](README_BUILD.md): `python3 build.py` rigenera i due HTML e `lite/`; `python3 runtests.py` esegue la suite Playwright.

## Cose da sapere
- Nomi e colori delle compagnie petrolifere sono marchi reali usati come riferimento nel gioco; i colori sono approssimazioni, non specifiche ufficiali dei marchi.
- `fetch_real.py` scarica impianti reali da OpenStreetMap e li incorpora in build (non inclusi finché non lo si esegue).
- Fonti: confini © openpolis (province italiane) e Natural Earth (suddivisioni estere), dati © OpenStreetMap contributors (ODbL). Verifica le licenze originali prima di ridistribuire i file generati.
