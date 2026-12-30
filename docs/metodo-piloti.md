# Metodo piloti (seconda generazione: Gere, Nick)

Come rifare un amico con la stessa qualita'. File da copiare: `driver-gere.js` (cappello) o `driver-nick.js` (capelli liberi). Attrezzi comuni: `driver-pro.js`. Gli altri sei usano ancora il metodo vecchio (`driver-base.js`).

## 1. Riferimenti
- Foto della persona, fronte e tre quarti: **private**, si guardano e basta. Mai nel progetto, mai nei fogli di confronto salvati nel progetto.
- Un disegno di stile: `unused/v3-grafica/piloti.png` (fronte e retro).
- La scheda del personaggio: vestito, oggetto, mestiere.
- Scrivi 5 tratti che lo fanno riconoscere da lontano (Nick: ricci, occhialoni, baffetti, pizzetto, ghigno).
- Misura sul disegno, partendo dagli occhi (distanza fra i centri = circa 0,38 unita'): naso, angoli della bocca, mento, orecchie, larghezza del viso.

## 2. Ordine delle forme
1. **Cranio, guance, mascella, mento** (`proFace`, SDF fuse). Prima la sagoma, senza capelli.
2. **Orbite, bulbi, palpebre**. L'occhio sta dentro la testa; il bordo di sotto e' un cordoncino di pelle, quello di sopra e' la ciglia scura.
3. **Naso** a pallina con ali piccole. Ponte sottile, piu' marcato solo se la persona ha il naso dritto.
4. **Bocca**: solco, linea scura, fossette, labbro sotto. Per il mezzo sorriso usa `tilt`.
5. **Sopracciglia** grosse, basse verso il naso, punta fine fuori. Danno il carattere.
6. **Capelli** a ciocche separate (sotto).
7. **Accessori**: occhialoni con `rimGeo` e `domeGeo`, cappello in SDF.
8. **Corpo**: `torsoF`, `proArm`, `legs` (gambe e scarpe), `gloves`, poi `shade` per le ombre cotte.

## 3. Numeri che hanno funzionato (spazio testa, raggio circa .47)
| Cosa | Valore |
|---|---|
| Occhio | centro x .17-.19, y .02; mezza larghezza .122-.136; altezza .074+.078 fino a .082+.086 |
| Iride | `r` .25-.26 della tavola (oltre .30 sembra una bambola) |
| Naso | y -.14/-.155, raggio .072-.092 |
| Bocca | y -.29, mezza larghezza .205-.245, curva .06-.10, `tilt` .042 per il ghigno |
| Mascella | w .31-.33, y -.25; mento y -.425 (a -.48 la faccia diventa un uovo) |
| Sopracciglia | mezza altezza .034-.048, `lift` .022-.024 (meno e la pelle le taglia) |
| Pelle | tinta molto chiara (#ffbf90, #fbb380) piu' `emissive` caldo in `character.js`: senza, nel menu diventa grigia |

## 4. Ciocche
- Tre attrezzi: `comma` (ricciolo a virgola), `hang` (ciocca da punti [azimut, elevazione, distanza]), `lock` (punti liberi).
- La radice nasce **sotto** pelle (distanza .84-.95), la punta esce (1.28-1.49). Si devono vedere pance e punte, mai le teste.
- Ricci: raggio .088, larghezza .070, giro 3,6 rad. Se la larghezza supera il raggio della coda la ciocca si piega su se stessa e compaiono ammaccature.
- File sfalsate, altezze diverse (`push` +-.026), piu' uno strato basso (`under`) che riempie i buchi e sparisce nel LOD1.
- Tre cose staccano una ciocca dall'altra: radice scura e punta chiara, occlusione cotta, bordo scuro dove la ciocca gira via.
- Sotto metti sempre uno `scalp` marrone scuro, mai nero.
- Capelli lucidi, sopracciglia e barba opache (`mat:'cloth'`).

## 5. Espressioni e gesti
- `mouthB` (turbo, trick) e `mouthH` (botta, denti stretti) sono pezzi accesi sopra il sorriso.
- Palpebre mobili con `lidPatch`: battito, occhi strizzati, sguardo deciso nel turbo.
- `meta.pro` attiva tutto in `character.js`: sguardo in curva, pugno al cielo, schiacciata all'atterraggio.
- In `meta.pro.eye` metti **gli stessi numeri** passati a `proFace`, altrimenti la palpebra non combacia.

## 6. Peso
- Obiettivo: LOD0 sotto 65 mila triangoli, LOD1 sotto 14 mila, al massimo 6 draw call a riposo.
- `PEZZI=1 node tools/bake.mjs <id>` stampa i triangoli di ogni pezzo.
- Si taglia con `eps` (piu' alto = meno triangoli): corpo 2.3, cappello 1.7, scalp 5. Mai sulla faccia.
- Una sola tavola disegnata per pilota: la toppa sta nella stessa del cappello.

## 7. Giro di controllo (almeno 5-6)
1. `node tools/bake.mjs <id>`, poi foto con `studio-driver.html?driver=<id>&bake&a=0,38,180&cols=3&d=9.3&fov=11&y=1.41&nowheel`.
2. Metti disegno e risultato nello stesso foglio, stessa inquadratura.
3. Scrivi le 5 differenze peggiori, correggi quelle, rifai.
4. Prova anche: da dietro a distanza di gara, `&lod=1`, `&boost=1&keep`, `&spin=1&keep`, `&turn=1&drift=1&keep`, `&portrait`.
5. Fai la foto di un altro pilota: non deve essere cambiato.
6. Un solo processo pesante alla volta.

## 8. Errori gia' fatti
- Fila di codice che inizia con `[` senza `;` prima: la pagina resta bianca fino al timeout.
- Ciocche con le estremita' aperte: buchi in testa e in punta. Ora `lock` le chiude da solo.
- Angoli del bulbo che bucano la tempia: triangolino chiaro vicino al sopracciglio.
- Occhialoni o cappello finiti prima della faccia: poi nulla e' in proporzione. Prima la sagoma.
