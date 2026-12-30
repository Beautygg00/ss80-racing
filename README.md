# SS80 Racing · Padova

Avvio su macOS con Avvia.command, oppure con Node 22+, `npm ci` e `npm start`. Aprire http://localhost:8090 e lasciare acceso il Mac. La pagina /?centro apre direttamente il secondo tracciato.

Online: https://beautygg00.github.io/ss80-racing/ (da soli contro il computer, oppure CON GLI AMICI fino a 8).

## Comandi

| Tasto | Azione |
|---|---|
| Frecce o WASD | Gas, freno e retromarcia, sterzo |
| Spazio | Salto e derapata. Tieni premuto in curva: scintille blu, arancio, viola. Lascia per il turbo |
| Spazio sulla rampa | Trick, turbo all'atterraggio |
| E, L o Shift | Usa l'oggetto (con la freccia giu' lo lanci indietro) |
| C | Guarda dietro |
| R | Torna in pista |
| M | Muto in gara; nel menu toglie o rimette la musica |
| Esc | Menu |

Partenza a razzo: premi il gas poco dopo il 2 del conto alla rovescia. Funziona anche il gamepad. Sul telefono il gas e' automatico.

## Con gli amici

CON GLI AMICI: uno preme CREA STANZA e dice il numero agli altri, che premono ENTRA e lo scrivono. Fino a 8 persone, ognuno da casa sua.

## Geografia

Dati © OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright . L'estratto geo/osm.json e la banca dati derivata public/padova.json sono disponibili sotto ODbL 1.0. geo/read.py converte le coordinate in metri sul piano tangente locale con scala approssimata. geo/build.py usa Shapely, NumPy e SciPy per campionare strade, edifici, ponti, statue e vegetazione. Dalla radice del progetto eseguire .venv/bin/python geo/build.py per rigenerare padova.json.

I tracciati seguono gli assi stradali con raccordi smussati e larghezze di gara stimate. Alcuni edifici sporgenti sono arretrati per la corsa. Facciate, altezze mancanti, monumenti e arredo sono interpretazioni artistiche. Percorsi di fantasia su strade chiuse per il gioco.

## Per chi ci lavora

Leggere AGENTS.md: regole, proprietari dei file, contratti, strumenti. La versione precedente e' nella cartella v3 e nel tag git `v3-originale`.

## Crediti
- Musica del menu: "Midnight Cruiser" di Zane Little Music, CC0, https://opengameart.org/content/midnight-cruiser
- "Funkorama" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0, https://creativecommons.org/licenses/by/4.0/ . Entrambi i brani sono compressi, con volume e finale ritoccati.
- Mappa: © OpenStreetMap contributors (ODbL).
- Basilica del Santo, Santa Giustina, statue di Prato della Valle e tram: forme da [Padova in bici](https://github.com/Beautygg00/openpadova) (modelli CC BY 4.0), rifacimento di [Open Glasgow](https://github.com/thedigidon/open-glasgow) (codice MIT, the makers of Open Glasgow). Qui sono semplificate e hanno i materiali del gioco.
