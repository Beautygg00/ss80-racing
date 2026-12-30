// KART DI NICK: una macchina da soldi. Muso rosso con valigetta aperta, contabanconote a rulli in coda,
// sacco e pacchi sulle ruote dietro, mazzette ai fianchi, monete al posto delle borchie. Fronte +Z.
import {S,T,Kit,Z,geo,rb,pipe,turn,cyl,ball,ring,plate,rrect,circle,bolt,loft,sculpt,unwrap,once,clamp,snap,arcSweep,Q0} from './kart-kit.js'
import {INK,STEEL,GUN,column,seat,rearPlate,axle,shock,lamp,exhaust,tail,badge,FONT} from './kart-chassis.js'
const {cut,rbox,rcyl,ellipsoid,cone,smooth,ripple,torus,move,mirror,union}=S
const {min,max,abs,sin,cos,PI,hypot,atan2}=Math
const GOLD='#ffbe2e',CREAM='#fff0cf',BILL='#4fbf74',BILLD='#dff3d6',LEATHER='#8a4a22',BOX='#d79b5e',SACK='#e2c48f',RED2='#a81218'
const NOTE=[1024,552,508,236],LABEL=[1024,792,250,230],SOLDO=[1282,792,250,230],LCD=[1540,392,508,150],SIGN=[1540,548,508,150]

// mazzetta: blocco con banconota stampata sopra e fascetta. piano XY, faccia +Z
function bundle(k,w=.34,h=.165,d=.085,band='#e8231c'){
 const lo=Q0.k<1;k.add('plastic',plate([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],d,.008),lo?'#fff':BILLD,lo?{zone:NOTE}:{})
 k.add('plastic',plate([[-w/2+.004,-h/2+.004],[w/2-.004,-h/2+.004],[w/2-.004,h/2-.004],[-w/2+.004,h/2-.004]],.012,.002),'#fff',{p:[0,0,d/2],zone:NOTE,far:false})
 k.add('plastic',plate([[-.032,-h/2-.006],[.032,-h/2-.006],[.032,h/2+.006],[-.032,h/2+.006]],d+.026,.006),band,{far:h>.2?true:false})
}
// banconota singola curva, due facce. base in y=0, sale lungo +Y, larga w
const bill=(w=.40,h=.20,bend=.05)=>once(`bill${w},${h},${bend}`,()=>{const P=[],N=[],U=[],I=[],n=Q0.k<1?2:4,W=n+1
 for(let s=0;s<2;s++)for(let i=0;i<=n;i++)for(const y of [0,1]){const t=i/n-.5,z=bend*(cos(t*PI)-.5)+(s?-.003:0),q=s?-1:1,dz=-bend*PI*sin(t*PI)/w,l=hypot(dz,1);P.push(t*w,y*h,z);N.push(-dz/l*q,0,q/l);U.push(s?1-i/n:i/n,y)}
 for(let s=0;s<2;s++)for(let i=0;i<n;i++){const a=s*W*2+i*2;s?I.push(a,a+1,a+2,a+1,a+3,a+2):I.push(a,a+2,a+1,a+1,a+2,a+3)}return geo(P,N,U,I)})
// moneta: bordo zigrinato e faccia stampata. asse +Z
function coin(k,r,d=.05,kind='gold'){
 k.add(kind,turn([[0,-d/2],[r*.97,-d/2,.01],[r,0,.01],[r*.97,d/2,.012],[r*.84,d/2+.004,.008],[r*.80,d/2-.012,.004],[0,d/2-.012]].slice(Q0.k<1?2:0,Q0.k<1?4:7),22),GOLD,{r:[PI/2,0,0]})
 k.add(kind,plate(circle(r*.79,20),.008,.002),'#fff',{p:[0,0,d/2-.010+(Q0.k<1?.02:0)],zone:SOLDO})
}
// cerchio: una moneta gigante che gira con la ruota
function coinRim(r,w,_,k){const R=r*.56,ax=[0,0,-PI/2],q=k.sub(w/2-.085,0,0,0,PI/2,0)
 k.add('gold',turn([[R*1.03,-w/2+.03],[R*.82,-w/2+.08,.02],[0,-w/2+.13]],14),'#3a2320',{r:ax,far:false})
 k.add('gold',turn([[R*1.05,w/2-.055],[R*1.05,w/2-.012,.012],[R*.93,w/2-.010,.012],[R*.88,w/2-.09]],26),'#e8231c',{r:ax})
 coin(q,R*.90,.10);for(let i=0;i<4;i++){const a=i/4*2*PI;q.add('gold',ball(R*.062,7),'#fff2c0',{p:[cos(a)*R*.72,sin(a)*R*.72,.045],s:[1,1,.6]})}
}

export function cash(k,c,{mover}){
 // --- telaio: longheroni color crema e pianale -------------------------------------------
 k.add('plastic',rb(1.02,.07,2.3,.03),'#3a2320',{p:[0,.262,-.15]})
 k.pair('metal',pipe([[.30,.34,1.34],[.50,.31,1.0],[.56,.31,.5],[.56,.31,-.5],[.46,.36,-.95],[.44,.44,-1.48]],.05,{n:14,rad:8}),GOLD)
 // --- muso: berlinetta panciuta con calandra -------------------------------------------------
 const st=[[1.60,.27,.47,.13,.15],[1.46,.37,.49,.20,.20],[1.10,.42,.52,.235,.23],[.75,.42,.55,.25,.24],[.48,.40,.57,.30,.22]]
 const f=loft(st,3,{end:.11}),un=once('unCash',()=>unwrap(f,.44,1.64,{U:1.0}))
 k.add('paint',sculpt('noseC',()=>({f,box:[-.48,.22,.42,.48,.95,1.68],h:.056,uv:un.uv})),'#fff')
 // calandra d'oro con feritoie a mazzetta, fregio 80
 k.add('metal',plate(rrect(.46,.27,.09),.09,.03),GOLD,{p:[0,.475,1.60]});k.add('plastic',plate(rrect(.37,.18,.055),.03,.01),'#2a1512',{p:[0,.475,1.643]})
 for(let i=-3;i<=3;i++)k.add('metal',pipe([[i*.047,.40,1.66],[i*.047,.55,1.66]],.0125,{n:1,rad:6}),GOLD)
 {const q=k.sub(0,.655,1.555,-.50,0,0);coin(q,.082,.05)}
 for(const j of [-1,1])lamp(k,j*.365,.62,1.40,.105,{ring:c.C,yaw:j*.10})
 // paraurti a lingotti
 for(const [x,a] of [[-.40,-.22],[0,0],[.40,.22]]){const q=k.sub(x,.315,1.745-abs(x)*.16,0,a,0);q.add('gold',plate([[-.19,-.075],[.19,-.075],[.155,.075],[-.155,.075]],.15,.022),GOLD);q.add('gold',plate(rrect(.22,.06,.012),.014,.005),'#ffe08a',{p:[0,0,.076]})}
 k.add('metal',pipe([[-.62,.315,1.60],[-.40,.315,1.65],[0,.315,1.68],[.40,.315,1.65],[.62,.315,1.60]],.035,{n:10}),STEEL);k.pair('metal',pipe([[.30,.34,1.30],[.30,.315,1.66]],.04,{n:2}),GUN)
 // --- la valigetta aperta sul cofano: guscio, bordo d'oro, mazzette, coperchio ----------------------
 {const y=un.top(1.10),b=k.sub(0,y-.015,1.08,.10,0,0),w=.76,d=.46,h=.15
  if(Q0.k<1)b.add('leather',rb(w,h-.02,d,.03),LEATHER,{p:[0,h/2-.01,0]});else b.add('leather',sculpt('caseA',()=>({f:cut(rbox(0,h/2,0,w,h,d,.035),rbox(0,h,0,w-.07,h*1.3,d-.07,.02),.008),box:[-.44,-.05,-.29,.44,.22,.29],h:.058})),LEATHER)
  b.add('gold',pipe(rrect(w-.03,d-.03,.03,2).map(([x,z])=>[x,h+.002,z]),.015,{n:28,rad:6,closed:true}),GOLD)
  for(const x of [-.17,.17])for(const z of [-.092,.092]){const q=b.sub(x,h-.035,z,-PI/2,0,(x*z>0?.03:-.04));bundle(q,.315,.165,.13,x*z>0?c.C:'#ffbe2e')}
  for(const [x,z,r,t] of [[-.02,.03,.35,.0],[.20,-.06,-.3,.06]])b.add('plastic',bill(.30,.15,.045),'#fff',{p:[x,h+.045,z+.06],r:[-PI/2+.10,0,r],zone:NOTE})
  const l=b.sub(0,h,-d/2+.01,-.30,0,0) // coperchio
  if(Q0.k<1)l.add('leather',rb(w,.40,.08,.03),LEATHER,{p:[0,.20,-.055]});else l.add('leather',sculpt('caseB',()=>({f:cut(rbox(0,.20,-.035,w,.40,.10,.035),rbox(0,.20,.02,w-.07,.33,.10,.02),.008),box:[-.44,-.05,-.13,.44,.45,.06],h:.058})),LEATHER)
  l.add('cloth',plate(rrect(w-.09,.31,.03),.02,.005),RED2,{p:[0,.20,-.018]});l.add('plastic',plate(rrect(.40,.20,.02),.014,.004),'#fff',{p:[0,.20,-.002],zone:NOTE})
  l.add('gold',pipe(rrect(w-.03,.37,.03,2).map(([x,q])=>[x,q+.20,.014]),.014,{n:28,rad:6,closed:true}),GOLD)
  for(const x of [-.35,.35])for(const q of [.05,.35])l.add('gold',ball(.044,8),GOLD,{p:[x,q,-.03],s:[1,1,1.5]})
  for(const x of [-.24,.24])b.add('gold',rb(.09,.075,.03,.01),GOLD,{p:[x,.09,d/2+.008]});b.add('leather',pipe([[-.10,.08,d/2],[-.09,.075,d/2+.075],[.09,.075,d/2+.075],[.10,.08,d/2]],.021,{n:9,rad:7}),'#5a2c14')
  b.pair('gold',pipe([[w/2-.01,h-.02,-.02],[w/2+.005,h+.17,-d/2-.03]],.011,{n:1,rad:5}),STEEL)}
 // --- parafanghi anteriori a ciclo con filetto d'oro, legati al telaio --------------------------------
 {const y=.41,z=1.0,R0=.485,x0=.60,x1=1.17,a0=-1.25,a1=.95,mid=(x0+x1)/2
  const sec=[[x1,0],[x1-.05,.035],[mid+.13,.062],[mid-.13,.062],[x0+.05,.035],[x0,0],[x0+.05,.004],[mid-.13,.028],[mid+.13,.028],[x1-.05,.004]].map(([x,r])=>[x,R0+r]).reverse()
  k.pair('paint',once('fendC',()=>arcSweep(sec,y,z,a0,a1,16)),c.C)
  const e=(x,r)=>Array.from({length:13},(_,i)=>{const t=a0+.02+(a1-a0-.04)*i/12;return [x,y+cos(t)*r,z+sin(t)*r]})
  k.pair('gold',once('fendG',()=>pipe(e(x1-.004,R0+.006),.017,{n:14,rad:5})),GOLD);k.pair('gold',once('fendH',()=>pipe(e(x0+.004,R0+.006),.015,{n:14,rad:5})),GOLD)
  for(const t of [a0+.03,a1-.03])k.pair('gold',once('fendE'+t,()=>pipe([0,.12,.35,.65,.88,1].map(q=>{const r=R0+.018+.026*sin(q*PI);return [x0+.004+(x1-x0-.008)*q,y+cos(t)*r,z+sin(t)*r]}),.021,{n:5,rad:6})),GOLD)
  k.pair('metal',pipe([[.40,.56,1.05],[.60,.80,1.02],[.69,.872,1.0]],.028,{n:5}),STEEL)}
 // --- cruscotto registratore di cassa, sterzo, sedile di pelle ------------------------------------------
 {const q=k.sub(0,.86,.475,-.25,PI,0);q.add('plastic',plate(rrect(.52,.20,.05),.08,.018),CREAM);q.add('glow',plate(rrect(.36,.075,.014),.012,.003),'#fff',{p:[0,.045,.042],zone:LCD});for(let i=0;i<5;i++)q.add('plastic',rb(.048,.034,.03,.010,1),[c.C,GOLD,'#fff',GOLD,c.C][i],{p:[(i-2)*.076,-.045,.046]})}
 column(k,.56,.93);seat(k,c,{w:.90,top:1.12,z:-.70,col:'#7c1016',trim:GOLD,h:.074})
 // --- fiancate: predellino crema con quattro mazzette legate -----------------------------------------------
 for(const j of [-1,1]){const s=new Kit(new T.Matrix4().makeScale(j,1,1));s.b=k.b
  s.add('paint',rb(.34,.09,1.06,.04),c.C,{p:[.70,.335,.02]});s.add('gold',pipe([[.872,.335,.50],[.875,.335,0],[.872,.335,-.46]],.015,{n:2,rad:6}),GOLD)
  k.sub(0,0,0);for(const [z,q] of [[.30,0],[-.06,1],[-.42,0]])for(const l of [0,1]){const b=k.sub(j*(.70+l*.006),.435+l*.125,z+(l?.012:0),-PI/2,0,PI/2+(l?.05:-.03)*j);bundle(b,.335,.27,.115,(q+l)%2?c.C:GOLD)}
  s.add('leather',pipe([[.56,.36,.12],[.545,.55,.12],[.60,.632,.12],[.80,.632,.12],[.862,.55,.12],[.865,.36,.12]],.021,{n:12,rad:6}),'#5a2c14',{far:false});s.add('leather',pipe([[.56,.36,-.24],[.545,.55,-.24],[.60,.632,-.24],[.80,.632,-.24],[.862,.55,-.24],[.865,.36,-.24]],.021,{n:12,rad:6}),'#5a2c14',{far:false})
  for(const z of [.12,-.24])s.add('gold',rb(.03,.085,.075,.012,1),GOLD,{p:[.872,.48,z]})}
 // --- CONTABANCONOTE: corpo bombato, due rulli, tramoggia, display ------------------------------------------
 k.add('metal',rb(.86,.12,.62,.04),GUN,{p:[0,.50,-1.40]});k.pair('metal',pipe([[.44,.40,-1.30],[.40,.52,-1.30]],.045,{n:1}),GUN)
 const b=k.sub(0,.90,-1.47,0,PI,0) // qui +Z guarda chi insegue
 b.add('paint',sculpt('counter',()=>({f:cut(cut(smooth(.05,rbox(0,0,0,1.02,.70,.56,.12),rbox(0,-.27,.05,1.10,.16,.62,.06)),rbox(0,-.045,.32,.80,.30,.42,.05),.02),rbox(0,.36,.02,.60,.30,.26,.03),.015),box:[-.62,-.42,-.36,.62,.42,.42],h:.066})),CREAM)
 b.add('plastic',plate(rrect(.80,.30,.05),.02,.005),'#2a1512',{p:[0,-.045,.125]})
 b.add('gold',pipe(rrect(.815,.315,.06,3).map(([x,y])=>[x,y-.045,.283]),.019,{n:34,rad:7,closed:true}),GOLD)
 // rulli con costole: la rotazione si deve vedere
 for(const [y,d] of [[.045,1],[-.135,-1]])mover(b,0,y,.215,0,0,0,(o,dt,t,s)=>{o.rotation.x=(o.rotation.x+dt*d*(4+max(0,s?.v||0)*.5+(s?.boost>0?24:0)))%(2*PI)},q=>{
  q.add('metal',cyl(.052,.80,.008,12),STEEL,{r:[0,0,PI/2],far:false});for(const x of [-.25,0,.25]){q.add('rubber',cyl(.082,.15,.014,14),'#e8231c',{p:[x,0,0],r:[0,0,PI/2],far:true});for(let i=0;i<5;i++){const a=i/5*2*PI;q.add('plastic',plate([[-.07,-.012],[.07,-.012],[.07,.012],[-.07,.012]],.02,.005),'#ffd9d0',{p:[x,sin(a)*.084,cos(a)*.084],r:[-a,0,0]})}}})
 // linguetta: banconota a meta' uscita, trema con i giri
 mover(b,0,-.047,.17,0,0,0,(o,dt,t,s)=>{const v=min(1,abs(s?.v||0)/20);o.position.z=.02+.03*sin(t*(6+v*20))*(.3+v);o.rotation.x=.25+sin(t*9)*.05*(1+v)},q=>q.add('plastic',bill(.50,.25,.03),'#fff',{p:[0,0,.25],r:[-PI/2,0,0],zone:NOTE}))
 // banconote sparate col turbo: escono dai rulli, svolazzano, rientrano nascoste
 for(let i=0;i<5;i++){let ph=i/5,on=0;const sx=[-.26,.18,-.05,.30,-.16][i],w=[1,-1,1,1,-1][i];mover(b,0,-.045,.20,0,0,0,(o,dt,t,s)=>{
   if(s?.boost>0)on=1;ph+=dt*1.7;if(ph>=1){ph-=1;if(!(s?.boost>0))on=0;o.userData.go=on}
   const p=ph,k=o.userData.go?min(1,p*9)*min(1,(1-p)*5):0;o.visible=true;o.scale.setScalar(max(.0001,k));o.position.set(sx*(1+p*1.6),p*.55-p*p*.75+sin(p*9+i)*.05,.05+p*1.55);o.rotation.set(1.3+p*7*w,sin(p*8+i)*.7,p*5*w)},q=>q.add('plastic',bill(.32,.16,.05),'#fff',{p:[0,-.08,0],zone:NOTE}))}
 // display e spie
 {const q=b.sub(0,.235,.262,-.18,0,0);q.add('plastic',plate(rrect(.64,.15,.04),.06,.016),'#2a1512');q.add('glow',plate(rrect(.57,.105,.02),.016,.004),'#fff',{p:[0,0,.028],zone:LCD})}
 for(const j of [-1,1])b.add('glow',ball(.030,9),j>0?'#ff4a2c':'#5cff8a',{p:[j*.40,.235,.282],s:[1,1,.6],pulse:()=>.5+j*.2})
 b.add('plastic',plate(rrect(.62,.12,.03),.016,.005),'#fff',{p:[0,-.283,.352],zone:SIGN})
 // tramoggia: guide d'oro e ventaglio di banconote
 for(const j of [-1,1])b.add('gold',pipe([[j*.335,.28,.06],[j*.345,.50,-.02],[j*.36,.66,-.10],[j*.36,.64,-.17],[j*.34,.30,-.10]],.024,{n:10,rad:6}),GOLD)
 b.add('metal',pipe([[-.355,.50,-.13],[.355,.50,-.13]],.02,{n:1,rad:6}),STEEL)
 b.add('plastic',plate([[-.275,0],[.275,0],[.275,.30],[-.275,.30]],.12,.008),'#fff',{p:[0,.36,-.02],r:[-.28,0,0],zone:NOTE})
 for(const [x,y,z,a,t] of [[-.13,.50,-.06,.34,-.34],[.13,.50,-.07,-.30,-.38],[-.02,.545,-.09,.05,-.42],[.04,.47,.055,-.10,-.18]])b.add('plastic',bill(.46,.24,.04),'#fff',{p:[x,y,z],r:[t,0,a],zone:NOTE})
 // leva laterale da slot machine
 b.add('metal',cyl(.07,.08,.014,14),GOLD,{p:[.545,.02,-.02],r:[0,0,PI/2]});mover(b,.575,.02,-.02,0,0,0,(o,dt,t,s)=>{o.rotation.x+=((s?.boost>0?1.0:-.15)-o.rotation.x)*min(1,dt*10)},q=>{q.add('metal',pipe([[0,0,0],[.03,.12,0],[.03,.27,0]],.02,{n:4,rad:7}),STEEL);q.add('paint',ball(.058,12),c.C,{p:[.03,.30,0]})})
 // --- portapacchi sopra le ruote: sacco a sinistra, pacchi a destra ------------------------------------------
 for(const j of [-1,1]){k.add('metal',rb(.50,.035,.58,.016,1),GOLD,{p:[j*.82,1.075,-1.25]});k.add('metal',pipe([[j*.50,.86,-1.12],[j*.62,1.0,-1.12],[j*.72,1.07,-1.12]],.028,{n:4}),GOLD);k.add('metal',pipe([[j*.50,.86,-1.42],[j*.62,1.0,-1.42],[j*.72,1.07,-1.42]],.028,{n:4}),GOLD,{far:false})}
 {let r=0,v=0;mover(k,.82,1.09,-1.25,0,PI,0,(o,dt,t,s)=>{v+=((-(s?.turn||0)*.16-r)*110-v*9)*dt;r+=v*dt;o.rotation.z=r;const q=1+sin(t*7)*.008*min(1,(s?.v||0)/12);o.scale.set(2-q,q,2-q)},q=>{
  q.add('cloth',sculpt('sack',()=>({f:ripple(smooth(.07,ellipsoid(0,.20,0,.275,.215,.255),ellipsoid(0,.36,0,.15,.15,.145),cone(0,.44,0,.07,0,.56,0,.13)),(x,y,z)=>.010*sin(atan2(z,x)*9)*clamp((y-.24)*6,0,1)),box:[-.33,-.05,-.31,.33,.72,.31],h:.052,ao:.5})),SACK)
  q.add('leather',ring(.108,.030,16,6),c.C,{p:[0,.475,0],r:[PI/2,0,0]});q.add('leather',pipe([[.03,.46,.09],[.09,.42,.15],[.10,.34,.185]],.015,{n:5,rad:6}),c.C);q.add('leather',pipe([[-.02,.46,.09],[-.05,.41,.16],[-.09,.36,.185]],.015,{n:5,rad:6}),c.C)
  const g=q.sub(0,.19,.243,.0,0,0);coin(g,.135,.036)
  for(const [x,y,a] of [[.03,.55,.4],[-.05,.54,-.35]])q.add('plastic',bill(.20,.17,.03),'#fff',{p:[x,y,0],r:[0,0,-a],zone:NOTE})})}
 {let r=0,v=0;mover(k,-.82,1.09,-1.25,0,PI,0,(o,dt,t,s)=>{v+=((-(s?.turn||0)*.08-r)*160-v*10)*dt;r+=v*dt;o.rotation.z=r},q=>{
  const pack=(y,w,h,d,a,x=0)=>{const p=q.sub(x,y,0,0,a,0);p.add('plastic',rb(w,h,d,.026),BOX,{p:[0,h/2,0]});p.add('plastic',rb(.07,h+.012,d+.012,.012,1),'#f0d9a6',{p:[-w*.18,h/2,0]});return p}
  const a=pack(0,.50,.27,.46,0),e=pack(.27,.38,.21,.36,.20,.02);a.add('plastic',plate(rrect(.19,.155,.012),.010,.003),'#fff',{p:[.115,.135,.232],zone:LABEL});e.add('plastic',plate(rrect(.14,.115,.01),.010,.003),'#fff',{p:[.08,.105,.182],zone:LABEL})
  q.add('leather',pipe([[-.265,.02,.06],[-.26,.25,.06],[-.19,.36,.06],[-.16,.48,.06],[0,.497,.06],[.17,.48,.06],[.21,.36,.06],[.26,.25,.06],[.265,.02,.06]],.019,{n:14,rad:5}),c.C)})}
 // --- scarichi a cannone, sospensioni, luci, targa ---------------------------------------------------------------
 const ex=exhaust(k,[[.50,.42,-.80],[.46,.42,-1.10],[.44,.41,-1.45],[.44,.42,-1.78]],.080,{tip:c.C,body:GOLD,rings:2})
 axle(k,1.0,.41,.38,.67);shock(k,[.40,.70,.84],[.625,.48,.97],GOLD);k.add('metal',pipe([[-.62,.5,-1],[.62,.5,-1]],.06,{n:2}),STEEL)
 k.add('metal',pipe([[-.31,.42,-1.44],[-.30,.34,-1.70],[-.24,.33,-1.82],[.24,.33,-1.82],[.30,.34,-1.70],[.31,.42,-1.44]],.034,{n:10}),STEEL);k.pair('metal',pipe([[.44,.42,-1.44],[.50,.36,-1.62]],.036,{n:2}),GUN)
 tail(k,.50,.60,-1.785,.048);rearPlate(k,c,.335,-1.90,0,.70)

 const paint=a=>{
  un.paint(a,p=>{const q=p.a
   for(const j of [-1,1]){p.stripe([[1.64,j*.10],[.44,j*.10],[.44,j*.22],[1.64,j*.22]],CREAM);p.stripe([[1.64,j*.24],[.44,j*.24],[.44,j*.262],[1.64,j*.262]],GOLD)
    p.side(j,1.02,un.top(1.02)-.62,()=>{q.fillStyle='#fff';q.font=`italic 900 .15px ${FONT}`;q.textAlign='center';q.textBaseline='middle';q.fillText('80',0,0)})}})
  const zone=(z,f)=>{a.save();a.beginPath();a.rect(...z);a.clip();a.translate(z[0],z[1]);f(z[2],z[3]);a.restore()}
  const txt=(s,x,y,size,col,w,it='')=>{a.save();a.font=`${it} 900 ${size}px ${FONT}`;a.fillStyle=col;a.textAlign='center';a.textBaseline='middle';const m=a.measureText(s).width;a.translate(x,y);if(w&&m>w)a.scale(w/m,1);a.fillText(s,0,0);a.restore()}
  zone(NOTE,(w,h)=>{a.fillStyle=BILL;a.fillRect(0,0,w,h);a.strokeStyle='#2c8f50';a.lineWidth=3;for(let i=0;i<13;i++){a.beginPath();a.ellipse(w/2,h/2,120+i*13,40+i*9,0,0,7);a.stroke()}
   a.strokeStyle='#eafbe6';a.lineWidth=15;a.strokeRect(16,16,w-32,h-32);a.fillStyle='#eafbe6';a.beginPath();a.ellipse(w/2,h/2,86,82,0,0,7);a.fill();txt('80',w/2,h/2+5,98,'#17693a');for(const x of [80,w-80])txt('SS',x,h/2+4,62,'#eafbe6')})
  zone(SOLDO,(w,h)=>{a.fillStyle='#ffd257';a.fillRect(0,0,w,h);a.strokeStyle='#d98f12';a.lineWidth=9;a.beginPath();a.ellipse(w/2,h/2,w*.41,h*.41,0,0,7);a.stroke();txt('80',w/2+4,h/2+9,122,'#b96d08');txt('80',w/2,h/2+4,122,'#fff3b8')})
  zone(LABEL,(w,h)=>{a.fillStyle='#fffdf2';a.fillRect(0,0,w,h);a.fillStyle=c.C;a.fillRect(0,0,w,h*.30);txt('PACCO',w/2,h*.16,46,'#fff',w-20);a.fillStyle=INK;let x=20;for(let i=0;x<w-30;i++){const q=4+(i*7%4)*4;a.fillRect(x,h*.64,q,h*.27);x+=q+6+(i*5%3)*4}txt('VIA PADOVA',w/2,h*.47,36,INK,w-24)})
  zone(LCD,(w,h)=>{a.fillStyle='#0c2b17';a.fillRect(0,0,w,h);txt('€ 80.000',w/2,h*.54,96,'#6bff94',w-40)})
  zone(SIGN,(w,h)=>{a.fillStyle=c.C;a.fillRect(0,0,w,h);a.save();a.translate(w/2,h*.54);a.scale(1,1.45);txt('PAGA NICK',0,0,72,'#ffe08a',w-40,'italic');a.restore()})
 }
 return {paint,plate:'P.IVA ???',exhausts:ex,wheels:{f:[.885,.41,.40,1.0],r:[.86,.50,.54,-1.0]},style:'lite',wheelKit:coinRim}
}
