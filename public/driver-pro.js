// PRO: attrezzi per i piloti di seconda generazione (Gere, Nick). Codice puro, niente three: gira anche in Node.
// Due tecniche: la PELLE e i vestiti sono sculture SDF (sculpt.js); ciocche, ciglia, sopracciglia, bulbi e bocca sono superfici
// parametriche `geo(lod)`: si compenetrano e danno creste nette e riflessi puliti con pochi triangoli.
import * as S from './sculpt.js'
const {sphere,ellipsoid,cone,rbox,tube,union,smooth,cut,inter,grow,mirror,move,rotX,rotY,rotZ,rgb,lerp3,blob,bound}=S
const {min,max,abs,sin,cos,PI,hypot,sqrt,atan2,floor,exp,ceil,sign}=Math
export const clamp=(x,a=0,b=1)=>min(b,max(a,x)),sst=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export const unit=a=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]},mix3=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k]

// ---- spline e ciocche -----------------------------------------------------------------
const spline=(p,t)=>{const m=p.length-1;t=clamp(t,0,1)*m;const j=min(m-1,floor(t)),f=t-j,g=q=>p[clamp(q,0,m)],[a,b,c,d]=[g(j-1),g(j),g(j+1),g(j+2)]
 return b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f))}
// profilo di larghezza: radice tonda (fino ad a), pancia piena, punta affilata. sharp alto = pancia lunga e punta improvvisa
export const taper=(a=.22,sharp=1.7)=>t=>(t<a?sqrt(max(0,1-(1-t/a)**2)):1-((t-a)/(1-a))**sharp)
// ciocca: pts=[[x,y,z],...], w mezza larghezza, flat spessore/larghezza, prof profilo, out centro da cui guarda in fuori
export function lock(pts,w,{flat=.8,prof=taper(),out=[0,.1,-.04],sides=11,segs=13,tone=0,tip=1,under}={}){
 const own=pts[0].length>3,cap=t=>sqrt(max(0,1-(1-clamp(t/.09))**2))*sqrt(max(0,1-(1-clamp((1-t)/.05))**2)) // teste tonde: mai tubi aperti
 const wide=own?t=>max(0,spline(pts,t)[3])*cap(t):t=>max(0,w*prof(t))
 const at=t=>spline(pts,t),frame=t=>{const e=.004,p=at(t),T=unit(sub(at(t+e),at(t-e))),q=sub(p,out),k=dot(q,T),N=unit([q[0]-T[0]*k,q[1]-T[1]*k,q[2]-T[2]*k]);return {p,T,N,B:cross(T,N)}}
 const surf=(t,f)=>{const {p,N,B}=frame(t),r=wide(t),c=cos(f)*r,s=sin(f)*r*flat;return [p[0]+B[0]*c+N[0]*s,p[1]+B[1]*c+N[1]*s,p[2]+B[2]*c+N[2]*s]}
 const caps=[];for(let i=0;i<=9;i++){const t=.04+.94*i/9,p=at(t);caps.push([p[0],p[1],p[2],wide(t)*(.35+.65*flat)])}
 const c=caps[4],R=max(...caps.map(q=>hypot(q[0]-c[0],q[1]-c[1],q[2]-c[2])+q[3]))
 return {surf,frame,wide,caps,c,R,sides,segs,tone,tip,own,out,under}
}
// distanza approssimata da un mucchio di ciocche: serve solo all'occlusione
export const cloud=L=>(x,y,z)=>{let d=1e9;for(const l of L){const b=hypot(x-l.c[0],y-l.c[1],z-l.c[2])-l.R;if(b>=d)continue;for(const q of l.caps){const e=hypot(x-q[0],y-q[1],z-q[2])-q[3];if(e<d)d=e}}return d}
// occlusione d'ambiente cotta: quanto spazio libero c'e' lungo la normale (1 aperto, 0 chiuso)
export const occl=(field,k=1,steps=[.03,.075,.15])=>(x,y,z,a,b,c)=>{let o=0,w=.5;for(const s of steps){o+=w*max(0,s-field(x+a*s,y+b*s,z+c*s))/s;w*=.72}return clamp(1-o*k)}
// griglia -> triangoli. rows righe x cols colonne; close = la colonna si richiude
const weave=(ix,o,rows,cols,close)=>{for(let j=0;j<rows-1;j++)for(let i=0;i<(close?cols:cols-1);i++){const a=o+j*cols+i,b=o+j*cols+(i+1)%cols,c=a+cols,d=b+cols;ix.push(a,b,d,a,d,c)}}
// tante ciocche -> una mesh. tint(t,ao,lock,p)->[r,g,b] lineare
export function locksGeo(L,tint,field,lod=0,k=1){
 const pos=[],nor=[],col=[],ix=[],ao=occl(field||cloud(L),k)
 for(const l of L){if(lod&&l.under)continue
  const near=cloud(L.filter(o=>o!==l&&hypot(o.c[0]-l.c[0],o.c[1]-l.c[1],o.c[2]-l.c[2])<o.R+l.R)),deep=[],n=lod?max(4,Math.round(l.sides*.42)):l.sides,m=lod?max(4,Math.round(l.segs*.34)):l.segs,o=pos.length/3
  for(let j=0;j<=m;j++){const u=j/m,t=clamp(l.own?.35*u+.65*(.5-.5*cos(PI*u)):u<.3?u*u/.3*.6+u*.4:u,.0005,.9995) // piu' fitta alla radice tonda
   for(let i=0;i<n;i++){const f=i/n*2*PI,p=l.surf(t,f),e=.012,a=sub(l.surf(min(.9999,t+e),f),l.surf(max(.0001,t-e),f)),b=sub(l.surf(t,f+.05),l.surf(t,f-.05));let q=cross(b,a)
    const {T,N,B}=l.frame(t);if(hypot(...q)<1e-9)q=T.map(v=>v*(t<.5?-1:1));q=unit(q);if(dot(q,mix3(B.map(v=>v*cos(f)),N,sin(f)))<0&&t>.03&&t<.97)q=q.map(v=>-v)
    {const k0=clamp(1-t/.05),k1=clamp(1-(1-t)/.03),k=k0+k1;if(k>0){if(dot(q,mix3(B.map(v=>v*cos(f)),N,sin(f)))<0)q=q.map(v=>-v);q=unit([0,1,2].map(j=>q[j]*(1-k)+T[j]*(k1-k0)))}}
    pos.push(...p);nor.push(...q);col.push(...tint(t,ao(...p,...q),l,p,q));deep.push(near(...p)<-.016)}}
  // verso deciso a maggioranza per tutta la ciocca: niente buchi in testa e in punta
  const own=[];weave(own,o,m+1,n,true);let vote=0;const g=k=>[pos[k*3],pos[k*3+1],pos[k*3+2]],h=k=>[nor[k*3],nor[k*3+1],nor[k*3+2]],keep=[]
  for(let i=0;i<own.length;i+=3){const [a,b,c]=[own[i],own[i+1],own[i+2]],q=cross(sub(g(b),g(a)),sub(g(c),g(a)));if(hypot(...q)<1e-10||deep[a-o]&&deep[b-o]&&deep[c-o])continue;vote+=sign(dot(q,h(a)));keep.push(a,b,c)}
  for(let i=0;i<keep.length;i+=3)vote<0?ix.push(keep[i],keep[i+2],keep[i+1]):ix.push(keep[i],keep[i+1],keep[i+2])}
 return {position:new Float32Array(pos),normal:new Float32Array(nor),color:new Float32Array(col),index:new Uint32Array(ix)}}
// orienta i triangoli come le normali e butta quelli degeneri
export function fix(d){const P=d.position,N=d.normal,ix=[];for(let i=0;i<d.index.length;i+=3){const [a,b,c]=[d.index[i],d.index[i+1],d.index[i+2]],g=k=>[P[k*3],P[k*3+1],P[k*3+2]],n=cross(sub(g(b),g(a)),sub(g(c),g(a)));if(hypot(...n)<1e-10)continue
  dot(n,[N[a*3]+N[b*3]+N[c*3],N[a*3+1]+N[b*3+1]+N[c*3+1],N[a*3+2]+N[b*3+2]+N[c*3+2]])<0?ix.push(a,c,b):ix.push(a,b,c)}d.index=new Uint32Array(ix);return d}
// colore dei capelli: radice scura, corpo pieno, punta chiara, solchi bui e caldi
export const hairTint=(hex,{deep=.38,light=1.7,warm=[1.12,1,.86]}={})=>{const c=rgb(hex),d=c.map(v=>v*deep),l=c.map((v,i)=>min(1,v*light*warm[i]))
 return (t,ao,L,P,Q)=>{let q=t<.45?lerp3(d,c,sst(0,.45,t)*.8+.2):lerp3(c,l,sst(.45,1,t)*L.tip);// bordo scuro: dove la ciocca gira via il colore scende, cosi' ogni ricciolo si stacca dal vicino
  const al=dot(Q,unit(sub(P,L.out))),s=(.30+.70*ao)*(.40+.60*sst(-.15,.72,al));q=[q[0]*s**.85,q[1]*s,q[2]*s**1.08];return L.tone?q.map(v=>v*(1+L.tone)):q}}

// montatura: sezione stondata che corre lungo un ovale; to = da piano degli occhialoni a spazio testa
export function rimGeo(oval,to,{w=.026,d=.040,n=40,m=10,col}){return lod=>{const N=lod?18:n,M=lod?6:m,pos=[],nor=[],color=[],ix=[],P=(i,k)=>{const t=i/N*2*PI,[x,y]=oval(t),[x1,y1]=oval(t+.02),[x0,y0]=oval(t-.02),T=unit([x1-x0,y1-y0,0]),O=[T[1],-T[0]],f=k/M*2*PI,q=v=>sign(v)*abs(v)**.62;return to(x+O[0]*q(cos(f))*w,y+O[1]*q(cos(f))*w,q(sin(f))*d)}
  for(let i=0;i<N;i++)for(let k=0;k<M;k++){const p=P(i,k),c=cross(sub(P(i+.05,k),P(i-.05,k)),sub(P(i,k+.12),P(i,k-.12))),m0=to(...oval(i/N*2*PI).slice(0,2),0),q=unit(c);pos.push(...p);nor.push(...(dot(q,sub(p,m0))<0?q.map(v=>-v):q));color.push(...col)}
  for(let i=0;i<N;i++)for(let k=0;k<M;k++){const a=i*M+k,b=i*M+(k+1)%M,c=((i+1)%N)*M+k,e=((i+1)%N)*M+(k+1)%M;ix.push(a,b,e,a,e,c)}
  return fix({position:new Float32Array(pos),normal:new Float32Array(nor),color:new Float32Array(color),index:new Uint32Array(ix)})}}
export function domeGeo(oval,to,{h=.04,z=0,uv}){return lod=>{const N=lod?16:36,M=lod?3:7,pos=[],nor=[],U=[],ix=[],P=(t,r)=>{const [x,y,cx,cy]=oval(t),X=cx+(x-cx)*r,Y=cy+(y-cy)*r;return [to(X,Y,z+h*(1-r*r)),X,Y]}
  for(let j=0;j<=M;j++)for(let i=0;i<N;i++){const t=i/N*2*PI,r=max(.001,j/M),[p,X,Y]=P(t,r),e=.03,n=r<.01?sub(to(X,Y,1),to(X,Y,0)):cross(sub(P(t,r+e)[0],P(t,r-e)[0]),sub(P(t+e,r)[0],P(t-e,r)[0]));let q=unit(n);if(dot(q,sub(to(X,Y,1),to(X,Y,0)))<0)q=q.map(v=>-v);pos.push(...p);nor.push(...q);U.push(...uv(X,Y))}
  weave(ix,0,M+1,N,true);return fix({position:new Float32Array(pos),normal:new Float32Array(nor),uv:new Float32Array(U),index:new Uint32Array(ix)})}}

// ---- testa ------------------------------------------------------------------------------
export const PHEAD=[-.64,-.72,-.62,.64,.62,.72]
export function proFace(o){
 const W=o.wide??1,e={x:.182,y:.02,z:.285,rx:.142,ry:.128,rz:.128,hw:.124,up:.070,low:.076,slant:.018,tilt:0,...o.eye}
 const n={y:-.140,z:.500,rx:.104,ry:.084,rz:.098,wing:.052,wy:-.155,bridge:.036,by:.08,bz:.392,...o.nose}
 const j={w:.325,y:-.26,z:.095,h:.225,d:.275,cw:.135,cy:-.435,cz:.225,ch:.095,...o.jaw}
 const m={y:-.300,w:.225,curve:.075,tilt:0,pow:2,lip:.5,...o.mouth},ck={x:.232,y:-.150,z:.295,rx:.125,ry:.100,rz:.095,...o.cheek}
 const er={x:.462,y:-.075,z:-.045,s:1,turn:.62,...o.ear},br={k:1,...o.ridge}
 const mx=f=>mirror(f)
 let base=smooth(.16,ellipsoid(0,.10,-.03,.440*W,.44,.43),mx(ellipsoid(.215*W,-.12,.165,.200*W,.19,.20)),ellipsoid(0,j.y,j.z,j.w,j.h,j.d))
 base=smooth(.10,base,ellipsoid(0,j.cy,j.cz,j.cw,j.ch,.105))
 base=smooth(.075,base,mx(ellipsoid(ck.x,ck.y,ck.z,ck.rx,ck.ry,ck.rz)))               // pomelli: il sorriso li spinge in su
 const ball=ellipsoid(e.x,e.y,e.z,e.rx,e.ry,e.rz)
 base=smooth(.05,base,mx(tube([[.055,e.y+.115,.395,.036*br.k],[e.x,e.y+.150,.385,.044*br.k],[e.x+.10,e.y+.118,.325,.020*br.k]],5)))
 base=cut(base,mx(ellipsoid(e.x,e.y+.01,e.z+.155,e.rx*1.02,e.ry*1.0,.075)),.055)                 // orbite
 // palpebre: guscio attorno al bulbo, fuso con la pelle, aperto a mandorla
 const uU=x=>(x-e.x)/e.hw,arch=u=>max(0,1-u*u)**.62
 const lidU=x=>{const u=uU(x);return e.y+e.up*arch(u)*(1+(e.skew??.16)*u)+e.slant*u+e.tilt},lidL=x=>{const u=uU(x);return e.y-e.low*arch(u)*(1+.10*u)+e.slant*u}
 base=smooth(.030,base,mx(grow(ball,.021)))
 const hole=mx((x,y,z)=>max((y-lidU(x))*.8,(lidL(x)-y)*.8,(abs(uU(x))-1)*e.hw*.8,ball(x,y,z)-.06,-z+e.z))
 // naso: ponte, punta, ali, narici
 const nose=smooth(.045,cone(0,n.by,n.bz,n.bridge,0,n.y+.02,n.z-.02,n.rx*.66),ellipsoid(0,n.y,n.z,n.rx,n.ry,n.rz),mx(ellipsoid(n.rx*.80,n.wy,n.z-.045,n.wing,n.wing*.82,n.wing*1.05)))
 base=smooth(.040,base,nose)
 base=cut(base,mx(ellipsoid(n.rx*.42,n.y-n.ry*.98,n.z-.005,.021,.014,.026)),.014)
 // orecchie: conca, elice, antelice, lobo; girate verso chi guarda
 const E=(x,y,z)=>{const c=cos(er.turn),s=sin(er.turn);x-=er.x*W;y-=er.y;z-=er.z;return [(x*c+z*s)/er.s,y/er.s,(-x*s+z*c)/er.s]} // x' = largo dell'orecchio, z' = spessore
 const e0=smooth(.03,ellipsoid(.035,.012,0,.082,.135,.040),ellipsoid(.012,-.100,.004,.050,.052,.036)),e1=ellipsoid(.034,.020,.040,.052,.098,.034),e2=tube([[.030,.070,.012,.014],[.018,.015,.018,.017],[.020,-.045,.014,.013]],4),e3=ellipsoid(-.012,-.018,.02,.022,.030,.022)
 const earL=smooth(.018,cut(e0,e1,.022),e2,e3),ears=mx((x,y,z)=>{const d=hypot(x-er.x*W-.02,y-er.y,z-er.z)-.26;if(d>.06)return d;return earL(...E(x,y,z))*er.s*.92})
 base=smooth(.028,base,ears)
 base=smooth(.05,base,cone(0,-.34,-.05,.155,0,-.66,-.06,.185))
 const zOf=f=>(x,y)=>{let z=.75;for(let i=0;i<40;i++){const d=f(x,y,z);if(d<.0008)break;z-=d*.85}return z},z0=zOf(base)
 // bocca: linea del sorriso con fossette, piega dal naso, labbro sotto
 const my=t=>m.y+m.curve*abs(t)**m.pow+m.tilt*t,line=[];for(let i=-6;i<=6;i++){const t=i/6,x=t*m.w,y=my(t);line.push([x,y,z0(x,y)])}
 const lipZ=z0(0,m.y-.045)
 base=smooth(.035,base,ellipsoid(m.tilt*.5,m.y-.046,lipZ-.012,m.w*.46,.024*m.lip*2,.026),ellipsoid(0,m.y+.040,z0(0,m.y+.04)-.014,m.w*.40,.020,.022))
 const z1=zOf(base),groove=tube(line.map(([x,y],i)=>[x,y,z1(x,y)+.006,.0165*(1-.30*abs(i/6-1))]),3)
 base=cut(base,groove,.018)
 const cx=m.w*1.03,dim=[1,-1].map(s=>{const y=my(s);return ellipsoid(s*cx,y+.006,z1(s*cx,y)+.016,  .014,.024,.018)})
 base=cut(base,union(...dim),.030)
 if(m.crease)base=cut(base,mx(tube([[n.rx*1.16,-.150,z1(n.rx*1.16,-.15)+.012,.010],[m.w*.86,-.195,z1(m.w*.86,-.195)+.013,.012],[m.w*1.14,-.262,z1(m.w*1.14,-.262)+.014,.008]],4)),.030)
 const f=cut(base,hole,.010),zAt=zOf(f)
 const parts=[],skin=rgb(o.skin),rosy=rgb(o.blush),lightK=skin.map((v,i)=>min(1,v*[1.10,1.09,1.05][i])),st=o.stubble&&rgb(o.stubble.color)
 let field=f
 const F={parts,f,zAt,eye:e,lidU,lidL,my,m,nose:n,ball,o}
 F.skin=(extra)=>{ // extra = distanza di capelli e cappello, per le ombre morbide
  if(extra)field=(x,y,z)=>min(f(x,y,z),extra(x,y,z))
  const ao=occl(field,.80)
  parts.unshift({name:'skin',mat:'skin',eps:o.eps||.55,box:o.box||PHEAD,h:o.h||.0125,f,color:(x,y,z,a,b,c)=>{const X=abs(x)
   let q=lerp3(skin,lightK,.7*blob(x,y,z,0,.18,.45,.25,.16,.3)+.5*blob(x,y,z,0,-.44,.38,.11,.06,.2))
   q=lerp3(q,rosy,min(.85,.62*blob(X,y,z,ck.x+.015,ck.y-.01,ck.z+.10,.125,.085,.14)+.80*blob(x,y,z,0,n.y-.005,n.z+n.rz,.095,.075,.10)+.70*blob(X,y,z,er.x*W+.05,er.y,er.z+.02,.075,.15,.10)+.22*blob(X,y,z,e.x,e.y-.10,.42,.12,.03,.1)))
   if(st){const s=sst(-.16,-.33,y-.42*X*X-.06)*sst(-.16,.10,z)*(1-.55*blob(x,y,z,0,m.y-.045,.5,.10,.028,.2)),mu=.7*blob(x,y,z,0,m.y+.055,.5,m.w*.75,.030,.2);q=lerp3(q,st,min(1,s+mu)*o.stubble.k)}
   const k=ao(x,y,z,a,b,c);return [q[0]*(.80+.20*k),q[1]*(.58+.42*k),q[2]*(.50+.50*k)]}})
  return F}
 // superficie del bulbo a distanza g
 const onBall=(x,y,g)=>{const p=(x-e.x)/(e.rx+g),q=(y-e.y)/(e.ry+g);return e.z+(e.rz+g)*sqrt(max(0,1-p*p-q*q))};F.onBall=onBall
 // bulbi: solo la calotta visibile, uv piatte sulla tavola degli occhi
 for(const s of [1,-1])parts.push({name:s>0?'eyeL':'eyeR',mat:'eye',geo:lod=>{const A=lod?9:18,B=lod?6:12,pos=[],nor=[],uv=[],ix=[]
  for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const u=i/A*2-1,v=j/B*2-1,x=e.x+u*e.hw*1.04,y=e.y+e.slant*u+v*(max(e.up,e.low)+.018),k=((x-e.x)/e.rx)**2+((y-e.y)/e.ry)**2,z=onBall(x,y,0)-(k>.98?.10:0) // gli angoli spariscono dentro il cranio
   pos.push(s*x,y,z);nor.push(...unit([s*(x-e.x)/e.rx**2,(y-e.y)/e.ry**2,(z-e.z)/e.rz**2]));uv.push(.5+s*(x-e.x)/(2*e.rx),.5+(y-e.y)/(2*e.rx))}
  weave(ix,0,B+1,A+1,false);return fix({position:new Float32Array(pos),normal:new Float32Array(nor),uv:new Float32Array(uv),index:new Uint32Array(ix)})}})
 // ciglia: bordo scuro sulla palpebra di sopra, piu' grosso verso fuori
 const lash=[];for(const s of [1,-1]){const p=[];for(let i=0;i<=8;i++){const u=-1.0+2.04*i/8,x=e.x+u*e.hw,y=lidU(x)+.004+(i===8?-.004:0);p.push([s*x,y,onBall(x,y,.019)+.001,(o.lashW||1)*(.0045+.0105*sst(-1,.75,u))*(i===8?.45:1)])}
  lash.push(lock(p,0,{flat:.75,sides:6,segs:12,out:[s*e.x,e.y,e.z]}))}
 F.z1=z1;F.lids=[];for(const s of [1,-1]){const p=[];for(let i=0;i<=10;i++){const u=-1.04+2.08*i/10,x=e.x+u*e.hw,y=lidL(x)-.007;p.push([s*x,y,onBall(x,y,.013),.0125])}F.lids.push(lock(p,0,{flat:.9,sides:8,segs:14,out:[s*e.x,e.y,e.z]}))}
 {const lc=lerp3(skin,rosy,.20);parts.push({name:'lidrim',mat:'skin',geo:lod=>locksGeo(F.lids,()=>lc,()=>1,lod)})}
 F.dark={locks:lash,tint:()=>rgb('#20120e')}
 // sopracciglia: grosse, piegate, punta affilata; seguono la pelle
 const b={pts:[[.050,.118,.030],[.115,.152,.043],[.215,.205,.046],[.310,.208,.034],[.385,.150,.006]],lift:.012,flat:.5,...o.brow}
 F.brows=[];for(const s of [1,-1]){const dy=s>0?b.raise||0:0;const p=b.pts.map(([x,y,w])=>[s*x,y+dy,zAt(x,y+dy)+b.lift,w]);F.brows.push(lock(p,0,{flat:b.flat,sides:10,segs:16,out:[0,-.05,-.1],tip:.25}))}
 // linea della bocca
 const ml=[];for(let i=-8;i<=8;i++){const t=i/8,x=t*m.w*1.01,y=my(t);ml.push([x,y,z1(x,y)-.012,.0115*(1-.55*abs(t)**3)])}
 F.dark.locks.push(lock(ml,0,{flat:1,sides:6,segs:18,out:[0,-.2,0]}))
 // bocca aperta (turbo, esultanza, botta): si accende sopra il sorriso
 const mw=m.w*.92,top=t=>my(t)+.010-.0*t,bot=t=>my(t)-(o.open||.125)*(1-t*t)**.62-.004
 parts.push({name:'mouthB',mat:'plastic',geo:lod=>{const A=lod?10:20,pos=[],nor=[],col=[],ix=[],V=[[-.10,'#7d2f22'],[.0,'#7d2f22'],[.001,'#fffaf0'],[.30,'#f2ece2'],[.301,'#54101c'],[.62,'#4a0c18'],[.621,'#d8544f'],[.93,'#e8736a'],[.931,'#7d2f22'],[1.08,'#a5503c']]
  for(const [v,k] of V)for(let i=0;i<=A;i++){const t=i/A*2-1,T=t*.985,x=T*mw*(v<0||v>1?1.03:1),a=top(T),y=a+(bot(T)-a)*v,z=z1(x,y)
   const e=.01,nx=(z1(x+e,y)-z1(x-e,y))/(2*e),ny=(z1(x,y+e)-z1(x,y-e))/(2*e);pos.push(x,y,z+(v<0||v>1?-.004:.017));nor.push(...unit([-nx,-ny,1]));col.push(...(k==='#d8544f'||k==='#e8736a')&&abs(t)>.62?rgb('#4a0c18'):rgb(k))}
  weave(ix,0,V.length,A+1,false);return fix({position:new Float32Array(pos),normal:new Float32Array(nor),color:new Float32Array(col),index:new Uint32Array(ix)})}})
 // smorfia a denti stretti (botta): copre il sorriso, angoli in giu'
 parts.push({name:'mouthH',mat:'plastic',geo:lod=>{const A=lod?12:24,pos=[],nor=[],col=[],ix=[],V=[[-.16,'#8a3a2a'],[0,'#8a3a2a'],[.001,'#fffaf0'],[.46,'#f4eee2'],[.461,'#3a1016'],[.54,'#3a1016'],[.541,'#f4eee2'],[1,'#e6ddd0'],[1.001,'#8a3a2a'],[1.16,'#8a3a2a']]
  for(const [v,k] of V)for(let i=0;i<=A;i++){const t=i/A*2-1,x=t*m.w*1.10,r=(1-abs(t)**5)**.5,mid=m.y+m.curve*.42+.012*sin(t*8),hh=.060*r+.004,y=mid+hh-2*hh*v+.018*(1-t*t),z=z1(x,y),e=.012
   pos.push(x,y,z+(v<0||v>1?.004:.019));nor.push(...unit([-(z1(x+e,y)-z1(x-e,y))/(2*e),-(z1(x,y+e)-z1(x,y-e))/(2*e),1]));col.push(...rgb(i%4===0&&/^#(f|e)/.test(k)?'#cfc3b4':k))}
  weave(ix,0,V.length,A+1,false);return fix({position:new Float32Array(pos),normal:new Float32Array(nor),color:new Float32Array(col),index:new Uint32Array(ix)})}})
 return F
}
// barba corta dal bordo netto (basette, mascella, mento, baffi) e labbra colorate: si chiama dopo F.skin()
export function trucco(F,{barba,k=.6,baffi=1,labbra,lk=.6}){
 const p=F.parts.find(q=>q.name==='skin'),c0=p.color,m=F.m,B=barba&&rgb(barba),L=labbra&&rgb(labbra)
 p.color=(x,y,z,a,b,c)=>{let q=c0(x,y,z,a,b,c);const X=abs(x),w=m.w
  if(B){const l=X<w*1.1?m.y-.066+.066*(X/(w*1.1))**2:m.y-.012+(X-w*1.1)*.80+.27*sst(.355,.400,X),g=sst(l+.020,l-.030,y)*sst(-.15,-.09,z)*sst(-.60,-.50,y)*sst(.425,.395,X),u=m.y+.052+.02*(X/w)**2,h=baffi*sst(.034,.012,abs(y-u+.03*(X/w)**2))*sst(w*1.05,w*.8,X)*sst(.2,.3,z);q=lerp3(q,B,k*max(g,h))}
  if(L){const s=1-(x/(w*.66))**2,d=y-m.y-m.curve*(x/w)**2;if(s>0&&z>.2)q=lerp3(q,L,lk*sst(-.074*s**.5-.012,-.060*s**.5,d)*sst(.030*s**.5+.010,.016*s**.5,d)*sst(0,.15,s))}
  return q}
}
// palpebra mobile: striscia fra i due bordi. amt 0 aperta .. 1 chiusa. La usa character.js ogni fotogramma (pochi vertici)
export const LID={A:12,V:[0,.3,.6,.85,.86,1]};LID.B=LID.V.length-1;LID.N=2*(LID.A+1)*(LID.B+1)
export function lidPatch(e,amt,out,nor){let k=0
 const uU=x=>(x-e.x)/e.hw,arch=u=>max(0,1-u*u)**.62,U=x=>{const u=uU(x);return e.y+e.up*arch(u)*(1+(e.skew??.16)*u)+e.slant*u+(e.tilt||0)},D=x=>{const u=uU(x);return e.y-e.low*arch(u)*(1+.10*u)+e.slant*u}
 for(const s of [1,-1])for(let j=0;j<=LID.B;j++)for(let i=0;i<=LID.A;i++){const u=(i/LID.A*2-1)*1.0,x=e.x+u*e.hw,a=U(x)+.006,b=D(x)-.002,v=LID.V[j],y=a+(b-a)*amt*v,g=j>=LID.B-1?.0165:.0135,p=(x-e.x)/(e.rx+g),q=(y-e.y)/(e.ry+g),z=e.z+(e.rz+g)*sqrt(max(0,1-p*p-q*q))
  out[k]=s*x;out[k+1]=y;out[k+2]=z;const l=hypot(p/e.rx,q/e.ry,(z-e.z)/e.rz**2)||1;nor[k]=s*p/e.rx/l;nor[k+1]=q/e.ry/l;nor[k+2]=(z-e.z)/e.rz**2/l;k+=3}
}
// parte capelli da un elenco di ciocche; dark = ciglia, bocca (colore fisso, senza occlusione)
export const locksPart=(name,L,tint,field,{mat='hair',dark,k=1,more=[]}={})=>({name,mat,geo:lod=>{const all=[locksGeo(L,tint,field||cloud(L),lod,k)];if(dark)all.push(locksGeo(dark.locks,dark.tint,()=>1,lod));for(const [l,t] of more)all.push(locksGeo(l,t,field||cloud(L),lod,k*.8));return joinGeo(all)}})
export function joinGeo(a){let v=0;const P=[],N=[],C=[],I=[];for(const g of a){for(const x of g.position)P.push(x);for(const x of g.normal)N.push(x);for(const x of g.color)C.push(x);for(const x of g.index)I.push(x+v);v+=g.position.length/3}
 return {position:new Float32Array(P),normal:new Float32Array(N),color:new Float32Array(C),index:new Uint32Array(I)}}

// ---- capelli: posare le ciocche sul cranio --------------------------------------------------
// guscio ellissoidale; az gradi (0 fronte, 90 = +X, 180 nuca), el gradi
export const shell=(c,r)=>({c,r,at:(az,el,k=1)=>{const a=az*PI/180,e=el*PI/180;return [c[0]+r[0]*k*cos(e)*sin(a),c[1]+r[1]*k*sin(e),c[2]+r[2]*k*cos(e)*cos(a)]},
 n:(az,el)=>{const a=az*PI/180,e=el*PI/180;return unit([cos(e)*sin(a)/r[0],sin(e)/r[1],cos(e)*cos(a)/r[2]])}})
// virgola: mezzaluna grassa che gira su se stessa e finisce a punta. rot = verso della coda (gradi), dir = senso del giro
export function comma(sh,[az,el,rot,s=1,dir=1,push=0],{R=.088,w=.070,turn=3.6,flat=.95,lift=.055,sharp=1.25,sides=9,segs=11}={}){
 const p=sh.at(az,el),n=sh.n(az,el),a=az*PI/180,E=[cos(a),0,-sin(a)],U=cross(n,E).map(v=>-v),V=dot(U,[0,1,0])<0?U.map(v=>-v):U,pts=[],f0=rot*PI/180
 for(let i=0;i<=6;i++){const t=i/6,f=f0+dir*turn*(t-.5),r=R*s*(1.06-.46*t*t),h=(-.35+.75*sin(PI*min(1,t*.9+.08))+.42*t*t)*lift*s+push;pts.push([0,1,2].map(k=>p[k]+(E[k]*cos(f)+V[k]*sin(f))*r+n[k]*h))}
 return lock(pts,w*s,{flat,prof:taper(.34,sharp),out:sh.c,sides,segs})}
// falcata: parte da [az,el] e cammina sul cranio. head = direzione (0 verso +az, 90 in su), bend = quanto gira (gradi), rise = quanto si stacca in punta
export function swoosh(sh,az,el,head,len,w,bend,{base=.98,puff=.10,rise=.12,flat=.72,sharp=1.6,root=.30,...o}={}){
 const [cx,cy,cz]=sh.c,[a,b,c]=sh.r,n=6;let p=sh.at(az,el),f=head*PI/180;const pts=[]
 for(let i=0;i<=n;i++){const t=i/n,q=[(p[0]-cx)/a,(p[1]-cy)/b,(p[2]-cz)/c],l=hypot(...q),u=q.map(v=>v/l),k=base+puff*sin(PI*min(1,t*1.1+.05))+rise*t*t
  pts.push([cx+u[0]*a*k,cy+u[1]*b*k,cz+u[2]*c*k]);p=[cx+u[0]*a,cy+u[1]*b,cz+u[2]*c]
  const N=unit([u[0]/a,u[1]/b,u[2]/c]),E=unit([N[2],0,-N[0]]),V=cross(N,E),g=f+bend*PI/180*(t**1.2),s=len/n
  p=[0,1,2].map(j=>p[j]+(E[j]*cos(g)+V[j]*sin(g))*s)}
 return lock(pts,w,{flat,prof:taper(root,sharp),out:sh.c,...o})}
// ciocca pendente in coordinate del guscio [[az,el,k],...]
export const hang=(sh,p,w,o={})=>lock(p.map(([a,e,k])=>sh.at(a,e,k)),w,{out:sh.c,...o})

// ---- tavola occhi/lenti ------------------------------------------------------------------------
// disegna un occhio dentro w x h: bianco sfumato, iride profonda, anello scuro, due luci, ombra della palpebra
export function drawEye(a,w,h,side,{iris,r=.34,x=0,y=.02,pupil=.46}){
 const g0=a.createRadialGradient(w/2,h*.55,w*.1,w/2,h*.5,w*.55);g0.addColorStop(0,'#ffffff');g0.addColorStop(.72,'#f3f4f8');g0.addColorStop(1,'#c4c6d8');a.fillStyle=g0;a.fillRect(0,0,w,h)
 const R=r*w,cx=w/2+x*w*side,cy=h*(.5-y),hex=(c,k,l=0)=>{const q=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));return 'rgb('+q.map(v=>Math.round(clamp(v*k+l*255,0,255))).join(',')+')'}
 const disc=(X,Y,A,B,f)=>{a.fillStyle=f;a.beginPath();a.ellipse(X,Y,A,B??A,0,0,7);a.fill()}
 disc(cx,cy,R*1.10,R*1.10,'rgba(40,30,50,.28)');disc(cx,cy,R*1.03,R*1.03,hex(iris,.20))
 const g=a.createRadialGradient(cx,cy+R*.45,R*.08,cx,cy,R*.95);g.addColorStop(0,hex(iris,1.45,.10));g.addColorStop(.45,hex(iris,1.12,.02));g.addColorStop(.82,hex(iris,.72));g.addColorStop(1,hex(iris,.30));disc(cx,cy,R*.93,R*.93,g)
 a.save();a.beginPath();a.ellipse(cx,cy,R*.92,R*.92,0,0,7);a.clip();a.lineWidth=R*.035
 for(let i=0;i<46;i++){const t=i/46*2*PI+.07*sin(i*7),k=.5+.5*sin(i*12.9);a.strokeStyle=k>.5?'rgba(255,240,220,.20)':'rgba(20,5,10,.20)';a.beginPath();a.moveTo(cx+cos(t)*R*.50,cy+sin(t)*R*.50);a.lineTo(cx+cos(t)*R*(.74+.15*k),cy+sin(t)*R*(.74+.15*k));a.stroke()}
 const u=a.createLinearGradient(0,cy-R,0,cy+R*.3);u.addColorStop(0,'rgba(8,4,14,.72)');u.addColorStop(1,'rgba(8,4,14,0)');a.fillStyle=u;a.fillRect(cx-R,cy-R,2*R,2*R);a.restore()
 disc(cx,cy,R*pupil,R*pupil,'#0b0709')
 disc(cx-R*.30,cy-R*.30,R*.25,R*.27,'#fff');disc(cx+R*.36,cy+R*.42,R*.11,R*.11,'rgba(255,255,255,.75)')
 const s=a.createLinearGradient(0,h*.20,0,h*.50);s.addColorStop(0,'rgba(60,48,84,.62)');s.addColorStop(1,'rgba(60,48,84,0)');a.fillStyle=s;a.fillRect(0,0,w,h)
}

// ---- corpo: busto, braccia, gambe, scarpe; i guantoni restano quelli di driver-body.js -------------------
import stdBody,{RIG,patch} from './driver-body.js'
export {RIG,patch}
export const headOver=f=>{const [,y,z]=RIG.head,s=RIG.headScale;return (a,b,c)=>f(a/s,(b-y)/s,(c-z)/s)*s}   // spazio testa -> radice
const ring=(y,z,R,q,t)=>move(rotX(S.torus(0,0,0,R,q),t),0,y,z)
export function proArm(r0=.128,r1=.112,r3=.094){
 const s=RIG.shoulder,e=RIG.elbow,w=RIG.wrist,A=unit(sub(e,s)),B=unit(sub(w,e)),N=unit(cross(A,B)),l1=hypot(...sub(e,s)),l2=hypot(...sub(w,e))
 const end=mix3(e,sub(w,e),.97),f=smooth(.05,cone(...s,r0,...e,r1),cone(...e,r1,...end,r3))
 const along=(x,y,z)=>{const u=dot([x-s[0],y-s[1],z-s[2]],A);return u<l1*.98?u:l1+max(0,dot([x-e[0],y-e[1],z-e[2]],B))}
 const ang=(x,y,z)=>{const p=[x-e[0],y-e[1],z-e[2]],k=dot(p,A)+dot(p,B)<0?A:B,q=dot(p,k),v=[p[0]-k[0]*q,p[1]-k[1]*q,p[2]-k[2]*q];return atan2(dot(v,cross(k,N)),dot(v,N))}
 const wr=(x,y,z)=>{const t=along(x,y,z),a=ang(x,y,z);return .010*sin(t*46+2.2*sin(a+.6))*exp(-(((t-l1-.02)/.10)**2))+.006*sin(t*58+1.5*a)*exp(-(((t-l1-l2*.62)/.07)**2))}
 return {f,along,ang,wr,l1,l2,box:[.05,.05,-.3,.80,.80,.85]}}
export const torsoF=(B=0)=>smooth(.15,ellipsoid(0,.07,-.02,.315+B,.205,.265+B),ellipsoid(0,.345,-.005,.315+B*.8,.295,.25+B*.7),mirror(ellipsoid(.232,.545,-.02,.128,.115,.128)),S.rcyl(0,.52,-.03,.215,.36,.05))
export const gloves=(id,o={})=>stdBody(id).filter(p=>/^(glove|cuff|cuffband|fist|seams)$/.test(p.name)).map(p=>({...p,...(o[p.name]||{})}))
// gambe sedute + scarpe da corsa: {pants,upper,sole,accent,lace}
export function legs(o){
 const P=[],add=(name,f,box,h,tint,more={})=>P.push({name,bone:'hips',mat:'cloth',f,box,h,tint,...more})
 const fold=(x,y,z)=>.009*sin(z*34+x*9)*exp(-(((z-.46)/.12)**2))+.007*sin(z*48-x*7)*exp(-(((z-.74)/.07)**2))
 const leg=smooth(.05,cone(.13,.0,.05,.155,.205,.075,.45,.128),cone(.205,.075,.45,.126,.205,-.085,.735,.104))
 add('legs',S.ripple(smooth(.07,ellipsoid(0,-.02,0,.325,.175,.27),mirror(leg)),fold),[-.5,-.3,-.35,.5,.32,.92],.022,o.pants,{eps:1.1})
 add('hemline',mirror(move(rotX(S.torus(0,0,0,.096,.021),1.05),.205,-.112,.782)),[-.4,-.3,.6,.4,.08,.92],.016,o.pants)
 const at=f=>mirror(move(rotX(f,-.42),.205,-.155,.865)) // scarpa: punta +Z, un po' alzata
 const box=[-.40,-.36,.62,.40,.10,1.16]
 const up=smooth(.05,ellipsoid(0,.010,.085,.092,.080,.145),ellipsoid(0,.035,-.045,.086,.105,.098)),upper=cut(up,(x,y,z)=>y+.035,.01)
 add('shoe',at(upper),box,.0135,o.upper,{mat:'plastic'})
 add('sole',at(S.ripple(rbox(0,-.058,.048,.186,.060,.325,.029),(x,y,z)=>-.0)),box,.0135,o.sole,{mat:'cloth'})
 add('mid',at(patch(rbox(0,-.040,.048,.182,.030,.322,.015),(x,y,z)=>abs(y+.034)-.008,.012)),box,.011,o.accent,{lod:0})
 add('shoestripe',at(patch(up,(x,y,z)=>max(min(abs(z-.02+y*.7)-.011,abs(z-.068+y*.7)-.011),.028-abs(x),-.018-y,y-.075),.007)),box,.0095,o.accent,{lod:0})
 add('laces',at(union(...[0,1,2].map(i=>cone(-.042,.083-i*.013,.045+i*.036,.011,.042,.083-i*.013,.045+i*.036,.011)))),box,.0095,o.lace,{lod:0})
 return P}
// occlusione sui vestiti: ogni pezzo vede gli altri, piu' la testa che fa ombra sulle spalle
export function shade(parts,k=.7,tint=[.62,.45,.40]){
 const F=parts.filter(p=>p.f&&(p.bone==='chest'||p.bone==='hips')&&!p.shift).map(p=>bound(p.f,p.box.slice(0,3),p.box.slice(3),.2)),hd=ellipsoid(0,1.26,.02,.52,.55,.52),field=union(hd,...F),ao=occl(field,k,[.04,.10,.2])
 for(const p of parts){p.eps=(p.eps||1)*2.3;if(p.bone==='hand'||p.bone==='fist'||!p.f)continue;const c0=rgb(p.tint||'#fff'),c=p.color
  p.color=(x,y,z,a,b,d)=>{const q=c?c(x,y,z,a,b,d):c0,s=ao(x,y,z,a,b,d);return q.map((v,i)=>v*(tint[i]+(1-tint[i])*s))}}
 return parts}
export {ring}
