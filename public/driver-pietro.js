// PIETRO, "The Raw Dogger" (scheda 6.9): il gemello sistemato. Collegio d'Europa, tutto approvato dalla Commissione, mozzarella sempre in mano.
// SOMIGLIANZA IPOTIZZATA: non ci sono foto. Dalla scheda: gemello di Matte, stessa faccia (driver-matte.js usa lo stesso viso()).
// Capelli castano chiaro in ordine, onda pettinata all'indietro, occhi sereni, barba di due giorni, sorriso di chi ha appena mangiato.
// Vestito: giacca blu da Bruxelles, camicia celeste, spilla d'oro, tovagliolo infilato nel colletto.
import {proFace,locksPart,locksGeo,lock,swoosh,shell,taper,cloud,hairTint,drawEye,proArm,torsoF,gloves,legs,shade,patch,sst,clamp} from './driver-pro.js'
import {rand} from './driver-base.js'
import {ellipsoid,rcyl,union,smooth,cut,inter,grow,ripple,rgb,lerp3} from './sculpt.js'
const {min,max,abs,sin,cos,PI,hypot,atan2,exp,acos}=Math
const EYE={x:.178,y:.018,z:.258,rx:.150,ry:.142,rz:.136,hw:.128,up:.068,low:.074,slant:-.004,skew:.08}
export const meta={iris:'#4f7f9c',pro:{eye:EYE,lid:'#efac84'},gaze:.5}
export const eyes=(a,w,h,side)=>drawEye(a,w,h,side,{iris:meta.iris,r:.262,x:-.02,y:0})
const SKIN='#ffc199'
// il viso e' in comune col gemello Matte (driver-matte.js)
export const viso=(piu={})=>proFace({skin:SKIN,blush:'#f0664e',wide:.915,eye:EYE,stubble:{color:'#96684a',k:.34},open:.13,
  nose:{y:-.146,z:.492,rx:.084,ry:.076,rz:.094,wing:.044,wy:-.160,bridge:.044,by:.078,bz:.402},
  jaw:{w:.338,y:-.262,h:.225,cw:.172,cy:-.432,cz:.222,ch:.094},cheek:{x:.232,y:-.140,z:.298,rx:.126,ry:.100,rz:.095},
  mouth:{y:-.324,w:.208,curve:.076,tilt:.014,lip:.70,crease:1},ear:{x:.462,y:-.075,s:1.0},ridge:{k:.75},
  brow:{pts:[[.060,.176,.026],[.122,.196,.037],[.210,.216,.038],[.292,.198,.028],[.354,.150,.005]],raise:.020,lift:.028,flat:.62},...piu})
export default function pietro(){
 const F=viso()
 const c=[0,.10,-.055],r=[.412,.478,.448],sh=shell(c,r),L=[],R=rand(23),rad=PI/180
 // onda: da una direzione all'altra passando sopra la testa, con altezza propria
 const dir=(a,e)=>[cos(e*rad)*sin(a*rad),sin(e*rad),cos(e*rad)*cos(a*rad)]
 const onda=(a0,e0,a1,e1,w,K,o={})=>{const A=dir(a0,e0),B=dir(a1,e1),W=acos(clamp(A[0]*B[0]+A[1]*B[1]+A[2]*B[2],-1,1)),p=[]
  for(let i=0;i<=6;i++){const t=i/6,s0=sin((1-t)*W)/sin(W),s1=sin(t*W)/sin(W),k=.90+(K-.90)*sin(PI*min(1,t*(o.pk??.95)+.08))**.75+(o.rise??.06)*t**3,b=(o.bend??.05)*sin(PI*t);p.push([0,1,2].map(q=>c[q]+(A[q]*s0+B[q]*s1+(q?0:b))*r[q]*k))}
  L.push(lock(p,w,{flat:.72,prof:taper(.30,1.7),out:c,sides:10,segs:14,...o.l}))}
 // ciuffo: nasce sull'attaccatura, si gonfia e gira verso la sua destra; ciocche lunghe di misura diversa, punte libere
 for(const [a,e,a1,e1,w,K,bd,ri] of [[50,37,58,84,.074,1.15,-.02,.05],[37,43,-20,84,.092,1.25,-.04,.07],[22,42,-72,66,.106,1.34,-.05,.10],[5,46,-88,52,.092,1.40,-.03,.13],[-9,41,-94,40,.108,1.37,.02,.12],[-26,43,-104,34,.088,1.33,.04,.14],[-40,37,-108,22,.090,1.24,.05,.10],[-54,32,-114,14,.070,1.16,.04,.08]])onda(a,e,a1,e1,w,K,{bend:bd,rise:ri,pk:.80,l:{prof:taper(.26,1.25),flat:.66}})
 // ciocche che scendono dalla riga (a sinistra) e coprono la tempia
 for(const [a,e,a1,e1,w,K] of [[52,50,82,20,.074,1.12],[58,60,102,22,.086,1.15],[48,72,122,26,.098,1.18]])onda(a,e,a1,e1,w,K,{bend:.02,rise:.05,l:{prof:taper(.28,1.3)}})
 // cima e corona: lunghe fino a meta' nuca, sfalsate cosi' non si vede il gradino
 for(const [a,e,a1,e1,w,K] of [[30,76,146,14,.102,1.19],[0,80,166,4,.108,1.22],[-40,78,188,10,.106,1.23],[-70,68,208,2,.106,1.21],[-84,56,228,12,.100,1.18],[-92,44,246,8,.088,1.14]])onda(a,e,a1,e1,w,K,{bend:.01,rise:.05,l:{prof:taper(.28,1.2)}})
 for(const [a,e,a1,e1,w] of [[128,52,140,-6,.080],[150,56,163,-15,.084],[172,50,184,-9,.078],[193,55,204,-17,.084],[213,50,222,-7,.080],[234,48,240,-4,.074],[112,46,122,0,.074]])onda(a,e,a1,e1,w,1.10,{bend:0,rise:.05,l:{prof:taper(.28,1.2),flat:.6}})
 // lati e nuca: corti, lisci e lunghi quanto basta per non sembrare squame
 const fila=(n,a0,el,w,l,un)=>{for(let i=0;i<n;i++){const a=a0+i*(360-2*a0)/(n-1),s=a<180?1:-1;L.push(swoosh(sh,a+(R()-.5)*5,el+(R()-.5)*9,-90+s*(a>125&&a<235?6:38)+(R()-.5)*22,l*(.85+.35*R()),w*(.85+.3*R()),(R()-.5)*30,{base:.95,puff:.052,rise:.012+.02*R(),flat:.46,sharp:1.0,root:.24,sides:7,segs:8}))}}
 fila(18,57,36,.062,.34);fila(15,64,20,.060,.33);fila(13,97,8,.056,.30);fila(13,108,-6,.052,.27);fila(14,118,-17,.050,.25)
 for(const s of [1,-1])for(const [a,e,l] of [[80,14,.24],[88,16,.27],[96,12,.29],[104,4,.28],[93,2,.22],[102,-6,.22],[110,-2,.27],[112,-13,.22],[121,-10,.25]])L.push(swoosh(sh,s>0?a:360-a,e,-90+s*14+(R()-.5)*16,l,.054,(R()-.5)*20,{base:.95,puff:.052,rise:.02,flat:.48,sides:7,segs:8,sharp:1.0,root:.24}))
 for(const s of [1,-1])for(const [a,e] of [[63,24],[68,12],[73,3]])L.push(swoosh(sh,s>0?a:360-a,e,s>0?-84:-96,.19,.040,0,{base:.96,puff:.05,rise:.01,flat:.5,sides:7,segs:7,sharp:1.0}))
 const hairF=cloud(L),scalp=ellipsoid(0,.10,-.055,.414,.484,.446)
 F.skin(hairF)
 const H=hairTint('#7d5230',{light:1.8,deep:.42}),B=hairTint('#5b3a20',{light:1.3,deep:.8})
 F.parts.push(locksPart('hair',L,H,(x,y,z)=>min(hairF(x,y,z),scalp(x,y,z)),{k:.95}),locksPart('peli',F.brows,B,null,{mat:'cloth',dark:F.dark,k:.6}))
 const sd=rgb('#5f3d20');F.parts.push({name:'scalp',mat:'cloth',eps:4,box:[-.52,-.50,-.58,.52,.66,.46],h:.032,f:inter(scalp,(x,y,z)=>max(.40-y-max(0,.20-z)*2.6,-.115-.07*max(0,-z)-y),.04),color:()=>sd})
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
