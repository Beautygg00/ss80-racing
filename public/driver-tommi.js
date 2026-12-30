// TOMMI, "The Collector" (scheda 6.10): colleziona cimeli, "e' solo un interesse".
// SOMIGLIANZA INVENTATA: non ci sono foto. Dalla scheda viene solo il cappotto grigio semplice, senza simboli.
// Viso tondo, ricci corti scuri, occhialini d'oro da antiquario, guance piene, mezzo sorriso.
// Vestito: cappotto di lana grigio con bottoni d'ottone, sciarpa bordeaux, lente appesa al collo.
import {rimGeo,proFace,locksPart,locksGeo,lock,comma,swoosh,shell,taper,cloud,hairTint,drawEye,proArm,torsoF,gloves,legs,shade,patch,sst,clamp} from './driver-pro.js'
import {rand} from './driver-base.js'
import {ellipsoid,cone,smooth,cut,inter,grow,ripple,mirror,rgb} from './sculpt.js'
const {min,max,abs,sin,cos,PI,hypot,exp,floor}=Math
const EYE={x:.180,y:.022,z:.266,rx:.148,ry:.140,rz:.134,hw:.126,up:.072,low:.076,slant:.012,skew:.12}
export const meta={iris:'#7a5a2a',pro:{eye:EYE,lid:'#e9a47c'},gaze:.5}
export const eyes=(a,w,h,side)=>drawEye(a,w,h,side,{iris:meta.iris,r:.258,x:-.02,y:0})
const SKIN='#ffbd92'
export default function tommi(){
 const F=proFace({skin:SKIN,blush:'#ee5f4c',wide:.985,eye:EYE,stubble:{color:'#6a4a3a',k:.16},open:.125,
  nose:{y:-.142,z:.500,rx:.098,ry:.086,rz:.100,wing:.050,wy:-.158,bridge:.038,by:.07,bz:.398},
  jaw:{w:.352,y:-.262,h:.222,cw:.168,cy:-.418,cz:.225,ch:.092},cheek:{x:.245,y:-.150,z:.298,rx:.136,ry:.108,rz:.100},
  mouth:{y:-.318,w:.200,curve:.070,tilt:.030,lip:.66,crease:1},ear:{x:.468,y:-.070,s:1.06},ridge:{k:.7},
  brow:{pts:[[.066,.182,.028],[.130,.216,.040],[.215,.238,.041],[.298,.214,.030],[.362,.160,.005]],raise:.034,lift:.026,flat:.62}})
 // ricci corti: piu' alti sopra, rasi ai lati
 const sh=shell([0,.11,-.055],[.436,.480,.456]),L=[],R=rand(58)
 const giro=(n,el,z,push,a0=0,da=360)=>{for(let i=0;i<n;i++)L.push(comma(sh,[a0+(i+.5*(el%2))*da/n+(R()-.5)*9,el+(R()-.5)*7,R()*360,z*(.9+.25*R()),R()<.5?1:-1,push+R()*.03],{R:.084,w:.056,turn:4.1,sides:8,segs:12}))}
 giro(3,84,1.15,.085);giro(9,68,1.15,.085);giro(14,52,1.12,.075);giro(18,37,1.02,.045,38,284)
 for(const [a,e,rot,z,d,q] of [[-50,33,200,1.0,1,.03],[-36,38,20,1.15,-1,.06],[-22,35,150,1.05,1,.06],[-9,40,250,1.2,-1,.08],[5,35,190,1.1,1,.07],[19,40,60,1.2,-1,.08],[33,35,230,1.05,1,.05],[47,33,160,1.0,-1,.03]])L.push(comma(sh,[a,e,rot,z,d,q],{R:.084,w:.056,turn:4.1}))
 // strato basso che riempie i buchi
 for(const [n,e] of [[8,74],[14,56],[18,38],[14,24]])for(let i=0;i<n;i++){const a=(i+.5)*360/n;if(e<30&&(a<50||a>310))continue;L.push(comma(sh,[a,e,R()*360,1.2,1,e<30?-.050:-.022],{w:.070,sides:6,segs:6}))}
 // sfumatura: ciocchette corte e lisce
 const fila=(n,a0,el,w,l)=>{for(let i=0;i<n;i++){const a=a0+i*(360-2*a0)/(n-1),s=a<180?1:-1;L.push(swoosh(sh,a+(R()-.5)*5,el+(R()-.5)*6,-90+s*(a>125&&a<235?6:30)+(R()-.5)*22,l*(.85+.35*R()),w*(.85+.3*R()),(R()-.5)*30,{base:.95,puff:.045,rise:.012,flat:.46,sharp:1.0,root:.24,sides:7,segs:7}))}}
 fila(20,62,22,.058,.27);fila(18,72,12,.056,.27);fila(17,96,1,.054,.27);fila(15,106,-11,.052,.25);fila(13,118,-21,.048,.21)
 for(const s of [1,-1])for(const [a,e] of [[66,22],[71,11],[75,1]])L.push(swoosh(sh,s>0?a:360-a,e,s>0?-84:-96,.18,.038,0,{base:.96,puff:.045,rise:.01,flat:.5,sides:7,segs:7,sharp:1.0}))
 const hairF=cloud(L),scalp=ellipsoid(0,.11,-.055,.438,.486,.454)
 F.skin(hairF)
 const H=hairTint('#5e3a22',{light:1.9,deep:.45}),B=hairTint('#38211a',{light:1.3,deep:.8})
 F.parts.push(locksPart('hair',L,H,(x,y,z)=>min(hairF(x,y,z),scalp(x,y,z)),{k:.95}),locksPart('peli',F.brows,B,null,{mat:'cloth',dark:F.dark,k:.6}))
 const sd=rgb('#2f1c12');F.parts.push({name:'scalp',mat:'cloth',eps:4,box:[-.54,-.50,-.60,.54,.66,.46],h:.032,f:inter(scalp,(x,y,z)=>max(.41-y-max(0,.20-z)*2.6,-.115-.07*max(0,-z)-y),.04),color:()=>sd})
 // occhialini tondi, d'oro, un filo piu' bassi degli occhi
 const Z=x=>.535-.62*x*x,to=(X,Y,q)=>[X,Y,Z(X)+q],oro=rgb('#e8b23a')
 const oval=(s,A,B2)=>t=>[s*.186+A*cos(t),.002+B2*sin(t),s*.186,.002]
 for(const s of [1,-1])F.parts.push({name:'rim'+s,mat:'gold',geo:rimGeo(oval(s,.146,.140),to,{w:.0115,d:.0125,n:36,m:8,col:oro})})
 const G=[lock([[-.046,.040,Z(.04)],[0,.062,Z(0)+.010],[.046,.040,Z(.04)]],.0115,{flat:1,prof:()=>1,sides:7,segs:6,out:[0,-.3,.4]})]
 for(const s of [1,-1])G.push(lock([[s*.330,.030,Z(.33)+.004],[s*.396,.036,.385],[s*.448,.036,.240],[s*.484,.030,.02],[s*.490,.010,-.08]],.0115,{flat:1,prof:()=>1,sides:7,segs:10,out:[0,.05,0]}))
 F.parts.push({name:'aste',mat:'gold',geo:lod=>locksGeo(G,()=>oro,()=>1,lod)})
 F.parts.push({name:'glass',mat:'glass',tint:'#fff3d0',opacity:.09,eps:2,box:[-.36,-.16,.36,.36,.16,.57],h:.018,f:mirror((x,y,z)=>max((hypot((x-.186)/.144,(y-.002)/.138)-1)*.13,abs(z-Z(x))-.010))})
 return F.parts
}
// ---------------------------------------------------------------- corpo
export function body(){
 const P=[],core=torsoF(.020),BX=[-.64,-.32,-.54,.64,.98,.64],add=(name,bone,f,box,h,tint,more={})=>P.push({name,bone,mat:'cloth',f,box,h,tint,...more}),zc=-.028
 const LANA='#8b9198',LANA2='#767c85',BORDO='#9c2036',BORDO2='#c8354a'
 const folds=(x,y,z)=>.010*sin(12*y+2.4*sin(3*x+1)+(z>0?0:1.7))*exp(-(((y-.14)/.13)**2)),cap=grow(core,.022)
 add('cappotto','chest',inter(ripple(cap,folds),(x,y,z)=>max(-.10-y,y-.66),.03),BX,.018,LANA)
 // falda sovrapposta: doppio petto, bordo morbido spostato verso la sua sinistra
 add('falda','chest',patch(grow(core,.036),(x,y,z)=>z<0?1:max(x-.150-.06*sst(.2,.6,y),-.23-x-.05*sst(.2,.6,y),-.08-y,y-.52),.016,.014),BX,.0135,LANA)
 // rever larghi e bavero alzato
 add('rever','chest',patch(grow(core,.050),(x,y,z)=>z<0?1:max(abs(abs(x)-.215+.10*sst(.62,.34,y))-.062*sst(.30,.44,y)-.012+.05*exp(-(((y-.535)/.016)**2)),.33-y,y-.65),.018,.014),BX,.0125,LANA2)
 add('bavero','chest',cut((x,y,z)=>{const yy=y+.10*(z-zc),d=abs(hypot(x,(z-zc)*1.04)-.318-.30*(yy-.70))-.016,e=abs(yy-.715)-.075;return (min(max(d,e),0)+hypot(max(d,0),max(e,0))-.012)*.9},(x,y,z)=>z-.12,.02),[-.46,.50,-.46,.46,.90,.32],.0120,LANA2,{eps:.6})
 const ap=(x,y,g)=>{let z=.6;for(let i=0;i<40;i++)z-=(core(x,y,z)-g)*.8;return z}
 for(const s of [1,-1])for(const y of [.05,.18,.31]){const x=-.035+s*.100;add('bottone','chest',ellipsoid(x,y,ap(x,y,.056),.029,.029,.016),[x-.05,y-.05,.15,x+.05,y+.05,.52],.0085,'#e8b23a',{mat:'gold',lod:s>0?undefined:0})}
 // sciarpa: due giri a costine e una coda sul petto
 const cost=(x,y,z)=>.007*sin(Math.atan2(x,z-zc)*34+y*30),giroS=(R0,y0,q,inc)=>(x,y,z)=>hypot(hypot(x,(z-zc)*1.05)-R0,(y-y0+.14*(z-zc)+inc*x)*.86)-q
 const sci=ripple(smooth(.018,giroS(.225,.715,.062,.08),giroS(.242,.655,.066,-.10)),cost)
 add('sciarpa','chest',sci,[-.42,.46,-.42,.42,.90,.42],.0125,BORDO,{eps:.8})
 const telo=(x,y,z)=>{if(z<0)return max(.02,-z);const X=x-.055-.10*(.62-y),d=abs(core(x,y,z)-.072)-.018,e=max(abs(X)-.066,.255-y,y-.66);return (min(max(d,e),0)+hypot(max(d,0),max(e,0))-.012)*.85}
 add('coda','chest',ripple(telo,(x,y,z)=>.005*sin(x*150)),[-.12,.20,.05,.34,.70,.54],.0115,BORDO,{eps:.8,color:(x,y,z)=>rgb(y<.34&&floor(y*28)%2===0?BORDO2:BORDO)})
 // lente da antiquario, appesa a un cordino
 {const x=-.150,y=.420,z=ap(x,y,.085);add('lente','chest',(a,b,q)=>hypot(hypot(a-x,b-y)-.062,q-z)-.013,[x-.10,y-.10,z-.05,x+.10,y+.10,z+.05],.0085,'#e8b23a',{mat:'gold',eps:.6});add('vetro','chest',ellipsoid(x,y,z-.004,.058,.058,.014),[x-.08,y-.08,z-.04,x+.08,y+.08,z+.04],.010,'#bfe4ee',{mat:'plastic'})
  add('manico','chest',cone(x-.030,y-.066,z,.014,x-.070,y-.150,z-.004,.019),[x-.13,y-.20,z-.05,x+.02,y-.03,z+.05],.0095,'#6b3f22',{mat:'plastic'})}
 // maniche con paramano e un bottone
 const A=proArm(.140,.124,.092)
 add('sleeve','arm',ripple(A.f,A.wr),A.box,.0165,LANA)
 add('paramano','arm',inter(grow(A.f,.013),(x,y,z)=>abs(A.along(x,y,z)-(A.l1+A.l2*.62))-.060,.014),A.box,.0140,LANA2)
 P.push(...legs({pants:'#4b3a30',upper:'#6b3a20',sole:'#241c1a',accent:'#e0b04a',lace:'#d9c08a'}),...gloves('tommi'))
 return shade(P)
}
