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

## Dinamica di gioco (ext28–ext33)

- `ext28.js` domanda per carburante, temperatura, previsioni, meteo; `ext32.js` zona di ogni distributore (11 tipi) e differenze regionali.
- `ext29.js` concorrenti con carattere (discount, premium, inseguitore, aggressivo, opportunista), guerre dei prezzi, tregue, campagne.
- `ext30.js` raccolta punti a tempo e decisioni con scadenza; `ext31.js` fedeltà personalizzabile in ogni regola.
- `ext33.js` trattative fra compagnie, acquisizione di marchi, forniture ai marchi piccoli.

Quote, moltiplicatori, dimensioni e "umori" delle aziende sono valori di gioco, non statistiche ufficiali. Test: `t89.py` (stazione), `t90.py` (magnate).

## Distributori reali

`pumps.json` contiene 23.792 impianti italiani con posizione, marchio e scarto di prezzo, ricavati dall'elenco del 24/12/2026.
Fonte: MIMIT, Osservatorio prezzi carburanti (open data, IODL 2.0). Per aggiornarlo: scarica i due CSV del ministero in una cartella e lancia `python3 make_pumps.py <cartella>`, poi `build.py`.
`make_pumps.py` scarta gli impianti con coordinate palesemente sbagliate nell'elenco (208 su 24.000). Un Paese estero entra solo quando sono state scaricate tutte le sue città.
Controllo: `MIMIT_DIR=<cartella> python3 t91.py`. Fuori dall'Italia i concorrenti sono generati; `fetch_pumps.py` li scarica da OpenStreetMap (ODbL) quando i server lo permettono.

## Mappa della Lite

`litemap.js` e `litemap.css` (solo Lite) disegnano la mappa stilizzata senza immagini né rete: confini, laghi e strade principali da Natural Earth, province da openpolis, comuni e aree abitate ricavati dagli impianti MIMIT (indicativi). `build.py` comprime le geometrie. Test: `t92.py`.
