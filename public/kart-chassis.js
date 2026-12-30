// KART / TELAI: standard (tubi), formula (siluro), buggy (rally), classic (roadster anni 50).
// Ogni telaio riempie il Kit k con i colori c={C,A,D,W} e restituisce i punti chiave. Fronte +Z, +X = sinistra.
import {S,T,Z,rb,pipe,turn,cyl,ball,ring,plate,rrect,circle,spring,bolt,loft,sculpt,unwrap,once,clamp,snap,rimPath,well,arcSweep,archEdge,dense,liner} from './kart-kit.js'
const {smooth,cut,inter,union,mirror,rbox,rcyl,ellipsoid,cone,sphere,torus,move,rotX,rotY,rotZ,grow,tube,rgb}=S
const {min,max,abs,sin,cos,PI,hypot}=Math
export const INK='#23222c',STEEL='#b3bac6',GUN='#6a707d',CREAM='#fff6e2',LAMP='#fff1b8',RED='#ff2a1c'
const planar=(zone,x0,x1,y0,y1)=>({zone,fn:(x,y)=>[(x-x0)/(x1-x0),(y-y0)/(y1-y0)]})
// fianco: disegno piano (z,y) sulla faccia esterna, leggibile da entrambi i lati
const flank=(z0,z1,y0,y1)=>({zone:Z.side,fn:(x,y,z,nx)=>nx*Math.sign(x)<-.35?null:[x>0?(z1-z)/(z1-z0):(z-z0)/(z1-z0),(y-y0)/(y1-y0)]})

// --- pezzi comuni -------------------------------------------------------------
export function steeringWheel(k,c){ // piano XY, +Z = lontano dal pilota
 k.add('rubber',ring(.33,.047,36,9),'#3a3942')
 for(const a of [0,PI*.80,PI*1.20])k.add('metal',pipe([[0,.07,.03],[0,.18,.012],[0,.31,0]],.024,{n:5,rad:8}),STEEL,{r:[0,0,a+PI/2+(a?0:-PI/2)]})
 k.add('plastic',turn([[0,-.05],[.085,-.05,.02],[.10,.0,.02],[.085,.03,.02],[0,.035]],22),c.D,{r:[-PI/2,0,0]})
 k.add('plastic',plate(circle(.066),.012,.004),'#fff',{p:[0,0,-.037],r:[0,PI,0],zone:Z.round})
}
export function column(k,z,y){k.add('metal',pipe([[0,1.12,.45],[0,(1.12+y)/2,(.45+z)/2],[0,y,z]],.045,{n:4}),GUN)}
// sedile avvolgente scolpito
export function seat(k,c,{w=.92,top=1.17,z=-.74,col=INK,trim=c.A,h=.05}={}){
 const hw=w/2,g=sculpt(`seat${w}${top}${z}${h}`,()=>{
  const back=rotX(rbox(0,0,0,w,top-.5,.17,.08),-.16),f=smooth(.12,move(back,0,(top+.5)/2,z),rbox(0,.47,-.36,w,.2,.80,.09),mirror(tube([[hw-.05,.56,.02,.07],[hw-.03,.66,-.4,.10],[hw-.04,.86,z+.1,.11],[hw-.09,top-.12,z-.06,.08]])))
  return {f:cut(f,smooth(.1,rotX(rbox(0,top-.33,z+.13,w*.62,.9,.12,.05),0),rbox(0,.66,-.3,w*.66,.2,.62,.09)),.06),box:[-hw-.12,.3,z-.3,hw+.12,top+.12,.16],h}})
 k.add('leather',g,col)
 k.add('leather',once(`pip${w}${top}${z}`,()=>pipe(snap(g.userData.f,dense([[hw-.03,.62,.06],[hw+.035,.74,-.4],[hw+.02,.96,z+.06],[hw-.09,top-.015,z-.10],[hw-.24,top+.045,z-.115],[0,top+.055,z-.118],[-hw+.24,top+.045,z-.115],[-hw+.09,top-.015,z-.10],[-hw-.02,.96,z+.06],[-hw-.035,.74,-.4],[-hw+.03,.62,.06]]),.012),.027,{n:44,rad:7})),trim)
}
// targa posteriore con cornice; tondo numerato
export function rearPlate(k,c,y,z,tilt=0,w=.74){const s=k.sub(0,y,z,tilt,PI,0)
 s.add('plastic',plate(rrect(w+.06,w*.28+.06,.06),.05,.016),INK);s.add('plastic',plate(rrect(w,w*.28,.045),.03,.008),'#fff',{p:[0,0,.022],zone:Z.plate})
 for(const j of [-1,1])s.add('metal',bolt(.014),STEEL,{p:[j*(w/2-.035),0,.037],r:[PI/2,0,0]})}
function roundel(k,p,r,s=.3){const q=k.sub(...p,...r);q.add('plastic',plate(circle(s/2),.035,.012),'#fff',{zone:Z.round})}
export function tail(k,x,y,z,r=.075,col=RED){for(const j of [-1,1]){k.add('metal',turn([[r*.7,-.05],[r*1.3,-.05,.01],[r*1.3,.02,.014],[r*.98,.03,.008],[r*.98,.01]],20),STEEL,{p:[j*x,y,z],r:[-PI/2,0,0]});k.add('glow',turn([[r*.98,0],[r*.9,.035,.02],[0,.05]],18),col,{p:[j*x,y,z],r:[-PI/2,0,0]});k.add('glow',cyl(r*.45,.02,.006,12),'#ff8d6e',{p:[j*x,y,z-.045],r:[PI/2,0,0]})}}
export function lamp(k,x,y,z,r,{ring:col=INK,mesh=false,tilt=0,yaw=0}={}){const s=k.sub(x,y,z,tilt,yaw,0),R=[PI/2,0,0]
 s.add('plastic',turn([[0,-.16],[r*.55,-.15,.04],[r*1.08,-.02,.04],[r*1.2,.05,.02],[r*1.17,.085,.018],[r*.98,.085,.01],[r*.95,.03]],28),col,{r:R})
 s.add('metal',turn([[r*.98,.075],[r*.98,.095,.006],[r*.86,.095,.006],[r*.86,.05]],28),STEEL,{r:R})
 s.add('glow',turn([[r*.92,.045],[r*.8,.07,.02],[0,.10]],24),LAMP,{r:R})
 s.add('glow',cyl(r*.38,.02,.008,16),'#ffffff',{p:[0,0,.092],r:R})
 for(let i=-2;i<=2;i++)s.add('plastic',pipe([[i*r*.32,-r*.86*Math.sqrt(1-(i*.36)**2),.088],[i*r*.32,0,.118],[i*r*.32,r*.86*Math.sqrt(1-(i*.36)**2),.088]],mesh?.0065:.005,{n:5,rad:5}),mesh?'#8f8152':'#cbb988')
}
// scarico curvo con anelli: gomma scura, punta chiara, bocca nera
export function exhaust(k,pts,r,{tip=CREAM,body='#34333d',rings=3,flare=1.16}={}){
 const cv=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),false,'centripetal'),e=cv.getPointAt(1),d=cv.getTangentAt(1),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d)
 for(const j of [1,-1]){const mx=new T.Matrix4().makeScale(j,1,1)
  k.add('plastic',pipe(pts,r,{n:18,rad:14,cap:false}),body,{m:mx})
  for(let i=0;i<rings;i++){const t=.42+i*.085,p=cv.getPointAt(t),a=cv.getTangentAt(t);k.add('metal',ring(r*1.02,r*.13,20,6),GUN,{m:mx.clone().multiply(new T.Matrix4().compose(p,new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),a),new T.Vector3(1,1,1)))})}
  const m=mx.clone().multiply(new T.Matrix4().compose(e,q,new T.Vector3(1,1,1)))
  k.add('paint',turn([[r*1.02,-r*1.25],[r*1.12,-r*1.2,.01],[r*1.12,-r*.6,.01],[r*1.02,-r*.55]],24),tip,{m})
  k.add('metal',turn([[r*1.0,-r*.5],[r*flare,-r*.35,.02],[r*flare*1.06,r*.42,.025],[r*.86,r*.44,.02],[r*.84,r*.34]],24),STEEL,{m});k.add('rubber',turn([[r*.86,r*.40],[r*.76,-r*.55,.02],[0,-r*.6]],20),'#08080a',{m})
 }
 const o=e.clone().addScaledVector(d,r*.45);return [o,new T.Vector3(-o.x,o.y,o.z)]
}
export function shock(k,a,b,col){k.pair('metal',pipe([a,b],.028,{n:2,rad:8}),STEEL);k.pair('metal',spring(a,b,.068,.019,6),col)
 for(const p of [a,b])k.pair('metal',ball(.05,12),STEEL,{p})}
// asse con bracci: xi = attacco telaio, xo = mozzo
export function axle(k,z,y,xi,xo,{r=.045,col=STEEL}={}){
 k.pair('metal',pipe([[xi,y,z],[xo,y,z]],r,{n:2}),col);k.pair('metal',turn([[0,-.11],[.075,-.11,.02],[.075,.11,.02],[0,.11]],14),GUN,{p:[xo-.02,y,z]})
 for(const s of [-1,1])k.pair('metal',pipe([[xi,y-.09,z+s*.24],[xo-.02,y-.085,z]],.027,{n:2,rad:8}),GUN)
}
function engine(k,c,y,z,w=.62){ // bicilindrico alettato
 k.add('metal',rb(w,.30,.44,.07),'#565b66',{p:[0,y,z]})
 for(const j of [-1,1]){for(let i=0;i<4;i++)k.add('metal',cyl(.115-.006*(i===3),.024,.008,18),i===3?c.A:STEEL,{p:[j*w*.27,y+.18+i*.042,z]});k.add('metal',cyl(.075,.2,.01,14),GUN,{p:[j*w*.27,y+.2,z]})}
 k.add('metal',turn([[0,-.03],[.135,-.03,.01],[.135,.0,.012],[.112,.012,.008],[.112,.03,.01],[.128,.04,.008],[.128,.06,.012],[.095,.062,.01],[.085,.035,.01],[.04,.035,.01],[.035,.075,.012],[0,.08]],24),c.A,{p:[0,y,z-.225],r:[-PI/2,0,0]});for(let i=0;i<4;i++)k.add('metal',ball(.013,6),INK,{p:[cos(i*PI/2+.4)*.062,y+sin(i*PI/2+.4)*.062,z-.262]})
}

// === STANDARD ==================================================================
export function standard(k,c){
 // pianale e tubi
 k.add('plastic',rb(1.0,.075,2.0,.036),INK,{p:[0,.265,-.02]})
 k.pair('metal',pipe([[.24,.33,1.46],[.40,.31,1.18],[.53,.31,.62],[.545,.31,-.5],[.44,.36,-.9],[.42,.44,-1.42]],.056,{n:20,rad:10}),STEEL)
 k.add('metal',pipe([[-.42,.44,-1.42],[-.3,.46,-1.52],[.3,.46,-1.52],[.42,.44,-1.42]],.05,{n:12}),STEEL)
 // gabbia laterale: tubi alti che abbracciano il pilota
 k.pair('metal',pipe([[.30,.52,1.02],[.46,.60,.60],[.545,.60,.2],[.56,.58,-.36],[.50,.72,-.74],[.42,.80,-1.0],[.40,.80,-1.44]],.045,{n:20}),STEEL)
 k.add('metal',pipe([[-.40,.80,-1.44],[-.3,.80,-1.5],[.3,.80,-1.5],[.40,.80,-1.44]],.045,{n:12}),STEEL)
 for(const z of [.42,-.2])k.pair('metal',pipe([[.545,.31,z],[.55,.60,z-.02]],.03,{n:2}),STEEL)
 k.pair('metal',pipe([[.42,.44,-1.40],[.40,.80,-1.42]],.036,{n:2}),STEEL)
 // muso scolpito
 const st=[[1.50,.265,.44,.085,.10],[1.40,.31,.45,.165,.13],[1.15,.325,.48,.29,.17],[.85,.30,.52,.37,.20],[.60,.265,.56,.385,.2],[.50,.25,.57,.36,.18]]
 const f=loft(st,2.7,{end:.09}),un=once('unStandard',()=>unwrap(f,.44,1.56,{U:1.0}))
 k.add('paint',sculpt('cowl',()=>({f,box:[-.42,.2,.42,.42,1.04,1.6],h:.036,uv:un.uv})),'#fff')
 // cruscotto e guarnizione
 k.add('plastic',plate(rrect(.40,.40,.12),.06,.02),INK,{p:[0,.735,.515],r:[0,PI,0]})
 for(const j of [-1,1]){k.add('metal',ring(.066,.012,20,6),STEEL,{p:[j*.085,.80,.478]});k.add('glow',cyl(.058,.012,.004,18),j<0?c.A:'#eafcff',{p:[j*.085,.80,.482],r:[PI/2,0,0]})}
 column(k,.60,.90)
 // paraurti: guscio scuro, piastra chiara, tasselli di gomma inclinati verso l'esterno
 const bend=(g,q)=>(x,y,z)=>g(x,y,z+q*x*x),stad=(w,h,d,r)=>(x,y,z)=>{const e=hypot(max(abs(x)-(w-h)/2,0),y)-h/2+r,t=abs(z)-d/2+r;return min(max(e,t),0)+hypot(max(e,0),max(t,0))-r}
 const pose=g=>rotX(move(g,0,.405,1.70),0)
 k.add('paint',sculpt('bumpA',()=>({f:pose(bend(stad(1.30,.40,.13,.055),.20)),box:[-.72,.16,1.4,.72,.66,1.82],h:.04})),c.D)
 k.add('paint',sculpt('bumpB',()=>({f:pose(move(bend(stad(1.17,.285,.12,.045),.20),0,0,.045)),box:[-.66,.2,1.5,.66,.6,1.86],h:.036,uv:planar(Z.bump,-.585,.585,.262,.548)})),'#fff')
 const bz=x=>1.806-.20*x*x,yaw=x=>Math.atan(.4*x)
 for(const j of [-1,1]){
  k.add('metal',bolt(.036),STEEL,{m:new T.Matrix4().compose(new T.Vector3(j*.475,.405,bz(.475)-.005),new T.Quaternion().setFromEuler(new T.Euler(PI/2,0,-j*yaw(.475),'YXZ')).premultiply(new T.Quaternion()),new T.Vector3(1,1,1))})
  for(const [x,l] of [[.21,.062],[.325,.062]])k.add('plastic',pipe([[-l*.55,-l,0],[l*.55,l,0]],.028,{n:3,rad:10}),c.C,{p:[j*x,.405,bz(x)-.004],r:[0,j*yaw(x),0],s:[j,1,.75]})
 }
 k.pair('metal',pipe([[.24,.33,1.44],[.26,.38,1.58],[.27,.40,1.68]],.05,{n:5}),STEEL)
 // avantreno
 axle(k,1.0,.41,.20,.67);k.pair('metal',pipe([[.22,.60,1.10],[.655,.52,1.01]],.026,{n:2}),GUN);k.pair('metal',pipe([[.22,.60,.86],[.655,.52,.99]],.026,{n:2}),GUN)
 shock(k,[.335,.83,.80],[.625,.50,.97],c.A)
 // fiancate con presa d'aria e pinna davanti alla ruota
 const pod=smooth(.10,loft([[.60,.10,.44,.10,.09],[.48,.15,.44,.15,.13],[.15,.175,.45,.18,.15],[-.20,.17,.48,.25,.17],[-.42,.13,.54,.36,.19]],3,{x:.75,end:.09}),
  loft([[-.18,.09,.70,.12,.2],[-.36,.115,.78,.26,.2],[-.52,.09,.86,.30,.12],[-.60,.05,.92,.26,.02]],2.4,{x:.75,end:.05}))
 const podF=mirror(cut(pod,ellipsoid(.76,.465,.64,.105,.09,.17),.03))
 k.add('paint',sculpt('podS',()=>({f:podF,box:[-1.0,.22,-.72,1.0,1.28,.68],h:.042,uv:flank(-.62,.62,.28,1.20)})),'#fff')
 k.pair('plastic',ball(1,18),'#15141a',{p:[.76,.465,.55],s:[.088,.075,.05]})
 for(const y of [-.03,.03])k.pair('metal',pipe([[.69,.465+y,.60],[.83,.465+y,.60]],.011,{n:2,rad:6}),STEEL)
 for(const z of [.2,-.2])k.pair('metal',pipe([[.54,.45,z],[.66,.45,z]],.034,{n:2}),GUN)
 seat(k,c)
 // retrotreno
 k.add('metal',pipe([[-.62,.5,-1],[.62,.5,-1]],.062,{n:2}),STEEL);k.add('metal',cyl(.19,.05,.014,24),c.A,{p:[.33,.5,-1],r:[0,0,PI/2]})
 for(const j of [-1,1])k.add('metal',cyl(.10,.10,.02,18),GUN,{p:[j*.55,.5,-1],r:[0,0,PI/2]})
 engine(k,c,.56,-1.17,.60)
 const ex=exhaust(k,[[.20,.60,-1.20],[.33,.58,-1.42],[.42,.62,-1.60],[.47,.73,-1.80]],.128,{rings:2})
 // portapacchi
 k.add('plastic',rb(.86,.055,.46,.026),INK,{p:[0,.865,-1.22]})
 for(const j of [-1,1])k.add('metal',pipe([[j*.42,.89,-1.02],[j*.43,.93,-1.05],[j*.43,.93,-1.40],[j*.42,.89,-1.44]],.02,{n:10,rad:7}),STEEL)
 // paraurti posteriore, targa, fanali
 k.add('metal',pipe([[-.50,.46,-1.42],[-.60,.38,-1.62],[-.50,.36,-1.80],[0,.36,-1.85],[.50,.36,-1.80],[.60,.38,-1.62],[.50,.46,-1.42]],.052,{n:26,rad:10}),STEEL)
 rearPlate(k,c,.36,-1.915);tail(k,.56,.38,-1.77,.055)
 const {C,A,D}=c
 const paint=a=>{
  un.paint(a,p=>{const q=p.a
   p.stripe([[1.56,-.085],[.44,-.15],[.44,.15],[1.56,.085]],CREAM)
   for(const j of [-1,1]){p.stripe([[1.56,j*.105],[.44,j*.178],[.44,j*.205],[1.56,j*.125]],A);p.line([[1.30,j*.40],[.62,j*.42]],'#0005',.014)}
   p.band(.51,.05,D);p.band(.545,.012,'#0004')
   for(const j of [-1,1])for(let i=0;i<3;i++){q.fillStyle='#17161d';q.save();q.translate(j*(.43+i*.0),-p.s(.98-i*.085));q.beginPath();q.roundRect(-.06,-.015,.12,.03,.015);q.fill();q.restore()}
   p.top_(1.02,0,()=>badge(q,c,.185))
  })
  sideArt(a,c,.62)
  bumpArt(a,c)
 }
 return {paint,exhausts:ex,mount:[0,.893,-1.22],mountScale:1,wheels:{f:[.90,.41,.42,1.0],r:[.855,.50,.56,-1.0]},style:'kart',shake:1}
}


// tappo di vernice nell'abitacolo + bordo imbottito
export const padding=(k,f,cz,rx,rz,col,r=.05)=>k.add('leather',once(`rim${cz}${rx}${rz}`,()=>pipe(rimPath(f,cz,rx,rz,2.6,32,.006),r,{n:44,rad:8,closed:true})),col)
export function dash(k,c,y,z,w=.42){k.add('plastic',plate(rrect(w,.24,.10),.06,.02),INK,{p:[0,y,z],r:[-.25,PI,0]});for(const j of [-1,1]){k.add('metal',ring(.066,.012,18,6),STEEL,{p:[j*.09,y+.02,z-.036],r:[-.25,0,0]});k.add('glow',cyl(.058,.012,.004,16),j<0?c.A:'#eafcff',{p:[j*.09,y+.02,z-.034],r:[PI/2-.25,0,0]})}}

// === FORMULA: siluro monoposto =================================================
export function formula(k,c){
 const st=[[1.74,.27,.50,.17,.16],[1.45,.375,.52,.265,.22],[1.0,.44,.55,.335,.26],[.42,.50,.56,.375,.27],[-.3,.555,.56,.37,.27],[-.95,.47,.57,.38,.27],[-1.35,.35,.59,.30,.22],[-1.64,.22,.61,.19,.16]]
 const out=loft(st,2.35,{end:.15}),W=well(-.17,.43,.60,.50),un=once('unFormula',()=>unwrap(out,-1.66,1.76,{U:1.2,inside:W}))
 const mouth=ellipsoid(0,.50,1.80,.215,.115,.17),f=cut(cut(out,W,.03),mouth,.03)
 k.add('paint',sculpt('torpedo',()=>({f,box:[-.62,.22,-1.72,.62,1.0,1.80],h:.047,uv:un.uv})),'#fff')
 // bocca: fondo scuro, lamelle, labbro
 k.add('plastic',ball(1,20),'#101015',{p:[0,.50,1.66],s:[.215,.115,.055]})
 for(let i=-4;i<=4;i++){const x=i*.042,h=.104*Math.sqrt(1-(x/.215)**2);k.add('metal',pipe([[x,.5-h,1.70],[x,.5,1.725],[x,.5+h,1.70]],.0095,{n:4,rad:5}),GUN)}
 const lipP=Array.from({length:30},(_,i)=>{const t=i/30*2*PI;return [cos(t)*.222,.50+sin(t)*.122,1.70]})
 k.add('metal',once('lipF',()=>pipe(lipP.map(([x,y])=>{let z=1.8;for(let i=0;i<60;i++){const d=out(x,y,z);if(d<.001)break;z-=max(.001,d*.7)}return [x,y,z]}),.020,{n:44,rad:7,closed:true})),STEEL)
 padding(k,out,-.17,.44,.61,INK,.052)
 k.add('plastic',rb(.78,.06,1.08,.028),INK,{p:[0,.52,-.17]})
 dash(k,c,.93,.47,.40);column(k,.50,.96)
 seat(k,c,{w:.80,top:1.18,z:-.68})
 // avantreno e retrotreno scoperti
 axle(k,1.0,.41,.38,.70,{r:.05,col:c.A});k.pair('metal',pipe([[.38,.66,1.10],[.69,.52,1.01]],.026,{n:2}),GUN);k.pair('metal',pipe([[.40,.66,.88],[.69,.52,.99]],.026,{n:2}),GUN);shock(k,[.41,.80,.86],[.655,.50,.98],c.A)
 axle(k,-1.0,.50,.40,.62,{r:.07});k.pair('metal',cyl(.12,.07,.02,18),c.A,{p:[.535,.50,-1],r:[0,0,PI/2]})
 // presa d'aria laterale in rilievo
 k.pair('paint',sculpt('scoopF',()=>({f:cut(loft([[.32,.10,.60,.115,.12],[.1,.115,.60,.12,.13],[-.3,.085,.60,.10,.10],[-.62,.03,.60,.04,.04]],3,{x:.55,end:.05}),ellipsoid(.575,.60,.38,.066,.08,.18),.02),box:[.38,.42,-.68,.72,.78,.38],h:.029})),c.D)
 k.pair('plastic',ball(1,14),'#101015',{p:[.575,.60,.30],s:[.068,.082,.05]})
 // scarichi a corno dietro il pilota
 const ex=exhaust(k,[[.33,.72,-.86],[.47,.98,-.93],[.63,1.13,-1.10],[.73,1.25,-1.42]],.125,{rings:3,flare:1.12})
 // coda
 k.add('metal',ring(.155,.022,26,7),STEEL,{p:[0,.62,-1.622],s:[1.0,.86,1]});k.add('plastic',cyl(.15,.03,.01,22),'#17161c',{p:[0,.62,-1.622],r:[PI/2,0,0],s:[1,1,.86]});k.add('glow',turn([[.10,0],[.085,.035,.02],[0,.05]],18),RED,{p:[0,.62,-1.63],r:[-PI/2,0,0]})
 for(let i=-1;i<=1;i++)k.add('metal',pipe([[i*.05,.52,-1.67],[i*.05,.62,-1.70],[i*.05,.72,-1.67]],.009,{n:4,rad:5}),STEEL)
 k.pair('metal',pipe([[.16,.46,-1.40],[.24,.36,-1.58],[.22,.33,-1.74]],.036,{n:8}),STEEL);rearPlate(k,c,.33,-1.79,0,.70)
 k.add('plastic',rb(.80,.05,.42,.024),INK,{p:[0,.965,-1.17]});k.pair('metal',pipe([[.30,.76,-1.10],[.34,.95,-1.12]],.03,{n:2}),STEEL);k.pair('metal',pipe([[.26,.72,-1.28],[.32,.95,-1.28]],.03,{n:2}),STEEL)
 const paint=a=>{un.paint(a,p=>{const q=p.a
   p.stripe([[1.80,-.06],[-1.7,-.17],[-1.7,.17],[1.80,.06]],CREAM)
   for(const j of [-1,1])p.stripe([[1.80,j*.085],[-1.7,j*.20],[-1.7,j*.24],[1.80,j*.11]],c.A)
   p.band(1.50,.13,CREAM);p.band(1.415,.03,c.A);p.band(1.585,.03,c.A)
   for(const z of [.62,-.92])p.line([[z,-1.1],[z,1.1]],'#0006',.012)
   for(const j of [-1,1]){p.line([[1.40,j*.52],[-1.3,j*.60]],'#0004',.010)
    p.side(j,.60,p.top(.60)-.42,()=>{q.fillStyle='#fff';q.font=`italic 900 .115px ${FONT}`;q.textAlign='center';q.textBaseline='middle';q.fillText('TOKEN',0,0)})
    p.side(j,-1.02,p.top(-1.02)-.50,()=>badge(q,c,.12))}
   p.top_(.98,0,()=>badge(q,c,.20))})
  bumpArt(a,c)}
 return {paint,exhausts:ex,mount:[0,.988,-1.17],mountScale:.98,wheels:{f:[.915,.41,.42,1.0],r:[.86,.50,.56,-1.0]},style:'formula',rim:c.A}
}

// === BUGGY: rally tozzo =========================================================
export function buggy(k,c){
 const st=[[1.44,.47,.67,.17,.20],[1.15,.49,.67,.225,.25],[.55,.53,.67,.285,.29],[-.1,.60,.67,.27,.29],[-.7,.58,.67,.31,.29],[-1.48,.50,.68,.27,.24]]
 const out=loft(st,4.6,{end:.09}),W=well(-.17,.46,.60,.50,3.4),un=once('unBuggy',()=>unwrap(out,-1.5,1.46,{U:1.25,inside:W}))
 const arch=(y,z,r)=>rcyl(.95,y,z,r,.9,.02,'x')
 const f=cut(cut(out,W,.03),mirror(arch(.54,-1.0,.62)),.03)
 k.add('paint',sculpt('tub',()=>({f,box:[-.66,.32,-1.56,.66,1.04,1.52],h:.054,uv:un.uv})),'#fff')
 // parafanghi di plastica a contrasto
 // lamiera calandrata con bordo di gomma, concentrica alla ruota
 for(const [y,z,R0,x0,x1,a0,a1,n] of [[.46,1.0,.55,.46,1.12,-1.30,1.22,20],[.54,-1.0,.61,.52,1.10,-.72,1.32,20]]){
  const T_=.055,sec=rrect(x1-x0,T_,.026,3).map(([u,v])=>[(x0+x1)/2+u,R0+T_/2+v])
  k.pair('plastic',once(`gu${z}`,()=>arcSweep(sec,y,z,a0,a1,n)),c.A)
  const e=(x,r,q=0)=>Array.from({length:15},(_,i)=>{const t=a0+q+(a1-a0-2*q)*i/14;return [x,y+cos(t)*r,z+sin(t)*r]})
  k.pair('rubber',once(`gb${z}`,()=>pipe(e(x1,R0+T_/2),.040,{n:22,rad:8})),'#2c2b34')
  for(const t of [a0+.32,(a0+a1)/2,a1-.32])k.pair('metal',bolt(.021),STEEL,{p:[x0+.17,y+cos(t)*(R0+T_-.002),z+sin(t)*(R0+T_-.002)],r:[t,0,0]})
 }
 for(const [y,z,r] of [[.86,1.0,1.02],[.86,-1.0,1.15]])k.pair('metal',pipe([[.40,y,z],[.56,r-.0,z]],.03,{n:2}),GUN)
 // frontale: griglia nera e tre fari dietro la rete
 k.add('plastic',plate(rrect(1.0,.36,.12),.10,.03),INK,{p:[0,.665,1.45]})
 for(const x of [-.335,0,.335])lamp(k,x,.70,x?1.50:1.54,.138,{mesh:true})
 k.add('metal',pipe([[-.62,.46,1.36],[-.60,.45,1.60],[-.42,.44,1.72],[.42,.44,1.72],[.60,.45,1.60],[.62,.46,1.36]],.058,{n:26,rad:10}),STEEL)
 k.add('plastic',plate(rrect(.80,.19,.07),.07,.025),c.D,{p:[0,.44,1.775],r:[-.12,0,0]});k.add('plastic',plate(rrect(.70,.12,.04),.02,.006),'#fff',{p:[0,.4445,1.815],r:[-.12,0,0],zone:Z.text})
 // cofano: presa d'aria in rilievo
 k.add('plastic',sculpt('hoodB',()=>({f:cut(loft([[1.20,.17,.90,.05,.10],[1.10,.19,.90,.085,.10],[.80,.17,.94,.06,.10],[.66,.12,.95,.02,.1]],3.4,{end:.04}),rbox(0,.945,1.22,.27,.052,.16,.02),.012),box:[-.24,.82,.6,.24,1.04,1.26],h:.03})),INK)
 for(let i=-2;i<=2;i++)k.add('metal',pipe([[i*.05,.92,1.17],[i*.05,.97,1.17]],.007,{n:2,rad:5}),GUN)
 padding(k,out,-.17,.47,.61,INK,.05);k.add('plastic',rb(.84,.06,1.08,.028),INK,{p:[0,.52,-.17]})
 dash(k,c,.99,.50,.46);column(k,.52,1.0);seat(k,c,{w:.84,top:1.18,z:-.68})
 axle(k,1.0,.46,.40,.70,{r:.05});axle(k,-1.0,.54,.24,.62,{r:.07});k.pair('metal',spring([.36,.92,-1.0],[.52,.58,-1.0],.07,.02,5),c.C)
 // roll-bar con due faretti posteriori
 k.add('metal',pipe([[-.44,.84,-.86],[-.49,1.20,-.90],[-.42,1.42,-.92],[-.2,1.46,-.92],[.2,1.46,-.92],[.42,1.42,-.92],[.49,1.20,-.90],[.44,.84,-.86]],.05,{n:30,rad:9}),c.C)
 k.pair('metal',pipe([[.49,1.20,-.90],[.46,1.05,-1.20],[.40,.90,-1.42]],.036,{n:8}),c.C)
 // fiancata: predellino
 k.pair('metal',pipe([[.56,.36,.36],[.72,.34,.26],[.74,.34,-.2],[.56,.36,-.36]],.045,{n:16}),STEEL)
 // coda
 k.add('plastic',plate(rrect(.92,.40,.12),.08,.025),INK,{p:[0,.70,-1.475],r:[0,PI,0]})
 for(let i=-3;i<=3;i++)k.add('metal',pipe([[i*.062,.63,-1.53],[i*.062,.80,-1.53]],.014,{n:2,rad:6}),GUN)
 tail(k,.345,.76,-1.53,.078);for(const j of [-1,1])k.add('glow',cyl(.045,.03,.01,16),'#ffb32e',{p:[j*.345,.60,-1.525],r:[PI/2,0,0]})
 k.add('metal',pipe([[-.60,.50,-1.34],[-.58,.40,-1.62],[-.42,.38,-1.74],[.42,.38,-1.74],[.58,.40,-1.62],[.60,.50,-1.34]],.055,{n:26,rad:10}),STEEL)
 rearPlate(k,c,.40,-1.80);const ex=exhaust(k,[[.22,.50,-1.30],[.44,.50,-1.44],[.52,.54,-1.62],[.55,.62,-1.80]],.095,{rings:0})
 const paint=a=>{un.paint(a,p=>{const q=p.a
   p.stripe([[1.50,-.30],[.44,-.36],[.44,.36],[1.50,.30]],c.D)
   for(const j of [-1,1])p.stripe([[1.50,j*.33],[.44,j*.40],[.44,j*.435],[1.50,j*.355]],c.A)
   p.line([[.60,-.6],[.60,.6]],'#0007',.012);p.line([[-.78,-.6],[-.78,.6]],'#0006',.012)
   for(const j of [-1,1]){const y=p.top(-.1);p.side(j,-.13,p.top(-.13)-.22,()=>badge(q,c,.17))
    p.line([[.34,j*.62],[.34,j*1.1],[-.40,j*1.1],[-.40,j*.62]],'#0006',.012)
    p.top_(1.30,j*.0,()=>{q.fillStyle='#fff';q.font=`italic 900 .14px ${FONT}`;q.textAlign='center';q.textBaseline='middle';q.fillText('SS80',0,0)})}
   })
  const [X,Y,Wd,H]=Z.text;a.save();a.translate(X,Y);a.fillStyle=CREAM;a.fillRect(0,0,Wd,H);a.fillStyle=c.D;a.font=`italic 900 ${H*.62}px ${FONT}`;a.textAlign='center';a.textBaseline='middle';a.fillText('PADOVA',Wd/2,H*.54);a.restore()}
 return {paint,exhausts:ex,mount:[0,.955,-1.24],mountScale:.98,wheels:{f:[.905,.46,.44,1.0],r:[.87,.54,.54,-1.0]},style:'buggy',rim:'#3b3b46',spoke:c.C,cap:c.A}
}

// === CLASSIC: roadster anni 50 ==================================================
export function classic(k,c){
 const st=[[1.58,.23,.56,.20,.18],[1.30,.31,.58,.30,.24],[.95,.38,.59,.345,.27],[.45,.47,.60,.335,.28],[-.2,.60,.60,.29,.28],[-.8,.60,.60,.33,.28],[-1.3,.48,.60,.29,.25],[-1.70,.27,.56,.17,.14]]
 const out=loft(st,2.4,{end:.14}),W=well(-.17,.45,.60,.50),un=once('unClassic',()=>unwrap(out,-1.72,1.60,{U:1.25,inside:W}))
 const mouth=ellipsoid(0,.52,1.66,.19,.125,.16),whR=rcyl(1.05,.50,-1.0,.57,.96,.03,'x')
 const f=cut(cut(cut(out,W,.03),mouth,.03),mirror(whR),.03)
 k.add('paint',sculpt('roadster',()=>({f,box:[-.66,.26,-1.78,.66,.98,1.64],h:.052,uv:un.uv})),'#fff')
 const ff=loft([[1.60,.12,.62,.12,.16],[1.38,.20,.62,.30,.24],[1.0,.262,.62,.44,.26],[.55,.20,.57,.32,.24],[.10,.09,.50,.16,.14],[-.1,.04,.48,.06,.06]],2.3,{path:z=>.885-.22*clamp((1.0-z)/1.1,0,1)**1.5,end:.07})
 const fr=loft([[-.10,.05,.50,.08,.10],[-.45,.17,.56,.34,.24],[-1.0,.27,.68,.53,.34],[-1.40,.20,.80,.36,.30],[-1.66,.10,.90,.20,.18],[-1.80,.055,.96,.10,.12]],2.3,{path:z=>.875-.2*clamp((z+.8)/.7,0,1)**1.5,end:.05})
 // parafanghi scolpiti interi e poi tagliati di netto dal passaruota
 const arc=(y,z,R)=>(X,Y,Z)=>Y>y?hypot(Y-y,Z-z)-R:abs(Z-z)-R,aF=arc(.42,1.0,.50),aR=arc(.50,-1.0,.57)
 k.add('paint',sculpt('wings',()=>({f:mirror(union(ff,fr)),clip:(x,y,z)=>min(aF(x,y,z),aR(x,y,z)),box:[-1.2,.30,-1.86,1.2,1.28,1.66],h:.046})),c.C)
 // mascherina cromata
 k.add('plastic',ball(1,20),'#101015',{p:[0,.52,1.53],s:[.19,.125,.055]})
 const front=(x,y)=>{let z=1.75;for(let i=0;i<80;i++){const d=out(x,y,z);if(d<.001)break;z-=max(.001,d*.7)}return [x,y,z]}
 k.add('metal',once('lipC',()=>pipe(Array.from({length:30},(_,i)=>{const t=i/30*2*PI;return front(cos(t)*.197,.52+sin(t)*.132)}),.026,{n:44,rad:8,closed:true})),STEEL)
 for(let i=-4;i<=4;i++){const x=i*.038,h=.116*Math.sqrt(1-(x/.19)**2);k.add('metal',pipe([[x,.52-h,1.565],[x,.52,1.595],[x,.52+h,1.565]],.010,{n:4,rad:5}),STEEL)}
 for(const j of [-1,1])lamp(k,j*.885,.72,1.555,.115,{ring:STEEL,tilt:-.05})
 // paraurti cromati con rostri
 k.add('metal',pipe([[-1.06,.40,1.50],[-.80,.38,1.70],[-.3,.36,1.80],[.3,.36,1.80],[.80,.38,1.70],[1.06,.40,1.50]],.062,{n:28,rad:10}),STEEL)
 k.pair('metal',pipe([[.30,.30,1.84],[.30,.40,1.88],[.30,.50,1.83]],t=>.055-.02*abs(t-.4),{n:7,rad:10}),STEEL);k.pair('metal',pipe([[.30,.40,1.45],[.30,.37,1.80]],.03,{n:2}),GUN)
 k.add('metal',pipe([[-1.02,.40,-1.62],[-.76,.38,-1.82],[-.3,.36,-1.90],[.3,.36,-1.90],[.76,.38,-1.82],[1.02,.40,-1.62]],.062,{n:28,rad:10}),STEEL)
 k.pair('metal',pipe([[.44,.30,-1.93],[.44,.40,-1.965],[.44,.50,-1.92]],t=>.052-.02*abs(t-.4),{n:7,rad:10}),STEEL);k.pair('metal',pipe([[.24,.46,-1.50],[.34,.37,-1.86]],.03,{n:2}),GUN)
 // fregio sul cofano, modanature laterali
 k.add('metal',once('hoodC',()=>pipe(snap(out,[[0,.84,1.50],[0,.9,1.25],[0,.95,.98]],.002),t=>.022-.010*t,{n:14,rad:7})),STEEL)
 k.add('metal',once('mascC',()=>pipe(snap(out,[[0,.84,1.52],[0,.87,1.42]],.03),t=>.036-.022*t,{n:5,rad:8})),STEEL)
 // bordi dei passaruota: filo cromato fuori, cordolo in tinta dentro
 for(const [n,g,y,z,R] of [['f',ff,.42,1.0,.50],['r',fr,.50,-1.0,.57]]){
  const E=once('arE'+n,()=>{const A=archEdge(g,y,z,R,-1.70,1.70,1.35,-1,34),B=archEdge(g,y,z,R,-1.70,1.70,.42,1,34);return {A:pipe(A,.026,{n:32,rad:7}),B:pipe(B,.024,{n:28,rad:6}),L:liner(A,B,y,z)}})
  k.pair('metal',E.A,STEEL);k.pair('paint',E.B,c.D);k.pair('plastic',E.L,'#1d1b22')}
 padding(k,out,-.17,.47,.62,'#c98a4b',.056);k.add('plastic',rb(.84,.06,1.08,.028),INK,{p:[0,.52,-.17]})
 dash(k,c,.95,.48,.42);column(k,.50,.97);seat(k,c,{w:.86,top:1.17,z:-.68,col:'#c98a4b',trim:CREAM})
 // parabrezza basso avvolgente
 const G=once('screenC',()=>{const P=[],N=[],I=[],top=[],bot=[];for(let i=0;i<=16;i++){const a=i/8-1,x=.43*a,z=.86-.17*a*a,yb=.905-.10*a*a,h=.23*(1-.35*a*a);for(const [y,dz] of [[yb,0],[yb+h,-.07]]){P.push(x,y,z+dz);const nx=.34*a*2,l=hypot(nx,.3,1);N.push(nx/l,.3/l,1/l)}bot.push([x,yb,z]);top.push([x,yb+h,z-.07])}
  for(let i=0;i<16;i++){const a=i*2;I.push(a,a+2,a+1,a+1,a+2,a+3,a,a+1,a+2,a+1,a+3,a+2)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);return {g,frame:pipe([...bot,...top.reverse()].filter((_,i)=>i%2===0||i===16||i===17),.016,{n:48,rad:6,closed:true})}})
 k.add('glass',G.g,'#cfefff');k.add('metal',G.frame,STEEL)
 // coda: fanali sulle pinne, portabagagli
 for(const j of [-1,1]){const t=[j*.855,.965,-1.80];k.add('metal',turn([[.05,-.06],[.078,-.05,.01],[.078,.01,.012],[.06,.02]],18),STEEL,{p:t,r:[-PI/2,0,0]});k.add('glow',turn([[.062,.0],[.055,.06,.03],[0,.10]],16),RED,{p:t,r:[-PI/2,0,0]});k.add('glow',ball(.022,8),'#ffb39c',{p:[t[0]+.012,t[1]+.018,t[2]-.082],s:[1,1,.5]})}
 k.add('plastic',rb(.80,.045,.42,.02),'#a06a35',{p:[0,.945,-1.20]})
 for(const j of [-1,1]){k.add('metal',pipe([[j*.41,.96,-1.0],[j*.42,1.0,-1.04],[j*.42,1.0,-1.38],[j*.41,.96,-1.42]],.018,{n:10,rad:6}),STEEL);for(const z of [-1.08,-1.32])k.add('metal',pipe([[j*.28,.80,z+.02],[j*.30,.94,z]],.024,{n:2,rad:7}),STEEL)}
 rearPlate(k,c,.40,-1.985,0,.70);axle(k,1.0,.42,.36,.70);axle(k,-1.0,.5,.36,.64,{r:.06})
 const ex=exhaust(k,[[.20,.36,-1.30],[.26,.30,-1.55],[.28,.27,-1.75],[.28,.27,-1.90]],.07,{rings:0,body:GUN,tip:STEEL})
 const paint=a=>un.paint(a,p=>{const q=p.a
   for(const j of [-1,1]){p.stripe([[.40,j*.50],[.40,j*.86],[-.52,j*.80],[-.52,j*.50]],CREAM);p.line([[.40,j*.50],[.40,j*.86],[-.52,j*.80],[-.52,j*.50]],c.A,.02)
    p.stripe([[1.6,j*.045],[-1.52,j*.07],[-1.52,j*.12],[1.6,j*.08]],CREAM)}
   p.line([[.66,-.7],[.66,.7]],'#0006',.012);p.line([[-.84,-.6],[-.84,.6]],'#0006',.012);p.line([[-1.45,-.5],[-1.45,.5]],'#0005',.012)
   for(const j of [-1,1])for(let i=0;i<4;i++){q.fillStyle='#0008';q.save();q.translate(j*.36,-p.s(1.16-i*.075));q.beginPath();q.roundRect(-.07,-.012,.14,.024,.012);q.fill();q.restore()}
   for(const j of [-1,1])p.side(j,-.16,p.top(-.16)-.17,()=>badge(q,c,.125))})
 return {paint,exhausts:ex,mount:[0,.97,-1.20],mountScale:.98,wheels:{f:[.885,.42,.38,1.0],r:[.87,.50,.46,-1.0]},style:'classic',rim:c.C,cap:c.C}
}

// --- grafica condivisa (canvas) -------------------------------------------------
export const FONT='"Arial Black","Avenir Next",Arial,sans-serif'
// distintivo SS80: disco chiaro, anello, numero corsivo, linguetta stradale. Unita' = raggio r
export function badge(q,c,r){q.save();q.scale(r/100,r/100)
 q.fillStyle=c.D;q.beginPath();q.arc(0,0,100,0,7);q.fill();q.fillStyle=CREAM;q.beginPath();q.arc(0,0,86,0,7);q.fill()
 q.strokeStyle=c.C;q.lineWidth=5;q.beginPath();q.arc(0,0,76,0,7);q.stroke()
 q.textAlign='center';q.textBaseline='alphabetic';q.fillStyle=c.D;q.font=`italic 900 92px ${FONT}`;const w=q.measureText(c.n).width,s=min(1,118/w);q.save();q.scale(s,1);q.fillText(c.n,-4,24);q.restore()
 q.fillStyle=c.C;q.beginPath();q.roundRect(-34,36,68,26,6);q.fill();q.fillStyle='#fff';q.font=`900 20px ${FONT}`;q.fillText('SS80',0,56);q.restore()}
export function sideArt(a,c,_,word='SPRITZ'){const [X,Y,W,H]=Z.side;a.save();a.beginPath();a.rect(X,Y,W,H);a.clip();a.translate(X,Y)
 a.fillStyle=c.C;a.fillRect(0,0,W,H);a.fillStyle=CREAM;a.beginPath();a.moveTo(0,H*.86);a.lineTo(W*.62,H*.86);a.lineTo(W,H*.40);a.lineTo(W,H*.62);a.lineTo(W*.68,H*1);a.lineTo(0,H*1);a.fill()
 a.fillStyle=c.A;a.beginPath();a.moveTo(0,H*.82);a.lineTo(W*.60,H*.82);a.lineTo(W,H*.33);a.lineTo(W,H*.375);a.lineTo(W*.615,H*.85);a.lineTo(0,H*.85);a.fill()
 a.fillStyle='#fff';a.font=`italic 900 ${H*.155}px ${FONT}`;a.textBaseline='middle';a.textAlign='center';a.fillText(word,W*.40,H*.735);a.restore()}
export function bumpArt(a,c){const [X,Y,W,H]=Z.bump;a.save();a.translate(X,Y);a.fillStyle=CREAM;a.fillRect(0,0,W,H);a.fillStyle=c.D;a.font=`italic 900 ${H*.32}px ${FONT}`;a.textAlign='center';a.textBaseline='middle';a.fillText('SS80',W/2,H*.52);a.restore()}
