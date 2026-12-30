// GABRI: capelli scuri a spazzola con la frangetta corta, occhiali avvolgenti anni 2000 (col prezzo ancora attaccato), barba corta, mezzo ghigno teso.
// Vestito: gilet di lana verde a trecce su lupetto panna, jeans scuri. Nelle lenti si riflette il grafico che finalmente sale.
import {rimGeo,domeGeo,proFace,locksPart,locksGeo,lock,swoosh,shell,taper,cloud,hairTint,drawEye,proArm,torsoF,gloves,legs,shade,patch,clamp,sst} from './driver-pro.js'
import {rand} from './driver-base.js'
import {ellipsoid,union,smooth,cut,inter,grow,mirror,ripple,rgb,lerp3} from './sculpt.js'
const {min,max,abs,sin,cos,PI,hypot,atan2,exp,sign,sqrt}=Math
const EYE={x:.176,y:.020,z:.250,rx:.146,ry:.136,rz:.132,hw:.122,up:.066,low:.066,slant:.014,skew:.14}
export const meta={iris:'#4a3020',pro:{eye:EYE,lid:'#eca67c'},gaze:0}
export const eyes=(a,w,h,side)=>drawEye(a,w,h,side,{iris:meta.iris,r:.26})
// lenti: un disegno solo per tutte e due. Sfumatura bruno-viola, lama di luce, candele verdi riflesse, cartellino del prezzo
export function lens(a,w,h){const g=a.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0d0a14');g.addColorStop(.5,'#33203c');g.addColorStop(1,'#7a4a52');a.fillStyle=g;a.fillRect(0,0,w,h)
 a.lineWidth=6;const v=[[.60,.70,.58],[.645,.62,.66],[.69,.64,.50],[.735,.52,.42],[.78,.46,.52],[.825,.50,.34],[.87,.36,.24]]
 for(const [x,o,c] of v){const up=c<o;a.fillStyle=a.strokeStyle=up?'#3dffa0':'#ff4d5e';a.globalAlpha=.85;a.beginPath();a.moveTo(x*w,(min(o,c)-.07)*h);a.lineTo(x*w,(max(o,c)+.06)*h);a.stroke();a.fillRect(x*w-13,min(o,c)*h,26,max(12,abs(o-c)*h))}
 a.globalAlpha=1
 for(const x of [.08,.56]){const s=a.createLinearGradient(x*w,0,(x+.2)*w,h*.5);s.addColorStop(0,'rgba(255,255,255,.75)');s.addColorStop(1,'rgba(255,255,255,0)');a.fillStyle=s;a.beginPath();a.moveTo(x*w,.20*h);a.lineTo((x+.20)*w,.17*h);a.lineTo((x+.13)*w,.42*h);a.lineTo((x+.01)*w,.46*h);a.fill()}
 a.save();a.translate(.175*w,.66*h);a.rotate(-.06);a.fillStyle='#e9f3ee';a.beginPath();a.roundRect(-62,-44,124,88,10);a.fill();a.fillStyle='#1c7a6a';a.fillRect(-62,-44,124,24);a.fillStyle='#1a1a22';a.font='900 46px Arial';a.textAlign='center';a.textBaseline='middle';a.fillText('5€',0,14);a.restore()}
const SKIN='#ffc39a'
export default function gabri(){
 const F=proFace({skin:SKIN,blush:'#ec6a50',wide:.89,eye:EYE,stubble:{color:'#4b3024',k:.22},open:.110,
  nose:{y:-.150,z:.482,rx:.082,ry:.076,rz:.090,wing:.045,wy:-.162,bridge:.046,by:.075,bz:.402},
  jaw:{w:.322,y:-.270,h:.235,cw:.190,cy:-.445,cz:.210,ch:.098},cheek:{x:.222,y:-.150,z:.285,rx:.110,ry:.085,rz:.080},
  mouth:{y:-.318,w:.165,curve:.022,tilt:.034,lip:.85,crease:1},ear:{x:.462,y:-.075,s:1.0},ridge:{k:.65},
  brow:{pts:[[.046,.138,.034],[.110,.156,.044],[.205,.206,.044],[.295,.224,.033],[.362,.180,.005]],raise:.012,lift:.034,flat:.70}})
 // --- capelli a spazzola: ciuffi corti e fitti che si aprono dalla rosa sul retro ---
 const sh=shell([0,.10,-.055],[.405,.480,.445]),L=[],R=rand(12),rad=PI/180,W=sh.at(200,66)
 const ciuffo=(az,el,len,w,o={})=>{const p=sh.at(az,el),a=az*rad,n=sh.n(az,el),E=[cos(a),0,-sin(a)],V=[n[1]*E[2]-n[2]*E[1],n[2]*E[0]-n[0]*E[2],n[0]*E[1]-n[1]*E[0]],q=p.map((v,i)=>v-W[i]),dt=u=>u[0]*q[0]+u[1]*q[1]+u[2]*q[2]
  L.push(swoosh(sh,az,el,atan2(dt(V),dt(E))/rad+(R()-.5)*44+(o.h||0),len*(.9+.25*R()),w,(R()-.5)*60+(o.b||0),{base:.95,puff:.10,rise:.10,flat:.80,sharp:1.05,root:.26,sides:8,segs:8,...o}))}
 // sopra: lunghi e ritti, punte in aria
 for(const [el,n,da] of [[86,4,0],[71,9,10],[57,13,0]])for(let i=0;i<n;i++)ciuffo(da+i*360/n,el,.29,.076,{puff:.10,rise:.24+.12*R(),base:.93})
 for(let i=0;i<14;i++)ciuffo(62+i*18.2,42+(i%2)*4,.28,.074,{rise:.15+.05*R(),puff:.09,base:.93})
 // lati e nuca: corti e aderenti, strati fitti che si coprono
 const fila=(n,a0,el,w)=>{for(let i=0;i<n;i++)ciuffo(a0+i*(360-2*a0)/(n-1),el+(i%2)*4,.25,w,{rise:.045+.03*R(),puff:.055,base:.95,flat:.55,sides:7})}
 fila(17,64,30,.062);fila(18,68,17,.060);fila(15,98,4,.058);fila(14,104,-8,.056);fila(12,114,-19,.054);fila(10,128,-29,.048)
 // frangetta: corta, irregolare, spinta un po' di lato
 for(const [a,e,l,w,b] of [[-58,49,.24,.064,30],[-43,54,.27,.070,18],[-28,54,.25,.072,-24],[-13,56,.29,.074,26],[2,55,.25,.070,-18],[16,56,.30,.074,30],[31,55,.25,.072,-20],[45,53,.27,.070,16],[59,46,.23,.062,-26]])ciuffo(a,e,l,w,{b,rise:.10,puff:.13,base:.93,sides:9,segs:10})
 for(const [a,e,l] of [[-34,63,.30],[-14,67,.32],[8,65,.30],[30,63,.31],[50,60,.28]])ciuffo(a,e,l,.076,{rise:.26,puff:.11,base:.93})
 // basette
 for(const s of [1,-1])for(const [a,e] of [[66,24],[72,10]]){const A=s>0?a:360-a;L.push(swoosh(sh,A,e,s>0?-80:-100,.17,.044,0,{base:.96,puff:.055,rise:.03,flat:.6,sides:7,segs:7}))}
 const hairF=cloud(L),scalp=ellipsoid(0,.10,-.055,.418,.490,.452)
 // --- barba corta: velo sottile sulla mascella con bordo netto, baffi radi, ciuffetti fitti in rilievo ---
 const R2=rand(5),lineTop=x=>-.285+3.7*max(0,abs(x)-.185)**1.5+.007*sin(x*60+.4),M={y:-.318,w:.165}
 const area=(x,y,z)=>max(.140-hypot(abs(x)-.445,(y+.075)*.85,z+.03),min(y-lineTop(x),max(abs(y+.262+.35*x*x)-.026,abs(x)-.185)),.02-z-.35*max(0,y+.24),-.44-.30*z-y)
 const lab=(x,y)=>hypot(x/.178,(y+.332-.12*x)/.052)-1 // le labbra restano libere
 const mass=cut(inter(grow(F.f,.010),area,.012),(x,y,z)=>max(lab(x,y)*.05,.25-z),.010),T=[]
 const rag=(q,y)=>{let r=.62;for(let i=0;i<34;i++){const d=F.f(sin(q)*r,y,cos(q)*r);if(d<.001)break;r-=d*.85}return r}
 const tuft=(a,y,l,w,g,o=.013)=>{const p=[];for(let i=0;i<=3;i++){const t=i/3,q=(a+g*t*t)*PI/180,Y=y-l*t,k=rag(q,max(-.50,Y))+o*sin(PI*min(1,.2+t*.8))-.6*max(0,-.50-Y);p.push([sin(q)*k,Y,cos(q)*k])}T.push(lock(p,w,{flat:.5,prof:taper(.32,1.3),sides:5,segs:5,out:[0,-.2,0],tip:.6}))}
 for(const s of [1,-1]){for(const [a,y] of [[7,-.420],[19,-.412],[31,-.395],[43,-.365],[55,-.320],[66,-.262],[13,-.462],[25,-.452],[37,-.430],[49,-.392],[61,-.338],[30,-.345],[41,-.310],[52,-.262],[62,-.205],[71,-.175]])tuft(s*a+R2()*3,y+R2()*.012,.072,.021,-s*(3+R2()*6))
  for(const [x,y] of [[.030,-.246],[.072,-.250],[.112,-.258],[.150,-.270]])T.push(lock([[s*x,y,F.zAt(x,y)+.006],[s*(x+.022),y-.012,F.zAt(x+.022,y-.012)+.013],[s*(x+.050),y-.028,F.zAt(x+.05,y-.028)+.008]],.015,{flat:.6,prof:taper(.3,1.3),sides:5,segs:5,out:[0,-.24,0],tip:.6}))}
 for(const p of F.parts)if(p.name.startsWith('mouth')){const g=p.geo;p.geo=l=>{const d=g(l);for(let i=2;i<d.position.length;i+=3)d.position[i]+=.018;return d}}
 // --- occhiali avvolgenti: due rettangoli stondati piegati attorno al viso, l'angolo di fuori piu' alto ---
 const Z=x=>.512-.66*x*x-.9*x**4,to=(X,Y,q)=>{const n=1.32*X+3.6*X**3,l=hypot(n,1);return [X+q*n/l,Y,Z(X)+q/l]},black=rgb('#131218')
 const oval=(s,A,B)=>t=>{const c=cos(t),q=sin(t),p=2/3.3,u=A*sign(c)*abs(c)**p,v=B*sign(q)*abs(q)**p*(1+.10*s*u/A),r=.10*s;return [s*.208+u*cos(r)-v*sin(r),.022+u*sin(r)+v*cos(r),s*.208,.022]}
 for(const s of [1,-1]){F.parts.push({name:'rim'+s,mat:'plastic',geo:rimGeo(oval(s,.186,.098),to,{w:.0235,d:.034,n:40,m:10,col:black})})
  F.parts.push({name:'lens',mat:'eye',geo:domeGeo(oval(s,.176,.088),to,{h:.022,z:.008,uv:(X,Y)=>[.5+X/.86,.5+(Y-.022)/.25]})})}
 const G=[lock([[-.050,.046,Z(.05)+.010,.030],[0,.054,Z(0)+.014,.026],[.050,.046,Z(.05)+.010,.030]],0,{flat:.8,sides:8,segs:8,out:[0,.05,0]})]
 // stanghette larghe, piatte contro la tempia
 for(const s of [1,-1])G.push(lock([[s*.372,.050,.420,.050],[s*.408,.052,.330,.052],[s*.434,.046,.190,.044],[s*.440,.038,.08,.034],[s*.425,.024,.01,.024]],0,{flat:.42,sides:10,segs:12,out:[0,.04,.05]}))
 F.parts.push({name:'aste',mat:'plastic',geo:lod=>locksGeo(G,()=>black,()=>1,lod)})
 const shades=(x,y,z)=>max(abs(y-.022)-.10,abs(z-Z(x))-.04,abs(x)-.42)
 F.skin((x,y,z)=>min(hairF(x,y,z),shades(x,y,z)))
 const H=hairTint('#4a2c1c',{light:1.9,deep:.42}),B=hairTint('#33190e',{light:1.3,deep:.8}),RB=hairTint('#5a3828',{light:1.3,deep:.8}),rb=rgb('#553526'),vb=rgb('#b9805f')
 F.parts.push(locksPart('hair',L,H,(x,y,z)=>min(hairF(x,y,z),scalp(x,y,z)),{k:.9}),locksPart('peli',F.brows,B,null,{mat:'cloth',dark:{...F.dark,locks:F.dark.locks.slice(-1)},k:.6,more:[[T,RB]]}))
 F.parts.push({name:'beard',mat:'cloth',eps:1.6,box:[-.52,-.66,-.06,.52,.06,.62],h:.0130,f:mass,color:(x,y,z)=>{const m=sst(.030,.0,max(abs(y+.262+.35*x*x)-.026,abs(x)-.185)),k=max(sst(-.005,.085,lineTop(x)-y),.75*m);return lerp3(vb,rb,k)}})
 const sd=rgb('#3a2114');F.parts.push({name:'scalp',mat:'cloth',eps:4,box:[-.50,-.45,-.56,.50,.62,.45],h:.030,f:inter(scalp,(x,y,z)=>max(.40-y-max(0,.20-z)*1.9,-.26-y),.03),color:()=>sd})
 return F.parts.filter(p=>!/^(eye[LR]|lidrim)$/.test(p.name)) // dietro le lenti nere non si vedono
}
// ---------------------------------------------------------------- corpo
export function body(){
 const P=[],core=torsoF(.004),BX=[-.62,-.3,-.5,.62,.98,.62],add=(name,bone,f,box,h,tint,more={})=>P.push({name,bone,mat:'cloth',f,box,h,tint,...more}),zc=-.028
 const G0=rgb('#1f8f58'),GD=rgb('#0f5534'),TRIM='#156b41',CREAM='#f1e9da'
 // maglia: trecce verticali in rilievo, coste sottili in mezzo
 const knit=(x,y,z)=>{const u=atan2(x,z>0?z+.10:z-.10)*.36,p=.150,d=((u/p+.5)%1+1)%1*p-p/2,e=sst(.050,.040,abs(d));return e*(.30+.70*abs(sin(y*21+d*34*(d<0?1:-1)))**.8)+(1-e)*.22*(.5+.5*cos(u*2*PI/.025))}
 const vee=(x,y,z)=>z<0?1:abs(x)-max(0,(y-.235)*.62)
 const hole=(x,y,z)=>{const s=[.265,.575,-.02],d=[.69,-.48,.54],p=[abs(x)-s[0],y-s[1],z-s[2]],t=p[0]*d[0]+p[1]*d[1]+p[2]*d[2];return max(hypot(p[0]-d[0]*t,p[1]-d[1]*t,p[2]-d[2]*t)-.152,.028-t)}
 const base=grow(core,.012);let vest=ripple(base,(x,y,z)=>-.022*knit(x,y,z))
 vest=cut(cut(inter(vest,(x,y,z)=>max(-.045-y,y-.675),.02),vee,.010),hole,.015)
 add('vest','chest',vest,BX,.0135,'#1f8f58',{eps:.85,color:(x,y,z)=>lerp3(GD,G0,.25+.85*knit(x,y,z))})
 add('hem','chest',ripple(patch(grow(core,.012),(x,y,z)=>abs(y+.005)-.046,.022,.016),(x,y,z)=>-.006*abs(sin(atan2(x,z)*30))),BX,.0145,TRIM)
 add('vtrim','chest',patch(base,(x,y,z)=>z<0?1:max(abs(vee(x,y,z)-.010)-.020,.20-y,y-.66),.018,.014),[-.40,.10,0,.40,.76,.5],.0125,TRIM)
 add('armtrim','chest',mirror((x,y,z)=>{const s=[.265,.575,-.02],d=[.69,-.48,.54],p=[x-s[0],y-s[1],z-s[2]],t=p[0]*d[0]+p[1]*d[1]+p[2]*d[2];return hypot(hypot(p[0]-d[0]*t,p[1]-d[1]*t,p[2]-d[2]*t)-.140,t-.030)-.023}),[-.62,.25,-.35,.62,.85,.35],.0135,TRIM)
 add('shirt','chest',inter(core,(x,y,z)=>max(abs(x)-.32,.0-z,.16-y),.02),[-.34,.14,-.02,.34,.80,.44],.016,CREAM)
 // lupetto: collo alto ripiegato, a coste
 const tube=(y0,y1,r0,r1,t)=>(x,y,z)=>{const yy=y+.10*(z-zc),k=clamp((yy-y0)/(y1-y0),-.2,1.2),r=r0+(r1-r0)*k,d=abs(hypot(x,(z-zc)*1.04)-r)-t*.5,e=abs(yy-(y0+y1)/2)-(y1-y0)/2;return min(max(d,e),0)+hypot(max(d,0),max(e,0))-t*.5}
 add('lupetto','chest',ripple(smooth(.012,tube(.62,.80,.232,.226,.034),tube(.70,.80,.252,.246,.030)),(x,y,z)=>-.005*abs(sin(atan2(x,z-zc)*24))),[-.36,.50,-.36,.36,.92,.36],.0125,CREAM)
 const A=proArm(.132,.115,.098)
 add('sleeve','arm',ripple(A.f,A.wr),A.box,.0155,CREAM)
 add('cufflet','arm',ripple(inter(grow(A.f,.012),(x,y,z)=>abs(A.along(x,y,z)-(A.l1+A.l2*.74))-.040,.014),(x,y,z)=>-.006*abs(sin(A.ang(x,y,z)*10))),A.box,.0135,'#d9cfbd')
 P.push(...legs({pants:'#27325a',upper:'#f3f2f6',sole:'#ffffff',accent:'#6a35d9',lace:'#6a35d9'}),...gloves('gabri'))
 return shade(P)
}
