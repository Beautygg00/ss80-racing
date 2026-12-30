// LUCE E FLUIDITA' DELLA CITTA'. Lavora sulla scena gia' costruita da environment.js, qualunque cosa contenga:
//  1) optimize(): unisce le mesh ferme per materiale e per zona, cosi' si disegna solo cio' che si vede
//  2) cityLight(): ombre lunghe di tutta la citta' calcolate una volta sola, ombra morbida ai piedi dei muri, sfumature
// Nessun file della citta' va modificato per farlo funzionare.
import * as T from 'three'
const {min,max,floor,ceil}=Math
const DATA=new Set(['position','normal','uv'])
// roots: oggetti aggiunti dall'ambiente. tick(t) muove le parti animate: chi si sposta resta com'e'.
export function optimize(scene,roots,tick,{cell=80,lift=null,fine=0}={}){
 const list=[];for(const r of roots)r.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh)list.push(o)})
 const snap=o=>{o.updateWorldMatrix(true,false);return o.matrixWorld.elements.slice()},moving=new Set(),shape=new Map()
 tick(0);for(const o of list)shape.set(o,snap(o))
 for(const t of [.37,1.9,5.3,13.1,31.7]){tick(t);for(const o of list){const a=shape.get(o),b=snap(o);if(!moving.has(o)&&a.some((v,i)=>Math.abs(v-b[i])>1e-4))moving.add(o)}}
 tick(0)
 const seen=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true}
 // alza un triangolo col terreno; i lati lunghi si dividono sempre a meta', cosi' i vicini combaciano. false = zona piana
 const LIM=9
 function raise(o,W,Q,U,a,b,c){
  const P=k=>{const x=W[k*3],z=W[k*3+2];let y=W[k*3+1];if(y<-.02&&y>-.2&&lift.road){const o=lift.road(x,z);if(o&&Math.abs(o.d)<o.w-.2)y-=.9}return [x,y,z,Q[k*3],Q[k*3+1],Q[k*3+2],U?U.getX(k):0,U?U.getY(k):0,lift(x,z)]},p=P(a),q=P(b),r=P(c)
  const D=(m,n)=>Math.hypot(m[0]-n[0],m[2]-n[2]),big=max(D(p,q),D(q,r),D(r,p))
  if(big>95&&max(p[1],q[1],r[1])<-.1)return false // suolo enorme: lo copre la mesh del terreno
  if(big<=LIM&&!p[8]&&!q[8]&&!r[8])return false
  const bad=(m,n)=>Math.abs(lift((m[0]+n[0])/2,(m[2]+n[2])/2)-(m[8]+n[8])/2)>.05
  const mid=(m,n)=>{const v=m.map((x,i)=>(x+n[i])/2);v[8]=lift(v[0],v[2]);if(v[1]<-.02&&v[1]>-.2&&lift.road){const o=lift.road(v[0],v[2]);if(o&&Math.abs(o.d)<o.w-.2)v[1]-=.9}return v}
  const add=v=>{o.i.push(o.p.length/3);o.p.push(v[0],v[1]+v[8],v[2]);o.n.push(v[3],v[4],v[5]);o.u.push(v[6],v[7])}
  const split=(p,q,r,n)=>{const e=D(p,q),f=D(q,r),g=D(r,p),m=max(e,f,g)
   // vicino alla strada si divide finche' il pezzo segue bene il dosso
   const road=n<11&&m>3&&m<=LIM&&lift.road&&(o=>o&&Math.abs(o.d)<o.w+2)(lift.road((p[0]+q[0]+r[0])/3,(p[2]+q[2]+r[2])/3))
   const bend=road||n<11&&m>1.6&&m<=LIM&&max(p[8],q[8],r[8])>.02&&(e===m?bad(p,q):f===m?bad(q,r):bad(r,p))
   if(!bend&&(m<=LIM||n>13||(m<60&&max(p[8],q[8],r[8])<.02&&lift((p[0]+q[0]+r[0])/3,(p[2]+q[2]+r[2])/3)<.02))){add(p);add(q);add(r);return}
   if(e===m){const t=mid(p,q);split(p,t,r,n+1);split(t,q,r,n+1)}else if(f===m){const t=mid(q,r);split(p,q,t,n+1);split(p,t,r,n+1)}else{const t=mid(r,p);split(p,q,t,n+1);split(t,q,r,n+1)}}
  split(p,q,r,0);return true
 }
 // chi sta in piedi sulla carreggiata viene accostato al bordo. Cio' che scavalca la strada (sopra 2.6 m) o e' steso a terra resta.
 function keepClear(W){
  const N=W.length/3;let lo=1e9,hi=-1e9,x=0,z=0;for(let i=0;i<N;i++){lo=min(lo,W[i*3+1]);hi=max(hi,W[i*3+1]);x+=W[i*3];z+=W[i*3+2]}
  if(hi<.3||lo>2.6)return
  let r=0;for(let i=0;i<N;i++)r=max(r,Math.hypot(W[i*3]-x/N,W[i*3+2]-z/N));if(r>150)return
  const c=lift.road(x/N,z/N);let side=c?Math.sign(c.d)||1:0
  if(!side){for(let i=0;i<N&&!side;i++){const o=lift.road(W[i*3],W[i*3+2]);if(o&&Math.abs(o.d)>o.w)side=Math.sign(o.d)}if(!side)return}
  for(let i=0;i<N;i++){const v=[W[i*3],0,W[i*3+2]];if(lift.push(v,side)){W[i*3]=v[0];W[i*3+2]=v[2]}}
 }
 const bins=new Map(),done=[],v=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3()
 for(const o of list){
  const g=o.geometry,m=o.material
  if(moving.has(o)||Array.isArray(m)||m.isShaderMaterial||!seen(o)||o.renderOrder||(m.transparent&&!m.alphaTest)||m.side===T.BackSide||g.morphAttributes.position||g.attributes.color||g.drawRange.start||g.drawRange.count!==Infinity)continue
  const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,ix=g.index,count=ix?ix.count:P.count;if(!N||!count)continue
  const M=o.matrixWorld;nm.getNormalMatrix(M);const flip=M.determinant()<0,W=new Float32Array(P.count*3),Q=new Float32Array(P.count*3)
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);W[i*3]=v.x;W[i*3+1]=v.y;W[i*3+2]=v.z;n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();Q[i*3]=n.x;Q[i*3+1]=n.y;Q[i*3+2]=n.z}
  const water=/water/.test(m.customProgramCacheKey?.()||'')
  if(lift?.push&&!water&&!o.userData.fermo)keepClear(W,ix,count,g)
  const key=m.uuid+(o.castShadow?'c':'-')+(o.receiveShadow?'r':'-');if(!bins.has(key))bins.set(key,{m,cast:o.castShadow,recv:o.receiveShadow,cells:new Map()})
  const cells=bins.get(key).cells;let last=null,lastKey=''
  for(let t=0;t<count;t+=3){
   let a=ix?ix.getX(t):t,b=ix?ix.getX(t+1):t+1,c=ix?ix.getX(t+2):t+2;if(flip){const q=b;b=c;c=q}
   const size=fine&&Math.max(Math.hypot(W[a*3]-W[b*3],W[a*3+1]-W[b*3+1],W[a*3+2]-W[b*3+2]),Math.hypot(W[a*3]-W[c*3],W[a*3+1]-W[c*3+1],W[a*3+2]-W[c*3+2]),Math.hypot(W[c*3]-W[b*3],W[c*3+1]-W[b*3+1],W[c*3+2]-W[b*3+2])),tiny=fine?fine.findIndex(f=>size<f[0])+1:0 // solo telefono: pezzi piccoli in blocchi a parte, vedi farDetail in mobile.js
   const ck=(tiny?'f'+tiny+',':'')+floor((W[a*3]+W[b*3]+W[c*3])/3/cell)+','+floor((W[a*3+2]+W[b*3+2]+W[c*3+2])/3/cell)
   if(ck!==lastKey){last=cells.get(ck);if(!last)cells.set(ck,last={p:[],n:[],u:[],i:[],map:null,src:null,tiny});lastKey=ck}
   if(last.src!==o){last.src=o;last.map=new Map()}
   if(lift&&!water&&raise(last,W,Q,U,a,b,c))continue
   for(const k of [a,b,c]){let j=last.map.get(k);if(j===undefined){j=last.p.length/3;last.map.set(k,j);last.p.push(W[k*3],W[k*3+1],W[k*3+2]);last.n.push(Q[k*3],Q[k*3+1],Q[k*3+2]);last.u.push(U?U.getX(k):0,U?U.getY(k):0)}last.i.push(j)}
  }
  done.push(o)
 }
 // cio' che resta fuori dall'unione (parti animate, istanze) sale come blocco unico
 if(lift){const gone=new Set(done),seenTop=new Set(),q=new T.Matrix4(),w=new T.Vector3()
  for(const r of roots)r.traverse(o=>{if(!o.isInstancedMesh)return;for(let i=0;i<o.count;i++){o.getMatrixAt(i,q);w.setFromMatrixPosition(q).applyMatrix4(o.matrixWorld);q.elements[13]+=lift(w.x,w.z)/(o.matrixWorld.elements[5]||1);o.setMatrixAt(i,q)}o.instanceMatrix.needsUpdate=true})
  for(const o of list)if(!gone.has(o)){let t=o;while(t.parent&&t.parent!==scene&&!roots.includes(t.parent))t=t.parent;if(!t.parent||seenTop.has(t))continue;seenTop.add(t)
   if(roots.includes(t)&&(t.isGroup||/water/.test(t.material?.customProgramCacheKey?.()||'')||t.geometry?.boundingSphere?.radius>300))continue
   tick(0);const e=snap(t);let far=false;for(const k of [3,11,26]){tick(k);const f=snap(t);if(Math.hypot(e[12]-f[12],e[14]-f[14])>6)far=true}tick(0)
   const at=[e[12],0,e[14]],o0=lift.road?.(at[0],at[2]),inside=!far&&o0&&Math.abs(o0.d)>1&&Math.abs(o0.d)<o0.w+.7;if(inside)lift.push(at,Math.sign(o0.d),1)
   const y=far?0:lift(at[0],at[2]);if(y>.02||inside){const g=new T.Group();g.position.set(at[0]-e[12],y,at[2]-e[14]);t.parent.add(g);g.add(t)}}
 }
 const root=new T.Group();root.name='citta-ferma';let made=0
 for(const {m,cast,recv,cells} of bins.values())for(const c of cells.values()){
  const g=new T.BufferGeometry(),q=new Int8Array(c.n.length/3*4);for(let i=0;i<c.n.length/3;i++)for(let k=0;k<3;k++)q[i*4+k]=Math.round(c.n[i*3+k]*127)
  g.setAttribute('position',new T.Float32BufferAttribute(c.p,3));g.setAttribute('normal',new T.BufferAttribute(q,4,true));g.setAttribute('uv',new T.Float32BufferAttribute(c.u,2))
  g.setIndex(c.p.length/3>65535?new T.Uint32BufferAttribute(c.i,1):new T.Uint16BufferAttribute(c.i,1));g.computeBoundingSphere()
  const o=new T.Mesh(g,m);o.castShadow=cast;o.receiveShadow=recv;o.matrixAutoUpdate=false;if(c.tiny)o.userData.fine=fine[c.tiny-1][1];root.add(o);made++
 }
 for(const o of done){o.geometry.dispose();if(o.children.length){o.geometry=new T.BufferGeometry();o.visible=true;o.layers.disableAll()}else o.removeFromParent()}
 // rami rimasti vuoti
 const prune=o=>{for(const k of [...o.children])prune(k);if(!o.children.length&&(o.isGroup||o.type==='Object3D')&&o.parent)o.removeFromParent()}
 for(const r of roots)if(r.isGroup||r.type==='Object3D')prune(r)
 scene.add(root);root.updateMatrixWorld(true)
 return {root,before:list.length,merged:done.length,made,moving:moving.size}
}

// Bilancia le luci dell'ambiente: sole piu' basso e caldo, meno luce piatta, niente riflesso azzurro sulla strada.
export function balance(scene,sun,{elevation=36}={}){
 const d=sun.position.clone().sub(sun.target.position),r=d.length(),h=Math.hypot(d.x,d.z)||1,e=elevation*Math.PI/180
 d.set(d.x/h*Math.cos(e)*r,Math.sin(e)*r,d.z/h*Math.cos(e)*r);sun.position.copy(sun.target.position).add(d)
 sun.intensity=3.5;sun.color.set(0xffdfae)
 scene.traverse(o=>{if(o.isHemisphereLight)o.intensity=min(o.intensity,o.userData.cap||.72);else if(o.isDirectionalLight&&o!==sun)o.visible=false})
}
// Sceglie da che parte sta il sole: prova piu' direzioni e tiene quella che mette in ombra circa un terzo della strada.
export function aimSun(renderer,scene,sun,casters,track,{box,want=.34}={}){
 const N=256,pts=new Float32Array(N*4);for(let i=0;i<N;i++){const p=track.pose(track.L*i/N,((i*7)%5-2)*1.4);pts.set([p.x,(track.baseHeightAt?.(track.L*i/N)||0)+.3,p.z,1],i*4)}
 const pt=new T.DataTexture(pts,N,1,T.RGBAFormat,T.FloatType);pt.needsUpdate=true
 const rt=new T.WebGLRenderTarget(1024,1024,{depthTexture:new T.DepthTexture(1024,1024,T.UnsignedIntType)}),out=new T.WebGLRenderTarget(N,1),R=Math.hypot(box.x1-box.x0,box.z1-box.z0)/2,mid=new T.Vector3((box.x0+box.x1)/2,0,(box.z0+box.z1)/2),cam=new T.OrthographicCamera(-R,R,R,-R,10,1400)
 const m=new T.ShaderMaterial({depthTest:false,uniforms:{p:{value:pt},d:{value:rt.depthTexture},M:{value:new T.Matrix4()}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D p,d;uniform mat4 M;void main(){vec3 s=(M*vec4(texture2D(p,u).xyz,1.)).xyz*.5+.5;gl_FragColor=vec4(step(s.z-.003,texture2D(d,s.xy).r));}'})
 const pass=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1);pass.add(new T.Mesh(new T.PlaneGeometry(2,2),m))
 const depth=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide}),hide=[];scene.traverse(o=>{if((o.isMesh||o.isPoints||o.isSprite||o.isLine)&&o.visible&&!casters(o)){hide.push(o);o.visible=false}})
 const bg=scene.background,au=renderer.shadowMap.autoUpdate,nu=renderer.shadowMap.needsUpdate;scene.background=null;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false
 const d0=sun.position.clone().sub(sun.target.position),r=d0.length(),e=Math.asin(d0.y/r),a0=Math.atan2(d0.x,d0.z),px=new Uint8Array(N*4);let best=null
 for(let k=0;k<12;k++){const a=a0+k*Math.PI/6,d=new T.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e))
  cam.position.copy(mid).addScaledVector(d,700);cam.lookAt(mid);cam.updateMatrixWorld();scene.overrideMaterial=depth;renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,cam);scene.overrideMaterial=null
  m.uniforms.M.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);renderer.setRenderTarget(out);renderer.render(pass,flat);renderer.readRenderTargetPixels(out,0,0,N,1,px)
  let lit=0;for(let i=0;i<N;i++)lit+=px[i*4]>127;const dark=1-lit/N,err=Math.abs(dark-want);if(!best||err<best.err-.02)best={err,d,dark}}
 renderer.setRenderTarget(null);scene.background=bg;renderer.shadowMap.autoUpdate=au;renderer.shadowMap.needsUpdate=nu;for(const o of hide)o.visible=true
 sun.position.copy(sun.target.position).addScaledVector(best.d,r);rt.dispose();out.dispose();pt.dispose();m.dispose();depth.dispose();return best.dark
}
const VERT=`#include <project_vertex>
 {vec4 q=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 q=instanceMatrix*q;
 #endif
 cityP=(modelMatrix*q).xyz;}`
const HEAD=`varying vec3 cityP;uniform sampler2D cityDepth,cityAO;uniform mat4 cityM;uniform vec4 cityBox;uniform float citySoft;float cityK=1.;
 float cityLit(vec3 p){if(p.y<-50.)return 1.;vec3 nn=normalize(cross(dFdx(p),dFdy(p))+vec3(1e-6));if(dot(nn,cameraPosition-p)<0.)nn=-nn;vec4 q=cityM*vec4(p+nn*.32,1.);vec3 s=q.xyz*.5+.5;if(s.x<.002||s.y<.002||s.x>.998||s.y>.998||s.z>1.)return 1.;
  float r=0.;for(int i=0;i<8;i++){float a=float(i)*2.4+.7,d=sqrt(float(i)+.5)*citySoft;r+=step(s.z-.00045,texture2D(cityDepth,s.xy+vec2(cos(a),sin(a))*d).r);}return r/8.;}
 float cityOcc(vec3 p){if(p.y<-50.)return 1.;vec2 u=(p.xz-cityBox.xy)/cityBox.zw;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return 1.;vec4 t=texture2D(cityAO,u);float h=max(0.,p.y-t.g*30.);return mix(1.,t.r,exp(-h*.42));}
`
export function cityLight(renderer,scene,sun,casters,{box}){
 // --- ombra del sole su tutta la citta', una volta sola -----------------
 const size=renderer.capabilities.maxTextureSize>=8192?6144:4096,mk=(w,h,o={})=>new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType),minFilter:T.NearestFilter,magFilter:T.NearestFilter,...o})
 const dir=sun.position.clone().sub(sun.target.position).normalize(),mid=new T.Vector3((box.x0+box.x1)/2,0,(box.z0+box.z1)/2),R=Math.hypot(box.x1-box.x0,box.z1-box.z0)/2
 const cam=new T.OrthographicCamera(-R,R,R,-R,10,1400);cam.position.copy(mid).addScaledVector(dir,700);cam.lookAt(mid);cam.updateMatrixWorld()
 const depth=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide}),hide=[]
 scene.traverse(o=>{if((o.isMesh||o.isPoints||o.isSprite||o.isLine)&&o.visible&&!casters(o)){hide.push(o);o.visible=false}})
 const was={over:scene.overrideMaterial,bg:scene.background,auto:renderer.shadowMap.autoUpdate,need:renderer.shadowMap.needsUpdate}
 scene.overrideMaterial=depth;scene.background=null;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false
 const a=mk(size,size);renderer.setRenderTarget(a);renderer.clear();renderer.render(scene,cam)
 // --- altezze viste dall'alto -> quanto cielo vede ogni punto della strada ----------
 const W=box.x1-box.x0,Z=box.z1-box.z0,top=new T.OrthographicCamera(-W/2,W/2,Z/2,-Z/2,1,201);top.position.set(mid.x,200,mid.z);top.up.set(0,0,-1);top.lookAt(mid);top.updateMatrixWorld()
 const b=mk(2048,2048);renderer.setRenderTarget(b);renderer.clear();renderer.render(scene,top)
 scene.overrideMaterial=was.over;scene.background=was.bg;for(const o of hide)o.visible=true
 const ao=new T.WebGLRenderTarget(1024,1024,{type:T.UnsignedByteType,generateMipmaps:false}),pass=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
 pass.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,uniforms:{d:{value:b.depthTexture},w:{value:new T.Vector2(W,Z)}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 u;uniform sampler2D d;uniform vec2 w;float H(vec2 q){return 199.-texture2D(d,q).r*200.;}
  void main(){vec2 q=vec2(u.x,1.-u.y);float base=H(q);for(int i=0;i<16;i++){float a=float(i)*.785,r=i<8?3.:6.;base=min(base,H(q+vec2(cos(a),sin(a))*r/w));}base=max(0.,base);
   float o=0.;for(int i=0;i<48;i++){float a=float(i)*2.39996,r=.5+float(i)*.27;float h=H(q+vec2(cos(a),sin(a))*r/w)-base;o+=clamp((h-.5)/(r*1.3+.6),0.,1.)*(1.-float(i)/60.);}
   gl_FragColor=vec4(1.-.62*clamp(o/15.,0.,1.),clamp(base/30.,0.,1.),0.,1.);}`})))
 renderer.setRenderTarget(ao);renderer.render(pass,flat);renderer.setRenderTarget(null)
 renderer.shadowMap.autoUpdate=was.auto;renderer.shadowMap.needsUpdate=was.need;b.dispose();depth.dispose()
 const u={cityDepth:{value:a.depthTexture},cityAO:{value:ao.texture},cityM:{value:new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)},cityBox:{value:new T.Vector4(box.x0,box.z0,W,Z)},citySoft:{value:1.1/size}}
 const doneM=new WeakSet()
 // aggiunge luce e sfumature a un materiale (una volta). kind: 'citta' riceve anche la sfumatura verticale
 function patch(m,kind='citta'){
  if(!m||doneM.has(m)||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial))return;doneM.add(m)
  const before=m.onBeforeCompile,key=m.customProgramCacheKey?.bind(m)
  m.onBeforeCompile=(s,r)=>{before?.call(m,s,r);Object.assign(s.uniforms,u)
   s.vertexShader='varying vec3 cityP;\n'+s.vertexShader.replace('#include <project_vertex>',VERT)
   s.fragmentShader=HEAD+s.fragmentShader.replace('#include <lights_fragment_begin>',T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );\n#if UNROLLED_LOOP_INDEX == 0\n cityK=cityLit(cityP+normalize(cross(dFdx(cityP),dFdy(cityP)))*.06);directLight.color*=cityK;\n#endif'))
    .replace('#include <aomap_fragment>',`#include <aomap_fragment>
     {float k=cityOcc(cityP);vec3 sh=mix(vec3(.50,.56,.86),vec3(1.),cityK);reflectedLight.indirectDiffuse*=sh;reflectedLight.indirectSpecular*=mix(.6,1.,cityK);reflectedLight.indirectDiffuse*=mix(vec3(.42,.46,.74),vec3(1.),k);reflectedLight.indirectSpecular*=k;reflectedLight.directDiffuse*=mix(.72,1.,k);
     ${kind==='citta'?`float up=clamp(cityP.y/16.,0.,1.);reflectedLight.indirectDiffuse*=mix(vec3(.90,.88,1.02),vec3(1.10,1.05,.98),up);`:''}}`)}
  m.customProgramCacheKey=()=>(key?key():'')+'|'+(before?before.toString().length:0)+'luce-'+kind
  m.needsUpdate=true
 }
 return {patch,uniforms:u,dispose(){a.dispose();ao.dispose()}}
}
