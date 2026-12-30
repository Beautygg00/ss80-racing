// TRAM di Padova (Translohr, linea SIR1): va avanti e indietro sulla rotaia vera fra via Belludi e Riviera Businello. Si ferma prima della curva di Prato: li' la rotaia taglia tutta la strada e il tram la chiuderebbe. E' traffico: si schiva.
// La posizione dipende solo da raceTime, quindi online e' nello stesso punto per tutti; ognuno controlla i kart che muove lui.
import * as T from 'three'
import {hurt} from './drive.js'
import {monumenti,pezzo} from './monumenti.js'
const {sin,cos,hypot,min,max,abs,sign,atan2}=Math
const V=8.5,SOSTA=5,CASSE=[9.4,5.6,9.4],GAP=.3,LUNGO=25,LARGO=1.12
// `da` = metri lungo la rotaia di OpenStreetMap da cui parte, `fino` = metro di pista dove si ferma: oltre la mappa segue la strada a scostamento `d`
export function tramLine(track,city,{da,fino,d}){
 const P=[];let s=0;const r=city.tram
 for(let i=1;i<r.length;i++){const [a,b]=[r[i-1],r[i]],l=hypot(b[0]-a[0],b[1]-a[1]);for(let u=0;u<l;u+=1)if(s+u>=da)P.push([a[0]+(b[0]-a[0])*u/l,a[1]+(b[1]-a[1])*u/l]);s+=l}
 const q={x:P.at(-1)[0],z:P.at(-1)[1],s:0,i:0};let best=1e9;track.segments.forEach((o,i)=>{const e=hypot(o.x-q.x,o.z-q.z);if(e<best){best=e;q.i=i}});track.project(q,30);q.s=(q.s%track.L+track.L)%track.L
 for(let k=q.s-2;k>fino;k-=1){const t=min(1,(q.s-k)/25),p=track.pose(k,q.d+(d-q.d)*t);P.push([p.x,p.z])}
 for(let n=0;n<4;n++)for(let i=1;i<P.length-1;i++)P[i]=[(P[i-1][0]+2*P[i][0]+P[i+1][0])/4,(P[i-1][1]+2*P[i][1]+P[i+1][1])/4]
 const D=[0];for(let i=1;i<P.length;i++)D.push(D[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]))
 const len=D.at(-1),at=u=>{u=max(0,min(len-.01,u));let i=min(P.length-2,u|0);while(i>0&&D[i]>u)i--;while(i<P.length-2&&D[i+1]<u)i++;const k=(u-D[i])/(D[i+1]-D[i]||1);return [P[i][0]+(P[i+1][0]-P[i][0])*k,P[i][1]+(P[i+1][1]-P[i][1])*k]}
 // muso del tram al tempo t: parte dal fondo di Riviera Businello, frena dolcemente ai capolinea
 const run=len-LUNGO-2,giro=run/V+2.5,where=t=>{const T2=2*(giro+SOSTA),q=((t%T2)+T2)%T2,back=q>giro+SOSTA,k=max(0,min(1,(back?q-giro-SOSTA:q)/giro)),e=.06,f=k<e?k*k/(2*e):k>1-e?1-e-(1-k)*(1-k)/(2*e):k-e/2,u=f/(1-e);return {u:1+run*(back?u:1-u),dir:back?1:-1}}
 const bodies=t=>{const {u,dir}=where(t);let a=u;return CASSE.map(l=>{const p=at(a),q=at(a+l);a+=l+GAP;return {x:(p[0]+q[0])/2,z:(p[1]+q[1])/2,yaw:atan2(q[0]-p[0],q[1]-p[1]),l,dir}})}
 return {len,at,where,bodies,P}
}
export function tramLogic(track,city,cfg){
 const line=tramLine(track,city,cfg);let now=-1,B=null,span=null
 const pos=t=>{if(t!==now){now=t;B=line.bodies(t);span=null}return B}
 const road=()=>span??=(()=>{const q=B.map(b=>{const c={x:b.x,z:b.z,s:0,i:0};let m=1e9;for(let i=0;i<track.segments.length;i+=4){const o=track.segments[i],e=hypot(o.x-b.x,o.z-b.z);if(e<m){m=e;c.i=i}}track.project(c,8);c.s=(c.s%track.L+track.L)%track.L;return c}).filter(c=>abs(c.d)<c.width+1.5);return q.length?{s0:min(...q.map(c=>c.s))-5,s1:max(...q.map(c=>c.s))+5,d:q.reduce((a,c)=>a+c.d,0)/q.length}:0})()
 return {line,pos,
  // per gli avversari: quanto scostarsi se il tram e' nei prossimi metri
  avoid(c,aim){if(!B)return aim;const r=road();if(!r)return aim;const L=track.L,ds=((r.s0-c.s)%L+L)%L,cs=(c.s%L+L)%L,on=cs>r.s0-2&&cs<r.s1+3||ds<34;return on?(r.d<0?max(aim,r.d+LARGO+1.45):min(aim,r.d-LARGO-1.45)):aim},
  hit(c,h,t){
   if(c.star>0||c.ghost>0||c.tram>0||c.finish)return
   for(const b of pos(t)){
    const dx=c.x-b.x,dz=c.z-b.z;if(abs(dx)+abs(dz)>12)continue
    const sn=sin(b.yaw),cs=cos(b.yaw),lx=dx*cs-dz*sn,lz=dx*sn+dz*cs,W=LARGO+.62,Z=b.l/2+.5
    if(abs(lx)>W||abs(lz)>Z||c.y-track.heightAt(c.s,c.d)>2.4)continue
    const got=hurt(c,'spin');if(got)c.v=min(c.v,9)
    // spinge fuori dal lato dove si passa, senza strappi
    const right=[cos(c.road),sin(c.road)],side=sign(cs*right[0]-sn*right[1])||1,room=c.d<0&&c.width+c.d<1.1;const out=(room?side:sign(lx)||side),push=min(W-out*lx,11*h)*out
    c.x+=cs*push;c.z-=sn*push;track.project(c);return got
   }}}
}
export async function createTram({scene,track,city,height,cfg}){
 const f=await monumenti(),L=tramLogic(track,city,cfg),std=o=>new T.MeshPhysicalMaterial({clearcoat:.6,clearcoatRoughness:.15,envMapIntensity:.8,...o})
 const M={blu:std({color:0x1558d6,roughness:.3}),chiaro:std({color:0xeef2f8,roughness:.35}),vetro:std({color:0x16293f,roughness:.08,envMapIntensity:1.3}),scuro:std({color:0x232a38,roughness:.6}),ambra:std({color:0xffa21a,roughness:.4}),faro:new T.MeshBasicMaterial({color:0xfff3c4}),stop:new T.MeshBasicMaterial({color:0xff3b30})}
 const c=document.createElement('canvas');c.width=256;c.height=48;const a=c.getContext('2d');a.fillStyle='#10131c';a.fillRect(0,0,256,48);a.fillStyle='#ffb52e';a.font="900 34px 'SS80 Kart',Arial";a.textAlign='center';a.textBaseline='middle';a.fillText('SIR1 SS80',128,26);const sign_=new T.CanvasTexture(c);sign_.colorSpace=T.SRGBColorSpace
 const root=new T.Group();root.name='tram';scene.add(root)
 const shade=new T.MeshBasicMaterial({color:0x0a0818,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
 const cars=f.tram.map((q,k)=>{const g=new T.Group();g.rotation.order='YXZ';for(const p of q.parti)g.add(new T.Mesh(pezzo(f,p),M[p.k]))
  const s=new T.Mesh(new T.PlaneGeometry(2.7,q.len+.4),shade);s.rotation.x=-Math.PI/2;s.position.y=.05;g.add(s)
  if(k!==1){const m=new T.Mesh(new T.PlaneGeometry(1.5,.28),new T.MeshBasicMaterial({map:sign_}));m.position.set(0,2.42,k?-q.len/2+.34:q.len/2-.34);m.rotation.set(k?0:-.36,k?Math.PI:0,0);if(k)m.rotation.x=.36;g.add(m)}
  root.add(g);return g})
 // rotaia centrale nell'asfalto
 {const p=[],ix=[];L.line.P.forEach(([x,z],i,P)=>{const [u,v]=P[min(P.length-1,i+1)],[r,w]=P[max(0,i-1)],l=hypot(u-r,v-w)||1,nx=(v-w)/l,nz=-(u-r)/l,y=height(x,z);for(const o of [-.15,-.05,.05,.15])p.push(x+nx*o,y+.035,z+nz*o);if(i)for(const k of [0,1,2]){const b=(i-1)*4+k,e=i*4+k;ix.push(b,b+1,e,e,b+1,e+1)}})
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0)
  scene.add(new T.Mesh(g,new T.MeshStandardMaterial({color:0x26252e,roughness:.7,metalness:.1,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})))}
 let ring=0
 return {...L,root,
  update(t,dt,c,audio){L.pos(t).forEach((b,k)=>{const g=cars[2-k],fx=sin(b.yaw)*b.l/2,fz=cos(b.yaw)*b.l/2,y0=height(b.x-fx,b.z-fz),y1=height(b.x+fx,b.z+fz);g.position.set(b.x,(y0+y1)/2,b.z);g.rotation.set(-atan2(y1-y0,b.l),b.yaw,0)})
   ring-=dt;if(c&&ring<0&&L.pos(t).some(b=>hypot(b.x-c.x,b.z-c.z)<34)){ring=7;audio?.play('tram',{gain:.45})}}}
}
