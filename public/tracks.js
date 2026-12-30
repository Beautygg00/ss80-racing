// PISTE. hills: [s,altezza] punti della strada uniti da curve morbide | bumps: [s,lunghezza,altezza] dossi da salto
// ramps: [s,d,larghezza,lunghezza,altezza] | slicks: [s,d,raggio] pozze di spritz: rallentano, col turbo ci passi sopra
// env = quale citta' costruire in environment.js (1 centro al tramonto, 2 Santa Sofia di giorno, 3 le piazze nel pomeriggio)
export const TRACKS=[
 {route:1,env:1,giri:2,name:'CENTRO STORICO',km:'2,59 KM',query:'centro',photo:[2107,-1,6,60],
  aperto:[[395,1730]],pedonale:[[706,1046]],tram:{da:424,fino:1735,d:-2}, // tram.js
  piccioni:[[62,1],[345,-1.5],[760,1],[930,-1],[1500,1.5],[2075,1.5],[2290,-1],[2500,1]],
  hills:[[0,0],[70,0],[185,6.5],[262,2],[330,0.4],[430,1.5],[520,5.5],[620,1],[688,4.2],[750,1.5],[850,1.5],[960,7],[1056,3],[1140,3.5],[1250,8.5],[1370,2],[1480,5],[1610,.8],[1739,4],[1812,1],[1892,5.5],[1972,8.5],[2052,2.5],[2132,6],[2242,0],[2402,3.5],[2510,0]],
  bumps:[[128,17,1.3],[372,16,1.2],[395,16,1.3],[560,17,1.3],[905,17,1.3],[1300,17,1.35],[1326,17,1.35],[2312,17,1.35],[2337,17,1.35]],
  ramps:[[286,2.4,4.6,5,1.25],[790,-1.2,4,5,1.25],[1420,1.8,4.6,5,1.25],[2187,-2.4,4.6,5,1.25]],
  slicks:[[215,-1.6,1.7],[640,1.4,1.5],[1000,-1.3,1.5],[1200,1.6,1.7],[1857,1.7,1.6],[2087,0,1.8],[2457,1.8,1.8]],
  streets:[[0,'PRATO DELLA VALLE'],[330,'VIA UMBERTO I'],[672,'PONTE DELLE TORRICELLE'],[708,'VIA ROMA'],[1050,'CANTON DEL GALLO'],[1080,'VIA SAN FRANCESCO'],[1136,'RIVIERA TITO LIVIO'],[1470,'RIVIERA RUZANTE'],[1672,'RIVIERA DEL BUSINELLO'],[1915,'VIA BELLUDI'],[2043,'PRATO DELLA VALLE']]},
 {route:2,env:2,apertura:[[17,-2.6,8.5],[5,-1,5.5],[383,15,-327]],aperto:[[0,1920]],piccioni:[[34,1],[330,-1],[500,1],[930,-1.2],[1040,1],[1420,-1],[1690,1],[1850,-1]],name:'VIA SANTA SOFIA 80',km:'1,92 KM',query:'ss80',photo:[815,0,5,50],
  hills:[[0,0],[80,0],[200,5],[300,1],[400,8],[483,4],[600,9],[700,3],[845,4],[960,0],[1100,7],[1230,2],[1384,10],[1520,4],[1649,7],[1800,0]],
  bumps:[[262,17,1.3],[735,16,1.2],[760,16,1.3],[1010,17,1.3],[1440,17,1.4],[1700,17,1.3],[1726,17,1.3]],
  ramps:[[145,1.6,4.6,5,1.25],[1215,-1.6,4.6,5,1.25]],
  slicks:[[340,1.4,1.5],[560,-1.4,1.5],[905,0,1.7],[1180,1.5,1.6],[1590,-1.4,1.6]],
  streets:[[0,'PIAZZA DEL SANTO'],[60,'VIA DEL SANTO'],[483,'VIA SAN FRANCESCO',-22],[657,'VIA SANTA SOFIA'],[840,'VIA SANTA SOFIA 80',-30],[950,'CHIESA DI SANTA SOFIA'],[1024,'VIA ARISTIDE GABELLI'],[1384,'VIA OSPEDALE CIVILE'],[1649,'VIA MELCHIORRE CESAROTTI']]},
 {route:3,env:3,giri:5,apertura:[[48,-1,8],[24,-1,5],[-78,10,-945]],aperto:[[0,972]],pedonale:[[0,190],[460,600]],piccioni:[[75,-1],[160,1.5],[470,1],[540,-1.5],[700,1],[735,-1],[900,1]],name:'LE PIAZZE',km:'0,97 KM',query:'piazze',photo:[500,0,5,50],
  hills:[[0,0],[190,0],[262,5.5],[330,3.5],[385,6],[446,.6],[600,.6],[655,4.5],[700,1],[745,1],[815,6.5],[886,1.2],[930,0]],
  bumps:[[225,17,1.3],[350,17,1.3],[790,17,1.35],[850,17,1.3]],
  ramps:[[40,1.4,4.6,5,1.25],[512,-1.4,4.6,5,1.25]],
  slicks:[[172,1.8,1.7],[415,-1.4,1.5],[585,2,1.7],[719,-2,1.8],[905,1.3,1.5]],
  streets:[[0,'PIAZZA DELLE ERBE'],[139,'PIAZZA DELLA FRUTTA'],[205,'VIA BREDA'],[285,'VIA SANTA LUCIA'],[350,'VIA BOCCALERIE'],[446,'VIA SAN CLEMENTE'],[482,'PIAZZA DEI SIGNORI'],[600,'VIA MONTE DI PIETÀ'],[689,'PIAZZA DEL DUOMO'],[760,'VIA DEI SONCIN'],[880,'VIA SQUARCIONE']]}
]
