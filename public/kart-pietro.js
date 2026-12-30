// KART DI PIETRO, "The Raw Dogger" (scheda 6.9): una mozzarella gigante sull'auto blu della Commissione. Muso da auto di rappresentanza con le due
// bandierine, cerchio di dodici stelle, dietro il mastello con la mozzarella che balla nel latte, forchetta e timbro. Fronte +Z.
import {S,T,Z,rb,pipe,turn,cyl,ball,ring,plate,rrect,circle,loft,sculpt,unwrap,once,clamp,well,Q0} from './kart-kit.js'
import {CREAM,INK,STEEL,GUN,column,seat,rearPlate,axle,shock,lamp,exhaust,tail,FONT} from './kart-chassis.js'
const {min,max,abs,sin,cos,PI}=Math
const BLU='#1a3fae',NOTTE='#0f2468',ORO='#ffcb2e',MOZZA='#fffaf0',LATTE='#f1f6ff',CELESTE='#8fd0ff',LEGNO='#c98a4b'
const FIANCO=[1024,552,508,200],SIGN=[1024,756,508,100],DOSSIER=[1540,392,250,316],SOTTO=[1540,712,250,250],FLAG=[1798,392,250,170]
const stella=(r,q=.42)=>once('stella'+r,()=>plate(Array.from({length:10},(_,i)=>{const a=PI/2+i*PI/5,s=i%2?r*q:r;return [cos(a)*s,sin(a)*s]}),r*.36,r*.10))

// ruota: piatto bianco, bordo d'oro, dodici stelle in cerchio e un bocconcino al centro
function rim(r,w,_,k){const R=r*.60,h=w/2,ax=[0,0,-PI/2]
 k.add('gold',turn([[R*1.03,-h+.03],[R*.82,-h+.08,.02],[0,-h+.13]],16),'#2b2b35',{r:ax})
 k.add('gold',turn([[R*1.04,h-.055],[R*1.04,h-.012,.012],[R*.92,h-.010,.012],[R*.89,h-.09]],28),ORO,{r:ax})
 k.add('paint',turn([[R*.90,h-.10],[R*.80,h-.060,.014],[R*.34,h-.045,.012],[0,h-.045]],28),BLU,{r:ax})
 k.add('plastic',plate(circle(R*.76,24),.012,.003),'#fff',{p:[h-.046,0,0],r:[0,PI/2,0],zone:SOTTO})
 k.add('plastic',ball(1,14),MOZZA,{p:[h-.040,0,0],s:[.075,R*.33,R*.33]})
}

export function commissione(k,c,{mover}){
 const F=[PI/2,0,0]
 // --- scafo: berlina blu, cofano lungo e tondo ---------------------------------------------------------
 const st=[[1.60,.30,.50,.17,.17],[1.48,.40,.52,.25,.22],[1.10,.47,.55,.33,.26],[.45,.52,.56,.37,.27],[-.3,.565,.56,.37,.27],[-.95,.50,.57,.33,.27],[-1.45,.46,.56,.22,.23],[-1.72,.40,.55,.17,.18]]
 const f0=loft(st,2.7,{end:.14}),W=well(-.17,.43,.60,.50),un=once('unPietro',()=>unwrap(f0,-1.74,1.64,{U:1.2,inside:W})),f=S.cut(f0,W,.03)
 k.add('paint',sculpt('scafoP',()=>({f,box:[-.64,.18,-1.80,.64,1.0,1.70],h:.052,uv:un.uv})),'#fff')
 k.add('plastic',rb(.78,.06,1.08,.028),INK,{p:[0,.52,-.17]})
 // muso: calandra cromata, fari, paraurti imbottito (le testate sono la sua specialita')
 k.add('metal',plate(rrect(.42,.23,.07),.05,.016),STEEL,{p:[0,.545,1.600],r:[-.10,0,0],far:true});k.add('plastic',plate(rrect(.36,.17,.05),.03,.008),INK,{p:[0,.545,1.622],r:[-.10,0,0]})
 for(let i=-3;i<=3;i++)k.add('metal',rb(.018,.16,.020,.006,1),STEEL,{p:[i*.048,.545,1.640],r:[-.10,0,0]})
 k.add('gold',stella(.062),ORO,{p:[0,.548,1.660],r:[-.10,0,0],far:true})
 for(const j of [-1,1])lamp(k,j*.335,.585,1.500,.098,{ring:STEEL,yaw:j*.22})
 k.add('leather',pipe([[-.60,.33,1.40],[-.50,.32,1.60],[-.25,.315,1.715],[0,.312,1.745],[.25,.315,1.715],[.50,.32,1.60],[.60,.33,1.40]],.088,{n:22,rad:12}),MOZZA,{far:true})
 for(const x of [-.40,-.14,.14,.40])k.add('leather',ring(.090,.012,16,6),CELESTE,{p:[x,.315,1.742-.55*x*x],r:[0,PI/2+Math.atan(1.1*x),0]})
 // bandierine sui parafanghi: sventolano con la velocita'
 for(const j of [-1,1]){k.add('metal',pipe([[j*.43,.70,1.18],[j*.47,1.22,1.14]],.013,{n:1,rad:6}),STEEL,{far:true});k.add('gold',ball(.026,10),ORO,{p:[j*.472,1.235,1.139]});k.add('metal',cyl(.034,.03,.008,12),STEEL,{p:[j*.43,.715,1.18]})
  let p=[0,0,0];for(let i=0;i<3;i++)mover(k,j*.466,1.115,1.145,0,0,0,(b,dt,t,s)=>{const v=min(1,abs(s?.v||0)/18),w=.10+.34*v;let x=0,z=0,a=0;for(let q=0;q<=i;q++){a=sin(t*(6+9*v)-q*1.25+j)*w*(.35+.4*q)+(1-v)*j*.5;if(q<i){x-=sin(a)*.105;z-=cos(a)*.105}}b.position.set(x,-(1-v)*.012*i,z);b.rotation.y=a},q=>{for(const m of [-1,1])q.add('cloth',plate([[-.055,-.085],[.055,-.085],[.055,.085],[-.055,.085]],.008,.001),'#fff',{p:[m*.004,0,-.0525],r:[0,m*PI/2,0],zone:[FLAG[0]+(m>0?i:2-i)*FLAG[2]/3,FLAG[1],FLAG[2]/3,FLAG[3]],far:true})})}
 // --- posto guida ---------------------------------------------------------------------------------------
 {const q=k.sub(0,.885,.470,-.25,PI,0);q.add('plastic',plate(rrect(.52,.20,.06),.08,.018),LEGNO);q.add('glow',plate(rrect(.42,.125,.016),.012,.003),'#fff',{p:[0,.008,.042],zone:Z.bump})}
 column(k,.52,.96);seat(k,c,{w:.84,top:1.12,z:-.64,col:'#f3ead8',trim:BLU})
 axle(k,1.0,.41,.40,.70,{r:.05});k.pair('metal',pipe([[.40,.66,1.10],[.69,.52,1.01]],.026,{n:2}),GUN);shock(k,[.42,.78,.86],[.655,.50,.98],ORO);axle(k,-1.0,.50,.42,.62,{r:.07})
 // --- fiancate: cassette del caseificio con i bocconcini che spuntano ----------------------------------------
 for(const j of [-1,1]){k.add('plastic',rb(.22,.23,.94,.05),MOZZA,{p:[j*.675,.42,-.02],far:true});k.add('plastic',plate(rrect(.88,.205,.03),.012,.003),'#fff',{p:[j*.790,.42,-.02],r:[0,j*PI/2,0],zone:FIANCO,far:true})
  k.add('metal',pipe([[j*.775,.545,-.48],[j*.775,.545,.44]],.016,{n:1,rad:6}),STEEL)
  for(const [i,[z,r]] of [[-.36,.098],[-.17,.108],[.03,.100],[.22,.108],[.37,.088]].entries()){let y=0,v=0;mover(k,j*.672,.565,z,0,0,0,(b,dt,t,s)=>{const g=min(1,abs(s?.v||0)/25)*.010*sin(t*(21+i*3)+i*2)+(s?.boost>0?.035*abs(sin(t*13+i)):0);v+=((g-y)*220-v*12)*dt;y+=v*dt;b.position.y=clamp(y,-.03,.08)},q=>{q.add('plastic',ball(1,12),MOZZA,{s:[r*.98,r*.88,r],far:i%2===0});q.add('plastic',ball(1,6),'#f0e8d8',{p:[0,r*.86,0],s:[.022,.016,.022]})})}}
 // --- IL MASTELLO: doghe blu, cerchi d'acciaio, dodici stelle; la mozzarella balla nel latte -----------------------
 const M=k.sub(0,0,-1.34)
 k.add('metal',rb(.98,.07,.74,.03),GUN,{p:[0,.735,-1.36],far:true})
 M.add('paint',turn([[0,.76],[.435,.76,.02],[.505,1.115,.02],[.505,1.135,.01],[.455,1.135,.012],[.445,1.05]],40),BLU,{far:true})
 for(const [y,r] of [[.815,.449],[1.075,.501]])M.add('metal',turn([[r-.004,y-.022],[r+.014,y-.022,.006],[r+.018,y+.022,.006],[r,y+.022]],40),STEEL,{far:y>1})
 for(let i=0;i<12;i++){const a=i/12*2*PI,y=.945,r=.476;if(cos(a)>.75)continue;const q=M.sub(sin(a)*r,y,cos(a)*r,0,a,0);q.add('gold',stella(.066),ORO,{r:[-.19,0,0],p:[0,0,.004],far:true})}
 M.add('plastic',turn([[.462,1.072],[.44,1.092,.01],[0,1.096]],32),LATTE,{far:true})
 for(const j of [-1,1])k.add('metal',pipe([[j*.505,1.06,-1.42],[j*.60,1.10,-1.40],[j*.60,1.10,-1.28],[j*.505,1.06,-1.26]],.022,{n:10,rad:7}),STEEL)
 // la mozzarella: palla morbida, testa legata e collo; si schiaccia in curva e rimbalza
 {let x=0,vx=0,y=0,vy=0,z=0;const g=sculpt('mozzaP',()=>({f:S.ripple(S.smooth(.075,S.ellipsoid(0,0,0,.415,.355,.415),S.cone(0,.29,0,.130,.010,.375,.0,.075),S.ellipsoid(.018,.405,0,.088,.056,.084)),(x,y,z)=>.010*sin(Math.atan2(x,z)*7)*Math.exp(-(((y-.33)/.055)**2))),box:[-.46,-.40,-.46,.46,.60,.46],h:.040,ao:.45}))
  mover(k,0,1.225,-1.34,0,0,0,(b,dt,t,s)=>{const v=abs(s?.v||0),go=min(1,v/25);vx+=((-(s?.turn||0)*.11-(s?.drift?.dir||0)*.05-x)*150-vx*6)*dt;x+=vx*dt;const gy=(s?.boost>0?.05:0)+(s?.air>0?.10:0)+go*.010*sin(t*17);vy+=((gy-y)*190-vy*6.5)*dt;y+=vy*dt;z+=((s?.boost>0?-.05:0)-z)*min(1,dt*6)
   const q=clamp(1+y*1.5+sin(t*2.4)*.008,.86,1.16);b.position.set(clamp(x,-.10,.10)*.55,clamp(y,-.05,.12),z);b.rotation.z=-clamp(x,-.16,.16)*2.0;b.scale.set(1/Math.sqrt(q),q,1/Math.sqrt(q))},q=>{
   q.add('plastic',g,MOZZA,{far:true})})}
 // gocce di latte: poche in corsa, tante col turbo
 for(let i=0;i<6;i++){let ph=i/6,go=0;const a=i*2.4+.5,r=.47;mover(k,sin(a)*r,1.10,-1.34+cos(a)*r,0,0,0,(b,dt,t,s)=>{ph+=dt*1.7;if(ph>=1){ph-=1;go=s?.boost>0?1.25:abs(s?.turn||0)>.6&&abs(s?.v||0)>8?.75:0}const q=go*(ph<.1?ph*10:1-ph*.7);b.scale.setScalar(max(.0001,q));b.position.set(sin(a)*ph*.32,go*(1.15*ph-1.55*ph*ph),cos(a)*ph*.20-ph*.45)},q=>q.add('plastic',ball(.050,7),'#ffffff',{far:false}))}
 // --- FORCHETTA (destra) con un bocconcino infilzato; TIMBRO (sinistra) che approva col turbo --------------------------
 {let a=0,v=0;k.add('metal',rb(.12,.14,.12,.03),GUN,{p:[-.60,.74,-1.50],far:true});mover(k,-.62,.78,-1.50,0,0,.16,(b,dt,t,s)=>{v+=((-(s?.turn||0)*.10-a)*140-v*7)*dt;a+=v*dt;b.rotation.z=a},q=>{
  q.add('metal',pipe([[0,-.04,0],[0,.30,0],[0,.46,0]],t=>.030-.010*t,{n:4,rad:8}),STEEL,{far:true});q.add('metal',rb(.17,.10,.034,.016),STEEL,{p:[0,.49,0],far:true})
  for(const x of [-.066,-.022,.022,.066])q.add('metal',pipe([[x,.50,0],[x,.70,.006],[x,.89,0]],t=>.0155-.006*t,{n:3,rad:6}),STEEL,{far:true})
  q.add('plastic',ball(1,16),MOZZA,{p:[0,.675,0],s:[.135,.120,.130],far:true})})}
 {let y=0;k.add('plastic',rb(.30,.045,.26,.018),NOTTE,{p:[.64,.795,-1.50],far:true});k.add('metal',pipe([[.46,.735,-1.50],[.60,.78,-1.50]],.034,{n:1}),GUN)
  k.add('plastic',rb(.25,.030,.21,.010),'#fffdf6',{p:[.64,.830,-1.50]})
  mover(k,.64,.86,-1.50,0,0,0,(b,dt,t,s)=>{const g=s?.boost>0?abs(sin(t*11))*.20:.012;y+=(g-y)*min(1,dt*(s?.boost>0?26:8));b.position.y=y},q=>{
   q.add('rubber',rb(.21,.035,.17,.010,1),'#c8202c',{p:[0,.018,0],far:true});q.add('leather',rb(.23,.075,.19,.025),LEGNO,{p:[0,.072,0],far:true});q.add('leather',turn([[0,.09],[.050,.10,.02],[.034,.17,.03],[.040,.24,.03],[.078,.31,.03],[.060,.375,.03],[0,.390]],18),LEGNO,{far:true});q.add('gold',cyl(.046,.022,.006,16),ORO,{p:[0,.125,0]})})}
 // --- coda: cartello, scarichi, luci, targa --------------------------------------------------------------------------------
 const ex=exhaust(k,[[.28,.42,-1.20],[.33,.38,-1.50],[.36,.37,-1.72],[.37,.38,-1.92]],.084,{tip:ORO,rings:2})
 {const q=k.sub(0,.620,-1.760,0,PI,0);q.add('plastic',rb(1.02,.19,.06,.025),NOTTE,{far:true});q.add('plastic',plate(rrect(.93,.155,.02),.012,.003),'#fff',{p:[0,0,.034],zone:SIGN,far:true})}
 tail(k,.47,.455,-1.70,.052);rearPlate(k,c,.375,-1.80,0,.52)

 const paint=a=>{
  const zone=(z,g)=>{a.save();a.beginPath();a.rect(...z);a.clip();a.translate(z[0],z[1]);g(z[2],z[3]);a.restore()}
  const txt=(s,x,y,size,col,w)=>{a.save();a.font=`900 ${size}px ${FONT}`;a.fillStyle=col;a.textAlign='center';a.textBaseline='middle';const m=a.measureText(s).width;a.translate(x,y);a.scale(w&&m>w?w/m:1,1);a.fillText(s,0,0);a.restore()}
  const star=(q,x,y,r,col=ORO)=>{q.fillStyle=col;q.beginPath();for(let i=0;i<10;i++){const t=-PI/2+i*PI/5,s=i%2?r*.42:r;q.lineTo(x+cos(t)*s,y+sin(t)*s)}q.closePath();q.fill()}
  a.fillStyle=BLU;a.fillRect(...Z.paint)
  un.paint(a,p=>{const q=p.a;q.fillStyle=BLU;q.fillRect(-2,-9,4,12)
   for(const j of [-1,1]){p.stripe([[1.64,j*.36],[.46,j*.43],[-1.74,j*.45],[-1.74,j*.475],[.46,j*.455],[1.64,j*.385]],ORO);}
   p.top_(1.02,0,()=>{for(let i=0;i<12;i++){const t=i/12*2*PI;star(q,sin(t)*.215,-cos(t)*.215,.045)}q.fillStyle='#fff';q.font=`900 .20px ${FONT}`;q.textAlign='center';q.textBaseline='middle';q.fillText(c.n,0,.012)})})
  zone(FIANCO,(w,h)=>{a.fillStyle=MOZZA;a.fillRect(0,0,w,h);a.fillStyle='#4fa9ec';a.beginPath();a.moveTo(0,h);a.lineTo(0,h*.80);for(let x=0;x<=w;x+=8)a.lineTo(x,h*(.80+.05*sin(x*.05)));a.lineTo(w,h);a.fill();a.fillRect(0,0,w,14);txt('ANCORA FRESCA!',w/2,h*.44,82,BLU,w-44)})
  zone(SIGN,(w,h)=>{a.fillStyle=NOTTE;a.fillRect(0,0,w,h);a.strokeStyle=ORO;a.lineWidth=5;a.strokeRect(6,6,w-12,h-12);txt('APPROVATO DALLA COMMISSIONE',w/2,h*.54,56,'#fff',w-44)})
  zone(SOTTO,(w,h)=>{a.fillStyle=BLU;a.fillRect(0,0,w,h);for(let i=0;i<12;i++){const t=i/12*2*PI;star(a,w/2+sin(t)*96,h/2-cos(t)*96,20)}})
  zone(FLAG,(w,h)=>{a.fillStyle='#1d49c8';a.fillRect(0,0,w,h);for(let i=0;i<12;i++){const t=i/12*2*PI;star(a,w/2+sin(t)*58,h/2-cos(t)*58,13)}})
  zone(Z.bump,(w,h)=>{a.fillStyle='#0a1230';a.fillRect(0,0,w,h);txt('BRUXELLES',w*.5,h*.30,42,'#8fd0ff');txt('PAUSA PRANZO',w/2,h*.68,54,'#ffe08a',w-30)})
 }
 return {paint,plate:'PIETRO',exhausts:ex,wheels:{f:[.915,.41,.42,1.0],r:[.88,.50,.56,-1.0]},style:'lite',wheelKit:rim}
}
