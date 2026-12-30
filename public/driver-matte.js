// MATTE, "The Enlightened" (scheda 6.8): il gemello partito. Laurea magistrale in fisica, un Paese diverso ogni volta.
// Viso di base di Pietro (viso() in driver-pietro.js), ma abbronzato e con un'altra vita: onde castane schiarite dal sole tirate
// all'indietro, lunghe sulla nuca, baffi, barba corta, sorriso a tutti denti, orecchini, collana di conchiglie bianche.
// Vestito: maglietta tinta a spirale, gilet di lino.
import {trucco,locksPart,lock,swoosh,shell,taper,cloud,hairTint,drawEye,proArm,torsoF,gloves,legs,shade,patch,sst,clamp} from './driver-pro.js'
import {viso,cerchietto,meta as gemello} from './driver-pietro.js'
import {rand} from './driver-base.js'
import {ellipsoid,smooth,cut,inter,grow,ripple,rgb,lerp3} from './sculpt.js'
const {min,max,abs,sin,cos,PI,hypot,atan2,exp,acos,floor}=Math
const PELLE='#f8b385',PANNA=rgb('#fff4dc')
export const meta={...gemello,pro:{...gemello.pro,lid:'#dd9468'}}
export const eyes=(a,w,h,side)=>drawEye(a,w,h,side,{iris:meta.iris,r:.250,x:-.02,y:0})
export default function matte(){
 const F=viso({skin:PELLE,blush:'#e0563e',cheek:{x:.228,y:-.138,z:.300,rx:.126,ry:.100,rz:.095},
  mouth:{y:-.318,w:.215,curve:.088,tilt:.016,lip:.6,crease:1},
  brow:{pts:[[.056,.184,.024],[.120,.204,.036],[.212,.220,.038],[.298,.198,.029],[.360,.146,.005]],raise:.014,lift:.028,flat:.62}})
 const c=[0,.10,-.055],r=[.412,.478,.448],sh=shell(c,r),L=[],R=rand(37),rad=PI/180
 const dir=(a,e)=>[cos(e*rad)*sin(a*rad),sin(e*rad),cos(e*rad)*cos(a*rad)]
 // onda: dalla fronte all'indietro, serpeggia di lato e si alza e si abbassa come i capelli mossi
 const onda=(a0,e0,a1,e1,w,K,o={})=>{const A=dir(a0,e0),B=dir(a1,e1),W=acos(clamp(A[0]*B[0]+A[1]*B[1]+A[2]*B[2],-1,1)),N=[A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]],l=hypot(...N),p=[],ph=o.ph??R()*6
  for(let i=0;i<=10;i++){const t=i/10,s0=sin((1-t)*W)/sin(W),s1=sin(t*W)/sin(W),q=sst(0,.25,t)*sin(ph+t*(o.giri??2.1)*2*PI),k=.90+(K-.90)*sin(PI*min(1,t*.80+.10))**.6+(o.rise??.05)*t**3+.030*q
   p.push([0,1,2].map(j=>c[j]+(A[j]*s0+B[j]*s1+N[j]/l*.062*q)*r[j]*k))}
  L.push(lock(p,w,{flat:.70,prof:taper(.24,1.7),out:c,sides:9,segs:18,tone:o.tone??(R()<.30?.45:0)}))}
 // davanti: attaccatura alta, volume pieno che va indietro e un po' ai lati
 for(let i=0;i<11;i++){const a=-52+i*10.4,s=abs(a)/54;onda(a,51-15*s*s+(R()-.5)*5,-118-R()*60-(a>20?-250:0),40-14*s+R()*10,(i%3===1?.060:.088)-.012*s,1.33-.10*s+(i%2)*.05+R()*.05,{ph:i*1.3,giri:1.7+R()*.7})}
 for(let i=0;i<8;i++){const a=-44+i*12.5;onda(a,54-abs(a)*.18,a<0?-140:150,30+R()*16,.056,1.33+R()*.05,{ph:i*2.4,giri:1.9,tone:.4})}
 for(let i=0;i<9;i++){const a=-60+i*15,s=abs(a)/60;onda(a,60-8*s,a<0?-165:165,20+R()*12,.082,1.24+R()*.05)}
 for(const s of [1,-1])for(const [a,e,a1,e1,K] of [[60,28,128,8,1.17],[64,20,136,-4,1.14],[70,34,140,14,1.20],[80,44,150,6,1.22],[95,30,156,-10,1.18]])onda(s*a,e,s*a1,e1,.070,K,{giri:1.5})
 for(let i=0;i<9;i++){const a=100+i*20;onda(a,40+R()*10,a+(R()-.5)*20,-14,.074,1.20,{giri:1.4})}
 // lunghi sulla nuca: punte che girano in fuori
 for(let i=0;i<15;i++){const a=104+i*10.9;L.push(swoosh(sh,a+(R()-.5)*7,20+(R()-.5)*14,-90+(R()-.5)*50,.36+R()*.12,.064,(R()<.5?1:-1)*(50+R()*40),{base:1.0,puff:.13,rise:.10,flat:.66,sides:8,segs:12,sharp:1.5}))}
 for(let i=0;i<14;i++){const a=110+i*10.8,s=a<180?1:-1;L.push(swoosh(sh,a+(R()-.5)*8,-6+(R()-.5)*16,-90+(R()-.5)*26,.34+R()*.20,.054+R()*.016,s*(R()<.5?70:-60),{base:.98,puff:.12,rise:.20,flat:.66,sides:8,segs:13,sharp:1.5}))}
 for(let i=0;i<11;i++)L.push(swoosh(sh,118+i*12.4,-20,-90+(R()-.5)*20,.27,.052,(R()-.5)*50,{base:.96,puff:.06,rise:.06,flat:.6,sides:7,segs:8}))
 // tempie sfumate: ciocchette rasate
 for(const s of [1,-1])for(const [a,e,l] of [[82,18,.24],[90,14,.26],[98,8,.27],[106,2,.27]])L.push(swoosh(sh,s>0?a:360-a,e,-90+s*18,l,.040,0,{base:.95,puff:.040,rise:.008,flat:.42,sides:7,segs:7,sharp:1.0,root:.24}))
 const hairF=cloud(L),scalp=smooth(.05,ellipsoid(0,.10,-.055,.414,.484,.446),ellipsoid(0,.17,-.11,.36,.485,.37))
 F.skin(hairF);trucco(F,{barba:'#2a211e',k:.78})
 const H=hairTint('#80552f',{light:2.0,deep:.40}),B=hairTint('#40291a',{light:1.4,deep:.8})
 // baffi: due ventagli di ciocchette dal centro verso gli angoli
 const M=[];for(const s of [1,-1])for(let i=0;i<8;i++){const x0=.006+i*.0165,p=[];for(let k=0;k<=3;k++){const t=k/3,x=s*(x0+t*(.022+.005*i)),y=-.236-.0006*i-t*(.044-.001*i);p.push([x,y,F.zAt(x,min(y,-.24))+.010])}M.push(lock(p,.0205,{flat:.62,prof:taper(.3,1.3),sides:6,segs:6,out:[0,-.3,0]}))}
 F.parts.push(locksPart('hair',L,H,(x,y,z)=>min(hairF(x,y,z),scalp(x,y,z)),{k:.95}),locksPart('peli',[...F.brows,...M],B,null,{mat:'cloth',dark:F.dark,k:.6}))
 const sd=rgb('#4a3020');F.parts.push({name:'scalp',mat:'cloth',eps:4,box:[-.52,-.50,-.58,.52,.72,.46],h:.032,f:inter(scalp,(x,y,z)=>max(.50-y-max(0,.17-z)*2.4,-.115-.07*max(0,-z)-y),.04),color:()=>sd})
 // sorriso con i denti: sta sotto alle bocche del turbo e della botta, che lo coprono
 F.parts.push({name:'denti',mat:'plastic',geo:lod=>{const A=lod?10:22,pos=[],nor=[],col=[],index=[],V=[[-.12,'#7d2f22'],[0,'#7d2f22'],[.001,'#fffaf0'],[.70,'#f6efe2'],[.701,'#5a1620'],[1,'#5a1620'],[1.001,'#c4604e'],[1.35,'#d87a62']]
  const g=F.m,z=(x,y)=>F.z1(x,y)+.003
  for(const [v,k] of V)for(let i=0;i<=A;i++){const t=(i/A*2-1)*.95,x=t*g.w,y=F.my(t)+.008-.066*(1-t*t)**.7*v;pos.push(x,y,z(x,y)+(v<0||v>1?.000:.004));const e=.02,d=(z(x+e,y)-z(x-e,y))/(2*e),q=hypot(d,1);nor.push(-d/q,0,1/q);col.push(...rgb(k==='#f6efe2'&&i%3===0?'#ddd3c4':k))}
  for(let j=0;j<V.length-1;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i,b=a+1,d=a+A+1,e=d+1;index.push(a,d,e,a,e,b)}
  return {position:new Float32Array(pos),normal:new Float32Array(nor),color:new Float32Array(col),index:new Uint32Array(index)}}})
 // orecchini: due cerchietti a sinistra, un punto a destra
 F.parts.push(cerchietto('cerchio1',.450,-.246,.012,.030,.0080),cerchietto('cerchio2',.468,-.232,-.030,.026,.0070),{name:'punto',mat:'gold',tint:'#e9edf2',box:[-.49,-.25,0,-.41,-.17,.08],h:.008,f:ellipsoid(-.446,-.208,.034,.014,.014,.012)})
 return F.parts
}
// ---------------------------------------------------------------- corpo
export function body(){
 const P=[],core=torsoF(.012),BX=[-.62,-.3,-.52,.62,.98,.62],add=(name,bone,f,box,h,tint,more={})=>P.push({name,bone,mat:'cloth',f,box,h,tint,...more}),zc=-.028
 const LINO='#ecdcb6',LINO2='#d9c08a'
 const folds=(x,y,z)=>.009*sin(13*y+2.6*sin(3.2*x+1)+(z>0?0:1.7))*exp(-(((y-.15)/.12)**2)),tee=ripple(grow(core,.006),folds)
 // tinta a spirale: braccia di colore che girano attorno al centro del petto
 const TIE=['#ff3f98','#ff8a2a','#ffe04a','#35d8a8','#3f8cf0','#8a48e0'].map(rgb)
 const giro=(u,v,k)=>{const d=hypot(u,v),a=atan2(v,u)/(2*PI)+d*1.55+k+.018*sin(d*70+u*31),q=((a*2%1)+1)%1*6,i=floor(q),f=sst(.55,1,q-i);return lerp3(lerp3(TIE[i%6],TIE[(i+1)%6],f),PANNA,.42*max(0,sin(d*46+a*9))**4)}
 add('tee','chest',inter(tee,(x,y,z)=>max(-.04-y,y-.655+.16*max(0,z)),.02),BX,.0145,'#fff',{eps:.5,color:(x,y,z)=>giro(x,y-.36,z<0?.3:0)})
 add('collo','chest',inter(grow(core,-.004),(x,y,z)=>y-.80,.02),[-.32,.50,-.34,.32,.86,.32],.016,PELLE,{mat:'skin'})
 add('collar','chest',(x,y,z)=>{const yy=y-.660+.16*max(0,z)+.02*z;return hypot(hypot(x,(z-zc)*1.02)-.238,yy*.8)-.022},[-.32,.52,-.34,.32,.76,.32],.0125,'#8a48e0')
 // gilet aperto con bordo cucito
 const V=(x,y,z)=>z<0?1:abs(x)-.150-.05*sst(.10,.60,y),gil=grow(core,.026)
 add('gilet','chest',cut(inter(ripple(gil,folds),(x,y,z)=>max(-.08-y,y-.625),.03),(x,y,z)=>max(V(x,y,z),-(core(x,y,z)+.06)),.014),BX,.018,LINO)
 add('bordo','chest',patch(grow(core,.034),(x,y,z)=>z<0?1:max(abs(V(x,y,z)-.024)-.019,-.08-y,y-.62),.013,.011),BX,.0125,LINO2)
 // collana di conchiglie: dischetti bianchi, uno scuro ogni tanto
 const arc=[];for(let i=-15;i<=15;i++){const t=i/15,x=.205*sin(t*1.45),y=.470+.195*abs(t)**2.1;let z=.6;for(let k=0;k<40;k++)z-=(core(x,y,z)-.012)*.8;arc.push([x,y,z+.014])}
 const AR=arc.map(p=>ellipsoid(...p,.0205,.0225,.0205)),bx=[-.26,.40,.02,.26,.74,.46]
 add('collana','chest',(x,y,z)=>{let d=9;for(const f of AR)d=min(d,f(x,y,z));return d},bx,.0090,'#fff',{mat:'plastic',eps:.8,color:(x,y,z)=>{let b=9,n=0;arc.forEach((p,i)=>{const d=hypot(x-p[0],y-p[1],z-p[2]);if(d<b){b=d;n=i}});return rgb(n%7===3?'#5a4030':n%2?'#fffaf0':'#e9dfcc')}})
 // braccia nude, manica corta, bracciali di corda
 const A=proArm(.122,.100,.086),M=proArm(.158,.150,.110)
 add('arm','arm',inter(A.f,(x,y,z)=>.10-A.along(x,y,z),.01),A.box,.0155,PELLE,{mat:'skin'})
 add('sleeve','arm',ripple(inter(M.f,(x,y,z)=>A.along(x,y,z)-A.l1*.74,.020),(x,y,z)=>.006*sin(A.along(x,y,z)*40+2*A.ang(x,y,z))),A.box,.0145,'#fff',{eps:.5,color:(x,y,z)=>TIE[floor(((A.along(x,y,z)*13+A.ang(x,y,z)*.5)%6+6)%6)]})
 for(const [k,t] of [[.60,'#2fe0c4'],[.69,'#ffd23f'],[.77,'#f0419c']])add('corda','arm',(x,y,z)=>hypot(A.f(x,y,z)-.003,A.along(x,y,z)-(A.l1+A.l2*k))-.0145-.003*sin(A.ang(x,y,z)*14),A.box,.0115,t,{lod:k===.69?undefined:0})
 P.push(...legs({pants:'#3f6fa8',upper:'#b9854e',sole:'#5a3a22',accent:'#2fe0c4',lace:'#fff4dc'}),...gloves('matte'))
 return shade(P)
}
