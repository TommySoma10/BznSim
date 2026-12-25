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
- `ext35.js` acquisto di un distributore vero toccandolo sulla mappa (magnate, Italia ed estero): offerta, controproposte, rilanci dei rivali.
- `ext36.js` franchising a condizioni trattate: canone, royalty, margine, contributo, durata, esclusiva; cessione in gestione delle proprie stazioni. Prova: `t93.py`.

Quote, moltiplicatori, dimensioni e "umori" delle aziende sono valori di gioco, non statistiche ufficiali. Test: `t89.py` (stazione), `t90.py` (magnate).

## Distributori reali

`pumps.json` contiene 153.269 impianti veri con posizione e marchio:
- Italia, 23.792: elenco MIMIT del 24/12/2026 (Osservatorio prezzi carburanti, IODL 2.0), con lo scarto di prezzo reale. Scartati 208 impianti con coordinate palesemente sbagliate.
- Altri 38 Paesi, 129.477: © OpenStreetMap contributors, licenza ODbL (https://www.openstreetmap.org/copyright), scaricati con QLever. Esclusi gli impianti privati, quelli solo gas e i doppioni.

Per aggiornarli: `python3 fetch_osm.py <osm>`, `python3 osm_prep.py <osm> <dati>/osm_pumps.json`, i due CSV del ministero in `<dati>`, poi `python3 make_pumps.py <dati>` e `build.py`.
Controllo: `MIMIT_DIR=<dati> FUEL_TSV=<osm>/fuel.tsv python3 t91.py`.

## Mappa della Lite

`litemap.js` e `litemap.css` (solo Lite) disegnano la mappa stilizzata senza immagini né rete: confini, laghi e strade principali da Natural Earth, province da openpolis, comuni e aree abitate ricavati dagli impianti MIMIT (indicativi). `build.py` comprime le geometrie. Test: `t92.py`.
