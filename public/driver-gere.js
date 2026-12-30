// GERE: viso lungo e asciutto, naso dritto, occhi grigio-azzurri, mezzo sorriso; zazzera castana che scappa dal cappello mimetico.
// Vestito dalla sua carta: gilet trapuntato nero, camicia a righe azzurre, pantaloni scuri, scarpe da corsa bordeaux.
import {swoosh,proFace,locksPart,lock,comma,hang,shell,taper,cloud,hairTint,drawEye,proArm,torsoF,gloves,legs,shade,patch,ring,clamp,sst,joinGeo} from './driver-pro.js'
import {rand} from './driver-base.js'
import {ellipsoid,sphere,cone,rbox,rcyl,union,smooth,cut,inter,grow,mirror,move,rotX,rotZ,plane,ripple,tube,rgb,lerp3,bound} from './sculpt.js'
const {min,max,abs,sin,cos,PI,hypot,atan2,acos,sqrt}=Math
const EYE={x:.170,y:.015,z:.268,rx:.146,ry:.138,rz:.132,hw:.122,up:.074,low:.078,slant:.010,skew:.14}
export const meta={iris:'#5e9ccb',pro:{eye:EYE,lid:'#f2ae84'},gaze:.5}
export const eyes=(a,w,h,side)=>drawEye(a,w,h,side,{iris:meta.iris,r:.25,x:-.03,y:-.005})
// mimetico: macchie morbide disegnate in codice
export function camo(a,w,h){
 const R=rand(80)
 a.fillStyle='#8b7c57';a.fillRect(0,0,w,h)
 for(const [c,n,s] of [['#5d5a3a',70,.055],['#b3a274',60,.036],['#443a26',70,.03],['#75683f',40,.028],['#c2b387',26,.016]]){a.fillStyle=c
  for(let i=0;i<n;i++){const x=R()*w,y=R()*h,k=s*w*(.6+R()*.8),t=R()*PI,p=[]
   for(let j=0;j<9;j++){const q=j/9*2*PI,r=k*(.55+R()*.75);p.push([x+cos(q+t)*r*1.7,y+sin(q+t)*r*.7])}
   a.beginPath();for(let j=0;j<9;j++){const u=p[j],v=p[(j+1)%9],m=[(u[0]+v[0])/2,(u[1]+v[1])/2];j?a.quadraticCurveTo(u[0],u[1],m[0],m[1]):a.moveTo(...m)}
   a.quadraticCurveTo(p[0][0],p[0][1],(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2);a.fill()}}
}
// una sola tavola: mimetico sotto, toppa ricamata nel quinto in alto (cosi' cappello e toppa sono un disegno solo)
export const tex={cap:{w:1024,h:1024,draw(a,W,H){camo(a,W,H);const w=512,h=205;a.fillStyle='#2c3320';a.fillRect(0,0,w,h);a.strokeStyle='#f2e6c4';a.lineWidth=12
   a.beginPath();a.roundRect(16,14,w-32,h-28,88);a.stroke();a.fillStyle='#ffd21f';a.font='900 124px "Arial Black",Arial';a.textAlign='center';a.textBaseline='middle';a.lineJoin='round';a.strokeStyle='#14180d';a.lineWidth=14
   a.save();a.translate(w/2,h/2+7);a.strokeText('SS80',0,0);a.fillText('SS80',0,0);a.restore()}}}
export default function gere(){
 const F=proFace({skin:'#ffbf90',blush:'#f0684a',wide:.92,eye:EYE,stubble:{color:'#8a604a',k:.26},open:.12,
  nose:{y:-.155,z:.485,rx:.072,ry:.070,rz:.088,wing:.038,wy:-.166,bridge:.044,by:.075,bz:.404},
  jaw:{w:.312,y:-.245,h:.215,cw:.150,cy:-.425,cz:.235,ch:.092},cheek:{x:.228,y:-.135,z:.300,rx:.122,ry:.092,rz:.092},
  mouth:{y:-.290,w:.205,curve:.060,tilt:.042,lip:.55,crease:1},ear:{x:.468,y:-.075,s:.96},
  brow:{pts:[[.046,.100,.034],[.110,.128,.046],[.200,.176,.047],[.288,.180,.034],[.358,.130,.006]],raise:.020,lift:.022,flat:.6}})
 // --- cappello: calotta a spicchi, asola dietro con cinturino, visiera curva e spessa ---
 const C=[0,.275,-.035],D=ellipsoid(...C,.545,.545,.545),rim=(x,y,z)=>.235+.30*z-y
 const seams=(x,y,z)=>{const t=atan2(x,z-C[2]),k=abs(sin(t*3)),e=y>.78?0:1;return .012*max(0,1-k*9)*e}
 const arch=(x,y,z)=>max(hypot(x/.215,(y-.055)/.235)-1,z+.15)*.2
 const crown=cut(cut(inter(ripple(D,seams),rim,.03),grow(D,-.045),.01),arch,.02)
 const bandF=patch(grow(D,.004),(x,y,z)=>max(abs(rim(x,y,z)+.030)*.96-.030,-arch(x,y,z)*1+.0),.016)
 const surf=(x,z)=>.462-1.15*x*x-.16*(z-.45)-.25*max(0,z-.62)**2
 const brim=(x,y,z)=>{const o=(hypot(x/.545,(z-.10)/.80)-1)*.52,p=max(o,.24-z,(-D(x,y,z)-.02)),q=abs(y-surf(x,z))*.80-.024;return (min(max(p+.022,q+.022),0)+hypot(max(p+.022,0),max(q+.022,0))-.022)}
 const HATBOX=[-.64,-.06,-.64,.64,.90,.98],hat=smooth(.02,crown,brim)
 const dirUV=(x,y,z)=>{const X=x/.55,Y=(y-C[1])/.55,Z=(z-C[2])/.55,l=hypot(X,Y,Z)||1,t=acos(max(-1,min(1,Y/l)))/PI,q=hypot(X,Z)||1,s=z>.42&&y<.5?max(0,(z-.42)):0;if(brim(x,y,z)<crown(x,y,z))return [.5+x*.62,.05+(z-.2)*.55]
  return [.5+X/q*t*.75,.40-Z/q*t*.58]}
 // --- capelli ---
 const sh=shell([0,.06,-.06],[.455,.50,.475]),L=[]
 // nuca: file di virgole grasse che si accavallano come tegole, dal basso verso l'alto
 // [az, el, direzione, lunghezza, larghezza, giro]
 const W=(m,a,e,h,l,w,b,o)=>L.push(swoosh(sh,m>0?a:360-a,e,m>0?h:180-h,l,w,m>0?b:-b,o))
 // tegole che partono dal centro della nuca e scappano di lato: la fila sopra copre quella sotto, quella dentro copre quella fuori
 // nuca: due file di onde che scendono da sotto il cinturino e scattano di lato, la punta sempre fuori dalla massa
 const onda=(a,e,d,w,k=0,z=1)=>L.push(hang(sh,[[a,e+13*z,.84],[a-1*d,e+3*z,1.00+k],[a,e-9*z,1.08+k],[a+6*d,e-18*z,1.12+k],[a+15*d,e-20*z,1.19+k],[a+24*d,e-13*z,1.28+k]],w,{flat:.74,prof:taper(.36,1.3),sides:12,segs:17}))
 for(const q of [[128,-1,-26],[232,1,-28],[147,-1,-31],[215,1,-29],[165,-1,-27],[199,1,-32],[182,-1,-31]].entries())onda(...q[1].slice(0,1),q[1][2],q[1][1],.090,-.05,.9)
 for(const [a,d,k,e] of [[120,-1,-.03,-11],[240,1,-.03,-15],[139,-1,0,-16],[223,1,0,-11],[158,-1,.03,-12],[178,-1,.06,-17],[208,1,.04,-18],[194,1,.085,-13]])onda(a,e,d,k>.05?.112:.100,k)
 // dentro l'asola del cappello: ciocche raccolte
 for(const [a,x,k] of [[156,1,0],[204,-1,0],[168,1,.015],[193,-1,.015],[180,1,.03]])L.push(hang(sh,[[a-6*x,40,.88+k],[a,27,.98+k],[a+5*x,12,.98+k],[a+4*x,-4,.86+k]],.078,{flat:.55}))
 // fianchi: mezzelune che scattano in fuori all'altezza dell'orecchio
 for(const s of [1,-1]){const m=a=>s>0?a:360-a,flick=(p,w)=>L.push(hang(sh,p.map(([a,e,k])=>[m(a),e,k]),w,{flat:.72,prof:taper(.34,1.35),sides:14,segs:18}))
  flick([[108,22,.94],[105,8,1.10],[101,-1,1.22],[96,-3,1.36],[92,4,1.49]],.096)
  flick([[90,28,.96],[85,18,1.10],[81,11,1.22],[78,10,1.34],[76,16,1.44]],.080)
  flick([[114,4,.96],[111,-11,1.12],[106,-21,1.23],[100,-22,1.36],[95,-15,1.47]],.092)
  flick([[124,-16,.96],[120,-31,1.08],[114,-41,1.18],[106,-41,1.30],[100,-33,1.41]],.084)
  // basetta davanti all'orecchio
  L.push(hang(sh,[[m(66),24,.97],[m(69),9,1.05],[m(68),-6,1.05],[m(71),-17,1.06],[m(80),-20,1.13]],.056,{flat:.6}))
  L.push(hang(sh,[[m(48),36,.98],[m(54),25,1.10],[m(61),16,1.18],[m(70),13,1.31],[m(76),21,1.41]],.066,{flat:.66,prof:taper(.34,1.6)}))}
 // frangia sotto la visiera: una grossa a destra, due piccole
 L.push(hang(sh,[[2,42,.98],[-8,29,1.11],[-21,17,1.15],[-36,12,1.14],[-49,17,1.18]],.092,{flat:.6,tip:1.1}))
 L.push(hang(sh,[[2,42,.98],[8,31,1.09],[17,21,1.12],[29,18,1.12],[38,23,1.15]],.062,{flat:.6}))
 L.push(hang(sh,[[26,42,.98],[32,31,1.08],[42,22,1.11],[53,20,1.14]],.052,{flat:.6}))
 const hairF=cloud(L),scalp=ellipsoid(0,.05,-.055,.432,.44,.44),dressed=(x,y,z)=>min(hairF(x,y,z),D(x,y,z),brim(x,y,z))
 F.skin(dressed)
 const H=hairTint('#7f4319',{light:1.8,deep:.42}),B=hairTint('#40261a',{light:1.35,deep:.7})
 F.parts.push(locksPart('hair',L,H,(x,y,z)=>min(dressed(x,y,z),scalp(x,y,z)),{k:.95}),locksPart('peli',F.brows,B,null,{mat:'cloth',dark:F.dark,k:.6}))
 const sd=rgb('#3a1f0f');F.parts.push({name:'scalp',mat:'cloth',eps:5,box:[-.5,-.45,-.55,.5,.36,.3],h:.03,f:inter(scalp,(x,y,z)=>max(z-.10-.5*max(0,y),-.36-y),.05),color:()=>sd})
 F.parts.push({name:'cap',mat:'cloth',tint:'#756a48',tex:tex.cap,uv:dirUV,box:HATBOX,h:.0155,eps:1.7,f:hat})
 F.parts.push({name:'band',mat:'cloth',tint:'#4d4429',eps:2,box:HATBOX,h:.016,f:bandF})
 F.parts.push({name:'button',mat:'cloth',tint:'#5d5433',box:[-.1,.74,-.14,.1,.9,.08],h:.014,f:ellipsoid(0,.822,-.035,.050,.026,.050)})
 // cinturino con fori e fibbia
 const st=(x,y,z)=>max(abs(y-.045+.02*0-(.30*(z+.5)))-.036,z+.20,abs(x)-.27)
 F.parts.push({name:'strap',mat:'cloth',tint:'#5b5030',box:[-.34,-.08,-.66,.34,.18,-.30],h:.0135,f:patch(grow(D,-.012),st,.016)})
 F.parts.push({name:'holes',mat:'cloth',lod:0,tint:'#241f12',box:[-.34,-.08,-.66,.34,.18,-.30],h:.009,f:union(...[-.17,-.12,-.07,-.02,.03].map(x=>{const z=-.035-sqrt(max(0,.535**2-x*x-.23**2));return ellipsoid(x,.040,z-.005,.0125,.0125,.012)}))})
 F.parts.push({name:'buckle',mat:'plastic',tint:'#e0a92c',box:[.02,-.08,-.68,.24,.18,-.40],h:.0105,f:(()=>{const z=-.035-sqrt(.535**2-.125**2-.23**2);return move((x,y,q)=>{const c=cos(-.24),s=sin(-.24);return cut(rbox(0,0,0,.115,.125,.038,.017),rbox(-.022,0,0,.085,.070,.1,.012),.006)(x*c-q*s,y,x*s+q*c)},.125,.042,z-.012)})()})
 // toppa ricamata SS80
 const pt=(x,y)=>hypot(max(0,abs(x)-.095),(y-.625))-.088
 F.parts.push({name:'cap',mat:'cloth',tint:'#f2e6c4',eps:.6,box:[-.22,.50,.2,.22,.75,.6],h:.0095,f:patch(D,(x,y,z)=>max(pt(x,y),-z),.020,.012),
  uv:(x,y)=>[.25+x/.39*.5,.90+(y-.625)/.195*.2],tex:tex.cap})
 return F.parts
}
// ---------------------------------------------------------------- corpo
export function body(){
 const P=[],core=torsoF(-.01),BX=[-.62,-.25,-.5,.62,.98,.62],add=(name,bone,f,box,h,tint,more={})=>P.push({name,bone,mat:'cloth',f,box,h,tint,...more})
 const blue=rgb('#b9d4f1'),line=rgb('#4f7fbd'),str=(u,p=.052)=>{const q=abs((((u/p)%1+1)%1)-.5)*p;return lerp3(blue,line,sst(.0150,.0065,q)*.85)}
 // camicia: davanti con abbottonatura, colletto con le vele, maniche a righe
 const shirt=grow(core,.004)
 add('shirt','chest',inter(shirt,(x,y,z)=>max(abs(x)-.24,.02-z,-.02-y),.02),[-.28,-.05,0,.28,.80,.45],.014,'#b9d4f1',{color:x=>str(x)})
 add('placket','chest',patch(shirt,(x,y,z)=>z<0?1:max(abs(x)-.024,.04-y,y-.60),.010),[-.07,0,.05,.07,.65,.42],.0125,'#cfe2f6')
 for(const y of [.14,.27,.40,.52]){let z=.5;for(let i=0;i<40;i++)z-=shirt(0,y,z)*.8;add('shirtbutton','chest',ellipsoid(0,y,z+.012,.016,.016,.009),[-.04,y-.04,z-.04,.04,y+.04,z+.05],.0085,'#ffffff',{mat:'plastic',lod:0})}
 const zc=-.028,leaf=(x,y,z)=>{const a=abs(x),yy=y+.12*(z-zc),pt=.115*Math.exp(-(((a-.165)/.075)**2))*sst(.03,.12,z),k=(.800-yy)/.13,r=.232+.075*clamp(k,0,1.7),d=abs(hypot(x,(z-zc)*1.04)-r)*.86-.012,e=max(yy-.795,((.690-pt)-yy)*.72);return min(max(d,e),0)+hypot(max(d,0),max(e,0))-.010}
 const stand=(x,y,z)=>{const yy=y+.12*(z-zc),d=abs(hypot(x,(z-zc)*1.04)-.222)-.012,e=abs(yy-.70)-.09;return min(max(d,e),0)+hypot(max(d,0),max(e,0))-.008}
 const gap=(x,y,z)=>z<0?1:abs(x)-(.010+max(0,y-.58)*.55)
 add('collar','chest',cut(smooth(.02,stand,leaf),gap,.012),[-.42,.45,-.42,.42,.95,.46],.0125,'#b9d4f1',{color:(x,y,z)=>str(atan2(x,z-zc)*.27)})
 // gilet: piumino nero a cannoli, collo alto, bordi e cerniera
 const quilt=(x,y,z)=>{const u=(y+.055+.02*abs(x))/.135;return -.030*abs(sin(u*PI))**.6-.0035*sin(atan2(x,z)*11+2*sin(u*5))*abs(sin(u*PI))},open=(x,y,z)=>z<0?1:abs(x)-(.062+.30*max(0,y-.42)**1.2+.16*max(0,.20-y))
 const hole=(x,y,z)=>{const s=[.265,.575,-.02],d=[.69,-.48,.54];const p=[abs(x)-s[0],y-s[1],z-s[2]],t=p[0]*d[0]+p[1]*d[1]+p[2]*d[2];return max(hypot(p[0]-d[0]*t,p[1]-d[1]*t,p[2]-d[2]*t)-.150,.028-t)}
 let vest=ripple(grow(core,.020),quilt);vest=inter(vest,(x,y,z)=>max(-.055-y,y-.70),.03);vest=cut(cut(vest,open,.018),hole,.02)
 add('vest','chest',vest,BX,.0145,'#22242d',{mat:'plastic',eps:.8})
 const col=(x,y,z)=>{const yy=y+.10*(z-zc),k=(yy-.60)/.20,r=.272+.045*k,q=.020*abs(sin((yy-.60)/.105*PI))**.6,d=abs(hypot(x,(z-zc)*1.02)-r)-.016-q*.6,e=abs(yy-.705)-.095;return (min(max(d,e),0)+hypot(max(d,0),max(e,0))-.014)*.9}
 add('vestcollar','chest',cut(col,(x,y,z)=>z<0?1:abs(x)-(.115+.45*max(0,y-.60)),.02),[-.42,.45,-.42,.42,.95,.46],.0135,'#22242d',{mat:'plastic'})
 add('zip','chest',patch(grow(core,.030),(x,y,z)=>z<.0?1:max(abs(open(x,y,z)-.012)-.012,-.045-y,y-.63),.014),[-.40,-.1,0,.40,.75,.5],.0115,'#8f96a3',{mat:'plastic'})
 add('armtrim','chest',mirror((x,y,z)=>{const s=[.265,.575,-.02],d=[.69,-.48,.54],p=[x-s[0],y-s[1],z-s[2]],t=p[0]*d[0]+p[1]*d[1]+p[2]*d[2];return hypot(hypot(p[0]-d[0]*t,p[1]-d[1]*t,p[2]-d[2]*t)-.140,t-.030)-.021}),[-.62,.25,-.35,.62,.85,.35],.0135,'#191b22',{mat:'plastic'})
 add('pin','chest',ellipsoid(.185,.455,.262,.022,.026,.014),[.13,.40,.20,.24,.51,.32],.009,'#e8b531',{mat:'plastic',lod:0})
 // maniche
 const A=proArm(.128,.116,.100)
 add('sleeve','arm',ripple(A.f,A.wr),A.box,.0125,'#b9d4f1',{color:(x,y,z)=>str(A.ang(x,y,z)*.108,.0565)})
 add('shirtcuff','arm',inter(grow(A.f,.012),(x,y,z)=>abs(A.along(x,y,z)-(A.l1+A.l2*.70))-.046,.012),A.box,.0135,'#d5e6f8',{color:(x,y,z)=>str(A.ang(x,y,z)*.108,.0565)})
 P.push(...legs({pants:'#33353f',upper:'#8a2136',sole:'#e9e6e0',accent:'#c9ced8',lace:'#f3ece4'}),...gloves('gere'))
 return shade(P)
}
