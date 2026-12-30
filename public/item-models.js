// MODELLI DEGLI OGGETTI: scolpiti in codice, materiali solo da mat(). Fronte +Z, base a y=0, alti circa 1.
import {blade,head,GRIP} from './falce.js'
import {elmo} from './kart-tommi.js'
import {PENNY} from './kart-alle.js'
import * as T from 'three'
import {mergeGeometries} from '/merge.js'
import {RoundedBoxGeometry} from '/round.js'
import * as S from './sculpt.js'
import {mat,toGeometry,canvasTexture} from './look.js'
import {noteCanvas} from './fx.js'
const {sin,cos,PI,abs,min,max,exp,hypot,floor}=Math
const memo=new Map(),once=(k,f)=>{if(!memo.has(k))memo.set(k,f());return memo.get(k)}
const V2=(x,y)=>new T.Vector2(x,y),V3=(x,y,z)=>new T.Vector3(x,y,z)
const sculpt=(k,f,box,h,color)=>once(k,()=>toGeometry(S.mesh(f,box,h*1.4,{color})))
const add=(g,geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);Array.isArray(s)?o.scale.set(...s):o.scale.setScalar(s);o.castShadow=!m.transparent;g.add(o);return o}
// profilo morbido passante per i punti
const lathe=(k,pts,seg=48,n=6)=>once(k,()=>new T.LatheGeometry(n?new T.CatmullRomCurve3(pts.map(p=>V3(p[0],p[1],0)),false,'centripetal').getPoints(pts.length*Math.ceil(n*.6)).map(p=>V2(max(0,p.x),p.y)):pts.map(p=>V2(...p)),seg))
const tint=(geo,f)=>{const p=geo.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)c.set(f(p.getX(i),p.getY(i),p.getZ(i)),i*3);geo.setAttribute('color',new T.BufferAttribute(c,3));return geo}
const R=S.rgb,mixc=(a,b,t)=>S.lerp3(a,b,t)
const ball=()=>once('ball',()=>new T.SphereGeometry(1,24,16))
const tubeG=(k,pts,r,seg=40)=>once(k,()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V3(...p))),seg,r,9))
const capsule=(k,r,l)=>once(k,()=>new T.CapsuleGeometry(r,l,5,14))

// "80" cicciotto (o altre lettere) scolpito con tubi
const GLYPH={
 '8':x=>S.smooth(.05,S.stretch(S.torus(x/1.06,.2,0,.155,.07,'z'),1.06,1,1),S.stretch(S.torus(x/1.18,-.165,0,.175,.07,'z'),1.18,1,1)),
 '0':x=>S.stretch(S.torus(x,0,0,.19,.07,'z'),1,1.62,1)}
export const digits=()=>once('80',()=>toGeometry(S.mesh(S.union(GLYPH['8'](-.27),(a,b,c)=>GLYPH['0'](0)(a-.27,b,c)),[-.62,-.5,-.16,.62,.5,.16],.034)))
const starShape=(r,q=.5)=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=PI/2+i*PI/5,k=i%2?r*q:r;i?s.lineTo(cos(a)*k,sin(a)*k):s.moveTo(cos(a)*k,sin(a)*k)}s.closePath();return s}

// ---- spritz ----
const sliceTex=()=>once('sliceTex',()=>canvasTexture(256,256,a=>{a.fillStyle='#ff8c12';a.fillRect(0,0,256,256);a.translate(128,128);a.fillStyle='#fff0c9';a.beginPath();a.arc(0,0,112,0,7);a.fill()
 for(let i=0;i<9;i++){a.save();a.rotate(i*PI*2/9);const g=a.createLinearGradient(0,0,104,0);g.addColorStop(0,'#ffc24a');g.addColorStop(1,'#ff8a12');a.fillStyle=g;a.strokeStyle=g;a.lineJoin='round';a.lineWidth=10;a.beginPath();a.moveTo(22,0);a.lineTo(92,-27);a.quadraticCurveTo(101,0,92,27);a.closePath();a.fill();a.stroke();a.strokeStyle='#ffdb8455';a.lineWidth=4;for(const k of [-12,0,12]){a.beginPath();a.moveTo(40,k*.4);a.lineTo(86,k);a.stroke()}a.restore()}}))
const strawTex=()=>once('strawTex',()=>{const t=canvasTexture(64,256,a=>{a.fillStyle='#fffaf0';a.fillRect(0,0,64,256);a.fillStyle='#e8231c';for(let i=-1;i<5;i++){a.beginPath();a.moveTo(0,i*64);a.lineTo(64,i*64+64);a.lineTo(64,i*64+96);a.lineTo(0,i*64+32);a.fill()}});t.wrapS=t.wrapT=T.RepeatWrapping;t.rotation=PI/2;t.repeat.set(1,3);return t})
function spritz(){
 const g=new T.Group()
 const bowl=[[.0,.36],[.1,.37],[.24,.45],[.345,.6],[.36,.74],[.325,.9],[.285,1.03]]
 const glass=mat('glass',{color:0xeaf6ff,opacity:.13,side:T.DoubleSide,depthWrite:false}),solid=mat('glass',{color:0xe2f2ff,opacity:.55,depthWrite:false})
 const drink=once('drink',()=>tint(new T.LatheGeometry([...new T.CatmullRomCurve3([[.0,.385],[.09,.39],[.22,.47],[.32,.61],[.336,.74],[.318,.845]].map(p=>V3(p[0],p[1],0))).getPoints(30).map(p=>V2(max(0,p.x),p.y)),V2(.3,.862),V2(0,.858)],48),(x,y)=>mixc(R('#f0330a'),R('#ffa01a'),(y-.42)/.4)))
 add(g,drink,mat('plastic',{vertexColors:true,roughness:.12,emissive:0xff3c00,emissiveIntensity:.55}))
 const ice=once('ice',()=>new RoundedBoxGeometry(.2,.2,.2,4,.045)),im=mat('glass',{color:0xffc98a,emissive:0xff8a2a,emissiveIntensity:.22})
 for(const [x,y,z,a,b] of [[-.12,.865,.08,.4,.5],[.09,.875,.13,.2,1.1],[.03,.86,-.13,.7,.2],[-.16,.85,-.12,.1,.8]])add(g,ice,im,x,y,z,a,b,.3)
 add(g,lathe('foot',[[.3,.0],[.305,.018],[.2,.045],[.07,.075],[.038,.13],[.034,.24],[.045,.33],[.1,.372],[0,.385]]),solid).renderOrder=2
 const b=add(g,lathe('bowl',bowl),glass);b.renderOrder=3
 add(g,once('rim',()=>new T.TorusGeometry(.285,.0135,10,56)),solid,0,1.03,0,PI/2).renderOrder=4
 // fetta infilata sul bordo
 const sl=new T.Group();sl.position.set(.3,1.02,.04);sl.rotation.set(0,-.35,-.25);g.add(sl)
 const caps=mat('plastic',{map:sliceTex(),roughness:.3}),rind=mat('plastic',{color:0xff7a08,roughness:.35})
 for(const s of [1,-1])add(sl,once('sliceF',()=>new T.CircleGeometry(.225,40)),caps,0,0,s*.034,0,s<0?PI:0)
 add(sl,once('sliceR',()=>new T.LatheGeometry([V2(.222,-.034),V2(.245,-.03),V2(.255,0),V2(.245,.03),V2(.222,.034)],48)),rind,0,0,0,PI/2)
 // cannuccia e oliva sullo stecchino
 add(g,tubeG('straw',[[.04,.55,-.05],[-.1,.9,-.1],[-.235,1.24,-.15],[-.29,1.34,-.165],[-.42,1.4,-.18]],.03,60),mat('plastic',{map:strawTex(),roughness:.3}))
 add(g,tubeG('stick',[[-.34,1.09,.2],[0,1.045,.2],[.18,1.02,.17]],.011,6),mat('cloth',{color:0xe8c07a}))
 const ol=mat('plastic',{color:0x86a92a,roughness:.22});add(g,ball(),ol,-.1,1.06,.2,0,0,.1,[.108,.088,.088]);add(g,ball(),mat('plastic',{color:0xe02a1a,roughness:.3}),-.2,1.072,.2,0,0,0,[.02,.034,.034])
 return g
}
// ---- soldi ----
const noteTex=()=>once('noteTex',()=>{const t=new T.CanvasTexture(noteCanvas());t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t})
const pinch=x=>1-.3*exp(-((x/.13)**2)),bow=x=>-.34*x*x
const bill=(k,lift,curl=0)=>once(k,()=>{const g=new T.PlaneGeometry(1.06,.52,28,8);g.rotateX(-PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,lift(x)+curl*max(0,abs(x)-.3)**2*(z*x>0?1:.3)*4)}g.computeVertexNormals();return g})
function soldi(){
 const g=new T.Group(),o=new T.Group();g.add(o);o.position.set(0,.36,0);o.rotation.set(.5,0,.06)
 const H=.17,f=(x,y,z)=>{const q=pinch(x),yy=(y-bow(x))/q;return (S.rbox(0,0,0,1.02,H*2,.5,.045)(x,yy,z)+.007*(.5+.5*cos(yy*PI*2/.055)))*.7}
 add(o,sculpt('wad',f,[-.6,-.34,-.32,.6,.26,.32],.0135,(x,y,z)=>{const yy=(y-bow(x))/pinch(x);return mixc(R('#eafbd2'),R('#3f9d68'),(.5+.5*cos(yy*PI*2/.055))**2*.85)}),mat('cloth',{vertexColors:true}))
 const nm=mat('cloth',{map:noteTex(),side:T.DoubleSide,roughness:.7,alphaTest:.5}),top=x=>bow(x)+H*pinch(x)
 add(o,bill('bill0',x=>top(x)+.03,.12),nm);add(o,bill('bill1',x=>top(x)+.014,.3),nm,.02,0,.01,0,.13);add(o,bill('bill2',x=>top(x)+.004,.45),nm,-.02,0,0,0,-.12)
 add(o,bill('bill3',x=>bow(x)-H*pinch(x)-.012,-.4),nm)
 const h=H*.7+.035,w=.285,pts=[];for(let i=0;i<48;i++){const a=i/48*PI*2,c=cos(a),s=sin(a),n=5,q=(abs(c)**n+abs(s)**n)**(-1/n);pts.push(V3(0,s*q*h,c*q*w))}
 const band=once('band',()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),96,.026,12,true)),rm=mat('plastic',{color:0xe8231c,roughness:.35})
 add(o,band,rm,-.03,0,0,0,.05);add(o,band,rm,.03,.002,0,0,-.07,.02,[1,1.02,1.015])
 return g
}
function pile(){ // mucchio sull'asfalto
 const g=new T.Group(),nm=mat('cloth',{map:noteTex(),side:T.DoubleSide,roughness:.7,alphaTest:.5});let s=5;const r=()=>(s=s*16807%2147483647)/2147483647
 for(let i=0;i<22;i++){const q=i/22,a=i*2.4,d=1.05*(1-q)**.8;add(g,bill('loose'+i%4,x=>[.16,-.12,.1,.2][i%4]*x*x*(1+.4*sin(x*5+i)),.5),nm,cos(a)*d,.05+q*.42,sin(a)*d*.85,(r()-.5)*.55,r()*6.3,(r()-.5)*.55,.82)}
 const w=soldi();w.scale.setScalar(.72);w.position.set(0,.4,0);w.rotation.y=.5;g.add(w);return g
}
// ---- token: agenti cubetto ----
export function robot(v=0){
 const g=new T.Group(),W=['#fbfbff','#ff8a24','#5a48f0'][v],A=['#ff7a1a','#fbfbff','#ff9a2a'][v],body=new T.Group();g.add(body);body.position.y=.2
 const shell=S.cut(S.smooth(.05,S.rbox(0,.36,0,.68,.6,.58,.19),S.rbox(0,.1,0,.46,.16,.4,.07)),S.rbox(0,.385,.33,.5,.38,.14,.12),.03)
 add(body,sculpt('bot'+v,shell,[-.42,-.02,-.36,.42,.72,.36],.0165,(x,y,z)=>y<.115?R('#2b2470'):z<-.2&&abs(x)<.17&&abs(y-.38)<.13?R(A):R(W)),mat('paint',{vertexColors:true}))
 add(body,sculpt('visor',S.inter(S.rbox(0,.385,.22,.485,.365,.16,.11),S.sphere(0,.385,-.7,.985),.03),[-.3,.16,.1,.3,.6,.32],.0125),mat('eye',{color:0x15103f}))
 const eye=mat('glow',{color:[0xffa53a,0x8ff4ff,0xffd84a][v]}),z=.287
 if(v===0)for(const s of [-1,1])add(body,capsule('eyeA',.04,.055),eye,s*.105,.42,z)
 if(v===1)for(const s of [-1,1])add(body,once('eyeB',()=>new T.TorusGeometry(.05,.018,10,20,PI)),eye,s*.105,.4,z)
 if(v===2)for(const s of [-1,1])add(body,capsule('eyeC',.034,.075),eye,s*.105,.42,z,0,0,s*1.05)
 add(body,once('smile',()=>new T.TorusGeometry(.055,.013,8,20,PI)),eye,0,.325,z-.004,0,0,PI)
 for(const s of [-1,1])add(body,lathe('ear',[[0,-.03],[.09,-.03],[.115,-.01],[.115,.015],[.085,.04],[0,.045]],28,0),mat('paint',{color:A}),s*.345,.38,0,0,0,-s*PI/2)
 add(body,tubeG('ant',[[0,.64,0],[.01,.74,-.01],[.035,.83,-.03]],.018,10),mat('metal',{color:0xd6dbe8}));add(body,ball(),mat('glow',{color:[0xff8a1c,0xffe27a,0xff7ad6][v]}),.04,.86,-.034,0,0,0,.052)
 const legs=[];for(const [x,q] of [[-.2,.14],[.2,.14],[-.2,-.14],[.2,-.14]]){const l=new T.Group();l.position.set(x,.3,q);add(l,capsule('leg',.055,.1),mat('rubber',{color:0x2b2470}),0,-.13,0);add(l,sculpt('shoe',S.smooth(.04,S.ellipsoid(0,.05,.03,.1,.075,.13),S.sphere(0,.09,-.02,.06)),[-.14,-.05,-.14,.14,.2,.2],.014),mat('paint',{color:A}),0,-.3,0);g.add(l);legs.push(l)}
 const arms=[];for(const s of [-1,1]){const l=new T.Group();l.position.set(s*.35,.42,.06);l.rotation.z=s*.5;add(l,capsule('arm',.04,.1),mat('rubber',{color:0x2b2470}),0,-.08,0);add(l,ball(),mat('paint',{color:A}),0,-.18,0,0,0,0,.072);g.add(l);arms.push(l)}
 g.userData={legs,arms,body};return g
}
function token(){const g=new T.Group(),bots=[];for(const [v,x,z,a,s] of [[0,0,.42,0,1],[1,-.6,-.34,.3,.88],[2,.6,-.34,-.3,.88]]){const r=robot(v);r.position.set(x,0,z);r.rotation.y=a*.4;r.scale.setScalar(s);g.add(r);bots.push(r)}g.userData.bots=bots;return g}
// ---- falce e martello: girano attorno al centro, piano XY ----
const slab=(key,p,d,b)=>once(key,()=>{const g=new T.ExtrudeGeometry(new T.Shape(p.map(q=>V2(...q))),{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelOffset:-b,bevelSegments:4});g.translate(0,0,-d/2+b);g.computeVertexNormals();return g})
const RED=()=>mat('paint',{color:0xee1c22}),YEL=()=>mat('gold',{color:0xffc832}),LEG=()=>mat('plastic',{color:0xb9743a,roughness:.5})
function sickle(){const g=new T.Group(),q=new T.Group();g.add(q);q.position.set(.05,.12,0)
 add(q,slab('falceO',blade(.03,40),.06,.014),YEL());add(q,slab('falceR',blade(0,40),.12,.026),RED())
 add(q,tubeG('falceM',[[GRIP[0][0],GRIP[0][1],0],[-.29,-.52,0],[GRIP[1][0]-.02,GRIP[1][1]-.03,0]],.056,20),LEG());add(q,ball(),YEL(),GRIP[0][0],GRIP[0][1],0,0,0,0,.080);add(q,ball(),YEL(),GRIP[1][0]-.02,GRIP[1][1]-.03,0,0,0,0,.070);return g}
function hammer(){const g=new T.Group();add(g,capsule('martM',.052,.95),LEG(),0,-.12,0)
 add(g,slab('martT',head(.03),.34,.045),RED(),0,.36,0);for(const x of [-.2,.13])add(g,slab('martF',[[-.03,-.18],[.03,-.18],[.03,.18],[-.03,.18]],.385,.014),YEL(),x,.36,0)
 add(g,ball(),YEL(),0,-.62,0,0,0,0,.070);return g}
function falceIcona(){const g=new T.Group(),a=sickle(),b=hammer();b.rotation.z=PI/4;b.position.set(.02,.04,.14);g.add(a,b);return g}
// ---- crollo: candela rossa ----
function crollo(){
 const g=new T.Group(),red=mat('paint',{color:0xf0181c}),dark=mat('paint',{color:0xa00a18}),white=mat('plastic',{color:0xffffff,roughness:.3})
 add(g,sculpt('candle',S.smooth(.02,S.rbox(0,.62,0,.52,.74,.52,.085),S.rbox(0,.98,0,.56,.09,.56,.04),S.rbox(0,.26,0,.56,.09,.56,.04)),[-.34,.18,-.34,.34,1.08,.34],.015,(x,y)=>R(y>.945||y<.3?'#b00c1c':'#ff1f22')),mat('paint',{vertexColors:true}))
 add(g,capsule('wickA',.05,.3),dark,0,1.14,0);add(g,capsule('wickB',.05,.16),dark,0,.13,0)
 const eg=sculpt('ceye',S.ellipsoid(0,0,0,.085,.1,.05),[-.11,-.12,-.07,.11,.12,.07],.012)
 for(const s of [-1,1]){add(g,eg,mat('eye',{color:0xffffff}),s*.115,.76,.25);add(g,ball(),mat('eye',{color:0x1a0a10}),s*.095,.745,.288,0,0,0,[.038,.05,.022]);add(g,capsule('cbrow',.03,.13),mat('rubber',{color:0x4a0610}),s*.12,.865,.285,0,0,s*1.95)}
 // la bocca e' un grafico in picchiata
 add(g,once('chart',()=>mergeGeometries([[-.18,.6,-.11,.545],[-.11,.545,-.065,.585],[-.065,.585,.03,.46],[.03,.46,.075,.5],[.075,.5,.165,.375]].map(([a,b,c,d])=>{const q=new T.CapsuleGeometry(.021,hypot(c-a,d-b),6,12);q.rotateZ(Math.atan2(d-b,c-a)-PI/2);q.translate((a+c)/2,(b+d)/2,.272);return q}))),white)
 add(g,once('arrowT',()=>{const q=new T.ConeGeometry(.055,.085,20);q.rotateZ(-PI*.78);return q}),white,.19,.34,.272)
 return g
}
// ---- flash ----
function flash(){
 const g=new T.Group(),c=(x,y,z)=>y>.47?R('#f4efe2'):y>.435?R('#c9ccd4'):y<.075?R('#f4efe2'):R('#ff7418')
 const f=S.ripple(S.smooth(.045,S.rbox(0,.28,0,.98,.5,.3,.09),S.rbox(-.05,.54,0,.42,.16,.24,.05)),(x,y,z)=>y<.42&&y>.09&&abs(z)>.1?.0035*sin(x*95)*sin(y*95):0)
 add(g,sculpt('cam',f,[-.56,.0,-.2,.56,.68,.2],.0145,c),mat('paint',{vertexColors:true,roughness:.35}))
 const L=new T.Group();L.position.set(-.05,.27,.13);L.rotation.x=PI/2;g.add(L)
 add(L,lathe('lensA',[[0,0],[.235,0],[.24,.02],[.24,.07],[.225,.085],[.205,.085]],56,0),mat('metal',{color:0xe6e9f0}));add(L,lathe('lensB',[[.205,.05],[.205,.17],[.195,.19],[.165,.19],[.155,.14],[0,.13]],56,0),mat('plastic',{color:0x20202b}));add(L,ball(),mat('glass',{color:0x24308a}),0,.12,0,0,0,0,[.155,.055,.155])
 add(g,ball(),mat('glow',{color:0xffffff}),-.11,.335,.302,0,0,.5,[.03,.02,.008])
 // parabola del flash, enorme
 const D=new T.Group();D.position.set(.36,.72,.06);D.rotation.x=PI/2;g.add(D)
 add(D,lathe('dish',[[.05,-.1],[.17,-.06],[.27,.03],[.32,.14],[.34,.145],[.335,.12],[.29,.01],[.18,-.09],[.05,-.13]],56,5),mat('plastic',{color:0xc3cad8,side:T.DoubleSide,roughness:.2,metalness:.55}));add(D,once('dishR',()=>new T.TorusGeometry(.335,.024,14,56)),mat('paint',{color:0xff7418}),0,.14,0,PI/2);add(D,ball(),mat('glow',{color:0xfff3b8}),0,.02,0,0,0,0,[.105,.125,.105]);add(D,ball(),mat('glow',{color:0xffffff}),-.03,.12,.03,0,0,0,.035)
 add(g,capsule('neck',.045,.2),mat('metal',{color:0xc9ccd4}),.36,.55,0);add(g,capsule('btn',.05,.03),mat('paint',{color:0xe8231c}),-.38,.55,0)
 add(g,once('vf',()=>new RoundedBoxGeometry(.22,.1,.05,4,.02)),mat('glass',{color:0x16202e}),-.05,.555,.115)
 return g
}
// ---- Matte: boccetta col contagocce (icona e scenetta) e libro di fisica che vola aperto ----
function gocce(){
 const g=new T.Group(),L=[[.0,.0],[.27,.0],[.31,.05],[.31,.42],[.24,.52],[.15,.58],[.14,.64]]
 add(g,lathe('goV',L),mat('paint',{color:0xc05a14}));add(g,lathe('goE',[[.330,.13],[.342,.14],[.342,.38],[.330,.39]],48,0),mat('plastic',{color:0xfff4dc}))
 const st=once('goS',()=>canvasTexture(256,128,a=>{a.fillStyle='#fff4dc';a.fillRect(0,0,256,128);['#ff3f98','#ff8a2a','#ffe04a','#35d8a8','#3f8cf0','#8a48e0'].forEach((c,i)=>{a.strokeStyle=c;a.lineWidth=11;a.beginPath();a.arc(128,150,118-i*11,0,7);a.stroke()})}))
 add(g,once('goL',()=>new T.CylinderGeometry(.346,.346,.21,24,1,true,-.62,1.24)),mat('plastic',{map:st,color:0xffffff}),0,.26,0)
 add(g,lathe('goT',[[.0,.62],[.18,.62],[.185,.64],[.185,.73],[.17,.75],[0,.75]],32,0),mat('plastic',{color:0xfff4dc}));add(g,lathe('goP',[[.10,.74],[.125,.78],[.115,.84],[.155,.93],[.135,1.05],[.06,1.10],[0,1.105]]),mat('plastic',{color:0xef3f98}))
 const drop=()=>lathe('goG',[[0,-.10],[.065,-.075],[.08,-.01],[.045,.07],[0,.15]]);add(g,drop(),mat('plastic',{color:0x2fe0c4,roughness:.15}),.42,.62,.05,0,0,-.2,1.2);add(g,drop(),mat('plastic',{color:0xffd23f,roughness:.15}),-.44,.80,.02,0,0,.25,.95)
 return g
}
function libro(){
 const g=new T.Group(),m=new T.Group(),ali=[];m.position.y=.35;g.add(m);g.userData.ali=ali
 const cop=once('liC',()=>canvasTexture(256,320,a=>{a.fillStyle='#2456c8';a.fillRect(0,0,256,320);a.strokeStyle='#ffd23f';a.lineWidth=9;a.strokeRect(14,14,228,292);a.fillStyle='#fff';a.textAlign='center';a.font='900 48px "Arial Black",Arial,sans-serif';a.fillText('FISICA',128,84,206);a.lineWidth=7;a.strokeStyle='#2fe0c4';for(let i=0;i<3;i++){a.beginPath();a.ellipse(128,200,84,30,i*PI/3,0,7);a.stroke()}a.fillStyle='#ff3f98';a.beginPath();a.arc(128,200,15,0,7);a.fill()}))
 for(const s of [1,-1]){const a=new T.Group();m.add(a);ali.push(a)
  add(a,once('liB',()=>new RoundedBoxGeometry(.40,.035,.56,3,.015)),mat('plastic',{color:0x2456c8}),s*.20,0,0);add(a,once('liP',()=>new RoundedBoxGeometry(.36,.085,.51,3,.03)),mat('cloth',{color:0xfff6e0}),s*.185,.055,0)
  add(a,once('liF',()=>new T.PlaneGeometry(.37,.52)),mat('plastic',{map:cop,color:0xffffff}),s*.20,-.0185,0,PI/2,0,0)}
 add(m,once('liD',()=>{const q=new T.CapsuleGeometry(.045,.48,5,12);q.rotateX(PI/2);return q}),mat('plastic',{color:0x1a3f9a}))
 return g
}
// ---- Tommi: elmetto liscio (stessa forma di quello sul kart, nessun simbolo) e medaglia col nastro ----
function cimelio(){const g=new T.Group(),e=elmo();add(g,sculpt('elmoI',e.f,e.box,.016),mat('plastic',{color:0x7f868f,roughness:.38}),0,.12,0,0,0,0,1.72);return g}
// ---- Alle: Penny, le stesse palle di quella sul kart ----
function penny(){const g=new T.Group();for(const [col,p,r,a=[0,0,0]] of PENNY)add(g,ball(),mat('plastic',{color:new T.Color(col).getHex()}),...p,...a,r);return g}
function medaglia(){
 const g=new T.Group(),gold=mat('gold',{color:0xf2b531})
 add(g,lathe('meD',[[0,-.045],[.27,-.045],[.30,-.03],[.30,.03],[.27,.045],[.235,.045],[.225,.028],[0,.028]],40,0),gold,0,.32,0,PI/2);add(g,lathe('meR',[[0,-.047],[.225,-.028],[.235,-.045]],40,0),gold,0,.32,0,PI/2)
 for(const s of [0,PI]){const q=new T.Group();q.rotation.y=s;g.add(q);add(q,once('me8',()=>{const x=digits().clone();x.scale(.26,.26,.26);return x}),gold,0,.32,.045)}
 const rb=(c,x,w)=>add(g,once('meN'+w,()=>new RoundedBoxGeometry(w,.40,.03,2,.01)),mat('cloth',{color:c}),x,.76,0);rb(0x9c2036,0,.24);rb(0xfbf0d6,-.065,.05).scale.z=1.25;rb(0xfbf0d6,.065,.05).scale.z=1.25
 add(g,once('meB',()=>new RoundedBoxGeometry(.32,.075,.06,3,.025)),gold,0,.96,0);add(g,once('meA',()=>new T.TorusGeometry(.055,.016,8,20)),gold,0,.60,0,0,PI/2)
 return g
}
// ---- mozzarella: palla lucida col nodino, una goccia di latte e una foglia di basilico ----
function mozzarella(){
 const g=new T.Group(),m=new T.Group();m.position.y=.44;g.add(m)
 const f=S.ripple(S.smooth(.06,S.ellipsoid(0,0,0,.44,.39,.44),S.cone(0,.31,0,.13,.01,.41,0,.075),S.ellipsoid(.015,.435,0,.09,.055,.085)),(x,y,z)=>.010*sin(Math.atan2(x,z)*7)*exp(-(((y-.36)/.06)**2)))
 add(m,sculpt('mozza',f,[-.50,-.44,-.50,.50,.54,.50],.022),mat('plastic',{color:0xfffaf0,roughness:.16}))
 const leaf=(x,y,z)=>{const u=x/.20,q=max(.30,1-.55*max(0,u)**2),Y=y+.9*x*x-2.2*z*z+.014*exp(-((z/.012)**2));return (hypot(x/.20,z/(.105*q))-1)*.06+max(0,abs(Y)-.010)*.7-.004},lm=mat('plastic',{color:0x2fa84a,roughness:.35})
 const lg=()=>sculpt('basilico',leaf,[-.24,-.10,-.15,.24,.10,.15],.010)
 add(m,lg(),lm,.20,.36,.17,.35,-.6,-.45);add(m,lg(),lm,.03,.41,.26,.75,-1.7,-.1,.72)
 return g
}
// ---- sguardo: gli occhialoni di Tonino ----
function sguardo(){
 const g=new T.Group(),m=new T.Group();m.position.y=.42;g.add(m)
 const frame=S.mirror(S.smooth(.05,S.cut(S.rbox(.37,0,0,.66,.56,.12,.06),S.rbox(.37,-.005,0,.49,.4,.4,.13),.02),S.cone(0,.09,0,.045,.08,.1,0,.05),S.rbox(.7,.16,-.02,.1,.16,.12,.04)))
 add(m,sculpt('frame',frame,[-.82,-.34,-.12,.82,.34,.12],.0175),mat('paint',{color:0x2a1a16}))
 for(const s of [-1,1]){
  add(m,tubeG('temple',[[.71,.16,-.04],[.73,.15,-.22],[.72,.1,-.4]],.036,16),mat('paint',{color:0x2a1a16}),0,0,0,0,0,0,[s,1,1]).material.side=T.DoubleSide
  const e=new T.Group();e.position.set(s*.35,-.01,-.07);m.add(e)
  add(e,ball(),mat('eye',{color:0xfffdf6}),0,0,0,0,0,0,[.245,.225,.15])
  add(e,once('iris',()=>{const q=new T.SphereGeometry(1,40,24);return tint(q,(x,y)=>{const r=hypot(x,y);return r<.9?mixc(R('#a6def5'),R('#2f7fb0'),(r-.4)/.5):R('#0d2a3a')})}),mat('eye',{vertexColors:true}),-s*.035,-.02,.115,0,0,0,[.112,.112,.05])
  add(e,ball(),mat('eye',{color:0x08060a}),-s*.035,-.02,.143,0,0,0,[.05,.05,.026])
  add(e,ball(),mat('glow',{color:0xffffff}),-s*.035+.035,.03,.163,0,0,0,[.026,.026,.008])
  add(e,sculpt('eyelid',S.inter(S.ellipsoid(0,0,0,.258,.24,.168),S.plane(-.5,-1,0,-.075),.02),[-.28,-.08,-.18,.28,.26,.18],.015),mat('skin',{color:0xe9a27c}),0,0,0,0,s<0?0:0,0,[-s,1,1]).material.side=T.DoubleSide
  add(m,sculpt('brow',(()=>{const t=[];for(let i=0;i<7;i++){const x=-.24+i*.075,w=.05-.004*abs(i-2.5);t.push(S.tube([[x-.03,-.055+.012*i,.0,w*.75],[x+.05,.0+.014*i,.03,w],[x+.16,.06+.012*i,.015,w*.55],[x+.22,.085+.01*i,0,.008]],5))}return S.smooth(.022,...t)})(),[-.36,-.16,-.1,.5,.26,.13],.0125,(x,y,z)=>mixc(R('#bdb9b0'),R('#ffffff'),(z+.02)*16)),mat('hair',{vertexColors:true,side:T.DoubleSide}),s*.35,.335,.05,0,0,s*.34,[s*.95,1.1,1])
  add(m,once('lens',()=>new RoundedBoxGeometry(.5,.41,.012,4,.006)),mat('glass',{color:0xffffff,opacity:.13,depthWrite:false}),s*.37,-.005,.035).renderOrder=5
 }
 return g
}
// ---- nebbia: profilo nascosto ----
function nebbia(){
 const g=new T.Group()
 const f=S.smooth(.14,S.ellipsoid(0,.62,0,.34,.36,.3),S.ellipsoid(0,.34,-.02,.36,.24,.28),S.sphere(-.33,.2,.05,.15),S.sphere(.34,.23,.02,.16),S.tube([[0,.86,-.06,.2],[.05,1.0,-.12,.12],[.17,1.08,-.16,.07],[.28,1.03,-.18,.03]],6,.05),S.sphere(.1,.13,.12,.15),S.sphere(-.12,.12,-.1,.14),S.tube([[.3,.2,-.05,.12],[.52,.12,-.08,.085],[.64,.24,-.08,.05],[.56,.33,-.08,.02]],8,.05),S.cone(-.36,.5,.08,.07,-.47,.66,.12,.07),S.cone(.36,.5,.08,.07,.45,.42,.18,.07))
 add(g,sculpt('ghost',S.cut(f,S.ellipsoid(0,.64,.3,.225,.25,.14),.04),[-.62,-.06,-.4,.76,1.2,.36],.0175,(x,y,z)=>{const face=S.blob(x,y,z,0,.64,.24,.24,.26,.1);return mixc(mixc(R('#b6ff3b'),R('#4a5088'),(y-.06)/.3),R('#0d0f1c'),min(1,face*1.5))}),mat('plastic',{vertexColors:true,roughness:.5}))
 add(g,ball(),mat('rubber',{color:0x0d0f1a}),0,.64,.15,0,0,0,[.215,.235,.06])
 const e=mat('glow',{color:0xb6ff3b});for(const s of [-1,1])add(g,sculpt('geye',S.cut(S.ellipsoid(0,0,0,.062,.075,.02),S.plane(.5,-1,0,-.028),.01),[-.08,-.1,-.04,.08,.1,.04],.009),e,s*.088,.655,.21,0,0,0,[s,1,1]).material.side=T.DoubleSide
 return g
}
// ---- pizza dell'una ----
function pizza(){
 const g=new T.Group(),m=new T.Group();m.position.set(0,.5,0);m.rotation.set(-.18,0,.12);g.add(m)
 const wedge=(x,y)=>{const a=abs(x),n=[cos(.42),-sin(.42)];return max(a*n[0]+(y+.52)*n[1]*1,y-.36)}
 const ext=(z0,z1,r)=>(x,y,z)=>{const d=wedge(x,y)+r,q=abs(z-(z0+z1)/2)-(z1-z0)/2+r;return min(max(d,q),0)+hypot(max(d,0),max(q,0))-r}
 const drips=S.smooth(.05,S.cone(-.17,-.05,.07,.05,-.185,-.21,.06,.042),S.cone(.09,-.25,.07,.045,.105,-.44,.06,.038),S.cone(-.02,-.42,.07,.045,-.01,-.66,.055,.045))
 const cheese=S.smooth(.05,S.ripple(ext(.03,.105,.035),(x,y,z)=>.008*sin(x*17+1)*sin(y*15)),drips)
 add(m,sculpt('dough',ext(-.04,.05,.03),[-.5,-.62,-.1,.5,.42,.1],.016,(x,y,z)=>mixc(R('#f0b760'),R('#c97a28'),max(0,-z*14))),mat('cloth',{vertexColors:true}))
 add(m,sculpt('cheese',cheese,[-.46,-.76,-.02,.46,.42,.16],.0145,(x,y,z)=>mixc(R('#ffd03a'),R('#ff9d1e'),.5+.5*sin(x*13+2)*sin(y*11))),mat('plastic',{vertexColors:true,roughness:.24}))
 add(m,sculpt('crust',S.ripple(S.tube([[-.47,.31,.02,.075],[-.25,.4,.03,.105],[0,.43,.035,.11],[.25,.4,.03,.105],[.47,.31,.02,.075]],8,.05),(x,y,z)=>.006*sin(x*31)*sin(z*25+y*21)),[-.6,.16,-.14,.6,.58,.2],.0165,(x,y,z)=>mixc(mixc(R('#eaa64a'),R('#ffd58a'),max(0,-sin(x*19)*.6)),R('#8a4312'),max(0,sin(x*9+1)*sin(y*30))**3*.9)),mat('cloth',{vertexColors:true}))
 const pep=sculpt('pep',S.cut(S.rcyl(0,0,0,.098,.05,.022,'z'),S.ellipsoid(0,0,.06,.075,.075,.045),.03),[-.12,-.12,-.05,.12,.12,.05],.0105,(x,y)=>mixc(R('#d8281c'),R('#a3140f'),hypot(x,y)*10-.2));for(const [x,y,r] of [[-.15,.19,0],[.17,.2,1],[.02,-.03,2],[-.0,-.27,3]])add(m,pep,mat('plastic',{vertexColors:true,roughness:.32}),x,y,.115,0,0,r,y<-.2?.72:1)
 const leaf=sculpt('basil',(x,y,z)=>S.ellipsoid(0,0,0,.1,.058,.014)(x,y,z-.35*x*x+.8*y*y*0-.02*exp(-((y/.01)**2))),[-.13,-.08,-.04,.13,.08,.05],.0095,(x,y)=>mixc(R('#8fdc5a'),R('#2c9a35'),abs(y)*28));const lm=mat('plastic',{vertexColors:true,roughness:.4});add(m,leaf,lm,.0,.19,.135,.2,.1,.6);add(m,leaf,lm,-.09,.05,.13,-.2,0,2.2,.8);add(m,leaf,lm,.13,.04,.13,.1,0,-.6,.75)
 return g
}
// ---- moneta ----
export const coinGeometry=()=>once('coin',()=>{
 const lite=R('#ffd23a'),deep=R('#f0960c'),parts=[]
 const rim=new T.LatheGeometry([[0,-.034],[.33,-.034],[.35,-.062],[.4,-.066],[.43,-.045],[.437,0],[.43,.045],[.4,.066],[.35,.062],[.33,.034],[0,.034]].map(p=>V2(...p)),56);rim.rotateX(PI/2);parts.push(tint(rim,(x,y,z)=>hypot(x,y)<.335?deep:lite))
 for(const s of [0,PI]){const q=new T.ExtrudeGeometry(starShape(.255,.56),{depth:.012,bevelEnabled:true,bevelThickness:.018,bevelSize:.022,bevelSegments:4});q.translate(0,-.01,.034);q.rotateY(s);parts.push(tint(q,()=>lite))
  const d=digits().clone();d.scale(.27,.27,.22);d.translate(0,-.02,.066);d.rotateY(s);const e=d.toNonIndexed();e.deleteAttribute('uv');parts.push(tint(e,()=>R('#b8570a')))}
 return mergeGeometries(parts.map(p=>{const q=p.index?p.toNonIndexed():p;q.deleteAttribute('uv');const n=new Float32Array(q.attributes.position.count*3);n.set(Float32Array.from({length:n.length},(_,i)=>q.attributes.normal.getComponent(floor(i/3),i%3)));q.setAttribute('normal',new T.BufferAttribute(n,3));return q}))
})
export const coinMaterial=()=>mat('gold',{vertexColors:true,emissive:0xff9a00,emissiveIntensity:.16})
const coin=()=>{const g=new T.Group();add(g,coinGeometry(),coinMaterial(),0,.45,0);return g}
function monete(){const g=new T.Group();add(g,coinGeometry(),coinMaterial(),-.17,.44,.09,0,.3,.1);add(g,coinGeometry(),coinMaterial(),.22,.5,-.12,0,-.25,-.15);return g}
// versione leggera per la pista (~190 triangoli): faccia dipinta con rilievo finto, bordo tornito
export const coinLite=()=>once('coinLite',()=>{
 const rim=new T.LatheGeometry([[.33,-.032],[.385,-.066],[.437,0],[.385,.066],[.33,.032]].map(p=>V2(...p)),22);rim.rotateX(PI/2);const u=rim.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,.985,.02)
 const parts=[rim];for(const s of [0,PI]){const f=new T.CircleGeometry(.336,22);f.translate(0,0,.034);f.rotateY(s);parts.push(f)}
 return mergeGeometries(parts)})
export const coinLiteMaterial=()=>once('coinLiteM',()=>mat('gold',{emissive:0xff9a00,emissiveIntensity:.16,map:canvasTexture(256,256,a=>{
 a.fillStyle='#ffd23a';a.fillRect(0,0,256,256);const g=a.createLinearGradient(0,10,0,246);g.addColorStop(0,'#e07f06');g.addColorStop(1,'#ffb62a');a.fillStyle=g;a.beginPath();a.arc(128,128,122,0,7);a.fill()
 const st=(dx,dy,r,k)=>{a.beginPath();for(let i=0;i<10;i++){const t=-PI/2+i*PI/5,q=i%2?r*.56:r;a.lineTo(128+dx+cos(t)*q,132+dy+sin(t)*q)}a.closePath();a.fillStyle=a.strokeStyle=k;a.lineJoin='round';a.lineWidth=12;a.fill();a.stroke()}
 st(3,6,92,'#b8600a');st(-2,-3,92,'#fff0a0');st(0,0,90,'#ffd23a');a.font='900 64px "Arial Black",Arial';a.textAlign='center';a.textBaseline='middle';a.fillStyle='#fff0a0';a.fillText('80',129,141);a.fillStyle='#a84e06';a.fillText('80',128,138)})}))
// ---- cubo misterioso ----
export const boxLite=()=>once('boxLite',()=>new RoundedBoxGeometry(1.12,1.12,1.12,2,.2))
export const digitsLite=()=>once('80lite',()=>{const t=(R0,sx,sy,x,y)=>{const g=new T.TorusGeometry(R0,.072,6,16);g.scale(sx,sy,1.1);g.translate(x,y,0);return g};const g=mergeGeometries([t(.155,1.06,1,-.27,.2),t(.175,1.18,1,-.27,-.165),t(.19,1,1.62,.27,0)]);g.computeVertexNormals();return g})
export const boxGeometry=()=>once('box',()=>new RoundedBoxGeometry(1.12,1.12,1.12,7,.2))
export const boxUniforms={t:{value:0}}
export const boxMaterial=()=>once('boxM',()=>new T.ShaderMaterial({uniforms:boxUniforms,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
 vertexShader:`varying vec3 n,v,p,w;uniform float t;void main(){p=position;mat4 m=modelMatrix;
  #ifdef USE_INSTANCING
  m=m*instanceMatrix;
  #endif
  vec4 q=m*vec4(position,1.);w=normalize(mat3(m)*normal);v=cameraPosition-q.xyz;n=normal;gl_Position=projectionMatrix*viewMatrix*q;}`,
 fragmentShader:`varying vec3 n,v,p,w;uniform float t;
 vec3 hue(float h){return .5+.5*cos(6.283*(h+vec3(0.,.33,.67)));}
 void main(){vec3 N=normalize(w),V=normalize(v);float d=abs(dot(N,V)),f=pow(1.-d,2.2);
  float edge=smoothstep(.36,.5,max(max(min(abs(p.x),abs(p.y)),min(abs(p.y),abs(p.z))),min(abs(p.x),abs(p.z))));
  vec3 ir=hue(d*1.15+dot(p,vec3(.45,.6,.35))+t*.16);
  float sweep=gl_FrontFacing?pow(.5+.5*sin(dot(p,vec3(3.2,4.2,2.))-t*2.6),18.):0.;
  vec3 L=normalize(vec3(-.5,.8,.4)),H=normalize(L+V);float sp=gl_FrontFacing?pow(max(0.,dot(N,H)),70.):0.;
  vec3 c=mix(vec3(.45,.8,1.),ir,.72)*(.75+.5*edge);c=mix(c,vec3(1.),edge*.35+f*.3);
  float a=(gl_FrontFacing?.24:.2)+edge*.42+f*.32;c+=(sweep*.45+sp*1.3);a=min(.93,a+sweep*.16+sp);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  gl_FragColor=vec4(gl_FragColor.rgb*a,a);}`}))
export const digitsMaterial=()=>mat('plastic',{color:0xffffff,emissive:0xffb020,emissiveIntensity:.5,roughness:.25})
function box(){const g=new T.Group();add(g,digits(),digitsMaterial(),0,.6,0,0,0,0,.72);const b=add(g,boxGeometry(),boxMaterial(),0,.6,0,.0,.0);b.castShadow=false;b.renderOrder=6;return g}

// ==== POOL COMUNE VENETO ====
// ---- bocce: solchi incisi e bollo con l'80 ----
const bocciaG=k=>once('boccia'+k,()=>{const A=[R('#22c04a'),R('#f0242c')][k],C=R('#fff3cf'),g=new T.SphereGeometry(.42,56,56);g.rotateZ(PI/2);const p=g.attributes.position,col=new Float32Array(p.count*3)
 const cut=l=>max(...[.13,.3].map(c=>exp(-(((abs(l)-c)/.022)**2))),exp(-(((abs(l)-.72)/.02)**2)))
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),l=x/.42,q=cut(l),a=Math.atan2(z,y),n=abs(l)>.36&&abs(l)<.66?exp(-((sin(a*4)/.16)**2))*exp(-(((abs(l)-.51)/.1)**4)):0,e=1-.03*max(q,n*.8);p.setXYZ(i,x*e,y*e,z*e);col.set(mixc(A,C,min(1,q*1.1+n)),i*3)}
 g.setAttribute('color',new T.BufferAttribute(col,3));g.computeVertexNormals();return g})
const boccia=k=>()=>{const g=new T.Group(),b=new T.Group();b.position.y=.42;g.add(b);add(b,bocciaG(k),mat('paint',{vertexColors:true,roughness:.22}))
 for(const s of [-1,1]){const d=add(b,digits(),mat('plastic',{color:0xfff3cf,roughness:.3}),s*.4,0,0,0,s*PI/2,0,[.27,.27,.3])}
 g.userData.ball=b;return g}
// ---- baccala': pesce intero, storto e scivoloso ----
function bacala(){
 const g=new T.Group(),m=new T.Group();g.add(m)
 const spine=[[-.62,.4,0,.1],[-.42,.22,0,.17],[-.12,.17,0,.225],[.2,.2,0,.24],[.44,.32,0,.2],[.6,.45,0,.12]]
 const body=S.stretch(S.tube(spine,10,.05),1,1,.86),jaw=S.ellipsoid(.7,.43,0,.09,.045,.1)
 const f=S.cut(S.smooth(.05,body,S.ellipsoid(.06,.4,0,.21,.17,.035),S.ellipsoid(-.3,.36,0,.12,.12,.03)),jaw,.02)
 add(m,sculpt('baccala',f,[-.8,-.1,-.3,.8,.66,.3],.0155,(x,y,z)=>{const c=.17+.62*x*x*.9,t=(y-c+.02)/.2,sp=max(0,sin(x*21+sin(z*17)*1.3)*sin(z*23+x*6)-.35);return mixc(mixc(R('#fff4d6'),R('#e6a23c'),t+.25),R('#a8641c'),min(1,sp*1.3)*max(0,min(1,t+.2)))}),mat('skin',{vertexColors:true,roughness:.2}))
 const fin=mat('skin',{color:0xf0b347,roughness:.3})
 add(m,sculpt('codaB',S.smooth(.05,S.tube([[0,0,0,.05],[-.16,.16,0,.07],[-.27,.3,0,.03]],6),S.tube([[0,0,0,.05],[-.2,.02,0,.07],[-.37,.02,0,.03]],6)),[-.46,-.1,-.1,.08,.38,.1],.0135),fin,-.62,.41,0)
 for(const s of [-1,1]){add(m,sculpt('pinnaB',S.stretch(S.tube([[0,0,0,.045],[-.12,-.05,.06,.06],[-.24,-.04,.13,.025]],6),1,1,1),[-.32,-.16,-.08,.08,.08,.2],.0125),fin,.24,.17,s*.17,0,s<0?-.9:0,0,[1,1,s])
  add(m,ball(),mat('eye',{color:0xffffff}),.47,.42,s*.135,0,0,0,[.075,.08,.04]);for(const r of [-1,1])add(m,capsule('croce',.013,.07),mat('rubber',{color:0x1a1030}),.475,.42,s*.172,0,0,r*.8)}
 m.rotation.y=.35;g.userData.fish=m;return g
}
// ---- prosecco ----
function prosecco(){
 const g=new T.Group(),b=new T.Group();g.add(b)
 add(b,lathe('pBot',[[0,.03],[.12,.02],[.215,.01],[.245,.05],[.25,.2],[.25,.46],[.235,.58],[.16,.72],[.095,.84],[.08,.95],[.08,1.0]],56),mat('plastic',{color:0x11683a,roughness:.1}))
 add(b,lathe('pFoil',[[.128,.79],[.106,.86],[.094,.96],[.094,1.05],[.112,1.065],[.115,1.09],[.1,1.105],[0,1.11]],44),mat('gold',{color:0xffc93a}))
 add(b,lathe('pCork',[[.07,1.09],[.072,1.14],[.115,1.18],[.13,1.24],[.1,1.3],[0,1.315]],36),mat('cloth',{color:0xe2b173}))
 add(b,once('pCage',()=>{const l=[];for(let i=0;i<4;i++){const a=i*PI/2+.4,q=new T.TubeGeometry(new T.CatmullRomCurve3([[.118,1.08],[.128,1.17],[.139,1.24],[.1,1.312],[.0,1.328]].map(([r,y])=>V3(cos(a)*r,y,sin(a)*r))),18,.009,7);l.push(q)}const t=new T.TorusGeometry(.118,.012,8,32);t.rotateX(PI/2);t.translate(0,1.08,0);l.push(t);return mergeGeometries(l)}),mat('metal',{color:0xf2f2f6}))
 const label=once('pLab',()=>canvasTexture(1024,420,(a,w,h)=>{a.fillStyle='#fffaf0';a.fillRect(0,0,w,h);a.fillStyle='#d9a11c';a.fillRect(0,0,w,26);a.fillRect(0,h-26,w,26);a.fillRect(0,38,w,7);a.fillRect(0,h-45,w,7);a.textAlign='center';a.textBaseline='middle';a.fillStyle='#0c5a34';a.font='900 128px "Arial Black",Arial';a.fillText('PROSECCO',w/2,h*.42,w*.86);a.fillStyle='#e8231c';a.font='900 78px "Arial Black",Arial';a.fillText('DI SS80',w/2,h*.71)}))
 add(b,once('pLabG',()=>new T.CylinderGeometry(.2535,.2535,.27,48,1,true,-1.25,2.5)),mat('cloth',{map:label,side:T.DoubleSide}),0,.32,0)
 g.userData.bottle=b;return g
}
// ---- campana del Santo ----
function campana(){
 const g=new T.Group(),b=new T.Group();b.position.y=.98;g.add(b);const go=mat('gold',{color:0xffbf2e,side:T.DoubleSide})
 add(b,lathe('cBell',[[0,-.04],[.13,-.05],[.21,-.12],[.245,-.26],[.265,-.44],[.31,-.6],[.4,-.74],[.445,-.8],[.45,-.835],[.42,-.85],[.38,-.83],[.3,-.7],[.23,-.5],[.2,-.2],[0,-.1]],64),go)
 for(const [y,r,t] of [[-.2,.234,.014],[-.25,.246,.01],[-.63,.334,.016],[-.68,.365,.01]])add(b,once('cR'+y,()=>new T.TorusGeometry(r,t,10,64)),go,0,y,0,PI/2)
 add(b,digits(),mat('plastic',{color:0xe8231c,roughness:.3}),0,-.43,.27,-.12,0,0,[.23,.23,.16])
 add(b,once('cLoop',()=>new T.TorusGeometry(.085,.032,12,30)),go,0,.03,0);add(b,sculpt('cGiogo',S.smooth(.03,S.rbox(0,0,0,.62,.13,.17,.05),S.rbox(0,.05,0,.3,.15,.17,.06)),[-.36,-.12,-.13,.36,.18,.13],.014,(x,y,z)=>mixc(R('#b86a2c'),R('#8a4518'),.5+.5*sin(y*70+sin(x*9)*2))),mat('cloth',{vertexColors:true}),0,.16,0)
 for(const s of [-1,1])add(b,once('cFer',()=>new T.TorusGeometry(.09,.014,8,24)),mat('metal',{color:0x59607a}),s*.2,.16,0,0,PI/2,0,[1,.86,1])
 const c=new T.Group();c.position.y=-.2;b.add(c);add(c,capsule('cBat',.022,.6),mat('metal',{color:0x59607a}),0,-.32,0);add(c,ball(),mat('metal',{color:0x59607a}),0,-.68,0,0,0,0,.085)
 g.userData={bell:b,clap:c};return g
}
// ---- nebbia: nuvola che dorme ----
function nebbione(){
 const g=new T.Group(),f=S.smooth(.09,S.ellipsoid(0,.5,0,.4,.36,.29),S.sphere(-.38,.42,0,.24),S.sphere(.4,.4,.02,.25),S.sphere(-.17,.74,-.03,.23),S.sphere(.17,.77,-.04,.2),S.ellipsoid(0,.24,0,.52,.13,.24),S.sphere(-.6,.3,0,.13),S.sphere(.62,.28,0,.14))
 add(g,sculpt('nuvola',f,[-.82,.02,-.38,.84,1.04,.38],.018,(x,y)=>mixc(R('#8fa3cf'),R('#ffffff'),(y-.12)/.45)),mat('cloth',{vertexColors:true,roughness:.75}))
 const ink=mat('rubber',{color:0x2a2f55});for(const s of [-1,1]){add(g,once('nLid',()=>new T.TorusGeometry(.075,.02,10,24,PI)),ink,s*.155,.55,.283,-.05,s*.2,PI);add(g,ball(),mat('skin',{color:0xffa3b0}),s*.27,.43,.255,0,s*.4,0,[.065,.042,.02])}
 add(g,ball(),mat('rubber',{color:0x5a2440}),0,.41,.29,0,0,0,[.045,.055,.025])
 for(const [y,x,w,z] of [[.02,-.1,.72,.1],[-.1,.12,.5,.05]])add(g,capsule('nVelo'+w,.045,w),mat('cloth',{color:0xc9d6f5,roughness:.8}),x,y+.1,z,0,0,PI/2)
 return g
}
// ---- acqua alta: stivale nell'onda ----
function acqua(){
 const g=new T.Group(),leg=S.smooth(.07,S.cone(0,.34,-.1,.165,0,.98,-.13,.2),S.ellipsoid(0,.2,.14,.17,.15,.3),S.rbox(0,.14,-.08,.3,.2,.32,.09)),boot=S.cut(S.inter(leg,S.plane(0,1,0,.94),.03),S.cone(0,.62,-.115,.13,0,1.3,-.14,.165),.02)
 add(g,sculpt('stivale',boot,[-.26,.02,-.38,.26,1.02,.48],.0165,(x,y)=>y<.115?R('#e8231c'):y>.83?R('#e8231c'):R('#ffce1f')),mat('paint',{vertexColors:true,roughness:.16}),0,.04,0)
 const w=(x,y,z)=>{const a=Math.atan2(z,x),r=hypot(x,z),k=.5+.5*cos(a*7),R0=.47,h=.12+.17*k;return (hypot((r-R0-.1*max(0,y)/.3)*1,max(0,y-h))-.065*(1-.45*max(0,y)/.3))*.7}
 add(g,sculpt('onda',S.smooth(.06,w,S.ellipsoid(0,.03,0,.5,.06,.5)),[-.72,-.05,-.72,.72,.42,.72],.022,(x,y)=>mixc(R('#0a7fe0'),R('#e8fbff'),(y-.08)/.24)),mat('plastic',{vertexColors:true,roughness:.08}))
 for(const [x,y,z,r] of [[.5,.5,.25,.05],[-.52,.56,.1,.065],[.2,.46,.55,.045],[-.3,.45,.48,.035]])add(g,ball(),mat('plastic',{color:0x6fd0ff,roughness:.06}),x,y,z,0,0,0,[r,r*1.25,r])
 return g
}
// ---- piccione ----
function piccione(){
 const g=new T.Group(),m=new T.Group();g.add(m)
 const f=S.smooth(.1,S.ellipsoid(0,.4,-.04,.29,.28,.36),S.ellipsoid(0,.42,.15,.24,.25,.2),S.cone(0,.55,.17,.17,0,.78,.24,.145),S.sphere(0,.86,.26,.185),S.tube([[0,.4,-.32,.13],[0,.42,-.52,.1],[0,.44,-.7,.07]],6))
 add(m,sculpt('picBody',f,[-.38,.06,-.82,.38,1.1,.5],.0175,(x,y,z)=>{const n=S.blob(x,y,z,0,.6,.2,.3,.11,.3);let c=mixc(R('#5b74b8'),R('#a9bbe8'),(.52-y)*2.4);if(z<-.6)c=R('#2c3566');return mixc(c,mixc(R('#1fb98a'),R('#a04ad0'),.5+.5*sin(x*12+y*18)),min(1,n*1.5))}),mat('paint',{vertexColors:true,roughness:.34}))
 for(const s of [-1,1]){
  add(m,ball(),mat('eye',{color:0xff8a1c}),s*.115,.91,.365,0,s*.55,0,[.078,.08,.045]);add(m,ball(),mat('eye',{color:0xffffff}),s*.119,.91,.375,0,s*.55,0,[.058,.06,.045]);add(m,ball(),mat('eye',{color:0x120a1c}),s*.105,.905,.408,0,s*.4,0,[.026,.032,.02])
  add(m,capsule('picCi',.018,.11),mat('rubber',{color:0x2c3566}),s*.11,.99,.4,0,s*.4,s*1.25)
  const w=new T.Group();w.position.set(s*.25,.5,.02);m.add(w);(m.userData.wings??=[]).push(w)
  add(w,sculpt('picAla',S.smooth(.045,S.ellipsoid(.2,0,0,.27,.045,.2),S.ellipsoid(.45,0,-.09,.22,.035,.12),S.ellipsoid(.4,0,-.2,.2,.03,.09),S.ellipsoid(.26,0,-.26,.17,.03,.09)),[-.12,-.09,-.4,.72,.09,.24],.0145,(x,y,z)=>{const b=exp(-(((z+.03+x*.05)/.028)**2))+exp(-(((z+.14+x*.05)/.028)**2));return x>.5?R('#2c3566'):mixc(R('#8fa4dc'),R('#2c3566'),min(1,b))}),mat('paint',{vertexColors:true,roughness:.4}),0,0,0,0,0,0,[s,1,1]).material.side=T.DoubleSide
  const l=mat('plastic',{color:0xff7a4a,roughness:.35});add(m,capsule('picZ',.026,.1),l,s*.11,.11,.02);for(const a of [-.5,0,.5])add(m,capsule('picD',.02,.08),l,s*.11+sin(a)*.055,.035,.03+cos(a)*.06,PI/2,0,-a)
 }
 add(m,sculpt('picBec',S.smooth(.02,S.cone(0,0,0,.045,0,-.03,.12,.02),S.sphere(0,.03,.0,.045)),[-.08,-.08,-.07,.08,.1,.17],.0095,(x,y,z)=>y>.018&&z<.05?R('#ffffff'):R('#ffb02e')),mat('plastic',{vertexColors:true,roughness:.3}),0,.85,.435)
 g.userData={wings:m.userData.wings,bird:m};return g
}
// ---- tram di Padova, su una rotaia sola ----
function tram(){
 const g=new T.Group(),W=.47,body=S.inter(S.rbox(0,.56,0,.94,.94,2.16,.17),S.ellipsoid(0,.42,0,.78,1.05,1.13),.06)
 const paint=mat('paint',{color:0xfdfdff,roughness:.2}),blue=mat('paint',{color:0x1c62f2,roughness:.2}),glass=mat('glass',{color:0x13204a,opacity:.96}),dark=mat('rubber',{color:0x232845})
 add(g,sculpt('tramB',body,[-.54,.05,-1.18,.54,1.09,1.18],.032),paint)
 add(g,sculpt('tramS',S.inter(S.grow(body,.014),S.rbox(0,.3,0,2,.2,3,.02),.015),[-.56,.15,-1.2,.56,.45,1.2],.03),blue)
 add(g,sculpt('tramT',S.smooth(.03,S.rbox(0,1.03,-.3,.52,.13,.7,.05),S.rbox(0,1.03,.5,.44,.1,.4,.045)),[-.32,.92,-.72,.32,1.14,.76],.018),mat('paint',{color:0xc9d3ea}))
 for(const e of [1,-1])add(g,sculpt('tramP'+e,S.inter(S.grow(body,.016),S.rbox(0,.665,e*1.02,.74,.35,.5,.1),.02),[-.42,.45,e>0?.72:-1.18,.42,.95,e>0?1.18:-.72],.021),glass)
 for(const s of [-1,1])for(let i=0;i<4;i++)add(g,once('tramV',()=>new RoundedBoxGeometry(.03,.32,.36,4,.014)),glass,s*(W-.002),.7,-.63+i*.42)
 // muso arrabbiato: fari, ciglia e bocca
 for(const s of [-1,1]){add(g,ball(),mat('eye',{color:0xffffff}),s*.25,.42,1.045,0,s*.25,0,[.115,.1,.05]);add(g,ball(),mat('glow',{color:0xffd84a}),s*.235,.415,1.075,0,s*.2,0,[.06,.06,.032]);add(g,capsule('tramC',.028,.17),dark,s*.25,.52,1.075,0,s*.2,s*-1.2+PI*0);add(g,ball(),mat('glow',{color:0xff3a2a}),s*.33,.4,-1.03,0,0,0,[.06,.045,.03])}
 add(g,sculpt('tramM',S.rbox(0,0,0,.44,.13,.06,.03),[-.25,-.09,-.05,.25,.09,.05],.011),dark,0,.24,1.05);for(let i=-2;i<=2;i++)add(g,once('tramD',()=>new RoundedBoxGeometry(.07,.075,.03,3,.014)),mat('plastic',{color:0xffffff}),i*.08,.25,1.078)
 const sign=once('tramL',()=>canvasTexture(512,128,(a,w,h)=>{a.fillStyle='#15102a';a.fillRect(0,0,w,h);a.fillStyle='#ffb01e';a.textAlign='center';a.textBaseline='middle';a.font='900 84px "Arial Black",Arial';a.fillText('SS 80',w/2,h*.55)}))
 for(const e of [1,-1])add(g,once('tramLG',()=>new T.PlaneGeometry(.42,.105)),mat('glow',{map:sign,color:0xffffff}),0,.925,e*1.0,0,e<0?PI:0,0)
 // pantografo e ruota guida
 add(g,once('tramPa',()=>{const l=[[[-.16,1.08,-.45],[-.12,1.22,-.2],[-.16,1.36,-.42]],[[.16,1.08,-.45],[.12,1.22,-.2],[.16,1.36,-.42]],[[-.3,1.36,-.42],[0,1.385,-.42],[.3,1.36,-.42]]].map(p=>new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>V3(...q))),14,.016,8));return mergeGeometries(l)}),dark)
 for(const z of [-.62,.62])for(const s of [-1,1])add(g,once('tramR',()=>{const q=new T.CapsuleGeometry(.13,.06,6,24);q.rotateZ(PI/2);return q}),dark,s*.32,.13,z)
 return g
}

const three=(f,d,sc)=>()=>{const g=new T.Group();for(const [x,z,s,a] of [[0,.3,1,0],[-d,-.2,sc,.5],[d,-.2,sc,-.4]]){const q=f();q.position.set(x,0,z);q.scale.setScalar(s);q.rotation.y=a;g.add(q)}return g}
const MAKE={bacala,boccia:boccia(0),rossa:boccia(1),boccia3:three(boccia(0),.5,.95),prosecco,campana,nebbione,acqua,piccione,tram,spritz,soldi,token,falce:sickle,martello:hammer,falceIcona,crollo,flash,mozzarella,gocce,libro,cimelio,medaglia,penny,sguardo,nebbia,pizza,monete,box,coin,pile,
 spritz3:three(spritz,.5,.9)}
export function itemModel(kind){const g=(MAKE[kind]||MAKE.spritz)();g.name='item-'+kind;return g}

// ---- icona 192x192 per l'HUD ----
const POSE={bacala:[.22,.1],boccia:[.3,-.55],rossa:[.3,-.55],boccia3:[.3,-.2],prosecco:[.12,-.2],campana:[.02,-.3],nebbione:[.05,-.2],acqua:[.2,-.75],piccione:[.08,-.55],tram:[.2,-.6],spritz:[.18,-.35],spritz3:[.2,0],soldi:[.35,-.3],token:[.2,-.3],falce:[.10,-.18],crollo:[.12,-.5],flash:[.12,-.38],mozzarella:[.22,-.25],gocce:[.12,-.2],cimelio:[.12,-.55],penny:[.12,-.55],sguardo:[.03,-.14],nebbia:[.05,-.22],pizza:[.05,-.18],monete:[.06,-.2],box:[.35,.6],coin:[.05,-.35]}
const icons=new Map();let rig
export function itemIcon(kind,renderer){
 if(icons.has(kind))return icons.get(kind)
 const Z=192,W=384,out=document.createElement('canvas');out.width=out.height=Z
 if(!renderer)return out
 icons.set(kind,out)
 rig??=(()=>{const s=new T.Scene(),l=new T.DirectionalLight(0xfff0d8,2.7);l.position.set(-3,5,5);const b=new T.DirectionalLight(0x9fd0ff,1.6);b.position.set(4,2,-4);s.add(l,b,new T.HemisphereLight(0xd8ebff,0xffd9b0,1.35));return {s,c:new T.OrthographicCamera(-1,1,1,-1,.1,20),rt:new T.WebGLRenderTarget(W,W,{type:T.HalfFloatType,samples:4})}})()
 const m=itemModel(kind==='falce'?'falceIcona':kind),[p,y]=POSE[kind]||[.15,-.3];m.rotation.set(p,y,0,'XYZ');rig.s.add(m);m.updateMatrixWorld(true)
 const b=new T.Box3(),v=V3(0,0,0);m.traverse(o=>{if(!o.isMesh)return;const q=o.geometry.attributes.position,k=max(1,floor(q.count/3000));for(let i=0;i<q.count;i+=k)b.expandByPoint(v.fromBufferAttribute(q,i).applyMatrix4(o.matrixWorld))})
 const c=b.getCenter(V3(0,0,0)),d=b.getSize(V3(0,0,0)),r=max(d.x,d.y)*.5*1.16
 Object.assign(rig.c,{left:-r,right:r,top:r,bottom:-r});rig.c.position.set(c.x,c.y,c.z+8);rig.c.updateProjectionMatrix()
 const old=renderer.getRenderTarget(),clear=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha(),sh=renderer.shadowMap.enabled,au=renderer.shadowMap.autoUpdate
 renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(rig.rt);renderer.setClearColor(0,0);renderer.clear();renderer.render(rig.s,rig.c)
 const px=new Uint16Array(W*W*4);renderer.readRenderTargetPixels(rig.rt,0,0,W,W,px)
 renderer.setRenderTarget(old);renderer.setClearColor(clear,alpha);renderer.shadowMap.autoUpdate=au;rig.s.remove(m)
 const t=document.createElement('canvas');t.width=t.height=W;const a=t.getContext('2d'),im=a.createImageData(W,W),hf=T.DataUtils.fromHalfFloat
 for(let i=0;i<W*W;i++){const j=((W-1-floor(i/W))*W+i%W)*4,A=min(1,max(0,hf(px[j+3])));if(!A)continue;for(let k=0;k<3;k++){let c=max(0,hf(px[j+k])/A);c=c*(1+c*.1)/(1+c*.3);c=min(1,c);im.data[i*4+k]=255*(c<.0031308?c*12.92:1.055*c**(1/2.4)-.055)}im.data[i*4+3]=A*255}
 a.putImageData(im,0,0)
 // contorno spesso
 const s=document.createElement('canvas');s.width=s.height=W;const e=s.getContext('2d');for(let i=0;i<4;i++)e.drawImage(t,0,0);e.globalCompositeOperation='source-in';e.fillStyle='#1b1436';e.fillRect(0,0,W,W)
 const o=out.getContext('2d');o.imageSmoothingQuality='high';for(let i=0;i<28;i++){const q=i/28*PI*2;o.drawImage(s,cos(q)*5.5,sin(q)*5.5+1,Z,Z)}o.drawImage(t,0,0,Z,Z)
 return out
}
