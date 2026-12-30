// TERRENO: la citta' viene costruita piana, poi tutto (strada, muri, case, piazze) si alza insieme seguendo l'altezza della pista.
// createTerrain(track,city) -> { at(x,z) altezza, mesh(mat) suolo ondulato attorno alle salite, inWater(x,z) }
import * as T from 'three'
const {min,max,floor,ceil,hypot,abs}=Math,mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
const NEAR=20,FAR=78,CELL=3
export function createTerrain(track,city){
 const S=track.segments,H=s=>track.baseHeightAt(s);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9
 for(const p of S){x0=min(x0,p.x);x1=max(x1,p.x);z0=min(z0,p.z);z1=max(z1,p.z)}
 x0-=FAR+6;z0-=FAR+6;x1+=FAR+6;z1+=FAR+6
 const W=ceil((x1-x0)/CELL)+1,Z=ceil((z1-z0)/CELL)+1,near=new Int32Array(W*Z).fill(-1),dist=new Float32Array(W*Z).fill(1e9),r=ceil(FAR/CELL)+1
 S.forEach((p,i)=>{const cx=floor((p.x-x0)/CELL),cz=floor((p.z-z0)/CELL)
  for(let b=max(0,cz-r);b<=min(Z-1,cz+r);b++)for(let a=max(0,cx-r);a<=min(W-1,cx+r);a++){const d=(x0+a*CELL-p.x)**2+(z0+b*CELL-p.z)**2,k=b*W+a;if(d<dist[k]){dist[k]=d;near[k]=i}}})
 // altezza grezza = quella della strada piu' vicina, poi sfumata: lontano dalla pista il terreno torna in piano
 let h=new Float32Array(W*Z);for(let k=0;k<h.length;k++)h[k]=near[k]<0?0:H(S[near[k]].s)*(1-smooth(NEAR+8,FAR,Math.sqrt(dist[k])))
 for(let n=0;n<10;n++){const q=h.slice();for(let b=1;b<Z-1;b++)for(let a=1;a<W-1;a++){const k=b*W+a;q[k]=(h[k]*2+h[k-1]+h[k+1]+h[k-W]+h[k+W])/6}h=q}
 const N=S.length
 function at(x,z){
  const u=(x-x0)/CELL,v=(z-z0)/CELL,a=floor(u),b=floor(v);if(a<0||b<0||a>=W-1||b>=Z-1)return 0
  const k=b*W+a,fx=u-a,fz=v-b,soft=mix(mix(h[k],h[k+1],fx),mix(h[k+W],h[k+W+1],fx),fz)
  const i=near[k];if(i<0)return soft
  let best=1e9,s=0,w=5;for(let j=i-4;j<=i+4;j++){const p=S[(j+N)%N],dx=x-p.x,dz=z-p.z,t=min(p.len,max(0,dx*p.dx+dz*p.dz)),d=(dx-t*p.dx)**2+(dz-t*p.dz)**2;if(d<best){best=d;s=p.s+t;w=p.w}}
  const d=Math.sqrt(best);return d>w+NEAR?soft:mix(H(s),soft,smooth(w+3,w+NEAR,d))
 }
 // strada libera: chi invade la carreggiata viene spinto al bordo. side = lato dell'oggetto (+1 destra)
 function road(x,z){const a=floor((x-x0)/CELL),b=floor((z-z0)/CELL);if(a<0||b<0||a>=W||b>=Z)return null;const i=near[b*W+a];if(i<0||dist[b*W+a]>400)return null
  let best=1e9,o=null;for(let j=i-5;j<=i+5;j++){const p=S[(j+N)%N],dx=x-p.x,dz=z-p.z,t=min(p.len,max(0,dx*p.dx+dz*p.dz)),d=(dx-t*p.dx)**2+(dz-t*p.dz)**2;if(d<best){best=d;o=o||{};o.i=(j+N)%N;o.s=p.s+t;o.w=mix(p.w,p.w2,t/p.len);o.d=dz*p.dx-dx*p.dz>0?Math.sqrt(d):-Math.sqrt(d);o.px=p.x+t*p.dx;o.pz=p.z+t*p.dz;o.nx=-p.dz;o.nz=p.dx}}return o}
 function push(v,side,m=.25){let hit=false
  for(let k=0;k<30;k++){const o=road(v[0],v[2]);if(!o||o.d*side>=o.w+m-.01)break;hit=true
   if(k<2){v[0]=o.px+o.nx*side*(o.w+m);v[2]=o.pz+o.nz*side*(o.w+m)}
   else{let x=0,z=0;for(let j=-14;j<=14;j++){const p=S[(o.i+j+N)%N];x-=p.dz;z+=p.dx}const l=hypot(x,z)||1;v[0]+=x/l*side*.8;v[2]+=z/l*side*.8}} // interno di un tornante: si esce lungo la bisettrice
  return hit}
 const wet=[city.water,...(city.canals||[])].filter(p=>p?.length>2).map(p=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const [x,z] of p){a=min(a,x);b=max(b,x);c=min(c,z);d=max(d,z)}return{p,a,b,c,d}})
 const inWater=(x,z)=>wet.some(({p,a,b,c,d})=>{if(x<a||x>b||z<c||z>d)return false;let o=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])o=!o;return o})
 function mesh(mat,uvScale=9.5,skirtMat=mat){
  const g=new T.Group(),pos=[],uv=[],ix=[],id=new Map(),put=(a,b)=>{const k=b*W+a;let i=id.get(k);if(i===undefined){i=pos.length/3;id.set(k,i);const x=x0+a*CELL,z=z0+b*CELL,y=at(x,z),o=road(x,z);pos.push(x,y>.02?y-(o&&Math.abs(o.d)<o.w+.4?1:.2):-.6,z);uv.push(x/uvScale,-z/uvScale)}return i}
  for(let b=0;b<Z-1;b++)for(let a=0;a<W-1;a++){const k=b*W+a;if(max(h[k],h[k+1],h[k+W],h[k+W+1])<.03)continue;if(inWater(x0+(a+.5)*CELL,z0+(b+.5)*CELL))continue
   const p=put(a,b),q=put(a+1,b),r=put(a,b+1),t=put(a+1,b+1);ix.push(p,r,q,q,r,t)}
  const make=(v,u,i,m)=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));q.setAttribute('uv',new T.Float32BufferAttribute(u,2));q.setIndex(i);q.computeVertexNormals();const o=new T.Mesh(q,m);o.receiveShadow=true;g.add(o);return o}
  if(ix.length)make(pos,uv,ix,mat)
  // spalle in pietra sotto la strada: si vedono dove passa sull'acqua
  for(const side of [-1,1]){const v=[],u=[],i=[];let n=0,open=false
   for(let s=0;s<=track.L;s+=2){const y=H(s);if(y<.25){open=false;continue}const p=track.pose(s,side*(track.pose(s).w+1.35));v.push(p.x,y+.02,p.z,p.x,-.3,p.z);u.push(s/3,y/3,s/3,0);if(open)side>0?i.push(n-2,n-1,n,n,n-1,n+1):i.push(n-2,n,n-1,n,n+1,n-1);n+=2;open=true}
   if(i.length)make(v,u,i,skirtMat).castShadow=true}
  return g
 }
 at.push=push;at.road=road // optimize() riceve solo `at`
 return {at,mesh,inWater,road,push}
}
