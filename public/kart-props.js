// KART / OGGETTI personali sul portapacchi. Origine = base al centro, faccia principale verso -Z (la camera sta dietro).
// Ingombro massimo: largo ~.95, alto ~.50. Ogni funzione riempie il Kit e restituisce il pittore delle sue texture.
import {S,T,Z,rb,pipe,turn,cyl,ball,ring,plate,rrect,circle,bolt,sculpt,once,geo,Q0} from './kart-kit.js'
const {smooth,cut,union,rbox,rcyl,ellipsoid,sphere,cone,rgb,rotY,move,mirror,inter}=S
const {sin,cos,PI,min,max,abs,hypot}=Math
const STEEL='#b3bac6',INK='#22212b',FONT='"Arial Black","Avenir Next",Arial,sans-serif'
const B=PI // rotazione: la faccia +Z del pezzo guarda indietro
const inZone=(a,z,f)=>{a.save();a.beginPath();a.rect(...z);a.clip();a.translate(z[0],z[1]);f(z[2],z[3]);a.restore()}
const txt=(a,s,x,y,size,col,{i='',al='center',w}={})=>{a.font=`${i} 900 ${size}px ${FONT}`;a.fillStyle=col;a.textAlign=al;a.textBaseline='middle';const m=a.measureText(s).width;a.save();a.translate(x,y);if(w&&m>w)a.scale(w/m,1);a.fillText(s,0,0);a.restore()}
export const PROPS={
 // scheda video: guscio sfaccettato, due ventole vere, luce ciano
 rtx(k0,c,{mover}){
  const k=k0.sub(0,.25,0,.10,0,0),Y='#00e5ff',out=[[-.42,-.215],[.40,-.215],[.475,-.13],[.475,.165],[.42,.215],[-.40,.215],[-.475,.13],[-.475,-.165]]
  const o={r:[0,B,0]}
  k.add('metal',plate(out,.10,.02),'#3f434f',{p:[0,0,.055],...o})             // dissipatore
  for(let i=-10;i<=10;i++)k.add('metal',rb(.012,.40,.03,.005,1),'#8a909c',{p:[i*.042,0,.115]})
  k.add('plastic',plate(out,.10,.028),'#262833',{p:[0,0,-.05],...o})
  k.add('metal',plate([[-.045,-.13],[.02,-.13],[.06,-.06],[.06,.12],[.045,.19],[-.02,.19],[-.06,.10],[-.06,-.08]],.022,.008),'#8d94a2',{p:[0,0,-.107],...o})
  for(const j of [-1,1]){const x=j*.245
   k.add('plastic',turn([[.192,0],[.200,.022,.012],[.178,.026,.008],[.170,-.02]],32),'#3a3d4a',{p:[x,0,-.098],r:[-PI/2,0,0]})
   k.add('glow',ring(.181,.0095,36,6),Y,{p:[x,0,-.122]})
   k.add('plastic',cyl(.176,.01,.002,28),'#0d0e14',{p:[x,0,-.103],r:[PI/2,0,0]})
   mover(k,x,0,-.112,0,B,0,(g,dt,t,s)=>{g.rotation.z-=dt*j*(9+(s?.v||0)*.5+(s?.boost>0?20:0))},q=>{
    for(let i=0;i<9;i++){const a=i/9*2*PI;q.add('plastic',once('pala',()=>{const P=[],N=[],I=[],n=5;for(let i=0;i<=n;i++){const t=i/n,r=.045+.118*t,s=t*.34;for(const [w,z] of [[-.20-.10*t,.0],[0,.012],[.20+.10*t,.024]]){const b=s+w;P.push(cos(b)*r,sin(b)*r,z);const l=hypot(.35,1);N.push(sin(b)*.35/l,-cos(b)*.35/l,1/l)}}
     for(let i=0;i<n;i++)for(let j=0;j<2;j++){const a=i*3+j;I.push(a,a+3,a+1,a+1,a+3,a+4,a,a+1,a+3,a+1,a+4,a+3)}return geo(P,N,null,I)}),'#7d8494',{r:[0,0,a]})}
    q.add('plastic',turn([[.052,-.01],[.052,.016,.01],[0,.024]],20),'#1b1c25',{r:[PI/2,0,0]});q.add('glow',cyl(.02,.006,.002,12),Y,{p:[0,0,.023],r:[PI/2,0,0]})})}
  // strisce luminose, connettore dorato, staffa, tubi di calore, cavo
  for(const [x,y,l,a] of [[-.02,.2,.62,0]])k.add('glow',pipe([[-.33,.222,-.05],[.34,.222,-.05]],.011,{n:2,rad:6}),Y)
  k.add('plastic',plate(rrect(.36,.055,.01),.012,.003),'#fff',{p:[0,-.180,-.106],...o,zone:Z.prop2})
  k.add('gold',plate(rrect(.40,.05,.008),.02,.004),'#f0b93a',{p:[-.08,-.235,.03],...o});for(let i=0;i<9;i++)k.add('plastic',rb(.006,.05,.024,.002,1),'#1d2a22',{p:[-.25+i*.042,-.236,.03]})
  k.add('metal',plate(rrect(.17,.44,.02),.018,.005),STEEL,{p:[.492,0,.0],r:[0,PI/2,0]})
  for(const y of [.10,.14])k.add('gold',pipe([[-.455,y,.06],[-.52,y,.05],[-.52,y-.17,.05],[-.455,y-.17,.06]],.014,{n:10,rad:6}),'#d9814a')
  k.add('rubber',pipe([[-.22,.20,.05],[-.22,.27,.09],[-.12,.22,.20],[-.06,.02,.22],[-.06,-.18,.18]],.026,{n:14}),'#26252e')
  k.pair('metal',pipe([[.30,-.25,.10],[.30,-.20,.09],[.30,.02,.10]],.022,{n:4}),STEEL)
  return a=>inZone(a,Z.prop2,(w,h)=>{a.fillStyle='#262833';a.fillRect(0,0,w,h);a.save();a.scale(1,h/(w*.153));txt(a,'RTX SS80',w/2,w*.076,w*.12,Y);a.restore()})
 },
 // pacchi: tre scatoloni con nastro, spago e banconote che scappano
 pacchi(k0,c){
  const box=(x,y,z,w,h,d,ry,col='#fff',tape=true)=>{const k=k0.sub(x,y,z,0,ry,0),kr='#d79b5e'
   k.add('plastic',sculpt(`pac${w}${h}${d}`,()=>({f:S.ripple(rbox(0,h/2,0,w,h,d,.028),(x,y,z)=>.004*sin(x*9+y*5)*cos(z*8+y*4)),box:[-w/2-.05,-.05,-d/2-.05,w/2+.05,h+.05,d/2+.05],h:.052,ao:.3})),kr)
   // lembi e nastro
   k.add('plastic',rb(.012,.012,d*.9,.004,1),'#8d5a2c',{p:[0,h-.002,0]});k.add('plastic',rb(.085,.012,d+.012,.005,1),'#f0d9a6',{p:[0,h+.001,0]})
   k.add('plastic',rb(.085,.11,.012,.004,1),'#f0d9a6',{p:[0,h-.05,-d/2-.002]});return k}
  const a1=box(-.02,0,0,.80,.27,.40,0),a2=box(.17,.275,.01,.42,.20,.32,-.13),a3=box(-.25,.275,0,.30,.15,.27,.20)
  a1.add('plastic',plate(rrect(.25,.15,.012),.008,.002),'#fff',{p:[.20,.125,-.206],r:[0,B,0],zone:Z.prop});a1.add('plastic',plate(rrect(.22,.12,.01),.008,.002),'#fff',{p:[-.20,.13,-.206],r:[0,B,0],zone:Z.prop3})
  // cinghie
  for(const x of [-.33,.35])k0.add('plastic',pipe([[x,-.02,-.215],[x,.13,-.218],[x,.268,-.205],[x*.96,.288,0],[x,.268,.205],[x,.0,.215]],.018,{n:16,rad:6}),c.C,{s:[1,1,1]})
  k0.add('metal',rb(.07,.05,.03,.01),'#d9b04a',{p:[.35,.16,-.232]});k0.add('metal',rb(.07,.05,.03,.01),'#d9b04a',{p:[-.33,.16,-.232]})
  // mazzette e banconote piegate
  const nota=once('nota',()=>{const P=[],N=[],U=[],I=[],n=6;for(let s=0;s<2;s++)for(let i=0;i<=n;i++){const t=i/n,y=t*.19,z=.05*t*t,l=hypot(.5*t,1);for(const x of [-1,1]){P.push(x*.052,y,z+(s?-.002:0));const q=s?-1:1;N.push(0,-.5*t/l*q,q/l);U.push(t,x*.5+.5)}}
   for(let s=0;s<2;s++)for(let i=0;i<n;i++){const a=s*(n+1)*2+i*2;s?I.push(a,a+2,a+1,a+1,a+2,a+3):I.push(a,a+1,a+2,a+1,a+3,a+2)}return geo(P,N,U,I)})
  const put=(x,y,z,rx,ry,rz)=>k0.add('plastic',nota,'#fff',{p:[x,y,z],r:[rx,ry,rz],s:1.05,zone:Z.prop2})
  for(const [i,q] of [[-.13,.24,-.17,.35],[-.05,.25,-.19,.05],[.0,.245,-.175,-.30],[.33,.44,-.12,-.55],[.27,.455,-.14,-.2],[.19,.46,-.15,.12],[-.36,.40,-.10,.55],[-.29,.41,-.12,.15]].entries())put(q[0],q[1],q[2],-.25-(i%3)*.12,B+(i%2-.5)*.3,q[3])
  return a=>{
   inZone(a,Z.prop2,(w,h)=>{const g=a.createLinearGradient(0,0,w,h);g.addColorStop(0,'#5fcf7d');g.addColorStop(1,'#2f9e58');a.fillStyle=g;a.fillRect(0,0,w,h);a.strokeStyle='#eafbe6';a.lineWidth=16;a.strokeRect(20,20,w-40,h-40);a.fillStyle='#eafbe6';a.beginPath();a.ellipse(w/2,h/2,92,104,0,0,7);a.fill();txt(a,'80',w/2,h/2+4,110,'#1f7a43');for(const x of [78,w-78])txt(a,'80',x,h*.27,52,'#eafbe6')})
   inZone(a,Z.prop,(w,h)=>{a.fillStyle='#fffdf2';a.fillRect(0,0,w,h);a.fillStyle=c.C;a.fillRect(0,0,w,h*.24);txt(a,'POSTE SS80',w/2,h*.13,58,'#fff');a.fillStyle='#22212b';let x=40;for(let i=0;x<w-50;i++){const q=5+(i*7%4)*5;a.fillRect(x,h*.64,q,h*.27);x+=q+7+(i*5%3)*5}txt(a,'VIA PADOVA',w/2,h*.44,60,'#22212b')})
   inZone(a,Z.prop3,(w,h)=>{a.fillStyle=c.C;a.fillRect(0,0,w,h);a.strokeStyle='#fff';a.lineWidth=14;a.strokeRect(20,20,w-40,h-40);txt(a,'FRAGILE',w/2,h*.36,96,'#fff',{w:w-80});txt(a,'(FORSE)',w/2,h*.70,60,c.A)})}
 },
 // tabellone a LED col grafico di borsa
 grafico(k,c){
  const o={r:[-.06,B,0]}
  k.add('plastic',plate(rrect(.96,.45,.07),.13,.03),'#262833',{p:[0,.275,0],...o});k.add('metal',plate(rrect(.90,.39,.045),.02,.006),STEEL,{p:[0,.275,-.062],...o})
  k.add('glow',plate(rrect(.86,.35,.03),.014,.004),'#fff',{p:[0,.275,-.070],...o,zone:Z.prop})
  k.add('plastic',plate(rrect(.80,.30,.05),.05,.02),'#363947',{p:[0,.275,.08]});for(let i=-3;i<=3;i++)k.add('plastic',pipe([[i*.09,.20,.11],[i*.09,.35,.11]],.015,{n:2,rad:6}),'#15161d')
  for(const j of [-1,1]){k.add('metal',pipe([[j*.28,.08,.0],[j*.30,.02,.0],[j*.36,-.01,0]],.03,{n:5}),STEEL);k.add('metal',pipe([[j*.28,-.005,.17],[j*.28,.16,.06]],.02,{n:2}),STEEL)
   k.add('plastic',turn([[.045,0],[.045,.02,.006],[.03,.024]],14),INK,{p:[j*.37,.495,0]});k.add('glow',turn([[.034,.02],[.034,.05,.02],[0,.068]],14),j<0?'#ff3b30':c.A,{p:[j*.37,.495,0]})
   for(const y of [.10,.45])k.add('metal',bolt(.014),STEEL,{p:[j*.445,y,-.068],r:[-PI/2,0,0]})}
  return a=>inZone(a,Z.prop,(w,h)=>{a.fillStyle='#071019';a.fillRect(0,0,w,h);a.strokeStyle='#163244';a.lineWidth=3;for(let i=1;i<8;i++){a.beginPath();a.moveTo(i*w/8,h*.2);a.lineTo(i*w/8,h);a.stroke()}for(let i=1;i<5;i++){a.beginPath();a.moveTo(0,h*(.2+i*.16));a.lineTo(w,h*(.2+i*.16));a.stroke()}
   txt(a,'SS80',24,h*.115,62,'#fff',{al:'left'});txt(a,'+80%',w-22,h*.115,62,c.A,{al:'right'})
   const v=[.80,.72,.77,.63,.68,.55,.60,.46,.52,.36,.41,.28];v.forEach((y,i)=>{const x=(i+.6)*w/12.3,p=i?v[i-1]:.86,up=y<p,t=min(y,p)*h,b=max(y,p)*h;a.fillStyle=a.strokeStyle=up?'#2bf08a':'#ff4438';a.lineWidth=6;a.beginPath();a.moveTo(x,t-20);a.lineTo(x,b+20);a.stroke();a.beginPath();a.roundRect(x-13,t,26,max(14,b-t),5);a.fill()})
   a.strokeStyle='#ffe14a';a.lineWidth=9;a.lineJoin='round';a.beginPath();[[.02,.92],[.2,.80],[.38,.74],[.55,.62],[.72,.55],[.88,.38],[.97,.26]].forEach(([x,y])=>a.lineTo(x*w,y*h));a.stroke()})
 },
 // macchina fotografica d'epoca, obiettivo verso chi insegue
 fotocamera(k,c){
  const f=smooth(.03,rbox(0,.185,0,.72,.33,.21,.06),rbox(-.23,.185,-.10,.14,.27,.08,.035))
  k.add('leather',sculpt('camB',()=>({f:S.ripple(f,(x,y,z)=>.0015*sin(x*95)*sin(y*95)),box:[-.42,-.02,-.2,.42,.40,.16],h:.036,ao:.4})),'#3a2a26')
  k.add('metal',rb(.735,.075,.222,.03),STEEL,{p:[0,.345,0]});k.add('metal',rb(.735,.045,.222,.02),STEEL,{p:[0,.028,0]})
  k.add('metal',sculpt('camP',()=>({f:S.loft?null:smooth(.05,rbox(0,.40,0,.26,.13,.18,.045),rbox(0,.36,0,.36,.05,.19,.02)),box:[-.24,.3,-.16,.24,.5,.16],h:.034,ao:.2})),STEEL)
  k.add('glass',plate(rrect(.12,.06,.015),.012,.004),'#8fd8ff',{p:[0,.405,-.093],r:[0,B,0]});k.add('plastic',plate(rrect(.13,.07,.015),.01,.003),'#101218',{p:[0,.405,-.088],r:[0,B,0]})
  // obiettivo
  const L={p:[.05,.185,-.10],r:[-PI/2,0,0]}
  k.add('metal',turn([[.165,0],[.165,.03,.01],[.150,.035,.004],[.150,.05]],32),STEEL,L);k.add('plastic',turn([[.146,.04],[.146,.11,.012],[.136,.115,.004]],32),'#1b1c23',L)
  for(let i=0;i<28;i++){const a=i/28*2*PI;k.add('plastic',rb(.014,.05,.012,.004,1),'#30323d',{p:[.05+cos(a)*.147,.185+sin(a)*.147,-.178],r:[PI/2,a,0].map((v,j)=>j===1?0:v),s:1})}
  k.add('paint',turn([[.138,.112],[.138,.125,.004],[.134,.13,.003]],32),c.C,L);k.add('metal',turn([[.134,.115],[.134,.175,.01],[.118,.175,.006],[.10,.13]],32),STEEL,L)
  k.add('eye',turn([[.112,.125],[.085,.152,.05],[0,.170]],28),'#274a7c',L);k.add('glow',ball(.014,8),'#ffffff',{p:[.015,.225,-.262],s:[1.5,1.1,.4]});k.add('glow',ball(.008,8),'#cfe8ff',{p:[.085,.145,-.262],s:[1,1,.4]})
  // flash a parabola
  k.add('metal',turn([[.02,-.02],[.05,.0,.02],[.115,.075,.03],[.122,.085,.006],[.112,.082,.006],[.045,.02]],28),STEEL,{p:[-.27,.445,-.03],r:[-PI/2,0,0]});k.add('metal',pipe([[-.27,.36,.0],[-.27,.445,-.02]],.026,{n:2}),STEEL)
  k.add('glow',ball(.044,14),'#fff6c8',{p:[-.27,.445,-.085]})
  for(const [x,r,h] of [[.27,.055,.04],[.17,.03,.03]]){k.add('metal',cyl(r,h,.01,20),STEEL,{p:[x,.40,0]});k.add('metal',cyl(r*.7,.012,.004,16),c.C,{p:[x,.40+h*.5,0]})}
  k.add('paint',plate(rrect(.15,.045,.012),.012,.004),'#fff',{p:[.255,.30,-.108],r:[0,B,0],zone:Z.prop2})
  k.add('leather',pipe([[-.37,.32,0],[-.45,.28,.03],[-.47,.10,.04],[-.40,-.01,.08]],.022,{n:12}),c.C);k.add('leather',pipe([[.37,.32,0],[.45,.28,.03],[.47,.10,.04],[.40,-.01,.08]],.022,{n:12}),c.C)
  return a=>inZone(a,Z.prop2,(w,h)=>{a.fillStyle=c.C;a.fillRect(0,0,w,h);a.save();a.scale(1,h/(w*.3));txt(a,'SS80',w/2,w*.155,w*.25,'#fff');a.restore()})
 },
 // forma di formaggio in piedi con lo spicchio tagliato
 formaggio(k,c){
  const ry=.255,cy=.25,R=.25,rind=rgb('#e0962a'),paste=rgb('#ffdc6b'),hole=rgb('#f2bd3e')
  k.add('leather',sculpt('form',()=>{const d=S.move(rcyl(0,0,0,R,.24,.045,'z'),0,cy,0)
   const a0=.30,a1=1.18,wedge=(x,y,z)=>{const u=-x,v=y-cy,p=u*sin(a0)-v*cos(a0),q=-u*sin(a1)+v*cos(a1);return max(p,q)*1}
   const H=[[-.09,.33,.05],[.11,.13,.042],[-.12,.15,.034],[.03,.40,.030],[.14,.27,.026],[-.02,.10,.022]].map(([x,y,r])=>sphere(x,y,-.125,r))
   const H2=[[-.13,.33,.03,.045],[-.10,.39,-.04,.036],[-.16,.30,-.06,.030]].map(([x,y,z,r])=>sphere(x,y,z,r))
   const f=cut(cut(d,wedge,.014),union(...H,...H2),.012)
   return {f,box:[-.30,-.02,-.17,.30,.55,.17],h:.024,ao:.45,shade:(x,y,z,nx,ny,nz)=>{const r=hypot(x,y-cy);if(r>R-.012)return rind;let h=1;for(const s of [...H,...H2])h=min(h,s(x,y,z));if(h<.006)return hole;return abs(z)>.112&&r>R-.032?rind:paste}}}),'#ffffff')
  // spicchio che scappa, bollo, culla di legno
  k.add('paint',plate(circle(.082),.012,.004),'#fff',{p:[.035,.255,-.126],r:[0,B,0],zone:Z.prop})
  for(const z of [-.085,.085])k.add('plastic',pipe([[-.36,.13,z],[-.26,.045,z],[0,-.0,z],[.26,.045,z],[.36,.13,z]],.032,{n:18,rad:8}),'#a9672e')
  for(const x of [-.30,.30])k.add('plastic',pipe([[x,.075,-.12],[x,.075,.12]],.026,{n:2,rad:8}),'#c4813f')
  // lo spicchio tagliato, appoggiato di fianco
  const sp=[[0,0]];for(let i=0;i<=6;i++){const t=i/6*.82;sp.push([cos(t)*.21,sin(t)*.21])}
  k.add('leather',plate(sp,.15,.014),'#ffdc6b',{p:[-.255,.01,-.03],r:[0,B-.25,0]});k.add('leather',plate([[.0,0],...sp.slice(1)].map(([x,y])=>[x*.985,y*.985]),.10,.01),'#ffdc6b',{p:[-.255,.01,-.03],r:[0,B-.25,0]})
  k.add('leather',pipe(sp.slice(1).map(([x,y])=>[x,y,0]),.05,{n:8,rad:8}),'#e0962a',{p:[-.255,.01,-.03],r:[0,B-.25,0],s:[1,1,1.5]})
  return a=>inZone(a,Z.prop,(w,h)=>{a.fillStyle='#b3231f';a.fillRect(0,0,w,h);a.save();a.scale(1,h/w);a.strokeStyle='#ffe9b0';a.lineWidth=16;a.beginPath();a.arc(w/2,w/2,w*.40,0,7);a.stroke();txt(a,'DOP',w/2,w*.42,w*.27,'#ffe9b0');txt(a,'SS80',w/2,w*.67,w*.17,'#ffe9b0');a.restore()})
 },
 // radar: base imbullonata e parabola che gira
 antenna(k,c,{mover}){
  k.add('plastic',turn([[0,0],[.21,0,.02],[.20,.07,.03],[.12,.10,.02],[.09,.17,.02],[0,.175]],28),'#3a3e52');k.add('glow',ring(.147,.010,28,6),c.A,{p:[0,.095,0],r:[PI/2,0,0]})
  for(let i=0;i<6;i++){const a=i/6*2*PI;k.add('metal',bolt(.018),STEEL,{p:[sin(a)*.175,.075,cos(a)*.175]})}
  for(const j of [-1,1]){k.add('plastic',rb(.17,.14,.20,.035),'#2b2f45',{p:[j*.32,.075,0]});for(let i=0;i<3;i++)k.add('glow',cyl(.013,.012,.004,10),i===1?'#ff5a3c':c.A,{p:[j*.32-.045+i*.045,.10,-.102],r:[PI/2,0,0]});k.add('metal',pipe([[j*.36,.14,.04],[j*.36,.34,.05],[j*.37,.46,.06]],t=>.012-.006*t,{n:4,rad:6}),STEEL);k.add('glow',ball(.02,10),c.A,{p:[j*.372,.475,.061]})
   k.add('rubber',pipe([[j*.23,.06,-.05],[j*.18,.03,-.13],[j*.10,.04,-.17]],.014,{n:8,rad:6}),'#15161d')}
  mover(k,0,.17,0,0,0,0,(g,dt,t)=>{g.rotation.y+=dt*2.1},q=>{
   q.add('metal',cyl(.055,.05,.012,18),STEEL,{p:[0,.02,0]})
   for(const j of [-1,1])q.add('metal',pipe([[j*.03,.03,.02],[j*.075,.09,.06],[j*.075,.17,.05]],.017,{n:7}),STEEL)
   const o={p:[0,.19,.03],r:[-PI/2+.42,0,0]}
   q.add('paint',turn([[.02,-.045],[.10,-.035,.03],[.20,.02,.05],[.262,.095,.004],[.270,.105,.006],[.258,.107,.005],[.18,.035,.05],[.09,-.01,.03],[0,-.018]],36),'#e9edf5',o)
   q.add('glow',ring(.264,.009,36,6),c.A,{p:[0,.19+.103*sin(.42),.03-.103*cos(.42)],r:[.42,0,0]})
   const tip=[0,.19+.23*sin(.42),.03-.23*cos(.42)]
   for(let i=0;i<3;i++){const a=i/3*2*PI+PI/2,x=cos(a)*.17,y=sin(a)*.17,z=-.045;q.add('metal',pipe([[x,.19+y*cos(.42)-z*sin(.42),.03+y*sin(.42)+z*cos(.42)],tip],.008,{n:2,rad:5}),STEEL)}
   q.add('glow',ball(.034,14),c.A,{p:tip});q.add('plastic',cyl(.06,.09,.02,16),'#2b2f45',{p:[0,.165,.085],r:[PI/2-.42,0,0]})})
  return null
 }
}
