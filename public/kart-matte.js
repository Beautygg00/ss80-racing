// KART DI MATTE, "The Enlightened" (scheda 6.8): fisica e colori. Muso con la lampadina dell'illuminazione, pila di libri di fisica,
// valigia piena di adesivi, e dietro la boccetta col contagocce dentro un atomo che gira. Fronte +Z.
import {S,Z,rb,pipe,turn,cyl,ball,ring,plate,rrect,circle,loft,sculpt,unwrap,once,clamp,well} from './kart-kit.js'
import {INK,STEEL,GUN,column,seat,rearPlate,axle,shock,lamp,exhaust,tail,FONT} from './kart-chassis.js'
const {min,max,abs,sin,cos,PI}=Math
const ROSA='#ef3f98',VIOLA='#5b1f8f',ACQUA='#2fe0c4',GIALLO='#ffd23f',PANNA='#fff4dc',AMBRA='#a8480f',ARCO=['#ff3f98','#ff8a2a','#ffd23f','#35d8a8','#3f8cf0','#8a48e0']
const FIANCO=[1024,552,508,200],SIGN=[1024,756,508,100],ETI=[1540,392,500,150],LIBRO=[1540,546,500,80],SOTTO=[1540,712,250,250],VALI=[1798,712,240,250]

// ruota: fiore a otto petali su un piatto viola
function rim(r,w,_,k){const R=r*.60,h=w/2,ax=[0,0,-PI/2]
 k.add('gold',turn([[R*1.03,-h+.03],[R*.82,-h+.08,.02],[0,-h+.13]],16),'#2b2b35',{r:ax})
 k.add('plastic',turn([[R*1.04,h-.055],[R*1.04,h-.012,.012],[R*.92,h-.010,.012],[R*.89,h-.09]],28),PANNA,{r:ax})
 k.add('paint',turn([[R*.90,h-.10],[R*.80,h-.060,.014],[0,h-.050]],28),VIOLA,{r:ax})
 for(let i=0;i<8;i++){const a=i/8*2*PI;k.add('plastic',ball(1,8),ARCO[i%6],{p:[h-.040,cos(a)*R*.52,sin(a)*R*.52],s:[.035,R*.19,R*.19],far:i%2===0})}
 k.add('plastic',ball(1,12),GIALLO,{p:[h-.030,0,0],s:[.065,R*.24,R*.24]})
}

export function fisica(k,c,{mover}){
 // --- scafo: tondo e panciuto, come un furgoncino ----------------------------------------------------------
 const st=[[1.56,.34,.54,.17,.19],[1.42,.44,.56,.27,.24],[1.02,.51,.58,.34,.28],[.42,.54,.58,.36,.28],[-.3,.565,.57,.37,.28],[-.95,.50,.57,.33,.27],[-1.45,.46,.56,.22,.23],[-1.72,.40,.55,.17,.18]]
 const f0=loft(st,2.5,{end:.18}),W=well(-.17,.43,.60,.50),un=once('unMatte',()=>unwrap(f0,-1.74,1.60,{U:1.2,inside:W})),f=S.cut(f0,W,.03)
 k.add('paint',sculpt('scafoM',()=>({f,box:[-.64,.18,-1.80,.64,1.0,1.70],h:.052,uv:un.uv})),'#fff')
 k.add('plastic',rb(.78,.06,1.08,.028),INK,{p:[0,.52,-.17]})
 for(const j of [-1,1])lamp(k,j*.300,.600,1.470,.118,{ring:PANNA,yaw:j*.22})
 k.add('leather',pipe([[-.60,.34,1.34],[-.52,.33,1.56],[-.26,.325,1.69],[0,.322,1.72],[.26,.325,1.69],[.52,.33,1.56],[.60,.34,1.34]],.080,{n:22,rad:12}),PANNA,{far:true})
 for(const [i,x] of [-.42,-.21,0,.21,.42].entries())k.add('leather',ring(.082,.013,16,6),ARCO[i],{p:[x,.325,1.717-.55*x*x],r:[0,PI/2+Math.atan(1.1*x),0]})
 // lampadina: si accende davvero col turbo (si gonfia l'alone)
 {const q=k.sub(0,.905,1.06,.16,0,0);q.add('gold',turn([[0,-.03],[.085,-.03,.01],[.075,.03,.01],[.062,.045]],18),'#ffce3a');for(const y of [.055,.080,.105])q.add('metal',ring(.056,.012,16,6),STEEL,{p:[0,y,0],r:[PI/2,0,0]})
  q.add('glow',turn([[.048,.11],[.060,.145,.03],[.128,.235,.06],[.118,.335,.06],[.055,.385,.05],[0,.392]],22),'#fff1a0',{far:true})
  let g=0;mover(k,0,1.150,1.10,0,0,0,(b,dt,t,s)=>{const w=s?.boost>0?1:.0;g+=(w-g)*min(1,dt*9);b.rotation.y=t*1.3;b.scale.setScalar(max(.001,.80+.16*sin(t*3)+.55*g))},q=>{for(let i=0;i<8;i++){const a=i/8*2*PI;q.add('glow',pipe([[cos(a)*.205,sin(a)*.205,0],[cos(a)*.275,sin(a)*.275,0]],.017,{n:1,rad:6}),GIALLO)}})}
 // --- posto guida ---------------------------------------------------------------------------------------
 {const q=k.sub(0,.885,.470,-.25,PI,0);q.add('plastic',plate(rrect(.52,.20,.06),.08,.018),VIOLA);q.add('glow',plate(rrect(.42,.125,.016),.012,.003),'#fff',{p:[0,.008,.042],zone:Z.bump})}
 column(k,.52,.96);seat(k,c,{w:.84,top:1.12,z:-.64,col:'#7a3fc4',trim:ACQUA})
 axle(k,1.0,.41,.40,.70,{r:.05});k.pair('metal',pipe([[.40,.66,1.10],[.69,.52,1.01]],.026,{n:2}),GUN);shock(k,[.42,.78,.86],[.655,.50,.98],ACQUA);axle(k,-1.0,.50,.42,.62,{r:.07})
 // --- fiancate: tavola a onde con la scritta e pulsanti colorati che ballano a tempo -------------------------
 for(const j of [-1,1]){k.add('plastic',rb(.20,.24,.98,.09,3),PANNA,{p:[j*.675,.43,-.02],far:true});k.add('plastic',plate(rrect(.88,.200,.06),.012,.003),'#fff',{p:[j*.781,.43,-.02],r:[0,j*PI/2,0],zone:FIANCO,far:true})
  for(let i=0;i<6;i++)mover(k,j*.675,.565,-.38+i*.145,0,0,0,(b,dt,t,s)=>{const v=min(1,abs(s?.v||0)/22);b.scale.y=.35+(.45+v*.9+(s?.boost>0?.9:0))*abs(sin(t*(5+v*5)+i*1.1))},q=>q.add('glow',rb(.115,.10,.095,.028),ARCO[i],{p:[0,.05,0],far:i%2===0}))}
 // --- BOCCETTA col contagocce, al centro dell'atomo -------------------------------------------------------------
 k.add('metal',rb(.98,.07,.80,.03),GUN,{p:[0,.735,-1.36],far:true});k.add('plastic',turn([[0,.76],[.40,.76,.02],[.36,.83,.02],[0,.83]],30),VIOLA,{p:[0,0,-1.36],far:true})
 {let x=0,vx=0,z=0,vz=0,sq=0;mover(k,0,.83,-1.36,0,0,0,(b,dt,t,s)=>{vx+=(((s?.turn||0)*.10+(s?.drift?.dir||0)*.05-x)*130-vx*6)*dt;x+=vx*dt;vz+=(((s?.boost>0?-.10:0)-z)*130-vz*7)*dt;z+=vz*dt;b.rotation.set(z,0,clamp(x,-.16,.16)+sin(t*31)*.004*min(1,abs(s?.v||0)/20))},q=>{
   q.add('paint',turn([[0,0],[.285,0,.05],[.300,.05,.03],[.300,.46,.10],[.150,.575,.05],[.130,.66]],32),AMBRA,{far:true})
   for(let i=-3;i<=3;i++){const a=PI+i*.30;q.add('plastic',plate(rrect(.092,.300,.002,1),.012,.002),'#fff',{p:[sin(a)*.302,.245,cos(a)*.302],r:[0,a,0],zone:[ETI[0]+(i+3)*ETI[2]/7,ETI[1],ETI[2]/7,ETI[3]],far:true})}
   for(let i=-1;i<=1;i++)q.add('plastic',pipe([[.21+i*.03,.10,.235-i*.03],[.21+i*.03,.40,.235-i*.03]],.010,{n:1,rad:5}),'#e08a3a')
   q.add('plastic',turn([[.150,.62],[.175,.63,.012],[.175,.74,.02],[.12,.765]],26),PANNA,{far:true});for(let i=0;i<14;i++){const a=i/14*2*PI;q.add('plastic',pipe([[sin(a)*.176,.645,cos(a)*.176],[sin(a)*.176,.725,cos(a)*.176]],.009,{n:1,rad:4}),'#e6d5b0',{far:false})}})
  // pompetta di gomma: si strizza col turbo e sputa gocce di tutti i colori
  mover(k,0,1.585,-1.36,0,0,0,(b,dt,t,s)=>{const w=s?.boost>0?.5+.5*sin(t*17):0;sq+=(w-sq)*min(1,dt*24);b.scale.set(1-.24*sq,1+.10*sq,1-.24*sq);b.rotation.z=clamp(x,-.16,.16)*1.4;b.position.set(-clamp(x,-.16,.16)*.74,0,z*.74)},q=>q.add('rubber',turn([[.105,0],[.120,.02,.02],[.112,.08,.03],[.150,.17,.05],[.130,.29,.06],[0,.325]],24),ROSA,{far:true}))
  for(let i=0;i<8;i++){let ph=i/8,go=0;const a=i*2.4;mover(k,0,1.80,-1.40,0,0,0,(b,dt,t,s)=>{ph+=dt*1.5;if(ph>=1){ph-=1;go=s?.boost>0?1.2:0}const g=go*(ph<.1?ph*10:1-ph*.8);b.scale.setScalar(max(.0001,g));b.position.set(sin(a)*ph*.55,go*(1.2*ph-1.7*ph*ph),cos(a)*ph*.25-ph*.7)},q=>q.add('plastic',ball(.052,7),ARCO[i%6],{far:false}))}
 }
 // atomo: tre orbite attorno alla boccetta, un elettrone per orbita
 for(let i=0;i<3;i++){const tilt=[.10,PI/3,-PI/3][i],sp=[2.2,-2.7,3.1][i],R=.56;let a=i*2,V=1
  mover(k,0,1.16,-1.36,0,0,tilt,(b,dt,t,s)=>{V+=((s?.boost>0?3.4:1+abs(s?.v||0)/22)-V)*min(1,dt*4);a+=dt*sp*V;b.rotation.y=a},q=>{q.add('metal',ring(R,.013,44,6),STEEL,{r:[PI/2,0,0],far:true});q.add('plastic',ball(1,14),[ACQUA,GIALLO,ROSA][i],{p:[R,0,0],s:.066,far:true})})}
 // --- LIBRI DI FISICA (sinistra) e VALIGIA (destra) -----------------------------------------------------------------
 {const col=['#2456c8','#c8283c','#1f9a6a'];for(let i=0;i<3;i++){let y=0,v=0;mover(k,.625,.785+i*.098,-1.30,0,[.10,-.16,.22][i],0,(b,dt,t,s)=>{const g=(s?.air>0?.05*(i+1):0)+min(1,abs(s?.v||0)/25)*.006*(i+1)*abs(sin(t*19+i));v+=((g-y)*260-v*13)*dt;y+=v*dt;b.position.y=max(0,y);b.rotation.y=-(s?.turn||0)*.05*i},q=>{
   q.add('cloth',rb(.250,.066,.350,.008,1),'#fff6e0',{p:[-.008,.046,0],far:true});for(const y of [.008,.084])q.add('leather',rb(.285,.016,.380,.007,1),col[i],{p:[0,y,0],far:true})
   q.add('leather',pipe([[.138,.046,-.186],[.138,.046,.186]],.046,{n:1,rad:10}),col[i],{far:true});q.add('plastic',plate(rrect(.370,.064,.006,1),.010,.002),'#fff',{p:[.185,.046,0],r:[0,PI/2,0],zone:[LIBRO[0],LIBRO[1]+i*26,LIBRO[2],26]});q.add('plastic',plate(rrect(.27,.066,.004,1),.008,.002),col[i],{p:[0,.046,-.186],r:[0,PI,0]})})}
  k.add('leather',pipe([[.50,.74,-1.14],[.50,1.10,-1.14]],.018,{n:1}),ACQUA)}
 {let a=0,v=0;mover(k,-.645,.80,-1.30,0,0,.05,(b,dt,t,s)=>{v+=((-(s?.turn||0)*.07-a)*150-v*8)*dt;a+=v*dt;b.rotation.z=a},q=>{
   q.add('leather',rb(.200,.330,.450,.045,3),'#b06a34',{p:[0,.165,0],far:true});for(const z of [-.13,.13])q.add('leather',rb(.210,.342,.040,.012,1),'#6b3a1c',{p:[0,.165,z]});q.add('leather',pipe([[0,.325,-.075],[0,.385,-.055],[0,.385,.055],[0,.325,.075]],.017,{n:10,rad:6}),'#6b3a1c')
   q.add('plastic',plate(rrect(.195,.250,.01),.008,.002),'#fff',{p:[-.101,.165,0],r:[0,-PI/2,0],zone:VALI});q.add('plastic',plate(rrect(.150,.200,.01),.008,.002),'#fff',{p:[0,.165,-.226],r:[0,PI,0],zone:VALI,far:true})})}
 // --- coda ------------------------------------------------------------------------------------------------
 const ex=exhaust(k,[[.28,.42,-1.20],[.33,.38,-1.50],[.36,.37,-1.72],[.37,.38,-1.92]],.084,{tip:ACQUA,rings:2})
 {const q=k.sub(0,.620,-1.760,0,PI,0);q.add('plastic',rb(1.02,.19,.06,.05),VIOLA,{far:true});q.add('plastic',plate(rrect(.93,.155,.04),.012,.003),'#fff',{p:[0,0,.034],zone:SIGN,far:true})}
 tail(k,.47,.455,-1.70,.052);rearPlate(k,c,.375,-1.80,0,.52)

 const paint=a=>{
  const zone=(z,g)=>{a.save();a.beginPath();a.rect(...z);a.clip();a.translate(z[0],z[1]);g(z[2],z[3]);a.restore()}
  const txt=(s,x,y,size,col,w)=>{a.save();a.font=`900 ${size}px ${FONT}`;a.fillStyle=col;a.textAlign='center';a.textBaseline='middle';const m=a.measureText(s).width;a.translate(x,y);a.scale(w&&m>w?w/m:1,1);a.fillText(s,0,0);a.restore()}
  a.fillStyle=ROSA;a.fillRect(...Z.paint)
  un.paint(a,p=>{const q=p.a;q.fillStyle=ROSA;q.fillRect(-2,-9,4,12)
   // onde di colore sui fianchi: partono dal muso e si allargano verso la coda
   for(const j of [-1,1])ARCO.slice(1).forEach((c,i)=>{const o=.30+i*.052,pt=[];for(let n=0;n<=40;n++){const z=1.62-n/40*3.36;pt.push([z,j*(o+.075*sin(z*3.1+i*.12)+.05*(1.6-z)*.4)])}p.line(pt,c,.056)})
   p.top_(1.0,0,()=>{for(let i=0;i<12;i++){const t=i/12*2*PI;q.fillStyle=ARCO[i%6];q.beginPath();q.ellipse(sin(t)*.165,-cos(t)*.165,.045,.085,t,0,7);q.fill()}q.fillStyle=PANNA;q.beginPath();q.arc(0,0,.145,0,7);q.fill();q.fillStyle=VIOLA;q.font=`900 .165px ${FONT}`;q.textAlign='center';q.textBaseline='middle';q.fillText(c.n,0,.010)})})
  const onde=(w,h,b)=>{for(let i=0;i<6;i++){a.strokeStyle=ARCO[i];a.lineWidth=9;a.beginPath();for(let x=-10;x<=w+10;x+=8)a.lineTo(x,b+i*8+6*sin(x*.04));a.stroke()}}
  zone(FIANCO,(w,h)=>{a.fillStyle=VIOLA;a.fillRect(0,0,w,h);onde(w,h,h-44);txt('I HEAR COLORS!',w/2,h*.40,78,PANNA,w-44)})
  zone(SIGN,(w,h)=>{a.fillStyle=VIOLA;a.fillRect(0,0,w,h);a.strokeStyle=ACQUA;a.lineWidth=5;a.strokeRect(6,6,w-12,h-12);txt('LA RISPOSTA È DENTRO',w/2,h*.54,60,PANNA,w-44)})
  zone(ETI,(w,h)=>{a.fillStyle=PANNA;a.fillRect(0,0,w,h);a.fillStyle=ACQUA;a.fillRect(0,0,w,20);a.fillRect(0,h-20,w,20);txt('GOCCE',w/2,h*.43,70,VIOLA,w*.62);txt('DUE, NON DI PIÙ',w/2,h*.74,26,ROSA,w*.62)})
  zone(LIBRO,(w)=>{['FISICA 1','GRAVITÀ','QUANTI'].forEach((s,i)=>{a.fillStyle=['#2456c8','#c8283c','#1f9a6a'][i];a.fillRect(0,i*26,w,27);a.fillStyle=GIALLO;a.fillRect(14,i*26,8,27);a.fillRect(w-22,i*26,8,27);txt(s,w/2,i*26+14,23,'#fff',w-60)})})
  zone(SOTTO,(w,h)=>{a.fillStyle=VIOLA;a.fillRect(0,0,w,h)})
  zone(VALI,(w,h)=>{a.fillStyle='#b06a34';a.fillRect(0,0,w,h);for(const [s,x,y,r,b,f,sz] of [['BALI',70,54,-.14,ACQUA,VIOLA,40],['PERÙ',168,96,.18,GIALLO,'#8a1f1f',36],['GOA',66,140,.10,ROSA,'#fff',40],['CUBA',166,186,-.12,'#3f8cf0','#fff',36],['LIMA',68,214,-.05,PANNA,VIOLA,32]]){a.save();a.translate(x,y);a.rotate(r);a.fillStyle='#fff';a.beginPath();a.roundRect(-58,-29,116,58,12);a.fill();a.fillStyle=b;a.beginPath();a.roundRect(-53,-24,106,48,9);a.fill();txt(s,0,2,sz,f,96);a.restore()}})
  zone(Z.bump,(w,h)=>{a.fillStyle='#1c0b30';a.fillRect(0,0,w,h);txt('DESTINAZIONE',w*.5,h*.28,38,ACQUA);txt('DENTRO DI TE',w/2,h*.68,54,GIALLO,w-30)})
 }
 return {paint,plate:'MATTE',exhausts:ex,wheels:{f:[.915,.41,.42,1.0],r:[.88,.50,.56,-1.0]},style:'lite',wheelKit:rim}
}
