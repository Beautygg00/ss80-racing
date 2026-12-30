// HUD di gara. Il CSS sta qui dentro (il server non serve .css). Font "SS80 Kart" originale, incorporato in BASE.
// createHUD({track,racers,icon,portrait,mobile,laps}) -> {update,message,countdown,blind,hit,results,show,reset,setPortrait}
import {emblem} from './falce.js'
const INK='#17103f'
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const clamp=(a,b,c)=>Math.min(c,Math.max(b,a))
export const isTouch=()=>matchMedia('(pointer:coarse)').matches
export const fmt=t=>{t=Math.floor(Math.max(0,+t||0)*100);const m=Math.floor(t/6000),s=t-m*6000;return m+':'+String(Math.floor(s/100)).padStart(2,'0')+'.'+String(s%100).padStart(2,'0')}

// ---------- base condivisa con il menu ----------
const BASE=`
@font-face{font-family:'SS80 Kart';src:url(data:font/ttf;base64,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) format('truetype');font-display:block}
.ss,.ss *{box-sizing:border-box;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.ss{--ink:${INK};--sun:#ffd60a;--red:#f0282d;--blue:#1c62f2;--u:max(1vmin,4.5px);--sl:env(safe-area-inset-left,0px);--sr:env(safe-area-inset-right,0px);--st:env(safe-area-inset-top,0px);--sb:env(safe-area-inset-bottom,0px);position:fixed;inset:0;z-index:10;pointer-events:none;overflow:hidden;
 font:700 calc(2.3*var(--u))/1.25 'Avenir Next','Trebuchet MS','Segoe UI',Roboto,Arial,sans-serif;color:#fff}
@media(orientation:portrait){.ss{--u:max(1.06vmin,4.1px)}}
.ss .k,.ss button{font-family:'SS80 Kart','Arial Black',Impact,sans-serif;font-weight:400;line-height:1;letter-spacing:.01em;text-transform:uppercase}
.ss .o,.ss .big,.ss .big:before{stroke-linejoin:round}
.ss .o{-webkit-text-stroke:.2em var(--ink);paint-order:stroke fill}
.ss button{cursor:pointer;border:0;margin:0;padding:0;background:none;color:#fff;pointer-events:auto;touch-action:manipulation}
.ss [hidden]{display:none!important}
.ss .big{position:relative;display:inline-block;isolation:isolate;color:#fff;-webkit-text-stroke:.15em #fff;paint-order:stroke fill;--g:linear-gradient(#9fe6ff 16%,#5cc0ff 42%,#2389ff 58%,#0c4fd6 84%)}
.ss .big:before{content:attr(data-t);position:absolute;left:0;top:0;z-index:-1;color:var(--ink);-webkit-text-stroke:.27em var(--ink)}
.ss .big:after{content:attr(data-t);position:absolute;left:0;top:0;-webkit-text-stroke:0;color:transparent;background:var(--g);-webkit-background-clip:text;background-clip:text;padding:0 .12em;margin:0 -.12em}
.ss .btn{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:.4em;padding:.62em 1.05em .56em;border-radius:.55em;transform:skewX(-9deg);
 border:.17em solid var(--ink);background:linear-gradient(#5fb4ff,#1c62f2 55%,#134bd0);box-shadow:inset 0 .14em 0 #ffffffb0,inset 0 -.16em 0 #0002,0 .24em 0 var(--ink),0 .5em .7em #0005;transition:transform .12s cubic-bezier(.3,1.9,.5,1),filter .12s}
.ss .btn>*{transform:skewX(9deg)}
.ss .btn:hover,.ss .btn.on{transform:skewX(-9deg) translateY(-.12em) scale(1.05);filter:brightness(1.08)}
.ss .btn:active{transform:skewX(-9deg) translateY(.18em);box-shadow:inset 0 .1em 0 #fff8,0 .06em 0 var(--ink)}
.ss .btn.go{background:linear-gradient(#fff48a,#ffd60a 48%,#ff9d00);color:var(--ink)}
.ss .btn:focus{outline:0}.ss .btn:focus-visible,.ss .btn.on{outline:.16em solid #fff;outline-offset:.1em}
.ss .btn:disabled{filter:saturate(.2) brightness(.85);cursor:default}
`
export function baseCSS(css,id){
 if(!document.getElementById('ss-base')){const s=el('style');s.id='ss-base';s.textContent=BASE;document.head.append(s);document.fonts?.load("40px 'SS80 Kart'").catch(()=>{})}
 if(css&&!document.getElementById(id)){const s=el('style');s.id=id;s.textContent=css;document.head.append(s)}
}

// ---------- testi e disegni di riserva (se mancano icone o ritratti) ----------
export const ITEM={
 bacala:{name:"BACCALÀ",by:"ti ha steso col baccalà!",joke:"Mancava solo la polenta.",desc:"Lascialo per terra: chi lo pesta scivola.",c:['#ffe0a0','#c9781c']},
 boccia:{name:"BOCCIA VERDE",by:"ti ha bocciato!",joke:"E tu non eri il pallino.",desc:"Va dritta e rimbalza sui muri.",c:['#9dffb0','#0f9a3c']},
 boccia3:{name:"TRE BOCCE",by:"ti ha bocciato!",joke:"E ne ha altre due.",desc:"Tre tiri, e intanto ti fanno da scudo.",c:['#9dffb0','#0f9a3c']},
 rossa:{name:"BOCCIA ROSSA",by:"ti ha bocciato a colpo sicuro!",joke:"Quella ti segue fin sotto casa.",desc:"Insegue chi ti sta davanti.",c:['#ffa79c','#d5101f']},
 prosecco:{name:"PROSECCO AGITATO",by:"ti ha stappato in faccia!",joke:"Era pure DOCG.",desc:"Rotola, frizza, scoppia.",c:['#fff0a8','#0f7a44']},
 campana:{name:"CAMPANA DEL SANTO",by:"ti ha suonato come una campana!",joke:"È già ora di messa?",desc:"Respinge tutto, anche il piccione.",c:['#ffe88a','#d98a00']},
 nebbione:{name:"NEBBIA IN VAL PADANA",by:"ti ha mandato la nebbia!",joke:"Accendi i fendinebbia.",desc:"Chi è davanti non vede più niente.",c:['#eef3ff','#5b6fa8']},
 acqua:{name:"ACQUA ALTA",by:"ha fatto salire l'acqua!",joke:"Ti sei ristretto in lavaggio.",desc:"Lava tutti. E li restringe.",c:['#a6e4ff','#0a6fd0']},
 piccione:{name:"PICCIONE DI PIAZZA",by:"ti ha mandato il piccione!",joke:"Dicono che porti fortuna.",desc:"Punta il primo. Sempre.",c:['#c3d0ff','#3a55a8']},
 tram:{name:"IL TRAM",by:"ti ha preso col tram!",joke:"E non era nemmeno in ritardo.",desc:"Sali: per qualche secondo guida lui.",c:['#cfe0ff','#1c62f2']},
 soldi:{name:'TIENI IL RESTO',by:'ti ha lanciato i soldi!',joke:'Problema risolto. Per lui.',desc:'Soldi in faccia a chi è davanti. Problema risolto.',c:['#7df0a0','#0c8a45']},
 token:{name:'SCIAME DI AGENTI',by:'ti ha sguinzagliato gli agenti!',joke:'Ti hanno automatizzato.',desc:'Agenti a ricerca. I token li paghi tu.',c:['#8fd0ff','#1668e8']},
 falce:{name:'FALCE E MARTELLO',by:'ti ha collettivizzato!',joke:'Il tuo kart ora è del popolo.',desc:'Prima la falce, poi il martello. Red rise!',c:['#ffd84a','#d3131f']},
 crollo:{name:'TIME TO SELL!',by:'ti ha fulminato coi grafici!',joke:'Eri long, vero?',desc:'Apre il portatile: tre grafici a fulmine su chi ha davanti.',c:['#c79bff','#6a35d9']},
 flash:{name:'SAY CHEESE!',by:'ti ha fatto una foto!',joke:'Occhi chiusi. La rifacciamo.',desc:'Flash in faccia a chi ha davanti. Il più vicino resta di sasso.',c:['#ffd09a','#e8620c']},
 mozzarella:{name:'THE LUNCH!',by:'ti ha preso a mozzarellate!',joke:'Still fresh!',desc:'Ne mangia una e riparte col turbo, ne tira due. Poi si ricarica prima.',c:['#c4ecff','#2f8fd8']},
 penny:{name:'GO PENNY!',by:'ti ha sguinzagliato Penny!',joke:'Suca!',desc:'Turbo col verme di gomma, e Penny corre addosso a chi sta davanti.',c:['#ffb3d6','#0d7f7b']},
 gocce:{name:'I HEAR COLORS!',by:'ti ha dato una lezione di fisica!',joke:'Learn!',desc:'Due gocce e vede i colori: più veloce e intoccabile. E tira un libro di fisica.',c:['#ff9ad0','#8a2fc0']},
 cimelio:{name:'JUST AN INTEREST!',by:'ti ha centrato con un cimelio!',joke:'It is vintage!',desc:'Cappotto ed elmetto: i colpi lo rallentano appena. E lancia tre medaglie.',c:['#f0d48a','#2c7a50']},
 sguardo:{name:'LO SGUARDO',by:'ti ha guardato.',joke:'No, non va tutto bene.',desc:'Ti fissa finché non ti senti piccolo.',c:['#ff9aa6','#a3122b']},
 nebbia:{name:'PROFILO NASCOSTO',by:'ti ha visualizzato!',joke:'E non ha risposto.',desc:'C\'è, ma non si vede. Come in chat.',c:['#dbe4ff','#4c5690']},
 pizza:{name:"PIZZA DELL'UNA",by:'ti ha travolto con la pizza!',joke:'Era una margherita.',desc:'Ancora calda.',c:['#ffe28a','#e07412']},
 spritz:{name:'SPRITZ',by:'ti ha offerto lo spritz!',joke:'Con oliva. Sempre.',desc:'Con oliva. Sempre.',c:['#ffc08a','#ff5a1e']},
 spritz3:{name:'TRE SPRITZ',by:'ti ha offerto tre spritz!',joke:"L'ultimo e poi vado.",desc:"L'ultimo e poi vado.",c:['#ffc08a','#ff5a1e']},
 monete:{name:'SPICCI',by:'ti ha tirato gli spicci!',joke:'Tieni il resto.',desc:'Due spicci.',c:['#fff0a0','#e09a00']}
}
export function drawIcon(kind,size=192){
 const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');g.scale(size/100,size/100);g.lineJoin=g.lineCap='round'
 const lg=(y0,y1,...k)=>{const l=g.createLinearGradient(0,y0,0,y1);k.forEach((v,i)=>l.addColorStop(i/(k.length-1),v));return l}
 const fill=(p,f,w=5)=>{if(w){g.strokeStyle=INK;g.lineWidth=w*2;g.stroke(p)}g.fillStyle=f;g.fill(p)}
 const path=d=>new Path2D(d),circ=(x,y,r,ry=r,a=0)=>{const p=new Path2D();p.ellipse(x,y,r,ry,a,0,7);return p},rr=(...a)=>{const p=new Path2D();p.roundRect(...a);return p}
 const line=(d,k,w)=>{g.strokeStyle=k;g.lineWidth=w;g.stroke(path(d))}
 const shine=(x,y,rx,ry,a=-.5)=>{g.fillStyle='#fffc';g.fill(circ(x,y,rx,ry,a))}
 const text=(t,x,y,s,k,w=0)=>{g.font=`${s}px "SS80 Kart"`;g.textAlign='center';if(w){g.strokeStyle=INK;g.lineWidth=w;g.strokeText(t,x,y)}g.fillStyle=k;g.fillText(t,x,y)}
 const D={
  soldi(){for(const [a,k] of [[-.42,'#1fae62'],[-.16,'#35cf78'],[.12,'#7cf0a4']]){g.save();g.translate(50,58);g.rotate(a);fill(rr(-36,-24,72,42,6),lg(-24,18,'#d5ffd9',k),4.5);g.strokeStyle='#0a6b3a';g.lineWidth=2;g.strokeRect(-30,-18,60,30);g.restore()}
   g.save();g.translate(50,58);g.rotate(.12);fill(circ(0,-3,12),lg(-15,9,'#fff7c0','#ffc21a'),3);text('80',0,2,14,INK);g.restore()},
  token(){fill(circ(50,53,37),lg(16,90,'#1668e8','#0c2f7a'));fill(circ(50,49,37),lg(12,86,'#9be0ff','#1c7bff'),0);g.strokeStyle='#fffb';g.lineWidth=3;g.stroke(circ(50,49,29));fill(path('M56 20 32 54H47L42 79 69 43H53Z'),lg(20,80,'#fffbd0','#ffc800'),3.5);shine(30,28,9,4)},
  falce(){emblem(g,50,52,40,'#ffc832')},
  crollo(){fill(rr(12,14,76,72,12),lg(14,86,'#4b2aa8','#1f0f5c'));line('M20 34H80M20 52H80M20 70H80','#ffffff26',2);line('M20 30 36 40 47 31 60 58 72 74',INK,14);line('M20 30 36 40 47 31 60 58 72 74','#ff4b55',7.5);fill(path('M84 84 60 77 80 60Z'),'#ff4b55',3)},
  flash(){fill(path('M34 26 40 16H60L66 26Z'),'#5a6b88');fill(rr(11,26,78,54,11),lg(26,80,'#ffb35c','#f05e0a'));g.fillStyle='#17324d';g.fillRect(11,45,78,16);fill(circ(50,54,22),lg(32,76,'#f4f8ff','#8fa2bd'),4);fill(circ(50,54,14),lg(40,68,'#0c2350','#3f9bff'),2);shine(45,48,5,3);fill(circ(76,35,5),'#fff6b0',2.5);line('M80 8 76 20M94 16 84 25M96 34H87','#ffe94a',4)},
  penny(){fill(path('M24 40Q4 40 10 70 22 74 32 56Z'),lg(40,74,'#c07f3c','#7a4a1e'));fill(path('M76 40Q96 40 90 70 78 74 68 56Z'),lg(40,74,'#c07f3c','#7a4a1e'));fill(path('M50 20Q80 20 78 54 76 84 50 84 24 84 22 54 20 20 50 20Z'),lg(20,84,'#f0b96e','#c98740'));fill(path('M50 52Q68 52 66 68 62 82 50 82 38 82 34 68 32 52 50 52Z'),lg(52,82,'#fff8ea','#f0dcc0'));for(const x of [38,62])fill(path(`M${x-5} 44a5 6 0 1 0 10 0a5 6 0 1 0 -10 0Z`),'#1c1417');fill(path('M42 58Q50 52 58 58 56 68 50 68 44 68 42 58Z'),'#1c1417');fill(path('M44 72Q50 92 58 72Z'),'#ff5f8a')},
  gocce(){fill(path('M30 44Q30 38 40 34H60Q70 38 70 44V84Q70 90 64 90H36Q30 90 30 84Z'),lg(34,90,'#e88a3a','#9a400c'));g.fillStyle='#fff4dc';g.fillRect(31,54,38,22);['#ff3f98','#ffd23f','#35d8a8','#3f8cf0'].forEach((c,i)=>line(`M34 ${59+i*4.6}H66`,c,3));fill(rr(37,24,26,11,3),'#fff4dc');fill(path('M42 24Q36 12 44 8 50 5 56 8 64 12 58 24Z'),'#ef3f98');fill(path('M82 40Q90 52 82 57 74 52 82 40Z'),'#2fe0c4',3)},
  cimelio(){fill(path('M18 58Q16 20 50 18 84 20 82 58Z'),lg(18,60,'#b9c0ca','#6a717b'));fill(path('M6 62Q18 52 50 52 82 52 94 62 90 74 50 72 10 74 6 62Z'),lg(52,74,'#a7aeb8','#565d67'));shine(36,32,10,6)},
  mozzarella(){fill(path('M41 25Q38 13 50 12 62 13 59 25 88 34 87 60 84 90 50 90 16 90 13 60 12 34 41 25Z'),lg(12,90,'#ffffff','#cfdcec'));line('M42 27Q50 31 58 27M35 33Q38 29 42 27M65 33Q62 29 58 27','#a9bccf',2.5);shine(32,46,9,5);fill(path('M54 34Q66 14 88 20 84 42 54 34Z'),lg(16,40,'#5fd06a','#1f8a3c'),3.5);line('M57 33 80 24','#c6f5bd',2)},
  sguardo(){for(const x of [30,70]){fill(circ(x,54,20,23),lg(30,78,'#fff','#d5def2'));fill(circ(x+3,58,10),lg(48,68,'#ff5a3a','#8d0b1c'),0);g.fillStyle=INK;g.fill(circ(x+3,58,5));shine(x-1,53,3.4,2.6)}fill(path('M6 26 46 40 45 50 6 40Z'),'#3a1420',3);fill(path('M94 26 54 40 55 50 94 40Z'),'#3a1420',3)},
  nebbia(){fill(path('M22 74A16 16 0 0 1 22 43 21 21 0 0 1 60 31 18 18 0 0 1 84 47 14 14 0 0 1 80 74Z'),lg(26,76,'#fff','#a9b6e6'));line('M18 84H62M72 84H84M32 93H76',INK,9);line('M18 84H62M72 84H84M32 93H76','#dbe4ff',4.5);text('?',51,69,34,'#4c5690')},
  pizza(){fill(path('M10 26Q50 4 90 26L52 94Z'),lg(20,94,'#ffe27a','#ffb52e'));line('M14 27Q50 9 86 27','#c8691c',10);for(const [x,y,r] of [[36,40,8],[62,42,8.5],[50,63,7]]){g.fillStyle='#b3151f';g.fill(circ(x,y,r));g.fillStyle='#ee3b36';g.fill(circ(x-1,y-1.4,r-1.8))}g.fillStyle='#2aa84a';g.fill(circ(49,46,5,2.6,.6));g.fill(circ(58,56,4.6,2.4,-.7))},
  spritz(){line('M66 8 54 60',INK,9);line('M66 8 54 60','#fff',4.5);fill(path('M24 26H76Q80 66 50 68 20 66 24 26Z'),'#f2fbff');g.fillStyle=lg(34,68,'#ffb02e','#ff4a12');g.fill(path('M26 36H74Q75 64 50 65 25 64 26 36Z'));fill(path('M47 68H53V84H66V91H34V84H47Z'),'#e4f4ff',4);fill(circ(75,28,13),'#ff9a1f',4);line('M75 18V38M65 28H85M68 21 82 35M82 21 68 35','#ffe0a0',2);g.fillStyle='#fffb';g.fillRect(31,40,5,16);g.fillStyle='#fff8';g.fillRect(47,44,9,9)},
  spritz3(){for(const [x,y,s] of [[2,2,.58],[42,2,.58],[20,36,.62]]){g.save();g.translate(x,y);g.scale(s,s);D.spritz();g.restore()}},
  monete(){for(const [x,y,s] of [[4,34,.6],[36,2,.62]]){g.save();g.translate(x,y);g.scale(s,s);D.moneta();g.restore()}},
  moneta(){fill(circ(50,52,40),lg(12,92,'#ffb300','#c96b00'));g.fillStyle=lg(8,88,'#fff9b8','#ffc400');g.fill(circ(50,48,40));g.strokeStyle='#d98a00';g.lineWidth=4;g.stroke(circ(50,48,30));text('80',50,62,38,'#b86a00');text('80',50,60,38,'#fff6c0');shine(28,26,10,4.5)}
 }
 ;(D[kind]||(()=>text('?',50,78,84,'#fff',14)))();return c
}
export function fallbackPortrait(r,size=192){
 const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d'),n=/^IL /.test(r.name)?'?':r.name[0];g.scale(size/100,size/100);g.lineJoin='round'
 const b=g.createRadialGradient(40,30,5,50,50,75);b.addColorStop(0,r.accent||'#fff');b.addColorStop(.35,r.color);b.addColorStop(1,r.dark||r.color);g.fillStyle=b;g.fillRect(0,0,100,100)
 g.lineWidth=7;g.strokeStyle=INK;g.fillStyle=r.color;g.beginPath();g.ellipse(50,110,42,30,0,0,7);g.stroke();g.fill()
 g.beginPath();g.ellipse(50,52,33,35,0,0,7);g.stroke();g.fillStyle='#ffc9a0';g.fill();g.save();g.clip();g.fillStyle=r.color;g.fillRect(0,0,100,42);g.fillStyle='#fff5';g.fillRect(24,20,30,6);g.restore()
 g.fillStyle=INK;for(const x of [38,62]){g.beginPath();g.ellipse(x,56,4.5,6,0,0,7);g.fill()}g.lineWidth=4;g.beginPath();g.arc(50,64,10,.3,2.8);g.stroke()
 g.font='22px "SS80 Kart"';g.textAlign='center';g.lineWidth=6;g.strokeText(n,50,38);g.fillStyle='#fff';g.fillText(n,50,38);return c
}
export function canvasOf(src,size=128){const c=document.createElement('canvas');c.width=c.height=size;if(src)c.getContext('2d').drawImage(src,0,0,size,size);return c}

// banconote inventate: "80 SS", nessuna valuta vera
function note(v,a,b,dark){
 const c=document.createElement('canvas');c.width=560;c.height=260;const g=c.getContext('2d')
 g.beginPath();g.roundRect(4,4,552,252,16);g.fillStyle='#fffbe9';g.fill();g.save();g.beginPath();g.roundRect(18,18,524,224,8);g.clip()
 const l=g.createLinearGradient(0,0,560,260);l.addColorStop(0,a);l.addColorStop(.5,'#fff7d8');l.addColorStop(1,b);g.fillStyle=l;g.fillRect(0,0,560,260)
 g.strokeStyle=dark+'55';g.lineWidth=1.3;for(let k=0;k<26;k++){g.beginPath();for(let x=0;x<=560;x+=8)g.lineTo(x,130+Math.sin(x/38+k*.24)*(22+k*4));g.stroke()}
 for(const x of [84,476])for(let r=0;r<18;r++){g.beginPath();g.ellipse(x,130,58,22,r*Math.PI/18,0,7);g.stroke()}
 g.restore();g.strokeStyle=dark;g.lineWidth=5;g.beginPath();g.roundRect(18,18,524,224,8);g.stroke()
 g.fillStyle='#fff9e0';g.beginPath();g.ellipse(280,134,84,92,0,0,7);g.fill();g.stroke()
 g.save();g.translate(280,142);g.lineJoin=g.lineCap='round';g.lineWidth=5;g.fillStyle=a;g.beginPath();g.ellipse(0,6,46,54,0,0,7);g.fill();g.stroke()
 g.fillStyle=dark;g.beginPath();g.moveTo(-52,-10);g.bezierCurveTo(-66,-74,66,-74,52,-10);g.bezierCurveTo(30,-34,-30,-34,-52,-10);g.fill()
 g.beginPath();g.roundRect(-44,-14,38,24,9);g.roundRect(6,-14,38,24,9);g.fill();g.beginPath();g.moveTo(-8,-6);g.lineTo(8,-6);g.stroke();g.beginPath();g.arc(2,20,18,.25,2.5);g.stroke();g.restore()
 g.fillStyle=dark;g.textAlign='center';g.font='64px "SS80 Kart"';g.fillText(v,86,152);g.fillText(v,474,152);g.font='21px "SS80 Kart"';g.fillText('SS',86,180);g.fillText('SS',474,180)
 g.font='18px "SS80 Kart"';g.fillText('BANCO DI SS80',118,50);g.fillText('TIENI IL RESTO',440,50);g.font='16px "SS80 Kart"';g.fillText('NON VALE NIENTE',116,226);g.fillText('PADOVA',480,226);return c
}

const CSS=`
#ss-hud .fx,#ss-hud .blind{position:absolute;inset:0;width:100%;height:100%}
#ss-hud .fx{z-index:0}#ss-hud.done .fx{z-index:3}#ss-hud.done>*:not(.res):not(.fx){visibility:hidden}
/* posizione: l'elemento piu' forte */
.ss .pos{position:absolute;z-index:4;right:calc(7.6*var(--u));top:calc(1.4*var(--u));font-size:calc(20.5*var(--u));transform-origin:85% 8%;white-space:nowrap;filter:drop-shadow(0 .035em 0 var(--ink)) drop-shadow(0 .05em .05em #0006)}
.ss .g1{--g:linear-gradient(#fff27a 16%,#ffdc14 42%,#ffb300 58%,#ff7a00 84%)}
.ss .g2{--g:linear-gradient(#dbe5f1 16%,#a9bad1 44%,#7488a8 58%,#4b5f84 84%)}
.ss .g3{--g:linear-gradient(#ffc48c 16%,#ffab61 42%,#e0701f 56%,#a8430c 84%)}
.ss .pos .big{-webkit-text-stroke-width:.115em}.ss .pos .big:before{-webkit-text-stroke-width:.235em}.ss .pos .big:after{-webkit-text-stroke:0}
.ss .pos sup{position:absolute;left:calc(100% - .1em);top:.02em;font-size:.56em;line-height:1;vertical-align:0}.ss .pos sup.big{-webkit-text-stroke-width:.07em}.ss .pos sup.big:before{-webkit-text-stroke-width:.2em}
.ss .tot{position:absolute;z-index:4;right:calc(3*var(--u));top:calc(16.6*var(--u));font-size:calc(5.8*var(--u))}
/* oggetto */
.ss .slot{position:absolute;z-index:4;left:calc(3*var(--u));top:calc(2.6*var(--u));width:calc(17*var(--u));height:calc(17*var(--u));border-radius:50%;border:calc(.65*var(--u)) solid var(--ink);
 background:linear-gradient(#fff,#ffe14a 30%,#ff9d00);box-shadow:0 calc(.8*var(--u)) 0 var(--ink),0 calc(1.4*var(--u)) calc(1.6*var(--u)) #0005}
.ss .slot .in{position:absolute;inset:calc(1.05*var(--u));border-radius:50%;overflow:hidden;border:calc(.5*var(--u)) solid var(--ink);background:radial-gradient(circle at 50% 28%,#4f8dffd9,#152a86e0 75%)}
.ss .slot .in:after{content:'';position:absolute;left:14%;right:14%;top:5%;height:36%;border-radius:50%;background:linear-gradient(#ffffffb5,#fff0)}
.ss .slot.full .in{background:radial-gradient(circle at 50% 35%,#fff,#8fd4ff 45%,#2c78f2 90%)}
.ss .reel{position:absolute;left:9%;right:9%;top:0}.ss .reel canvas{display:block;width:100%;aspect-ratio:1;margin:0 0 18%}
.ss .slot.roll .reel{animation:ssreel .62s linear infinite}@keyframes ssreel{from{transform:translateY(-50%)}to{transform:none}}
.ss .slot .hold{position:absolute;inset:7%}.ss .slot .hold canvas{width:100%;height:100%;display:block}
.ss .slot .n{position:absolute;right:calc(-1.6*var(--u));bottom:calc(-1*var(--u));font-size:calc(6*var(--u));color:var(--sun)}
.ss .slot .key{position:absolute;left:50%;bottom:calc(-2.3*var(--u));transform:translateX(-50%);font-size:calc(2.3*var(--u));padding:.32em .6em .26em;background:#fff;color:var(--ink);border:.2em solid var(--ink);border-radius:.4em}
.ss .info{position:absolute;left:calc(22.5*var(--u));top:calc(3*var(--u));display:flex;gap:calc(1.1*var(--u));align-items:center}
.ss .street{font-size:calc(2.15*var(--u));line-height:1.1;color:#183a9e;background:linear-gradient(#fff,#e7edf8);border:.2em solid #fff;outline:.18em solid var(--ink);box-shadow:inset 0 0 0 .13em #1c62f2;border-radius:.4em;padding:.62em .85em .52em}
.ss .tool{width:calc(7*var(--u));height:calc(7*var(--u));border-radius:50%;background:#17103fb8!important;border:calc(.35*var(--u)) solid #fff!important;display:grid;place-items:center}.ss .tool svg{width:56%;height:56%}
/* mossa speciale: anello che si riempie, poi lampeggia */
.ss .sp{position:absolute;z-index:4;left:calc(18.6*var(--u));top:calc(10.2*var(--u));width:calc(12.4*var(--u));height:calc(12.4*var(--u));border-radius:50%;background:var(--ink);box-shadow:0 calc(.6*var(--u)) 0 var(--ink),0 calc(1.1*var(--u)) calc(1.2*var(--u)) #0005}
.ss .sp .rg{position:absolute;inset:calc(.55*var(--u));border-radius:50%;background:conic-gradient(var(--sc,#ffd60a) calc(var(--k,0)*1turn),#ffffff38 0)}
.ss .sp .bd{position:absolute;inset:calc(1.75*var(--u));border-radius:50%;border:calc(.35*var(--u)) solid var(--ink);background:radial-gradient(circle at 50% 30%,#7fb0ff,#2a49b8 80%);overflow:hidden;display:grid;place-items:center}
.ss .sp .bd canvas{width:88%;height:88%;filter:grayscale(.45) brightness(.92)}
.ss .sp .key{position:absolute;left:50%;bottom:calc(-1.9*var(--u));transform:translateX(-50%);font-size:calc(2.1*var(--u));padding:.32em .6em .26em;background:#fff;color:var(--ink);border:.2em solid var(--ink);border-radius:.4em}
.ss .sp.rdy{animation:ssrdy .5s infinite alternate ease-in-out}.ss .sp.rdy .rg{background:conic-gradient(#fff,#ffd60a,#ff7a00,#ffd60a,#fff)}
.ss .sp.rdy .bd{background:radial-gradient(circle at 50% 35%,#fff,#ffe27a 45%,#ff9d00 95%)}.ss .sp.rdy .bd canvas{filter:none}
@keyframes ssrdy{to{transform:scale(1.1)}}
/* classifica laterale */
.ss .strip{position:absolute;z-index:3;left:calc(2.6*var(--u));top:calc(26*var(--u));--h:calc(6.7*var(--k,1)*var(--u));width:calc(16*var(--u));height:calc(var(--n,8)*var(--h))}
.ss .row{position:absolute;left:0;top:0;height:var(--h);display:flex;align-items:center;transition:transform .5s cubic-bezier(.3,1.5,.5,1)}
.ss .row i{font-style:normal;font-size:calc(3*var(--u));width:calc(3.6*var(--u));text-align:center}
.ss .row.lon i{letter-spacing:-.06em}.ss .row.me.lon i{width:calc(4.9*var(--u))}
.ss .face{flex:none;width:calc(5.7*var(--u));height:calc(5.7*var(--u));border-radius:50%;overflow:hidden;border:calc(.36*var(--u)) solid #fff;outline:calc(.36*var(--u)) solid var(--ink);background:var(--c)}
.ss .strip .face{width:calc(5.7*var(--k,1)*var(--u));height:calc(5.7*var(--k,1)*var(--u))}
.ss .face canvas{display:block;width:100%;height:100%}
.ss .row.me{z-index:5}.ss .row.me i{color:var(--sun);font-size:calc(4*var(--u))}
.ss .row.me .face{width:calc(7*var(--u));height:calc(7*var(--u));border-color:var(--sun);border-width:calc(.6*var(--u))}
/* gettoni in basso */
.ss .chips{position:absolute;left:calc(3*var(--u));bottom:calc(3.4*var(--u));display:flex;align-items:stretch;gap:calc(1.4*var(--u))}
.ss .chip{display:flex;align-items:center;gap:.28em;height:calc(7.4*var(--u));padding:0 calc(2*var(--u));font-size:calc(4.6*var(--u));transform:skewX(-9deg);border-radius:calc(1.5*var(--u));background:linear-gradient(#17103fb0,#17103fd9);border:calc(.36*var(--u)) solid #fff;outline:calc(.36*var(--u)) solid var(--ink)}
.ss .chip>*{transform:skewX(9deg)}.ss .chip small{font-size:.5em;letter-spacing:.04em;color:#a9e2ff}.ss .chip canvas{display:block;width:calc(6.6*var(--u));height:calc(6.6*var(--u));margin-left:calc(-1.4*var(--u))}
.ss .chip s{text-decoration:none;font-size:.62em;opacity:.85;margin-left:-.2em}
.ss .chip.t{font-size:calc(2.9*var(--u));padding:0 calc(1.5*var(--u))}.ss .chip.t b{font-weight:400;display:inline-block;width:.64em;text-align:center}.ss .chip.t b.p{width:.3em}
.ss .chip.last{background:linear-gradient(#ff7a55,#e01f2d)}.ss .chip.last small{color:#fff2a8}
/* mappa */
.ss .map{position:absolute;right:calc(3*var(--u));bottom:calc(11.5*var(--u));width:calc(27*var(--u));height:calc(27*var(--u))}
.ss .kmh{position:absolute;right:calc(3*var(--u));bottom:calc(4*var(--u));font-size:calc(4.4*var(--u))}.ss .kmh small{font-size:.5em;margin-left:.2em}
.ss .kmh.t1{color:#5fd0ff}.ss .kmh.t2{color:#ffa62b}.ss .kmh.t3{color:#e58bff}.ss .kmh.b{color:var(--sun)}
/* centro */
.ss .mid{position:absolute;left:0;right:0;top:5%;height:34%;display:grid;place-items:center}
.ss .mid>*{grid-area:1/1}
.ss .count{font-size:calc(30*var(--u))}
.ss .ring{width:calc(30*var(--u));height:calc(30*var(--u));border-radius:50%;border:calc(3*var(--u)) solid #fff}
.ss .ban{position:relative;width:100%;height:calc(15*var(--u));display:grid;place-items:center}
.ss .ban:before{content:'';position:absolute;left:-10%;right:-10%;top:0;bottom:0;transform:skewY(-2.2deg);background:var(--b,linear-gradient(#ff6a3d,#e01226));border:solid var(--ink);border-width:calc(.6*var(--u)) 0;box-shadow:inset 0 calc(.9*var(--u)) 0 #fff,inset 0 calc(-.9*var(--u)) 0 #fff}
.ss .ban .big{font-size:calc(15*var(--u));transform:rotate(-2.2deg);white-space:nowrap}
.ss .ban.s .big{font-size:calc(8.5*var(--u))}.ss .ban.s{height:calc(11*var(--u))}.ss .ban.xs .big{font-size:calc(4.6*var(--u))}.ss .ban.xs{height:calc(8.5*var(--u))}
/* colpi */
.ss .toast{position:absolute;left:50%;top:calc(21*var(--u));display:flex;align-items:center;gap:calc(1.4*var(--u));width:max-content;max-width:94vw;padding:calc(1.1*var(--u)) calc(2.4*var(--u)) calc(1.1*var(--u)) calc(1.6*var(--u));border-radius:calc(2.2*var(--u));transform:translateX(-50%) skewX(-7deg);
 background:linear-gradient(100deg,var(--c1),var(--c2));border:calc(.5*var(--u)) solid #fff;outline:calc(.5*var(--u)) solid var(--ink);box-shadow:0 calc(1.3*var(--u)) 0 #17103f80}
.ss .toast>*{transform:skewX(7deg);flex:none}.ss .toast .face{width:calc(9.5*var(--u));height:calc(9.5*var(--u))}
.ss .toast .ic{width:calc(9.5*var(--u));height:calc(9.5*var(--u))}.ss .toast p{margin:0;flex:0 1 auto;font-size:calc(3.7*var(--u));line-height:1.1}
.ss .toast em{color:var(--sun);font-style:normal}.ss .toast q{display:block;quotes:none;margin-top:.35em;font:700 calc(2.6*var(--u))/1.15 'Avenir Next','Trebuchet MS',Arial,sans-serif;text-transform:none;letter-spacing:0;text-shadow:0 1px 2px #0008}
.ss .wrong{position:absolute;left:50%;top:23%;transform:translate(-50%,-50%);display:grid;justify-items:center;gap:calc(1.2*var(--u));animation:sswrong .55s infinite alternate cubic-bezier(.5,0,.5,1)}
.ss .wrong svg{width:calc(17*var(--u));display:block;filter:drop-shadow(0 calc(.9*var(--u)) 0 #17103faa)}.ss .wrong span{font-size:calc(7.5*var(--u))}
@keyframes sswrong{to{transform:translate(-50%,-50%) scale(1.09)}}
/* scherzi a schermo */
.ss .got{position:absolute;right:calc(3*var(--u));top:calc(40*var(--u));display:flex;align-items:center;gap:calc(1*var(--u));padding:calc(.8*var(--u)) calc(1.8*var(--u));border-radius:calc(2*var(--u));background:linear-gradient(#2fd27a,#0d8f4c);border:calc(.5*var(--u)) solid #1b1030;transform:skewX(-7deg);color:#fff;font-size:calc(3.4*var(--u));z-index:3}.ss .got p{margin:0}.ss .got em{font-style:normal;color:var(--sun)}.ss .got .ic,.ss .got .face{width:calc(7*var(--u));height:calc(7*var(--u))}
.ss .blind{overflow:hidden}.ss .blind>*{position:absolute}
.ss .wh{inset:0;background:radial-gradient(circle,#fff,#fffdf2 60%,#fff)}
.ss .pola{inset:calc(-1*var(--u));border:solid #fbf7ec;border-width:calc(4*var(--u)) calc(4*var(--u)) calc(15*var(--u));box-shadow:inset 0 0 0 calc(.35*var(--u)) #17103f55,inset 0 0 calc(26*var(--u)) calc(6*var(--u)) #ffedb8e0}
.ss .pola:before{content:'';position:absolute;inset:0;background:radial-gradient(circle,#fff0 28%,#ffefc5b0 82%)}
.ss .pola span{position:absolute;left:0;right:0;bottom:calc(-10.6*var(--u));text-align:center;font-size:calc(6*var(--u));color:#ff6a14}
.ss .cash{width:calc(48*var(--u));margin:calc(-11*var(--u)) 0 0 calc(-24*var(--u));filter:drop-shadow(0 calc(.8*var(--u)) calc(.5*var(--u)) #0007)}
.ss .fog{border-radius:50%;background:radial-gradient(closest-side,#eef2fff2,#d5dcf6c0 55%,#d5dcf600);width:70vmax;height:46vmax;margin:-23vmax 0 0 -35vmax}
/* tocco */
.ss .touch button,.ss .pad i{position:absolute;display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle at 50% 25%,#ffffff70,#17103f73 70%);border:calc(.6*var(--u)) solid #fffd;box-shadow:0 0 0 calc(.4*var(--u)) #17103f99;touch-action:none;font-size:calc(3.6*var(--u))}
.ss .touch button>*,.ss .pad>*{pointer-events:none}.ss .touch button svg,.ss .pad svg{width:52%}.ss .touch button:active,.ss .pad[data-to=l] i:first-child,.ss .pad[data-to=r] i:last-child{background:radial-gradient(circle at 50% 25%,#fff,#ffc400d0 70%)!important;transform:scale(.94)}
/* la zona dello sterzo e' piu' grande delle frecce: il pollice non deve mirare */
.ss .pad{position:absolute;left:0;bottom:0;width:calc(49*var(--u) + var(--sl));height:calc(34*var(--u) + var(--sb));pointer-events:auto;touch-action:none}
.ss .pad i{width:calc(19*var(--u));height:calc(19*var(--u));bottom:calc(4*var(--u) + var(--sb));left:calc(4*var(--u) + var(--sl))}.ss .pad i:last-child{left:calc(25.5*var(--u) + var(--sl))}
.ss .touch [data-k=Space]{width:calc(21*var(--u));height:calc(21*var(--u));right:calc(4*var(--u));bottom:calc(5*var(--u));background:radial-gradient(circle at 50% 25%,#9fdcffc0,#1c62f2a8 70%);font-size:calc(4.6*var(--u))}
.ss .touch [data-k=KeyE]{width:calc(16*var(--u));height:calc(16*var(--u));right:calc(5*var(--u));bottom:calc(29*var(--u));background:radial-gradient(circle at 50% 25%,#fff3a0d0,#ff9d00b0 70%)}
.ss.tc .sp{pointer-events:auto;touch-action:none;left:auto;top:auto;right:calc(24*var(--u));bottom:calc(26*var(--u));width:calc(15*var(--u));height:calc(15*var(--u))}.ss.tc .sp>*{pointer-events:none}.ss.tc .sp .key{display:none}
.ss .touch [data-k=ArrowDown]{width:calc(13*var(--u));height:calc(13*var(--u));right:calc(28*var(--u));bottom:calc(5*var(--u))}
.ss.tc .chips{left:calc(22.5*var(--u));bottom:auto;top:calc(11.6*var(--u))}.ss.tc .chip{height:calc(6.4*var(--u));font-size:calc(3.9*var(--u))}.ss.tc .chip canvas{width:calc(5.6*var(--u));height:calc(5.6*var(--u))}.ss.tc .chip.t{font-size:calc(2.8*var(--u))}

/* bordi dell'iPhone (tacca e barra in basso): tutto cio' che si legge o si tocca rientra, gli sfondi no */
.ss.tc :is(.slot,.info,.chips,.strip){translate:var(--sl) var(--st)}.ss.tc :is(.map,.pos,.tot,.got){translate:calc(-1*var(--sr)) var(--st)}.ss.tc :is(.touch>button,.sp){translate:calc(-1*var(--sr)) calc(-1*var(--sb))}.ss.tc .kmh{translate:0 calc(-1*var(--sb))}
.ss.tc .tool{position:relative}.ss.tc .tool:before{content:'';position:absolute;inset:calc(-1.4*var(--u)) calc(-.5*var(--u))}
.ss.tc .map{bottom:auto;top:calc(3*var(--u));right:calc(30*var(--u));width:calc(20*var(--u));height:calc(20*var(--u))}
.ss.tc .strip{--h:calc(4.7*var(--k,1)*var(--u));top:calc(22.4*var(--u))}.ss.tc .row i{font-size:calc(2.6*var(--u))}.ss.tc .strip .face{width:calc(4*var(--k,1)*var(--u));height:calc(4*var(--k,1)*var(--u))}.ss.tc .row.me .face{width:calc(5*var(--u));height:calc(5*var(--u));border-width:calc(.45*var(--u))}.ss.tc .row.me i{font-size:calc(3.2*var(--u))}
.ss.tc .kmh{right:auto;left:50%;transform:translateX(-50%);bottom:calc(3*var(--u))}
.ss.tc .slot .key{display:none}
.ss.tc .got{top:calc(24*var(--u));right:calc(24*var(--u))}
@media(orientation:portrait){
 .ss.tc .map{right:calc(4*var(--u));top:calc(26*var(--u))}.ss.tc .strip{--h:calc(5.6*var(--k,1)*var(--u));top:calc(26*var(--u))}
 .ss.tc .strip .face{width:calc(4.8*var(--k,1)*var(--u));height:calc(4.8*var(--k,1)*var(--u))}
 .ss.tc .info{top:calc(2.4*var(--u));display:grid;grid-template-columns:repeat(4,auto);justify-content:start}.ss.tc .street{grid-column:1/-1;justify-self:start;font-size:calc(1.9*var(--u))}.ss.tc .chips{top:calc(18*var(--u));gap:calc(1*var(--u))}
 .ss.tc .chip{height:calc(5.6*var(--u));font-size:calc(3.3*var(--u));padding:0 calc(1.3*var(--u))}.ss.tc .chip canvas{margin-left:calc(-1*var(--u))}.ss.tc .chip.t{font-size:calc(2.4*var(--u))}
 .ss .toast{top:calc(52*var(--u))}.ss .mid{top:19%;height:22%}
 .ss .ban .big{font-size:calc(10.4*var(--u))}.ss .ban{height:calc(12*var(--u))}.ss .ban.s .big{font-size:calc(7*var(--u))}.ss .ban.xs .big{font-size:calc(3.4*var(--u))}
 .ss.tc .kmh{left:calc(5*var(--u));transform:none;bottom:calc(26.5*var(--u))}.ss .rl{width:calc(78*var(--u))}.ss .wrong{top:27%}
}
.ss .hints{position:absolute;left:calc(57*var(--u));bottom:calc(3.8*var(--u));display:flex;gap:calc(1.25*var(--u));padding:calc(1.1*var(--u)) calc(1.5*var(--u));background:#17103fd9;border-radius:calc(1.6*var(--u));font-size:calc(1.68*var(--u));white-space:nowrap;transition:opacity .6s}
@media(max-aspect-ratio:7/4){.ss .hints{left:50%;transform:translateX(-50%);bottom:calc(14*var(--u))}}
.ss.pane{box-shadow:inset 0 0 0 2px var(--ink)}.ss.pane .toast{max-width:94%}.ss.pane .hints{left:58%;transform:translateX(-50%);bottom:calc(40*var(--u));width:max-content;max-width:76%;flex-wrap:wrap;justify-content:center;font-size:calc(2.5*var(--u))}
.ss .hints span{display:flex;align-items:center;gap:.4em}.ss .hints kbd{font:inherit;color:var(--ink);background:#fff;border-radius:.35em;padding:.3em .5em .22em;box-shadow:0 .2em 0 #9fb0d6}.ss .hints kbd svg{display:block;width:.9em;height:.9em}
/* arrivo */
.ss .res{position:absolute;inset:0;z-index:2;--u:min(1vh,1.16vw);pointer-events:auto;background:linear-gradient(115deg,#1c62f2f0 0 20%,#17103fd9 60%,#17103f99);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(1.8*var(--u))}
.ss .res:before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(115deg,#ffffff0f 0 calc(5*var(--u)),#0000 0 calc(10*var(--u)))}
.ss .res>*{position:relative}.ss .res h2{margin:0;font-size:calc(11.5*var(--u));font-weight:400}
.ss .rl{width:calc(82*var(--u));display:grid;gap:calc(1.1*var(--u))}
.ss .rr{display:grid;grid-template-columns:calc(8*var(--u)) calc(6.4*var(--u)) 1fr auto calc(13*var(--u));align-items:center;gap:calc(1.6*var(--u));height:calc(min(7.3,70/var(--n))*var(--u));padding-right:calc(2*var(--u));transform:skewX(-9deg);border-radius:calc(1.3*var(--u));
 background:linear-gradient(90deg,var(--c) 0 calc(17.6*var(--u)),#17103fe0 calc(17.7*var(--u)));border:calc(.36*var(--u)) solid #fff;outline:calc(.36*var(--u)) solid var(--ink);font-size:calc(3.9*var(--u))}
.ss .rr>*{transform:skewX(9deg)}.ss .rr .pl{font-size:calc(6*var(--u));justify-self:center}.ss .rr .face{width:calc(6*var(--u));height:calc(6*var(--u))}
.ss .rr time{font-size:.82em;color:#a9e2ff}.ss .rr .pt{text-align:right;color:var(--sun)}.ss .rr .pt small{font-size:.55em;color:#fff}
.ss .rr.me{background:linear-gradient(90deg,var(--c) 0 calc(17.6*var(--u)),#ffd60a calc(17.7*var(--u)),#ffa800);z-index:2}
.ss .rr.me .nm,.ss .rr.me time,.ss .rr.me .pt,.ss .rr.me .pt small{color:var(--ink);-webkit-text-stroke:0}
.ss .rb{display:flex;gap:calc(3*var(--u));margin-top:calc(1*var(--u))}.ss .rb .btn{font-size:calc(5*var(--u))}
.ss .res .sb{margin-top:calc(-.6*var(--u));font-size:calc(2.7*var(--u));padding:.5em .9em .4em;border-radius:.35em;background:var(--sun);color:var(--ink);border:.14em solid var(--ink);transform:skewX(-9deg)}.ss .res .sb span{display:block;transform:skewX(9deg)}
.ss .res:has(.sb){gap:calc(1.5*var(--u))}.ss .res:has(.sb) h2{font-size:calc(9*var(--u))}.ss .res:has(.sb) .rl{gap:calc(.95*var(--u))}.ss .res:has(.sb) .rr{height:calc(6.9*var(--u))}.ss .res:has(.sb) .rb{margin-top:calc(.8*var(--u))}.ss .res:has(.sb) .rb .btn{font-size:calc(4.2*var(--u))}
.ss .res.many{--u:min(.86vh,1.16vw)}
.ss .res.side{--u:min(1vh,.56vw);align-items:flex-start;padding-left:calc(6*var(--u));background:linear-gradient(100deg,#17103fd9 0 36%,#17103f00 56%)}.ss .res.side:before{display:none}.ss .res.side .rl{width:calc(66*var(--u))}
@media(orientation:portrait){.ss .res.side{--u:min(.62vh,1.16vw);align-items:center;justify-content:flex-end;padding:0 0 calc(6*var(--u));background:linear-gradient(#17103f00 30%,#17103fe0 48%)}.ss .res.side .rl{width:calc(80*var(--u))}}
@media(orientation:landscape){.ss .res.side.many{--u:min(.86vh,.56vw)}}@media(orientation:portrait){.ss .res.side.many{--u:min(.54vh,1.16vw)}}
@media(max-height:520px){.ss .res{gap:calc(1.2*var(--u))}.ss .res h2{font-size:calc(9*var(--u))}}
`
const SVG=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`
const ARROW=a=>`<svg viewBox="0 0 40 40" style="transform:rotate(${a}deg)"><path d="M8 20 29 6v28Z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"/></svg>`
export const KEY=a=>`<svg viewBox="0 0 10 10" style="transform:rotate(${a}deg)"><path d="M1 5 8 1v8Z" fill="currentColor"/></svg>` // frecce tastiera
const SPRING='cubic-bezier(.25,1.7,.45,1)'

export function createHUD(opts={}){
 baseCSS(CSS,'ss-hud-css')
 const {track,racers=[],icon,portrait,laps=3}=opts,touch=opts.mobile??isTouch(),byName=Object.fromEntries(racers.map(r=>[r.name,r])),faces={}
 const face=id=>faces[id]||portrait?.(id)||fallbackPortrait(racers.find(r=>r.id===id)||{name:String(id||'?').toUpperCase(),color:'#1c62f2'})
 const icons={},ico=k=>{if(!icons[k]){try{icons[k]=icon?.(k)}catch{}icons[k]||=drawIcon(k)}return icons[k]}
 const kinds=['bacala','boccia','rossa','spritz','piccione','campana','prosecco','pizza','tram']
 const root=el('section','ss'+(touch?' tc':''));root.id='ss-hud';root.hidden=true
 root.innerHTML=`<canvas class="fx"></canvas><div class="blind"></div>
 <div class="slot"><div class="in"><div class="reel" hidden></div><div class="hold"></div></div><b class="k o n" hidden></b><b class="k key" hidden>${opts.keys?.tag.use||'E'}</b></div>
 <div class="sp" data-k="KeyQ"><div class="rg"></div><div class="bd"></div><b class="k key" hidden>${opts.keys?.tag.sp||'Q'}</b></div>
 <div class="info"><div class="k street" hidden></div></div><div class="strip"></div>
 <div class="chips"><div class="chip k"><span class="ci"></span><span class="o coins">0</span></div><div class="chip k lapc"><small>GIRO</small><span class="o lap">1</span><s class="o laps">/${laps}</s></div><div class="chip k t"><span class="time"></span></div></div>
 <div class="pos k"><span class="big num" data-t="1">1</span><sup class="big" data-t="°">°</sup></div><div class="tot k o">/${racers.length||8}</div>
 <canvas class="map"></canvas><div class="kmh k o"><span>0</span><small>KM/H</small></div>
 <div class="mid"></div><div class="wrong" hidden><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="${INK}"/><circle cx="50" cy="50" r="44" fill="#fff"/><circle cx="50" cy="50" r="39" fill="#e01226"/><path d="M14 40a39 39 0 0 1 72 0Z" fill="#fff3"/><rect x="21" y="40" width="58" height="20" rx="4" fill="#fff"/></svg><span class="k o">CONTROMANO!</span></div>
 <div class="touch" id="touch"></div><div class="hints k" hidden></div>`
 document.body.append(root)
 root.style.setProperty('--n',racers.length||8);root.style.setProperty('--k',Math.min(1,8.4/(racers.length||8)))
  const q=s=>root.querySelector(s),$pos=q('.pos'),$num=q('.num'),$sup=q('.pos sup'),$slot=q('.slot'),$reel=q('.reel'),$hold=q('.hold'),$strip=q('.strip'),$mid=q('.mid'),$blind=q('.blind'),$hints=q('.hints'),$kmh=q('.kmh'),$time=q('.time')
 q('.ci').append(drawIcon('moneta',128));document.fonts?.load("40px 'SS80 Kart'").then(()=>q('.ci').replaceChildren(drawIcon('moneta',128))).catch(()=>{})
 for(let i=0;i<8;i++)$time.append(el('b'))
 const T=[...$time.children]
 if(touch){ // su telefono non c'e' tastiera: questi tasti mandano Esc, M e R alla regia
  const press=code=>{for(const t of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(t,{code,bubbles:true}))}
  const NOTE='<path d="M4 9v6h4l5 4V5L8 9Z" fill="currentColor"/>',ON=SVG(NOTE+'<path d="M17 8q3 4 0 8"/>'),OFF=SVG(NOTE+'<path d="M17 9l5 6M22 9l-5 6"/>');let muted=false
  for(const [label,svg,fn] of [['Esci',SVG('<path d="M5 5 19 19M19 5 5 19"/>'),()=>press('Escape')],['Audio',ON,b=>{press('KeyM');muted=!muted;b.innerHTML=muted?OFF:ON}],['Torna in pista',SVG('<path d="M19 12a7 7 0 1 1-2-5M18 2v5h-5"/>'),()=>press('KeyR')]]){const b=el('button','tool',svg);b.setAttribute('aria-label',label);b.onclick=()=>fn(b);q('.info').append(b)}
  q('.touch').innerHTML=`<div class="pad" role="group" aria-label="Sterzo"><i>${ARROW(0)}</i><i>${ARROW(180)}</i></div><button data-k="Space" aria-label="Derapata"><span class="o">DRIFT</span></button><button data-k="ArrowDown" aria-label="Freno">${ARROW(-90)}</button><button data-k="KeyE" aria-label="Oggetto"><span class="o">USA</span></button>`
 }else{q('.touch').hidden=true;$hints.innerHTML=(opts.keys?Object.entries({gas:'GUIDI',drift:'DRIFT',use:'OGGETTO',sp:'MOSSA',rec:'RECUPERO'}).map(([k,t])=>[opts.keys.tag[k],k==='gas'&&opts.keys.pad!=null?'GAS':t]):[[KEY(90),'GAS'],[KEY(0),''],[KEY(180),'STERZO'],['SPAZIO','DRIFT'],['E','OGGETTO'],['Q','MOSSA'],['C','DIETRO'],['R','RECUPERO'],['ESC','MENU']]).map(([k,t])=>`<span><kbd>${k}</kbd>${t}</span>`).join('')}

 const last={};const ch=(k,v)=>last[k]!==v&&((last[k]=v),true)
 const pop=(e,up)=>e.animate(up?[{transform:'scale(1.6) rotate(-14deg)'},{transform:'scale(.86) rotate(6deg)',offset:.4},{transform:'scale(1.08) rotate(-3deg)',offset:.68},{transform:'none'}]
  :[{transform:'translateY(-12%) scale(.55) rotate(16deg)'},{transform:'translateY(5%) scale(1.14) rotate(-7deg)',offset:.45},{transform:'scale(.95) rotate(3deg)',offset:.72},{transform:'none'}],{duration:520,easing:'ease-out'})

 // ----- mappa -----
 const map=q('.map'),mc=map.getContext('2d');let base=null,fit=null,mapPx=0,frame=0
 const pts=(()=>{if(!track)return null;if(track.pose){const L=track.L,n=220;return Array.from({length:n},(_,i)=>{const p=track.pose(i/n*L,0);return [p.x,p.z]})}
  const a=track.points||track;return Array.isArray(a)?a.map(p=>Array.isArray(p)?p:[p.x,p.z]):null})()
 function layoutMap(){
  if(mapPx||!pts)return;const w=map.clientWidth;if(!w)return;const px=mapPx=Math.round(w*Math.min(2,devicePixelRatio||1));map.width=map.height=px
  let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const [x,z] of pts){a=Math.min(a,x);c=Math.max(c,x);b=Math.min(b,z);d=Math.max(d,z)}
  const s=px*.82/Math.max(c-a,d-b),right=touch?.5:.91-(c-a)*s/px/2,low=touch?.5:.91-(d-b)*s/px/2;fit=(x,z)=>[(x-(a+c)/2)*s+px*right,(z-(b+d)/2)*s+px*low]
  base=document.createElement('canvas');base.width=base.height=px;const g=base.getContext('2d');g.lineJoin=g.lineCap='round'
  const p=new Path2D();pts.forEach(([x,z],i)=>p[i?'lineTo':'moveTo'](...fit(x,z)));p.closePath()
  g.strokeStyle=INK;g.lineWidth=px*.072;g.stroke(p);g.strokeStyle='#fff';g.lineWidth=px*.038;g.stroke(p)
  const [x0,y0]=fit(...pts[0]),[x1,y1]=fit(...pts[2]);g.save();g.translate(x0,y0);g.rotate(Math.atan2(y1-y0,x1-x0));const h=px*.022
  g.fillStyle='#fff';g.fillRect(-h,-h*2.4,h*2,h*4.8);g.fillStyle=INK;for(let i=0;i<4;i++)g.fillRect(i%2?0:-h,-h*2.4+i*h*1.2,h,h*1.2);g.restore()
 }
 function drawMap(ks){
  if(!base||!ks)return;const px=mapPx;mc.clearRect(0,0,px,px);mc.drawImage(base,0,0)
  for(const me of [false,true])for(const k of ks)if(!!k.me===me){const [x,y]=fit(k.x,k.z),r=px*(me?.048:.03)
   for(const [m,f] of [[.024,INK],[.014,me?'#ffd60a':'#fff'],[0,k.color]]){mc.beginPath();mc.arc(x,y,r+px*m,0,7);mc.fillStyle=f;mc.fill()}}
 }
 addEventListener('resize',()=>{mapPx=0})

 // ----- righe di velocita' e coriandoli: un solo canvas, ciclo acceso solo quando serve -----
 const fx=q('.fx'),fc=fx.getContext('2d');let want=0,amt=0,conf=[],raf=0,prev=0
 function tick(t){
  const dt=clamp((t-prev)/1000,0,.05);prev=t;amt+=(want-amt)*Math.min(1,dt*(want?9:5))
  const W=root.clientWidth,H=root.clientHeight;if(fx.width!==W||fx.height!==H){fx.width=W;fx.height=H}else fc.clearRect(0,0,W,H)
  if(amt>.02){const R=Math.hypot(W,H)/2;fc.save();fc.translate(W/2,H*.44)
   for(let i=0;i<44;i++){const a=Math.random()*6.283,w=.003+Math.random()*.009,r0=R*(.62+Math.random()*.3),l=R*1.15;fc.globalAlpha=amt*(.14+Math.random()*.36);fc.fillStyle=i%6?'#fff':'#fff3a0'
    fc.beginPath();fc.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);fc.lineTo(Math.cos(a-w)*l,Math.sin(a-w)*l);fc.lineTo(Math.cos(a+w)*l,Math.sin(a+w)*l);fc.fill()}fc.restore()}
  if(conf.length){for(const p of conf){p.vy+=dt*H*.35;p.x+=p.vx*dt+Math.sin(t/300+p.a)*.6;p.y+=Math.min(p.vy,H*.32)*dt;p.a+=p.w*dt;fc.save();fc.translate(p.x,p.y);fc.rotate(p.a);fc.scale(1,Math.cos(p.a*2.3));fc.fillStyle=p.c;fc.fillRect(-p.s,-p.s*.55,p.s*2,p.s*1.1);fc.restore()}conf=conf.filter(p=>p.y<H+30)}
  if(want||amt>.02||conf.length)raf=requestAnimationFrame(tick);else{raf=0;amt=0;fc.clearRect(0,0,W,H)}
 }
 const run=()=>{if(!raf){prev=performance.now();raf=requestAnimationFrame(tick)}}
 function confetti(n=140){const W=root.clientWidth,H=root.clientHeight;for(let i=0;i<n;i++)conf.push({x:Math.random()*W,y:-Math.random()*H*.9,vx:(Math.random()-.5)*60,vy:0,a:Math.random()*6,w:(Math.random()-.5)*7,s:Math.max(4,H*.008)*(1+Math.random()*.6),c:['#ffd60a','#f0282d','#1c62f2','#1fc46b','#fff','#ff7ad1'][i%6]});run()}

 // ----- classifica laterale -----
 const rows={}
 function standings(list){
  let key='';for(const s of list)key+=(s.id||s.name)+(s.me?'*':'|');if(!ch('st',key))return
  const seen=new Set()
  list.forEach((s,i)=>{const id=s.id||byName[s.name]?.id||s.name;seen.add(id);let r=rows[id]
   if(!r){r=rows[id]=el('div','row');r.append(el('i','k o'),el('div','face'));r.lastChild.append(canvasOf(face(id)));r.style.setProperty('--c',s.color||byName[s.name]?.color||'#1c62f2');$strip.append(r)}
   const p=s.place||i+1;if(r.p!==p){r.firstChild.textContent=p;r.style.transform=`translateY(calc(${p-1}*var(--h)))`;r.p=p}r.classList.toggle('me',!!s.me);r.classList.toggle('lon',p>9)})
  for(const id in rows)if(!seen.has(id)){rows[id].remove();delete rows[id]}
 }

 // ----- oggetto -----
 let rolling=false
 function setItem(it){
  const kind=it?.kind,roll=it?.rolling>0
  if(roll&&!rolling){rolling=true;if(!$reel.firstChild)for(let k=0;k<2;k++)for(const i of kinds)$reel.append(canvasOf(ico(i),160));$reel.hidden=false;$hold.replaceChildren();$slot.classList.remove('full');$slot.classList.add('roll');q('.slot .key').hidden=true}
  if(!roll&&rolling){rolling=false;$reel.hidden=true;$slot.classList.remove('roll');last.ik=null}
  if(!roll&&ch('ik',kind||'')){$hold.replaceChildren(...(kind?[canvasOf(ico(kind),224)]:[]));$slot.classList.toggle('full',!!kind);q('.slot .key').hidden=!kind
   if(kind){$hold.animate([{transform:'scale(.2) rotate(-40deg)'},{transform:'scale(1.25) rotate(8deg)',offset:.5},{transform:'none'}],{duration:420,easing:'ease-out'});$slot.animate([{transform:'scale(1.18)'},{transform:'none'}],{duration:380,easing:SPRING})}}
  const n=!roll&&it?.count>1?it.count:0;if(ch('ic',n)){const e=q('.slot .n');e.hidden=!n;e.textContent='×'+n}
 }

 // ----- mossa speciale -----
 function setSpecial(sp){
  const e=q('.sp');if(!sp){e.hidden=true;return}
  if(ch('spi',sp.kind)){e.hidden=false;q('.sp .bd').replaceChildren(canvasOf(ico(sp.kind),160));e.style.setProperty('--sc',sp.color||'#ffd60a')}
  if(ch('spk',Math.floor((sp.k||0)*100)))e.style.setProperty('--k',sp.k||0)
  if(ch('spr',sp.k>=1)){e.classList.toggle('rdy',sp.k>=1);q('.sp .key').hidden=!(sp.k>=1);if(sp.k>=1)q('.sp .bd').animate([{transform:'scale(1.7) rotate(-20deg)'},{transform:'none'}],{duration:420,easing:SPRING})}
 }

 // ----- messaggi: lap, final, boost, bad, info, finish -----
 const G={final:'linear-gradient(#ff6a3d,#e01226)',lap:'linear-gradient(#39a5ff,#134bd0)',boost:'linear-gradient(#ffb52e,#ff5a1e)',bad:'linear-gradient(#5b6480,#2b2f45)',finish:'conic-gradient(#17103f 25%,#fff 0 50%,#17103f 0 75%,#fff 0) 0 0/calc(6*var(--u)) calc(6*var(--u))',info:'linear-gradient(#2a1d72,#17103f)'}
 const HOLD={finish:2600,final:1900,info:2400,lap:1100,boost:1000,bad:1200};let lastMsg='',lastAt=-1e9
 function message(text,kind='info'){
  const now=performance.now();if(text===lastMsg&&now-lastAt<2000)return;lastMsg=text;lastAt=now
  if(!text)return $mid.replaceChildren()
  if(/ULTIMO GIRO/i.test(text))kind='final'
  const b=el('div','ban'+(kind==='info'?' xs':kind==='final'||kind==='finish'?'':' s')),t=el('span','big k'+(kind==='final'||kind==='finish'||kind==='boost'?' g1':''));t.textContent=t.dataset.t=text;b.append(t);b.style.setProperty('--b',G[kind]||G.info)
  if(kind==='bad'||kind==='info')t.style.setProperty('--g','linear-gradient(#fff,#fff)')
  $mid.replaceChildren(b)
  // testo lungo: si stringe da solo
  const w=t.offsetWidth,max=root.clientWidth*.93;if(w>max)t.style.fontSize=parseFloat(getComputedStyle(t).fontSize)*max/w+'px'
  b.animate([{clipPath:'inset(-50% 100% -50% 0)'},{clipPath:'inset(-50% 0 -50% 0)'}],{duration:230,easing:'cubic-bezier(.2,.8,.3,1)'})
  t.animate([{transform:'translateX(60vw) rotate(-2.2deg) skewX(-30deg)'},{transform:'translateX(-4vw) rotate(-2.2deg) skewX(12deg)',offset:.55},{transform:'translateX(1vw) rotate(-2.2deg) skewX(-4deg)',offset:.8},{transform:'rotate(-2.2deg)'}],{duration:520,easing:'ease-out',fill:'backwards',delay:90})
  if(kind==='final')t.animate([{filter:'none'},{filter:'brightness(1.6)'},{filter:'none'}],{duration:260,iterations:5,delay:500})
  const out=b.animate([{clipPath:'inset(-50% 0 -50% 0)'},{clipPath:'inset(-50% 0 -50% 100%)'}],{duration:240,delay:HOLD[kind]||1500,easing:'ease-in',fill:'forwards'});out.onfinish=()=>b.remove()
 }
 const CG={3:'#ffd9d0 16%,#ff6a55 42%,#f0282d 56%,#b40a24 84%',2:'#fff0d0 16%,#ffbb45 42%,#ff8a00 56%,#e05a00 84%',1:'#fffde0 16%,#ffe531 42%,#ffc800 56%,#ff9a00 84%',0:'#f0ffd0 16%,#8dff4a 42%,#22d44a 56%,#0a9c3f 84%'}
 function countdown(n){
  root.hidden=false // chi salta l'intro con Spazio non passa da show(true)
  const go=!(n>0),t=el('span','count big k'),r=el('div','ring');t.textContent=t.dataset.t=go?'VIA!':n;t.style.setProperty('--g',`linear-gradient(${CG[go?0:Math.min(3,n)]})`)
  $mid.replaceChildren(r,t)
  r.animate([{transform:'scale(.3)',opacity:.95},{transform:'scale(2.3)',opacity:0}],{duration:620,easing:'cubic-bezier(.1,.7,.3,1)',fill:'forwards'})
  const a=t.animate(go?[{transform:'scale(.2) rotate(-10deg)'},{transform:'scale(1.22) rotate(3deg)',offset:.2},{transform:'scale(1) rotate(-3deg)',offset:.36},{transform:'scale(1.03) rotate(-3deg)',offset:.78,opacity:1},{transform:'scale(2.1) rotate(-3deg)',opacity:0}]
   :[{transform:'scale(2.4) rotate(12deg)',opacity:0},{transform:'scale(.88) rotate(-4deg)',opacity:1,offset:.2},{transform:'scale(1.06)',offset:.34},{transform:'none',offset:.45},{transform:'none',opacity:1,offset:.8},{transform:'scale(.6)',opacity:0}],{duration:go?1050:960,easing:'ease-out',fill:'forwards'})
  a.onfinish=()=>{t.remove();r.remove()}
 }
 let toast=null
 function hit(kind,by){
  const m=ITEM[kind]||{by:'ti ha centrato!',joke:'Capita.',c:['#ff8a55','#e01226']},r=byName[by]||racers.find(r=>r.id===by),self=r&&r.name===last.meName
  toast?.remove();const b=toast=el('div','toast k');b.style.setProperty('--c1',m.c[1]);b.style.setProperty('--c2',INK)
  const f=el('div','face');f.style.setProperty('--c',r?.color||'#fff');f.append(canvasOf(r?face(r.id):drawIcon('?')))
  const i=canvasOf(ico(kind),160);i.className='ic'
  b.append(f,el('p','',`<span class="o">${self?'<em>TI SEI</em> colpito da solo!':`<em>${esc(r?.name||by||'QUALCUNO')}</em> ${m.by}`}</span><q>${esc(self?'Complimenti.':m.joke)}</q>`),i);root.append(b)
  const X='translateX(-50%) skewX(-7deg)'
  b.animate([{transform:X+' translateY(-160%) rotate(-7deg) scale(.7)',opacity:0},{transform:X+' translateY(12%) rotate(2deg) scale(1.06)',opacity:1,offset:.5},{transform:X+' translateY(-3%) rotate(-1deg)',offset:.75},{transform:X}],{duration:460,easing:'ease-out'})
  i.animate([{transform:'skewX(7deg) scale(1)'},{transform:'skewX(7deg) scale(1.25) rotate(12deg)'},{transform:'skewX(7deg)'}],{duration:480,delay:380,iterations:2})
  const o=b.animate([{transform:X,opacity:1},{transform:X+' translateX(60vw)',opacity:0}],{duration:280,delay:2700,easing:'ease-in',fill:'forwards'});o.onfinish=()=>{b.remove();if(toast===b)toast=null}
 }

 // hai colpito qualcuno: cartellino a destra, sotto la posizione
 let got=null
 function gotcha(kind,racer){
  got?.remove();const b=got=el('div','got k'),i=canvasOf(ico(kind),120),f=el('div','face');i.className='ic';f.style.setProperty('--c',racer.color);f.append(canvasOf(face(racer.id)))
  b.append(i,el('p','',`<em>PRESO!</em> ${esc(racer.name)}`),f);root.append(b)
  b.animate([{transform:'translateX(130%) skewX(-7deg)'},{transform:'translateX(-6%) skewX(-7deg)',offset:.6},{transform:'skewX(-7deg)'}],{duration:380,easing:'ease-out'})
  const o=b.animate([{opacity:1},{opacity:0,transform:'translateX(130%) skewX(-7deg)'}],{duration:260,delay:1900,easing:'ease-in',fill:'forwards'});o.onfinish=()=>{b.remove();if(got===b)got=null}
 }

 // ----- scherzi a schermo -----
 let notes=null,bt=0
 const mkNotes=()=>notes||=[note('80','#8ff0b0','#3fc77a','#0a5a35'),note('8','#ffb9a8','#ff7f6b','#8a1626'),note('800','#a9d2ff','#7f8dff','#1b2a86')].map(c=>{const i=new Image();i.src=c.toDataURL();return i})
 document.fonts?.load("40px 'SS80 Kart'").then(()=>setTimeout(mkNotes,300)).catch(()=>{})
 function blind(kind,seconds=2.5){
  clearTimeout(bt);$blind.replaceChildren();if(!(seconds>0))return;const ms=Math.max(.4,seconds)*1000
  if(kind==='flash'){
   const p=el('div','pola','<span class="k">SORRIDI!</span>'),w=el('div','wh');$blind.append(p,w)
   w.animate([{opacity:1},{opacity:1,offset:.22},{opacity:.5,offset:.5},{opacity:0}],{duration:ms*.72,easing:'ease-out',fill:'forwards'})
   p.animate([{transform:'none'},{transform:'none',offset:.84},{transform:'translateY(118%) rotate(7deg)'}],{duration:ms,easing:'ease-in',fill:'forwards'})
  }else if(kind==='soldi'){
   const N=mkNotes(),port=innerHeight>innerWidth,spots=port?[[28,30],[74,38],[44,50],[80,62],[22,66],[56,76],[60,20],[34,86]]:[[34,34],[66,30],[50,54],[22,62],[78,60],[42,80],[64,82],[16,24],[86,20]]
   spots.forEach(([x,y],i)=>{const n=N[i%3].cloneNode();n.className='cash';n.style.left=x+'%';n.style.top=y+'%';$blind.append(n);const a=(i*47%50)-25,d=i*55,t=Math.max(500,ms-d)
    n.animate([{transform:`translate(${x<50?-40:40}vw,-50vh) rotate(${a-120}deg) scale(2.2)`,opacity:0,easing:'cubic-bezier(.3,0,.8,.6)'},{transform:`rotate(${a}deg) scale(.92)`,opacity:1,offset:Math.min(.3,170/t),easing:'ease-out'},{transform:`rotate(${a}deg) scale(1)`,offset:Math.min(.4,270/t),easing:'linear'},{transform:`translateY(5vh) rotate(${a+2}deg)`,offset:.6,easing:'cubic-bezier(.6,0,.9,.6)'},{transform:`translateY(125vh) rotate(${a+(i%2?28:-28)}deg)`,opacity:1}],{duration:t,delay:d,fill:'both'})})
  }else{ // nebbia: a banchi, il centro resta appena leggibile
   for(let i=0;i<9;i++){const f=el('div','fog');f.style.left=(i*37%100)+'%';f.style.top=(6+i*29%74)+'%';$blind.append(f)
    f.animate([{opacity:0,transform:`translateX(${i%2?-20:20}vw) scale(.6)`},{opacity:.62,transform:'none',offset:.2},{opacity:.62,transform:`translateX(${i%2?6:-6}vw)`,offset:.7},{opacity:0,transform:`translateX(${i%2?16:-16}vw) scale(1.3)`}],{duration:ms,fill:'both',easing:'ease-in-out'})}
  }
  bt=setTimeout(()=>$blind.replaceChildren(),ms+80)
 }

 // ----- arrivo -----
 let res=null,resKey=null
 function endResults(){if(!res)return;removeEventListener('keydown',resKey);res.remove();res=null;conf=[];root.classList.remove('done')}
 // coppa: sub = riga sotto il titolo, go/menu = scritte dei tasti, side = tabella a lato (podio dietro). Righe con total: classifica generale, was = posto di prima
 function results(list,{onRetry,onMenu,title:say,sub,go:goText='RIGIOCA',menu:menuText='MENU',side}={}){
  endResults();$mid.replaceChildren();toast?.remove();$blind.replaceChildren();want=0;root.hidden=false;root.classList.add('done')
  const L=[...list].sort((a,b)=>a.place-b.place),me=L.find(r=>r.me);res=el('div','res'+(side?' side':'')+(L.length>8?' many':''))
  const title=say||(!me?'CLASSIFICA':me.place===1?'VITTORIA!':me.place<=3?'SUL PODIO!':me.place===L.length?'ULTIMO, CON STILE':'CLASSIFICA')
  const h=el('h2','big k'+(me&&me.place<4?' g'+me.place:''));h.textContent=h.dataset.t=title
  const rl=el('div','rl');res.append(h);if(sub)res.append(el('span','sb k',`<span>${esc(sub)}</span>`));res.append(rl);const slide=[]
  L.forEach((r,i)=>{const d=byName[r.name]||racers.find(x=>x.id===r.id)||{},row=el('div','rr k'+(r.me?' me':''));row.style.setProperty('--c',r.color||d.color||'#1c62f2')
   const f=el('div','face');f.style.setProperty('--c',r.color||d.color);f.append(canvasOf(face(r.id||d.id||r.name)))
   const pl=el('span','pl big g'+r.place);pl.textContent=pl.dataset.t=r.place
   const pt=el('span','pt','<span>0</span> <small>PT</small>');row.append(pl,f,el('span','nm o',esc(r.name)),el('time','',r.total!=null?(r.total>r.from?'+'+(r.total-r.from):''):r.time==null||!isFinite(r.time)?'--':fmt(r.time)),pt);rl.append(row)
   if(r.total!=null&&!side){slide.push([row,r,i]);pt.firstChild.textContent=r.from}
   const delay=350+(L.length-1-i)*110;row.animate([{transform:'translateX(110vw) skewX(-30deg)'},{transform:'translateX(-2.5vw) skewX(6deg)',offset:.65},{transform:'skewX(-9deg)'}],{duration:460,delay,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'})
   if(r.me)row.animate([{transform:'skewX(-9deg) scale(1)'},{transform:'skewX(-9deg) scale(1.035)'}],{duration:480,delay:delay+500,iterations:Infinity,direction:'alternate',easing:'ease-in-out'})
   const P=+r.points||0,n=pt.firstChild,t0=performance.now()+delay+420,step=()=>{const k=clamp((performance.now()-t0)/500,0,1);n.textContent=r.total!=null?Math.round(r.from+(r.total-r.from)*k):'+'+Math.round(P*k);if(k<1&&row.isConnected)requestAnimationFrame(step)};requestAnimationFrame(step)})
  const rb=el('div','rb'),go=el('button','btn go',`<span>${goText}</span>`),mn=el('button','btn',`<span>${menuText}</span>`);if(onMenu)rb.append(mn);rb.append(go);res.append(rb)
  let sel=1;const mark=()=>{mn.classList.toggle('on',!sel);go.classList.toggle('on',!!sel)};mark()
  go.onclick=()=>{endResults();onRetry?.()};mn.onclick=()=>{endResults();onMenu?.()}
  resKey=e=>{if(e.code==='ArrowLeft'||e.code==='ArrowRight'){if(onMenu)sel=1-sel;mark()}else if(e.code==='Enter'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();(sel?go:mn).click()}}
  addEventListener('keydown',resKey)
  h.animate([{transform:'scale(3) rotate(-9deg)',opacity:0},{transform:'scale(.9)',opacity:1,offset:.5},{transform:'scale(1.05)',offset:.75},{transform:'none'}],{duration:520})
  rb.animate([{transform:'translateY(40vh)'},{transform:'none'}],{duration:420,delay:1300,easing:SPRING,fill:'backwards'})
  root.append(res)
  // le righe partono dal posto che avevano e scivolano in quello nuovo quando i punti sono contati
  const step=rl.children[1]?rl.children[1].offsetTop-rl.children[0].offsetTop:0
  for(const [row,r,i] of slide)if(r.was!=null&&r.was!==i)row.animate([{translate:`0 ${(r.was-i)*step}px`},{translate:'0 0'}],{duration:620,delay:2050,easing:'cubic-bezier(.5,0,.2,1)',fill:'backwards'})
  if(me&&me.place<4)confetti()
 }

 let hintT=0
 function update(s){
  if(res)return
  if(s.place&&ch('place',s.place)){const old=last.shown;last.shown=s.place;$num.textContent=$num.dataset.t=s.place;for(const e of [$num,$sup]){e.classList.remove('g1','g2','g3');if(s.place<4)e.classList.add('g'+s.place)}if(old)pop($pos,s.place<old)}
  if(ch('total',s.total))q('.tot').textContent='/'+(s.total||racers.length||8)
  const n=s.laps||laps,lap=clamp(s.lap||1,1,n)
  if(ch('lap',lap)){q('.lap').textContent=lap;q('.laps').textContent='/'+n;q('.lapc').classList.toggle('last',lap===n&&n>1);if(lap>1)q('.lapc').animate([{scale:1.4},{scale:1}],{duration:420,easing:SPRING})}
  if(ch('time',Math.floor((s.time||0)*20))){const f=fmt(s.time);for(let i=0;i<8;i++){const c=f[i]||'';if(T[i].textContent!==c){T[i].textContent=c;T[i].className=c===':'||c==='.'?'p':''}}}
  if(ch('coins',s.coins|0)){q('.coins').textContent=s.coins|0;if(s.coins)q('.ci').animate([{scale:1.5,rotate:'-20deg'},{scale:1,rotate:'0deg'}],{duration:360,easing:SPRING})}
  if(ch('kmh',Math.round(s.kmh||0)))$kmh.firstChild.textContent=last.kmh
  if(ch('kc',s.boosting?'b':s.tier?'t'+s.tier:''))$kmh.className='kmh k o '+last.kc
  if(ch('street',s.street||'')){const e=q('.street');e.hidden=!s.street;e.textContent=s.street||'';e.animate([{transform:'translateY(-80%)',opacity:0},{transform:'none',opacity:1}],{duration:300,easing:SPRING})}
  if(ch('wrong',!!s.wrong))q('.wrong').hidden=!s.wrong
  if(ch('boost',!!s.boosting)){want=s.boosting?1:0;if(want)run()}
  setItem(s.item);setSpecial(s.special)
  if(s.standings){if(!last.meName)last.meName=s.standings.find(x=>x.me)?.name;standings(s.standings)}
  if(!touch&&!hintT){hintT=1;$hints.hidden=false;$hints.style.opacity=1}
  if(hintT===1&&s.time>4){hintT=2;$hints.style.opacity=0;setTimeout(()=>{if(hintT===2)$hints.hidden=true},700)}
  layoutMap();if(frame++%2===0)drawMap(s.karts)
 }
 function reset(){endResults();$mid.replaceChildren();toast?.remove();toast=null;$blind.replaceChildren();clearTimeout(bt);want=0;conf=[];rolling=false;$reel.hidden=true;$slot.classList.remove('roll');hintT=0;$hints.hidden=true;lastMsg='';for(const k in last)delete last[k]}
 // schermo diviso: l'HUD sta in un riquadro e si misura su quello
 const pane=({x,y,w,h})=>{root.classList.add('pane');Object.assign(root.style,{inset:'auto',left:x+'px',top:y+'px',width:w+'px',height:h+'px'});root.style.setProperty('--u',Math.min(w,h)/100+'px');mapPx=0}
 return {root,pane,update,message,countdown,blind,hit,gotcha,results,reset,confetti,
  setPortrait(id,c){faces[id]=c;rows[id]?.querySelector('canvas').replaceWith(canvasOf(c))},
  show(b){if(b){endResults();root.hidden=false}else if(!root.hidden){reset();root.hidden=true}}}
}
