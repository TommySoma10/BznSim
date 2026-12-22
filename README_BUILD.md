# Benzinaio Simulator: build, test, misure

    npm i leaflet@1.9.4                       # in una cartella a scelta
    export LEAFLET_DIST=<cartella>/node_modules/leaflet/dist   # percorso letto da build.py (default /tmp/lf/...)
    python3 build.py                          # benzinaio-simulator.html, ...-iphone.html, lite/ (richiede Pillow)

    pip install playwright && playwright install chromium
    python3 runtests.py [outdir] [t33 t81 ...]  # suite; BS_SEED=n cambia il seed (default 1); avvia da sé il server per i test Lite
    MONTHS=24 python3 measure.py 1 12 [startup:30 regional:60 ...]   # misura del magnate, seed 1..12, mercato comune (CRN)
    python3 uxaudit.py 390 station|regional|major   # audit layout (overflow, tasti piccoli, testo tagliato, Home)
    python3 -I genzones.py <cartella con i geojson>  # rigenera prov.js, adm.js, zpoly.js (fonti nel docstring)

I test usano tlib.py: Math.random seminato (BS_SEED) e chiusura automatica dei modali casuali che coprono i tasti.
Percorso del progetto: BS_DIR (default: cartella dello script).
