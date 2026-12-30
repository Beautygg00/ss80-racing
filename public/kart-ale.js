// KART DI ALE, "The Leninist (with a PS5)" (scheda 6.7): trattore rosso del popolo. Muso con stemma d'oro, stella sul radiatore, ruote a ingranaggio,
// poltrona al posto del sedile; dietro il librone di Lenin appoggiato su una console bianca, falce a sinistra e martello a destra. Fronte +Z.
import {S,T,Kit,Z,geo,rb,pipe,turn,cyl,ball,ring,plate,rrect,circle,spring,bolt,loft,sculpt,unwrap,once,clamp,Q0} from './kart-kit.js'
import {CREAM,INK,STEEL,GUN,column,seat,rearPlate,axle,shock,lamp,exhaust,FONT} from './kart-chassis.js'
import {blade,head,GRIP,emblem,star} from './falce.js'
const {min,max,abs,sin,cos,PI,hypot}=Math
const GOLD='#ffc832',WOOD='#b9743a',PAGE='#fff1d0',SOFA='#7a2a1e'
const COVER=[1024,552,508,472],FLAG=[1540,712,250,176],SPINE=[1540,894,508,126],PURE=[1540,392,508,110],HOME=[1540,506,508,110]

// ruota: ingranaggio rosso con stella d'oro
function gearRim(r,w,_,k){const R=r*.56,h=w/2,ax=[0,0,-PI/2],f=[0,PI/2,0]
 k.add('gold',turn([[R*1.03,-h+.03],[R*.82,-h+.08,.02],[0,-h+.13]],16),'#2b2b35',{r:ax})
 k.add('gold',turn([[R*1.05,h-.055],[R*1.05,h-.012,.012],[R*.95,h-.010,.012],[R*.92,h-.09]],28),GOLD,{r:ax})
 k.add('plastic',turn([[R*.93,h-.11],[0,h-.10]],24),'#4a0509',{r:ax})
 const n=10,o=[];for(let i=0;i<n;i++)for(const [d,q] of [[-.30,.70],[-.20,.90],[.20,.90],[.30,.70]]){const a=(i+d)/n*2*PI;o.push([cos(a)*R*q,sin(a)*R*q])}
 k.add('paint',plate(o,.05,.010),'#d8161f',{p:[h-.055,0,0],r:f});k.add('gold',plate(star(R*.50),.035,.010),GOLD,{p:[h-.018,0,0],r:f})
 k.add('gold',ball(R*.12,8),CREAM,{p:[h+.004,0,0]})
}
// lama concava: plate() regge solo profili convessi
const scythe=(g,d,b)=>{const n=Q0.k<1?9:20,q=new T.ExtrudeGeometry(new T.Shape(blade(g,n).map(p=>new T.Vector2(...p))),{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelOffset:-b,bevelSegments:Q0.k<1?1:2});q.translate(0,0,-d/2+b);return q}
// attrezzi: bordo d'oro dietro, rosso davanti; manico di legno. Origine in fondo al manico
function sickle(q,C){q.add('plastic',pipe([[0,-.05,0],[0,.35,0],[0,.80,0]],t=>.036+.010*sin(t*PI),{n:6,rad:9}),WOOD,{far:true});q.add('gold',cyl(.052,.09,.012,14),GOLD,{p:[0,.80,0],far:true})
 const s=.86,b=q.sub(-.098*s,.80+.48*s,0,0,0,.64,s);b.add('gold',scythe(.024,.045,.008),GOLD,{far:true});b.add('paint',scythe(0,.085,.014),C,{far:true})}
function hammer(q,C){q.add('plastic',pipe([[0,-.05,0],[0,.5,0],[0,1.10,0]],t=>.036+.010*sin(t*PI),{n:6,rad:9}),WOOD,{far:true});q.add('gold',cyl(.056,.09,.012,14),GOLD,{p:[0,.98,0],far:true})
 const b=q.sub(0,1.14,0);b.add('paint',plate(head(),.24,.030),C,{far:true});for(const x of [-.17,.12])b.add('gold',plate(rrect(.045,.29,.02),.27,.012),GOLD,{p:[x,0,0]})}
// tela con onda, due facce diritte
const cloth=(w,h)=>once(`tela${w}`,()=>{const P=[],N=[],U=[],I=[],n=Q0.k<1?4:9,W=n+1
 for(let s=0;s<2;s++)for(let i=0;i<=n;i++)for(const y of [0,1]){const t=i/n,a=t*PI*1.9,z=.045*sin(a)*(.3+t)+(s?-.008:0),dz=.045*cos(a)*PI*1.9/w*(.3+t),l=hypot(dz,1),q=s?-1:1;P.push(t*w,y*h-t*.03,z);N.push(-dz/l*q,0,q/l);U.push(s?1-t:t,y)}
 for(let s=0;s<2;s++)for(let i=0;i<n;i++){const a=s*W*2+i*2;s?I.push(a,a+1,a+2,a+1,a+3,a+2):I.push(a,a+2,a+1,a+1,a+2,a+3)}return geo(P,N,U,I)})

export function garage(k,c,{mover}){
 const G=c.C
 // --- telaio a vista: pianale, longheroni, tubi rossi ------------------------------------
 k.add('plastic',rb(1.04,.07,2.2,.03),'#33171a',{p:[0,.262,-.20]})
 k.pair('metal',pipe([[.32,.36,1.42],[.48,.32,1.05],[.56,.31,.55],[.56,.31,-.5],[.48,.36,-.95],[.44,.42,-1.62]],.05,{n:16,rad:8}),STEEL)
 k.pair('paint',pipe([[.44,.62,1.12],[.60,.69,.62],[.645,.69,.15],[.645,.70,-.42],[.56,.86,-.84],[.50,.90,-1.02],[.52,.74,-1.60]],.045,{n:24,rad:8}),G)
 for(const z of [.46,-.40])k.pair('paint',pipe([[.56,.31,z],[.64,.50,z-.01],[.643,.69,z-.02]],.032,{n:4,rad:7}),G)
 for(const [x,y,z] of [[.645,.69,.44],[.645,.70,-.42],[.51,.89,-.99]])k.pair('metal',ball(.060,10),STEEL,{p:[x,y,z]})
 // --- muso da trattore: cofano rosso, striscia e stemma dipinti, rivetti d'oro ----------------------
 const f0=loft([[1.52,.36,.50,.12,.14],[1.38,.45,.52,.21,.20],[1.02,.50,.55,.29,.23],[.64,.47,.58,.32,.24],[.47,.42,.58,.31,.22]],3.6,{end:.09})
 const un=once('unAle',()=>unwrap(f0,.42,1.56,{U:1.1}))
 k.add('paint',sculpt('noseA',()=>({f:f0,box:[-.57,.22,.40,.57,1.0,1.58],h:.044,uv:un.uv})),'#fff')
 // radiatore con stella
 k.add('gold',plate(rrect(.44,.33,.07),.06,.018),GOLD,{p:[0,.53,1.50],far:true});k.add('plastic',plate(rrect(.37,.26,.05),.05,.008),'#2a0b0e',{p:[0,.53,1.515],far:true})
 for(let i=-3;i<=3;i++)k.add('metal',rb(.018,.24,.02,.006,1),STEEL,{p:[i*.05,.53,1.545],far:false})
 k.add('paint',plate(star(.145),.045,.014),'#ff2a22',{p:[0,.53,1.575],far:true})
 // tubo di scappamento da trattore, fuma col turbo
 k.add('metal',pipe([[.27,.70,.98],[.27,.93,.98],[.27,1.02,.95]],.040,{n:5,rad:9}),GUN,{far:true});k.add('gold',ring(.046,.012,16,6),GOLD,{p:[.27,.90,.98],r:[PI/2,0,0]})
 for(let i=0;i<3;i++){let ph=i/3,go=0;mover(k,.27,1.04,.95,0,0,0,(b,dt,t,s)=>{ph+=dt*1.7;if(ph>=1){ph-=1;go=s?.boost>0?1:.45}const q=go*min(1,ph*5)*(1-ph);b.scale.setScalar(max(.0001,q));b.position.set(ph*.12,ph*.42,-ph*.7)},q=>q.add('cloth',ball(.12,8),'#f1e6e2',{far:false}))}
 // --- faccia: fari gemelli, paraurti con motto, bandierine da auto diplomatica -------------------------
 for(const j of [-1,1])lamp(k,j*.345,.61,1.46,.135,{ring:GOLD,yaw:j*.07})
 {const q=k.sub(0,.325,1.70);q.add('paint',rb(1.30,.18,.09,.03),G,{far:true});q.add('plastic',plate(rrect(.92,.135,.015),.012,.003),'#fff',{p:[0,0,.048],zone:HOME,far:true});for(const j of [-1,1])q.add('gold',ball(.055,10),GOLD,{p:[j*.62,0,.035]})}
 k.pair('metal',pipe([[.34,.36,1.38],[.36,.33,1.67]],.042,{n:2}),GUN)
 for(const j of [-1,1]){k.add('gold',pipe([[j*.60,.38,1.70],[j*.60,.80,1.70]],.014,{n:1,rad:6}),GOLD,{far:true});k.add('gold',ball(.026,8),GOLD,{p:[j*.60,.82,1.70]})
  mover(k,j*.60,.61,1.70,0,0,0,(b,dt,t,s)=>{const w=min(1,abs(s?.v||0)/20);b.rotation.y=PI/2+j*.12+sin(t*(4+w*9)+j)*(.10+.12*w);b.scale.z=1+.35*sin(t*(5+w*11))},q=>q.add('cloth',cloth(.27,.185),'#fff',{zone:FLAG,far:true}))}
 // --- fianchi: lamiera rossa con motto, tondo col numero ------------------------------------
 for(const j of [-1,1]){const y=.50,z=.03
  k.add('gold',plate(rrect(.83,.33,.05),.030,.008),GOLD,{p:[j*.652,y,z],r:[0,j*PI/2,0]});k.add('plastic',plate(rrect(.785,.285,.035),.012,.003),'#fff',{p:[j*.675,y,z],r:[0,j*PI/2,0],zone:Z.side,far:true})
  k.add('plastic',plate(circle(.125),.028,.008),'#fff',{p:[j*.684,y,z],r:[0,j*PI/2,0],zone:Z.round})
  k.add('metal',pipe([[j*.56,.33,.42],[j*.74,.30,.34],[j*.765,.295,.0],[j*.74,.30,-.36],[j*.56,.33,-.44]],.040,{n:16,rad:8}),STEEL)}
 // --- posto guida: la poltrona della scheda ---------------------------------------------------------
 {const q=k.sub(0,.875,.470,-.25,PI,0);q.add('plastic',plate(rrect(.50,.20,.04),.08,.018),'#e9dfc4');q.add('glow',plate(rrect(.42,.125,.016),.012,.003),'#fff',{p:[0,.008,.042],zone:Z.bump})}
 column(k,.56,.93);seat(k,c,{w:.92,top:1.16,z:-.66,col:SOFA,trim:GOLD,h:.060})
 for(const j of [-1,1]){k.add('leather',rb(.17,.30,.56,.07),SOFA,{p:[j*.50,.68,-.36],far:true});k.add('leather',turn([[0,-.30],[.095,-.30,.03],[.10,.28,.04],[0,.30]],16),SOFA,{p:[j*.50,.84,-.36],r:[PI/2,0,0],far:true});k.add('gold',ball(.030,8),GOLD,{p:[j*.50,.84,-.055]})}
 // --- console bianca: due gusci, corpo nero, filo di luce blu ------------------------------------------
 {const q=k.sub(0,.60,-1.47);q.add('plastic',rb(.94,.13,.86,.04),'#16171f',{p:[0,.03,0],far:true})
  for(const [y,r] of [[-.055,.03],[.125,-.03]])q.add('plastic',rb(1.06,.045,.94,.02),'#f7f8fc',{p:[0,y,0],r:[r,0,0],far:true})
  for(const y of [-.022,.090])q.add('glow',rb(.90,.014,.012,.005,1),'#4aa8ff',{p:[0,y,-.436],far:true,pulse:()=>.7})
  q.add('glow',rb(.014,.05,.012,.004,1),'#ffffff',{p:[-.34,.035,-.436]});q.add('plastic',plate(rrect(.30,.018,.008),.012,.003),'#3a3d4a',{p:[.18,.035,-.434],r:[0,PI,0]})
  k.pair('metal',pipe([[.44,.36,-1.10],[.40,.53,-1.14]],.036,{n:1}),GUN);k.pair('metal',pipe([[.44,.38,-1.60],[.40,.53,-1.66]],.036,{n:1}),GUN)}
 // --- IL LIBRONE: in piedi, copertina verso chi insegue. Col turbo si apre e sfoglia ---------------------------
 const B=k.sub(0,.755,-1.30,.07),W=.80,H=.80,D=.30
 B.add('plastic',rb(W-.07,H-.07,D,.02),PAGE,{p:[0,H/2,-.02],far:true});for(let i=0;i<6;i++)B.add('plastic',rb(W-.062,.006,D-.03,.002,1),'#d9bf8c',{p:[0,H-.034,-.02],r:[0,0,0],far:false}),B.add('plastic',rb(.006,H-.10,.006,.002,1),'#d9bf8c',{p:[-(W/2-.033),H/2,-.13+i*.042],far:false})
 B.add('leather',rb(W,H,.045,.02),c.D,{p:[0,H/2,D/2],far:true});B.add('leather',rb(.05,H,D+.05,.022),c.D,{p:[W/2,H/2,-.02],far:true})
 for(const y of [.14,.66])B.add('gold',rb(.062,.030,D+.03,.01,1),GOLD,{p:[W/2,y,-.02]})
 const FL=[[.30,.09],[.62,.05],[.86,.02]] // due pagine e la copertina, incernierate a destra
 for(const [i,[g]] of FL.entries()){const cov=i===2;let a=0,v=0
  mover(B,W/2,0,-.02-D/2-(cov?.022:.004*i),0,0,0,(b,dt,t,s)=>{const on=s?.boost>0,go=on?g*(cov?.75:.62)+sin(t*(cov?13:19)+i*2)*.07:(s?.landed||0)*.12*(cov?1:0);v+=((go-a)*150-v*13)*dt;a=max(0,a+v*dt);b.rotation.y=-a},q=>{
   if(!cov){q.add('cloth',rb(W-.09,H-.09,.008,.003,1),i?'#fff8e4':PAGE,{p:[-(W/2),H/2,0],far:false});return}
   q.add('leather',rb(W,H,.045,.02),c.D,{p:[-W/2,H/2,0],far:true});q.add('plastic',plate(rrect(W-.05,H-.05,.025),.010,.003),'#fff',{p:[-W/2,H/2,-.025],r:[0,PI,0],zone:COVER,far:true})
   for(const [x,y] of [[.045,.045],[.045,H-.045],[W-.045,.045],[W-.045,H-.045]])q.add('gold',rb(.10,.10,.060,.018,1),GOLD,{p:[-x,y,0]})})}
 // cinghie che tengono il libro
 k.pair('rubber',pipe([[.45,.78,-1.20],[.42,1.10,-1.10],[.36,1.10,-1.02]],.018,{n:4,rad:5}),INK)
 // --- FALCE (sinistra) e MARTELLO (destra) nei portattrezzi ----------------------------------------------
 k.pair('metal',rb(.13,.15,.11,.03),GUN,{p:[.60,.62,-1.62],far:true});k.pair('metal',pipe([[.46,.50,-1.62],[.60,.55,-1.62]],.034,{n:1}),GUN)
 for(const j of [1,-1]){let a=0,v=0;mover(k,j*.60,.66,-1.62,0,0,-j*.20,(b,dt,t,s)=>{v+=((-(s?.turn||0)*.10-a)*140-v*7)*dt;a+=v*dt;b.rotation.z=-j*.20+a+sin(t*31+j)*.006*min(1,(s?.v||0)/12);b.rotation.x=s?.boost>0?-.10:0},q=>{const o=q.sub(0,0,0,0,j>0?PI:0,0,.92);j>0?sickle(o,'#ee1f26'):hammer(o,'#ee1f26')})}
 // --- targa col motto dietro ------------------------------------------------------------------------------
 {const q=k.sub(0,.475,-1.955,0,PI,0);q.add('paint',rb(1.08,.15,.05,.02),G,{far:true});q.add('plastic',plate(rrect(.92,.125,.015),.012,.003),'#fff',{p:[0,0,.028],zone:PURE,far:true})}
 // --- meccanica, luci, scarichi, targa ----------------------------------------------------------------
 axle(k,1.0,.46,.40,.70,{r:.05});k.add('metal',pipe([[-.64,.54,-1],[.64,.54,-1]],.06,{n:2}),STEEL);shock(k,[.44,.80,.90],[.64,.54,.98],'#ffc21a')
 const ex=exhaust(k,[[.40,.40,-1.05],[.42,.38,-1.40],[.44,.36,-1.70],[.45,.37,-1.92]],.078,{tip:GOLD,body:STEEL,rings:2})
 for(const [x,r,col] of [[.62,.056,'#ff2a1c'],[-.62,.056,'#ff2a1c']]){k.add('metal',turn([[r*.7,-.05],[r*1.3,-.05,.01],[r*1.3,.02,.014],[r*.98,.03,.008],[r*.98,.01]],16),STEEL,{p:[x,.555,-1.90],r:[-PI/2,0,0]});k.add('glow',turn([[r*.98,0],[r*.9,.035,.02],[0,.05]],16),col,{p:[x,.555,-1.90],r:[-PI/2,0,0],far:true})}
 k.pair('metal',pipe([[.44,.42,-1.60],[.60,.50,-1.72],[.62,.555,-1.86]],.028,{n:5}),GUN)
 rearPlate(k,c,.315,-1.93,0,.60);k.pair('metal',pipe([[.22,.50,-1.80],[.22,.36,-1.90]],.026,{n:1}),GUN)

 const paint=a=>{
  const zone=(z,g)=>{a.save();a.beginPath();a.rect(...z);a.clip();a.translate(z[0],z[1]);g(z[2],z[3]);a.restore()}
  const txt=(s,x,y,size,col,w,it='',sy=1)=>{a.save();a.font=`${it} 900 ${size}px ${FONT}`;a.fillStyle=col;a.textAlign='center';a.textBaseline='middle';const m=a.measureText(s).width;a.translate(x,y);a.scale(w&&m>w?w/m:1,sy);a.fillText(s,0,0);a.restore()}
  un.paint(a,p=>{const q=p.a
   for(const j of [-1,1]){p.stripe([[1.54,j*.37],[.44,j*.37],[.44,j*.42],[1.54,j*.42]],GOLD)
    p.side(j,1.10,un.top(1.10)-.70,()=>emblem(q,0,0,.115,GOLD))}
   p.top_(.98,0,()=>emblem(q,0,0,.24,GOLD))})
  zone(Z.side,(w,h)=>{a.fillStyle=c.C;a.fillRect(0,0,w,h);a.strokeStyle=GOLD;a.lineWidth=8;a.strokeRect(14,14,w-28,h-28);txt('RED',w*.18,h*.52,96,GOLD,w*.25,'',1.25);txt('RISE!',w*.82,h*.52,96,'#fff3d6',w*.26,'',1.25)})
  zone(Z.bump,(w,h)=>{a.fillStyle='#120406';a.fillRect(0,0,w,h);txt('PAUSA',w*.5,h*.34,50,'#ff5a4a');txt('LA RIVOLUZIONE È IN CARICAMENTO',w*.5,h*.72,34,'#ffe7a8',w-40)})
  zone(COVER,(w,h)=>{a.fillStyle='#b80f1a';a.fillRect(0,0,w,h);a.strokeStyle=GOLD;a.lineWidth=9;a.strokeRect(20,20,w-40,h-40);a.lineWidth=3;a.strokeRect(34,34,w-68,h-68);txt('LENIN',w/2,h*.185,104,GOLD,w-110,'',1.05);emblem(a,w/2,h*.545,h*.215,GOLD);txt('OPERE COMPLETE',w/2,h*.845,44,'#fff3d6',w-110)})
  zone(FLAG,(w,h)=>{a.fillStyle='#d8141d';a.fillRect(0,0,w,h);emblem(a,w*.5,h*.5,h*.36,GOLD)})
  for(const [z,t] of [[PURE,'LA STRADA È DI TUTTI'],[HOME,'TRATTORE DEL POPOLO']])zone(z,(w,h)=>{a.fillStyle='#fff3d6';a.fillRect(0,0,w,h);a.strokeStyle=c.D;a.lineWidth=7;a.strokeRect(7,7,w-14,h-14);txt(t,w/2,h*.54,64,'#a50d17',w-44)})
 }
 return {paint,plate:'CCC 17',exhausts:ex,wheels:{f:[.905,.46,.42,1.0],r:[.88,.54,.54,-1.0]},style:'lite',wheelKit:gearRim}
}
