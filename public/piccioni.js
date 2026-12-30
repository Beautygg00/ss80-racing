// PICCIONI: beccano sulla strada e scappano quando arriva un kart. Solo scena: non toccano la gara, quindi online ognuno vede i suoi.
import * as T from 'three'
import {mergeGeometries} from '/merge.js'
const {sin,cos,PI,random:R,hypot,min,max,floor}=Math
function parts(){
 const tint=(g,c)=>{g=g.index?g.toNonIndexed():g;const k=new T.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)k.toArray(a,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');return g}
 const ball=(c,x,y,z,a,b,d,n=9)=>tint(new T.SphereGeometry(1,n,n-3).scale(a,b,d).translate(x,y,z),c)
 const body=mergeGeometries([ball('#7f8fc0',0,.27,0,.15,.145,.24,11),ball('#3f9c86',0,.39,.17,.092,.12,.1),ball('#6d7cae',0,.51,.2,.092,.09,.1),tint(new T.ConeGeometry(.032,.09,6).rotateX(PI/2).translate(0,.495,.32),'#ffb02e'),ball('#ff8a1c',.075,.53,.235,.026,.026,.026,6),ball('#ff8a1c',-.075,.53,.235,.026,.026,.026,6),
  tint(new T.BoxGeometry(.15,.035,.24).translate(0,.27,-.3),'#2f3a66'),tint(new T.CylinderGeometry(.013,.013,.14,5).translate(.05,.08,.01),'#ff7a4a'),tint(new T.CylinderGeometry(.013,.013,.14,5).translate(-.05,.08,.01),'#ff7a4a')])
 const wing=s=>mergeGeometries([tint(new T.SphereGeometry(1,8,5).scale(.19,.022,.13).translate(s*.17,0,0),'#93a3d2'),tint(new T.SphereGeometry(1,8,5).scale(.17,.018,.085).translate(s*.38,0,-.05),'#2f3a66')])
 return [body,wing(-1),wing(1)]
}
export function createPigeons({scene,track,height,flocks=[],each=9}){
 const N=flocks.length*each;if(!N)return {update(){}}
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.6,envMapIntensity:.4}),I=parts().map(g=>{const m=new T.InstancedMesh(g,mat,N);m.frustumCulled=false;m.name='piccioni';scene.add(m);return m})
 const G=flocks.map(([s,d])=>{const p=track.pose(s,d);return {x:p.x,z:p.z,up:0,away:0,b:Array.from({length:each},()=>{const a=R()*PI*2,r=.5+R()*2.6,x=p.x+cos(a)*r,z=p.z+sin(a)*r;return {x0:x,z0:z,y0:height(x,z)+.03,x,z,y:0,yaw:R()*7,ph:R()*9,wait:R()*.16,vx:0,vz:0,vy:0,s:1.55+R()*.3}})}})
 const O=new T.Object3D(),W=new T.Object3D(),X=new T.Matrix4();O.rotation.order='YXZ';let t=0
 return {update(dt,karts){
  t+=dt;let i=0,moved=false
  for(const g of G){
   const near=karts.reduce((m,k)=>min(m,hypot(k.x-g.x,k.z-g.z)-max(0,k.v)*.22),1e9)
   if(!g.up&&near<6.5){g.up=1e-4;for(const b of g.b){let dx=b.x-g.x+(R()-.5)*3,dz=b.z-g.z+(R()-.5)*3;const l=hypot(dx,dz)||1,v=4+R()*4;b.vx=dx/l*v;b.vz=dz/l*v;b.vy=5+R()*3.5;b.go=0}}
   if(g.up){g.up+=dt;if(g.up>9&&near>45){g.up=0;g.land=.9;for(const b of g.b){b.x=b.x0;b.z=b.z0;b.y=0}}}
   g.land=max(0,(g.land||0)-dt)
   for(const b of g.b){
    let flap=0,pitch=0,s=b.s
    if(g.up){b.go+=dt;if(b.go>b.wait){b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;b.yaw=Math.atan2(b.vx,b.vz)}flap=sin(t*38+b.ph)*1.05+.25;pitch=-.35;s*=max(0,min(1,(3.4-g.up)*1.4))}
    else if(g.land){flap=sin(t*34+b.ph)*.9;s*=1-g.land/.9;b.y=g.land*3}
    else{const k=sin(t*1.7+b.ph);pitch=k>.35?.55+.25*sin(t*13+b.ph):0;b.y=0}
    O.position.set(b.x,b.y0+b.y,b.z);O.rotation.set(pitch,b.yaw,0);O.scale.setScalar(max(1e-4,s));O.updateMatrix();I[0].setMatrixAt(i,O.matrix)
    for(const e of [-1,1]){const fold=!g.up&&!g.land;W.position.set(e*.1,.33,fold?-.05:.02);W.rotation.set(0,fold?e*1.35:0,fold?-e*.5:e*flap,'YXZ');W.scale.setScalar(fold?.72:1);W.updateMatrix();X.multiplyMatrices(O.matrix,W.matrix);I[e<0?1:2].setMatrixAt(i,X)}
    i++}
  }
  for(const m of I)m.instanceMatrix.needsUpdate=true
 }}
}
