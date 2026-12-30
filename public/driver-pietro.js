// PIETRO, "The Raw Dogger" (scheda 6.9): il gemello sistemato. Collegio d'Europa, tutto approvato dalla Commissione, mozzarella sempre in mano.
// Tratti: fronte alta e tonda, ricci corti scuri che la incorniciano, occhi scuri e calmi, sopracciglia folte e dritte, barba corta
// con la mosca sotto il labbro, cerchietto all'orecchio sinistro. Il viso di base e' in comune col gemello Matte.
// Vestito: giacca blu da Bruxelles, camicia celeste, spilla d'oro, tovagliolo infilato nel colletto.
import {trucco,proFace,locksPart,lock,comma,swoosh,shell,taper,cloud,hairTint,drawEye,proArm,torsoF,gloves,legs,shade,patch,sst,clamp} from './driver-pro.js'
import {rand} from './driver-base.js'
import {ellipsoid,rcyl,union,smooth,cut,inter,grow,ripple,rgb,lerp3} from './sculpt.js'
const {min,max,abs,sin,cos,PI,hypot,atan2,exp,acos}=Math
const EYE={x:.176,y:.012,z:.258,rx:.148,ry:.140,rz:.134,hw:.126,up:.060,low:.066,slant:-.006,skew:.06}
export const meta={iris:'#5b3520',pro:{eye:EYE,lid:'#efac88'},gaze:.5}
export const eyes=(a,w,h,side)=>drawEye(a,w,h,side,{iris:meta.iris,r:.250,x:-.02,y:0})
// viso di base dei gemelli (lo usa anche driver-matte.js)
export const viso=(piu={})=>proFace({skin:'#ffc4a0',blush:'#ee6a56',wide:.885,eye:EYE,open:.13,
  nose:{y:-.152,z:.484,rx:.074,ry:.070,rz:.092,wing:.046,wy:-.166,bridge:.048,by:.085,bz:.410},
  jaw:{w:.318,y:-.270,h:.235,cw:.165,cy:-.446,cz:.220,ch:.094},cheek:{x:.220,y:-.150,z:.292,rx:.116,ry:.095,rz:.088},
  mouth:{y:-.330,w:.180,curve:.040,tilt:.010,lip:.86,crease:0},ear:{x:.474,y:-.080,s:1.04},ridge:{k:.9},
  brow:{pts:[[.058,.160,.022],[.120,.172,.036],[.215,.180,.038],[.300,.162,.028],[.360,.116,.005]],raise:.008,lift:.028,flat:.62},...piu})
// cerchietto appeso al lobo: anello nel piano della faccia
export const cerchietto=(n,x,y,z,R,r)=>({name:n,mat:'gold',tint:'#e9edf2',eps:.7,box:[x-R-.02,y-R-.02,z-.03,x+R+.02,y+R+.02,z+.03],h:.0085,f:(a,b,c)=>hypot(hypot(a-x,b-y)-R,c-z)-r})
export default function pietro(){
 const F=viso()
 // ricci: attaccatura alta e tonda, volume sopra e ai lati, corti sulla nuca
 const sh=shell([0,.10,-.060],[.408,.472,.446]),L=[],R=rand(41)
 const giro=(n,el,z,push,a0=0,da=360)=>{for(let i=0;i<n;i++)L.push(comma(sh,[a0+(i+.5*(el%2))*da/n+(R()-.5)*9,el+(R()-.5)*7,R()*360,z*(.9+.25*R()),R()<.5?1:-1,push+R()*.03],{R:.080,w:.050,turn:4.2,sides:8,segs:12}))}
 giro(4,85,1.1,.050);giro(9,71,1.1,.050);giro(12,58,1.08,.052,30,300);giro(15,43,1.02,.045,52,256);giro(15,28,.98,.034,64,232)
 // bordo della fronte: riccioli piccoli che seguono l'arco
 for(const [a,e,rot,z,d,q] of [[0,55,200,.92,1,.040],[-13,54,20,.95,-1,.045],[13,55,150,.90,1,.040],[-26,51,250,.95,-1,.045],[26,51,190,.95,1,.045],[-38,46,60,.95,1,.045],[38,46,230,1.0,-1,.05],[-49,38,160,.95,-1,.045],[49,38,40,1.02,1,.055],[-57,28,220,.9,1,.040],[57,29,300,1.0,-1,.055],[62,19,200,.85,1,.045],[-62,18,100,.8,-1,.030]])L.push(comma(sh,[a,e,rot,z,d,q],{R:.080,w:.050,turn:4.2}))
 for(const [n,e] of [[8,76],[14,60],[18,42],[16,26]])for(let i=0;i<n;i++){const a=(i+.5)*360/n;if(e<65&&(a<(e<50?56:30)||a>(e<50?304:330)))continue;L.push(comma(sh,[a,e,R()*360,1.2,1,-.040],{w:.070,sides:6,segs:6}))}
 const fila=(n,a0,el,w,l)=>{for(let i=0;i<n;i++){const a=a0+i*(360-2*a0)/(n-1),s=a<180?1:-1;L.push(swoosh(sh,a+(R()-.5)*5,el+(R()-.5)*6,-90+s*(a>125&&a<235?6:26)+(R()-.5)*34,l*(.85+.35*R()),w*(.85+.3*R()),(R()-.5)*70,{base:.95,puff:.05,rise:.014,flat:.5,sharp:1.0,root:.24,sides:7,segs:7}))}}
 fila(18,68,14,.058,.27);fila(17,94,3,.054,.27);fila(15,106,-10,.052,.25);fila(13,118,-21,.048,.21)
 for(const s of [1,-1])for(const [a,e] of [[69,18],[73,8],[77,-2]])L.push(swoosh(sh,s>0?a:360-a,e,s>0?-84:-96,.20,.038,0,{base:.97,puff:.045,rise:.01,flat:.5,sides:7,segs:7,sharp:1.0}))
 const hairF=cloud(L),scalp=ellipsoid(0,.10,-.060,.410,.478,.444)
 F.skin(hairF);trucco(F,{barba:'#24262a',k:.72,labbra:'#e2736c'})
 const H=hairTint('#4a3022',{light:1.9,deep:.42}),B=hairTint('#33211a',{light:1.3,deep:.8})
 // mosca sotto il labbro
 const M=[-1,0,1].map(i=>{const p=[];for(let k=0;k<=3;k++){const y=-.388-k*.017,x=i*.017*(1-k*.22);p.push([x,y,F.zAt(x,y)+.004])}return lock(p,.016,{flat:.6,prof:taper(.3,1.3),sides:6,segs:6,out:[0,-.3,0]})})
 F.parts.push(locksPart('hair',L,H,(x,y,z)=>min(hairF(x,y,z),scalp(x,y,z)),{k:.95}),locksPart('peli',[...F.brows,...M],B,null,{mat:'cloth',dark:F.dark,k:.6}))
 const sd=rgb('#2b1b13');F.parts.push({name:'scalp',mat:'cloth',eps:4,box:[-.52,-.50,-.58,.52,.66,.46],h:.032,f:inter(scalp,(x,y,z)=>max(.50-y-max(0,.24-z)*2.4,-.115-.07*max(0,-z)-y),.03),color:()=>sd})
 F.parts.push(cerchietto('cerchio',.448,-.248,.012,.034,.0085))
 return F.parts
}
// ---------------------------------------------------------------- corpo
export function body(){
 const P=[],core=torsoF(.012),BX=[-.62,-.3,-.52,.62,.98,.62],add=(name,bone,f,box,h,tint,more={})=>P.push({name,bone,mat:'cloth',f,box,h,tint,...more}),zc=-.028
 const BLU='#1f3f9c',BLU2='#2a4fb8',CEL='#a9d2f7'
 const folds=(x,y,z)=>.008*sin(13*y+2.6*sin(3.2*x+1)+(z>0?0:1.7))*exp(-(((y-.15)/.12)**2))
 const V=(x,y,z)=>z<0?1:abs(x)-max(0,(y-.10)*.40)                         // scollo della giacca
 add('camicia','chest',inter(core,(x,y,z)=>max(.05-y,-z),.02),BX,.018,CEL)
 const giacca=ripple(grow(core,.020),folds)
 add('giacca','chest',cut(inter(giacca,(x,y,z)=>max(-.05-y,y-.655),.03),(x,y,z)=>max(V(x,y,z),-(core(x,y,z)+.06)),.014),BX,.018,BLU)
 // rever: due vele larghe che seguono lo scollo, con la tacca
 add('rever','chest',patch(grow(core,.030),(x,y,z)=>z<0?1:max(abs(V(x,y,z)-.046)-.046-.030*sst(.42,.52,y)+.05*exp(-(((y-.50)/.016)**2)),.16-y,y-.66),.018,.014),BX,.0125,BLU2)
 // colletto della giacca dietro, colletto della camicia
 const giro=(R0,y0,hh,t,sv)=>(x,y,z)=>{const yy=y+.10*(z-zc),d=abs(hypot(x,(z-zc)*1.04)-R0-sv*(y0-yy))-t,e=abs(yy-y0)-hh;return min(max(d,e),0)+hypot(max(d,0),max(e,0))-.012}
 add('bavero','chest',cut(giro(.292,.668,.040,.014,.55),(x,y,z)=>z-.13,.02),[-.44,.50,-.44,.44,.86,.32],.0110,BLU2,{eps:.6})
 const vela=(x,y,z)=>{const a=abs(x),yy=y+.10*(z-zc),pt=.095*exp(-(((a-.14)/.075)**2))*(z>.05?1:0),k=(.790-yy)/.13,rr=.232+.075*clamp(k,0,1.6),d=abs(hypot(x,(z-zc)*1.04)-rr)*.86-.010,e=max(yy-.788,((.684-pt)-yy)*.72);return min(max(d,e),0)+hypot(max(d,0),max(e,0))-.009}
 add('colletto','chest',cut(smooth(.02,giro(.250,.730,.066,.006,.10),(x,y,z)=>max(vela(x,y,z),.015-z)),(x,y,z)=>z<0?1:abs(x)-(.010+max(0,y-.56)*.36),.012),[-.40,.48,-.40,.40,.92,.46],.0115,'#cfe6fb')
 // tovagliolo: infilato nel colletto, pieghe morbide, orlo celeste
 const larg=y=>.105+.115*sst(.70,.40,y),orlo=(x,y)=>max(abs(x)-larg(y),.150+.30*abs(x)-y,y-.735),piega=(x,y)=>.010*sin(x*44+3*sin(y*7))*sst(.70,.35,y)
 const telo=(g,m)=>(x,y,z)=>{if(z<0)return max(.02,-z);const d=abs(core(x,y,z)-.047-.030*sst(.62,.30,y)-piega(x,y))-.009-g,e=m(x,y);return (min(max(d,e),0)+hypot(max(d,0),max(e,0))-.007)*.85},TB=[-.30,.08,.05,.30,.82,.52]
 add('tovagliolo','chest',telo(0,orlo),TB,.0115,'#fffdf6',{eps:.6})
 add('orlo','chest',telo(.0035,(x,y)=>abs(orlo(x,y)+.034)-.004),TB,.0090,'#4f9be6',{eps:.6})
 // spilla d'oro sul rever e bottoni
 const ap=(x,y,g)=>{let z=.6;for(let i=0;i<40;i++)z-=(core(x,y,z)-g)*.8;return z}
 {const x=.235,y=.475,z=ap(x,y,.045);add('spilla','chest',ellipsoid(x,y,z,.026,.026,.014),[x-.05,y-.05,z-.05,x+.05,y+.05,z+.05],.0075,'#ffce3a',{mat:'gold'})}
 for(const y of [.02,.085])add('bottone','chest',ellipsoid(.030,y,ap(.03,y,.028),.019,.019,.011),[-.02,y-.04,.2,.08,y+.04,.5],.008,'#ffce3a',{mat:'gold',lod:0})
 // maniche con polsino celeste
 const A=proArm(.132,.114,.097)
 add('sleeve','arm',ripple(A.f,A.wr),A.box,.0165,BLU)
 add('polsino','arm',inter(grow(A.f,.004),(x,y,z)=>abs(A.along(x,y,z)-(A.l1+A.l2*.80))-.036,.012),A.box,.0135,'#cfe6fb')
 P.push(...legs({pants:'#d8c49b',upper:'#7a4726',sole:'#2a2430',accent:'#ffce3a',lace:'#f4ead6'}),...gloves('pietro'))
 return shade(P)
}
