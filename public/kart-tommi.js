// KART DI TOMMI, "The Collector" (scheda 6.10): la bottega d'antiquariato su ruote. Radiatore e fanali d'ottone, legno e bauli sui fianchi,
// dietro il quadro con la cornice d'oro, la pendola, il vaso che traballa e un elmetto liscio. Nessun simbolo da nessuna parte. Fronte +Z.
import {S,Z,rb,pipe,turn,cyl,ball,ring,plate,rrect,circle,loft,sculpt,unwrap,once,clamp,well} from './kart-kit.js'
import {INK,STEEL,GUN,column,seat,rearPlate,axle,shock,lamp,exhaust,tail,FONT} from './kart-chassis.js'
const {min,max,abs,sin,cos,PI}=Math
const VERDE='#1f6b45',SCURO='#123f2b',OTTONE='#e8b23a',LEGNO='#8a4f28',LEGNO2='#6b3a1c',PANNA='#fbf0d6',BORDO='#9c2036'
const FIANCO=[1024,552,508,200],SIGN=[1024,756,508,100],QUADRO=[1540,392,320,316],ORA=[1864,392,180,180],VASO=[1540,712,508,150]

// ruota: raggi di legno, cerchio e mozzo d'ottone
function rim(r,w,_,k){const R=r*.60,h=w/2,ax=[0,0,-PI/2]
 k.add('gold',turn([[R*1.03,-h+.03],[R*.82,-h+.08,.02],[0,-h+.13]],16),'#2b2b35',{r:ax})
 k.add('gold',turn([[R*1.04,h-.055],[R*1.04,h-.012,.012],[R*.90,h-.010,.012],[R*.87,h-.09]],28),OTTONE,{r:ax})
 k.add('paint',turn([[R*.90,h-.13],[0,h-.13]],24),SCURO,{r:ax})
 for(let i=0;i<10;i++){const a=i/10*2*PI;k.add('leather',pipe([[h-.065,cos(a)*R*.16,sin(a)*R*.16],[h-.065,cos(a)*R*.90,sin(a)*R*.90]],R*.062,{n:1,rad:6}),LEGNO,{far:i%2===0})}
 k.add('gold',turn([[R*.27,h-.10],[R*.25,h-.035,.02],[R*.12,h+.005,.02],[0,h+.010]],20),OTTONE,{r:ax,far:true})
}
// elmetto liscio, tondo, con la tesa bassa: niente fregi
export const elmo=()=>({f:S.smooth(.03,S.cut(S.cut(S.ellipsoid(0,0,0,.235,.215,.262),(x,y,z)=>y+.02,.01),S.ellipsoid(0,-.03,0,.205,.190,.232),.01),S.inter(S.cut(S.ellipsoid(0,-.05,-.012,.292,.105,.325),S.ellipsoid(0,-.10,0,.235,.150,.262),.01),(x,y,z)=>max(y+.005,-.105-y),.012)),box:[-.32,-.14,-.36,.32,.24,.36],h:.020})

export function antiquario(k,c,{mover}){
 // --- scafo: vecchia berlina, cofano lungo e stretto, coda tonda ---------------------------------------------
 const st=[[1.52,.30,.58,.20,.20],[1.42,.35,.59,.26,.24],[1.00,.43,.60,.32,.28],[.42,.52,.58,.36,.28],[-.3,.565,.57,.37,.28],[-.95,.50,.57,.33,.27],[-1.45,.46,.56,.22,.23],[-1.72,.40,.55,.17,.18]]
 const f0=loft(st,3.0,{end:.08}),W=well(-.17,.43,.60,.50),un=once('unTommi',()=>unwrap(f0,-1.74,1.56,{U:1.2,inside:W})),f=S.cut(f0,W,.03)
 k.add('paint',sculpt('scafoT',()=>({f,box:[-.64,.18,-1.80,.64,1.0,1.66],h:.052,uv:un.uv})),'#fff')
 k.add('plastic',rb(.78,.06,1.08,.028),INK,{p:[0,.52,-.17]})
 // radiatore a tempietto, d'ottone, con il tappo a fiamma
 {const q=k.sub(0,.60,1.545),o=[[-.25,-.24],[.25,-.24],[.27,.13],[.15,.235],[0,.27],[-.15,.235],[-.27,.13]];q.add('gold',plate(o,.10,.022),OTTONE,{far:true});q.add('plastic',plate(o.map(([x,y])=>[x*.80,y*.80]),.03,.008),INK,{p:[0,0,.045]})
  for(let i=-4;i<=4;i++)q.add('gold',rb(.014,.36-abs(i)*.014,.018,.005,1),OTTONE,{p:[i*.043,-.012,.064]})
  q.add('gold',turn([[0,.255],[.045,.26,.01],[.030,.30,.01],[.048,.335,.02],[.030,.40,.03],[0,.455]],14),OTTONE,{far:true})}
 for(const j of [-1,1]){k.add('gold',pipe([[j*.27,.62,1.38],[j*.42,.72,1.40]],.022,{n:2}),OTTONE);k.add('gold',turn([[0,-.16],[.075,-.13,.03],[.140,-.02,.03],[.145,.02]],22),OTTONE,{p:[j*.44,.755,1.42],r:[PI/2,0,0],far:true});lamp(k,j*.44,.755,1.36,.142,{ring:OTTONE})}
 k.add('gold',pipe([[-.62,.33,1.36],[-.50,.325,1.60],[-.2,.32,1.68],[.2,.32,1.68],[.50,.325,1.60],[.62,.33,1.36]],.048,{n:20,rad:10}),OTTONE,{far:true});for(const j of [-1,1])k.add('leather',pipe([[j*.20,.27,1.715],[j*.20,.40,1.715]],.040,{n:1,rad:8}),LEGNO2)
 // tromba a pera sul lato: si strizza col turbo
 {k.add('gold',pipe([[-.50,.86,.50],[-.60,.90,.62],[-.60,.90,.86]],.026,{n:8}),OTTONE);k.add('gold',turn([[.026,0],[.040,.10,.03],[.105,.17,.02],[.112,.18]],18),OTTONE,{p:[-.60,.90,.84],r:[PI/2,0,0],far:true})
  let g=0;mover(k,-.50,.86,.47,-PI/2,0,0,(b,dt,t,s)=>{g+=((s?.boost>0?.5+.5*sin(t*15):0)-g)*min(1,dt*22);b.scale.set(1-.3*g,1,1-.3*g)},q=>q.add('rubber',turn([[.03,0],[.075,.05,.04],[.065,.13,.05],[0,.16]],16),'#1d1c22',{far:true}))}
 // --- posto guida ---------------------------------------------------------------------------------------
 {const q=k.sub(0,.885,.470,-.25,PI,0);q.add('leather',plate(rrect(.52,.20,.06),.08,.018),LEGNO);q.add('gold',plate(rrect(.45,.150,.022),.010,.003),OTTONE,{p:[0,.008,.040]});q.add('glow',plate(rrect(.42,.125,.016),.012,.003),'#fff',{p:[0,.008,.046],zone:Z.bump})}
 column(k,.52,.96);seat(k,c,{w:.84,top:1.12,z:-.64,col:BORDO,trim:OTTONE})
 axle(k,1.0,.41,.40,.70,{r:.05});k.pair('metal',pipe([[.38,.66,1.10],[.69,.52,1.01]],.026,{n:2}),GUN);shock(k,[.42,.78,.86],[.655,.50,.98],OTTONE);axle(k,-1.0,.50,.42,.62,{r:.07})
 // --- fiancate: bauli di legno con cantonali d'ottone e tre medaglie che dondolano ------------------------------
 for(const j of [-1,1]){k.add('leather',rb(.22,.25,.98,.035),LEGNO,{p:[j*.675,.42,-.02],far:true});k.add('leather',plate(rrect(.86,.190,.02),.012,.003),'#fff',{p:[j*.791,.42,-.02],r:[0,j*PI/2,0],zone:FIANCO,far:true})
  for(const z of [-.475,.435])for(const y of [.325,.515])k.add('gold',rb(.075,.085,.090,.018,1),OTTONE,{p:[j*.758,y,z]})
  k.add('gold',pipe([[j*.700,.70,-.36],[j*.700,.70,.34]],.013,{n:1,rad:6}),OTTONE);for(const z of [-.36,.34])k.add('gold',pipe([[j*.700,.54,z],[j*.700,.70,z]],.013,{n:1,rad:6}),OTTONE)
  for(let i=0;i<3;i++){let a=0,v=0;mover(k,j*.700,.70,-.23+i*.22,0,j*PI/2,0,(b,dt,t,s)=>{v+=((-abs(s?.v||0)*.016*j+sin(t*(4+i)+i)*.10-a)*120-v*3.4)*dt;a+=v*dt;b.rotation.z=clamp(a,-.8,.8)},q=>{q.add('cloth',plate([[-.030,-.085],[.030,-.085],[.030,.004],[-.030,.004]],.010,.002),['#c8354a','#3f7fd0','#f0d9a0'][i],{far:true});q.add('gold',turn([[0,-.011],[.047,-.011,.006],[.047,.011,.006],[0,.011]],16),OTTONE,{p:[0,-.120,0],r:[PI/2,0,0],far:true})})}}
 // --- IL QUADRO: cornice d'oro intagliata, girato verso chi insegue ------------------------------------------------
 k.add('leather',rb(1.02,.07,.80,.02),LEGNO2,{p:[0,.735,-1.36],far:true});for(const j of [-1,1])k.add('gold',rb(.06,.085,.82,.02,1),OTTONE,{p:[j*.50,.735,-1.36]})
 {let a=0,v=0;mover(k,0,.775,-1.62,-.10,PI,0,(b,dt,t,s)=>{v+=(((s?.boost>0?.12:0)+min(1,abs(s?.v||0)/25)*.012*sin(t*23)-a)*150-v*7)*dt;a+=v*dt;b.rotation.x=a;b.rotation.z=(s?.turn||0)*.035},q=>{
   const w=.76,h=.74,y=.40;q.add('leather',plate(rrect(w,h,.02),.04,.01),LEGNO2,{p:[0,y,-.02],far:true});q.add('cloth',plate(rrect(w*.80,h*.80,.004,1),.02,.004),'#fff',{p:[0,y,.022],zone:QUADRO,far:true})
   for(const j of [-1,1]){q.add('gold',pipe([[j*w*.46,y-h*.46,.022],[j*w*.46,y+h*.46,.022]],.052,{n:1,rad:10}),OTTONE,{far:true});q.add('gold',pipe([[-w*.46,y+j*h*.46,.022],[w*.46,y+j*h*.46,.022]],.052,{n:1,rad:10}),OTTONE,{far:true})
    q.add('gold',pipe([[j*w*.395,y-h*.395,.040],[j*w*.395,y+h*.395,.040]],.014,{n:1,rad:6}),'#fff0b0');q.add('gold',pipe([[-w*.395,y+j*h*.395,.040],[w*.395,y+j*h*.395,.040]],.014,{n:1,rad:6}),'#fff0b0')
    for(const i of [-1,1]){q.add('gold',ball(1,12),OTTONE,{p:[j*w*.46,y+i*h*.46,.035],s:[.082,.082,.058],far:true})}
    for(const e of [-.24,0,.24]){q.add('gold',ball(1,8),OTTONE,{p:[j*w*.47,y+e,.062],s:[.030,.058,.026]});q.add('gold',ball(1,8),OTTONE,{p:[e,y+j*h*.47,.062],s:[.058,.030,.026]})}}
   q.add('gold',ball(1,14),OTTONE,{p:[0,y+h*.52,.035],s:[.115,.070,.050],far:true})})}
 // --- PENDOLA (sinistra): il pendolo batte, piu' in fretta col turbo ------------------------------------------------
 {const q=k.sub(.60,.77,-1.34);q.add('leather',rb(.26,.10,.24,.018,1),LEGNO2,{p:[0,.05,0],far:true});q.add('leather',rb(.20,.46,.18,.016,1),LEGNO,{p:[0,.32,0],far:true});q.add('leather',rb(.27,.25,.23,.022,1),LEGNO,{p:[0,.66,0],far:true})
  q.add('leather',plate([[-.15,0],[.15,0],[.10,.055],[0,.105],[-.10,.055]],.24,.014),LEGNO2,{p:[0,.785,0],far:true});q.add('gold',ball(.030,10),OTTONE,{p:[0,.905,0]})
  for(const r of [0,PI]){const z=r?-1:1;q.add('gold',ring(.094,.012,22,6),OTTONE,{p:[0,.66,z*.118]});q.add('plastic',plate(circle(.092,22),.010,.003),'#fff',{p:[0,.66,z*.114],r:[0,r,0],zone:ORA,far:true});q.add('plastic',rb(.125,.34,.010,.004,1),'#1c1210',{p:[0,.32,z*.088]})}
  let ph=0;mover(k,.60,1.245,-1.34,0,0,0,(b,dt,t,s)=>{ph+=dt*(s?.boost>0?15:4.6);b.rotation.z=.17*sin(ph)},p=>{for(const z of [-1,1]){p.add('gold',pipe([[0,0,z*.099],[0,-.22,z*.099]],.007,{n:1,rad:5}),OTTONE);p.add('gold',ball(1,12),OTTONE,{p:[0,-.24,z*.099],s:[.044,.044,.013]})}})}
 // --- VASO (destra): sta sempre per cadere, con l'elmetto appoggiato sopra --------------------------------------------
 {let a=0,v=0,e=0,w=0;mover(k,-.60,.77,-1.34,0,0,0,(b,dt,t,s)=>{v+=((-(s?.turn||0)*.16-(s?.drift?.dir||0)*.07-a)*90-v*4)*dt;a+=v*dt;b.rotation.z=clamp(a,-.26,.26);b.rotation.y=sin(t*.7)*.2},q=>{
   q.add('plastic',turn([[0,0],[.095,0,.012],[.090,.04,.02],[.150,.19,.07],[.140,.30,.07],[.068,.40,.04],[.075,.455,.02],[.055,.46]],28),'#f7fbff',{far:true})
   for(const [y,r] of [[.055,.099],[.115,.128],[.315,.133],[.425,.074]])q.add('plastic',ring(r,.0085,24,5),'#2456c8',{p:[0,y,0],r:[PI/2,0,0]})
   for(let i=0;i<7;i++){const t=i/7*2*PI;q.add('plastic',ball(1,8),'#2456c8',{p:[sin(t)*.146,.215,cos(t)*.146],r:[0,t,0],s:[.036,.050,.010],far:i%2===0});q.add('plastic',ball(1,6),'#7fb0ff',{p:[sin(t)*.153,.215,cos(t)*.153],r:[0,t,0],s:[.014,.022,.008],far:false})}})
  const E=elmo();mover(k,-.60,1.255,-1.34,0,0,0,(b,dt,t,s)=>{const g=(s?.air>0?.10:0)+min(1,abs(s?.v||0)/25)*.010*abs(sin(t*18));w+=((g-e)*200-w*9)*dt;e+=w*dt;const r=clamp(a,-.26,.26);b.position.set(-sin(r)*.48,max(0,e)-.48*(1-cos(r)),0);b.rotation.z=r*1.7;b.rotation.x=.10*sin(t*3)},q=>q.add('plastic',sculpt('elmoK',()=>E),'#7f868f',{s:.82,far:true}))}
 // --- coda ------------------------------------------------------------------------------------------------
 const ex=exhaust(k,[[.28,.42,-1.20],[.33,.38,-1.50],[.36,.37,-1.72],[.37,.38,-1.92]],.084,{tip:OTTONE,rings:2})
 {const q=k.sub(0,.620,-1.760,0,PI,0);q.add('leather',rb(1.02,.19,.06,.025),LEGNO2,{far:true});q.add('plastic',plate(rrect(.93,.155,.02),.012,.003),'#fff',{p:[0,0,.034],zone:SIGN,far:true})}
 tail(k,.47,.455,-1.70,.052);rearPlate(k,c,.375,-1.80,0,.52)

 const paint=a=>{
  const zone=(z,g)=>{a.save();a.beginPath();a.rect(...z);a.clip();a.translate(z[0],z[1]);g(z[2],z[3]);a.restore()}
  const txt=(s,x,y,size,col,w,font=FONT)=>{a.save();a.font=`900 ${size}px ${font}`;a.fillStyle=col;a.textAlign='center';a.textBaseline='middle';const m=a.measureText(s).width;a.translate(x,y);a.scale(w&&m>w?w/m:1,1);a.fillText(s,0,0);a.restore()}
  const el=(x,y,rx,ry,c,r=0)=>{a.fillStyle=c;a.beginPath();a.ellipse(x,y,rx,ry,r,0,7);a.fill()}
  a.fillStyle=VERDE;a.fillRect(...Z.paint)
  un.paint(a,p=>{const q=p.a;q.fillStyle=VERDE;q.fillRect(-2,-9,4,12)
   for(const j of [-1,1]){p.stripe([[1.60,j*.27],[.46,j*.42],[-1.74,j*.45],[-1.74,j*.475],[.46,j*.445],[1.60,j*.295]],OTTONE);p.stripe([[1.60,j*.56],[-1.74,j*.62],[-1.74,j*1.2],[1.60,j*1.2]],SCURO)}
   for(let i=0;i<5;i++)for(const j of [-1,1])p.line([[1.30-i*.10,j*.20],[1.34-i*.10,j*.31]],SCURO,.030)
   p.top_(.92,0,()=>{q.fillStyle=OTTONE;q.beginPath();q.ellipse(0,0,.205,.150,0,0,7);q.fill();q.fillStyle=PANNA;q.beginPath();q.ellipse(0,0,.185,.130,0,0,7);q.fill();q.fillStyle=SCURO;q.font=`900 .185px Georgia,serif`;q.textAlign='center';q.textBaseline='middle';q.fillText(c.n,0,.010)})})
  zone(FIANCO,(w,h)=>{a.fillStyle='#74401f';a.fillRect(0,0,w,h);for(let i=0;i<26;i++){a.strokeStyle=i%2?'#5e3216':'#8a5230';a.lineWidth=2;a.beginPath();for(let x=0;x<=w;x+=12)a.lineTo(x,i*8+4*sin(x*.012+i));a.stroke()}txt('IT IS VINTAGE!',w/2,h*.53,84,'#ffd98a',w-54)})
  zone(SIGN,(w,h)=>{a.fillStyle=SCURO;a.fillRect(0,0,w,h);a.strokeStyle=OTTONE;a.lineWidth=5;a.strokeRect(6,6,w-12,h-12);txt('È SOLO UN INTERESSE',w/2,h*.54,60,PANNA,w-44)})
  // il quadro: ritratto solenne di un gatto col colletto di pizzo
  zone(QUADRO,(w,h)=>{const g=a.createRadialGradient(w*.45,h*.4,20,w/2,h/2,w*.75);g.addColorStop(0,'#8a6a3a');g.addColorStop(1,'#2a1a10');a.fillStyle=g;a.fillRect(0,0,w,h);const X=w/2
   a.fillStyle='#5a1524';a.beginPath();a.moveTo(X-130,h);a.quadraticCurveTo(X-110,200,X,196);a.quadraticCurveTo(X+110,200,X+130,h);a.fill()
   for(let i=0;i<15;i++){const t=PI*(i/14);el(X+cos(t)*82,204+sin(t)*28,21,17,i%2?'#fff':'#e6dcc8')}el(X,204,70,24,'#f4ecda')
   for(const j of [-1,1]){a.fillStyle='#d98a3a';a.beginPath();a.moveTo(X+j*78,118);a.lineTo(X+j*72,26);a.lineTo(X+j*16,72);a.fill();a.fillStyle='#f0a8a0';a.beginPath();a.moveTo(X+j*66,96);a.lineTo(X+j*64,48);a.lineTo(X+j*32,74);a.fill()}
   el(X,130,86,74,'#e39a48');for(const j of [-1,0,1]){a.fillStyle='#b5651f';a.beginPath();a.ellipse(X+j*22,74,6,20,j*.2,0,7);a.fill();if(j)for(const y of [128,146])el(X+j*74,y,17,4.5,'#b5651f',j*.15)}
   for(const j of [-1,1]){el(X+j*35,122,21,19,'#fff6d8');el(X+j*35,124,15,17,'#4f9a4a');el(X+j*35,124,6,15,'#120c08');el(X+j*31,117,4,4,'#fff');a.fillStyle='#e39a48';a.fillRect(X+j*35-23,101,46,13);el(X+j*17,165,22,16,'#fff0da')}
   a.fillStyle='#d8566a';a.beginPath();a.moveTo(X-10,146);a.lineTo(X+10,146);a.lineTo(X,157);a.fill();a.strokeStyle='#fff6e6';a.lineWidth=3;for(const j of [-1,1])for(const i of [-1,0,1]){a.beginPath();a.moveTo(X+j*32,163+i*6);a.lineTo(X+j*104,158+i*17);a.stroke()}
   a.strokeStyle='#e8b23a';a.lineWidth=5;a.beginPath();a.arc(X+35,122,27,0,7);a.stroke();a.lineWidth=3;a.beginPath();a.moveTo(X+61,130);a.quadraticCurveTo(X+84,190,X+60,250);a.stroke();el(X,262,15,15,'#e8b23a');el(X,262,8,8,'#c8354a')})
  zone(ORA,(w,h)=>{a.fillStyle='#fff8e2';a.fillRect(0,0,w,h);a.save();a.translate(w/2,h/2);a.fillStyle='#2a1a10';for(let i=0;i<12;i++){a.save();a.rotate(i*PI/6);a.fillRect(-(i%3?3:5),-h*.44,i%3?6:10,i%3?14:24);a.restore()}for(const [t,l,b] of [[-1.05,.26,11],[.9,.37,8]]){a.save();a.rotate(t);a.fillRect(-b/2,-h*l,b,h*l);a.restore()}a.beginPath();a.arc(0,0,9,0,7);a.fill();a.restore()})
  zone(Z.bump,(w,h)=>{a.fillStyle='#21140c';a.fillRect(0,0,w,h);txt('CATALOGO',w*.5,h*.28,40,'#e8b23a',0,'Georgia,serif');txt('300 PEZZI UNICI',w/2,h*.68,54,PANNA,w-30,'Georgia,serif')})
 }
 return {paint,plate:'TOMMI',exhausts:ex,wheels:{f:[.915,.41,.42,1.0],r:[.88,.50,.56,-1.0]},style:'lite',wheelKit:rim}
}
