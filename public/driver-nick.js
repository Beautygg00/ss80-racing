// NICK: nuvola di virgole scure posate una a una, occhialoni rossi col vetro blu, sopracciglia a freccia, baffetti, pizzetto e ghigno.
// Vestito dalla sua carta: giacca da corsa rossa con strisce bianche e toppa a scacchi; mazzetta nel taschino.
import {rimGeo,domeGeo,proFace,locksPart,locksGeo,lock,comma,hang,shell,taper,cloud,hairTint,drawEye,proArm,torsoF,gloves,legs,shade,patch,clamp,sst,occl} from './driver-pro.js'
import {rand} from './driver-base.js'
import {ellipsoid,sphere,cone,rbox,rcyl,union,smooth,cut,inter,grow,mirror,move,rotX,rotY,rotZ,ripple,tube,rgb,lerp3} from './sculpt.js'
const {min,max,abs,sin,cos,PI,hypot,atan2,sqrt,exp,sign}=Math
const EYE={x:.188,y:.025,z:.262,rx:.156,ry:.146,rz:.140,hw:.136,up:.082,low:.086,slant:.020,skew:.20}
export const meta={iris:'#8a4a1c',pro:{eye:EYE,lid:'#dd9468'},gaze:.5}
export const eyes=(a,w,h,side)=>drawEye(a,w,h,side,{iris:meta.iris,r:.262,x:-.045,y:.0})
// vetro degli occhialoni: riflesso dipinto (cielo, macchia di luce, bordo scuro)
export function lens(a,w,h){const g=a.createLinearGradient(w*.2,0,w*.7,h);g.addColorStop(0,'#1f4f86');g.addColorStop(.35,'#6fb2ea');g.addColorStop(.62,'#5a97cf');g.addColorStop(1,'#5b86b0');a.fillStyle=g;a.fillRect(0,0,w,h)
 const v=a.createRadialGradient(w/2,h/2,h*.25,w/2,h/2,h*.62);v.addColorStop(0,'rgba(10,20,50,0)');v.addColorStop(1,'rgba(10,20,50,.55)');a.fillStyle=v;a.fillRect(0,0,w,h)
 a.save();a.translate(w*.36,h*.33);a.rotate(-.45);const s=a.createRadialGradient(0,0,2,0,0,h*.17);s.addColorStop(0,'#fff');s.addColorStop(.55,'rgba(255,255,255,.95)');s.addColorStop(1,'rgba(255,255,255,0)');a.scale(1.5,.8);a.fillStyle=s;a.beginPath();a.arc(0,0,h*.17,0,7);a.fill();a.restore()
 a.fillStyle='rgba(255,255,255,.28)';a.beginPath();a.ellipse(w*.66,h*.70,w*.13,h*.05,-.5,0,7);a.fill()}
export default function nick(){
 const F=proFace({skin:'#fbb380',blush:'#e2694c',wide:.90,eye:EYE,stubble:{color:'#a06a4a',k:.22},open:.13,
  nose:{y:-.138,z:.475,rx:.092,ry:.080,rz:.092,wing:.044,wy:-.150,bridge:.030,by:.02,bz:.385},
  jaw:{w:.330,y:-.250,h:.235,cw:.165,cy:-.425,cz:.215,ch:.105},cheek:{x:.245,y:-.145,z:.290,rx:.125,ry:.100,rz:.092},
  mouth:{y:-.290,w:.245,curve:.098,pow:2,lip:.45,crease:0},ear:{x:.485,y:-.085,s:1.05},lashW:1.15,
  brow:{pts:[[.052,.112,.034],[.120,.142,.046],[.215,.198,.048],[.300,.212,.036],[.372,.150,.005]],lift:.024,flat:.62}})
 // --- ricci: file di virgole grasse, una per una. [elevazione, sfasamento, passo, grandezza] ---
 const sh=shell([0,.13,-.06],[.525,.585,.500]),L=[],R=rand(17)
 const rows=[[-50,150,22,1.05],[-35,122,19.5,1.18],[-19,102,18.2,1.26],[-3,90,17.4,1.32],[13,72,17.8,1.34],[29,64,19.5,1.36],[45,52,23,1.38],[60,30,31,1.4],[75,0,58,1.4],[90,0,400,1.3]]
 rows.forEach(([el,a0,st,z],j)=>{const n=Math.round((360-2*a0)/st);for(let i=0;i<=n;i++){const az=a0+(360-2*a0)*i/n+(j%2&&i&&i<n?st*.12:0),side=az<180?1:-1,k=(i+j)%3
  L.push(comma(sh,[az,el+(i%2?3:-3),(k?200:20)+R()*70*side+(side>0?0:180),z*(.92+.18*R()),(i+j)%2?1:-1,((i+j)%3-1)*.026]))
  if(i<n)L.push(comma(sh,[az+st*.5,el+8,R()*360,z*1.05,1,-.045],{sides:5,segs:6,under:1}))}})
 // attaccatura davanti: riccioli piu' piccoli che spuntano sotto l'elastico e sopra le orecchie
 for(const s of [1,-1])for(const [a,e,r,z,d,p] of [[58,30,170,1.05,1,-.035],[66,12,20,1.0,-1,-.04]])L.push(comma(sh,[s>0?a:360-a,e,s>0?r:180-r,z,d*s,p]))
 // basette davanti alle orecchie
 for(const s of [1,-1]){const m=a=>s>0?a:360-a;L.push(hang(sh,[[m(70),14,.86],[m(68),2,.90],[m(67),-11,.875],[m(72),-22,.86]],.060,{flat:.6,prof:taper(.34,1.3)}))}
 // ciuffo in mezzo alla fronte: la virgola che fa Nick
 L.push(lock([[-.135,.42,.38],[-.135,.320,.465],[-.085,.232,.500],[.000,.196,.508],[.072,.222,.512],[.090,.275,.510]],.080,{flat:.72,prof:taper(.28,1.9),tip:1.2,sides:12,segs:16}))
 L.push(lock([[.10,.37,.40],[.135,.30,.445],[.19,.262,.445],[.25,.262,.42]],.050,{flat:.7,prof:taper(.28,1.6)}))
 // --- occhialoni, sdraiati sulla fronte ---
 const T=.40,GY=.425,GZ=.468,G=(x,y,z)=>{const k=cos(T),s=sin(T);y-=GY;z-=GZ;return [x,y*k+z*s,-y*s+z*k]},bend=X=>-.72*X*X
 const to=(X,Y,Z)=>{const k=cos(T),q=sin(T);Z+=bend(X);return [X,Y*k-Z*q+GY,Y*q+Z*k+GZ]}
 // ovale stondato, il lato di fuori piu' basso: x,y e centro
 const oval=(s,A,B)=>t=>{const c=cos(t),q=sin(t),p=2/2.6,u=A*sign(c)*abs(c)**p,v=B*sign(q)*abs(q)**p,r=-.32*s;return [s*.242+u*cos(r)-v*sin(r),.010+u*sin(r)+v*cos(r),s*.242,.010]},red=rgb('#e2221b')
 for(const s of [1,-1]){F.parts.push({name:'goggles'+s,mat:'plastic',geo:rimGeo(oval(s,.184,.134),to,{w:.026,d:.046,col:red})})
  F.parts.push({name:'lens',mat:'eye',geo:domeGeo(oval(s,.170,.120),to,{h:.040,z:.012,uv:(X,Y)=>[.5+(X-s*.242)/.40,.5+(Y-.01)/.32]})})}
 const box3=(X,Y,Z,cx,cy,cz,a,b,c,r)=>hypot(max(abs(X-cx)-a+r,0),max(abs(Y-cy)-b+r,0),max(abs(Z-cz)-c+r,0))-r
 const bridge=(x,y,z)=>{const [X,Y,Z]=G(x,y,z);return box3(X,Y,Z-bend(X),0,.035,.010,.095,.034,.026,.018)}
 const lug=(x,y,z)=>{const [X,Y,Z]=G(x,y,z);return box3(abs(X),Y,Z-bend(X),.444,-.055,-.006,.034,.058,.034,.016)*.75}
 const gogF=(x,y,z)=>{const [X,Y,Z]=G(x,y,z),u=abs(X)-.232;return (hypot(u/.20,(Y-.01)/.15)-1)*.13+max(0,abs(Z-bend(X))-.05)}
 F.parts.push({name:'goggles',mat:'plastic',box:[-.58,.18,.05,.58,.74,.76],h:.0125,eps:.7,f:union(bridge,lug),tint:'#e2221b'})
 // --- elastico e fibbia ---
 const sy=z=>.185+.52*z,Ls=ellipsoid(0,.13,-.060,.575,2.0,.640)
 const strap=patch(Ls,(x,y,z)=>max(abs(y-sy(z))*.89-.056,z-.345),.013)
 F.parts.push({name:'strap',mat:'cloth',box:[-.72,-.30,-.76,.72,.50,.44],h:.0165,f:strap,color:(x,y,z)=>{const t=sin((y-sy(z))*150)*.5+.5,e=sst(.044,.050,abs(y-sy(z)));return lerp3(rgb('#343a48'),rgb('#525b70'),t*.6*(1-e))}})
 const bz=-.700,by=sy(-.69)
 F.parts.push({name:'buckle',mat:'plastic',tint:'#e2221b',box:[-.18,by-.17,bz-.08,.18,by+.17,bz+.10],h:.0115,f:move(rotX(cut(rbox(0,0,0,.205,.180,.046,.030),rbox(0,0,0,.108,.092,.1,.016),.008),.30),0,by,bz)})
 // --- baffetti e pizzetto: ciuffetti veri, non una macchia ---
 const on=(x,y,o)=>[x,y,F.zAt(x,y)+o],M=[],my=x=>-.235-.02*(x/.2)**2
 for(const s of [1,-1]){M.push(lock([on(s*.014,-.243,.006),on(s*.060,-.246,.013),on(s*.115,-.256,.013),on(s*.165,-.262,.010),on(s*.212,-.238,.010)],.0185,{flat:.7,prof:taper(.3,1.5),sides:6,segs:12,out:[0,-.24,0],tip:.4}))}
 const tf=(x,y,l,w,dx=0,o=.012)=>M.push(lock([on(x,y,.0),on(x+dx*.4,y-l*.38,o),[x+dx*.8,y-l*.72,F.zAt(x,max(-.52,y-l*.6))+o],[x+dx,y-l,F.zAt(x*.8,max(-.52,y-l*.75))+o*.6]],w,{flat:.75,prof:taper(.3,1.5),sides:6,segs:8,out:[0,-.35,0],tip:.5}))
 for(const [x,l,w] of [[-.024,.045,.013],[.024,.045,.013],[0,.062,.016]])tf(x,-.392,l,w,-x*.6)
 for(const [x,y,l,w] of [[-.120,-.448,.075,.022],[.120,-.448,.075,.022],[-.088,-.445,.105,.026],[.088,-.445,.105,.026],[-.052,-.440,.135,.030],[.052,-.440,.135,.030],[-.018,-.440,.155,.030],[.022,-.440,.155,.030]])tf(x,y,l,w,-x*.45,.012)
 const hairF=cloud(L),all=(x,y,z)=>min(hairF(x,y,z),gogF(x,y,z)),scalp=ellipsoid(0,.13,-.055,.490,.555,.475)
 F.skin(all)
 const H=hairTint('#64290f',{light:2.0,deep:.32}),B=hairTint('#43210f',{light:1.3,deep:.8})
 F.parts.push(locksPart('hair',L,H,(x,y,z)=>min(all(x,y,z),scalp(x,y,z)),{k:1}),locksPart('peli',[...F.brows,...M],B,null,{mat:'cloth',dark:F.dark,k:.6}))
 const sd=rgb('#2c140a');F.parts.push({name:'scalp',mat:'cloth',eps:5,box:[-.56,-.45,-.6,.56,.72,.45],h:.034,f:inter(scalp,(x,y,z)=>max(.36-y-max(0,.10-z)*3.4,-.30-y),.05),color:()=>sd})
 return F.parts
}
// ---------------------------------------------------------------- corpo
export function body(){
 const P=[],core=torsoF(0),BX=[-.62,-.3,-.5,.62,.98,.62],add=(name,bone,f,box,h,tint,more={})=>P.push({name,bone,mat:'cloth',f,box,h,tint,...more}),RED='#d4201c'
 const folds=(x,y,z)=>.010*sin(15*y+2.8*sin(3.2*x+1)+(z>0?0:1.7))*exp(-(((y-.17)/.13)**2))
 const jacket=ripple(grow(core,.008),folds),zc=-.028
 const open=(x,y,z)=>z<0?1:abs(x)-max(0,(y-.47)*.80)
 add('jacket','chest',cut(inter(jacket,(x,y,z)=>-.02-y,.03),(x,y,z)=>max(open(x,y,z),-(core(x,y,z)+.02)),.015),BX,.018,RED)
 const th=(x,z)=>atan2(x,z)*.33,rib=(u,p=.034)=>-.006*abs(sin(u*PI/p))
 add('hem','chest',ripple(patch(grow(core,.010),(x,y,z)=>abs(y-.005)-.042,.020,.016),(x,y,z)=>rib(th(x,z),.04)),BX,.0145,'#8f1013')
 add('tee','chest',inter(grow(core,-.006),(x,y,z)=>max(abs(x)-.22,.05-z,.30-y),.02),[-.25,.28,0,.25,.75,.42],.017,'#f7f4ec')
 const ringC=(y0,y1,r0,r1,t)=>(x,y,z)=>{const yy=y+.10*(z-zc),k=(yy-y0)/(y1-y0),r=r0+(r1-r0)*clamp(k,-.2,1.2),d=abs(hypot(x,(z-zc)*1.04)-r)-t*.5,e=abs(yy-(y0+y1)/2)-(y1-y0)/2;return min(max(d,e),0)+hypot(max(d,0),max(e,0))-t*.5}
 const gap=(x,y,z)=>z<0?1:abs(x)-(.03+max(0,y-.55)*.70)
 add('collar','chest',cut(ringC(.60,.835,.240,.312,.036),gap,.02),[-.42,.42,-.44,.42,1,.46],.0135,RED)
 add('piping','chest',cut(ringC(.838,.850,.314,.318,.030),gap,.02),[-.42,.62,-.44,.42,1,.46],.012,'#fff7e6')
 add('zip','chest',patch(jacket,(x,y,z)=>z<0?1:max(abs(x)-.015,y-.475,-y+.03),.013),[-.06,0,.1,.06,.55,.45],.0105,'#ffc21a',{mat:'plastic'})
 // strisce sulle spalle, dal collo alla manica
 add('stripes','chest',patch(jacket,(x,y,z)=>max(min(abs(z+.045)-.020,abs(z-.022)-.020),.42-y,.20-abs(x)),.012,.010),BX,.0125,'#fff7e6')
 // taschino con la mazzetta
 add('pocket','chest',patch(jacket,(x,y,z)=>z<0?1:max(abs(x-.150)-.058,abs(y-.330)-.042),.016,.012),[.05,.24,.1,.26,.42,.45],.0115,'#a91417')
 const note=(dx,a,t)=>move(rotX(rotZ(ripple(rbox(0,0,0,.088,.13,.016,.007),(x,y,z)=>.0),a),-.16),.150+dx,.400,t)
 add('cash','chest',union(note(-.012,.16,.268),note(.012,-.12,.284)),[.05,.30,.20,.27,.50,.36],.0085,'#5fae54',{color:(x,y,z)=>lerp3(rgb('#59a84f'),rgb('#dff2cf'),sst(.030,.022,hypot((x-.150)*.8,y-.425))*.9)})
 const A=proArm(.136,.116,.098)
 add('sleeve','arm',ripple(A.f,A.wr),A.box,.0165,RED)
 const top=(x,y,z)=>A.ang(x,y,z)
 let a0=0;{const s=[.265,.575,-.02],e=[.515,.40,.27];a0=A.ang((s[0]+e[0])/2+.06,(s[1]+e[1])/2+.12,(s[2]+e[2])/2+.02)}
 const off=(x,y,z)=>{let d=A.ang(x,y,z)-a0;d=atan2(sin(d),cos(d));return d*.118}
 const slv=ripple(A.f,A.wr)
 add('armstripe','arm',patch(slv,(x,y,z)=>max(min(abs(off(x,y,z)-.036)-.020,abs(off(x,y,z)+.036)-.020),A.along(x,y,z)-(A.l1+A.l2*.70),.03-A.along(x,y,z)),.012,.010),A.box,.0125,'#fff7e6')
 add('cufflet','arm',ripple(inter(grow(A.f,.013),(x,y,z)=>abs(A.along(x,y,z)-(A.l1+A.l2*.76))-.040,.014),(x,y,z)=>rib(A.ang(x,y,z)*.105,.033)),A.box,.0135,'#8f1013')
 P.push(...legs({pants:'#2a2c36',upper:'#e2e4ea',sole:'#f7f5ef',accent:'#d4201c',lace:'#d4201c'}),...gloves('nick'))
 return shade(P)
}
