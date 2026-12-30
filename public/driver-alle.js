// ALLE, "The Sexuologist" (scheda 6.1). Dalle foto: viso tondo e chiaro, capelli castano scuro a frangia lunga sugli occhi e fino al collo,
// occhiali da sole neri tirati su in testa, baffetti sottili, cerchietti d'argento. Maglione grigio a coste con zip e la scritta azzurra ricamata,
// dolcevita nero col bordo rosso e bianco.
import {trucco,proFace,locksPart,locksGeo,lock,swoosh,hang,shell,taper,cloud,hairTint,drawEye,proArm,torsoF,gloves,legs,shade,patch,sst} from './driver-pro.js'
import {rand} from './driver-base.js'
import {ellipsoid,cone,smooth,cut,inter,grow,ripple,rgb} from './sculpt.js'
import {cerchietto} from './driver-pietro.js'
const {min,max,abs,sin,cos,PI,hypot,exp,atan2}=Math
const EYE={x:.178,y:.016,z:.268,rx:.142,ry:.132,rz:.130,hw:.122,up:.060,low:.064,slant:.006,skew:.10}
export const meta={iris:'#6b4a2c',pro:{eye:EYE,lid:'#f3ae92'},gaze:.5}
export const eyes=(a,w,h,side)=>drawEye(a,w,h,side,{iris:meta.iris,r:.262,x:-.02,y:0})
const SKIN='#ffc6a4'
export default function alle(){
 const F=proFace({skin:SKIN,blush:'#f06a58',wide:.975,eye:EYE,open:.110,
  nose:{y:-.146,z:.500,rx:.090,ry:.080,rz:.096,wing:.052,wy:-.162,bridge:.044,by:.08,bz:.400},
  jaw:{w:.348,y:-.262,h:.232,cw:.175,cy:-.432,cz:.216,ch:.096},cheek:{x:.230,y:-.165,z:.290,rx:.134,ry:.112,rz:.096},
  mouth:{y:-.326,w:.158,curve:.026,tilt:.006,lip:.92,crease:0},ear:{x:.474,y:-.082,s:1.02},ridge:{k:.75},
  brow:{pts:[[.066,.164,.020],[.126,.182,.030],[.212,.192,.031],[.296,.174,.022],[.356,.132,.004]],raise:.008,lift:.026,flat:.62}})
 const sh=shell([0,.105,-.055],[.438,.478,.458]),L=[],R=rand(80)
 const ciocca=(az,el,head,len,w,bend,o={})=>L.push(swoosh(sh,az,el,head,len,w,bend,{base:.97,puff:.085,rise:.05,flat:.55,sharp:1.25,sides:8,segs:10,...o}))
 // calotta: ciocche lisce dalla cima
 for(const [n,el,len] of [[9,76,.44],[14,60,.48],[18,44,.46]])for(let i=0;i<n;i++){const a=(i+.5)*360/n+(R()-.5)*10;if(el<70&&(a<48||a>312))continue;ciocca(a,el+(R()-.5)*7,(a<180?-1:1)*(90-abs(a-180)*.20)+(R()-.5)*18,len*(.85+.3*R()),.088,(R()-.5)*26,{puff:.055,rise:.02,flat:.42,segs:12})}
 // frangia: a punte fino alle sopracciglia, un filo piu' corta al centro
 for(const [a,e] of [[-48,8],[-36,15],[-24,17],[-12,21],[0,23],[12,20],[23,17],[35,14],[47,8]]){const q=(R()-.5)*8;L.push(hang(sh,[[a*.55,68,1.01],[a*.85,46,1.13],[a+q*.5,30,1.17],[a+q,e-7+(R()-.5)*4,1.15]],.072,{flat:.42,prof:taper(.22,1.5),sides:8,segs:12}))}
 // lati e nuca: lunghi fino al collo, le punte appena in fuori
 for(let i=0;i<19;i++){const a=66+i*(228/18),q=(R()-.5)*7;L.push(hang(sh,[[a,34,1.02],[a+q,6,1.10],[a+q,-18,1.08],[a+q*1.6,-38-6*R(),1.16]],.066+.012*R(),{flat:.55,prof:taper(.25,1.4),sides:8,segs:11}))}
 for(let i=0;i<14;i++){const a=108+i*(144/13);L.push(hang(sh,[[a+4,20,.99],[a+4,-4,1.05],[a+4,-32-5*R(),1.11]],.070,{flat:.5,prof:taper(.25,1.4),sides:7,segs:9}))}
 const hairF=cloud(L),scalp=ellipsoid(0,.105,-.055,.440,.484,.456)
 F.skin(hairF);trucco(F,{labbra:'#dc645c',lk:.7})
 const H=hairTint('#4a2f20',{light:1.9,deep:.42}),B=hairTint('#4a2c1c',{light:1.3,deep:.8})
 // baffetti: sottili, dal centro agli angoli
 const M=[];for(const s of [1,-1])for(let i=0;i<6;i++){const x0=.008+i*.019,p=[];for(let k=0;k<=3;k++){const t=k/3,x=s*(x0+t*(.026+.004*i)),y=-.262-.001*i-t*(.020+.002*i);p.push([x,y,F.zAt(x,min(y,-.262))+.006])}M.push(lock(p,.0125,{flat:.55,prof:taper(.3,1.3),sides:6,segs:6,out:[0,-.3,0]}))}
 F.parts.push(locksPart('hair',L,H,(x,y,z)=>min(hairF(x,y,z),scalp(x,y,z)),{k:.95}),locksPart('peli',[...F.brows,...M],B,null,{mat:'cloth',dark:F.dark,k:.6}))
 const sd=rgb('#26170f');F.parts.push({name:'scalp',mat:'cloth',eps:4,box:[-.54,-.50,-.60,.54,.66,.46],h:.032,f:inter(scalp,(x,y,z)=>max(.46-y-max(0,.20-z)*2.6,-.24-.07*max(0,-z)-y),.04),color:()=>sd})
 // occhiali da sole neri appoggiati sui capelli
 const nero=rgb('#14141c'),G=[],k=1.19
 for(const s of [1,-1]){const p=[];for(let i=0;i<=12;i++){const t=i/12*2*PI;p.push(sh.at(s*(21+15*cos(t)),59+8*sin(t),k))}G.push(lock(p,.017,{flat:1,prof:()=>1,sides:7,segs:24,out:sh.c}))
  G.push(lock([sh.at(s*36,59,k),sh.at(s*58,50,k),sh.at(s*78,36,1.16),sh.at(s*92,18,1.10)],.013,{flat:1,prof:()=>1,sides:6,segs:10,out:sh.c}))}
 G.push(lock([sh.at(-6,60,k),sh.at(0,62,k+.02),sh.at(6,60,k)],.013,{flat:1,prof:()=>1,sides:6,segs:6,out:sh.c}))
 F.parts.push({name:'occhialisu',mat:'plastic',geo:lod=>locksGeo(G,()=>nero,()=>1,lod)})
 for(const s of [1,-1]){const c=sh.at(s*21,59,k-.012);F.parts.push({name:'lente'+s,mat:'plastic',tint:'#2b3150',box:[c[0]-.13,c[1]-.11,c[2]-.11,c[0]+.13,c[1]+.11,c[2]+.11],h:.012,f:(x,y,z)=>{const qx=x-c[0],qy=y-c[1],qz=z-c[2],n=sh.n(s*21,59),d=qx*n[0]+qy*n[1]+qz*n[2];return max(abs(d)-.010,hypot(qx-d*n[0],qy-d*n[1],qz-d*n[2])-.092)}})}
 F.parts.push(cerchietto('cerchio1',.462,-.250,.012,.036,.0090),cerchietto('cerchio2',-.462,-.250,.012,.036,.0090))
 return F.parts
}
// ---------------------------------------------------------------- corpo
export function body(){
 const P=[],core=torsoF(.022),BX=[-.64,-.32,-.54,.64,.98,.64],add=(name,bone,f,box,h,tint,more={})=>P.push({name,bone,mat:'cloth',f,box,h,tint,...more}),zc=-.028
 const GRIGIO='#b9b6b0',GRIGIO2='#cfccc5',NERO='#1b1a20'
 const coste=(x,y,z)=>-.0045*abs(sin(atan2(x,z-zc)*.33*PI/.036))
 const folds=(x,y,z)=>.008*sin(13*y+2.4*sin(3*x+1)+(z>0?0:1.7))*exp(-(((y-.14)/.13)**2))
 const V=(x,y)=>abs(x)-max(0,(y-.36)*.50)                          // la zip aperta in alto
 add('dolcevita','chest',inter(grow(core,.006),(x,y,z)=>max(.25-y,-z),.02),BX,.018,NERO)
 add('maglione','chest',cut(inter(ripple(ripple(grow(core,.022),folds),coste),(x,y,z)=>max(-.08-y,y-.665),.03),(x,y,z)=>z<0?1:max(V(x,y),-(core(x,y,z)+.06)),.014),BX,.0125,GRIGIO)
 add('orlo','chest',patch(grow(core,.030),(x,y,z)=>z<0?1:abs(V(x,y)-.018)-.018+max(0,.36-y),.014,.010),BX,.011,GRIGIO2)
 add('zip','chest',patch(grow(core,.032),(x,y,z)=>z<0?1:max(abs(x)-.008,-.06-y,y-.37),.012,.006),BX,.0085,'#d8dde6',{mat:'metal',eps:.7})
 // collo alto del maglione, aperto, e dolcevita nero con le due righe
 const giro=(R0,y0,hh,t,sv)=>(x,y,z)=>{const yy=y+.10*(z-zc),d=abs(hypot(x,(z-zc)*1.04)-R0-sv*(y0-yy))-t,e=abs(yy-y0)-hh;return min(max(d,e),0)+hypot(max(d,0),max(e,0))-.010}
 add('bavero','chest',cut(giro(.285,.690,.072,.012,.35),(x,y,z)=>z<0?1:abs(x)-(.085+max(0,y-.60)*.5),.02),[-.44,.50,-.44,.44,.88,.40],.0110,GRIGIO2,{eps:.6})
 add('collo','chest',giro(.228,.735,.062,.014,.05),[-.34,.60,-.34,.34,.86,.32],.0110,NERO,{eps:.6})
 add('riga','chest',giro(.240,.712,.009,.006,.05),[-.34,.64,-.34,.34,.80,.32],.0085,'#d8423a',{eps:.6})
 add('riga2','chest',giro(.240,.734,.006,.006,.05),[-.34,.66,-.34,.34,.82,.32],.0085,'#f6efe2',{eps:.6})
 // la scritta ricamata: P L E di qua, A S E di la' dalla zip, a punti di lana
 const ap=(x,y)=>{let z=.6;for(let i=0;i<40;i++)z-=(core(x,y,z)-.033)*.8;return z}
 const LETTERE={P:[[0,0,0,1],[0,1,1,.9],[1,.9,1,.55],[1,.55,0,.5]],L:[[0,1,0,0],[0,0,1,0]],E:[[0,0,0,1],[0,1,1,1],[0,.5,.8,.5],[0,0,1,0]],A:[[0,0,.5,1],[.5,1,1,0],[.2,.38,.8,.38]],S:[[1,.9,.3,1],[.3,1,0,.75],[0,.75,1,.28],[1,.28,.7,0],[.7,0,0,.08]]}
 const scritta=(testo,x0,nome,tint)=>{const segni=[];[...testo].forEach((c,i)=>{for(const [a,b,d,e] of LETTERE[c]){const X=x0+i*.066,Y=.235+i*.004,A=[X+a*.044,Y+b*.085],B=[X+d*.044,Y+e*.085],m=[(A[0]+B[0])/2,(A[1]+B[1])/2]
   for(const [p,q] of [[A,m],[m,B]])segni.push(cone(p[0],p[1],ap(...p),.0095,q[0],q[1],ap(...q),.0095))}})
  add(nome,'chest',(x,y,z)=>{let d=1e9;for(const f of segni)d=min(d,f(x,y,z));return d},[x0-.03,.20,.10,x0+.22,.36,.52],.0075,tint,{eps:.5,lod:0})}
 scritta('PLE',-.215,'ple','#2b5fb8');scritta('ASE',.035,'ase','#2f9ab8')
 const A=proArm(.138,.118,.094)
 add('sleeve','arm',ripple(A.f,A.wr),A.box,.0165,GRIGIO)
 add('polsino','arm',inter(grow(A.f,.008),(x,y,z)=>abs(A.along(x,y,z)-(A.l1+A.l2*.80))-.040,.012),A.box,.0135,GRIGIO2)
 P.push(...legs({pants:'#2c2f3a',upper:'#2a2a32',sole:'#f1ede4',accent:'#2f9ab8',lace:'#f4ead6'}),...gloves('alle'))
 return shade(P)
}
