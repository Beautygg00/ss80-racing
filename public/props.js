// PROPS: elementi di gioco sulla pista che non fanno parte della citta' (frecce turbo, rampe). Dipendono solo da `track`.
import * as T from 'three'
import {mat,canvasTexture} from './look.js'
export function buildProps(scene,track){
 const g=new T.Group();scene.add(g)
 const arrows=canvasTexture(256,512,(a,w,h)=>{
  const k=a.createLinearGradient(0,0,0,h);k.addColorStop(0,'#ff8a00');k.addColorStop(.5,'#ffd21a');k.addColorStop(1,'#ff8a00');a.fillStyle=k;a.fillRect(0,0,w,h)
  a.lineJoin='round'
  for(let i=0;i<2;i++){const y=i*256;a.beginPath();a.moveTo(24,y+190);a.lineTo(128,y+60);a.lineTo(232,y+190);a.lineTo(232,y+240);a.lineTo(128,y+118);a.lineTo(24,y+240);a.closePath();a.fillStyle='#fffbe0';a.fill();a.lineWidth=10;a.strokeStyle='#e24b00';a.stroke()}
 })
 arrows.wrapS=arrows.wrapT=T.RepeatWrapping
 const glow=new T.MeshBasicMaterial({map:arrows})
 const at=(o,s,d,y=0)=>{const p=track.pose(s,d);o.position.set(p.x,y,p.z);o.rotation.y=-p.a;g.add(o);return o}
 const baseY=s=>track.baseHeightAt?track.baseHeightAt(s):0
 // superficie che segue la strada (e l'altitudine di colline/rampe!)
 function strip(s,d,w,len,h,m,rep=1,n=14){
  const v=[],uv=[],ix=[]
  for(let i=0;i<=n;i++)for(const j of [-1,1]){const ss=s+len*i/n,p=track.pose(ss,d+j*w/2);v.push(p.x,baseY(ss)+h(i/n),p.z);uv.push((j+1)/2,i/n*rep);if(i&&j>0){const k=v.length/3;ix.push(k-4,k-3,k-2,k-2,k-3,k-1)}}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));q.setAttribute('uv',new T.Float32BufferAttribute(uv,2));q.setIndex(ix);q.computeVertexNormals()
  const o=new T.Mesh(q,m);o.receiveShadow=true;g.add(o);return o
 }
 const rail=mat('plastic',{color:0x2a2f45})
 for(const [s,d] of track.pads){strip(s-2.4,d,3.3,4.8,()=>.062,glow,1);for(const j of [-1,1])tubeAlong(s-2.4,d+j*1.7,4.8,()=>.05,.085,rail)}
 function tubeAlong(s,d,len,h,r,m){
  const pts=[];for(let i=0;i<=12;i++){const ss=s+len*i/12,p=track.pose(ss,d);pts.push(new T.Vector3(p.x,baseY(ss)+h(i/12),p.z))}
  const c=new T.CatmullRomCurve3(pts),o=new T.Mesh(new T.TubeGeometry(c,24,r,10),m);o.castShadow=true;g.add(o)
  for(const p of [pts[0],pts.at(-1)]){const b=new T.Mesh(new T.SphereGeometry(r,12,8),m);b.position.copy(p);g.add(b)}
 }
 const stripes=canvasTexture(256,256,(a,w,h)=>{a.fillStyle='#1668e8';a.fillRect(0,0,w,h);a.fillStyle='#ffffff'
  for(let i=-1;i<3;i++){a.beginPath();a.moveTo(0,i*128+90);a.lineTo(128,i*128);a.lineTo(256,i*128+90);a.lineTo(256,i*128+140);a.lineTo(128,i*128+50);a.lineTo(0,i*128+140);a.fill()}})
 stripes.wrapS=stripes.wrapT=T.RepeatWrapping
 const deck=mat('paint',{map:stripes,side:T.DoubleSide}),side=mat('paint',{color:0xf6f3ea,side:T.DoubleSide}),lip=mat('paint',{color:0xffc21a})
 for(const [s,d,w,len,h] of track.ramps){
  const y=t=>h*t**1.35+.02
  strip(s,d,w,len,y,deck,1.5,20)
  const v=[],ix=[]
  for(const j of [-1,1])for(let i=0;i<=16;i++){const t=i/16,ss=s+len*t,p=track.pose(ss,d+j*w/2),by=baseY(ss);v.push(p.x,by,p.z,p.x,by+y(t),p.z);if(i){const k=v.length/3;ix.push(k-4,k-3,k-2,k-2,k-3,k-1)}}
  const b=v.length/3,byE=baseY(s+len);for(const j of [-1,1]){const p=track.pose(s+len,d+j*w/2);v.push(p.x,byE,p.z,p.x,byE+y(1),p.z)}ix.push(b,b+1,b+2,b+2,b+1,b+3)
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));q.setIndex(ix);q.computeVertexNormals()
  const o=new T.Mesh(q,side);o.castShadow=o.receiveShadow=true;g.add(o)
  for(const j of [-1,1])tubeAlong(s,d+j*w/2,len,t=>y(t)+.02,.1,lip)
  const a=track.pose(s+len,d-w/2),c=track.pose(s+len,d+w/2),m=new T.Mesh(new T.CapsuleGeometry(.12,Math.hypot(a.x-c.x,a.z-c.z),6,12),lip)
  m.position.set((a.x+c.x)/2,byE+y(1),(a.z+c.z)/2);m.rotation.z=Math.PI/2;const r=new T.Group();r.position.copy(m.position);m.position.set(0,0,0);r.rotation.y=-Math.atan2(c.z-a.z,c.x-a.x);r.add(m);g.add(r)
 }
 // pozze di spritz
 const juice=mat('paint',{color:0xff6a12,transparent:false,roughness:.05}),ice=mat('plastic',{color:0xfff1d6})
 for(const [s,d,r] of track.slicks||[]){
  const v=[],ix=[],n=40,c=track.pose(s,d);v.push(c.x,baseY(s)+.05,c.z)
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2,q=r*(1+.13*Math.sin(a*3+s)+.08*Math.sin(a*5+d)),ss=s+Math.cos(a)*q,p=track.pose(ss,d+Math.sin(a)*q);v.push(p.x,baseY(ss)+.045,p.z);ix.push(0,1+i,1+(i+1)%n)}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));q.setIndex(ix);q.computeVertexNormals();if(q.attributes.normal.getY(0)<0){q.setIndex(ix.map((_,i)=>ix[i-i%3+2-i%3]));q.computeVertexNormals()}
  const o=new T.Mesh(q,juice);o.receiveShadow=true;g.add(o)
  for(let i=0;i<3;i++){const a=i*2.1+s,k=new T.Mesh(new T.IcosahedronGeometry(.17,1),ice);at(k,s+Math.cos(a)*r*.55,d+Math.sin(a)*r*.55,baseY(s)+.1);k.rotation.set(a,a*2,0);k.castShadow=true}
 }
 return {group:g,update(t){arrows.offset.y=-t*1.6%1}}
}
