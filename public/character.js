// PERSONAGGI: monta testa (driver-<id>.js) e corpo (driver-body.js) con i materiali di look.js, li fonde e li anima.
// Di norma legge le sculture gia' pronte in model-<id>.bin (tools/bake.mjs); con live:true, o se il file manca, scolpisce al volo.
//  const d=await buildDriver('nick',{lod:0|1,live})  -> {root,head,armL,armR,wheel,tris,draws,setLod(n),update(c,dt,t)}
//  setLod(0|1) scambia i due livelli senza ricostruire nulla (dal vivo esiste solo quello chiesto)
//  await portrait('nick',renderer) -> canvas 256x256 trasparente
import * as T from 'three'
import {mat,canvasTexture} from './look.js'
import {RIG} from './driver-body.js'
import {rgb} from './sculpt.js'
import {lidPatch,LID} from './driver-pro.js'
import {RACERS} from './racers.js'
const {min,max,abs,sin,cos,PI,exp,hypot,sqrt}=Math,clamp=(x,a,b)=>min(b,max(a,x)),sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}
const V=(...a)=>new T.Vector3(...a)

// --- occhi: una sola texture con i due occhi affiancati -----------------------------
function eyeTexture(color,look=.045){return canvasTexture(512,256,(a,W,h)=>{
 const w=W/2
 for(const side of [0,1]){a.save();a.translate(side*w,0);a.beginPath();a.rect(0,0,w,h);a.clip()
  a.fillStyle='#fdfdfb';a.fillRect(0,0,w,h)
  const g=a.createLinearGradient(0,0,0,h);g.addColorStop(.12,'#8fa3c8aa');g.addColorStop(.5,'#ffffff00');a.fillStyle=g;a.fillRect(0,0,w,h)
  const x=w/2+(side?look:-look)*w,y=h*.52,r=w*.27
  a.fillStyle='#1c2438';a.beginPath();a.ellipse(x,y,r*1.08,r*1.14,0,0,7);a.fill()
  const i=a.createLinearGradient(0,y-r,0,y+r),c=new T.Color(color),k=c.clone().multiplyScalar(.35),l=c.clone().lerp(new T.Color('#fff'),.35)
  i.addColorStop(0,'#'+k.getHexString());i.addColorStop(.55,'#'+c.getHexString());i.addColorStop(1,'#'+l.getHexString())
  a.fillStyle=i;a.beginPath();a.ellipse(x,y,r*.94,r,0,0,7);a.fill()
  a.fillStyle='#0a0a12';a.beginPath();a.ellipse(x,y,r*.5,r*.56,0,0,7);a.fill()
  a.fillStyle='#fff';a.beginPath();a.ellipse(x-r*.38,y-r*.42,r*.27,r*.32,0,0,7);a.fill()
  a.globalAlpha=.7;a.beginPath();a.ellipse(x+r*.36,y+r*.45,r*.13,r*.15,0,0,7);a.fill();a.restore()}
})}

// seconda generazione (meta.pro): occhi e lenti disegnati dal pilota stesso, occhi sopra e lenti sotto nella stessa tavola
const proTexture=art=>canvasTexture(1024,1024,(a,W,H)=>{for(const side of [0,1]){a.save();a.translate(side*512,0);a.beginPath();a.rect(0,0,512,512);a.clip();art.eyes(a,512,512,side?1:-1);a.restore()}
 if(art.lens){a.save();a.translate(0,512);a.beginPath();a.rect(0,0,W,512);a.clip();art.lens(a,W,512);a.restore()}})

// --- sorgenti: dal vivo o precalcolate -------------------------------------------------
async function sculptParts(id,lod){
 const [head,body,{mesh}]=await Promise.all([import('./driver-'+id+'.js'),import('./driver-body.js'),import('./sculpt.js')])
 const src=[...head.default().map(p=>({...p,bone:'head'})),...(head.body||body.default)(id)].filter(p=>!(lod&&p.lod===0))
 return {meta:head.meta||{},art:head,parts:src.map(p=>({name:p.name,mat:p.mat,tint:p.tint,opacity:p.opacity,bone:p.bone,shift:p.shift,tex:p.tex,...(p.geo?p.geo(lod):mesh(p.f,p.box,lod?p.lod||p.h*1.8:p.h,p))}))}
}
const files=new Map()
const fetchBin=id=>{if(!files.has(id))files.set(id,fetch(new URL('model-'+id+'.bin',import.meta.url)).then(async r=>r.ok?new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():null).catch(()=>null));return files.get(id)}
// formato: u32 lunghezza header, header json, poi per ogni pezzo flussi delta (vedi tools/bake.mjs)
async function bakedParts(id,lod){
 const buf=await fetchBin(id);if(!buf)return null
 const n=new DataView(buf).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),base=4+n
 const need=h.lods[lod].some(p=>p.tex),texOf={}
 if(need){const [a,b]=await Promise.all([import('./driver-'+id+'.js'),import('./driver-body.js')]);if(a.tex)Object.assign(texOf,a.tex);else for(const p of [...a.default(),...(a.body||b.default)(id)])if(p.tex)texOf[p.name]=p.tex}
 const take=(C,o,c)=>new C(buf.slice(base+o,base+o+c*C.BYTES_PER_ELEMENT))
 return {meta:h.meta,parts:h.lods[lod].map(p=>{
  const q=take(Int16Array,p.o[0],p.v*3),position=new Float32Array(p.v*3),nq=take(Int8Array,p.o[1],p.v*3),normal=new Float32Array(p.v*3)
  for(let c=0;c<3;c++)for(let i=0,a=0;i<p.v;i++){a=(a+q[c*p.v+i])<<16>>16;position[i*3+c]=p.lo[c]+(a+32768)/65535*p.sz[c]}
  for(let i=0;i<p.v;i++){const x=nq[i],y=nq[p.v+i],z=nq[2*p.v+i],l=hypot(x,y,z)||1;normal[i*3]=x/l;normal[i*3+1]=y/l;normal[i*3+2]=z/l}
  let color=null,uv=null
  if(p.o[2]>=0){const u=take(Uint8Array,p.o[2],p.v*3);color=new Float32Array(p.v*3);for(let i=0;i<p.v;i++)for(let c=0;c<3;c++)color[i*3+c]=(u[c*p.v+i]/255)**2}
  if(p.o[3]>=0){const u=take(Uint16Array,p.o[3],p.v*2);uv=new Float32Array(p.v*2);for(let i=0;i<p.v;i++)for(let c=0;c<2;c++)uv[i*2+c]=u[c*p.v+i]/65535*3-1}
  const e=take(Int32Array,p.o[4],p.i),index=new Uint32Array(p.i);for(let i=0,a=0;i<p.i;i++)index[i]=a+=e[i]
  return {...p,position,normal,color,uv,index,tex:p.tex&&texOf[p.name]}})}
}

// --- ossa: 0 radice 1 busto 2 testa 3/4/5 braccio sx (spalla, gomito, mano) 6/7/8 dx 9 coda sciarpa 10/11 pugni ---------
const BONES=['root','chest','head','armL','foreL','handL','armR','foreR','handR','tail','fistL','fistR']
const flip=([x,y,z])=>V(-x,y,z),S0=V(...RIG.shoulder),E0=V(...RIG.elbow),W0=V(...RIG.wrist)
const REST={S:[S0,flip(RIG.shoulder)],E:[E0,flip(RIG.elbow)],W:[W0,flip(RIG.wrist)]}
const L1=S0.distanceTo(E0),L2=E0.distanceTo(W0)
// base ortonormale con Y lungo l'osso e Z verso il lato del gomito
const _x=V(),_y=V(),_z=V(),_m=new T.Matrix4()
const aim=(q,a,b,pole)=>{_y.subVectors(b,a).normalize();_z.copy(pole).addScaledVector(_y,-pole.dot(_y)).normalize();_x.crossVectors(_y,_z);return q.setFromRotationMatrix(_m.makeBasis(_x,_y,_z))}
const POLE=[0,1].map(i=>V().subVectors(REST.E[i],V().lerpVectors(REST.S[i],REST.W[i],.5)))
const qWheel=new T.Quaternion().setFromAxisAngle(V(1,0,0),RIG.tilt),WC=V(...RIG.wheel)
function skeleton(){
 const b=BONES.map(n=>{const o=new T.Bone();o.name=n;return o})
 for(const i of [1,3,4,5,6,7,8])b[0].add(b[i]);b[1].add(b[2],b[9]);b[5].add(b[10]);b[8].add(b[11])
 b[1].position.set(...RIG.chest)
 b[2].position.set(...RIG.head).sub(b[1].position);b[9].position.set(...RIG.tail).sub(b[1].position)
 for(const i of [0,1]){const k=3+i*3
  b[k].position.copy(REST.S[i]);aim(b[k].quaternion,REST.S[i],REST.E[i],POLE[i])
  b[k+1].position.copy(REST.E[i]);aim(b[k+1].quaternion,REST.E[i],REST.W[i],POLE[i])
  b[k+2].position.copy(REST.W[i]);b[k+2].quaternion.copy(qWheel)
  b[10+i].position.copy(i?flip(RIG.fist):V(...RIG.fist)).sub(REST.W[i]).applyQuaternion(qWheel.clone().invert())}
 b[0].updateMatrixWorld(true)
 return b
}
const INV=(()=>skeleton().map(b=>b.matrixWorld.clone().invert()))()

// --- fusione: un solo mesh per materiale, colori e pesi nei vertici ---------------------
const packs=new Map()
function pack(id,lod,live){
 const key=id+lod+(live?'L':'');if(!packs.has(key))packs.set(key,build(id,lod,live));return packs.get(key)
}
async function build(id,lod,live){
 const {meta,parts}=(!live&&await bakedParts(id,lod))||await sculptParts(id,lod),pro=meta.pro,art=pro&&await import('./driver-'+id+'.js')
 const groups=new Map(),head=RIG.headScale,[hx,hy,hz]=RIG.head
 const put=(key,mk,p,side,extra={})=>{if(!groups.has(key))groups.set(key,{mk,list:[],...extra});groups.get(key).list.push([p,side])}
 let lid='#f4b489'
 for(const p of parts){
  if(!p.index.length)continue
  if(p.name==='lids')lid=p.tint
  if(pro&&/^(eye[LR]|lens)$/.test(p.name)){put('eyes',()=>mat('eye',{map:eyeMaps.get(id)||eyeMaps.set(id,proTexture(art)).get(id)}),p,0);continue}
  if(p.name==='mouthB'||p.name==='mouthH'){put(p.name,()=>mat('plastic',{vertexColors:true}),p,0);continue}
  if(p.name==='eyeL'||p.name==='eyeR'){put('eyes',()=>mat('eye',{map:eyeTexture(meta.iris||'#6b4526')}),p,0);continue}
  const key=p.tex?p.name:p.mat+(p.opacity??'')
  const mk=p.tex?()=>mat(p.mat,{map:canvasTexture(p.tex.w,p.tex.h,p.tex.draw),...(p.opacity<1?{opacity:p.opacity}:{})}):()=>mat(p.mat,{vertexColors:true,...(pro&&PROMAT[p.mat]),...(p.opacity<1?{opacity:p.opacity}:{})})
  put(key,mk,p,0);if(p.bone==='arm'||p.bone==='hand'||p.bone==='fist')put(key,mk,p,1)
 }
 // palpebre chiuse per il battito: il bulbo appena gonfiato, color pelle, con la riga delle ciglia
 if(pro){const skinMat=()=>mat('skin',{vertexColors:true,...PROMAT.skin}),n=2*(LID.A+1)*(LID.B+1),pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=[],ix=[],skin=rgb(pro.lid),dark=rgb('#20120e');lidPatch(pro.eye,1,pos,nor)
  for(let s=0;s<2;s++)for(let j=0;j<=LID.B;j++)for(let i=0;i<=LID.A;i++){col.push(...(j>=LID.B-1?dark:skin));if(i<LID.A&&j<LID.B){const q=(s*(LID.B+1)+j)*(LID.A+1)+i,r=q+LID.A+1;s?ix.push(q,q+1,r+1,q,r+1,r):ix.push(q,r+1,q+1,q,r,r+1)}}
  put('blink',skinMat,{name:'blink',bone:'head',position:pos,normal:nor,color:col,index:ix},0)}
 else for(const p of parts)if(/^eye[LR]$/.test(p.name)){
  const lo=[1,1,1],hi=[-1,-1,-1],P=p.position
  for(let i=0;i<P.length;i++){lo[i%3]=min(lo[i%3],P[i]);hi[i%3]=max(hi[i%3],P[i])}
  // griglia propria, cosi' la riga delle ciglia e' netta anche col LOD basso
  const c=lo.map((v,i)=>(v+hi[i])/2),R=[(hi[0]-lo[0])/2*1.22,(hi[1]-lo[1])/2*1.17,(hi[1]-lo[1])/2*.72],skin=rgb(lid),dark=rgb('#1d1420'),EL=[-90,-65,-46,-38,-37.5,-30,-29.5,-15,5,25,48,70,90],A=20,pos=[],nor=[],col=[],ix=[]
  c[2]=hi[2]-R[2]/1.2
  EL.forEach((e,j)=>{for(let i=0;i<=A;i++){const u=(i/A*2-1),az=u*PI/2,el=(e+(abs(e)<50?13*u*u:0))*PI/180,n=[cos(el)*sin(az),sin(el),cos(el)*cos(az)],m=[n[0]/R[0],n[1]/R[1],n[2]/R[2]],l=hypot(...m)
   for(let k=0;k<3;k++){pos.push(c[k]+n[k]*R[k]);nor.push(m[k]/l);col.push((j===4||j===5?dark:skin)[k])}
   if(i<A&&j<EL.length-1){const q=j*(A+1)+i;ix.push(q,q+1,q+A+2,q,q+A+2,q+A+1)}}})
  const q={name:'blink',bone:'head',position:pos,normal:nor,color:col,index:ix}
  put('blink',()=>mat('skin',{vertexColors:true}),q,0)
 }
 const out=[]
 for(const [key,{mk,list}] of groups){
  let nv=0,ni=0;for(const [p] of list){nv+=p.position.length/3;ni+=p.index.length}
  const pos=new Float32Array(nv*3),nor=new Int8Array(nv*4),col=new Uint16Array(nv*4),uv=new Float32Array(nv*2),si=new Uint8Array(nv*4),sw=new Uint8Array(nv*4),ix=nv>65535?new Uint32Array(ni):new Uint16Array(ni)
  let v=0,i=0,onlyHead=true
  for(const [p,side] of list){
   const n=p.position.length/3,t=p.color?null:rgb(p.tint||'#ffffff'),m=side?-1:1,h=p.bone==='head',[ax,ay,az]=p.shift||[0,0,0],k=3+side*3
   if(!h)onlyHead=false
   const eye=p.name==='eyeR'?0:.5
   for(let j=0;j<n;j++){
    let x=p.position[j*3]+ax,y=p.position[j*3+1]+ay,z=p.position[j*3+2]+az;const w=v+j
    if(h){x=x*head+hx;y=y*head+hy;z=z*head+hz}
    pos[w*3]=x*m;pos[w*3+1]=y;pos[w*3+2]=z
    nor[w*4]=p.normal[j*3]*127*m;nor[w*4+1]=p.normal[j*3+1]*127;nor[w*4+2]=p.normal[j*3+2]*127
    for(let c=0;c<3;c++)col[w*4+c]=clamp(p.color?p.color[j*3+c]:t[c],0,1)*65535
    col[w*4+3]=65535
    if(p.uv){const E=p.name.startsWith('eye');uv[w*2]=E?p.uv[j*2]*.5+eye:p.uv[j*2];uv[w*2+1]=pro&&(E||p.name==='lens')?p.uv[j*2+1]*.5+(E?.5:0):p.uv[j*2+1]}
    let a=1,b=1,f=0 // osso a, osso b, peso di b
    if(h){a=b=2;if(p.name==='skin'){const l=p.position[j*3+1],e=p.position[j*3+2];b=1;f=sstep(-.36,-.55,l)*(1-sstep(.09,.17,e))}} // il collo resta piantato nel busto
    else if(p.bone==='hips')a=b=0;else if(p.bone==='tail'){a=1;b=9;f=sstep(0,.12,RIG.tail[2]-z)}
    else if(p.bone==='hand')a=b=k+2;else if(p.bone==='fist')a=b=10+side
    else if(p.bone==='arm'){
     const u=((x-S0.x)*(E0.x-S0.x)+(y-S0.y)*(E0.y-S0.y)+(z-S0.z)*(E0.z-S0.z))/L1,g=((x-E0.x)*(W0.x-E0.x)+(y-E0.y)*(W0.y-E0.y)+(z-E0.z)*(W0.z-E0.z))/L2
     const mid=(u-L1)+g // piano bisettore del gomito
     if(mid<.0&&u<.12){a=1;b=k;f=sstep(-.06,.10,u)}
     else if(g>L2*.7){a=k+1;b=k+2;f=.5*sstep(L2-.09,L2+.02,g)}
     else{a=k;b=k+1;f=sstep(-.13,.13,mid)}
    }
    const wb=Math.round(f*255);si[w*4]=a;si[w*4+1]=b;sw[w*4]=255-wb;sw[w*4+1]=wb
   }
   const e=p.index;for(let j=0;j<e.length;j+=3){ix[i++]=e[j]+v;ix[i++]=e[j+(side?2:1)]+v;ix[i++]=e[j+(side?1:2)]+v}
   v+=n
  }
  const g=new T.BufferGeometry(),A=(n,a,s,norm)=>g.setAttribute(n,new T.BufferAttribute(a,s,norm))
  A('position',pos,3);A('normal',nor,4,true);A('skinIndex',si,4);A('skinWeight',sw,4,true)
  const material=mk()
  if(material.vertexColors)A('color',col,4,true)
  if(material.map)A('uv',uv,2)
  g.setIndex(new T.BufferAttribute(ix,1));g.boundingSphere=new T.Sphere(V(0,.8,.1),1.6)
  out.push({key,geometry:g,material,tris:ni/3,onlyHead})
 }
 out.pro=pro;return out
}
const eyeMaps=new Map()
// capelli lucidi come caramella: riflesso stretto sopra il colore
const PROMAT={skin:{emissive:0x4a1c0a,emissiveIntensity:1,rim:.10},hair:{roughness:.38,clearcoat:.22,clearcoatRoughness:.25,rim:.14}}

// molla smorzata: morbida, mai robotica
const spring=(x=0)=>({x,v:0,to(target,k,z,dt){this.v+=((target-this.x)*k-this.v*z)*dt;this.x+=this.v*dt;return this.x}})

export async function buildDriver(id,{live=false,lod=0,only=false}={}){
 const packed=!live&&!only&&await fetchBin(id),lists=[null,null],root=new T.Group(),b=skeleton(),sk=new T.Skeleton(b,INV.map(m=>m.clone()))
 root.name='pilota-'+id;root.add(b[0])
 const blinks=[null,null],levels=[null,null];let now=lod,blink=null,eyeMap=null;const mouths=[]
 for(const n of packed?[0,1]:[lod]){const list=lists[n]=await pack(id,n,live),g=levels[n]=new T.Group();g.name='lod'+n;g.visible=n===lod;root.add(g)
 for(const {key,geometry:shared,material} of list){
  let geometry=shared;if(key==='blink'&&list.pro){geometry=shared.clone();geometry.boundingSphere=shared.boundingSphere} // le palpebre si muovono: copia propria
  if(key==='eyes')eyeMap=material.map
  const m=new T.SkinnedMesh(geometry,material);m.name=key;m.bind(sk,new T.Matrix4());m.boundingSphere=geometry.boundingSphere;m.castShadow=key!=='eyes'&&key!=='blink'&&!key.startsWith('mouth')&&key!=='glow';m.receiveShadow=key!=='glow'
  if(key==='blink'){blinks[n]=m;m.visible=false}
  if(key.startsWith('mouth')){m.name=key;mouths.push(m);m.visible=false}
  g.add(m)
 }}
 blink=blinks[lod];const pro=lists[lod].pro
 const [,chest,head,armL,,,armR,,,tail]=b,HB=head.position.clone(),CB=chest.position.clone()
 const s={turn:spring(),lean:spring(),yaw:spring(),nod:spring(),pitch:spring(),bob:spring(),up:spring(),upL:spring(),thr:spring(),dz:spring(),sq:spring(1),tailY:spring(),tailX:spring(),lid:spring(),gaze:spring()}
 let next=1+Math.random()*3,shut=0,throwing=0,lastV=0,acc=0,dizzy=0,pump=0,wasBoost=false,wasAir=false,lidNow=-1,phase=Math.random()*9
 const tgt=[V(),V()],q=[new T.Quaternion(),new T.Quaternion()],sh=V(),el=V(),pole=V(),d=V(),qr=new T.Quaternion(),qz=new T.Quaternion(),eu=new T.Euler(),pose=V(),mid=V()
 const wl=[0,1].map(i=>REST.W[i].clone().sub(WC).applyQuaternion(qWheel.clone().invert())) // polsi nello spazio del volante
 const out={root,head,armL,armR,bones:b,wheel:0,tris:0,draws:0,setLod,update}
 const count=()=>{const l=lists[now].filter(m=>m.key!=='blink'&&!m.key.startsWith('mouth'));out.tris=l.reduce((a,m)=>a+m.tris,0);out.draws=l.length;out.lod=now};count()
 function setLod(n){n=n?1:0;if(n===now||!levels[n])return;levels[now].visible=false;levels[n].visible=true;now=n;blink=blinks[n];count()}
 function arm(i,target,quat,stretch){
  const k=3+i*3,side=i?-1:1
  sh.copy(REST.S[i]).sub(CB).applyQuaternion(chest.quaternion).multiplyScalar(1);sh.multiply(chest.scale).add(chest.position)
  d.subVectors(target,sh);let L=d.length();const reach=(L1+L2)*.995,sc=L>reach?min(stretch,L/reach):1,a=L1*sc,c=L2*sc
  if(L>(a+c)*.999){d.multiplyScalar((a+c)*.999/L);L=(a+c)*.999;target.copy(sh).add(d)}
  d.divideScalar(L);const co=clamp((a*a+L*L-c*c)/(2*a*L),-1,1)
  pole.copy(POLE[i]).lerp(mid.set(side*.9,-.2,-.35),clamp((target.y-.75)*1.6,0,1)) // a braccio alzato il gomito guarda fuori
  pole.addScaledVector(d,-pole.dot(d)).normalize()
  el.copy(sh).addScaledVector(d,a*co).addScaledVector(pole,a*sqrt(max(0,1-co*co)))
  b[k].position.copy(sh);aim(b[k].quaternion,sh,el,pole);b[k].scale.set(1,sc,1)
  b[k+1].position.copy(el);aim(b[k+1].quaternion,el,target,pole);b[k+1].scale.set(1,sc,1)
  b[k+2].position.copy(target);b[k+2].quaternion.copy(quat)
 }
 function update(c={},dt=1/60,t=0){
  dt=min(.05,max(dt,1e-4));t+=phase
  for(let n=Math.ceil(dt*120),h=dt/n;n--;)step(c,h,t)
  apply(c,dt,t)
 }
 const LP=new Float32Array(LID.N*3),LN=new Float32Array(LID.N*3)
 function step(c,h,t){
  const dir=c.drift?.dir||0,turn=clamp(c.turn||0,-1,1),spin=c.spin>0,hurt=spin||c.launch>0,boost=c.boost>0,trick=c.trick>0,air=!!c.air
  acc+=((((c.v||0)-lastV)/h)-acc)*min(1,h*8);lastV=c.v||0
  s.turn.to(clamp(turn*.75+dir*.45,-1.1,1.1),190,19,h)
  s.lean.to(turn*.10+dir*.14,85,10,h)                                  // si butta dentro la curva
  s.yaw.to(clamp(turn*.42+dir*.34,-.7,.7),70,11,h)                     // la testa cerca l'uscita, in ritardo
  s.pitch.to((boost?-.13:0)+(hurt?.05:0)+clamp(-acc*.0035,-.06,.09)+(c.shrink>0?.05:0),75,9,h)
  s.nod.to((boost?-.24:0)+(air&&!hurt?.10:0)+clamp(-acc*.006,-.1,.16)+(c.stun>0?.35:0),60,8,h)
  if(pro){ // gesti in piu': pugno al cielo a ogni turbo, schiacciata all'atterraggio, sguardo che anticipa la curva, smorfia se colpito
   if(boost&&!wasBoost&&!hurt)pump=.55;wasBoost=boost;pump=max(0,pump-h)
   if(wasAir&&!air){s.sq.v-=2.6;s.nod.v+=3.2;s.pitch.v+=1.1}wasAir=air
   s.gaze.to(clamp(turn*.85+dir*.45,-1,1),160,20,h)
   s.lid.to(shut>0?1:hurt?.96:c.stun>0?.6:boost?.20:0,shut>0?2600:900,shut>0?90:52,h)}
  s.up.to(trick||c.launch>0||pump>0?1:0,150,15,h);s.upL.to(c.launch>0?1:0,130,14,h)
  if(c.throwT>0&&!(throwing>0)&&!s.held){throwing=.46;s.held=true}if(!(c.throwT>0))s.held=false
  throwing=max(0,throwing-h);s.thr.to(throwing>.30?-1:throwing>0?1.15:0,throwing>.30?420:520,throwing>0?26:30,h)
  dizzy+=((hurt||c.stun>0?1:0)-dizzy)*min(1,h*(hurt?14:3))
  s.sq.to(air?1.05:1,260,13,h)
  s.tailY.to(s.turn.x*-.5+sin(t*9)*.10,60,6,h);s.tailX.to(clamp((c.v||0)*.012,0,.3)-.35+sin(t*13)*.09*min(1,.3+abs(c.v||0)*.05),70,6,h)
  shut-=h;next-=h;if(next<0){next=1.6+Math.random()*3.4;shut=.11;if(Math.random()<.18)next=.22}
 }
 function apply(c,dt,t){
  const v=abs(c.v||0),hum=min(1,v/20),bob=sin(t*2.1)*.006+sin(t*31)*.0022*hum+(c.star>0?abs(sin(t*11))*.03:0)
  const st=s.sq.x,wob=dizzy*.30
  chest.position.set(CB.x,CB.y+bob,CB.z);chest.scale.set(1/sqrt(st),st,1/sqrt(st))
  chest.rotation.set(s.pitch.x+dizzy*.08*cos(t*9),-s.turn.x*.10+s.thr.x*.22,s.lean.x+dizzy*.12*sin(t*9))
  head.position.set(HB.x,HB.y+sin(t*2.1-.6)*.007,HB.z)
  head.rotation.set(s.nod.x+wob*cos(t*8),-s.yaw.x-s.thr.x*.16+dizzy*.2*sin(t*5),-s.lean.x*.55+s.turn.x*.05+wob*sin(t*8)+sin(t*1.3)*.012,'YXZ')
  tail.rotation.set(s.tailX.x,s.tailY.x,0)
  chest.updateMatrix()
  out.wheel=s.turn.x*.62+dizzy*.25*sin(t*17)
  qz.setFromAxisAngle(_x.set(0,0,1),out.wheel)
  for(const i of [0,1]){tgt[i].copy(wl[i]).applyQuaternion(qz).applyQuaternion(qWheel).add(WC);q[i].copy(qWheel).multiply(qz)}
  // braccio destro: in alto nei trick, frustata nel lancio
  const u=clamp(s.up.x,-.1,1.15),sway=sin(t*9)*.05
  if(abs(u)>.003){pose.set(-.90-sway,1.33,.10);tgt[1].lerp(pose,u);q[1].slerp(qr.setFromEuler(eu.set(-1.45,-.5,.25+sway*2)),clamp(u,0,1))}
  const ul=clamp(s.upL.x,-.1,1.15)
  if(abs(ul)>.003){pose.set(.90+sway,1.33,.10);tgt[0].lerp(pose,ul);q[0].slerp(qr.setFromEuler(eu.set(-1.45,.5,-.25+sway*2)),clamp(ul,0,1))}
  const th=s.thr.x
  if(abs(th)>.003){const w=min(1,abs(th)*1.4);if(th<0)pose.set(-.82,1.16,-.16);else pose.set(-.52,.80,.88);tgt[1].lerp(pose,w);q[1].slerp(qr.setFromEuler(eu.set(th<0?-2.1:-.5,.3,.2)),w)}
  if(c.mani)for(const i of [0,1])if(c.mani[i])tgt[i].lerp(pose.set(...c.mani[i]),1-clamp(i?max(u,abs(th)*1.4):ul,0,1)) // fuori dal kart (ritrovo.js): polsi dove serve, non sul volante
  arm(0,tgt[0],q[0],1.25);arm(1,tgt[1],q[1],1.25)
  b[10].scale.setScalar(clamp(ul*2.5,.001,1));b[11].scale.setScalar(clamp(max(u,abs(th))*2.5,.001,1))
  if(pro&&blink){const a=clamp(s.lid.x,0,1);blink.visible=a>.03
   if(blink.visible&&abs(a-lidNow)>.01||lidNow<0){lidNow=a;lidPatch(pro.eye,a,LP,LN);const [hx,hy,hz]=RIG.head,k=RIG.headScale
    for(const m of blinks)if(m){const P=m.geometry.attributes.position,N=m.geometry.attributes.normal;for(let i=0;i<P.count;i++){P.array[i*3]=LP[i*3]*k+hx;P.array[i*3+1]=LP[i*3+1]*k+hy;P.array[i*3+2]=LP[i*3+2]*k+hz;for(let j=0;j<3;j++)N.array[i*4+j]=LN[i*3+j]*127}P.needsUpdate=N.needsUpdate=true}}
   if(eyeMap)eyeMap.offset.x=clamp(s.gaze.x+dizzy*sin(t*13),-1,1)*.034
   const bad=c.spin>0||c.launch>0||c.stun>0,open=!bad&&(c.boost>0||c.trick>0||pump>0);for(const m of mouths)m.visible=m.name==='mouthH'?bad:open}
  else if(blink)blink.visible=shut>0||(dizzy>.6&&sin(t*7)>.55)
 }
 update({},1/60,0)
 return out
}

// solo la testa, nello spazio della testa (studio.html)
export async function buildHead(id,{live}={}){
 const d=await buildDriver(id,{live}),g=new T.Group();g.add(d.root)
 d.root.scale.setScalar(1/RIG.headScale);d.root.position.set(...RIG.head).multiplyScalar(-1/RIG.headScale)
 for(const n of [3,4,5,6,7,8])d.bones[n].scale.setScalar(1e-4)
 return g
}

// ritratti per il menu: testa e colletto a tre quarti, sfondo trasparente. Una sola passata per tutti, LOD 1.
//  await portrait(id,renderer) -> canvas 256x256 gia' pronto (la prima chiamata prepara tutti i piloti di racers.js)
let sheet=null
export async function portrait(id,renderer){sheet??=portraits(RACERS.map(r=>r.id),renderer);return (await sheet)[id]}
export async function portraits(ids,renderer,{size=256,angle=.5,lod=0}={}){
 const list=await Promise.all(ids.map(id=>buildDriver(id,{lod,only:true}).catch(e=>(console.warn('ritratto',id,e),null))))
 const cols=4,rows=Math.ceil(ids.length/cols),W=cols*size,H=rows*size,sc=new T.Scene()
 const sun=new T.DirectionalLight(0xffeccc,2.5);sun.position.set(3,6,5);const back=new T.DirectionalLight(0x9fd0ff,1.6);back.position.set(-4,3,-4);sc.add(sun,back,new T.HemisphereLight(0xcfe6ff,0xe8c39a,1.15))
 for(const d of list)if(d){sc.add(d.root);d.root.visible=false;for(const i of [3,4,5,6,7,8])d.bones[i].scale.setScalar(1e-4)}
 const cam=new T.PerspectiveCamera(26.5,1,.1,20);cam.position.set(4.35*sin(angle),1.58,4.35*cos(angle));cam.lookAt(0,1.40,0)
 const rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4}),old=renderer.getRenderTarget(),clear=new T.Color(),alpha=renderer.getClearAlpha(),auto=renderer.autoClear,shadow=renderer.shadowMap.autoUpdate;renderer.getClearColor(clear)
 rt.scissorTest=true;renderer.shadowMap.autoUpdate=false;renderer.setClearColor(0,0)
 list.forEach((d,i)=>{if(!d)return
  const x=i%cols*size,y=(i/cols|0)*size;rt.viewport.set(x,y,size,size);rt.scissor.set(x,y,size,size)
  d.root.visible=true;renderer.autoClear=true;renderer.setRenderTarget(rt);renderer.render(sc,cam);d.root.visible=false})
 const px=new Uint16Array(W*H*4);renderer.readRenderTargetPixels(rt,0,0,W,H,px)
 renderer.setRenderTarget(old);renderer.setClearColor(clear,alpha);renderer.autoClear=auto;renderer.shadowMap.autoUpdate=shadow;rt.dispose()
 const f=T.DataUtils.fromHalfFloat,out={}
 ids.forEach((id,i)=>{const c=document.createElement('canvas'),im=new ImageData(size,size);c.width=c.height=size
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){const o=(((i/cols|0)*size+size-1-y)*W+i%cols*size+x)*4;if(!px[o+3])continue
   const q=(y*size+x)*4,a=min(1,f(px[o+3]));for(let e=0;e<3;e++){const l=clamp(f(px[o+e])/a,0,1);im.data[q+e]=255*(l<.0031308?l*12.92:1.055*l**(1/2.4)-.055)}im.data[q+3]=a*255}
  // via i pezzi staccati in basso (ginocchia, spalle): resta solo cio' che tocca il busto al centro
  const D=im.data,ok=new Uint8Array(size*size),st=[(size-1)*size+(size>>1)];while(st.length){const q=st.pop();if(ok[q]||!D[q*4+3])continue;ok[q]=1;const x=q%size;if(x)st.push(q-1);if(x<size-1)st.push(q+1);if(q>=size)st.push(q-size);if(q<size*(size-1))st.push(q+size)}
  if(ok[(size-1)*size+(size>>1)])for(let q=(size*.8|0)*size;q<size*size;q++)if(!ok[q])D[q*4+3]=0
  c.getContext('2d').putImageData(im,0,0);out[id]=c})
 return out
}
