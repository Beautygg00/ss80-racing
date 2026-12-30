// KART DI GABRI, "The Trading Schizo" (scheda 6.3): monoposto-toro da Wall Street. Muso di toro arrabbiato con corna d'oro che sbuffa,
// candele di borsa che salgono e scendono ai lati, mazzette nelle fiancate, dietro il portatile aperto col grafico. Fronte +Z.
import {S,T,Z,rb,pipe,turn,cyl,ball,ring,plate,rrect,circle,bolt,loft,sculpt,unwrap,once,clamp,well,Q0} from './kart-kit.js'
import {CREAM,INK,STEEL,GUN,column,seat,rearPlate,axle,shock,exhaust,FONT} from './kart-chassis.js'
const {min,max,abs,sin,cos,PI}=Math
const GOLD='#ffc832',UP='#23e07a',DOWN='#ff3b46',NOTE='#7fdc9a',BLACK='#17171f'
const SCREEN=[1024,552,508,330],KEYS=[1024,884,508,140],BAND=[1540,392,250,110],PURE=[1540,506,508,110]

// ruota: moneta d'oro con taglio verde
function coinRim(r,w,_,k){const R=r*.56,h=w/2,ax=[0,0,-PI/2]
 k.add('gold',turn([[R*1.03,-h+.03],[R*.82,-h+.08,.02],[0,-h+.13]],16),'#2b2b35',{r:ax})
 k.add('plastic',turn([[R*1.05,h-.055],[R*1.05,h-.012,.012],[R*.93,h-.010,.012],[R*.90,h-.09]],28),UP,{r:ax})
 k.add('gold',turn([[R*.91,h-.10],[R*.88,h-.045,.014],[R*.74,h-.040,.012],[R*.70,h-.075,.01],[0,h-.070]],28),GOLD,{r:ax})
 for(let i=0;i<8;i++){const a=i*PI/4;k.add('gold',ball(R*.055,6),'#fff0b0',{p:[h-.040,cos(a)*R*.81,sin(a)*R*.81]})}
 k.add('gold',plate(rrect(R*.13,R*.95,R*.06),.05,.012),'#fff0b0',{p:[h-.05,0,0],r:[0,PI/2,0]})          // simbolo del dollaro
 k.add('gold',pipe([[0,R*.26,-R*.26],[0,R*.36,0],[0,R*.24,R*.25],[0,0,0],[0,-R*.24,-R*.25],[0,-R*.36,0],[0,-R*.26,R*.26]].map(([x,y,z])=>[h-.030,y,z]),R*.060,{n:18,rad:6}),'#fff0b0')
}
// mazzetta con fascetta
function wad(k,x,y,z,ry=0,rx=0,far=false){const q=k.sub(x,y,z,rx,ry,0);q.add('plastic',rb(.30,.085,.155,.012,1),NOTE,{far});for(const j of [-.022,0,.022])q.add('plastic',rb(.304,.005,.159,.002,1),'#3f9e62',{p:[0,j,0],far:false});q.add('plastic',rb(.085,.092,.162,.010,1),'#fff',{zone:BAND,far:false})}

export function toro(k,c,{mover}){
 const G=c.C
 // --- scafo: monoposto col muso di toro ------------------------------------------------------------
 const st=[[1.58,.20,.47,.17,.16],[1.42,.31,.51,.25,.21],[1.05,.42,.55,.33,.26],[.42,.50,.56,.37,.27],[-.3,.555,.56,.37,.27],[-.95,.47,.57,.36,.27],[-1.35,.40,.56,.28,.23],[-1.62,.34,.55,.20,.18]]
 const f0=loft(st,2.5,{end:.13}),W=well(-.17,.43,.60,.50),un=once('unToro',()=>unwrap(f0,-1.64,1.62,{U:1.2,inside:W})),f=S.cut(f0,W,.03)
 k.add('paint',sculpt('scafoT',()=>({f,box:[-.62,.18,-1.70,.62,1.0,1.68],h:.047,uv:un.uv})),'#fff')
 k.add('plastic',rb(.78,.06,1.08,.028),INK,{p:[0,.52,-.17]})
 // musone, narici, anello, occhi rossi, sopracciglia
 k.add('leather',sculpt('musoT',()=>({f:S.smooth(.08,S.ellipsoid(0,.45,1.60,.25,.165,.17),S.ellipsoid(.13,.49,1.68,.105,.095,.095),S.ellipsoid(-.13,.49,1.68,.105,.095,.095)),box:[-.32,.24,1.36,.32,.66,1.84],h:.030})),'#e7b98f')
 k.pair('plastic',ball(1,12),'#3a1420',{p:[.125,.510,1.768],s:[.052,.040,.026],far:true})
 k.add('gold',ring(.088,.020,24,8),GOLD,{p:[0,.375,1.765],r:[.25,0,0],far:true})
 k.add('plastic',pipe([[-.17,.375,1.705],[-.06,.345,1.755],[.06,.345,1.755],[.17,.375,1.705]],.013,{n:8,rad:6}),'#5a1f2a')
 k.pair('eye',ball(1,16),'#fff',{p:[.185,.735,1.335],s:[.098,.092,.070],r:[-.35,.28,0],far:true})
 k.pair('glow',ball(1,12),'#ff2a22',{p:[.180,.742,1.390],s:[.046,.050,.030],far:true,pulse:(t,s)=>.7});k.pair('eye',ball(1,8),'#150409',{p:[.178,.745,1.414],s:[.018,.026,.012]})
 k.pair('plastic',pipe([[.045,.785,1.425],[.17,.850,1.395],[.300,.905,1.300]],t=>.040-.012*t,{n:8,rad:8}),BLACK,{far:true})
 // corna d'oro e orecchie
 k.pair('plastic',turn([[0,-.06],[.095,-.06,.03],[.095,.05,.03],[0,.07]],16),BLACK,{p:[.33,.83,1.10],r:[0,0,-1.0],far:true})
 k.pair('gold',pipe([[.33,.84,1.10],[.50,.90,1.12],[.63,1.02,1.20],[.645,1.20,1.30]],t=>.086*(1-t)**.75+.010,{n:16,rad:12}),GOLD,{far:true})
 k.pair('leather',ball(1,12),c.D,{p:[.43,.72,1.02],s:[.13,.055,.075],r:[0,.3,-.25],far:true})
 // sbuffi dalle narici, forti col turbo
 for(const j of [-1,1])for(let i=0;i<3;i++){let ph=i/3+j*.1,go=0;mover(k,j*.13,.50,1.80,0,0,0,(b,dt,t,s)=>{ph+=dt*2.2;if(ph>=1){ph-=1;go=s?.boost>0?1.3:s?.drift?.tier>0?.9:0}const q=max(0,go*min(1,ph*5)*(1-ph));b.scale.setScalar(max(.0001,q));b.position.set(j*ph*.34,-ph*.06,ph*.22)},q=>q.add('cloth',ball(.12,8),'#fff4f0',{far:false}))}
 // --- posto guida -----------------------------------------------------------------------------------------
 {const q=k.sub(0,.875,.470,-.25,PI,0);q.add('plastic',plate(rrect(.50,.20,.04),.08,.018),BLACK);q.add('glow',plate(rrect(.42,.125,.016),.012,.003),'#fff',{p:[0,.008,.042],zone:Z.bump})}
 column(k,.50,.96);seat(k,c,{w:.80,top:1.16,z:-.66,col:BLACK,trim:UP})
 // --- avantreno, retrotreno -----------------------------------------------------------------------------------
 axle(k,1.0,.41,.38,.70,{r:.05,col:GOLD});k.pair('metal',pipe([[.38,.66,1.10],[.69,.52,1.01]],.026,{n:2}),GUN);shock(k,[.41,.80,.86],[.655,.50,.98],UP);axle(k,-1.0,.50,.40,.62,{r:.07})
 // --- fiancate: vassoio pieno di mazzette, col numero ---------------------------------------------------------------
 for(const j of [-1,1]){k.add('paint',rb(.20,.17,.90,.05),c.D,{p:[j*.655,.42,-.02],far:true});k.add('gold',pipe([[j*.76,.50,-.44],[j*.76,.50,.40]],.016,{n:1,rad:6}),GOLD)
  for(const [z,y,a] of [[-.30,.545,.08],[.02,.545,-.06],[.30,.545,.10],[-.14,.632,-.10],[.17,.632,.07]])wad(k,j*.655,y,z,PI/2+a,0,true)
  k.add('plastic',plate(circle(.115),.028,.008),'#fff',{p:[j*.765,.42,.0],r:[0,j*PI/2,0],zone:Z.round})}
 // --- candele di borsa: dietro i fianchi, salgono con la velocita' e tremano -------------------------------------------
 for(const j of [-1,1])for(const [i,[x,z,h,col]] of [[.52,-.74,.30,UP],[.60,-1.42,.42,j>0?UP:DOWN],[.62,-1.66,.32,j>0?DOWN:UP]].entries()){let y=0,v=0
  k.add('metal',cyl(.058,.05,.01,12),GUN,{p:[j*x,.70,z],far:true});mover(k,j*x,.72,z,0,0,0,(b,dt,t,s)=>{const g=min(1,abs(s?.v||0)/30)*(col===UP?.16:-.05)+sin(t*(2.3+i)+i*2+j)*.045+(s?.boost>0?(col===UP?.16:-.12):0);v+=((g-y)*90-v*9)*dt;y+=v*dt;b.position.y=clamp(y,-.10,.34)},q=>{
   q.add('metal',pipe([[0,-.20,0],[0,h+.26,0]],.014,{n:1,rad:6}),STEEL,{far:true});q.add('glow',rb(.125,h,.125,.025),col,{p:[0,.06+h/2,0],far:true})})}
 // --- IL PORTATILE: base sul cofano, schermo verso chi insegue; col turbo si spalanca -----------------------------------------
 const L=k.sub(0,.86,-1.22);for(const j of [-1,1])k.add('metal',pipe([[j*.30,.68,-1.12],[j*.36,.86,-1.14]],.032,{n:1}),GUN)
 L.add('metal',rb(.98,.055,.60,.024),'#c9cdd8',{far:true});L.add('plastic',plate(rrect(.86,.42,.02),.012,.003),'#fff',{p:[0,.030,-.05],r:[-PI/2,0,PI],zone:KEYS})
 {let a=0,v=0;mover(L,0,.03,.27,0,0,0,(b,dt,t,s)=>{const g=(s?.boost>0?-.30:0)+min(1,abs(s?.v||0)/25)*sin(t*27)*.008;v+=((g-a)*160-v*11)*dt;a+=v*dt;b.rotation.x=.12+a},q=>{
  q.add('metal',rb(1.02,.66,.045,.022),'#c9cdd8',{p:[0,.33,0],far:true});q.add('plastic',rb(.97,.61,.012,.004,1),'#0c0c12',{p:[0,.335,-.024],far:true})
  q.add('glow',plate(rrect(.92,.55,.015),.010,.003),'#fff',{p:[0,.340,-.032],r:[0,PI,0],zone:SCREEN,far:true});q.add('metal',cyl(.030,.84,.008,12),GUN,{p:[0,.0,0],r:[0,0,PI/2]})})}
 // fulmini d'oro ai lati dello schermo
 // --- coda: scarichi, luci, motto, targa -----------------------------------------------------------------------------------------
 const ex=exhaust(k,[[.28,.42,-1.20],[.32,.38,-1.50],[.34,.38,-1.72],[.35,.40,-1.92]],.088,{tip:GOLD,rings:2})
 {const q=k.sub(0,.655,-1.70,0,PI,0);q.add('paint',rb(1.02,.17,.06,.025),c.D,{far:true});q.add('plastic',plate(rrect(.90,.135,.015),.012,.003),'#fff',{p:[0,0,.034],zone:PURE,far:true})}
 k.pair('glow',ball(1,12),'#ff2a1c',{p:[.45,.52,-1.70],s:[.060,.050,.035],far:true});rearPlate(k,c,.40,-1.76,0,.52)

 const paint=a=>{
  const zone=(z,g)=>{a.save();a.beginPath();a.rect(...z);a.clip();a.translate(z[0],z[1]);g(z[2],z[3]);a.restore()}
  const txt=(s,x,y,size,col,w,al='center')=>{a.save();a.font=`900 ${size}px ${FONT}`;a.fillStyle=col;a.textAlign=al;a.textBaseline='middle';const m=a.measureText(s).width;a.translate(x,y);a.scale(w&&m>w?w/m:1,1);a.fillText(s,0,0);a.restore()}
  un.paint(a,p=>{const q=p.a
   p.stripe([[1.6,-.05],[-1.6,-.15],[-1.6,.15],[1.6,.05]],BLACK);for(const j of [-1,1])p.stripe([[1.6,j*.065],[-1.6,j*.18],[-1.6,j*.215],[1.6,j*.09]],UP)
   for(const j of [-1,1])p.side(j,.72,un.top(.72)-.42,()=>{q.strokeStyle=UP;q.lineWidth=.030;q.lineJoin=q.lineCap='round';q.beginPath();[[-.24,.06],[-.13,-.01],[-.05,.05],[.07,-.08],[.13,-.03],[.25,-.13]].forEach((m,i)=>i?q.lineTo(...m):q.moveTo(...m));q.stroke()})})
  zone(SCREEN,(w,h)=>{const g=a.createLinearGradient(0,0,0,h);g.addColorStop(0,'#141233');g.addColorStop(1,'#07060f');a.fillStyle=g;a.fillRect(0,0,w,h);a.strokeStyle='#ffffff1c';a.lineWidth=2;for(let i=1;i<6;i++){a.beginPath();a.moveTo(0,h*i/6);a.lineTo(w,h*i/6);a.stroke()}
   let y=h*.70;[-9,-22,14,-30,-26,18,-34,-20,26,-38,-16,60,74,40].forEach((d,i)=>{const x=20+i*35,n=y+d;a.fillStyle=a.strokeStyle=d<0?UP:DOWN;a.lineWidth=4;a.beginPath();a.moveTo(x+11,min(y,n)-14);a.lineTo(x+11,max(y,n)+14);a.stroke();a.fillRect(x,min(y,n),22,max(7,abs(d)));y=n})
   txt('SS80 COIN',18,34,38,'#fff',220,'left');txt('-80%',w-18,38,58,DOWN,190,'right')})
  zone(KEYS,(w,h)=>{a.fillStyle='#b4b9c6';a.fillRect(0,0,w,h);a.fillStyle='#22232c';for(let r=0;r<4;r++)for(let i=0;i<13;i++)a.fillRect(14+i*37,8+r*24,32,19);a.fillStyle='#d8455a';a.fillRect(14+12*37,8+48,32,19);a.fillStyle='#9ca2b2';a.fillRect(w*.36,h-34,w*.28,28)})
  zone(BAND,(w,h)=>{a.fillStyle='#fff3d6';a.fillRect(0,0,w,h);txt('100',w/2,h*.52,84,'#1c8a4c',w-30)})
  zone(PURE,(w,h)=>{a.fillStyle=BLACK;a.fillRect(0,0,w,h);a.strokeStyle=UP;a.lineWidth=6;a.strokeRect(7,7,w-14,h-14);txt('NON È UN CONSIGLIO FINANZIARIO',w/2,h*.54,54,'#eafff2',w-40)})
  zone(Z.bump,(w,h)=>{a.fillStyle='#0a0914';a.fillRect(0,0,w,h);txt('BUY',w*.25,h*.5,76,UP);txt('SELL',w*.72,h*.5,76,DOWN)})
 }
 return {paint,plate:'SELL 40',exhausts:ex,wheels:{f:[.915,.41,.42,1.0],r:[.88,.50,.56,-1.0]},style:'formula',wheelKit:coinRim}
}
