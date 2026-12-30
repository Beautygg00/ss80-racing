// KART DI ANDRE, "The Photographer" (scheda 6.5): l'espresso. Locomotiva arancione con caldaia, fanale, cacciapietre e bielle che girano;
// fiancate da tram coi finestrini accesi, dietro la macchina fotografica gigante col flash, treppiede a sinistra e drone in volo a destra. Fronte +Z.
import {Z,rb,pipe,turn,cyl,ball,ring,plate,rrect,circle,bolt,once,clamp,Q0} from './kart-kit.js'
import {CREAM,INK,STEEL,GUN,column,seat,rearPlate,axle,lamp,exhaust,FONT} from './kart-chassis.js'
import {PROPS} from './kart-props.js'
const {min,max,abs,sin,cos,asin,PI}=Math
const NAVY='#17324d',BRASS='#ffc648',GLOWW='#ffe9a0'
const TRAM=[1024,552,508,250],SIGN=[1024,812,508,100],PURE=[1540,712,508,110],NOSE=[1540,830,190,190]

// ruota da locomotiva: razze piene, cerchio crema, contrappeso e perno
function locoRim(r,w,_,k){const R=r*.60,h=w/2,ax=[0,0,-PI/2]
 k.add('gold',turn([[R*1.03,-h+.03],[R*.82,-h+.08,.02],[0,-h+.13]],16),'#2b2b35',{r:ax})
 k.add('plastic',turn([[R*1.04,h-.055],[R*1.04,h-.012,.012],[R*.90,h-.010,.012],[R*.87,h-.09]],28),CREAM,{r:ax})
 k.add('plastic',turn([[R*.88,h-.12],[0,h-.11]],22),'#0c1c2c',{r:ax})
 for(let i=0;i<10;i++){const a=i/10*2*PI;k.add('paint',pipe([[h-.065,cos(a)*R*.14,sin(a)*R*.14],[h-.065,cos(a)*R*.90,sin(a)*R*.90]],R*.052,{n:1,rad:6}),'#ff7a1a')}
 k.add('paint',plate(Array.from({length:9},(_,i)=>{const a=-.55+i/8*1.1;return [sin(a)*R*.86,cos(a)*R*.86]}),.05,.010),'#ff7a1a',{p:[h-.05,0,0],r:[PI,PI/2,0]})
 k.add('gold',turn([[R*.26,h-.10],[R*.26,h-.02,.014],[R*.14,h+.006,.012],[0,h+.008]],16),BRASS,{r:ax})
}
const beam=(k,x,y,z,w,h,d,col)=>k.add('paint',rb(w,h,d,.03),col,{p:[x,y,z],far:true})

export function espresso(k,c,{mover}){
 const G=c.C,F=[PI/2,0,0]
 // --- telaio ferroviario ------------------------------------------------------------------------
 beam(k,0,.30,-.12,1.02,.11,2.9,NAVY);k.pair('metal',pipe([[.51,.37,1.30],[.51,.37,-1.60]],.030,{n:1}),STEEL)
 // --- caldaia: cilindro con fasce d'ottone, porta tonda col numero -----------------------------------
 const B=[0,.60,.42]
 k.add('paint',turn([[0,0],[.325,0,.02],[.335,.40],[.335,.86,.03],[.31,.90,.02],[.30,.96,.03],[0,.985]],36),G,{p:B,r:F,far:true})
 for(const d of [.10,.44,.80])k.add('gold',turn([[.330,d-.022],[.350,d-.022,.008],[.350,d+.022,.008],[.330,d+.022]],36),BRASS,{p:B,r:F,far:d>.5})
 k.add('plastic',turn([[0,.96],[.262,.965,.01],[.262,1.005,.018],[0,1.03]],32),NAVY,{p:B,r:F,far:true});k.add('gold',ring(.262,.018,32,7),BRASS,{p:[0,.60,1.425],far:true})
 k.add('plastic',plate(circle(.165),.03,.010),'#fff',{p:[0,.60,1.452],zone:NOSE,far:true});for(let i=0;i<8;i++){const a=i*PI/4+.39;k.add('gold',ball(.017,6),BRASS,{p:[cos(a)*.222,.60+sin(a)*.222,1.440]})}
 // fanale sopra, ciminiera, duomo, campana
 k.add('metal',cyl(.05,.08,.01,12),GUN,{p:[0,.945,1.27]});lamp(k,0,1.045,1.30,.112,{ring:BRASS})
 k.add('plastic',turn([[0,.86],[.085,.86],[.075,.90,.03],[.072,1.08,.02],[.125,1.20,.02],[.130,1.235,.012],[.095,1.235,.01],[.09,1.18]],22),NAVY,{p:[0,0,1.06],far:true});k.add('gold',ring(.122,.014,22,6),BRASS,{p:[0,1.20,1.06],r:F})
 k.add('gold',turn([[.115,.88],[.105,.92,.03],[.085,1.0,.05],[0,1.025]],20),BRASS,{p:[0,0,.80],far:true})
 for(let i=0;i<4;i++){let ph=i/4,go=0;mover(k,0,1.26,1.06,0,0,0,(b,dt,t,s)=>{ph+=dt*(1.0+min(1.4,abs(s?.v||0)/18));if(ph>=1){ph-=1;go=s?.boost>0?1.6:.85}const q=max(0,go*min(1,ph*5)*(1-ph));b.scale.setScalar(max(.0001,q));b.position.set(ph*.95+sin(i*2+t)*.04,ph*.62,-ph*.55)},q=>q.add('cloth',ball(.125,8),'#fbf6ee',{far:i<2}))}
 // cacciapietre a ventaglio e respingenti
 beam(k,0,.40,1.50,1.16,.15,.10,'#d8342a')
 for(let i=-4;i<=4;i++)k.add('paint',pipe([[i*.115,.36,1.55],[i*.128,.17,1.82-abs(i)*.040]],.027,{n:1,rad:7}),i%2?CREAM:'#d8342a',{far:true});k.add('metal',pipe([-4,-2,0,2,4].map(i=>[i*.130,.165,1.825-abs(i)*.040]),.030,{n:10,rad:7}),STEEL,{far:true})
 k.pair('metal',turn([[0,0],[.045,0],[.045,.10],[.095,.11,.01],[.095,.145,.015],[0,.155]],18),STEEL,{p:[.43,.42,1.54],r:F})
 // --- fiancate da tram: finestrini accesi e numero di linea ------------------------------------------------
 for(const j of [-1,1]){k.add('paint',rb(.10,.36,1.02,.04),G,{p:[j*.605,.56,-.06],far:true});k.add('plastic',plate(rrect(.94,.31,.03),.012,.003),'#fff',{p:[j*.659,.565,-.06],r:[0,j*PI/2,0],zone:TRAM,far:true})
  k.add('gold',pipe([[j*.625,.755,-.54],[j*.625,.755,.42]],.022,{n:1,rad:8}),BRASS,{far:true});k.add('metal',rb(.17,.035,.80,.012),GUN,{p:[j*.70,.335,-.04]})}
 // --- posto guida ----------------------------------------------------------------------------------------------
 {const q=k.sub(0,.905,.445,-.25,PI,0);q.add('plastic',plate(rrect(.52,.20,.09),.08,.018),NAVY);q.add('glow',plate(rrect(.42,.125,.016),.012,.003),'#fff',{p:[0,.008,.042],zone:Z.bump})}
 column(k,.56,.95);seat(k,c,{w:.88,top:1.12,z:-.66,col:NAVY,trim:CREAM,h:.060})
 // --- assi e bielle: cilindro a meta' fianco, asta che segue la ruota posteriore ------------------------------------
 axle(k,1.0,.44,.40,.70,{r:.055});axle(k,-1.0,.50,.40,.64,{r:.065})
 for(const j of [-1,1]){const R=.175,L=.86,X=1.135;let a=j>0?0:PI/2
  k.add('metal',cyl(.090,.34,.016,18),STEEL,{p:[j*1.02,.50,.30],r:F,far:true});for(const z of [.12,.48])k.add('gold',cyl(.102,.035,.008,18),BRASS,{p:[j*1.02,.50,z],r:F});k.add('metal',pipe([[j*.52,.44,.30],[j*.98,.48,.30]],.040,{n:1}),GUN)
  mover(k,j*X,.50,-1.0,0,0,0,(b,dt,t,s)=>{a=(a+(s?.v||0)*dt/(.50*.68))%(2*PI);b.position.set(0,cos(a)*R,sin(a)*R);b.rotation.x=asin(cos(a)*R/L)},q=>{q.add('metal',rb(.045,.075,L,.02),STEEL,{p:[0,0,L/2],far:true});q.add('paint',rb(.050,.030,L-.18,.008,1),'#d8342a',{p:[0,0,L/2]});for(const z of [0,L])q.add('gold',cyl(.062,.075,.012,16),BRASS,{p:[0,0,z],r:[0,0,PI/2],far:true})})
  mover(k,j*X,.50,-1.0+L,0,0,0,(b,dt,t,s)=>{b.position.set(0,0,sin(a)*R+Math.sqrt(L*L-(cos(a)*R)**2)-L)},q=>q.add('metal',pipe([[0,0,0],[-j*.115,0,.10],[-j*.115,0,.40]],.026,{n:4,rad:7}),STEEL,{far:true}))}
 // --- coda: pianale, tabella della linea illuminata, fanalini -------------------------------------------------------------
 beam(k,0,.66,-1.36,1.02,.10,.80,G);k.add('gold',pipe([[-.51,.72,-1.76],[.51,.72,-1.76]],.018,{n:1,rad:7}),BRASS);beam(k,0,.53,-1.70,1.06,.20,.09,NAVY)
 {const q=k.sub(0,.53,-1.750,0,PI,0);q.add('glow',plate(rrect(.80,.150,.02),.012,.003),'#fff',{zone:SIGN,far:true})}
 for(const j of [-1,1]){k.add('metal',turn([[.05,-.04],[.085,-.04,.01],[.085,.03,.012],[.064,.036,.008],[.064,.01]],18),BRASS,{p:[j*.475,.53,-1.755],r:[-PI/2,0,0]});k.add('glow',turn([[.064,0],[.056,.04,.02],[0,.055]],14),'#ff2a1c',{p:[j*.475,.53,-1.755],r:[-PI/2,0,0],far:true})}
 const ex=exhaust(k,[[.30,.40,-1.20],[.33,.36,-1.50],[.35,.35,-1.72],[.36,.36,-1.90]],.080,{tip:BRASS,rings:2});rearPlate(k,c,.345,-1.80,0,.52)
 // --- LA MACCHINA FOTOGRAFICA, obiettivo verso chi insegue; il flash scatta col turbo ----------------------------------------
 const C=k.sub(0,.725,-1.42,0,0,0,1.24),art=PROPS.fotocamera(C,c)
 mover(C,-.27,.445,-.10,0,0,0,(b,dt,t,s)=>{const f=s?.boost>0?max(0,1-(t*2.2%1)*3.2):0;b.scale.setScalar(max(.0001,f));b.rotation.z=t*2},q=>{for(let i=0;i<4;i++)q.add('glow',pipe([[cos(i*PI/4)*-.30,sin(i*PI/4)*-.30,0],[0,0,-.02],[cos(i*PI/4)*.30,sin(i*PI/4)*.30,0]],t=>.004+.045*sin(t*PI)**3,{n:8,rad:5}),'#fffbe0',{far:i<2})})
 // --- TREPPIEDE (sinistra), chiuso e legato -------------------------------------------------------------------------------------
 {let a=0,v=0;k.add('metal',rb(.13,.14,.12,.03),GUN,{p:[.60,.66,-1.50],far:true});mover(k,.60,.70,-1.50,0,0,-.16,(b,dt,t,s)=>{v+=((-(s?.turn||0)*.09-a)*140-v*7)*dt;a+=v*dt;b.rotation.z=a},q=>{
  for(let i=0;i<3;i++){const w=i/3*2*PI+.5,x=cos(w)*.055,z=sin(w)*.055;q.add('plastic',pipe([[x*1.3,-.02,z*1.3],[x,.50,z]],.026,{n:1,rad:7}),INK,{far:true});q.add('metal',pipe([[x,.46,z],[x*.7,.86,z*.7]],.020,{n:1,rad:7}),STEEL,{far:true});q.add('paint',cyl(.036,.05,.01,10),'#d8342a',{p:[x,.49,z]})}
  q.add('plastic',ball(.062,12),INK,{p:[0,.90,0],far:true});q.add('metal',pipe([[0,.90,0],[.02,.90,-.20]],.016,{n:1,rad:6}),STEEL);q.add('paint',rb(.17,.045,.13,.014),G,{p:[0,.965,0],far:true})})}
 // --- DRONE (destra): vola accanto, si inclina in curva, eliche sempre in moto ---------------------------------------------------
 {const st={x:0,y:0,r:0};const fly=(b,dt,t,s)=>{const q=min(1,dt*5);st.x+=((-(s?.turn||0)*.10)-st.x)*q;st.r+=((-(s?.turn||0)*.35)-st.r)*q;st.y=sin(t*2.6)*.045+(s?.boost>0?.10:0);b.position.set(st.x,st.y,sin(t*1.7)*.03);b.rotation.set(-min(.28,abs(s?.v||0)*.010)*-1,0,st.r+sin(t*2.1)*.05)}
  mover(k,-.74,1.30,-1.44,0,0,0,fly,q=>{q.add('plastic',ball(1,16),'#f4f6fa',{s:[.120,.062,.155],far:true});q.add('paint',ball(1,12),G,{p:[0,.026,0],s:[.085,.048,.115],far:true})
   for(const [x,z] of [[1,1],[-1,1],[1,-1],[-1,-1]]){q.add('plastic',pipe([[x*.07,.0,z*.07],[x*.215,.030,z*.195]],.017,{n:2,rad:6}),INK,{far:true});q.add('metal',cyl(.030,.055,.008,10),GUN,{p:[x*.215,.045,z*.195]});q.add('paint',ring(.128,.011,20,5),z>0?'#d8342a':NAVY,{p:[x*.215,.066,z*.195],r:F,far:true})}
   q.add('plastic',ball(.045,12),INK,{p:[0,-.065,-.09]});q.add('eye',ball(.026,10),'#274a7c',{p:[0,-.068,-.125]});for(const x of [-1,1])q.add('glow',ball(.014,6),x>0?'#ff3a2a':'#4dff8a',{p:[x*.09,.012,-.115],far:true})})
  for(const [i,[x,z]] of [[1,1],[-1,1],[1,-1],[-1,-1]].entries())mover(k,-.74,1.30,-1.44,0,0,0,(b,dt,t,s)=>{fly(b,0,t,s);b.updateMatrix()},q=>{const p=q.sub(x*.215,.078,z*.195,0,i*.8,0);for(const a of [0,PI/2])p.add('glass',plate(rrect(.225,.030,.012),.006,.002),'#dfe8f2',{r:[PI/2,0,a]})})}

 const paint=a=>{
  const zone=(z,g)=>{a.save();a.beginPath();a.rect(...z);a.clip();a.translate(z[0],z[1]);g(z[2],z[3]);a.restore()}
  const txt=(s,x,y,size,col,w,it='')=>{a.save();a.font=`${it} 900 ${size}px ${FONT}`;a.fillStyle=col;a.textAlign='center';a.textBaseline='middle';const m=a.measureText(s).width;a.translate(x,y);a.scale(w&&m>w?w/m:1,1);a.fillText(s,0,0);a.restore()}
  zone(TRAM,(w,h)=>{a.fillStyle=G;a.fillRect(0,0,w,h);a.fillStyle=CREAM;a.fillRect(0,0,w,h*.56);a.fillStyle=NAVY;a.fillRect(0,h*.56,w,8);a.fillRect(0,h-16,w,8)
   for(let i=0;i<5;i++){const x=16+i*98;a.fillStyle=NAVY;a.beginPath();a.roundRect(x,14,86,h*.44,12);a.fill();const g=a.createLinearGradient(0,20,0,h*.5);g.addColorStop(0,'#fff3b8');g.addColorStop(1,'#ffc85a');a.fillStyle=g;a.beginPath();a.roundRect(x+7,21,72,h*.44-14,8);a.fill();a.fillStyle='#7a4a1a';if(i%2===0){a.beginPath();a.arc(x+43,h*.30,15,0,7);a.fill();a.beginPath();a.ellipse(x+43,h*.47,25,18,0,PI,0);a.fill()}}
   txt('ESPRESSO SS80',w/2,h*.745,54,'#fff',w-60,'italic')})
  zone(SIGN,(w,h)=>{a.fillStyle='#120d06';a.fillRect(0,0,w,h);txt('35  SANTA SOFIA',w/2,h*.54,66,'#ffb52e',w-36)})
  zone(NOSE,(w,h)=>{a.fillStyle=CREAM;a.fillRect(0,0,w,h);a.strokeStyle='#d8342a';a.lineWidth=12;a.beginPath();a.arc(w/2,h/2,w*.41,0,7);a.stroke();txt('35',w/2,h*.53,104,NAVY,w*.66)})
  zone(Z.bump,(w,h)=>{a.fillStyle='#0a1622';a.fillRect(0,0,w,h);txt('PROSSIMA FERMATA',w/2,h*.30,40,'#8fd8ff');txt('IL TRAGUARDO',w/2,h*.68,52,'#ffe9a0')})
  art?.(a)
 }
 return {paint,plate:'ANDRE',exhausts:ex,wheels:{f:[.90,.44,.38,1.0],r:[.90,.50,.44,-1.0]},style:'lite',wheelKit:locoRim}
}
