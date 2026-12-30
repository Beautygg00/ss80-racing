// SCULPT: modellazione organica in codice puro (niente Blender, niente three qui dentro: gira anche in Node).
// Ogni forma e' una funzione distanza f(x,y,z) -> metri dalla superficie (negativa = dentro).
// Si combinano con unioni morbide e poi mesh() le trasforma in triangoli lisci con normali esatte.
const {min,max,abs,sqrt,hypot,sin,cos,floor,exp,PI}=Math
const clamp=(a,b,c)=>a<b?b:a>c?c:a

// --- primitive -------------------------------------------------------------
export const sphere=(x,y,z,r)=>(a,b,c)=>sqrt((a-x)**2+(b-y)**2+(c-z)**2)-r
export const ellipsoid=(x,y,z,rx,ry,rz)=>{const m=min(rx,ry,rz);return (a,b,c)=>{
 const p=(a-x)/rx,q=(b-y)/ry,r=(c-z)/rz,k0=sqrt(p*p+q*q+r*r)
 if(k0<1e-6)return -m
 const u=p/rx,v=q/ry,w=r/rz,k1=sqrt(u*u+v*v+w*w)
 return k0*(k0-1)/k1}}
// capsula conica dal punto a (raggio ra) al punto b (raggio rb)
export const cone=(ax,ay,az,ra,bx,by,bz,rb=ra)=>{const dx=bx-ax,dy=by-ay,dz=bz-az,dd=dx*dx+dy*dy+dz*dz||1e-9;return (a,b,c)=>{
 const px=a-ax,py=b-ay,pz=c-az,t=clamp((px*dx+py*dy+pz*dz)/dd,0,1),x=px-dx*t,y=py-dy*t,z=pz-dz*t
 return sqrt(x*x+y*y+z*z)-(ra+(rb-ra)*t)}}
// scatola con spigoli arrotondati (w,h,d = dimensioni totali, r = raggio)
export const rbox=(x,y,z,w,h,d,r)=>{w=w/2-r;h=h/2-r;d=d/2-r;return (a,b,c)=>{
 const p=abs(a-x)-w,q=abs(b-y)-h,s=abs(c-z)-d,i=max(p,0),j=max(q,0),k=max(s,0)
 return sqrt(i*i+j*j+k*k)+min(max(p,q,s),0)-r}}
export const torus=(x,y,z,R,r,axis='y')=>(a,b,c)=>{a-=x;b-=y;c-=z
 const [u,v,w]=axis==='y'?[a,c,b]:axis==='x'?[b,c,a]:[a,b,c]
 return hypot(hypot(u,v)-R,w)-r}
// cilindro con bordi arrotondati, asse x|y|z, h = altezza totale
export const rcyl=(x,y,z,R,h,r,axis='y')=>(a,b,c)=>{a-=x;b-=y;c-=z
 const [u,v,w]=axis==='y'?[a,c,b]:axis==='x'?[b,c,a]:[a,b,c]
 const p=hypot(u,v)-R+r,q=abs(w)-h/2+r
 return min(max(p,q),0)+hypot(max(p,0),max(q,0))-r}
// tubo lungo una spline: points=[[x,y,z,r],...]; ideale per ciocche, sopracciglia, maniche
export const tube=(points,n=8,k=0)=>{
 const P=[],m=points.length-1
 for(let i=0;i<=n*m;i++){const t=min(i/n,m-1e-6),j=floor(t),f=t-j,g=q=>points[clamp(q,0,m)],[p0,p1,p2,p3]=[g(j-1),g(j),g(j+1),g(j+2)]
  P.push([0,1,2,3].map(c=>.5*(2*p1[c]+(p2[c]-p0[c])*f+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*f*f+(3*p1[c]-p0[c]-3*p2[c]+p3[c])*f*f*f)))}
 const cs=[];for(let i=1;i<P.length;i++)cs.push(cone(...P[i-1],...P[i]))
 const lo=[0,1,2].map(c=>min(...P.map(p=>p[c]-p[3]))),hi=[0,1,2].map(c=>max(...P.map(p=>p[c]+p[3])))
 return bound(k?smooth(k,...cs):union(...cs),lo,hi)}
// scorciatoia di velocita': fuori dal box restituisce la distanza dal box
export const bound=(f,lo,hi,pad=.12)=>(a,b,c)=>{
 const x=max(lo[0]-a,0,a-hi[0]),y=max(lo[1]-b,0,b-hi[1]),z=max(lo[2]-c,0,c-hi[2]),d=x*x+y*y+z*z
 return d>pad*pad?sqrt(d)+.01:f(a,b,c)}

// --- operazioni ------------------------------------------------------------
export const union=(...f)=>(x,y,z)=>{let d=1e9;for(const g of f){const e=g(x,y,z);if(e<d)d=e}return d}
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25}
export const smooth=(k,...f)=>(x,y,z)=>{let d=f[0](x,y,z);for(let i=1;i<f.length;i++)d=smin(d,f[i](x,y,z),k);return d}
export const cut=(f,g,k=.001)=>(x,y,z)=>-smin(-f(x,y,z),g(x,y,z),k) // f meno g
export const inter=(f,g,k=.001)=>(x,y,z)=>-smin(-f(x,y,z),-g(x,y,z),k)
export const grow=(f,r)=>(x,y,z)=>f(x,y,z)-r
export const shellOf=(f,t)=>(x,y,z)=>abs(f(x,y,z))-t
export const mirror=f=>(x,y,z)=>f(abs(x),y,z)              // simmetria destra/sinistra (scolpisci il lato x>0)
export const move=(f,x,y,z)=>(a,b,c)=>f(a-x,b-y,c-z)
export const rotX=(f,t)=>{const s=sin(t),k=cos(t);return (x,y,z)=>f(x,k*y+s*z,-s*y+k*z)}
export const rotY=(f,t)=>{const s=sin(t),k=cos(t);return (x,y,z)=>f(k*x-s*z,y,s*x+k*z)}
export const rotZ=(f,t)=>{const s=sin(t),k=cos(t);return (x,y,z)=>f(k*x+s*y,-s*x+k*y,z)}
export const stretch=(f,sx,sy,sz)=>{const m=min(sx,sy,sz);return (x,y,z)=>f(x/sx,y/sy,z/sz)*m}
export const plane=(nx,ny,nz,d)=>{const l=hypot(nx,ny,nz);return (x,y,z)=>(x*nx+y*ny+z*nz)/l-d} // semispazio n.p<d
export const ripple=(f,g)=>(x,y,z)=>f(x,y,z)+g(x,y,z)       // rilievo: g piccolo (pieghe, cuciture)

// --- da funzione a triangoli (surface nets a blocchi) -------------------------
// box=[x0,y0,z0,x1,y1,z1]; h=passo griglia. color(x,y,z,nx,ny,nz)->[r,g,b] 0..1 lineari; uv(...)->[u,v]
export function mesh(f,box,h,{color,uv,project=2}={}){
 const [x0,y0,z0]=box,B=8,nx=Math.ceil((box[3]-x0)/h/B)*B,ny=Math.ceil((box[4]-y0)/h/B)*B,nz=Math.ceil((box[5]-z0)/h/B)*B
 const X=nx+1,Y=ny+1,D=new Float32Array(X*Y*(nz+1)).fill(1),R=h*B*.87*1.35
 const live=[]
 for(let k=0;k<nz;k+=B)for(let j=0;j<ny;j+=B)for(let i=0;i<nx;i+=B){
  const d=f(x0+(i+B/2)*h,y0+(j+B/2)*h,z0+(k+B/2)*h)
  if(abs(d)>R){if(d<0)for(let c=k;c<=k+B;c++)for(let b=j;b<=j+B;b++)for(let a=i;a<=i+B;a++){const q=a+X*(b+Y*c);if(D[q]===1)D[q]=-1}}
  else live.push([i,j,k])
 }
 const seen=new Uint8Array(D.length)
 for(const [i,j,k] of live)for(let c=k;c<=k+B;c++)for(let b=j;b<=j+B;b++)for(let a=i;a<=i+B;a++){
  const q=a+X*(b+Y*c);if(!seen[q]){seen[q]=1;D[q]=f(x0+a*h,y0+b*h,z0+c*h)}}
 const id=new Int32Array(D.length).fill(-1),pos=[],ix=[]
 for(const [bi,bj,bk] of live)for(let k=bk;k<bk+B;k++)for(let j=bj;j<bj+B;j++)for(let i=bi;i<bi+B;i++){
  const q=i+X*(j+Y*k);let n=0,sx=0,sy=0,sz=0
  const v=[D[q],D[q+1],D[q+X],D[q+X+1],D[q+X*Y],D[q+X*Y+1],D[q+X*Y+X],D[q+X*Y+X+1]]
  let neg=0;for(const e of v)if(e<0)neg++
  if(!neg||neg===8)continue
  for(const [a,b] of EDGES)if(v[a]<0!==v[b]<0){const t=v[a]/(v[a]-v[b]);n++
   sx+=(a&1)+((b&1)-(a&1))*t;sy+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;sz+=(a>>2)+((b>>2)-(a>>2))*t}
  id[q]=pos.length/3;pos.push(x0+(i+sx/n)*h,y0+(j+sy/n)*h,z0+(k+sz/n)*h)
 }
 const quad=(a,b,c,d,flip)=>{if(a<0||b<0||c<0||d<0)return;flip?ix.push(a,c,b,a,d,c):ix.push(a,b,c,a,c,d)}
 for(const [bi,bj,bk] of live)for(let k=bk;k<bk+B;k++)for(let j=bj;j<bj+B;j++)for(let i=bi;i<bi+B;i++){
  const q=i+X*(j+Y*k),s=D[q]<0
  if(j&&k&&s!==D[q+1]<0)quad(id[q],id[q-X],id[q-X-X*Y],id[q-X*Y],!s)
  if(i&&k&&s!==D[q+X]<0)quad(id[q],id[q-X*Y],id[q-X*Y-1],id[q-1],!s)
  if(i&&j&&s!==D[q+X*Y]<0)quad(id[q],id[q-1],id[q-1-X],id[q-X],!s)
 }
 const n=pos.length/3,nor=new Float32Array(n*3),e=h*.5,col=color&&new Float32Array(n*3),tex=uv&&new Float32Array(n*2)
 for(let i=0;i<n;i++){
  let x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],a,b,c
  for(let s=0;s<=project;s++){
   a=f(x+e,y,z)-f(x-e,y,z);b=f(x,y+e,z)-f(x,y-e,z);c=f(x,y,z+e)-f(x,y,z-e);const l=hypot(a,b,c)||1;a/=l;b/=l;c/=l
   if(s<project){const d=clamp(f(x,y,z),-h*.5,h*.5);x-=a*d;y-=b*d;z-=c*d}
  }
  pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;nor[i*3]=a;nor[i*3+1]=b;nor[i*3+2]=c
  if(col)col.set(color(x,y,z,a,b,c),i*3);if(tex)tex.set(uv(x,y,z,a,b,c),i*2)
 }
 return {position:new Float32Array(pos),normal:nor,color:col,uv:tex,index:new Uint32Array(ix)}
}
const EDGES=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]]
// colore sRGB '#rrggbb' o 0xrrggbb -> lineare, per i colori vertice
export const rgb=h=>{const n=typeof h==='string'?parseInt(h.slice(1),16):h;return [n>>16,n>>8&255,n&255].map(v=>{v/=255;return v<.04045?v/12.92:((v+.055)/1.055)**2.4})}
export const lerp3=(a,b,t)=>{t=clamp(t,0,1);return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
// macchia morbida centrata in c con raggi r: 1 al centro, 0 fuori. Per guance rosse, barba corta, ombre
export const blob=(x,y,z,cx,cy,cz,rx,ry,rz)=>exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2+((z-cz)/rz)**2))
