# SS80 Racing: guida per gli agenti

Leggi questo file prima di toccare qualcosa. Vale per ogni agente (Claude, Gemini, altri) e per le persone.

## Obiettivo
Un gioco di kart nel browser per il gruppo SS80 (dalla via di Padova dove si trovano). Riferimento di qualita': Mario Kart 8 Deluxe e Mario Kart World. Si prende il LINGUAGGIO (proporzioni, materiali, sensazioni di guida, leggibilita'), mai personaggi, loghi, musiche o modelli Nintendo.

## Regole d'oro
1. **Solo Three.js.** Niente Blender, niente modelli scaricati. Le forme organiche si scolpiscono in codice con `public/sculpt.js`.
2. **Un solo stile.** Tutti i materiali vengono da `mat()` in `public/look.js`. Se la faccia sembra di un altro gioco rispetto al kart, e' un bug.
3. **Niente scatole.** `BoxGeometry` nuda vietata su kart, piloti e oggetti: usa `rbox`, `RoundedBoxGeometry`, `LatheGeometry`, `TubeGeometry`, sculture.
4. **Guarda prima di dire "fatto".** Screenshot con `tools/shot.mjs`, ingrandisci, confronta con le reference, correggi, ripeti.
5. **Ognuno i suoi file.** Vedi la tabella. Se ti serve una modifica altrove, chiedila a chi possiede il file.
6. Le foto degli amici sono private: non copiarle nel progetto e non caricarle da nessuna parte.
7. Testi del gioco in italiano. Commenti brevi.

## Chi possiede cosa
| Area | File | Cosa fa |
|---|---|---|
| Ambiente | `environment.js`, `facciate.js` (generatore di facciate), `vie.js` (schede delle case vere), `palazzi.js` (solo insegne), `terrain.js`, `textures.js`, `landmarks.js`, `monumenti.js` (Santo, Santa Giustina, statue del Prato), `piccioni.js`, `piazze.js` (monumenti e mercato della terza pista), `lightmap.js`, `padova.json`, `geo/` | Citta', palazzi, salite, luci, cielo. Vedi 'Mappe' sotto |
| Guida | `drive.js`, `ai.js`, `tracks.js`, `tram.js` | Fisica 120 Hz, avversari, scelta e rampe delle piste |
| Regia | `game.js`, `props.js`, `stage.js`, `ritrovo.js` (schermata iniziale: la sera all'80) | Ciclo di gioco, camera, gara, pedane, palco del menu |
| Online | `online/` (stanze su Cloudflare), `net.js`, `lobby.js`, `server.mjs` | Stanze fino a 8, pacchetti, schermata della stanza, file statici in locale |
| Resa | `finish.js`, `look.js`, `sculpt.js`, `lighting.js` | Post-effetti, materiali, scultore, ombre della citta' e unione delle mesh ferme |
| Teste | `driver-base.js` (pezzi comuni), `driver-pro.js` (metodo nuovo: Gere e Nick), `driver-<id>.js` | Una faccia per file |
| Corpi e montaggio | `driver-body.js`, `character.js`, `tools/bake.mjs` | Corpo, braccia, animazioni, ritratti, modelli precalcolati |
| Kart | `kart.js`, `kart-chassis.js`, `kart-kit.js`, `kart-wheel.js`, `kart-props.js`, `kart-gere.js`, `kart-nick.js`, `kart-ale.js`, `kart-gabri.js`, `kart-andre.js`, `kart-pietro.js`, `kart-matte.js`, `kart-tommi.js`, `kart-alle.js`, `falce.js` | Telai, ruote, carico personale |
| Oggetti | `items-logic.js` (regole), `items.js` (scena), `item-models.js`, `fx.js`, `gags.js` | Oggetti, scherzi, fumetti, particelle |
| Interfaccia | `index.html`, `hud.js`, `menu.js` | HUD e menu, stile incluso |
| Controller | `gamepad.js` | Xbox, PlayStation, Switch: in gara `pad.drive()`, nei menu manda i tasti della tastiera; stanza e numero si scorrono da tasto a tasto. Un tasto nuovo in un pannello funziona da solo solo in quei due |
| Audio | `audio.js`, `musica-*.m4a` | Tutto sintetizzato con WebAudio, tranne i due brani del menu (`DISCHI`, scaricati al primo tocco; Funkorama va sempre citato) |
| Dati piloti | `racers.js` | Nomi, colori, numeri, oggetto personale, battute |

Due agenti non scrivono mai lo stesso file nello stesso momento. Prima di modificare rileggi il file: qualcuno puo' averlo cambiato.

## Convenzioni
- **Modelli** (piloti, kart, oggetti): fronte **+Z**, alto +Y, +X = sinistra del pilota. `game.js` li gira. Unita' kart: largo ~2.3, lungo ~3.4; poi scala 0.68 nel mondo.
- **Mondo**: metri. Direzione di marcia `(sin a, 0, -cos a)`. Lungo la pista `s` = metri dal via, `d` = scostamento dal centro (positivo a destra).
- **Scene**: due. `lobby` (menu, sempre pronta) e quella della pista, costruita da `loadWorld(i)` in `game.js` solo dopo GARA!/INVITA e liberata quando se ne sceglie un'altra. La pagina non si ricarica mai fra menu e gara.
- **Fuso**: `dt` in secondi. La fisica gira a passi fissi di 1/120.
- File piatti in `public/`, moduli ES, nessun bundler.

## Contratti
```js
// drive.js: stato di un kart (oggetto `c`, creato da makeKart)
c = { sp, tram, slot, racer, bot, x,z, y,vy,air, a, v, s,d,i, width,road, turn,         // posizione e moto
      drift:{dir,charge,tier}, boost, boostPower, spin, launch, star, ghost, blind, shrink, stun, draft, coins, item }
// drift.tier 0 niente, 1 blu, 2 arancio, 3 viola. boost/spin/star/ghost/blind/shrink/stun = secondi rimasti
track = { L, pose(s,d)->{x,z,a,w}, project(c), pads:[[s,d]], ramps:[[s,d,w,len,h]], heightAt(s,d) }
hurt(c,'spin'|'launch'|'squash') -> bool   giveBoost(c,seconds,power)

// environment.js (Gemini): basta rispettare questa firma per cambiare tutta la citta'
await buildEnvironment({scene,renderer,track,city,variant}) -> { streets, sun:DirectionalLight, update(clock,camera) }
// kart.js
buildKart(racer) -> { root, body, seat:Vector3, steering:Object3D, wheels:[{hub,spin,front,r}], exhausts:[Vector3], update(c,dt,t), setLod(0|1) }
// character.js
await buildDriver(id,{live}) -> { root, head, armL, armR, update(c,dt,t), setLod(0|1) }  // origine = seduta. live = scolpisci ora, senza file .bin
portrait(id,renderer) -> canvas 256x256
// ritrovo.js: foto di gruppo davanti all'80: tutti nel proprio kart, a gradini. Posti in LARGO e ALTO (schermo largo / in piedi). Presta kart e piloti: out() li restituisce
createRitrovo({views,racers,sun,sky,mobile}) -> { group, update(t,dt,camera,step)->fov, out(), free() }   // mani in posa: c.mani=[polso sx,polso dx] in character.js
// fx.js
createFX(scene) -> { kart(c,dt), burst(kind,pos,opts), update(dt,camera), reset() }  // kind: tier land bump hit trick confetti coin ...
// items.js
createItems({scene,track,karts,fx,audio,hooks}) -> { update(dt,t), use(c,back), special(c,back), ride(c,h), give(c,kind), apply(ev), reset(seed), botThink(c,h) }   itemIcon(kind,renderer) -> canvas (item-models.js)
hooks = { owns(c)->bool, send(ev), onHit(victim,kind,by), rank(c)->1..11, raceTime()->secondi }
c.sp = 0..1 carica della mossa personale (racer.item) | c.tram = secondi di tram rimasti: in quel tempo guida items.ride(c,h), non step()
c.item = null | {kind,count,rolling}   // rolling = secondi di roulette rimasti
// hud.js
createHUD({track,racers,icon,portrait,mobile,laps}) -> { update(state), message(text,'lap'|'boost'|'bad'|'info'|'finish'), countdown(3..0), blind(kind,seconds), hit(kind,byName), results(rows,{onRetry,onMenu,title,sub,go,menu,side}), show(bool) }
state = { place,total,lap,laps,time,coins,kmh,item,karts:[{x,z,color,me}],tier,boosting,street,wrong,standings:[{name,place,me}] }
// menu.js
createMenu({racers,tracks,track,laps,icon,portrait(id)->canvas,outline(i)->punti,sound,invited,onSelect(id),cup:[indici],onStart(i),onCup(),onOnline(i),onCancel}) -> { show(bool,passo), go(passo), wait(bool), status(text), step }  // passi: title mode pilot map
// index.html: loader.show({name,sub,image,outline}), loader.set(0..1,testo), loader.hide()  -> barra vera, un colpo per ogni passo finito
// audio.js
createAudio({musicOn}) -> { resume(), mute(bool), setMusic(bool), engine({v,boost,tier,drift,air}), play(name,{pan,gain}), music('menu'|'race'|'final'|'finish'|null) }
```

## Mappe
- **Tre piste** in `tracks.js`: CENTRO STORICO (`?centro`), VIA SANTA SOFIA 80 (`?ss80`) e LE PIAZZE (`?piazze`). `hills` = punti [s,altezza], `bumps` = dossi, `slicks` = pozze, `ramps` = rampe.
- **La citta' si costruisce in piano**; poi `optimize(...,{lift:terrain.at})` alza insieme strada, muri, case e piazze. Non sommare mai l'altezza a mano in `environment.js`: verrebbe contata due volte.
- **Niente in mezzo alla strada**: `keepClear` in `lighting.js` accosta al bordo cio' che invade la carreggiata sotto 2.6 m. Un pezzo grande che non va spostato: `userData.fermo` sul materiale. Se cambi un percorso esegui `python3 geo/curve.py <numero>` solo per quella pista (allarga le curve strette, sposta i muri), poi `npm test`.
- **Palazzi**: `facciate.js` costruisce ogni casa sull'impronta vera di OpenStreetMap seguendo una scheda di `vie.js`: colore, passo delle finestre, piani, balconi, portico. `SCHEDE` = una casa precisa per id OSM; `ZONE` = regole per tratto e lato; `arreda()` = cio' che sulla mappa manca (quinte inventate, tavolini, muri). Per rifare una via: appunti da Street View (mai immagini nel gioco), poi una scheda per casa. Le campate contano nel senso di marcia. I monumenti stanno in `landmarks.js`.
- **Centro Storico** e' stato allungato fino a via Roma e al Canton del Gallo con `geo/via_roma.py` (gia' eseguito, si ferma da solo). Non rilanciare `geo/build.py`: riscriverebbe `padova.json` con il giro vecchio.
- **Le Piazze**: percorso e case nuove da `geo/piazze.py` (gia' eseguito). Gli id in `city.casePiazze` si vedono solo li', cosi' le altre piste non cambiano.
- **Coppa**: `game.js` corre in fila tutte le piste con la stessa `coppa` (se manca vale PADOVA), nell'ordine di `tracks.js`. Punti in `POINTS`; dalla seconda gara si parte in ordine di classifica; alla fine podio (`buildPodium` in `stage.js`). Una pista nuova entra da sola nella coppa. Prove: `qa.startCup()`, `qa.finish()` chiude la gara.
- **Monumenti veri**: `public/monumenti.bin` contiene le forme di Santo, Santa Giustina, 78 statue e tram, cotte da `node tools/monumenti.mjs <openpadova> <cartella con esbuild ed earcut>`. I materiali li da' `monumenti.js`. Crediti nel README: vanno tenuti.
- **Tram** (`tram.js`, voce `tram` in `tracks.js`): la posizione dipende SOLO da `raceTime`, cosi' online e' uguale per tutti; l'urto lo decide chi muove il kart; gli avversari lo evitano con `track.tram.avoid`. Non farlo arrivare alla curva di Prato: li' la rotaia taglia tutta la strada. **Piccioni** (`piccioni:[[s,d]]`): solo scena, mai effetti sulla gara.
- **Giri**: `giri` in `tracks.js` (3 se manca). `aperto` = tratti con cordolo basso al posto delle barriere.

## Strumenti
- `npm start` (porta 8090, oppure `PORT=8091 npm start`). `npm test` prova guida, giri completi su entrambe le piste, derapata, rampe. `node tools/items-test.mjs` prova le regole degli oggetti. `node tools/race-sim.mjs 3` corre gare intere senza grafica e conta mosse, oggetti e colpi (serve per bilanciare).
- `node tools/shot.mjs out.png "studio.html?live=gere&a=0,35,90,180&d=3.1"` fotografa un asset da piu' angoli. Esistono anche `studio-driver.html`, `studio-kart.html`, `studio-items.html`, `studio-hud.html`.
- `node tools/bake.mjs [id]` riscrive `public/model-<id>.bin`. **Fallo dopo ogni modifica a `driver-*.js`**, altrimenti in gioco si vede la faccia vecchia.
- `tools/font.py` rigenera il carattere originale usato da HUD e menu.
- `node tools/previews.mjs [query]` rifa' le foto delle mappe del menu (`public/pista-<query>.jpg`): **fallo quando cambia l'aspetto di una pista**. Inquadratura: `photo:[s,d,altezza,metri avanti]` in `tracks.js`.
- `node tools/cartina.mjs` ridisegna la cartina di Padova della scelta mappa (`public/cartina.webp` e `cartina.js`) da `geo/osm*.json`, senza rete. I percorsi sopra vengono dai dati delle piste: una pista nuova compare da sola. Se esce dalla cartina, aggiungi in `geo/` un file OSM che copra la zona (`osm_<zona>.json`) e rilancia.
- Per le prove apri `/?centro` o `/?ss80`: con Playwright la pista e' gia' caricata quando `window.ready` e' true; a mano aggiungi `&prova`. Per chi gioca si apre sempre e solo il titolo.
- Nella console del gioco: `qa.begin({seed:1})`, `qa.skip()` salta l'intro, `qa.auto=true` guida da solo, `qa.give('soldi')` da' un oggetto, `qa.spawn(s,d)` sposta il kart, `qa.slow=.2` rallentatore.

## Sito pubblico
- https://beautygg00.github.io/ss80-racing/ , repo `Beautygg00/ss80-racing`. **Si pubblica solo con `tools/pubblica.sh`**, mai `git push` di `main` o dei tag: la storia locale contiene `unused/head*.jpg`, ricavate da foto vere. Lo script manda i file dell'ultimo commit senza `unused/`, `v1/`, `v2/`, `v3/`; poi `.github/workflows/pages.yml` monta il sito.
- **Versioni**: `tools/sito.sh` mette tutto in `g-<impronta>/` e scrive `versione.txt`. `index.html` lo controlla all'apertura e, se e' vecchio, si ricarica una volta sola; `aggiorna()` lo rifa' tornando al menu, mai in gara. Per questo i file si chiedono con `new URL('nome',import.meta.url)`, mai con il nome nudo: altrimenti sul sito mancano. Prova: `node tools/aggiorna-test.mjs cartellaA cartellaB`.
- Percorsi sempre relativi; una libreria nuova va in `LIB` (`server.mjs`), nell'importmap di `index.html` e in `tools/sito.sh`.

## Online
- **Si gioca su GitHub Pages** (vedi Sito pubblico). Cloudflare (`online/`, piano gratuito, stesso account di Yap Fighter) serve solo le stanze: `STANZE` in `net.js`. `bash tools/cloudflare.sh` pubblica **dall'ultimo commit**; con `prova` gira tutto in locale sulla 8787. L'indirizzo Cloudflare mostra anche il gioco, per i link gia' mandati: dopo ogni pubblicazione lancia tutti e due gli script.
- Come Yap Fighter: uno crea la stanza e riceve un numero di 5 cifre, gli altri scelgono CON GLI AMICI, ENTRA e lo scrivono. L'invito con link (`#12345`) e' solo un aiuto in piu'.
- Il server accetta solo le pagine del gioco (`HOME` in `worker.js`): se cambia indirizzo va aggiunto li'. Prova con un altro server: `?stanze=http://localhost:8787`.
- Ogni telefono muove il suo kart; il posto sveglio piu' basso muove quelli del computer (`net.owns(slot)`). Chi tace 2.5 s passa al computer e riprende il volante quando torna. Colpi: decide chi muove la vittima.
- Il server manda un solo elenco (`room`): pista, gara, via, chi c'e'. Il gioco lo segue in `sync()`. Via e tempi usano l'orologio della stanza.
- **Se cambi pacchetti, piste, piloti o regole alza `VERSIONE` in `net.js`.** Un tiro nuovo che corre lungo la pista va in `MOVING`.
- Quota gratuita: 100.000 richieste al giorno; 15 pacchetti al secondo a testa (`SEND`). Non alzarla senza motivo.
- Prove: `node tools/online-test.mjs [indirizzo] [persone] [ritardo ms] [secondi]` (8 giocatori finti, `GIRI=1` per una gara intera) e `node tools/online-browser.mjs` (due browser veri).

## Schermo diviso
- Da 2 a 4 persone sullo stesso computer (non sul telefono), menu SCHERMO DIVISO. In `game.js`: `team` = posti scelti, `players` = chi si comanda qui, ognuno con `hud`, `cam`, `inp`. Da soli e online `players` ha una voce sola. Per sapere se un kart e' di qualcuno qui: `mineIs(c)` / `playerOf(slot)`, non `slot===me`.
- Comandi in `KB` e `seats()`: prima le tastiere (WASD, poi frecce), poi un controller a testa. In 3 serve almeno un controller, in 4 due.
- Ogni riquadro ridisegna la citta': `splitFrame` aggiorna il mondo una volta e disegna N volte, `thin()` salta le cose piccole e lontane. Misurati a 1440x810: 60 fps in 2, circa 35 in 4.

## Come aggiungere
- **Un pilota**: riga in `racers.js`, file `driver-<id>.js` (parti da uno esistente e da `driver-base.js`), corpo in `driver-body.js`, poi bake. I piloti sono 11 e corrono tutti (11 kart in gara, 8 persone online): menu, fila laterale, tabelle e punti (`POINTS` in `game.js`) seguono `RACERS.length`; se se ne aggiungono vanno ricontrollati, compresa la foto di gruppo in `ritrovo.js`. Matte e Pietro sono gemelli: il viso e' uno solo, `viso()` in `driver-pietro.js`.
- **Oggetti e mosse**: due mondi separati in `items-logic.js`. `POOL` = oggetti veneti uguali per tutti, escono dai cubi con le probabilita' di `ODDS`. `SPECIALS` = mosse personali (tasto Q), si caricano con `CHARGE`: circa 2 per gara. Non mescolarli.
- **Un oggetto**: regole in `items-logic.js`, modello in `item-models.js`, effetto in `fx.js`, testo in `hud.js`.
- **Una pista**: percorso in `padova.json` (`geo/build.py`), riga in `tracks.js` (il menu la mostra da solo), poi `tools/previews.mjs`.

## Rifare un pilota come Gere e Nick
Segui `docs/metodo-piloti.md` (testa e corpo) e `docs/metodo-kart.md` (dalla scheda del personaggio al kart).

## Metodo di lavoro
1. Un giro = guarda, confronta con Mario Kart, scrivi i difetti, correggi, riguarda. Il primo risultato e' una bozza: almeno 5-6 giri.
2. Controlla da vicino e a distanza di gioco, da dietro e di fronte, fermo e in corsa.
3. Massimo due processi di screenshot insieme: il Mac serve anche a chi gioca.
4. Alla fine scrivi cosa e' ancora grezzo e cosa non hai potuto controllare.
5. Commit locali piccoli. La versione vecchia e' in `v3/` e nel tag `v3-originale`.

## Prestazioni
Obiettivo 60 fps. Per kart: massimo ~70 mila triangoli da vicino, ~20 mila oltre i 25 m (LOD 1). Fondi le geometrie che usano lo stesso materiale e usa `InstancedMesh` per cose ripetute: ogni mesh separata costa.

Regole imparate a caro prezzo:
- **Niente materiali nuovi in corsa**: compilarli ferma il gioco fino a mezzo secondo. `warm()` in `game.js` li prepara prima del menu: se aggiungi un modello che nasce in gara, aggiungilo anche li' (per gli oggetti: `POOLS` in `items.js`). `renderer.info.programs.length` non deve crescere durante la gara.
- **La citta' ferma viene unita da sola** (`optimize`) e le sue ombre sono calcolate una volta (`cityLight`). Cio' che si muove deve muoversi gia' in `env.update(clock)`, altrimenti viene fuso con il resto. Confronto: `?grezzo` (non unita), `?piatto` (luci originali).
- **Misura a Mac scarico**: un rendering video in un altro programma basta a dimezzare i fotogrammi.
- **Telefono** (`mobile` = puntatore a dito): tutto cio' che vale solo li' sta in `mobile.js` (sterzo a zona, texture a meta', dettagli e tifosi spenti da lontano, memoria liberata). Il computer non deve passarci. Cio' che si tocca o si legge usa `--sl --sr --st --sb` (bordi dell'iPhone, definiti in `.ss`). Dopo `loadWorld` le geometrie di `citta-ferma` sul telefono sono vuote: non rileggerle. Prove: Playwright con `hasTouch,isMobile` e `Emulation.setSafeAreaInsetsOverride`.
- **Avversari**: passo, errori e umore stanno in cima a `ai.js` (`PACE`, `SKILL`, `MOOD`). Difficolta' (FACILE, NORMALE, DIFFICILE): `LEVELS`, stesso file; si sceglie nel menu, online vale sempre DIFFICILE.
