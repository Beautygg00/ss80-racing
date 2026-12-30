// KART DI GERE: una scheda video con le ruote. Muso = guscio con ventola, coda = scheda a tre ventole con corna da demone,
// paraurti = contatti PCIe d'oro, scarichi = tubi di calore, tre agenti cubetto aggrappati dietro. Fronte +Z.
import {S,T,Kit,Z,geo,rb,pipe,turn,cyl,ball,ring,plate,rrect,circle,spring,bolt,loft,sculpt,unwrap,once,clamp,snap,Q0} from './kart-kit.js'
import {CREAM,INK,STEEL,GUN,column,seat,rearPlate,axle,shock,badge,FONT} from './kart-chassis.js'
const {cut,rbox,rcyl,rotX,move,mirror,union,smooth}=S
const {min,max,abs,sin,cos,PI,hypot}=Math
const BLK='#20232c',SLATE='#3a3f4c',SIL='#c6cdd8',CY='#16e2ff',CU='#e08a4c',GOLD='#ffc23a',PCB='#12306e',LIQ='#1fb4ff'
const pulseZ=(x,y,z)=>(z+1.8)/3.6,pulseX=x=>.5+abs(x)*.5

// ventola a pale svergolate, piano XY, guarda +Z
export function fan(k,r,n,col,hub=SIL){
 const blade=once(`bl${r}`,()=>{const P=[],N=[],I=[],m=Q0.k<1?2:4,a=[];for(let i=0;i<=m;i++){const t=i/m,q=r*(.24+.72*t),s=t*.42;for(const [w,z] of [[-.23-.03*t,-.03],[0,.012],[.23+.03*t,.034]]){const b=s+w;P.push(cos(b)*q,sin(b)*q,z*r*4);const l=hypot(.55,1);N.push(sin(b)*.55/l,-cos(b)*.55/l,1/l)}}
  for(let i=0;i<m;i++)for(let j=0;j<2;j++){const a=i*3+j;I.push(a,a+3,a+1,a+1,a+3,a+4)}return geo(P,N,null,I)})
 for(let i=0;i<n;i++)k.add('plastic',blade,col,{r:[0,0,i/n*2*PI],far:true})
 k.add('metal',turn([[r*.30,-.03],[r*.30,r*.17,.02],[r*.20,r*.22,.012],[0,r*.20]],16),hub,{r:[PI/2,0,0],far:true})
 k.add('glow',cyl(r*.085,.012,.004,10),CY,{p:[0,0,r*.212],r:[PI/2,0,0]})
}
// pozzetto della ventola: fondo nero, labbro d'argento, anello luminoso (piano XY, +Z fuori)
function shroud(k,x,y,z,r,frame=SIL){const o={p:[x,y,z],r:[PI/2,0,0]}
 k.add('plastic',cyl(r*1.02,.012,.003,24),'#0b0c11',{p:[x,y,z-.055],r:[PI/2,0,0]})
 k.add('metal',turn([[r*1.02,-.055],[r*1.02,.004],[r*1.05,.024,.01],[r*1.15,.018,.008],[r*1.17,-.014]].reverse(),28),frame,o)
 k.add('glow',ring(r*.985,.0085,30,5),CY,{p:[x,y,z+.006],pulse:(a,b,c)=>.5+.5*Math.sin(Math.atan2(b-y,a-x))})
}
// pacco di lamelle: pettine estruso, un solo pezzo. L lungo Z, w sporgenza verso +X, h altezza
const comb=(n,L,w,h)=>once(`comb${n},${L},${w},${h}`,()=>{const P=[],N=[],I=[],q=(a,b,c,d,nn)=>{const i=P.length/3;for(const p of [a,b,c,d])P.push(...p),N.push(...nn);I.push(i,i+1,i+2,i,i+2,i+3)},s=L/n,t=s*.42
 if(Q0.k<1)n=Math.ceil(n/2);const st=L/n,tt=st*.42
 for(let i=0;i<n;i++){const z=-L/2+(i+.3)*st,e=z+tt;q([w,0,e],[w,0,z],[w,h,z],[w,h,e],[1,0,0]);q([0,0,e],[w,0,e],[w,h,e],[0,h,e],[0,0,1]);q([w,0,z],[0,0,z],[0,h,z],[w,h,z],[0,0,-1]);q([0,h,e],[w,h,e],[w,h,z],[0,h,z],[0,1,0])}
 return geo(P,N,null,I)})
// corno: cono curvo con anelli
function horn(k,s=1,col='#1668e8'){k.add('paint',pipe([[0,0,0],[.075*s,.10*s,0],[.085*s,.22*s,-.01],[.015*s,.35*s,-.02]],t=>s*(.072*(1-t)**.8+.006),{n:9,rad:9}),col);k.add('metal',turn([[.066*s,-.03],[.088*s,-.025,.01],[.088*s,.012,.012],[.064*s,.02]],16),SIL)}

// --- gli agenti: tre cubetti con braccia e gambe, faccia verso -Z ---------------------
const FOLK=[{b:'#f27a2b',d:'#c9561a',f:'angry'},{b:'#5057e8',d:'#3a32b4',f:'star'},{b:'#eef1f6',d:'#bcc4d2',f:'butler'}]
function agent(k0,i,peek){const {b,d,f}=FOLK[i],k=k0.sub(0,0,0,0,PI,0),F=.128 // qui la faccia e' +Z
 k.add('plastic',rb(.30,.27,.25,.055,2),b,{p:[0,.185,0]})
 // gambe a cavalcioni sul bordo, piedi tondi; braccia: una si regge, una saluta
 if(!peek)for(const j of [-1,1]){k.add('plastic',pipe([[j*.075,.07,.03],[j*.08,.045,.13],[j*.08,-.06,.165]],.036,{n:5,rad:7}),d);k.add('plastic',ball(.045,9),d,{p:[j*.08,-.07,.18],s:[1,.75,1.3]})}
 k.add('plastic',pipe(peek?[[-.14,.17,.02],[-.20,.14,.09],[-.165,.135,.14]]:[[-.14,.17,.02],[-.215,.13,.07],[-.19,.03,.10]],.033,{n:5,rad:7}),d);if(peek)k.add('plastic',ball(.045,8),d,{p:[-.165,.125,.15],s:[1,1.1,.8]})
 k.add('plastic',pipe([[.14,.20,.02],[.225,.24,.05],[.25,.345,.06]],.033,{n:5,rad:7}),d);k.add('plastic',ball(.046,9),b,{p:[.252,.36,.062]})
 if(f==='angry')for(const j of [-1,1]){k.add('plastic',pipe([[j*.085,.245,F],[j*.035,.215,F+.004],[j*.085,.185,F]],.0125,{n:6,rad:5}),'#1c1410',{far:true})}
 else if(f==='star'){for(const j of [-1,1]){k.add('glow',ball(.025,9),'#aef4ff',{p:[j*.065,.195,F],s:[1,1.25,.5]});k.add('plastic',pipe([[j*.10,.25,F],[j*.035,.227,F+.003]],.010,{n:2,rad:5}),'#1d1a55')}
  k.add('plastic',pipe([[-.03,.135,F],[0,.125,F+.003],[.03,.135,F]],.008,{n:4,rad:5}),'#1d1a55')
  for(const a of [0,PI/2])k.add('glow',plate([[-.075,0],[0,-.016],[.075,0],[0,.016]],.014,.002),'#e6fdff',{p:[.05,.30,.105],r:[-.55,0,a]})}
 else{for(const j of [-1,1])k.add('plastic',ball(.023,9),'#1b1d26',{p:[j*.06,.21,F],s:[1,1.25,.5],far:true});k.add('plastic',pipe([[-.03,.165,F],[0,.15,F+.004],[.03,.165,F]],.008,{n:4,rad:5}),'#1b1d26')
  for(const j of [-1,1])k.add('plastic',plate(j>0?[[0,-.014],[.052,-.034],[.052,.034],[0,.014]]:[[0,.014],[-.052,.034],[-.052,-.034],[0,-.014]],.022,.005),'#20232c',{p:[0,.092,F+.004]});k.add('plastic',ball(.016,7),'#20232c',{p:[0,.092,F+.012]})}
}
// ruote: cerchio a ventola
function fanRim(r,w,_,k){const R=r*.56,f=w/2-.085,ax=[0,0,-PI/2]
 k.add('gold',turn([[R*1.03,-w/2+.03],[R*.82,-w/2+.08,.02],[0,-w/2+.13]],14),'#2b2b35',{r:ax,far:false})
 k.add('gold',turn([[R*.93,w/2-.03],[R*.86,w/2-.075,.03],[R*.82,f-.10]],26),'#1c6cf0',{r:ax})
 k.add('gold',turn([[R*1.05,w/2-.055],[R*1.05,w/2-.014,.012],[R*.955,w/2-.010,.01],[R*.92,w/2-.036]],26),SIL,{r:ax})
 k.add('gold',turn([[R*.83,f-.105],[0,f-.10]],18),'#101218',{r:ax})
 const b=k.sub(f-.045,0,0,0,PI/2,0);const n=7
 const bl=once(`rim${R}`,()=>{const P=[],N=[],I=[],m=Q0.k<1?2:4;for(let i=0;i<=m;i++){const t=i/m,q=R*(.26+.62*t),s=t*.55;for(const [v,z] of [[-.24,-.03],[-.03,.03],[.20,.045],[.25,.0]]){const a=s+v;P.push(cos(a)*q,sin(a)*q,z+.02*t);const l=hypot(.4,1),k=v===.25?[.2,-.98]:[1,.0];N.push(sin(a)*.4/l,-cos(a)*.4/l,1/l)}}
  for(let i=0;i<m;i++)for(let j=0;j<3;j++){const a=i*4+j;I.push(a,a+4,a+1,a+1,a+4,a+5)}return geo(P,N,null,I)})
 for(let i=0;i<n;i++)b.add('gold',bl,'#aeb8c8',{r:[0,0,i/n*2*PI]})
 k.add('gold',turn([[R*.34,f-.09],[R*.34,f+.0,.02],[R*.24,f+.035,.02],[0,f+.04]],18),'#1c6cf0',{r:ax});k.add('glow',cyl(R*.13,.02,.006,12),CY,{p:[f+.042,0,0],r:ax,far:false})
}

export function rtx(k,c,{mover}){
 const spin=(k0,x,y,z,rx,ry,r,n,dir)=>mover(k0,x,y,z,rx,ry,0,(o,dt,t,s)=>{o.rotation.z=(o.rotation.z+dt*dir*(7+max(0,s?.v||0)*.55+(s?.boost>0?22:0)))%(2*PI)},q=>fan(q,r,n,'#93a0b8'))
 // --- telaio: pianale a circuito stampato e longheroni -----------------------------
 k.add('plastic',rb(1.04,.07,2.5,.03),PCB,{p:[0,.262,-.12]})
 k.pair('metal',pipe([[.30,.36,1.50],[.44,.32,1.15],[.55,.31,.6],[.55,.31,-.5],[.46,.36,-.95],[.44,.44,-1.50]],.05,{n:16,rad:8}),SIL)
 // --- muso: guscio squadrato della scheda ----------------------------------------------
 const st=[[1.56,.38,.50,.10,.13],[1.42,.455,.52,.18,.16],[1.0,.485,.55,.30,.20],[.62,.47,.58,.37,.22],[.47,.43,.58,.355,.2]]
 const TA=.30,FZ=1.03,out=loft(st,4.4,{end:.07}),un=once('unRtx',()=>unwrap(out,.42,1.60,{U:1.15})),FY=un.top(FZ),R=.262
 const wellF=move(rotX(rcyl(0,0,0,R*1.03,.16,.01,'y'),TA),0,FY+.01,FZ)
 const f=cut(cut(out,wellF,.012),rbox(0,.50,.50,.70,.40,.72,.08),.03)
 k.add('paint',sculpt('noseR',()=>({f,box:[-.56,.24,.40,.56,1.02,1.62],h:.053,uv:un.uv})),'#fff')
 {const q=k.sub(0,FY+.012,FZ,TA-PI/2,0,0);shroud(q,0,0,0,R);spin(q,0,0,-.03,0,0,R*.95,9,-1)}
 // costole d'argento a X dalla ventola agli angoli, bordo laterale luminoso
 for(const [n,a] of [['f',[[.205,.8,FZ+.215],[.33,.75,1.36],[.40,.62,1.50]]],['b',[[.205,.95,FZ-.205],[.33,1.0,.72],[.395,.98,.52]]]])k.pair('metal',once('rib'+n,()=>pipe(snap(out,a,.004),.021,{n:8,rad:7})),SIL,{far:false})
 k.pair('glow',once('ledN',()=>pipe(snap(out,[[.40,.36,1.50],[.52,.38,1.25],[.55,.40,1.0],[.55,.42,.75],[.53,.43,.52]],.004),.0135,{n:12,rad:5})),CY,{pulse:pulseZ,far:false})
 // faccia: bocca a griglia, occhi cattivi, sopracciglia e corna
 k.add('plastic',plate(rrect(.50,.15,.05),.05,.015),'#0d0e14',{p:[0,.475,1.553]});for(let i=-4;i<=4;i++)k.add('metal',pipe([[i*.052,.42,1.582],[i*.052,.53,1.582]],.010,{n:1,rad:5}),SIL)
 for(const j of [-1,1]){const e=k.sub(j*.265,.625,1.505,-.42,j*.30,j*.36)
  e.add('plastic',plate(rrect(.235,.10,.045),.06,.018),BLK);e.add('glow',plate(rrect(.185,.052,.024),.03,.008),CY,{p:[0,-.006,.022]});e.add('glow',plate(rrect(.07,.036,.016),.012,.003),'#f2ffff',{p:[-j*.045,-.006,.036]});e.add('metal',pipe([[-.12,.052,.02],[.12,.052,.02]],.017,{n:2,rad:7}),SIL)}
 for(const j of [-1,1]){const h=k.sub(j*.37,.735,1.30,.10,0,-j*.22);const g=new Kit(h.base.clone().multiply(new T.Matrix4().makeScale(j,1,1)));g.b=k.b;horn(g,.86,'#2f86ff')}
 // --- paraurti: connettore PCIe ---------------------------------------------------------
 for(const [x,w] of [[-.245,.86],[.475,.42]]){k.add('plastic',rb(w,.235,.062,.022),PCB,{p:[x,.375,1.715]});const n=Math.round(w/(Q0.k<1?.142:.071)),q=Q0.k<1?.047:.0235;for(let i=0;i<n;i++)k.add('gold',plate([[-q,-.0825],[q,-.0825],[q,.0825],[-q,.0825]],.078,.010),GOLD,{p:[x-w/2+(i+.5)*w/n,.340,1.715],far:true})}
 k.add('metal',pipe([[-.70,.495,1.71],[.70,.495,1.71]],.034,{n:2,rad:9}),SIL);for(const x of [-.70,.70])k.add('metal',rb(.05,.29,.10,.02,1),SIL,{p:[x,.385,1.715]})
 k.pair('metal',pipe([[.30,.36,1.46],[.30,.40,1.70]],.042,{n:2}),GUN);k.pair('metal',bolt(.026),STEEL,{p:[.655,.45,1.75],r:[PI/2,0,0]})
 // --- cruscotto, sterzo, sedile -----------------------------------------------------------
 k.add('plastic',plate(rrect(.50,.17,.05),.05,.016),BLK,{p:[0,.885,.475],r:[-.2,PI,0]});k.add('glow',plate(rrect(.36,.085,.02),.012,.003),'#fff',{p:[0,.89,.443],r:[-.2,PI,0],zone:Z.bump})
 column(k,.56,.93);seat(k,c,{w:.88,top:1.13,z:-.70,col:'#1b1d25',trim:'#2f86ff',h:.066})
 // --- fiancate: dissipatore con cornice, calotta blu, tubi di rame passanti -----------------
 for(const j of [-1,1]){const s=new Kit(new T.Matrix4().makeScale(j,1,1));s.b=k.b
  s.add('metal',comb(15,.96,.20,.27),'#8d95a4',{p:[.575,.325,.03],far:false})
  s.add('plastic',rb(.05,.30,.98,.02,1),BLK,{p:[.575,.46,.03]})
  s.add('metal',pipe([[.775,.315,-.46],[.775,.315,.50],[.775,.60,.56],[.775,.60,-.44]].flatMap((p,i,a)=>{const n=a[(i+1)%4],l=(t)=>p.map((v,k)=>v+(n[k]-v)*t);return [l(.12),l(.5),l(.88)]}),.024,{n:26,rad:7,closed:true}),SIL)
  s.add('paint',rb(.27,.075,1.07,.034),c.C,{p:[.675,.622,.04]});s.add('glow',pipe([[.795,.648,.50],[.80,.648,.0],[.795,.648,-.42]],.011,{n:4,rad:5}),CY,{pulse:pulseZ,far:false})
  for(const y of [.40,.49])s.add('gold',pipe([[.70,y,.60],[.70,y,-.50]],.025,{n:2,rad:8}),CU,{far:false});s.add('gold',pipe([[.70,.40,.55],[.70,.41,.625],[.70,.48,.625],[.70,.49,.55]],.025,{n:7,rad:8}),CU,{far:false})
  s.add('metal',pipe([[.53,.36,.30],[.62,.36,.30]],.03,{n:1}),GUN,{far:false});s.add('metal',pipe([[.53,.36,-.25],[.62,.36,-.25]],.03,{n:1}),GUN,{far:false})
  k.add('plastic',plate(rrect(.66,.115,.03),.022,.007),'#fff',{p:[j*.792,.455,.02],r:[0,j*PI/2,0],zone:Z.side})
  // scarichi: tre tubi di calore che scappano dietro
  for(const [a,b,i] of [[0,0,0],[.088,0,1],[.044,.076,2]]){s.add('gold',pipe([[.66,.40+i*.045,-.48],[.52,.44+b*.6,-.66],[.36+a,.45+b,-1.05],[.355+a,.40+b,-1.55],[.355+a,.40+b,-1.90]],.036,{n:12,rad:8,cap:false}),CU)
   s.add('metal',turn([[.036,-.07],[.045,-.06,.008],[.048,.03,.01],[.030,.03]],9),SIL,{p:[.355+a,.40+b,-1.90],r:[-PI/2,0,0]});s.add('rubber',cyl(.032,.01,.002,7),'#07070a',{p:[.355+a,.40+b,-1.88],r:[PI/2,0,0]})}
  s.add('metal',rb(.24,.05,.05,.02,1),SIL,{p:[.40,.345,-1.72]});s.add('metal',pipe([[.44,.44,-1.48],[.44,.35,-1.72]],.026,{n:2}),GUN)}
 // --- raffreddamento a liquido: due serbatoi dietro il sedile, tubi fino al muso e alla scheda --------
 k.add('metal',rb(.80,.26,.34,.06),'#50566a',{p:[0,.56,-1.13]});k.add('plastic',cyl(.13,.07,.02,20),BLK,{p:[0,.71,-1.13],far:false});k.add('glow',ring(.092,.012,20,5),CY,{p:[0,.748,-1.13],r:[PI/2,0,0],pulse:pulseX})
 for(const j of [-1,1]){const s=new Kit(new T.Matrix4().makeScale(j,1,1));s.b=k.b
  s.add('eye',cyl(.092,.34,.02,16),LIQ,{p:[.30,.89,-1.13]});for(const y of [.70,1.08])s.add('metal',turn([[0,-.035],[.108,-.035,.012],[.108,.03,.014],[.05,.036,.008],[0,.05]],16),SIL,{p:[.30,y,-1.13]})
  for(const [a,b,d] of [[.03,.80,.03],[-.02,.90,-.02],[.02,.98,.0]])s.add('glow',ball(.012,6),'#d8f6ff',{p:[.30+a,b,-1.13-.086]})
  s.add('eye',pipe([[.30,1.12,-1.13],[.33,1.24,-1.18],[.38,1.22,-1.38],[.40,1.12,-1.52]],.032,{n:9}),LIQ)
  s.add('eye',pipe([[.36,.80,-1.08],[.50,.78,-.92],[.575,.72,-.55],[.60,.70,-.1],[.58,.72,.35],[.46,.78,.58]],.032,{n:18}),LIQ)
  s.add('metal',cyl(.045,.06,.012,12),SIL,{p:[.455,.785,.59],r:[0,0,PI/2]});s.add('metal',cyl(.045,.07,.012,12),SIL,{p:[.40,1.10,-1.53],r:[PI/2,0,0]});s.add('metal',cyl(.045,.05,.012,12),SIL,{p:[.375,.80,-1.09],r:[PI/2,0,.6]})}
 // --- LA SCHEDA: tre ventole, cornice d'argento, etichetta, corna ---------------------------------
 const b=k.sub(0,.905,-1.655,.10,PI,0) // qui +Z guarda chi insegue
 const W=1.94,H=.66
 b.add('metal',plate(rrect(W,H,.13,5),.20,.045),'#9aa3b2');b.add('plastic',plate(rrect(W-.10,H-.10,.09,5),.05,.016),BLK,{p:[0,0,.088]})
 b.add('glow',pipe(rrect(W-.055,H-.055,.105,4).map(([x,y])=>[x,y,.092]),.0105,{n:44,rad:5,closed:true}),CY,{pulse:pulseX})
 for(const x of [-.60,0,.60]){shroud(b,x,-.015,.128,.243);spin(b,x,-.015,.095,0,0,.228,9,x?1:-1)}
 for(const x of [-.30,.30])for(const v of [-1,1])for(const h of [-1,1])b.add('metal',pipe([[x,-.015+v*.09,.120],[x+h*.045,-.015+v*.195,.120],[x+h*.125,-.015+v*.275,.108]],.017,{n:3,rad:6}),SIL,{far:false})
 for(const x of [-.30,.30])b.add('metal',pipe([[x,-.135,.118],[x,.105,.118]],.020,{n:2,rad:6}),SIL)
 for(const x of [-1,1])for(const y of [-1,1])b.add('metal',bolt(.020),STEEL,{p:[x*.90,y*.265,.112],r:[PI/2,0,0]})
 // dorso verso il pilota: lamelle e piastra
 b.add('metal',comb(26,1.72,.05,.46),'#6f7786',{p:[0,-.23,-.095],r:[0,PI/2,0]});b.add('gold',pipe([[-.80,.10,-.155],[0,.13,-.16],[.80,.10,-.155]],.022,{n:4}),CU);b.add('gold',pipe([[-.80,-.08,-.155],[0,-.05,-.16],[.80,-.08,-.155]],.022,{n:4}),CU)
 // etichetta luminosa inclinata verso la camera
 {const q=b.sub(0,.372,.085,-.55,0,0);q.add('plastic',plate(rrect(.68,.165,.045),.07,.02),BLK);q.add('glow',plate(rrect(.61,.125,.02),.016,.004),'#fff',{p:[0,0,.032],zone:Z.text})}
 // contatti d'oro sotto e staffe
 for(let i=0;i<11;i++)b.add('gold',plate([[-.019,-.0375],[.019,-.0375],[.019,.0375],[-.019,.0375]],.045,.008),GOLD,{p:[-.27+i*.054,-.352,.0]});b.add('metal',rb(.05,.74,.24,.02,1),SIL,{p:[-W/2-.012,-.01,0]})
 k.pair('metal',pipe([[.44,.42,-1.42],[.52,.58,-1.52],[.54,.72,-1.56]],.04,{n:6}),SIL,{far:false});k.pair('metal',pipe([[.36,.66,-1.24],[.62,.86,-1.54]],.03,{n:2}),GUN,{far:false})
 for(const j of [-1,1]){const h=b.sub(j*.83,.325,-.01,0,0,-j*.18);const g=new Kit(h.base.clone().multiply(new T.Matrix4().makeScale(j,1,1)));g.b=k.b;horn(g,1.18,'#2f86ff')}
 // --- equipaggio: ogni agente ha la sua inerzia ---------------------------------------------------
 ;[-.585,0,.585].forEach((x,i)=>{let a=0,va=0,h=0,vh=0;const g=[1,.7,1.25][i],ph=i*2.1
  mover(b,x,i===1?.375:.315,i===1?-.13:-.03,0,PI,0,(o,dt,t,s)=>{const v=s?.v||0,goal=clamp((s?.turn||0)*.30+(s?.drift?.dir||0)*.42,-.6,.6)*g*min(1,.35+v/18),up=(s?.air>0?.10:0)+(s?.landed||0)*.05
   va+=((goal-a)*90-va*8)*dt;a+=va*dt;vh+=((up-h)*140-vh*10)*dt;h+=vh*dt
   o.rotation.z=a+sin(t*2.3+ph)*.05;o.rotation.x=(s?.boost>0?-.32:0)*.8+sin(t*1.7+ph)*.03;o.position.y=max(-.01,h+abs(sin(t*(4+v*.25)+ph))*.014*min(1,.3+v/12))},q=>agent(q,i,i===1))})
 // --- coda da demone: esce da sotto e si arriccia di lato --------------------------------------------
 {let a=0;mover(k,.72,.60,-1.68,0,0,0,(o,dt,t,s)=>{a+=(-(s?.turn||0)*.22-a)*min(1,dt*5);o.rotation.y=a+sin(t*2.1)*.07;o.rotation.z=sin(t*1.6)*.05+(s?.boost>0?sin(t*31)*.03:0)},q=>{
  q.add('paint',pipe([[-.10,.05,.06],[.02,-.10,-.02],[.20,-.17,-.12],[.38,-.06,-.16],[.41,.15,-.16],[.35,.34,-.15],[.42,.50,-.15]],t=>.052-.028*t,{n:16,rad:8}),'#2f86ff')
  q.add('paint',plate([[0,-.06],[.115,-.075],[.05,.03],[0,.17],[-.05,.03],[-.115,-.075]],.07,.026),'#2f86ff',{p:[.445,.555,-.15],r:[0,PI,.42]})})}
 // --- sospensioni ----------------------------------------------------------------------------------
 axle(k,1.0,.41,.36,.67);if(Q0.k===1)shock(k,[.44,.74,.90],[.625,.50,.98],'#2f86ff');k.add('metal',pipe([[-.62,.5,-1],[.62,.5,-1]],.06,{n:2}),SIL)
 rearPlate(k,c,.31,-1.84,0,.58);k.add('metal',pipe([[-.36,.38,-1.72],[-.24,.33,-1.80],[.24,.33,-1.80],[.36,.38,-1.72]],.026,{n:7,rad:7}),GUN)
 const paint=a=>{
  un.paint(a,p=>{const q=p.a
   p.stripe([[1.62,-.36],[.42,-.36],[.42,.36],[1.62,.36]],BLK)
   for(const j of [-1,1]){p.stripe([[1.62,j*.36],[.42,j*.36],[.42,j*.385],[1.62,j*.385]],'#c6cdd8')
    for(let i=0;i<5;i++)p.line([[.60+i*.042,j*.10],[.60+i*.042,j*.29]],'#454b5a',.014)
    p.side(j,1.27,un.top(1.27)-.60,()=>{q.fillStyle='#fff';q.font=`italic 900 .15px ${FONT}`;q.textAlign='center';q.textBaseline='middle';q.fillText('RTX',0,0)})}
   p.top_(1.405,0,()=>{q.fillStyle='#fff';q.font=`900 .085px ${FONT}`;q.textAlign='center';q.textBaseline='middle';q.fillText('SS80',0,0)})})
  const lab=(z,bg,t,col,s)=>{const [x,y,w,h]=z;a.save();a.beginPath();a.rect(x,y,w,h);a.clip();a.translate(x,y);a.fillStyle=bg;a.fillRect(0,0,w,h);a.fillStyle=col;a.font=`italic 900 ${h*s}px ${FONT}`;a.textAlign='center';a.textBaseline='middle';const m=a.measureText(t).width;a.translate(w/2,h*.53);a.scale(min(1,(w-30)/m),1);a.fillText(t,0,0);a.restore()}
  lab(Z.text,'#0b2a50','RTX SS80','#d9fbff',.98);lab(Z.bump,'#062033','07 · TOKEN 1.000.000.000','#36f0ff',.42)
  {const [x,y,w,h]=Z.side;a.save();a.translate(x,y);a.fillStyle='#14161d';a.fillRect(0,0,w,h);a.fillStyle='#fff';a.translate(w/2,h*.52);a.scale(1,(h/w)/(.115/.66));a.font=`italic 900 56px ${FONT}`;a.textAlign='center';a.textBaseline='middle';const m=a.measureText('TOKENMAXXING').width;a.scale(min(1,(w-40)/m),1);a.fillText('TOKENMAXXING',0,0);a.restore()}
 }
 return {paint,exhausts:[new T.Vector3(.40,.43,-1.95),new T.Vector3(-.40,.43,-1.95)],wheels:{f:[.90,.41,.42,1.0],r:[.86,.50,.54,-1.0]},style:'lite',wheelKit:fanRim}
}
