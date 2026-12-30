// PILOTI: sculture dei personaggi. Codice puro (niente three): lo usano sia bake.mjs sia lo studio dal vivo.
// Spazio: testa centrata in (0,0,0), raggio ~.47, il viso guarda +Z, l'alto e' +Y, +X e' la SINISTRA del personaggio.
// Un pezzo = {name, mat, f, box, h, color?, uv?, tint?, opacity?, tex?}. mat e' una chiave di look.js; tint il colore se non c'e' color().
// tex:{w,h,draw(ctx,w,h)} + uv = texture disegnata su canvas (v=0 in basso): sostituisce tint. opacity per i vetri.
// Ogni driver esporta anche meta={iris:'#hex'}.
import * as S from './sculpt.js'
const {sphere,ellipsoid,cone,rbox,torus,rcyl,tube,union,smooth,cut,inter,grow,mirror,move,rotX,rotY,rotZ,rgb,lerp3,blob,plane,ripple,shellOf,bound}=S
const {min,max,abs,sin,cos,PI,hypot,sqrt,exp,pow}=Math
export const HEAD=[-.8,-.72,-.8,.8,.95,.8]

// Testa di base. Tutti i volti nascono da qui cosi' restano della stessa famiglia; cambiano solo i numeri.
export function face(o){
 const e={x:.165,y:.045,z:.375,rx:.105,ry:.138,rz:.075,...o.eye}
 const n={w:.095,h:.085,l:.12,y:-.12,bridge:.045,tipY:0,top:.06,topZ:.40,...o.nose}
 const j={w:.3,y:-.3,z:.1,chin:.13,chinY:-.4,chinZ:.24,...o.jaw}
 const skin=rgb(o.skin||'#f4b489'),blush=rgb(o.blush||'#ee7f5f')
 const rg=o.ridge??1 // arcata sopraccigliare
 const skull=smooth(.16,
  ellipsoid(0,.08,-.02,.455*(o.wide||1),.45,.43),
  mirror(ellipsoid(.2*(o.wide||1),-.16,.17,.2,.19,.2)),
  ellipsoid(0,j.y,j.z,j.w,.2,.26),
  ellipsoid(0,j.chinY,j.chinZ,j.chin,.09,.11))
 const brow=mirror(tube([[.05,.15,.40,.045*rg],[.17,.19,.395,.05*rg],[.3,.14,.32,.04*rg]]))
 const sockets=mirror(ellipsoid(e.x,e.y-.01,e.z+.1,e.rx*1.18,e.ry*1.14,.1))
 const nose=smooth(.07,
  cone(0,n.top,n.topZ,n.bridge,0,n.y+.02,.43+n.l*.45,n.w*.72),
  ellipsoid(0,n.y+n.tipY,.43+n.l*.62,n.w,n.h,n.w*.95),
  mirror(ellipsoid(n.w*.78,n.y-.012,.44+n.l*.25,n.w*.5,n.h*.62,n.w*.55)))
 const ears=mirror(smooth(.03,cut(rotY(ellipsoid(.47*(o.wide||1),-.01,-.03,.05,.125,.095),-.0),ellipsoid(.52*(o.wide||1),-.0,.0,.035,.08,.055),.03),ellipsoid(.455*(o.wide||1),-.08,.0,.04,.05,.05)))
 const m={y:-.275,w:.13,open:0,curve:.05,tilt:0,...o.mouth}
 const zAt=(x,y)=>{let z=.75;for(let i=0;i<24;i++){const d=base(x,y,z);if(d<.001)break;z-=d*.9}return z}
 const base=smooth(.045,smooth(.06,cut(smooth(.05,skull,brow),sockets,.05),nose),ears,cone(0,-.3,-.03,.165,0,-.7,-.04,.15))
 // bocca: una curva sul volto; aperta = cavita' con denti e lingua
 const lip=[];for(let i=-4;i<=4;i++){const t=i/4,x=t*m.w,y=m.y+m.curve*(t*t)+m.tilt*t;lip.push([x,y,zAt(x,y),.013*(1-.45*t*t)])}
 let f=base
 const parts=[]
 if(m.open){
  const mz=zAt(0,m.y),hole=(x,y,z)=>{const t=x/m.w,top=m.y+m.curve*t*t+m.tilt*t,bot=top-m.open*(1-t*t);return max(y-top,bot-y,abs(x)-m.w,(mz-.09)-z)}
  // labbro inferiore appena accennato, fuso nella pelle
  const low=[];for(let i=-4;i<=4;i++){const t=i/4*.5,x=t*m.w,y=m.y+m.curve*t*t+m.tilt*t-m.open*(1-t*t)-.02;low.push([x,y,zAt(x,y)-.012,.024*(1-.6*(i/4)**2)])}
  f=cut(smooth(.04,base,tube(low,3)),hole,.012)
  parts.push({name:'mouth',mat:'plastic',tint:'#5a1220',box:[-.3,-.6,0,.3,0,.7],h:.012,f:inter(grow(base,-.05),grow(hole,.03),.01)})
  parts.push({name:'teeth',mat:'plastic',tint:'#fffaf0',box:[-.3,-.6,.2,.3,0,.7],h:.013,f:inter(grow(base,-.022),(x,y,z)=>{const t=x/m.w,top=m.y+m.curve*t*t+m.tilt*t;return max(y-top-.01,top-m.open*(m.teeth||.42)*(1-t*t*.8)-y,abs(x)-m.w*.88)},.012)})
 }else{
  f=cut(base,tube(lip.map(p=>[p[0],p[1],p[2]+.004,p[3]*1.5])),.014)
  parts.push({name:'lips',mat:'skin',tint:'#8a3028',box:[-.3,-.6,0,.3,0,.7],h:.008,f:tube(lip.map(p=>[p[0],p[1],p[2]-.012,p[3]]))})
 }
 const inside=rgb('#5a1220'),lipc=rgb(o.lip||'#c96a50'),dark=rgb(o.stubble?.color||'#5a3a28')
 parts.unshift({name:'skin',mat:'skin',box:o.box||HEAD,h:o.h||.016,f,color:(x,y,z)=>{
  let c=lerp3(skin,blush,.5*blob(abs(x),y,z,.27,-.13,.33,.12,.09,.2)+.42*blob(x,y,z,0,n.y,.43+n.l,.1,.09,.1)+.45*blob(abs(x),y,z,.47,0,0,.06,.13,.1))
  if(o.stubble?.area)c=lerp3(c,dark,o.stubble.k*o.stubble.area(abs(x),y,z)) // area(x,y,z) 0..1: zona su misura
  else if(o.stubble){const s=max(0,min(1,((o.stubble.from??-.17)-y+(o.stubble.rise??.25)*abs(x))*(o.stubble.edge||7)))*max(0,min(1,(z+.12)*5))*max(0,1-1.0*blob(x,y,z,0,-.29,.5,.13,.035,.2));c=lerp3(c,dark,s*o.stubble.k)}
  if(m.open&&z>.15){const d=-base(x,y,z);c=lerp3(c,lipc,.45*blob(x,y,z,0,m.y-m.open-.018,z,m.w*.55,.02,1));if(d>.008)c=lerp3(c,inside,(d-.008)*90)}
  return c}})
 // occhi: bulbo + palpebra con riga scura, l'iride e' una texture disegnata in character.js
 const ball=ellipsoid(e.x,e.y,e.z,e.rx,e.ry,e.rz)
 for(const s of [1,-1]){
  const fl=g=>(x,y,z)=>g(x*s,y,z)
  parts.push({name:s>0?'eyeL':'eyeR',mat:'eye',box:s>0?[0,-.2,e.z-.02,.4,.3,.6]:[-.4,-.2,e.z-.02,0,.3,.6],h:.0125,f:fl(ball),uv:(x,y)=>[.5+(x-s*e.x)/(2*e.rx),.5+(y-e.y)/(2*e.ry)]})
 }
 // lid: quanto copre (0 aperto, 1 chiuso); slant: cattivo > 0, dolce < 0; arc: curva della palpebra; low: palpebra inferiore (0 = niente)
 const lid=e.lid??.42,sl=e.slant??.18,arc=e.arc??.22,low=e.low||0,lashT=e.lash??.0095
 const above=(x,y,z)=>-(y-(e.y+e.ry*(1-lid*1.15))-(x-e.x)*sl+arc*e.ry*((x-e.x)/e.rx)**2)
 // palpebra: stesso profilo del bulbo ma piu' sporgente, cosi' ai lati muore sull'occhio; la riga scura e' disegnata (nitida, sfuma agli angoli)
 const lidc=o.lidTint||o.skin||'#f4b489',lidB=ellipsoid(e.x,e.y,e.z,e.rx+.005,e.ry+.007,e.rz+.017)
 parts.push({name:'lids',mat:'skin',tint:lidc,box:[-.4,-.2,e.z-.02,.4,.35,.6],h:.0095,f:mirror(inter(lidB,above,.008)),
  uv:(x,y,z)=>[.5+(abs(x)-e.x)/(2.4*e.rx),max(0,min(1,-above(abs(x),y,z)/.12))],tex:{w:256,h:256,draw(a,w,h){a.fillStyle=lidc;a.fillRect(0,0,w,h);a.fillStyle='#2a1a1c';const k=lashT*1.9/.12*h
   a.beginPath();a.moveTo(0,h);for(let i=0;i<=40;i++){const t=i/40,q=(t-.5)*2.4;a.lineTo(t*w,h-k*max(0,1-Math.abs(q)**5)-1)}a.lineTo(w,h);a.fill()}}})
 if(low)parts.push({name:'lowlid',mat:'skin',tint:o.lidTint||o.skin||'#f4b489',box:[-.4,-.2,e.z-.02,.4,.35,.6],h:.011,f:mirror(inter(grow(ball,.013),(x,y,z)=>y-(e.y-e.ry*(1-low*1.15))-.22*e.ry*((x-e.x)/e.rx)**2,.012))})
 const b={y:.235,x:.17,w:.12,t:.032,arch:.03,slant:.05,z:.425,raise:0,...o.brow} // raise: alza solo il sopracciglio sinistro
 // sopracciglia: appoggiate sulla pelle, piene all'interno, affusolate fuori, punte tonde
 const browF=k=>{const p=[[-1,-b.slant,1.12],[-.45,b.arch*.45-b.slant*.45,1.2],[.1,b.arch*.95+b.slant*.1,1.08],[.6,b.arch+b.slant*.45,.78],[1.02,b.arch*.35+b.slant*.4,.42]].map(([t,y,w])=>{const X=b.x+b.w*t,Y=b.y+y+(k>0?b.raise*(1-.5*abs(t)):0);return [X,Y,zAt(X,Y)+b.t*(.1+.12*max(0,t)),b.t*w]})
  return strand(p,{flat:.62,ridges:0,n:7})}
 const bl=browF(1),br=b.raise?browF(-1):bl
 parts.push({name:'brows',mat:'hair',tint:o.browTint||o.hair,box:[-.45,0,.1,.45,.5,.65],h:.0105,f:(x,y,z)=>x>0?bl(x,y,z):br(-x,y,z)})
 return {parts,zAt,base,eye:e}
}
// ciocca: capelli a fiamma, grossi e leggibili (come i capelli scolpiti dei giochi di kart)
export const lock=(...p)=>tube(p,5)


// ---- capelli scolpiti --------------------------------------------------------
// punto sul cranio in coordinate comode: az gradi (0 fronte, 90 = +X, 180 nuca), el gradi (90 cima; sotto 0 scende dritto), r = distanza (1 = pelle)
export const onHead=(az,el,r=1,wide=1)=>{const a=az*PI/180,e=el*PI/180,c=el>0?cos(e):1
 return [r*c*sin(a)*.455*wide,.08+(el>0?r*sin(e)*.45:.45*e),-.02+r*c*cos(a)*.43]}
// ciocca a nastro: points=[[x,y,z,larghezza],...]. flat = spessore/larghezza, ridges = solchi lungo la ciocca, depth = quanto sono profondi, curl=false per ciocche quasi dritte (superficie piu' pulita)
export function strand(points,{flat=.55,ridges=3,depth=.16,n=9,center=[0,.0,-.02],curl=true}={}){
 const m=points.length-1,P=[]
 for(let i=0;i<=n*m;i++){const t=min(i/n,m-1e-6),j=Math.floor(t),f=t-j,g=q=>points[max(0,min(m,q))],[a,b,c,d]=[g(j-1),g(j),g(j+1),g(j+2)]
  P.push([0,1,2,3].map(k=>.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f)))
  P[i][3]=max(.017,P[i][3])}
 const F=P.map((p,i)=>{const a=P[max(0,i-1)],b=P[min(P.length-1,i+1)];let t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...t)||1;t=t.map(v=>v/l)
  let q=[p[0]-center[0],max(0,p[1]-.08)*1.0,p[2]-center[2]],d=q[0]*t[0]+q[1]*t[1]+q[2]*t[2];q=q.map((v,k)=>v-d*t[k]);l=hypot(...q)||1;q=q.map(v=>v/l)
  return [q[0],q[1],q[2],t[1]*q[2]-t[2]*q[1],t[2]*q[0]-t[0]*q[2],t[0]*q[1]-t[1]*q[0]]})
 const N=P.length-1,D=new Float64Array(N),Q=new Float64Array(N),R=new Float64Array(N),lo=[0,1,2].map(c=>min(...P.map(p=>p[c]-p[3]))),hi=[0,1,2].map(c=>max(...P.map(p=>p[c]+p[3])))
 const dirT=(a,b)=>{const t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...t)||1;return t.map(v=>v/l)},T0=dirT(P[0],P[1]),T1=dirT(P[N-1],P[N])
 // distanza dalla sezione ellittica nel punto sq della curva; full = conta anche lo scarto lungo la ciocca
 const at=(x,y,z,sq,g,full)=>{
  const bi=min(N-1,Math.floor(sq)),bt=sq-bi,a=P[bi],b=P[bi+1],A=F[bi],B=F[bi+1],k=(g,h)=>g+(h-g)*bt,w=k(a[3],b[3]),X=x-k(a[0],b[0]),Y=y-k(a[1],b[1]),Z=z-k(a[2],b[2])
  const v=X*k(A[0],B[0])+Y*k(A[1],B[1])+Z*k(A[2],B[2]),u=X*k(A[3],B[3])+Y*k(A[4],B[4])+Z*k(A[5],B[5]),s=full?sqrt(max(0,X*X+Y*Y+Z*Z-u*u-v*v)):max(0,g)
  const h=w*(flat+(1-flat)*max(0,min(1,(.055-w)/.035)))+.002,p=u/w,q=v/h,e=s/w,k0=sqrt(p*p+q*q+e*e),k1=sqrt((p/w)**2+(q/h)**2+(e/w)**2)
  let d=k1<1e-6?-h:k0*(k0-1)/k1
  if(ridges&&v>0&&w>.02)d+=depth*h*min(1,(w-.02)/.03)*(1-abs(cos(ridges*PI*.5*min(1,abs(p)))))*min(1,q*2)
  return d}
 const f=(x,y,z)=>{
  let best=1e9,bi=0,fat=1e9,fi=0
  for(let i=0;i<N;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
   const t=max(0,min(1,((x-a[0])*dx+(y-a[1])*dy+(z-a[2])*dz)/(dx*dx+dy*dy+dz*dz||1e-9))),d=sqrt((x-a[0]-dx*t)**2+(y-a[1]-dy*t)**2+(z-a[2]-dz*t)**2),r=d-a[3]-(b[3]-a[3])*t
   D[i]=d;R[i]=r;Q[i]=i+t;if(d<best){best=d;bi=i}if(r<fat){fat=r;fi=i}}
  // media pesata dei tratti vicini: niente scalini nelle curve
  let sw=0,sq=0;for(let i=max(0,bi-6);i<=min(N-1,bi+6);i++){const k=exp((best-D[i])*90);sw+=k;sq+=k*Q[i]}
  const raw=Q[bi];sq=raw+(sq/sw-raw)*min(1,min(raw,N-raw)/3)
  const g=raw<=0?(P[0][0]-x)*T0[0]+(P[0][1]-y)*T0[1]+(P[0][2]-z)*T0[2]:raw>=N?(x-P[N][0])*T1[0]+(y-P[N][1])*T1[1]+(z-P[N][2])*T1[2]:0,d=at(x,y,z,sq,g)
  if(!curl||abs(fi-bi)<8)return d
  sw=0;sq=0;for(let i=max(0,fi-6);i<=min(N-1,fi+6);i++){const k=exp((fat-R[i])*90);sw+=k;sq+=k*Q[i]}
  return min(d,at(x,y,z,sq/sw,0,true))} // nei riccioli stretti conta anche il tratto piu' grosso, non solo il piu' vicino
 return bound(f,lo,hi)}
// scorciatoia: ciocca data in coordinate del cranio [[az,el,r,larghezza],...]
export const hang=(p,o={})=>strand(p.map(([a,e,r,w])=>[...onHead(a,e,r,o.wide),w]),o)
// fila di ciocche affiancate come tegole: n ciocche fra az a0 e a1, da el 'from' a el 'to', raggio r0->r1.
// wave = gradi di ondulazione, flick = quanto la punta scappa di lato (gradi), hook = gradi di risalita della punta, jit = irregolarita'
export function shingles({a0,a1,n,w,from,to,r0,r1,wave=0,waves=1,flick=10,hook=0,jit=0,seed=1,alt=0,dir=0,out:lift=.09,...o}){
 const R=rand(seed),out=[]
 for(let i=0;i<n;i++){const a=a0+(a1-a0)*(n>1?i/(n-1):.5),J=()=>(R()*2-1)*jit,to2=to+J()*1.2,wi=w*(1+J()*.012),d=dir||(alt?(i%2?1:-1):(a<180?-1:1)),p=[],K=wave?7:4,j=J()*.6
  for(let k=0;k<=K;k++){const t=k/K,q=t*waves*2*PI;p.push([a+j*t+sin(q)*wave,from+(to2-from)*t,r0+(r1-r0)*pow(t,.55)+(wave?cos(q)*.02:0),wi*(k===0?.7:t>.7?1-(t-.7)*1.3:1)])}
  p.push([a+j+d*flick*.7,to2-(hook?3:7),r1+lift*.55,wi*.34]);p.push([a+j+d*flick*1.35,to2-7+hook,r1+lift,.013]);out.push(hang(p,{n:wave?5:6,...o}))}
 return out}
// colore capelli: radici e solchi scuri, punte e creste piu' chiare. lit = quanto schiarisce
export const hairColor=(hex,{lit=.35,deep=.68,r0=.44,r1=.66}={})=>{const c=rgb(hex),d=c.map(v=>v*deep),l=c.map((v,i)=>v*(1+lit*(1.5-i*.25))+.01*lit)
 return (x,y,z)=>{const t=max(0,min(1,(hypot(x,max(0,y-.08),z+.02)-r0)/(r1-r0)));return t<.5?lerp3(d,c,t*2):lerp3(c,l,t*2-1)}}
// numeri casuali ripetibili
export const rand=s=>()=>((s=Math.imul(s^s>>>15,2246822519)+0x9E3779B9|0)>>>0)/4294967296
