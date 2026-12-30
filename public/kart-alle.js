// KART DI ALLE (scheda 6.1): la cuccia da corsa di Penny, con lei a bordo, e il verme di gomma rosa (un giocattolo: faccia buffa, anelli, molle)
// che dondola in coda e si gonfia col turbo. Il manto di Penny e' inventato (nella cartella non ci sono sue foto). Fronte +Z.
import {S,Z,rb,pipe,turn,ball,ring,plate,rrect,loft,sculpt,unwrap,once,clamp,well} from './kart-kit.js'
import {INK,STEEL,GUN,column,seat,rearPlate,axle,shock,lamp,exhaust,tail,FONT} from './kart-chassis.js'
const {min,max,abs,sin,cos,PI}=Math
const TEAL='#12a5a0',SCURO='#075456',ROSA='#ff8fc0',ROSA2='#e85f9c',PANNA='#fff4df',LEGNO='#a5622f'
const FIANCO=[1024,552,508,200],SIGN=[1024,756,508,100],MUSO=[1540,712,508,150]
// PENNY: cagnolina a palle morbide, seduta, origine sotto il sedere, muso +Z. [colore, posizione, raggi, rotazione]
const MIELE='#d99a52',MIELE2='#a86a30',BIANCO='#fff3e0',NERO='#1c1417'
export const PENNY=[
 [MIELE,[0,.15,-.03],[.15,.15,.19],[-.45,0,0]],[BIANCO,[0,.17,.085],[.098,.12,.09]],[MIELE,[0,.40,.05],[.165,.150,.150]],
 [BIANCO,[0,.355,.175],[.088,.070,.095]],[NERO,[0,.385,.268],[.034,.026,.024]],[ROSA2,[0,.295,.215],[.030,.050,.016],[.35,0,0]],
 ...[1,-1].flatMap(s=>[[MIELE2,[s*.165,.40,.02],[.052,.135,.085],[0,0,s*.38]],[BIANCO,[s*.066,.43,.174],[.040,.046,.022]],[NERO,[s*.066,.428,.192],[.027,.033,.016]],['#ffffff',[s*.056,.442,.208],[.009,.009,.006]],
  [BIANCO,[s*.072,.055,.135],[.050,.055,.075]],[MIELE,[s*.135,.075,-.02],[.075,.078,.13]]]),
 [MIELE2,[0,.22,-.24],[.042,.042,.13],[.75,0,0]]]
function rim(r,w,_,k){const R=r*.60,h=w/2,ax=[0,0,-PI/2]
 k.add('gold',turn([[R*1.04,h-.055],[R*1.04,h-.012,.012],[R*.90,h-.010,.012],[R*.87,h-.09]],28),ROSA,{r:ax})
 k.add('paint',turn([[R*.90,h-.11],[0,h-.11]],24),SCURO,{r:ax})
 for(let i=0;i<3;i++){const a=i/3*PI,y=cos(a)*R*.62,z=sin(a)*R*.62   // tre ossi incrociati
  k.add('plastic',pipe([[h-.06,y,z],[h-.06,-y,-z]],R*.075,{n:1,rad:6}),PANNA,{far:true})
  for(const s of [1,-1])for(const t of [1,-1])k.add('plastic',ball(R*.11,8),PANNA,{p:[h-.06,s*y-sin(a)*t*R*.09,s*z+cos(a)*t*R*.09]})}
 k.add('gold',turn([[R*.24,h-.09],[R*.20,h-.02,.02],[0,h+.005]],18),ROSA,{r:ax,far:true})
}
export function cuccia(k,c,{mover}){
 const st=[[1.50,.34,.56,.18,.19],[1.36,.45,.58,.26,.23],[.95,.52,.60,.30,.27],[.40,.53,.58,.36,.28],[-.3,.57,.57,.37,.28],[-.95,.56,.58,.35,.27],[-1.45,.52,.58,.28,.24],[-1.70,.42,.57,.20,.19]]
 const f0=loft(st,2.6,{end:.09}),W=well(-.17,.43,.60,.50),un=once('unAlle',()=>unwrap(f0,-1.72,1.54,{U:1.2,inside:W})),f=S.cut(f0,W,.03)
 k.add('paint',sculpt('scafoA',()=>({f,box:[-.66,.18,-1.78,.66,1.0,1.64],h:.052,uv:un.uv})),'#fff')
 k.add('plastic',rb(.78,.06,1.08,.028),INK,{p:[0,.52,-.17]})
 // muso: paraurti a osso, fanali tondi
 k.add('plastic',pipe([[-.50,.36,1.56],[0,.36,1.66],[.50,.36,1.56]],.055,{n:14,rad:10}),PANNA,{far:true})
 for(const s of [1,-1]){for(const t of [1,-1])k.add('plastic',ball(.085,12),PANNA,{p:[s*.53,.36+t*.062,1.545],far:true});lamp(k,s*.30,.66,1.43,.115,{ring:ROSA})}
 {const q=k.sub(0,.885,.470,-.25,PI,0);q.add('leather',plate(rrect(.54,.20,.08),.08,.018),SCURO);q.add('glow',plate(rrect(.45,.14,.04),.012,.003),'#fff',{p:[0,.008,.046],zone:Z.bump})}
 column(k,.52,.96);seat(k,c,{w:.84,top:1.12,z:-.64,col:ROSA2,trim:PANNA})
 axle(k,1.0,.41,.40,.70,{r:.05});k.pair('metal',pipe([[.38,.66,1.10],[.69,.52,1.01]],.026,{n:2}),GUN);shock(k,[.42,.78,.86],[.655,.50,.98],ROSA);axle(k,-1.0,.50,.42,.62,{r:.07})
 for(const s of [1,-1]){k.add('paint',rb(.24,.24,.95,.10),ROSA,{p:[s*.68,.42,-.02],far:true});k.add('plastic',plate(rrect(.80,.17,.05),.012,.003),'#fff',{p:[s*.806,.42,-.02],r:[0,s*PI/2,0],zone:FIANCO,far:true})}
 // --- PENNY nella sua cesta, dietro a sinistra: si guarda in giro e saltella
 {const x=.34,y=.83,z=-1.20
  k.add('leather',turn([[0,0],[.25,0,.03],[.30,.10,.04],[.27,.17,.03],[.23,.12,.02],[0,.11]],24),LEGNO,{p:[x,y-.04,z],far:true});k.add('cloth',ring(.262,.036,24,8),ROSA,{p:[x,y+.125,z],r:[PI/2,0,0]})
  let j=0,v=0;mover(k,x,y+.07,z,0,0,0,(b,dt,t,s)=>{const g=(s?.air>0?.12:0)+min(1,abs(s?.v||0)/25)*.028*abs(sin(t*12));v+=((g-j)*220-v*11)*dt;j+=v*dt;b.position.y=max(-.02,j);b.rotation.y=.35*sin(t*.9)-(s?.turn||0)*.3},q=>{for(const [col,p,r,a] of PENNY)q.add('plastic',ball(1,14),col,{p:p.map(n=>n*1.12),s:r.map(n=>n*1.12),r:a||[0,0,0],far:r[0]>.04})})}
 // --- IL VERME di gomma: un serpentone a S con gli anelli, gli occhioni e la linguaccia. Molla: dondola, e col turbo si gonfia
 {const x=-.36,y=.82,z=-1.28
  k.add('gold',turn([[0,0],[.14,0,.02],[.11,.07,.02],[0,.08]],18),PANNA,{p:[x,y-.03,z]})
  let a=0,v=0,g=1;mover(k,x,y+.03,z,0,0,0,(b,dt,t,s)=>{v+=((-(s?.turn||0)*.30+sin(t*2.3)*.12-a)*70-v*3)*dt;a+=v*dt;b.rotation.z=clamp(a,-.6,.6);b.rotation.x=-.10-min(1,abs(s?.v||0)/25)*.18+.05*sin(t*9);g+=((s?.boost>0?1.35:1)-g)*min(1,dt*8);b.scale.setScalar(g)},q=>{
   const P=i=>[.17*sin(i*.62),.06+i*.066,.07*sin(i*.62+1.6)-.07]
   for(let i=0;i<=13;i++){const p=P(i),r=.085+(i>11?.012:0);q.add('rubber',ball(1,14),i%2?ROSA2:ROSA,{p,s:[r,r*.82,r],far:true})}
   const h=P(14.4);q.add('rubber',ball(1,20),ROSA,{p:h,s:[.135,.12,.125],far:true})
   for(const s of [1,-1]){q.add('plastic',ball(1,14),'#ffffff',{p:[h[0]+s*.062,h[1]+.075,h[2]-.075],s:[.052,.060,.034],far:true});q.add('plastic',ball(1,10),NERO,{p:[h[0]+s*(.062-.012),h[1]+.072+s*.012,h[2]-.108],s:[.024,.028,.014],far:true})}
   q.add('plastic',pipe([[h[0]-.065,h[1]-.02,h[2]-.108],[h[0],h[1]-.06,h[2]-.128],[h[0]+.065,h[1]-.02,h[2]-.108]],.012,{n:8,rad:6}),NERO);q.add('plastic',ball(1,10),'#ff4d6e',{p:[h[0]+.030,h[1]-.075,h[2]-.115],s:[.026,.038,.012]})})}
 const ex=exhaust(k,[[.26,.42,-1.20],[.30,.38,-1.50],[.32,.37,-1.72],[.33,.38,-1.90]],.080,{tip:ROSA,rings:2})
 {const q=k.sub(0,.620,-1.745,0,PI,0);q.add('leather',rb(.98,.19,.06,.025),SCURO,{far:true});q.add('plastic',plate(rrect(.90,.155,.04),.012,.003),'#fff',{p:[0,0,.034],zone:SIGN,far:true})}
 tail(k,.45,.455,-1.68,.052);rearPlate(k,c,.375,-1.78,0,.52)
 const paint=a=>{
  const zone=(z,g)=>{a.save();a.beginPath();a.rect(...z);a.clip();a.translate(z[0],z[1]);g(z[2],z[3]);a.restore()}
  const txt=(s,x,y,size,col,w)=>{a.save();a.font=`900 ${size}px ${FONT}`;a.fillStyle=col;a.textAlign='center';a.textBaseline='middle';const m=a.measureText(s).width;a.translate(x,y);a.scale(w&&m>w?w/m:1,1);a.fillText(s,0,0);a.restore()}
  const zampa=(x,y,r,col)=>{a.fillStyle=col;a.beginPath();a.ellipse(x,y+r*.35,r*.62,r*.52,0,0,7);a.fill();for(const [dx,dy] of [[-.75,-.25],[-.27,-.72],[.27,-.72],[.75,-.25]]){a.beginPath();a.ellipse(x+dx*r,y+dy*r,r*.23,r*.29,dx*.4,0,7);a.fill()}}
  a.fillStyle=TEAL;a.fillRect(...Z.paint)
  un.paint(a,p=>{const q=p.a;q.fillStyle=TEAL;q.fillRect(-2,-9,4,12)
   for(const j of [-1,1]){p.stripe([[1.56,j*.24],[.46,j*.40],[-1.72,j*.43],[-1.72,j*.49],[.46,j*.46],[1.56,j*.29]],ROSA);p.stripe([[1.56,j*.58],[-1.72,j*.64],[-1.72,j*1.2],[1.56,j*1.2]],SCURO)}
   p.top_(.95,0,()=>{q.fillStyle=PANNA;q.beginPath();q.ellipse(0,0,.19,.135,0,0,7);q.fill();q.fillStyle=SCURO;q.font=`900 .19px ${FONT}`;q.textAlign='center';q.textBaseline='middle';q.fillText(c.n,0,.01)})})
  zone(FIANCO,(w,h)=>{a.fillStyle=SCURO;a.fillRect(0,0,w,h);zampa(58,h/2,42,ROSA);zampa(w-58,h/2,42,ROSA);txt('GO PENNY!',w/2,h*.54,92,PANNA,w-240)})
  zone(SIGN,(w,h)=>{a.fillStyle=PANNA;a.fillRect(0,0,w,h);txt('ATTENTI AL CANE',w/2,h*.54,62,'#c8354a',w-30)})
  zone(Z.bump,(w,h)=>{a.fillStyle=PANNA;a.fillRect(0,0,w,h);txt('PENNY',w*.5,h*.52,110,SCURO,w-110);zampa(46,h/2,30,ROSA2);zampa(w-46,h/2,30,ROSA2)})
 }
 return {paint,plate:'ALLE',exhausts:ex,wheels:{f:[.915,.41,.42,1.0],r:[.88,.50,.56,-1.0]},style:'lite',wheelKit:rim}
}
