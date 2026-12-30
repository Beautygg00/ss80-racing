# Dalla scheda al kart

Metodo usato per Gere (`public/kart-gere.js`, telaio `rtx`) e Nick (`public/kart-nick.js`, telaio `cash`). Da ripetere per gli altri.

## 1. Leggi la scheda
Apri la scheda del personaggio (`fighter.json` e immagini) e scrivi:
- **una frase**: "il kart E' un ...". Gere: una scheda video con le ruote. Nick: una macchina da soldi. Se servono due frasi, l'idea e' debole.
- **3-5 oggetti** presi dalla scheda, dal piu' importante. Gere: scheda a tre ventole, corna e coda, tre agenti, contatti d'oro. Nick: contabanconote, sacco, pacchi, valigetta.
- **3 colori**: uno principale, uno scuro o neutro, uno d'accento.
- **una battuta** scritta sul kart, in italiano (targa "P.IVA ???").

Niente marchi veri. Le foto degli amici restano fuori dal progetto.

## 2. Prima la sagoma da dietro
In gara si vede quasi solo il retro. L'oggetto principale va in coda, largo o alto, sopra le ruote.
- Ogni kart ha una forma diversa: Gere e' un rettangolo largo con le corna, Nick e' una torre con due pesi ai lati.
- Prova: rimpicciolisci lo screenshot a 150 px. Se non dici chi e' in un secondo, cambia la forma, non i dettagli.
- La testa copre il centro sopra y 1.4: le cose importanti stanno sotto o di lato.
- Le scritte: poche, grandi, senza niente davanti (attenzione a braccia e tubi).

## 3. Dove mettere le cose
Fronte +Z, +X = sinistra del pilota, gomme a y = 0.

| Zona | Limiti |
|---|---|
| Sedile | (0, .62, -.30), fisso |
| Volante | (0, 1.14, .40), raggio .33, fisso. Mani fino a z .62 |
| Muso | da z .47 a 1.60, sotto y .95 vicino al volante |
| Piedi | lascia libero fra z -.1 e .45, sopra il pianale |
| Fianchi | x .55-.88, fra le ruote |
| Coda | z da -1.0 a -1.9; sopra le ruote dietro solo oltre y 1.05 |

## 4. Scrivi il telaio
1. Crea `public/kart-<id>.js` con `export function nome(k,c,{mover})`. Parti da `kart-nick.js`.
2. In `kart.js` aggiungilo a `CHASSIS` e a `SLIM` (curve piu' leggere).
3. In `racers.js` cambia solo `chassis` e `prop` (`prop:''` se il telaio ha gia' tutto).
4. Restituisci `{paint, plate, exhausts, wheels, style:'lite', wheelKit}`. `plate` cambia il testo della targa.

Pezzi in `kart-kit.js`: `sculpt` per le forme morbide, `rb`, `plate`, `turn`, `pipe` per il resto. Le texture vanno nelle zone `Z` dell'atlante.
`k.add(tipo,forma,colore,{p,r,s,zone})`; tipi: paint, plastic, leather, cloth, rubber, metal, gold, eye, glow.

**Regola dei giunti**: ogni pezzo tocca un altro pezzo o ha una staffa. Bulloni, cornici e tubi nascondono gli incastri.

## 5. Fallo muovere
`mover(kit,x,y,z,rx,ry,rz,(o,dt,t,c)=>{...},q=>{...})`: la prima funzione anima, la seconda costruisce.
- Almeno una cosa che gira con la velocita', una che reagisce alle curve, una che esplode col turbo.
- Nell'animazione non creare oggetti o array: solo numeri.
- Luci che pulsano: `{pulse:(x,y,z)=>0..1}` su un pezzo `glow`. Corrono con la velocita' e sbiancano col turbo.

Tutto il kart e' una sola `SkinnedMesh`: ogni pezzo mobile e' un osso, quindi non costa chiamate di disegno in piu'.

## 6. Budget
- Vicino: massimo 55 mila triangoli. Lontano (oltre 22-26 m): massimo 9 mila. Una chiamata di disegno, due col vetro.
- Nel modello lontano i pezzi piccoli spariscono da soli. `far:true` tiene un pezzo che serve a riconoscere il kart, `far:false` toglie quelli nascosti.
- Le sculture con pareti sottili si rompono da lontano: usa `rb` quando `Q0.k<1`.
- Costano molto: gomme, cerchi, file di `rb` (una `plate` a 4 punti costa un terzo), sculture con `h` piccolo.

## 7. Guarda e correggi, almeno 8 giri
Un processo alla volta. Ogni giro: scatta, metti accanto a Mario Kart, scrivi i 5 difetti peggiori, correggi.
```
node tools/shot.mjs out.png "studio-kart.html?floor&kart=nick&pilota&a=35,180&d=6.2&w=0,.95,0" 1800 800
```
Parametri: `pilota` pilota vero, `lod=1` modello lontano, `boost`, `v=25`, `turn=.7`, `time=2`, `p=1.5` dall'alto, `w=x,y,z` punto guardato.

Controlla sempre: da dietro a distanza di gara, tre quarti davanti, fianco, alto, primi piani, curva, turbo, modello lontano, menu e gara veri.

Difetti trovati su questi due, da cercare subito negli altri:
- tubi che bucano parafanghi, targhe o scarichi;
- scritte coperte da un braccio o da una molla;
- facce che spariscono (verso sbagliato: rovescia il profilo);
- pale che bucano il mozzo;
- retro di un pezzo lasciato vuoto ma visibile da davanti;
- cornici che si deformano nel modello lontano.
