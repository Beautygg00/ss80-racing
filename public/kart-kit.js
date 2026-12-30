// KART / ATTREZZI: costruttori di geometria e raccoglitore (Kit) che fonde tutto per materiale.
import * as T from 'three'
import {RoundedBoxGeometry} from '/round.js'
import * as S from './sculpt.js'
import {mat} from './look.js'
const {min,max,abs,sin,cos,PI,hypot,sqrt}=Math
export const clamp=(a,b,c)=>a<b?b:a>c?c:a
const V=(x,y,z)=>new T.Vector3(x,y,z)
// --- atlante: una sola texture 2048x1024 per pilota. [x,y,w,h] in pixel ---------------------------
export const ATLAS=[2048,1024]
export const Z={body:[0,0,1024,1024],plate:[1024,0,512,144],round:[1540,0,256,256],side:[1024,148,512,256],bump:[1024,408,512,140],text:[1540,260,508,80],tyre:[1540,344,508,44],
 prop:[1024,552,508,472],prop2:[1540,392,508,316],prop3:[1540,712,508,312],white:[1810,8,230,70],paint:[1810,88,230,70],dark:[1810,168,230,70]}
const mid=z=>[(z[0]+z[2]/2)/ATLAS[0],1-(z[1]+z[3]/2)/ATLAS[1]]
const WHITE=mid(Z.white)
export const toZone=(z,u,v)=>[(z[0]+2+clamp(u,0,1)*(z[2]-4))/ATLAS[0],1-(z[1]+2+(1-clamp(v,0,1))*(z[3]-4))/ATLAS[1]]

// --- Kit ------------------------------------------------------------------------------------------
const lin=new Map(),color=c=>{if(!lin.has(c))lin.set(c,new T.Color(c).toArray());return lin.get(c)}
const M=new T.Matrix4(),N=new T.Matrix3(),Q=new T.Quaternion(),E=new T.Euler(),v=new T.Vector3()
export class Kit{
 constructor(base){this.b={};this.base=base||new T.Matrix4()}
 // far: true = tieni anche nel modello lontano, false = togli. o: p posizione, r rotazione, s scala, m matrice, zone rettangolo dell'atlante per le uv 0..1 del pezzo
 add(kind,geo,col='#ffffff',o={}){
  if(Q0.k<1&&o.far===false)return this
  if(Q0.k<1&&!o.far){if(!geo.boundingBox)geo.computeBoundingBox();const d=geo.boundingBox.getSize(new T.Vector3()).toArray().map((x,i)=>x*abs(Array.isArray(o.s)?o.s[i]:o.s||1)).sort((a,b)=>b-a);if(kind==='glow'?d[0]<.05:d[0]<(Q0.slim?.19:.155)||(d[1]<(Q0.slim?.10:.075)&&d[0]<(Q0.slim?.75:.9)))return this}
  const b=this.b[kind]||(this.b[kind]=[])
  const m=o.m?o.m.clone():new T.Matrix4().compose(V(...(o.p||[0,0,0])),Q.setFromEuler(E.set(...(o.r||[0,0,0]))).clone(),Array.isArray(o.s)?V(...o.s):V(o.s||1,o.s||1,o.s||1))
  b.push({geo,col:color(col),m:this.base.clone().multiply(m),zone:o.zone,bone:this.bone||0,pulse:o.pulse});return this
 }
 pair(kind,geo,col,o={}){ // copia speculare su -X
  this.add(kind,geo,col,o);const m=new T.Matrix4().compose(V(...(o.p||[0,0,0])),Q.setFromEuler(E.set(...(o.r||[0,0,0]))).clone(),Array.isArray(o.s)?V(...o.s):V(o.s||1,o.s||1,o.s||1))
  return this.add(kind,geo,col,{...o,m:new T.Matrix4().makeScale(-1,1,1).multiply(m)})
 }
 sub(x,y,z,rx=0,ry=0,rz=0,s=1){const k=new Kit(this.base.clone().multiply(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(s,s,s))));k.b=this.b;k.bone=this.bone;return k}
 geometry(kinds=Object.keys(this.b).filter(k=>k!=='glass')){
  const L=kinds.flatMap(k=>(this.b[k]||[]).map(e=>({...e,kind:k})));if(!L.length)return null;let nv=0,ni=0
  for(const e of L){nv+=e.geo.attributes.position.count;ni+=e.geo.index?e.geo.index.count:e.geo.attributes.position.count}
  const P=new Float32Array(nv*3),R=new Float32Array(nv*3),C=new Float32Array(nv*3),U=new Float32Array(nv*2),A=new Uint8Array(nv*4),F=new Uint8Array(nv*4),J=new Uint8Array(nv*4),H=new Uint8Array(nv*4),I=new Uint32Array(ni);let o=0,q=0
  for(const {geo,col,m,zone,kind,bone,pulse} of L){
   const gain=GAIN[kind]||1,f=FINISH[kind]||FINISH.plastic,fa=f.slice(0,4).map(v=>Math.round(v*255)),fb=[f[4]*255,f[5]*255,0,0]
   const p=geo.attributes.position.array,n=geo.attributes.normal.array,c=geo.attributes.color?.array,u=geo.attributes.uv?.array,k=p.length/3,e=m.elements,flip=m.determinant()<0
   N.getNormalMatrix(m);const g=N.elements
   for(let i=0;i<k;i++){const a=i*3,b=(o+i)*3,x=p[a],y=p[a+1],z=p[a+2],nx=n[a],ny=n[a+1],nz=n[a+2]
    P[b]=e[0]*x+e[4]*y+e[8]*z+e[12];P[b+1]=e[1]*x+e[5]*y+e[9]*z+e[13];P[b+2]=e[2]*x+e[6]*y+e[10]*z+e[14]
    const X=g[0]*nx+g[3]*ny+g[6]*nz,Y=g[1]*nx+g[4]*ny+g[7]*nz,W=g[2]*nx+g[5]*ny+g[8]*nz,l=hypot(X,Y,W)||1
    R[b]=X/l;R[b+1]=Y/l;R[b+2]=W/l
    for(let j=0;j<3;j++)C[b+j]=col[j]*(c?c[a+j]:1)*gain
    A.set(fa,(o+i)*4);F.set(fb,(o+i)*4);J[(o+i)*4]=bone;H[(o+i)*4]=255;if(pulse)F[(o+i)*4+2]=1+254*clamp(pulse(P[b],P[b+1],P[b+2]),0,1)
    const t=(o+i)*2
    if(geo.userData.atlas){U[t]=u[i*2];U[t+1]=u[i*2+1]}
    else{const w=zone&&u?toZone(zone,u[i*2],u[i*2+1]):WHITE;U[t]=w[0];U[t+1]=w[1]}
   }
   const ix=geo.index?.array,cnt=ix?ix.length:k
   for(let i=0;i<cnt;i+=3){const a=ix?ix[i]:i,b=ix?ix[i+1]:i+1,d=ix?ix[i+2]:i+2;I[q++]=o+a;I[q++]=o+(flip?d:b);I[q++]=o+(flip?b:d)}
   o+=k
  }
  const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('normal',new T.BufferAttribute(R,3));G.setAttribute('color',new T.BufferAttribute(C,3));G.setAttribute('uv',new T.BufferAttribute(U,2));G.setAttribute('aFin',new T.BufferAttribute(A,4,true));G.setAttribute('aLit',new T.BufferAttribute(F,4,true));G.setAttribute('skinIndex',new T.BufferAttribute(J,4));G.setAttribute('skinWeight',new T.BufferAttribute(H,4,true));G.setIndex(new T.BufferAttribute(I,1));return G
 }
}
// Finiture per vertice: [ruvidita', metallo, trasparente, ambiente/2, speculare, luce propria]. Gli stessi valori di look.js,
// ma tutti in UN materiale: vernice, gomma, cromo e led di un kart costano una sola chiamata di disegno.
const FINISH={paint:[.26,0,.55,.5,.15,0],plastic:[.42,0,0,.35,.55,0],leather:[.5,0,0,.30,.8,0],cloth:[.86,0,0,.2,.8,0],rubber:[.86,0,0,.22,.8,0],metal:[.24,1,0,.735,1,0],gold:[.3,.85,0,.70,1,0],eye:[.12,0,1,.42,1,0],glow:[1,0,0,0,0,1]}
const GAIN={paint:.80,plastic:.88} // sotto il sole i colori pieni non devono bruciare
export function kartMaterial(map){
 const m=mat('paint',{vertexColors:true,map,clearcoat:1,specularIntensity:1});if(m.userData.kart)return m
 m.userData.kart=true;const before=m.onBeforeCompile,pulse=m.userData.pulse={value:new T.Vector2()} // x = fase, y = energia 0..1 delle strisce luminose
 m.onBeforeCompile=(s,r)=>{before(s,r);s.uniforms.uPulse=pulse
  s.vertexShader='attribute vec4 aFin;attribute vec4 aLit;varying vec4 vFin;varying vec3 vLit;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vFin=aFin;vLit=aLit.xyz;')
  s.fragmentShader='uniform vec2 uPulse;varying vec4 vFin;varying vec3 vLit;\n'+s.fragmentShader
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=vFin.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vFin.y;')
   .replace('#include <lights_physical_fragment>',T.ShaderChunk.lights_physical_fragment.replace('float specularIntensityFactor = specularIntensity;','float specularIntensityFactor = vLit.x;').replace('material.clearcoat = clearcoat;','material.clearcoat = vFin.z;'))
   .replace('#include <lights_fragment_maps>',T.ShaderChunk.lights_fragment_maps.replace(/getIBL(Irradiance|Radiance)\(([^;]*)\);/g,'getIBL$1($2)*(vFin.w*2.);'))
   .replace('#include <opaque_fragment>','if(vLit.z>0.){float w=.5+.5*sin(vLit.z*22.-uPulse.x);diffuseColor.rgb=mix(diffuseColor.rgb*(.42+.75*w*w),mix(diffuseColor.rgb,vec3(1.),.35+.5*w),uPulse.y);}\noutgoingLight=mix(outgoingLight,diffuseColor.rgb,vLit.y);\n#include <opaque_fragment>')}
 m.customProgramCacheKey=()=>'kart-finiture';return m
}
export const glassMaterial=()=>mat('glass',{vertexColors:true,opacity:.34,depthWrite:false})
const raw=(p,n,u,i,c)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));if(u)g.setAttribute('uv',new T.Float32BufferAttribute(u,2));if(c)g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(i);return g}
export const geo=raw

// --- forme ----------------------------------------------------------------------------------------
export const Q0={k:1,slim:false} // qualita': 1 pieno, .28 lontano (oltre ~25 m)
const seg=(n,lo=6)=>Q0.k<1?max(Math.min(lo,5),Math.round(n*Q0.k)):max(lo,n)
export const rb=(w,h,d,r=.03,s=2)=>Q0.slim&&Q0.k<1?plate([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],d,min(r,w/3,h/3,d/3)):new RoundedBoxGeometry(w,h,d,Q0.k<1||max(w,h,d)<.15?1:s,min(r,w/2-.001,h/2-.001,d/2-.001))
// tubo lungo una curva con estremita' tonde. r numero o funzione t->raggio
export function pipe(pts,r=.05,{n=12,rad=8,cap=true,closed=false}={}){
 if(Q0.k<1){n=closed?pts.length:max(n>2?3:1,Math.round(n*.3));rad=Q0.slim?3:4;cap=cap&&'flat'}else if(Q0.slim)rad=min(rad,7);const R=typeof r==='function'?r:()=>r
 const c=new T.CatmullRomCurve3(pts.map(p=>V(...p)),closed,'centripetal'),F=c.computeFrenetFrames(n,closed),P=[],N=[],I=[],rings=[]
 // frame stabile: evita torsioni sui tratti dritti
 for(let i=0;i<=n;i++){const t=i/n;rings.push([closed&&Q0.k<1?c.getPoint(t):c.getPointAt(t),F.normals[i],F.binormals[i],F.tangents[i],R(t),0])}
 if(cap==='flat'&&!closed){const e=(g,s)=>[g[0].clone().addScaledVector(g[3],g[4]*s*.5),g[1],g[2],g[3],g[4]*.02,s];rings.unshift(e(rings[0],-1));rings.push(e(rings.at(-1),1))}else if(cap&&!closed){const A=rings[0],B=rings[n],C=Q0.k<1||rad<8?[.8]:[.94,.55];rings.unshift(...C.map(s=>{const k=sqrt(1-s*s);return [A[0].clone().addScaledVector(A[3],-A[4]*s*.8),A[1],A[2],A[3],A[4]*k,-s]}));rings.push(...C.slice().reverse().map(s=>{const k=sqrt(1-s*s);return [B[0].clone().addScaledVector(B[3],B[4]*s*.8),B[1],B[2],B[3],B[4]*k,s]}))}
 rings.forEach(([p,a,b,t,q,s])=>{for(let j=0;j<=rad;j++){const w=j/rad*2*PI,x=cos(w),y=sin(w),k=sqrt(1-s*s)
  P.push(p.x+(a.x*x+b.x*y)*q,p.y+(a.y*x+b.y*y)*q,p.z+(a.z*x+b.z*y)*q);N.push((a.x*x+b.x*y)*k+t.x*s,(a.y*x+b.y*y)*k+t.y*s,(a.z*x+b.z*y)*k+t.z*s)}})
 const W=rad+1;for(let i=0;i<rings.length-1;i++)for(let j=0;j<rad;j++){const a=i*W+j,b=a+W;I.push(a,a+1,b,b,a+1,b+1)}
 return raw(P,N,null,I)
}
const rm0=p=>max(...p.map(q=>q[0]))
// tornio attorno a Y. profilo [[r,y,smusso],...] dal basso esterno... gli spigoli vengono arrotondati con normali esatte
export function turn(prof,n=24,arc=2){
 n=Q0.k<1?(Q0.slim?min(n,rm0(prof)<.12?6:9):8):Q0.slim?min(n,22):n;if(Q0.k<1||Q0.slim)arc=1;const L=prof.length,D=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],l=hypot(x,y)||1;return [x/l,y/l,l]},R=[]
 for(let i=0;i<L;i++){const p=prof[i],a=i?D(prof[i-1],p):null,b=i<L-1?D(p,prof[i+1]):null,na=a&&[a[1],-a[0]],nb=b&&[b[1],-b[0]]
  if(!a)R.push([p[0],p[1],...nb]);else if(!b)R.push([p[0],p[1],...na])
  else{const w=min(p[2]??.012,a[2]*.48,b[2]*.48),A=[p[0]-a[0]*w,p[1]-a[1]*w],B=[p[0]+b[0]*w,p[1]+b[1]*w]
   for(let j=0;j<=arc;j++){const t=j/arc,s=1-t,x=s*s*A[0]+2*s*t*p[0]+t*t*B[0],y=s*s*A[1]+2*s*t*p[1]+t*t*B[1],nx=na[0]*s+nb[0]*t,ny=na[1]*s+nb[1]*t,l=hypot(nx,ny)||1;R.push([x,y,nx/l,ny/l])}}}
 const P=[],N=[],U=[],I=[],W=n+1,rm=max(...prof.map(p=>p[0]))
 for(const [r,y,nx,ny] of R)for(let j=0;j<=n;j++){const a=j/n*2*PI,s=sin(a),c=cos(a);P.push(r*s,y,r*c);N.push(nx*s,ny,nx*c);U.push(.5+r*s/rm/2,.5-r*c/rm/2)}
 for(let i=0;i<R.length-1;i++)for(let j=0;j<n;j++){const a=i*W+j,b=a+W;I.push(a,a+1,b,b,a+1,b+1)}
 return raw(P,N,U,I)
}
export const cyl=(r,h,b=.015,n=24)=>turn([[0,-h/2],[r,-h/2,b],[r,h/2,b],[0,h/2]],n)
export const ball=(r,n=16)=>new T.SphereGeometry(r,seg(n,8),seg(Math.round(n*.7),5))
export const ring=(R,r,n=28,m=8)=>new T.TorusGeometry(R,r,Q0.k<1?(Q0.slim?3:4):m,Q0.k<1?11:n)
// piastra da contorno convesso, bordo smussato, uv 0..1 piane. Fronte +Z
export function plate(out,d=.05,b=.014){
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const [x,y] of out){x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y)}
 const n=out.length,cx=(x0+x1)/2,cy=(y0+y1)/2,nor=out.map((p,i)=>{const a=out[(i+n-1)%n],c=out[(i+1)%n],x=c[1]-a[1],y=a[0]-c[0],l=hypot(x,y)||1;return [x/l,y/l]}),P=[],N=[],U=[],I=[]
 const lay=[[b,-d/2,0,-1],[b*.3,-d/2+b*.3,.7,-.7],[0,-d/2+b,1,0],[0,d/2-b,1,0],[b*.3,d/2-b*.3,.7,.7],[b,d/2,0,1]];if(Q0.slim&&Q0.k<1){lay.splice(4,1);lay.splice(1,1)}
 const put=(x,y,z,nx,ny,nz)=>{P.push(x,y,z);N.push(nx,ny,nz);U.push((x-x0)/(x1-x0),(y-y0)/(y1-y0));return P.length/3-1}
 for(const [i,z,s,c] of lay)out.forEach(([x,y],j)=>put(x-nor[j][0]*i,y-nor[j][1]*i,z,nor[j][0]*s,nor[j][1]*s,c))
 for(let l=0;l<lay.length-1;l++)for(let j=0;j<n;j++){const a=l*n+j,e=l*n+(j+1)%n;I.push(a,e,a+n,a+n,e,e+n)}
 const f=put(cx,cy,d/2,0,0,1),k=put(cx,cy,-d/2,0,0,-1),t=(lay.length-1)*n
 for(let j=0;j<n;j++){I.push(f,t+j,t+(j+1)%n);I.push(k,(j+1)%n,j)}
 return raw(P,N,U,I)
}
export const rrect=(w,h,r=.05,n=4)=>{const o=[];if(Q0.k<1)n=1;r=min(r,w/2,h/2);[[1,-1,-PI/2],[1,1,0],[-1,1,PI/2],[-1,-1,PI]].forEach(([x,y,a])=>{for(let i=0;i<=n;i++){const t=a+i/n*PI/2;o.push([x*(w/2-r)+cos(t)*r,y*(h/2-r)+sin(t)*r])}});return o}
export const circle=(r,n=28)=>Array.from({length:Q0.k<1?9:n},(_,i)=>{const t=i/(Q0.k<1?9:n)*2*PI;return [cos(t)*r,sin(t)*r]})
// lamiera ad arco attorno a un asse X: sezione [x,raggio] chiusa, da a0 ad a1 (0 = in alto, + = avanti)
export function arcSweep(sec,yc,zc,a0,a1,n=18){
 if(Q0.k<1)n=5;const m=sec.length,P=[],N=[],I=[],cx=sec.reduce((s,p)=>s+p[0],0)/m,cr=sec.reduce((s,p)=>s+p[1],0)/m,L=[]
 const b=.022/cr;L.push([a0,.62,-1],[a0+b*.35,.88,-.6]);for(let i=0;i<=n;i++)L.push([a0+b+(a1-a0-2*b)*i/n,1,0]);L.push([a1-b*.35,.88,.6],[a1,.62,1])
 const th=max(...sec.map(p=>p[1]))-min(...sec.map(p=>p[1]))
 const nr=sec.map((p,i)=>{const a=sec[(i+m-1)%m],c=sec[(i+1)%m],x=c[1]-a[1],y=a[0]-c[0],l=hypot(x,y)||1;return [x/l,y/l]})
 const put=(x,r,a,nx,nq,na)=>{P.push(x,yc+cos(a)*r,zc+sin(a)*r);N.push(nx,cos(a)*nq-sin(a)*na,sin(a)*nq+cos(a)*na);return P.length/3-1}
 for(const [a,s,e] of L)sec.forEach(([x,r],i)=>{const k=sqrt(1-e*e);put(x-Math.sign(x-cx)*(1-s)*th*.5,cr+(r-cr)*s,a,nr[i][0]*k,nr[i][1]*k,e)})
 for(let l=0;l<L.length-1;l++)for(let i=0;i<m;i++){const a=l*m+i,c=l*m+(i+1)%m;I.push(a,c,a+m,c,c+m,a+m)}
 const s=put(cx,cr,a0,0,0,-1),e=put(cx,cr,a1,0,0,1),o=(L.length-1)*m;for(let i=0;i<m;i++){I.push(s,(i+1)%m,i);I.push(e,o+i,o+(i+1)%m)}
 return raw(P,N,null,I)
}
// bordo di un passaruota: punti dove il cilindro (yc,zc,R) incontra la scultura f, dal lato indicato
export const archEdge=(f,yc,zc,R,a0,a1,from,dir,n=26)=>{const o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,low=abs(a)>PI/2,y=low?yc-(abs(a)-PI/2)*R:yc+cos(a)*R,z=low?zc+Math.sign(a)*R:zc+sin(a)*R;let x=from,hit=false;for(let j=0;j<90;j++){const d=f(x,y,z);if(d<.0015){hit=true;break}x+=dir*max(.0015,d*.7);if(abs(x-from)>.6)break}if(hit)o.push([x,y,z])}return o}
// fodera del passaruota: striscia fra il bordo esterno e quello interno, guarda verso la ruota
export function liner(A,B,yc,zc){const P=[],N=[],I=[],n=min(A.length,B.length);for(let i=0;i<n;i++)for(const [x,y,z] of [A[i],B[i]]){const l=hypot(max(y-yc,0),z-zc)||1;P.push(x,y,z);N.push(0,-max(y-yc,0)/l,-(z-zc)/l)}
 for(let i=0;i<n-1;i++){const a=i*2;I.push(a,a+2,a+1,a+1,a+2,a+3,a,a+1,a+2,a+1,a+3,a+2)}return raw(P,N,null,I)}
export const spring=(a,b,R=.07,r=.018,turns=6)=>{if(Q0.k<1)return pipe([a,b],R*.9,{n:1}) // molla elicoidale fra due punti
 const A=V(...a),B=V(...b),t=B.clone().sub(A),L=t.length();t.normalize();const u=V(0,0,1).cross(t).normalize(),w=t.clone().cross(u),p=[],n=turns*8
 for(let i=0;i<=n;i++){const k=i/n,q=k*turns*2*PI,c=A.clone().addScaledVector(t,L*k).addScaledVector(u,cos(q)*R).addScaledVector(w,sin(q)*R);p.push([c.x,c.y,c.z])}
 return pipe(p,r,{n:turns*(Q0.k<1?12:10),rad:Q0.k<1?6:6,cap:false})
}
export const bolt=(r=.035)=>turn([[0,-.01],[r*1.35,-.01,.004],[r*1.35,r*.25,.006],[r*.95,r*.35,.003],[r*.85,r*.9,.012],[0,r*1.05]],10,2)

// --- sculture ------------------------------------------------------------------------------------
// loft: sezioni a superellisse lungo Z. stazioni [z, mezza larghezza, y centro, altezza sopra, altezza sotto]
export function loft(st,n=2.6,{x=0,end=.12,path}={}){
 st=st.slice().sort((a,b)=>a[0]-b[0]);const z0=st[0][0],z1=st.at(-1)[0],K=256,tab=new Float32Array((K+1)*5)
 for(let i=0;i<=K;i++){const z=z0+(z1-z0)*i/K;let j=0;while(j<st.length-2&&st[j+1][0]<z)j++
  const p=st[max(0,j-1)],a=st[j],b=st[j+1],q=st[min(st.length-1,j+2)],h=b[0]-a[0],t=(z-a[0])/h
  for(let c=1;c<5;c++){const da=(b[c]-p[c])/(b[0]-p[0])*h,db=(q[c]-a[c])/(q[0]-a[0])*h,t2=t*t,t3=t2*t;tab[i*5+c-1]=(2*t3-3*t2+1)*a[c]+(t3-2*t2+t)*da+(-2*t3+3*t2)*b[c]+(t3-t2)*db}
  tab[i*5+4]=path?path(z):x}
 const f=(X,y,z)=>{const q=clamp((z-z0)/(z1-z0),0,1)*K,i=min(K-1,q|0),t=q-i,o=i*5,L=c=>tab[o+c]+(tab[o+5+c]-tab[o+c])*t
  const W=L(0),dy=y-L(1),H=dy>0?L(2):L(3),k=((abs(X-L(4))/W)**n+(abs(dy)/H)**n)**(1/n);return (k-1)*min(W,H)}
 const m=(z0+z1)/2,H=(z1-z0)/2
 return end?S.inter(f,(X,y,z)=>abs(z-m)-H,end):f
}
const cache=new Map()
export const once=(key,make)=>{key+=Q0.k+(Q0.slim?'s':'');if(!cache.has(key))cache.set(key,make());return cache.get(key)}
// scolpisce una volta sola. uv: null | {zone,fn(x,y,z,nx,ny,nz)->[u,v] 0..1} ; occlusione cotta nel colore
export function sculpt(key,make){return once('S'+key,()=>{
 const {f,box,h=.034,uv,shade,ao=.62,clip}=make(),lo=Q0.k<1
 const d=S.mesh(f,box,lo?h*(Q0.slim?2.6:3.4):h,{project:lo?1:2,uv:uv&&((...a)=>{const r=uv.fn(...a);return r?toZone(uv.zone,...r):mid(Z[r===0?'dark':'paint'])}),color:(x,y,z,a,b,c)=>{
  let o=0;for(const [s,w] of [[.07,1],[.18,.6]])o+=max(0,s-f(x+a*s,y+b*s,z+c*s))/s*w
  let k=1-ao*min(1,o*.62);k*=.8+.2*clamp((b+1)*.8+(y-.2),0,1)
  const t=shade?shade(x,y,z,a,b,c):null;return t?[t[0]*k,t[1]*k,t[2]*k]:[k,k,k]}})
 let {position:P,normal:R,color:C,uv:U,index:I}=d
 if(clip){ // taglio netto: i triangoli vengono divisi lungo la curva clip=0 (si tiene clip>0). Bordo pulito, niente seghettature
  const p=[...P],r=[...R],c=[...C],ix=[],g=[],memo=new Map();for(let i=0;i<p.length;i+=3)g.push(clip(p[i],p[i+1],p[i+2]))
  const mix=(a,b)=>{const key=a<b?a+'_'+b:b+'_'+a;if(memo.has(key))return memo.get(key);let l=0,u=1;const at=t=>[0,1,2].map(k=>p[a*3+k]+(p[b*3+k]-p[a*3+k])*t),sa=g[a]>0;for(let i=0;i<9;i++){const m=(l+u)/2;clip(...at(m))>0===sa?l=m:u=m}
   const n=p.length/3;p.push(...at(l));for(const A of [r,c])A.push(...[0,1,2].map(k=>A[a*3+k]+(A[b*3+k]-A[a*3+k])*l));memo.set(key,n);return n}
  for(let i=0;i<I.length;i+=3){const t=[I[i],I[i+1],I[i+2]],o=[];for(let j=0;j<3;j++){const a=t[j],b=t[(j+1)%3];if(g[a]>0)o.push(a);if(g[a]>0!==g[b]>0)o.push(mix(a,b))}
   for(let j=2;j<o.length;j++)ix.push(o[0],o[j-1],o[j])}
  P=new Float32Array(p);R=new Float32Array(r);C=new Float32Array(c);I=new Uint32Array(ix)
 }
 if(U){ // triangoli a cavallo della giuntura: tinta unita, niente sbavature
  const p=[...P],r=[...R],c=[...C],u=[...U],ix=[...I],pt=mid(Z.paint),dk=mid(Z.dark);let extra=false
  for(let i=0;i<ix.length;i+=3){const a=[ix[i],ix[i+1],ix[i+2]],us=a.map(q=>u[q*2]),vs=a.map(q=>u[q*2+1])
   if(max(...us)-min(...us)>.07||max(...vs)-min(...vs)>.14){extra=true;const s=a.some(q=>abs(u[q*2]-dk[0])<1e-4&&abs(u[q*2+1]-dk[1])<1e-4)?dk:pt;a.forEach((q,j)=>{ix[i+j]=p.length/3;p.push(p[q*3],p[q*3+1],p[q*3+2]);r.push(r[q*3],r[q*3+1],r[q*3+2]);c.push(c[q*3],c[q*3+1],c[q*3+2]);u.push(...s)})}}
  if(extra){P=new Float32Array(p);R=new Float32Array(r);C=new Float32Array(c);U=new Float32Array(u);I=new Uint32Array(ix)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(R,3));g.setAttribute('color',new T.BufferAttribute(C,3));if(U)g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(new T.BufferAttribute(I,1));g.userData.atlas=!!U;g.userData.f=f
 return g
})}
// appoggia punti sulla superficie di una scultura (guarnizioni, cromature, cornici: mai sospese)
export const snap=(f,pts,off=0)=>pts.map(p=>{let [x,y,z]=p;const e=.004;for(let i=0;i<14;i++){const d=f(x,y,z)-off,a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e),l=hypot(a,b,c)||1;if(abs(d)<.0005)break;x-=a/l*d*.9;y-=b/l*d*.9;z-=c/l*d*.9}return [x,y,z]})
export const dense=(pts,n=48)=>new T.CatmullRomCurve3(pts.map(p=>V(...p)),false,'centripetal').getSpacedPoints(n).map(p=>[p.x,p.y,p.z])
// bordo dell'abitacolo: superellisse in pianta calata dall'alto sulla carrozzeria
export const rimPath=(f,cz,rx,rz,n=2.6,K=36,off=0)=>Array.from({length:K},(_,i)=>{const t=i/K*2*PI,c=cos(t),s=sin(t),x=Math.sign(c)*abs(c)**(2/n)*rx,z=cz+Math.sign(s)*abs(s)**(2/n)*rz;let y=1.6;for(let j=0;j<80;j++){const d=f(x,y,z);if(d<.001)break;y-=max(.001,d*.7)}return [x,y+off,z]})
export const well=(cz,rx,rz,y0,n=2.6)=>(x,y,z)=>max((((abs(x)/rx)**n+(abs(z-cz)/rz)**n)**(1/n)-1)*min(rx,rz),y0-y)
// SVOLGIMENTO: la carrozzeria viene "aperta" come un foglio in metri: u = distanza dalla mezzeria, s = strada lungo il profilo
export function unwrap(f,z0,z1,{U=1.5,inside}={}){
 const K=200,top=[],S_=[];let s=0
 for(let i=0;i<=K;i++){const z=z1+(z0-z1)*i/K;let y=2;for(let j=0;j<60;j++){const d=f(0,y,z);if(d<.0008)break;y-=max(d*.8,.0008);if(y<0)break}top.push(y)
  if(i)s+=min(.12,hypot((z0-z1)/K,top[i]-top[i-1]));S_.push(s)}
 const at=(A,z)=>{const q=clamp((z-z1)/(z0-z1),0,1)*K,i=min(K-1,q|0);return A[i]+(A[i+1]-A[i])*(q-i)}
 const L=s+.06
 return {L,U,s:z=>at(S_,z),top:z=>at(top,z),
  uv:{zone:Z.body,fn:(x,y,z)=>{if(inside&&inside(x,y,z)<.004)return 0;const u=abs(x)+max(0,at(top,z)-y);return [.5+(x<0?-u:u)/(2*U),(at(S_,z)+.03)/L]}},
  // pittore in metri: x = verso la sinistra del pilota, y = -s (muso in basso nel foglio)
  paint(a,fn){const [X,Y,W,H]=Z.body;a.save();a.beginPath();a.rect(X,Y,W,H);a.clip();a.translate(X+W/2,Y+H-.03/L*H);a.scale(W/(2*U),H/L)
   fn({a,s:z=>at(S_,z),top:z=>at(top,z),
    top_(z,x,g){a.save();a.translate(x,-at(S_,z));g(a);a.restore()}, // scritta leggibile da davanti
    side(sg,z,y,g){a.save();a.translate(sg*(abs(this.w||0)+at(top,z)-y),-at(S_,z));a.rotate(sg>0?-PI/2:PI/2);g(a);a.restore()}, // leggibile di fianco
    band(z,w,c){a.fillStyle=c;a.fillRect(-U,-at(S_,z)-w/2,2*U,w)},
    stripe(pts,c){a.fillStyle=c;a.beginPath();pts.forEach(([z,x])=>a.lineTo(x,-at(S_,z)));a.closePath();a.fill()},
    line(pts,c='#0008',w=.012){a.strokeStyle=c;a.lineWidth=w;a.lineJoin=a.lineCap='round';a.beginPath();pts.forEach(([z,x])=>a.lineTo(x,-at(S_,z)));a.stroke()}
   });a.restore()}}
}
export {S,T,V}
