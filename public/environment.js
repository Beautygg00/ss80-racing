import {buildPiazze,mercato} from './piazze.js'
import {buildSigns} from './palazzi.js'
import {createFacciate,penna} from './facciate.js'
import {schede,arreda,SALTA} from './vie.js'
// AMBIENTE. Scenario di Padova in stile glossy Mario Kart 8 / Rome Avanti su 3 piste:
// 0 = Prato della Valle (Golden Festival) | 1 = Centro Storico (Twilight + Onde Mobili + Assurdo) | 2 = Via Santa Sofia 80 (Morning Grand Prix)
// Contratto: buildEnvironment({scene,renderer,track,city,variant}) -> {streets,sun,update(clock,camera)}
import * as T from 'three'
import {mergeGeometries} from '/merge.js'
import {angle} from './drive.js'
import {
 createPadovaEnv,
 createAtmosphericSkyMaterial,
 createCobbleRoadPack,
 createPiazzaPack,
 createRoofPack,
 createTurfPack,
 createBrickPack,
 createLeadDomePack,

 createBannerTexture,
 createCloudTexture,
} from './textures.js'
import {bakeWorldLightmap,applyWorldLightmap} from './lightmap.js'
import {buildAllLandmarks} from './landmarks.js'

const V=T.Vector3,pi=Math.PI,{sin,cos,abs,min,max,hypot,floor,atan2}=Math
let seed=80
const rand=()=>((seed=(seed*16807)%2147483647)/2147483647)

export async function buildEnvironment({scene,renderer,track,city,variant}){
 const mood=variant===1?'twilight':variant===2?'morning':'golden'
 seed=variant===3?3333:variant===2?8080:variant===1?404:80
 const {pose,L,segments}=track
 const baseH=s=>track.baseHeightAt?track.baseHeightAt(s):0
 const isInWave=s=>{
  const sw=((s%L)+L)%L
  return (track.waves||[]).some(([s0,s1])=>sw>=s0-1&&sw<=s1+1)
 }

 // --- LUCI, ATMOSFERA RAYLEIGH/MIE & PMREM PER MOOD ---
 const envMap=createPadovaEnv(renderer,mood)
 scene.environment=envMap
 scene.background=new T.Color(mood==='twilight'?0x1c2864:mood==='morning'?0x4fbaff:0x4aaeff)
 scene.fog=new T.FogExp2(mood==='twilight'?0x36366e:mood==='morning'?0xa8e0ff:0xffcfa0,mood==='twilight'?0.0014:0.00098)

 const sunPos=mood==='twilight'?new V(180,145,-210):mood==='morning'?new V(-150,245,165):new V(-185,185,160)
 const sun=new T.DirectionalLight(
  mood==='twilight'?0x9ab8ff:mood==='morning'?0xfff4d8:0xffdfb0,
  mood==='twilight'?1.45:mood==='morning'?2.65:2.55
 )
 sun.position.copy(sunPos)
 sun.castShadow=true
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 renderer.shadowMap.needsUpdate=true
 sun.shadow.radius=2.2
 Object.assign(sun.shadow.camera,{left:-360,right:380,bottom:-400,top:340,near:10,far:900})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(2048,2048)
 sun.shadow.bias=-0.00018
 sun.shadow.normalBias=0.06
 const hemi=new T.HemisphereLight(
  mood==='twilight'?0x4a5aa8:mood==='morning'?0x7ad0ff:0x76b8ff,
  mood==='twilight'?0x804258:mood==='morning'?0x7f74aa:0x9b6e9e,
  mood==='twilight'?1.3:1.12
 )
 hemi.userData.cap=mood==='twilight'?1.3:.95
 const rimFill=new T.DirectionalLight(mood==='twilight'?0xff9d5c:0x6ba8ff,mood==='twilight'?0.34:0.42)
 rimFill.position.set(190,90,-220)
 scene.add(sun,hemi,rimFill)

 // --- SKY DOME FISICO RAYLEIGH/MIE + NUVOLE ---
 const skyMat=createAtmosphericSkyMaterial(sunPos,mood)
 const sky=new T.Mesh(new T.SphereGeometry(780,40,28),skyMat)
 scene.add(sky)
 const cloudTex=createCloudTexture(mood)
 const cloudMat=new T.SpriteMaterial({map:cloudTex,transparent:true,depthWrite:false,fog:false,opacity:mood==='twilight'?0.62:0.86})
 const clouds=[]
 for(let i=0;i<24;i++){
  const sp=new T.Sprite(cloudMat)
  const a=(i/24)*pi*2+rand()*0.25,r=380+rand()*160,y=65+rand()*105
  sp.position.set(sin(a)*r,y,cos(a)*r)
  const sc=110+rand()*85
  sp.scale.set(sc,sc*0.40,1)
  sky.add(sp)
  clouds.push({sp,a,r,y,spd:0.004+rand()*0.006})
 }

 // --- LIGHTMAP WORLD-SPACE BAKED + AO + POZZE LUCE CALDA ---
 // Spatial culling per pista: costruisci solo edifici/strade/alberi vicini al tracciato attivo!
 const segSample=segments.filter((_,i)=>i%2===0)
 const nearTrack=(x,z,rad)=>{const r2=rad*rad;for(const o of segSample){if((o.x-x)**2+(o.z-z)**2<r2)return true}return false}
 let trackCx=0,trackCz=0
 for(const o of segSample){trackCx+=o.x;trackCz+=o.z}
 if(segSample.length){trackCx/=segSample.length;trackCz/=segSample.length}
 const HERO_KINDS=new Set(['santa_giustina','il_santo','casa_ss80','chiesa_santa_sofia'])
 const nuove=new Set(variant===3?[]:city.casePiazze||[]) // le case aggiunte per LE PIAZZE non toccano le altre piste
 const activeBuildings=(city.buildings||[]).filter(b=>!SALTA[variant]?.has(b[0])&&!nuove.has(b[0])).filter(b=>{
  const poly=b[2],kind=b[3]||'std'
  if(!poly||poly.length<4)return false
  if(HERO_KINDS.has(kind))return true
  let bx=0,bz=0
  for(const [x,z] of poly){bx+=x;bz+=z}
  bx/=poly.length;bz/=poly.length
  return nearTrack(bx,bz,195)
 })

 const ic=city.islandCenter||[40.4,8.3]
 const extraLamps=[[ -16,76,42,1.1 ]]
 if(city.ss80Pos)extraLamps.push([city.ss80Pos[0],city.ss80Pos[1],44,1.35])
 if(city.gattamelata)extraLamps.push([city.gattamelata[0],city.gattamelata[1],38,1.15])
 if(city.canalCrossings)for(const [cx,cz] of city.canalCrossings)extraLamps.push([cx,cz,34,cx<0?.45:1.2])
 const lightmap=bakeWorldLightmap({city,track,buildings:activeBuildings,mood,lamps:extraLamps,size:1024})

 // --- PACK TEXTURE & MATERIALI GLOSSY ---
 const cobble=createCobbleRoadPack(mood)
 const piazza=createPiazzaPack()
 const roofPack=createRoofPack()
 const turfPack=createTurfPack()
 const brickPack=createBrickPack('#c45b3a','#aa472a')
 const leadPack=createLeadDomePack()

 const mats=new Map()
 const getMat=(key,factory)=>{if(!mats.has(key))mats.set(key,factory());return mats.get(key)}
 const std=(key,opts)=>getMat(key,()=>new T.MeshStandardMaterial({envMap,envMapIntensity:0.65,...opts}))
 const phys=(key,opts)=>getMat(key,()=>new T.MeshPhysicalMaterial({envMap,envMapIntensity:0.85,...opts}))

 const stoneMat=std('stone',{color:0xf2e4cc,roughness:0.62,metalness:0.01,envMapIntensity:0.42})
 const darkMat=phys('dark',{color:0x1d233c,roughness:0.36,metalness:0.25,clearcoat:0.45,clearcoatRoughness:0.2})
 const redBarrierMat=phys('redBar',{color:mood==='twilight'?0xff2a38:0xf02a2a,roughness:0.22,metalness:0.08,clearcoat:0.9,clearcoatRoughness:0.1})
 const whiteBarrierMat=phys('whiteBar',{color:0xfff7ec,roughness:0.28,metalness:0.04,clearcoat:0.75,clearcoatRoughness:0.14})
 const goldMat=phys('gold',{color:0xffca33,roughness:0.22,metalness:0.88,envMapIntensity:1.35})
 const metalDarkMat=phys('iron',{color:0x232933,roughness:0.32,metalness:0.72,envMapIntensity:1.0})
 const glassGlowMat=new T.MeshBasicMaterial({color:0xffeaa0,toneMapped:false})
 const neonCyanMat=new T.MeshBasicMaterial({color:0x00f6ff,toneMapped:false})
 const neonGoldMat=new T.MeshBasicMaterial({color:0xffd428,toneMapped:false})
 const neonPinkMat=new T.MeshBasicMaterial({color:0xff3aa0,toneMapped:false})

 const roofMat=std('roof',{
  map:roofPack.map,normalMap:roofPack.normalMap,roughnessMap:roofPack.roughnessMap,
  normalScale:new T.Vector2(1.2,1.2),roughness:0.78,metalness:0.04,
  envMapIntensity:0.6,side:T.DoubleSide
 })
 const piazzaMat=std('piazza',{
  map:piazza.map,normalMap:piazza.normalMap,roughnessMap:piazza.roughnessMap,
  normalScale:new T.Vector2(0.85,0.85),roughness:0.95,metalness:0.0,envMapIntensity:0.32
 })
 const roadMat=phys('road',{
  map:cobble.map,normalMap:cobble.normalMap,roughnessMap:cobble.roughnessMap,
  normalScale:new T.Vector2(1.65,1.65),
  roughness:mood==='twilight'?0.72:0.78,
  metalness:mood==='twilight'?0.08:0.04,
  clearcoat:mood==='twilight'?0.52:mood==='morning'?0.28:0.38,
  clearcoatRoughness:mood==='twilight'?0.3:mood==='morning'?0.36:0.28,
  envMapIntensity:mood==='twilight'?0.88:0.74,
  side:T.DoubleSide
 })
 const waveRoadMat=phys('waveRoad',{
  map:cobble.map,normalMap:cobble.normalMap,roughnessMap:cobble.roughnessMap,
  normalScale:new T.Vector2(1.6,1.6),roughness:0.62,metalness:0.1,
  clearcoat:0.55,clearcoatRoughness:0.28,envMapIntensity:0.86,
  emissive:new T.Color(mood==='twilight'?0x0a2e55:0x0b3a4a),emissiveIntensity:0.3,side:T.DoubleSide
 })
 const curbBaseMat=std('curbBase',{color:0xece0cb,roughness:0.56,metalness:0.02,envMapIntensity:0.55,side:T.DoubleSide})
 const turfMat=std('turf',{
  map:turfPack.map,normalMap:turfPack.normalMap,normalScale:new T.Vector2(0.65,0.65),
  roughness:0.82,metalness:0.0,envMapIntensity:0.38
 })
 const brickMat=std('brick',{
  map:brickPack.map,normalMap:brickPack.normalMap,roughnessMap:brickPack.roughnessMap,
  normalScale:new T.Vector2(1.05,1.05),roughness:0.84,metalness:0.02,envMapIntensity:0.52,side:T.DoubleSide
 })
 brickMat.userData.mattoni=1
 const blindMat=std('cieco',{color:0x7a4632,roughness:.95})
 const leadMat=phys('lead',{
  map:leadPack.map,normalMap:leadPack.normalMap,roughnessMap:leadPack.roughnessMap,
  normalScale:new T.Vector2(1.05,1.05),roughness:0.62,metalness:0.54,
  clearcoat:0.24,clearcoatRoughness:0.34,envMapIntensity:0.88
 })
 // --- ACQUA ANIMATA LUCIDA ---
 const ripple={value:0}
 const waterMat=phys('water',{
  color:mood==='twilight'?0x1f7391:0x0b738c,emissive:mood==='twilight'?0x1d6f96:0x000000,emissiveIntensity:.75,roughness:0.08,metalness:0.18,
  clearcoat:1.0,clearcoatRoughness:0.05,envMapIntensity:mood==='twilight'?1.35:1.18
 })
 waterMat.onBeforeCompile=shader=>{
  shader.uniforms.uTime=ripple
  shader.uniforms.uSkyTint={value:new T.Color(mood==='twilight'?0x6c5888:mood==='golden'?0xffc88a:0x389ee0)}
  shader.vertexShader='varying vec3 vWPos;\n'+shader.vertexShader.replace(
   '#include <begin_vertex>','#include <begin_vertex>\nvWPos=(modelMatrix*vec4(transformed,1.0)).xyz;'
  )
  shader.fragmentShader='uniform float uTime;uniform vec3 uSkyTint;varying vec3 vWPos;\n'+shader.fragmentShader.replace(
   '#include <opaque_fragment>',
   `float w1=sin(vWPos.x*0.52+uTime*1.9+sin(vWPos.z*0.38+uTime*1.2)*1.5);
    float w2=sin(vWPos.z*0.88-uTime*2.3+cos(vWPos.x*0.62)*1.1);
    float spec=smoothstep(1.36,1.98,w1+w2);
    float fres=pow(1.0-abs(dot(normalize(normal),normalize(vViewPosition))),3.2);
    outgoingLight=mix(outgoingLight,uSkyTint,fres*0.42)+vec3(1.0,0.97,0.9)*spec*0.38;
    #include <opaque_fragment>`
  )
 }
 waterMat.customProgramCacheKey=()=>'padova-water-'+mood
 // stessa acqua, ma col nome diverso: quella del Naviglio si alza col terreno (lighting.js lascia in piano solo 'water')
 const acquaMat=waterMat.clone();acquaMat.envMapIntensity=.3;acquaMat.clearcoat=.25;acquaMat.roughness=.3;acquaMat.metalness=0;acquaMat.color.set(0x12708c);acquaMat.emissive.set(0x0f6a86);acquaMat.emissiveIntensity=.5;acquaMat.onBeforeCompile=waterMat.onBeforeCompile;acquaMat.customProgramCacheKey=()=>'padova-naviglio-'+mood

 // --- HELPER COSTRUZIONE ---
 const world=new T.Group();scene.add(world)
 const animGroup=new T.Group();scene.add(animGroup)
 const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
 const place=(o,s,d=0,yOff=0)=>{const {x,z,a}=pose(s,d);o.position.set(x,baseH(s)+yOff,z);o.rotation.y=-a;return o}
 const cubeGeo=new T.BoxGeometry(1,1,1)
 const ballGeo=new T.SphereGeometry(1,12,8)
 const addMesh=(p,g,mat,x=0,y=0,z=0)=>{const m=new T.Mesh(g,mat);m.position.set(x,y,z);p.add(m);return m}
 const box=(p,mat,x,y,z,w,h,d)=>{const m=addMesh(p,cubeGeo,mat,x,y,z);m.scale.set(w,h,d);return m}
 const oval=(p,mat,x,y,z,w,h,d)=>{const m=addMesh(p,ballGeo,mat,x,y,z);m.scale.set(w,h,d);return m}
 const cyl=(p,mat,x,y,z,r,h,t=r,n=12)=>addMesh(p,new T.CylinderGeometry(t,r,h,n),mat,x,y,z)
 const edge=(p,q,y,w,h,mat,par=world)=>{
  const [x,z]=p,[u,v]=q
  const m=box(par,mat,(x+u)/2,y,(z+v)/2,w,h,hypot(u-x,v-z)+0.06)
  m.rotation.y=atan2(u-x,v-z);return m
 }
 const edge3D=(p,q,w,h,mat,par=world)=>{
  const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,mz=(p[2]+q[2])/2
  const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2]
  const len=hypot(dx,dy,dz)||0.01
  const m=box(par,mat,mx,my,mz,w,h,len+0.08)
  m.lookAt(q[0],q[1],q[2]);return m
 }
 function makeGeo(v,uv,ix){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(v,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(ix);g.computeVertexNormals();return g
 }
 function groundPoly(poly,y,mat,uvScale=6,par=world){
  if(!poly||poly.length<3)return null
  const shape=new T.Shape(poly.map(([x,z])=>new T.Vector2(x,-z)))
  const g=new T.ShapeGeometry(shape);g.rotateX(-pi/2)
  const uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/uvScale,uv.getY(i)/uvScale)
  return addMesh(par,g,mat,0,y,0)
 }
 function pitchedRoof(poly,baseY,height,mat,par=world){
  if(!poly||poly.length<4)return
  const pts=poly.slice(0,-1)
  if(pts.length<3)return
  let cx=0,cz=0,minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity
  for(const [x,z] of pts){
   cx+=x;cz+=z;if(x<minX)minX=x;if(x>maxX)maxX=x;if(z<minZ)minZ=z;if(z>maxZ)maxZ=z
  }
  cx/=pts.length;cz/=pts.length
  const span=hypot(maxX-minX,maxZ-minZ)
  if(pts.length>12||span>68){groundPoly(poly,baseY+0.05,mat,4.5,par);return}
  const v=[],uv=[],ix=[]
  const eaves=pts.map(([x,z])=>{const dx=x-cx,dz=z-cz,dl=hypot(dx,dz)||1;return [x+dx/dl*0.32,z+dz/dl*0.32]})
  const rx=maxX-minX,rz=maxZ-minZ
  const axisX=rx>=rz?1:0,axisZ=rx>=rz?0:1
  const ridgeHalf=min(abs(rx-rz)*0.28,span*0.18)
  const ridgeA=[cx-axisX*ridgeHalf,cz-axisZ*ridgeHalf]
  const ridgeB=[cx+axisX*ridgeHalf,cz+axisZ*ridgeHalf]
  const apex=([x,z])=>((x-ridgeA[0])**2+(z-ridgeA[1])**2)<((x-ridgeB[0])**2+(z-ridgeB[1])**2)?ridgeA:ridgeB
  for(let i=0;i<eaves.length;i++){
   const p=eaves[i],q=eaves[(i+1)%eaves.length]
   const r1=apex(p),r2=apex(q),len=hypot(q[0]-p[0],q[1]-p[1])
   if(len<0.5)continue
   const base=v.length/3
   v.push(p[0],baseY,p[1], q[0],baseY,q[1], r2[0],baseY+height,r2[1], r1[0],baseY+height,r1[1])
   const us=len/4.2,vs=max(1,hypot(height,len*0.35)/3.4)
   uv.push(0,0, us,0, us*0.85,vs, us*0.15,vs)
   ix.push(base,base+1,base+2, base,base+2,base+3)
  }
  par.add(new T.Mesh(makeGeo(v,uv,ix),mat))
  if(span>14&&span<45){
   const ch=box(par,stoneMat,cx+(rand()-.5)*2.5,baseY+height+0.7,cz+(rand()-.5)*2.5,0.8,1.55,0.8)
   box(par,roofMat,ch.position.x,baseY+height+1.52,ch.position.z,1.1,0.2,1.1)
  }
 }

 // --- STRADA 3D (SEGUE LE COLLINE!) + VIADOTTI IN PIETRA SOTTO I TRATTI SOPRAELEVATI ---
 function buildRibbon(off,yOff,mat,scale=11.5,skipWaves=true){
  const C=6,v=[],uv=[],ix=[]
  for(let i=0;i<=segments.length;i++){
   const s=segments[i]?.s??L
   const y=baseH(s)+yOff
   const p=pose(s)
   for(let c=0;c<=C;c++){ // piu' colonne: in curva la riga di mezzeria resta dritta
    const j=c/C*2-1,{x,z}=pose(s,j*(p.w+off))
    v.push(x,y,z);uv.push(c/C,s/scale)
   }
   if(i){
    const sPrev=segments[i-1]?.s??0
    if(!skipWaves||!(isInWave(s)&&isInWave(sPrev))){
     for(let c=0;c<C;c++){const k=i*(C+1)+c,q=k-C-1;ix.push(q,q+1,k, k,q+1,k+1)}
    }
   }
  }
  const m=new T.Mesh(makeGeo(v,uv,ix),mat);m.receiveShadow=true;scene.add(m);return m
 }
 buildRibbon(0,0.0,roadMat,11.5,true)
 buildRibbon(1.55,-0.03,curbBaseMat,10,true)
 // via pedonale: niente mezzeria (stesso porfido, preso dal lato) e a destra la corsia di lastre grigie lisce
 for(const [s0,s1] of track.pedonale||[]){
  const c=document.createElement('canvas');c.width=128;c.height=256;const k=c.getContext('2d');k.fillStyle='#6d6c78';k.fillRect(0,0,128,256);for(let r=0;r<4;r++)for(let q=0;q<2;q++){k.fillStyle=['#a3a2ac','#9a99a5','#aba9b0','#9f9da6'][(r*3+q*2)%4];k.fillRect(q*64+2,r*64+2,60,60)}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8
  const lastre=phys('lastreRoma',{map:t,roughness:.62,metalness:0,envMapIntensity:.5});applyWorldLightmap(lastre,lightmap,mood==='twilight'?.62:.32,'wlm')
  const nastro=(ja,jb,y,mat,uv)=>{const v=[],w=[],ix=[];let i=0;for(let s=s0;s<=s1;s+=1.5,i++){const p=pose(s);for(const j of[ja,jb]){const q=pose(s,j*p.w);v.push(q.x,baseH(s)+y,q.z);w.push(...uv(j,s))}if(i){const a=i*2-2;ix.push(a,a+1,a+2,a+2,a+1,a+3)}}const m=new T.Mesh(makeGeo(v,w,ix),mat);m.receiveShadow=true;scene.add(m)}
  nastro(-.09,.09,.012,roadMat,(j,s)=>[(j+1)/2+.2,s/11.5]);nastro(.36,.74,.014,lastre,(j,s)=>[(j-.36)/.38,s/3.2])
 }

 // Spalle / muri viadotto in pietra veneziana sotto ogni collina statica!
 for(const [s0,s1] of (track.hills||[])){
  for(let s=s0;s<s1;s+=4){
   const y0=baseH(s),y1=baseH(min(s1,s+4))
   const hy=max(y0,y1)
   if(hy<0.35)continue
   const p0=pose(s),p1=pose(min(s1,s+4))
   for(const j of [-1,1]){
    const a=pose(s,j*(p0.w+0.35)),b=pose(min(s1,s+4),j*(p1.w+0.35))
    edge([a.x,a.z],[b.x,b.z],hy*0.5-0.15,0.48,hy+0.35,stoneMat)
   }
   if(floor(s)%16===0&&hy>1.8){
    for(const j of [-1,1]){
     const a=pose(s,j*(p0.w+0.42))
     cyl(world,stoneMat,a.x,hy*0.5,a.z,0.52,hy+0.2,0.42,10)
    }
   }
  }
 }

 // --- TRATTI A ONDE MOBILI DINAMICHE ("ALTO E BASSO CHE SI MUOVE"!) ---
 const waveMeshes=[]
 for(const wSpec of (track.waves||[])){
  const [s0,s1]=wSpec
  const segs=Math.max(24,Math.round((s1-s0)/2.5))
  const v=new Float32Array((segs+1)*2*3)
  const uv=new Float32Array((segs+1)*2*2)
  const ix=[]
  const railPos=[new Float32Array((segs+1)*2*3),new Float32Array((segs+1)*2*3)]
  const railIx=[]
  const meta=[]
  for(let i=0;i<=segs;i++){
   const s=max(0,min(L,(s0-0.6)+((s1-s0)+1.2)*(i/segs)))
   const p=pose(s)
   const pL=pose(s,-p.w),pR=pose(s,p.w)
   const rL=pose(s,-(p.w+0.22)),rR=pose(s,p.w+0.22)
   meta.push({s,pL,pR,rL,rR})
   const k=i*2
   uv[k*2]=0;uv[k*2+1]=s/11.5
   uv[(k+1)*2]=1;uv[(k+1)*2+1]=s/11.5
   if(i){
    ix.push(k-2,k-1,k, k,k-1,k+1)
    railIx.push(k-2,k-1,k, k,k-1,k+1)
   }
  }
  const roadG=new T.BufferGeometry()
  roadG.setAttribute('position',new T.BufferAttribute(v,3))
  roadG.setAttribute('uv',new T.BufferAttribute(uv,2))
  roadG.setIndex(ix)
  const rMesh=new T.Mesh(roadG,waveRoadMat);rMesh.receiveShadow=true;animGroup.add(rMesh)

  const railGs=railPos.map(arr=>{
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(arr,3));g.setIndex(railIx)
   const rm=new T.Mesh(g,new T.MeshBasicMaterial({color:mood==='twilight'?0x00e5ff:0xffd828,side:T.DoubleSide,toneMapped:false}))
   animGroup.add(rm);return g
  })
  // Soglie luminose di ingresso/uscita onda per chiudere visivamente il raccordo!
  for(const se of [s0,s1]){
   const sg=place(group(world),se,0,0.03),sw=pose(se).w
   box(sg,neonCyanMat,0,0.02,0,sw*2+0.5,0.06,0.55)
   for(const j of [-1,1])box(sg,neonGoldMat,j*(sw+0.25),0.55,0,0.42,1.1,0.7)
  }
  // Segnali luminosi laterali puliti sopra la sponda neon
  const sideBarMeshes=[]
  for(let i=2;i<segs-1;i+=4){
   for(const j of [-1,1]){
    const sb=new T.Mesh(cubeGeo,j>0?neonGoldMat:neonCyanMat)
    sb.scale.set(0.24,0.16,2.0)
    animGroup.add(sb)
    sideBarMeshes.push({sb,i,j})
   }
  }
  waveMeshes.push({meta,roadG,railGs,sideBarMeshes})
 }
 function updateWaves(){
  for(const wm of waveMeshes){
   const pa=wm.roadG.attributes.position.array
   const rL=wm.railGs[0].attributes.position.array
   const rR=wm.railGs[1].attributes.position.array
   for(let i=0;i<wm.meta.length;i++){
    const {s,pL,pR,rL:rl,rR:rr}=wm.meta[i]
    const y=baseH(s)+0.025
    const k=i*6
    pa[k]=pL.x;pa[k+1]=y;pa[k+2]=pL.z
    pa[k+3]=pR.x;pa[k+4]=y;pa[k+5]=pR.z
    rL[k]=rl.x;rL[k+1]=y+0.02;rL[k+2]=rl.z
    rL[k+3]=rl.x;rL[k+4]=y+0.78;rL[k+5]=rl.z
    rR[k]=rr.x;rR[k+1]=y+0.02;rR[k+2]=rr.z
    rR[k+3]=rr.x;rR[k+4]=y+0.78;rR[k+5]=rr.z
   }
   wm.roadG.attributes.position.needsUpdate=true;wm.roadG.computeVertexNormals()
   wm.railGs[0].attributes.position.needsUpdate=true
   wm.railGs[1].attributes.position.needsUpdate=true
   for(const {sb,i,j} of wm.sideBarMeshes){
    const m=wm.meta[i],y=baseH(m.s)+0.025,pt=j<0?m.rL:m.rR
    sb.position.set(pt.x,y+0.88,pt.z)
    sb.rotation.y=-pose(m.s).a
   }
  }
 }

 // --- TERRENO, PIAZZA, ISOLE, PONTI E CANALI ---
 // Verde campagna/parco padovano all'orizzonte + lastricato storico centrale
 const outerGroundMat=std('outerGround',{color:mood==='twilight'?0x2a3548:mood==='golden'?0x7ea062:0x6fa868,roughness:0.95,metalness:0.0,envMapIntensity:0.2})
 groundPoly([[-1300,-1500],[1400,-1500],[1400,1150],[-1300,1150]],-0.25,outerGroundMat,48)
 groundPoly([[-760,-1240],[1020,-1240],[1020,680],[-760,680]],-0.21,piazzaMat,9.5)
 const sideRoadMat=std('sideRoad',{color:mood==='twilight'?0x363a4e:0x666876,roughness:0.54,metalness:0.08,envMapIntensity:0.6})
 for(const line of city.roads)for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i]
  if(!nearTrack((x+u)*0.5,(z+v)*0.5,210))continue
  const m=box(world,sideRoadMat,(x+u)/2,-0.175,(z+v)/2,6.2,0.02,hypot(u-x,v-z)+0.8)
  m.rotation.y=atan2(u-x,v-z)
 }
 groundPoly(city.square,-0.145,piazzaMat,7.5)

 const onRoad=(x,z,pad=2.0)=>segments.some(o=>(o.x-x)**2+(o.z-z)**2<(o.w+pad)**2)
 groundPoly(city.water,-0.115,waterMat,20,scene)
 if(city.canals)for(const cp of city.canals){
  let m=null
  if(cp===city.canals[1]&&city.naviglio){ // sale col ponte: vicino alla strada resta un metro sotto, cosi' chi guida la vede
   const v=[],uv=[],ix=[],[A,B]=city.naviglio,Q=6;A.forEach((a,i)=>{const b=B[i],d=min(...segments.map(o=>hypot(o.x-(a[0]+b[0])/2,o.z-(a[1]+b[1])/2))),t=min(1,max(0,(d-26)/28)),y=-.95+.8*t*t*(3-2*t)
    for(let q=0;q<=Q;q++){const x=a[0]+(b[0]-a[0])*q/Q,z=a[1]+(b[1]-a[1])*q/Q;v.push(x,y,z);uv.push(x/20,z/20);if(i&&q){const k=i*(Q+1)+q;ix.push(k-1-Q-1,k-Q-1,k-1,k-1,k-Q-1,k)}}})
   const g=makeGeo(v,uv,ix);m=new T.Mesh(g,acquaMat);world.add(m)
  }else m=groundPoly(cp,-0.125,waterMat,20,scene)
  if(m)m.receiveShadow=true
  for(let i=0;i<cp.length-1;i++){
   const p=cp[i],q=cp[i+1],d=hypot(q[0]-p[0],q[1]-p[1])
   if(d<40&&d>0.5){
    const mx=(p[0]+q[0])/2,mz=(p[1]+q[1])/2
    if(!onRoad(p[0],p[1],2.2)&&!onRoad(q[0],q[1],2.2)&&!onRoad(mx,mz,2.2)){
     edge(p,q,0.12,0.52,0.48,stoneMat)
    }
   }
  }
 }
 // Ponte della Morte & ponte Businello sul Canale Santa Chiara (solo su variant 1!)
 const balaMat=std('balaustra',{color:0xfaf5ea,roughness:.8,emissive:0x8d8794,emissiveIntensity:.55})
 if(variant===1&&city.canalCrossings){
  for(const [cx,cz] of city.canalCrossings){
   let best=segments[0],bd=Infinity
   for(const sg of segments){const d=(sg.x-cx)**2+(sg.z-cz)**2;if(d<bd){bd=d;best=sg}}
   // parapetti a pezzi corti: seguono la curva invece di tagliarla
   for(let k=-4;k<=4;k++){const bg=place(group(world),best.s+k*1.7,0),bx0=pose(best.s+k*1.7).w+1.35
    for(const j of [-1,1]){const bx=j*bx0;if(cx<0){box(bg,balaMat,bx,.16,0,.5,.32,1.95);box(bg,balaMat,bx,1.12,0,.5,.16,2.0);for(let q=0;q<5;q++){const z=-.78+q*.39;cyl(bg,balaMat,bx,.48,z,.07,.34,.13,8);cyl(bg,balaMat,bx,.85,z,.11,.4,.06,8)}}else{box(bg,stoneMat,bx,0.62,0,0.44,1.24,1.95);box(bg,stoneMat,bx,1.3,0,0.62,0.22,2.0)}
     if(k%4===0){box(bg,stoneMat,bx,0.95,0,0.82,1.9,0.82);cyl(bg,metalDarkMat,bx,2.85,0,0.08,2.2,0.06,8);const gl=new T.Mesh(ballGeo,glassGlowMat);gl.position.set(bx,4.15,0);gl.scale.setScalar(0.32);bg.add(gl)}}
   }
  }
 }

 groundPoly(city.island,-0.092,stoneMat,8)
 groundPoly(city.island.map(([x,z])=>[ic[0]+(x-ic[0])*0.875,ic[1]+(z-ic[1])*0.917]),-0.080,turfMat,14)
 for(const bridge of city.bridges){const [x,z]=bridge[0];edge([ic[0],ic[1]],[x,z],-0.072,5.4,0.02,stoneMat)}
 cyl(world,stoneMat,ic[0],-0.070,ic[1],12.5,0.032,12.5,48)
 for(const grass of city.grass)groundPoly(grass,-0.072,turfMat,14)
 for(const bridge of city.bridges)groundPoly(bridge,-0.042,stoneMat,6)
 for(const ring of [city.water,city.island])ring.forEach((p,i)=>edge(p,ring[(i+1)%ring.length],0.06,0.46,0.36,stoneMat))

 // --- ISOLA MEMMIA MONUMENTALE ---
 const lampPost=(par,x,z,h=5.4,y0=0)=>{
  const lg=group(par,x,y0,z)
  cyl(lg,metalDarkMat,0,0.35,0,0.24,0.7,0.16,8)
  cyl(lg,metalDarkMat,0,h*0.5,0,0.09,h,0.065,8)
  box(lg,metalDarkMat,0,h-0.45,0,1.05,0.08,0.1)
  for(const [gx,gy] of [[-0.5,h-0.18],[0,h+0.2],[0.5,h-0.18]]){
   const gl=new T.Mesh(ballGeo,glassGlowMat);gl.position.set(gx,gy,0);gl.scale.setScalar(mood==='twilight'?0.34:0.26);lg.add(gl)
   cyl(lg,metalDarkMat,gx,gy-0.25,0,0.12,0.16,0.18,8)
  }
 }
 const obelisk=(par,x,z)=>{
  const og=group(par,x,0,z)
  box(og,stoneMat,0,0.55,0,1.9,1.1,1.9);box(og,stoneMat,0,1.8,0,1.35,1.5,1.35);box(og,stoneMat,0,2.75,0,1.6,0.32,1.6)
  cyl(og,stoneMat,0,6.6,0,0.58,7.4,0.26,4).rotation.y=pi/4
  cyl(og,stoneMat,0,10.55,0,0.28,0.5,0.04,4).rotation.y=pi/4
  const top=new T.Mesh(ballGeo,goldMat);top.position.set(0,11.0,0);top.scale.setScalar(0.26);og.add(top)
 }
 const urnPedestal=(par,x,z)=>{
  const ug=group(par,x,0,z)
  box(ug,stoneMat,0,0.4,0,1.15,0.8,1.15);box(ug,stoneMat,0,1.15,0,0.85,0.75,0.85)
  cyl(ug,stoneMat,0,1.72,0,0.28,0.45,0.52,12);cyl(ug,stoneMat,0,2.15,0,0.52,0.45,0.36,12);cyl(ug,stoneMat,0,2.45,0,0.36,0.18,0.58,12)
 }
 for(const bm of (city.bridgeMeta||[])){
  const tx=-bm.uz,tz=bm.ux,halfL=bm.len*0.5+0.6,halfW=bm.wid*0.5+0.2
  for(const side of [-1,1]){
   const p1=[bm.cx-bm.ux*halfL+tx*side*halfW,bm.cz-bm.uz*halfL+tz*side*halfW]
   const p2=[bm.cx+bm.ux*halfL+tx*side*halfW,bm.cz+bm.uz*halfL+tz*side*halfW]
   edge(p1,p2,0.55,0.36,0.92,stoneMat);edge(p1,p2,1.08,0.5,0.18,stoneMat)
   obelisk(world,p2[0],p2[1]);urnPedestal(world,p1[0],p1[1])
   lampPost(world,bm.cx+tx*side*(halfW+0.15),bm.cz+tz*side*(halfW+0.15),5.3)
  }
  for(const frac of [0.35,0.68])for(const s of [-1,1]){
   lampPost(world,ic[0]+(bm.cx-ic[0])*frac+tx*s*3.4,ic[1]+(bm.cz-ic[1])*frac+tz*s*3.4,5.1)
  }
 }
 for(const [x,z] of city.statues){
  const o=group(world,x,0,z);o.rotation.y=atan2(x-ic[0],z-ic[1])
  for(const [y,w,h] of [[0.28,1.52,0.64],[1.22,1.06,1.52],[2.02,1.38,0.22],[2.25,1.02,0.30]])box(o,stoneMat,0,y,0,w,h,w)
  cyl(o,stoneMat,0,3.06,0,0.48,1.48,0.34,10);oval(o,stoneMat,0,3.78,0,0.45,0.55,0.34);oval(o,stoneMat,0,4.42,0,0.24,0.32,0.27)
  const armSide=rand()>.5?1:-1
  const arm=cyl(o,stoneMat,armSide*0.42,3.62,0.12,0.14,0.72,0.1,8);arm.rotation.z=armSide*(0.6+rand()*0.5);arm.rotation.x=-0.3-rand()*0.4
 }
 // Fontana monumentale centrale di Prato
 cyl(world,stoneMat,ic[0],0.45,ic[1],7.4,0.96,7.4,48);cyl(world,stoneMat,ic[0],1.02,ic[1],7.8,0.22,7.8,48)
 cyl(world,waterMat,ic[0],0.96,ic[1],6.85,0.12,6.85,48)
 cyl(world,stoneMat,ic[0],1.85,ic[1],1.9,1.8,1.35,20);cyl(world,stoneMat,ic[0],2.85,ic[1],2.8,0.34,1.2,24)
 cyl(world,waterMat,ic[0],2.98,ic[1],2.55,0.08,2.55,24);cyl(world,stoneMat,ic[0],3.6,ic[1],0.75,1.25,0.45,16)
 const jetMat=new T.MeshBasicMaterial({color:0xdffaff,transparent:true,opacity:0.78})
 const fountainJets=[]
 for(let i=0;i<16;i++){
  const a=(i/16)*pi*2
  const j=new T.Mesh(new T.CylinderGeometry(0.08,0.18,2.6,8),jetMat)
  j.position.set(ic[0]+sin(a)*1.6,2.15,ic[1]+cos(a)*1.6);animGroup.add(j);fountainJets.push({j,a,i})
 }
 const mainJet=new T.Mesh(new T.CylinderGeometry(0.14,0.34,4.2,10),jetMat)
 mainJet.position.set(ic[0],5.3,ic[1]);animGroup.add(mainJet)

 // --- ALBERI STILIZZATI MARIO KART ---
 const trunkMat=std('trunk',{color:0x6e4324,roughness:0.84,envMapIntensity:0.25})
 const leafMats=[0x238237,0x40b637,0x7ce236,0x1d6830].map((c,i)=>phys('leaf'+i,{color:c,roughness:0.46,clearcoat:0.18,clearcoatRoughness:0.45,envMapIntensity:0.5}))
 const flowerMats=[0xff4477,0xffd62e,0xfff8f0,0xff7a2e].map((c,i)=>std('flw'+i,{color:c,roughness:0.4,envMapIntensity:0.6}))
 const terracottaMat=std('terracotta',{color:0xc96438,roughness:0.58,envMapIntensity:0.45})
 function tree(x,z,sc=1){
  cyl(world,trunkMat,x,2.3*sc,z,0.48*sc,4.6*sc,0.28*sc,10);oval(world,trunkMat,x,0.35*sc,z,0.68*sc,0.4*sc,0.68*sc)
  oval(world,leafMats[0],x,4.9*sc,z,3.1*sc,2.2*sc,3.1*sc)
  for(let i=0;i<5;i++){const a=i*1.256+rand()*0.3;oval(world,leafMats[1],x+1.75*sc*sin(a),(5.35+rand()*0.4)*sc,z+1.65*sc*cos(a),2.15*sc,1.85*sc,2.15*sc)}
  oval(world,leafMats[2],x+0.2*sc,6.95*sc,z-0.1*sc,2.35*sc,1.75*sc,2.35*sc)
 }
 function cypress(x,z,h=11){
  cyl(world,trunkMat,x,1.1,z,0.32,2.2,0.26,8);oval(world,leafMats[3],x,h*0.54,z,1.35,h*0.44,1.35);oval(world,leafMats[0],x,h*0.76,z,0.92,h*0.26,0.92)
 }
 for(const [x,z] of city.trees)if(nearTrack(x,z,185)&&!onRoad(x,z,2.3))tree(x,z,0.95+rand()*0.28)
 for(let i=0;i<city.island.length;i+=2){const [x,z]=city.island[i];tree(ic[0]+(x-ic[0])*0.77,ic[1]+(z-ic[1])*0.77,1.0+rand()*0.22)}
 for(const [x,z,h] of [[228,196,12],[236,204,10.5],[242,191,13],[222,208,11.5]])if(!onRoad(x,z,2.5))cypress(x,z,h)
 // Alberi e lampioni decorativi intorno a Piazza del Santo (evita il vuoto attorno alla Basilica!)
 if(city.santo){
  const [scx,scz]=[city.santo.cx,city.santo.cz]
  for(const [ox,oz,isCyp] of [[-58,34,true],[-48,46,false],[-36,52,false],[-18,56,true],[18,52,false],[42,36,true],[52,18,false],[-62,-12,false],[-52,-34,true],[48,-24,true]]){
   const tx=scx+ox,tz=scz+oz
   if(onRoad(tx,tz,4.5))continue
   if(isCyp)cypress(tx,tz,11.5+rand()*2.5);else tree(tx,tz,1.05+rand()*0.25)
  }
  for(const [lx,lz] of [[-46,20],[-34,36],[-16,42],[8,38],[-22,22]]){
   if(!onRoad(scx+lx,scz+lz,3.0))lampPost(world,scx+lx,scz+lz,5.4)
  }
 }

 // Fioriere lungo la pista
 for(let s=18;s<L;s+=34){
  if(isInWave(s))continue
  const p=pose(s)
  if(p.w<4.4)continue
  const fg=place(group(world),s,p.w+2.05)
  box(fg,terracottaMat,0,0.42,0,1.4,0.84,4.4);box(fg,stoneMat,0,0.88,0,1.62,0.18,4.62)
  for(let k=-2;k<=2;k++){
   oval(fg,leafMats[k%2?0:1],0,1.18,k*0.78,0.72,0.46,0.72)
   for(let b=0;b<3;b++)oval(fg,flowerMats[(b+k+4)%4],(rand()-0.5)*0.75,1.45+rand()*0.2,k*0.78+(rand()-0.5)*0.5,0.18,0.18,0.18)
  }
 }

 // --- EDIFICI PADOVANI (8 STILI PBR + TETTI 3D + MONUMENTI BESPOKE!) ---
 const palazzo=createFacciate({world,segments,phys,mood,scheda:schede(variant),lightmap:m=>applyWorldLightmap(m,lightmap,mood==='twilight'?0.62:0.32,'wlm')})
 const BESPOKE=new Set(['loggia_amulea','palazzo_zacco','palazzo_angeli','foro_boario','san_daniele'])
 for(const b of activeBuildings){
  const [id,hRaw,poly,kind='std',style=0]=b
  if(poly.length<4)continue
  const area=poly.reduce((sum,[x,z],i)=>i?sum+x*poly[i-1][1]-z*poly[i-1][0]:0,0)
  if(area<0)poly.reverse()

  if(variant===2&&(kind==='chiesa_santa_sofia'||id===131996556))continue // in vie.js
  if(kind==='il_santo')continue // Costruito interamente da buildIlSanto in landmarks.js!
  if(kind==='santa_giustina'){
   const v=[],uv=[],ix=[],h=24.0
   for(let i=1;i<poly.length;i++){
    const p=poly[i-1],q=poly[i],dx=q[0]-p[0],dz=q[1]-p[1],len=hypot(dx,dz)
    if(len<0.4)continue
    const base=v.length/3
    v.push(p[0],-0.2,p[1], q[0],-0.2,q[1], q[0],h,q[1], p[0],h,p[1])
    uv.push(0,0, len/6,0, len/6,h/6, 0,h/6)
    ix.push(base,base+2,base+1, base,base+3,base+2)
    edge(p,q,h,0.72,0.7,stoneMat)
   }
   world.add(new T.Mesh(makeGeo(v,uv,ix),brickMat))
   groundPoly(poly,h+0.02,roofMat,5)
   continue
  }
  if(BESPOKE.has(kind)){
   let cx=0,cz=0;const n=poly.length-1
   for(let i=0;i<n;i++){cx+=poly[i][0];cz+=poly[i][1]}
   cx/=n;cz/=n
   const insetPoly=poly.map(([x,z])=>{const dx=x-cx,dz=z-cz,dl=hypot(dx,dz)||1,st=min(0.85,dl*0.18);return [x-dx/dl*st,z-dz/dl*st]})
   const backColors={palazzo_zacco:0xf7efd8,loggia_amulea:0xc95240,palazzo_angeli:0xf2d99a,foro_boario:0xdc9a4c,casa_ss80:0xdc9a4c}
   const isBk=kind==='san_daniele'||kind==='chiesa_santa_sofia'||kind==='chiesa_san_francesco'
   const backMat=isBk?brickMat:phys('bk_'+kind,{color:backColors[kind]||0xeadbc4,roughness:0.55,metalness:0.02,clearcoat:0.15})
   const v=[],uv=[],ix=[],h=hRaw-0.5
   for(let i=1;i<insetPoly.length;i++){
    const p=insetPoly[i-1],q=insetPoly[i],dx=q[0]-p[0],dz=q[1]-p[1],len=hypot(dx,dz)
    if(len<0.4)continue
    const base=v.length/3
    v.push(p[0],-0.2,p[1], q[0],-0.2,q[1], q[0],h,q[1], p[0],h,p[1])
    uv.push(0,0, len/6,0, len/6,h/6, 0,h/6)
    ix.push(base,base+2,base+1, base,base+3,base+2)
   }
   if(isBk)world.add(new T.Mesh(makeGeo(v,uv,ix),backMat));else palazzo([id,h,insetPoly],true)
   pitchedRoof(insetPoly,h+0.04,min(4.0,max(2.0,h*0.2)),roofMat)
   continue
  }

  const h=palazzo(b)
  pitchedRoof(id===131987848?palazzo.pianta:poly,h+0.05,min(4.6,max(2.0,h*0.22)),roofMat)
 }

 // Santa Giustina: i fianchi veri sono mattoni a vista con lesene e archi ciechi
 for(const b of activeBuildings)if(b[3]==='santa_giustina')for(let i=1;i<b[2].length;i++){
  const p=b[2][i-1],q=b[2][i],dx=q[0]-p[0],dz=q[1]-p[1],len=hypot(dx,dz);if(len<5)continue
  const n=Math.round(len/6.2),g=group(world,p[0],0,p[1]);g.rotation.y=-atan2(dz,dx)
  for(let k=0;k<=n;k++){box(g,brickMat,k*len/n,11.6,.25,1.1,23.2,.7);if(k===n)break
   const c=(k+.5)*len/n,r=len/n/2-.95,nm=blindMat;box(g,nm,c,9.2,.04,r*2,12,.12)
   const a=addMesh(g,new T.CylinderGeometry(r,r,.12,18,1,false,0,pi*2),nm,c,15.2,.04);a.rotation.x=pi/2
   addMesh(g,new T.TorusGeometry(r+.1,.16,6,16,pi),stoneMat,c,15.2,.12);box(g,stoneMat,c,2.4,.2,len/n-1.1,.35,.4)
   if(k%2===0){box(g,stoneMat,c,11.5,.16,1.5,4.2,.12);box(g,glassGlowMat,c,11.5,.24,1.0,3.6,.08)}}
  box(g,stoneMat,len/2,22.2,.4,len,.5,.9)
 }
 // Palazzo Zabarella: la torre merlata sull'angolo e' il punto di riferimento di via San Francesco
 for(const b of activeBuildings)if(b[0]===131987889){
  let t=null,bd=1e9;for(const [x,z] of b[2])for(const o of segments){const d=(o.x-x)**2+(o.z-z)**2;if(d<bd){bd=d;t=[x,z]}}
  const cx=b[2].reduce((a,p)=>a+p[0],0)/b[2].length,cz=b[2].reduce((a,p)=>a+p[1],0)/b[2].length,l=hypot(cx-t[0],cz-t[1]),x=t[0]+(cx-t[0])/l*3.6,z=t[1]+(cz-t[1])/l*3.6
  const g=group(world,x,0,z),w=6;g.rotation.y=-atan2(cz-t[1],cx-t[0])+pi/4;box(g,stoneMat,0,10,0,w,20,w);box(g,stoneMat,0,.8,0,w+.3,1.8,w+.3);box(g,stoneMat,0,16.6,0,w+.4,.4,w+.4);box(g,stoneMat,0,20.4,0,w+.9,1.2,w+.9)
  for(const s of [-1,1])for(let k=-1.5;k<=1.5;k++){box(g,stoneMat,k*1.75,22,s*3.1,1.05,2,.7);box(g,stoneMat,s*3.1,22,k*1.75,.7,2,1.05)}
  for(let r=0;r<4;r++){const f=group(g);f.rotation.y=r*pi/2;box(f,stoneMat,0,13,w/2,1.5,3,.16);box(f,glassGlowMat,0,13,w/2+.08,1.0,2.4,.08)}
 }
 buildSigns({world,pose,L,segments,createBannerTexture,phys,metalDarkMat,box,cyl,addMesh,place,group,streets:track.streets||[],
  places:[['BASILICA DEL SANTO',city.santo&&[city.santo.cx,city.santo.cz],95],['PRATO DELLA VALLE',ic,150],...activeBuildings.flatMap(b=>{const n={santa_giustina:'S. GIUSTINA',loggia_amulea:'LOGGIA AMULEA',palazzo_angeli:'PALAZZO ANGELI',san_daniele:'S. DANIELE',chiesa_san_francesco:'S. FRANCESCO',casa_ss80:'CASA SS80'}[b[3]]||(b[0]===131987889?'PALAZZO ZABARELLA':'');return n?[[n,[b[2].reduce((a,p)=>a+p[0],0)/b[2].length,b[2].reduce((a,p)=>a+p[1],0)/b[2].length],b[3]==='santa_giustina'?130:110]]:[]})]})
 {const pieno=activeBuildings.map(b=>b[2]),dentro=(x,z,q)=>{let c=false;for(let i=1;i<q.length;i++){const [a,b]=q[i-1],[d,e]=q[i];if((b>z)!==(e>z)&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c}
  const free=(x,z,r)=>!onRoad(x,z,.6)&&![[0,0],[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]].some(([a,b])=>pieno.some(q=>dentro(x+a*r,z+b*r,q)))
  palazzo.casa=b=>{const h=palazzo(b);pitchedRoof(palazzo.pianta,h+.05,min(3.6,h*.2),roofMat);pieno.push(b[2]);return h}
  const verde={albero:(x,z)=>{if(free(x,z,1))tree(x,z,1.25)},tasso:(x,z)=>{cyl(world,trunkMat,x,.6,z,.3,1.2,.3,8);oval(world,leafMats[3],x,3,z,2.3,2.7,2.3);oval(world,leafMats[0],x+.3,3.6,z+.2,1.9,2,1.9)},
   palma:(x,z)=>{cyl(world,trunkMat,x,4.5,z,.32,9,.22,8);for(let i=0;i<9;i++){const f=group(world,x,9,z);f.rotation.y=i*.7;const l=oval(f,leafMats[1],1.5,.1,0,1.7,.12,.34);l.rotation.z=-.42}},
   cedro:(x,z)=>{cyl(world,trunkMat,x,5,z,.5,10,.2,8);for(let i=0;i<16;i++){const u=i/15,a=i*2.4,r=(1-u)*1.5+.1;oval(world,leafMats[i%3?3:0],x+cos(a)*r,2.7+u*8.6,z+sin(a)*r,2.9-u*2.1,.95,2.9-u*2.1)}}}
  const ombMat=std('ombrellone',{color:0xf6f0e2,roughness:.7}),ombScuro=std('ombrellone2',{color:0x2f3a4a,roughness:.7})
  verde.tavoli=(x,z,i)=>{const g=group(world,x,0,z);cyl(g,metalDarkMat,0,1.2,0,.04,2.4,.04,6);const o=addMesh(g,new T.CylinderGeometry(.12,1.25,.5,8),i%2?ombMat:ombScuro,0,2.45,0);o.rotation.y=.4;cyl(g,stoneMat,0,.72,0,.45,.06,.45,12);for(const j of[-1,1])box(g,terracottaMat,j*.75,.42,0,.42,.1,.42),box(g,terracottaMat,j*.95,.75,0,.06,.6,.42)}
  arreda(variant,{facciate:palazzo,pose,world,city,verde,free,L,group})
  if(variant===3){const k=buildPiazze({world,anim:animGroup,pose,std,stoneMat,brickMat,leadMat,roofMat,goldMat,darkMat,glassGlowMat});mercato(k,pose,free,verde)}}
 // --- MONUMENTI REALI DI PADOVA ---
 buildAllLandmarks({world,city,ic,track,envMap,stoneMat,brickMat,leadMat,roofMat,goldMat,darkMat})

 // --- SKYLINE CITTADINO LONTANO + COLLI EUGANEI ALL'ORIZZONTE! ---
 const farRoofMat=std('farRoof',{color:0xbd5631,roughness:0.74,envMapIntensity:0.3})
 const santoPos=city.santo?[city.santo.cx,city.santo.cz]:[402,-335]
 for(let i=0;i<96;i++){
  const a=(i/96)*pi*2+(i%3)*0.025,r=max(variant===2?290:230,...segSample.map(o=>(o.x-trackCx)*sin(a)+(o.z-trackCz)*cos(a)+110))+(i%5)*(variant===2?44:36)
  const x=trackCx+sin(a)*r,z=trackCz+cos(a)*r
  if(nearTrack(x,z,88))continue
  if(hypot(x-santoPos[0],z-santoPos[1])<88)continue
  if(hypot(x-286,z-240)<88)continue
  const w=22+(i%3)*10,h=9.0+(i%4)*3.2,d=16+(i%2)*9
  const fg=group(world,x,0,z);fg.rotation.y=a
  {const Q=palazzo.zuppa(),col=['crema','ocra','rosa','bianco','pesca','giallo'][i%6]
   for(const [px,pz,tx,tz,l] of [[-w/2,d/2,1,0,w],[w/2,d/2,0,-1,d],[w/2,-d/2,-1,0,w],[-w/2,-d/2,0,1,d]]){const P=penna(Q[0],Q[1],[px,pz],tx,tz),n=Math.round(l/4);P.muro(col,0,l,-1,h-.2,0,8,8);for(let y=1.4;y<h-2.4;y+=3.1)for(let k=0;k<n;k++){const c=(k+.5)*l/n;P.rect((i+k)%4?'vetro':'acceso',c-.55,c+.55,y,y+1.7,.05)}}
   palazzo.posa(Q,fg)}
  const rf=new T.Mesh(new T.CylinderGeometry(max(1.5,min(w,d)*0.18),hypot(w,d)*0.52,3.4,4),farRoofMat)
  rf.position.y=h+1.45;rf.rotation.y=pi/4;rf.scale.set(w/max(w,d)*1.12,1,d/max(w,d)*1.12);fg.add(rf)
 }
 // Sagoma morbida dei Colli Euganei lontana attorno all'orizzonte (piu' bassa e atmosferica)
 const hillMat=std('euganei',{color:mood==='twilight'?0x363664:mood==='golden'?0x889982:0x6e9fae,roughness:0.98,envMapIntensity:0.1})
 for(let i=0;i<26;i++){
  const a=(i/26)*pi*2+(i%2)*0.08,r=max(700,...segSample.map(o=>(o.x-trackCx)*sin(a)+(o.z-trackCz)*cos(a)+470))+(i%3)*55
  const hx=trackCx+sin(a)*r,hz=trackCz+cos(a)*r
  const hw=175+(i%4)*58,hh=26+(i%5)*11
  oval(world,hillMat,hx,-6,hz,hw,hh,hw*0.76)
 }

 // --- BARRIERE 3D, FRECCE CURVA, LAMPIONI STRADALI ---
 const bannerTexs=[
  createBannerTexture('SS80 ★ RACING','#0848ce','#fffef0','#ffdd1f'),
  createBannerTexture('PADOVA GP','#d6122e','#fffef0','#ffe133'),
  createBannerTexture(variant===3?'PIAZZA DELLE ERBE':variant===2?'VIA SANTA SOFIA 80':'PRATO DELLA VALLE','#008278','#fffef0','#ffdf38'),
  createBannerTexture('TURBO RTX','#5c14b5','#fffef0','#47f7ff'),
 ]
 const bannerMats=bannerTexs.map(t=>phys('ban'+t.uuid,{map:t,roughness:0.32,clearcoat:0.55,side:T.DoubleSide}))
 const chevronMat=new T.MeshBasicMaterial({color:0xf4ff24,toneMapped:false})

 const basso=s=>variant===1&&s>678&&s<697||(track.aperto||[]).some(([a,b])=>s>=a&&s<b)&&![-9,0,9].some(o=>abs(angle(pose(s+o+9).a-pose(s+o).a))>.16)
 for(let s=0;s<L;s+=3){
  if(isInWave(s)||isInWave(s+3))continue
  const p=pose(s),q=pose(s+3),y0=baseH(s),y1=baseH(s+3)
  for(const j of [-1,1]){
   const u=pose(s,j*(p.w+0.16)),v=pose(s+3,j*(q.w+0.16))
   const bm=Math.floor(s/9)%2?whiteBarrierMat:redBarrierMat
   if(basso(s)){edge3D([u.x,y0+0.12,u.z],[v.x,y1+0.12,v.z],0.34,0.30,s%6?stoneMat:whiteBarrierMat);continue}
   edge3D([u.x,y0+0.38,u.z],[v.x,y1+0.38,v.z],0.34,0.74,bm)
   edge3D([u.x,y0+0.09,u.z],[v.x,y1+0.09,v.z],0.40,0.18,darkMat)
   if(s%6===0&&angle(pose(s+9).a-p.a)*j<-0.22){
    const o=place(group(world),s,j*(p.w+0.18));o.rotation.y-=j*0.72
    box(o,darkMat,0,1.42,0,1.55,1.22,0.14)
    for(const k of [-1,1])box(o,chevronMat,0,1.42+k*0.23,0.09,0.82,0.24,0.06).rotation.z=j*k*0.66
   }
   // Lampioni a 3 globi vintage lungo la pista (extra luminosi al crepuscolo!)
   if(s%36===0&&!basso(s)){
    const lp=pose(s,j*(p.w+1.15))
    if(!(variant===3&&s>555&&s<615))lampPost(world,lp.x,lp.z,5.4,y0)
   }
  }
  if(s%18===0&&p.w>=4.0&&!basso(s)){
   for(const j of [-1,1]){
    const o=place(group(world),s,j*(p.w+0.14))
    const bd=addMesh(o,new T.PlaneGeometry(4.0,0.70),bannerMats[Math.floor(s/18+(j+1))%4],-j*0.22,0.44,0)
    bd.rotation.y=-j*pi/2
   }
  }
 }

 // --- ARCO PARTENZA + SET-PIECES ASSURDI MARIO KART! ---
 const startTitleText=variant===2?'SS80 ★ VIA SANTA SOFIA 80':variant===3?'SS80 ★ LE PIAZZE':variant===1?'PADOVA · NOTTE TURBO':'SS80 ★ PRATO FESTIVAL'
 const archTitle=createBannerTexture(startTitleText,'#c9132e','#fffbe0','#ffd129')
 const archTitleMat=new T.MeshBasicMaterial({map:archTitle,toneMapped:false,side:T.DoubleSide})
 const startLights=[]
 {
  const p=place(group(world),0),w=pose(0).w
  for(const j of [-1,1]){
   box(p,darkMat,j*w,3.3,0,0.56,6.6,0.9);box(p,redBarrierMat,j*w,2.6,0,0.88,5.2,1.0)
   for(let k=0;k<5;k++)box(p,whiteBarrierMat,j*w,0.5+k*0.95,0,0.92,0.28,1.05)
   cyl(p,goldMat,j*w,7.6,0,0.06,2.2,0.05,8)
   box(p,j>0?redBarrierMat:phys('cBlue',{color:0x0a6ce8,roughness:0.35,clearcoat:0.6}),j*w+j*0.55,8.2,0,1.05,0.62,0.05)
  }
  box(p,redBarrierMat,0,5.9,0,w*2+1.4,2.05,0.95)
  for(const j of [-1,1])box(p,goldMat,0,5.9+j*1.04,0,w*2+1.5,0.2,1.06)
  addMesh(p,new T.PlaneGeometry(w*1.86,1.72),archTitleMat,0,5.9,0.50)
  addMesh(p,new T.PlaneGeometry(w*1.86,1.72),archTitleMat,0,5.9,-0.50).rotation.y=pi
  const sg=place(group(animGroup),0)
  for(let k=-2;k<=2;k++){
   const lm=new T.MeshBasicMaterial({color:k<0?0xff2e2e:k>0?0x22f568:0xffe42e,toneMapped:false})
   const orb=new T.Mesh(ballGeo,lm);orb.position.set(k*0.95,4.65,0.55);orb.scale.setScalar(0.18);sg.add(orb);startLights.push({orb,k})
  }
 }
 // Linea traguardo a scacchi
 const startG=place(group(world),0),sw=pose(0).w/12
 for(let i=0;i<24;i++)for(const j of [-1,0,1])box(startG,(i+j)%2?darkMat:whiteBarrierMat,(i-11.5)*sw,0.012,j*0.46,sw,0.018,0.46)

 // SET-PIECE 1: ANELLI DORATI ROTANTI con basamenti d'appoggio (Prato Sky-Viaduct & SS80!)
 const spinRings=[]
 const ringSpecs=[] // tolti: la parte bassa attraversava la strada e ci si passava attraverso
 for(const rs of ringSpecs){
  const rRad=max(4.4,pose(rs).w+0.8)
  const rg=place(group(animGroup),rs,0,rRad+0.68)
  const r=new T.Mesh(new T.TorusGeometry(rRad,0.26,12,36),goldMat)
  rg.add(r)
  const glowR=new T.Mesh(new T.TorusGeometry(rRad-0.38,0.09,8,32),variant===1?neonCyanMat:neonGoldMat)
  rg.add(glowR)
  // Basamenti laterali dorati per ancorare visivamente l'anello alla pista
  const footG=place(group(world),rs,0,0.0)
  for(const s of [-1,1])box(footG,goldMat,s*(pose(rs).w+0.25),0.45,0,0.52,0.9,0.72)
  spinRings.push({r,glowR,rs})
 }

 // SET-PIECE 2 (Prato 0): Archi d'acqua danzanti che scavalcano la pista!
 const waterArcs=[]
 if(variant===0){
  for(const as of [645,675,705]){
   const ag=place(group(world),as,0,0)
   const curve=new T.CatmullRomCurve3([new V(-pose(as).w-3,0.4,0),new V(0,9.5,0),new V(pose(as).w+3,0.4,0)])
   const arc=new T.Mesh(new T.TubeGeometry(curve,28,0.22,8),new T.MeshBasicMaterial({color:0xbcf6ff,transparent:true,opacity:0.72}))
   ag.add(arc);waterArcs.push(arc)
  }
 }

 // SET-PIECE 3 (Centro 1 — ASSURDO TWILIGHT!): Ingranaggi dorati dell'Orologio + Neon Spritz + Sky-Tram sopraelevato!
 const clockGears=[]
 let skyTramCar=null,skyTramCurve=null
 if(variant===1){
  const spritzSignTex=createBannerTexture('APEROL SPRITZ · PADOVA','#ff5a14','#fffde6','#ffdc20')
  const spritzSignMat=new T.MeshBasicMaterial({map:spritzSignTex,toneMapped:false,side:T.DoubleSide})
  for(const gs of [360,640]){
   const gw=pose(gs).w
   const og=place(group(animGroup),gs,0,6.8)
   // Ingranaggi compatti posizionati puliti SOPRA lo striscione (niente clip nei palazzi!)
   for(const s of [-1,1]){
    const gear=new T.Mesh(new T.TorusGeometry(1.38,0.24,10,16),goldMat)
    gear.position.set(s*(gw*0.72),1.75,0)
    for(let t=0;t<8;t++){
     const a=(t/8)*pi*2
     const tooth=box(gear,goldMat,cos(a)*1.6,sin(a)*1.6,0,0.42,0.42,0.32);tooth.rotation.z=a
    }
    og.add(gear);clockGears.push({gear,s})
   }
   box(og,darkMat,0,0.25,0,gw*2+0.6,1.5,0.45)
   addMesh(og,new T.PlaneGeometry(gw*1.75,1.25),spritzSignMat,0,0.25,0.26)
   addMesh(og,new T.PlaneGeometry(gw*1.75,1.25),spritzSignMat,0,0.25,-0.26).rotation.y=pi
  }
  // Sky-Tram sopraelevato luminoso sopra Via Umberto I!
  const midP=pose(395)
  const ux=cos(midP.a),uz=sin(midP.a)
  skyTramCurve=new T.CatmullRomCurve3([
   new V(midP.x-ux*48,11.5,midP.z-uz*48),
   new V(midP.x,14.8,midP.z),
   new V(midP.x+ux*48,11.5,midP.z+uz*48),
  ])
  addMesh(world,new T.TubeGeometry(skyTramCurve,32,0.36,8),neonCyanMat)
  addMesh(world,new T.TubeGeometry(skyTramCurve,32,0.58,8),metalDarkMat)
  skyTramCar=group(animGroup)
  box(skyTramCar,phys('sTram',{color:0x0a66f0,roughness:0.15,clearcoat:1.0}),0,0,0,2.4,2.6,11.5)
  box(skyTramCar,neonCyanMat,0,-1.35,0,2.2,0.22,11.2)
  box(skyTramCar,glassGlowMat,0,0.3,0,2.48,1.0,9.5)
 }

 // --- CITTA' VIVA: FESTONI, STENDARDI, PUBBLICO TIFOSO, MERCATO, APEROL SPRITZ, VESPE ---
 const festMats=[0xf62625,0xffc00d,0x04abed,0x20bb75,0xfd537b].map((c,i)=>phys('fest'+i,{color:c,roughness:0.35,clearcoat:0.5,side:T.DoubleSide}))
 const crowdFans=[]
 const featherMat=std('feather',{color:0x7e87ab,roughness:0.65})
 const beakMat=std('beak',{color:0xff9c1e,roughness:0.35})
 const bellyMat=std('belly',{color:0xfaf3da,roughness:0.6})
 const eyeDarkMat=std('eyeD',{color:0x141226,roughness:0.15})

 for(let s=0;s<L;s+=6){
  if(isInWave(s))continue
  const p=pose(s),w=p.w
  if(s%48===0&&w>=3.8&&!(variant===3&&s>440&&s<620)){ // niente festoni davanti alla torre dell'orologio
   const o=place(group(world),s)
   for(const j of [-1,1])cyl(o,metalDarkMat,j*(w+0.55),3.8,0,0.07,7.6,0.06,8)
   const curve=new T.CatmullRomCurve3([new V(-w-0.55,7.4,0),new V(0,6.1,0),new V(w+0.55,7.4,0)])
   addMesh(o,new T.TubeGeometry(curve,14,0.028,6),darkMat)
   for(let i=-8;i<=8;i++){const t=(i+8)/16,pt=curve.getPoint(t);cyl(o,festMats[(i+8)%5],pt.x,pt.y-0.38,0,0.01,0.76,0.28,4).scale.z=0.12}
  }
  if(w>=3.8&&(s<54||s>L-42||s%42===0||(variant===2&&abs(s-845)<36))){
   for(const j of [-1,1])for(let k=-1;k<=1;k++){
    const wp=pose(s+k*1.6,j*(w+1.35+rand()*0.45)),wy=baseH(s+k*1.6)
    const fan=group(animGroup,wp.x,wy,wp.z);fan.rotation.y=-wp.a-j*pi/2+(rand()-0.5)*0.4
    const cm=festMats[Math.floor(rand()*5)]
    oval(fan,cm,0,0.72,0,0.34,0.44,0.28);oval(fan,bellyMat,0,0.70,0.14,0.22,0.29,0.15)
    oval(fan,featherMat,0,1.25,0,0.34,0.34,0.31);oval(fan,beakMat,0,1.18,0.30,0.11,0.07,0.14);oval(fan,cm,0,1.50,0,0.37,0.20,0.37)
    for(const side of [-1,1]){
     oval(fan,whiteBarrierMat,0.12*side,1.29,0.28,0.09,0.12,0.05)
     oval(fan,eyeDarkMat,0.12*side,1.29,0.32,0.05,0.08,0.03)
     oval(fan,featherMat,side*0.36,1.02,0,0.12,0.28,0.13).rotation.z=side*-0.55
    }
    if(k===0){cyl(fan,whiteBarrierMat,0.44,1.52,0,0.018,1.1,0.018,6);box(fan,cm,0.68,1.92,0,0.48,0.28,0.024)}
    crowdFans.push({fan,wy,phase:rand()*pi*2,speed:5.2+rand()*2.5})
   }
  }
 }

 // Mercato, Terrazze Aperol Spritz & Vespe su Prato
 const spritzMat=new T.MeshBasicMaterial({color:0xff6b12,toneMapped:false})
 const vespaMats=[0xef2a24,0x3bd4b8,0xffcb1c,0x1d68e8].map((c,i)=>phys('vesp'+i,{color:c,roughness:0.18,clearcoat:1.0,clearcoatRoughness:0.06}))
 const tealMat=phys('teal',{color:0x008b99,roughness:0.42,clearcoat:0.35})
 for(const [x,z,rot] of [[-48,80,0.32],[-28,94,0.38],[8,112,0.42],[34,126,0.3],[68,136,0.12],[102,132,-0.12],[124,118,-0.45],[138,88,-1.1],[142,58,-1.35],[-64,74,0.52],[54,132,0.22],[132,102,-0.7]]){
  if(onRoad(x,z,4.8))continue
  const sg=group(world,x,0,z);sg.rotation.y=rot
  for(const j of [-1,1])for(const k of [-1,1])cyl(sg,metalDarkMat,j*2.4,1.45,k*1.5,0.06,2.9,0.06,8)
  const col=rand()>0.5?tealMat:redBarrierMat
  for(let i=0;i<9;i++)for(const j of [-1,1])box(sg,i%2?whiteBarrierMat:col,(i-4)*0.62,3.1,j*0.98,0.62,0.12,2.15).rotation.x=0.38*j
  box(sg,terracottaMat,0,0.52,0,4.8,1.04,2.4)
  for(let i=-2;i<=2;i++)oval(sg,flowerMats[(i+2)%4],i*0.85,1.15,0,0.48,0.32,0.62)
 }
 for(const [cx,cz] of [[-64,46],[-54,54],[-68,12],[-60,2],[-52,24],[-46,34],[118,68],[124,52],[108,82],[116,96],[78,124],[12,-112],[-4,-118],[28,-110],[88,-88]]){
  if(onRoad(cx,cz,5.2))continue
  const cg=group(world,cx,0,cz)
  cyl(cg,metalDarkMat,0,1.65,0,0.06,3.3,0.06,8)
  const umbCol=rand()>0.5?redBarrierMat:festMats[2]
  for(let i=0;i<8;i++)addMesh(cg,new T.CylinderGeometry(0.08,2.25,0.68,3,1,true,(i/8)*pi*2,pi/4),i%2?whiteBarrierMat:umbCol,0,3.25,0)
  cyl(cg,whiteBarrierMat,0,0.78,0,0.72,0.08,0.72,16);cyl(cg,metalDarkMat,0,0.39,0,0.08,0.78,0.08,8)
  for(const ox of [-0.22,0.22])cyl(cg,spritzMat,ox,0.92,0.08,0.075,0.2,0.055,8)
  for(const sx of [-1,1]){box(cg,terracottaMat,sx*1.05,0.42,0,0.42,0.08,0.42);box(cg,terracottaMat,sx*1.22,0.72,0,0.08,0.62,0.42)}
 }
 for(const [vx,vz,va,vi] of [[-74,62,0.6,0],[-71,65,0.55,1],[-72,-18,1.2,2],[134,38,-0.9,3],[-28,72,0.2,0]]){
  if(onRoad(vx,vz,3.8))continue
  const vg=group(world,vx,0,vz);vg.rotation.y=va;const vm=vespaMats[vi%vespaMats.length]
  oval(vg,vm,0,0.58,-0.25,0.32,0.34,0.62);cyl(vg,vm,0,0.78,0.48,0.12,0.82,0.1,10).rotation.x=-0.22
  box(vg,darkMat,0,1.16,0.46,0.68,0.07,0.08);box(vg,darkMat,0,0.82,-0.18,0.38,0.12,0.58)
  for(const z of [-0.52,0.54])cyl(vg,darkMat,0,0.28,z,0.28,0.16,0.28,12).rotation.z=pi/2
 }

 // --- ANTICA GIOSTRA CAVALLI ---
 const cg=group(animGroup,-16,0,76)
 cyl(cg,stoneMat,0,0.22,0,6.6,0.44,6.4,32);cyl(cg,goldMat,0,0.46,0,6.72,0.12,6.72,32)
 const carouselRotor=group(cg,0,0.5,0)
 cyl(carouselRotor,terracottaMat,0,0.08,0,5.8,0.16,5.8,24);cyl(carouselRotor,goldMat,0,2.5,0,1.15,4.8,0.9,16)
 for(let i=0;i<16;i++){
  const sl=new T.Mesh(new T.CylinderGeometry(0.15,6.8,2.6,1,1,true,(i/16)*pi*2,pi/8),i%2?whiteBarrierMat:redBarrierMat)
  sl.position.y=6.2;carouselRotor.add(sl)
 }
 cyl(carouselRotor,redBarrierMat,0,4.88,0,6.65,0.52,6.65,24);cyl(carouselRotor,goldMat,0,5.15,0,6.78,0.14,6.78,24);cyl(carouselRotor,goldMat,0,8.2,0,0.25,1.6,0.04,8)
 for(let i=0;i<16;i++){const a=(i/16)*pi*2;const b=new T.Mesh(ballGeo,glassGlowMat);b.position.set(sin(a)*6.68,4.9,cos(a)*6.68);b.scale.setScalar(0.18);carouselRotor.add(b)}
 const carouselHorses=[]
 for(let i=0;i<10;i++){
  const a=(i/10)*pi*2,r=4.2;cyl(carouselRotor,goldMat,sin(a)*r,2.45,cos(a)*r,0.06,4.7,0.06,8)
  const h=group(carouselRotor,sin(a)*r,1.6,cos(a)*r);h.rotation.y=a+pi/2
  oval(h,i%2?whiteBarrierMat:festMats[i%5],0,0,0,0.34,0.3,0.72);oval(h,goldMat,0,0.35,0.45,0.18,0.28,0.24)
  carouselHorses.push({h,phase:i*0.63})
 }

 // --- TRAM PADOVA SIR 1 (BLU DI GIOTTO & ARGENTO) ---
 const tramBlueMat=phys('tramBlue',{color:0x0a56d4,roughness:0.16,metalness:0.25,clearcoat:1.0,clearcoatRoughness:0.06})
 const tramSilverMat=phys('tramSilver',{color:0xe2e8f2,roughness:0.22,metalness:0.55,clearcoat:0.9,clearcoatRoughness:0.08})
 const tramGlassMat=phys('tramGlass',{color:0x102844,roughness:0.04,metalness:0.2,clearcoat:1.0,envMapIntensity:1.5})
 const tramPts=[new V(-78,0.06,56),new V(-72,0.06,20),new V(-64,0.06,-18),new V(-52,0.06,-58),new V(-36,0.06,-96),new V(-12,0.06,-126),new V(22,0.06,-132),new V(58,0.06,-124),new V(88,0.06,-106)].filter(v=>!onRoad(v.x,v.z,3.6))
 const tramCurve=tramPts.length>=4?new T.CatmullRomCurve3(tramPts):null
 const tramCars=[]
 if(tramCurve){
  addMesh(world,new T.TubeGeometry(tramCurve,72,0.09,6),metalDarkMat)
  const wireCurve=new T.CatmullRomCurve3(tramPts.map(pt=>new V(pt.x,6.45,pt.z)))
  addMesh(world,new T.TubeGeometry(wireCurve,48,0.04,5),metalDarkMat)
  for(let i=0;i<=8;i++){const pt=tramCurve.getPoint(i/8);cyl(world,metalDarkMat,pt.x-1.6,3.4,pt.z-0.8,0.08,6.8,0.06,8);box(world,metalDarkMat,pt.x-0.6,6.5,pt.z-0.3,2.3,0.09,0.09);const gl=new T.Mesh(ballGeo,glassGlowMat);gl.position.set(pt.x-1.6,6.95,pt.z-0.8);gl.scale.setScalar(0.18);world.add(gl)}
  for(let ci=0;ci<3;ci++){
   const car=group(animGroup)
   box(car,tramBlueMat,0,1.65,0,2.28,2.55,6.4);box(car,tramSilverMat,0,2.92,0,2.15,0.42,6.25);box(car,tramSilverMat,0,0.68,0,2.34,0.45,6.5)
   for(const s of [-1,1])box(car,tramGlassMat,s*1.15,1.88,0,0.08,1.15,5.6)
   if(ci===0||ci===2){const dir=ci===0?1:-1;box(car,tramGlassMat,0,1.92,dir*3.22,1.9,1.12,0.08);for(const lx of [-0.65,0.65])oval(car,glassGlowMat,lx,0.95,dir*3.24,0.16,0.12,0.08)}
   if(ci===1){box(car,metalDarkMat,0,3.45,0,1.2,0.55,1.6);box(car,metalDarkMat,0,4.1,0,1.45,0.08,0.08)}
   tramCars.push(car)
  }
 }

 // --- MONGOLFIERE, DIRIGIBILE SS80 & GABBIANI ---
 const skyCenter=variant===3?[-130,-980]:variant===2?[420,-620]:[ic[0],ic[1]]
 const balloons=[]
 const balloonPalettes=[[0x0a66f0,0xffdc1e],[0xe6202a,0xfff6e0],[0x12a868,0xff6b35]]
 const balloonSpecs=variant===3?[[-190,86,-1130,0],[-20,96,-860,1],[-360,90,-990,2]]:variant===2?[[350,82,-510,0],[510,94,-780,1],[620,86,-610,2]]:[[85,78,-55,0],[-30,92,-8,1],[130,86,105,2]]
 for(const [bx,by,bz,pi_] of balloonSpecs){
  const bg=group(animGroup,bx,by,bz),[c1,c2]=balloonPalettes[pi_]
  const m1=phys('balA'+pi_,{color:c1,roughness:0.22,clearcoat:0.9,clearcoatRoughness:0.1})
  const m2=phys('balB'+pi_,{color:c2,roughness:0.25,clearcoat:0.85,clearcoatRoughness:0.12})
  for(let k=0;k<8;k++){const seg=new T.Mesh(new T.SphereGeometry(9.2,10,16,(k/8)*pi*2,pi/4),k%2?m2:m1);seg.scale.set(1,1.18,1);bg.add(seg)}
  cyl(bg,m2,0,-10.2,0,3.2,2.2,4.4,12);box(bg,terracottaMat,0,-14.4,0,3.4,2.8,3.4)
  for(const j of [-1,1])for(const k of [-1,1])cyl(bg,darkMat,j*1.4,-12.2,k*1.4,0.08,3.0,0.08,6)
  oval(bg,glassGlowMat,0,-11.5,0,0.65,0.9,0.65);balloons.push({bg,by,phase:pi_*2.1})
 }
 const blimpTex=createBannerTexture('SS80 RACING · PADOVA','#0b4ee0','#fffef0','#ffdc20')
 const blimpMat=phys('blimp',{color:0x0b4ee0,roughness:0.2,clearcoat:1.0,clearcoatRoughness:0.08})
 const blimpBanner=new T.MeshBasicMaterial({map:blimpTex,toneMapped:false,side:T.DoubleSide})
 const blimp=group(animGroup,skyCenter[0],98,skyCenter[1])
 oval(blimp,blimpMat,0,0,0,8.5,8.2,24);oval(blimp,whiteBarrierMat,0,-6.5,0,2.5,2.2,7.5)
 for(const s of [-1,1]){box(blimp,redBarrierMat,s*8.2,0,-17,0.4,5.5,7.0).rotation.z=s*0.5;addMesh(blimp,new T.PlaneGeometry(18,3.4),blimpBanner,s*8.7,0,0).rotation.y=s*pi/2}
 box(blimp,redBarrierMat,0,7.8,-17,0.45,5.5,7.5)

 const birds=[]
 for(let i=0;i<14;i++){
  const bd=group(animGroup),wL=box(bd,whiteBarrierMat,-0.55,0,0,1.0,0.08,0.28),wR=box(bd,whiteBarrierMat,0.55,0,0,1.0,0.08,0.28)
  birds.push({bd,wL,wR,a:(i/14)*pi*2,r:28+rand()*38,y:28+rand()*20,spd:0.22+rand()*0.18,phase:rand()*pi*2})
 }

 // --- BATCH GEOMETRIA STATICA ---
 const norm=g=>{
  const x=g.index?g.toNonIndexed():g.clone()
  if(!x.attributes.normal)x.computeVertexNormals()
  if(!x.attributes.uv)x.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array((x.attributes.position.count)*2),2))
  for(const k of Object.keys(x.attributes))if(k!=='position'&&k!=='normal'&&k!=='uv')x.deleteAttribute(k)
  return x
 }
 world.updateMatrixWorld(true)
 const batches=new Map()
 world.traverse(o=>{
  if(!o.isMesh)return
  const g=norm(o.geometry);g.applyMatrix4(o.matrixWorld)
  if(!batches.has(o.material))batches.set(o.material,[])
  batches.get(o.material).push(g)
 })
 for(const [m,gs] of batches){
  const merged=mergeGeometries(gs,false);if(!merged)continue
  const chunk=new T.Mesh(merged,m);if(m.userData.fermo)chunk.userData.fermo=true
  chunk.castShadow=m!==piazzaMat&&m!==turfMat&&m!==sideRoadMat
  chunk.receiveShadow=true
  scene.add(chunk)
 }
 scene.remove(world);world.clear();batches.clear()

 const streets=variant===2?(city.ss80Streets||[[0,'PIAZZA DEL SANTO']]):variant===1
  ?[[0,'PRATO DELLA VALLE'],[330,'VIA UMBERTO I'],[455,'VIA RUDENA'],[513,'PONTE DELLA MORTE'],[527,'RIVIERA DEL BUSINELLO'],[713,'VIA BELLUDI'],[841,'PRATO DELLA VALLE']]
  :[[0,'PRATO DELLA VALLE'],[157,'LOGGIA AMULEA'],[241,'PRATO DELLA VALLE'],[705,'SANTA GIUSTINA'],[825,'PRATO DELLA VALLE']]

 updateWaves()
 return {
  crowd:animGroup, // cio' che si muove: sul telefono si disegna solo da vicino
  get streets(){return track.streets},
  materials:{ground:piazzaMat,stone:stoneMat},
  sun,
  update(clock,camera){
   ripple.value=clock
   skyMat.uniforms.uTime.value=clock
   sky.position.copy(camera.position)
   // Sincronizza l'altitudine delle onde mobili con la fisica!
   if(track.waves?.length){track.setTime?.(clock);updateWaves()}
   for(const c of clouds){const a=c.a+clock*c.spd;c.sp.position.set(sin(a)*c.r,c.y,cos(a)*c.r)}
   mainJet.scale.y=0.88+0.24*sin(clock*5.2)
   for(const f of fountainJets){f.j.scale.y=0.72+0.36*sin(clock*6.1+f.i*0.9);f.j.position.y=1.3+f.j.scale.y*1.25}
   carouselRotor.rotation.y=clock*0.48
   for(const ch of carouselHorses)ch.h.position.y=1.65+0.42*sin(clock*2.2+ch.phase)
   if(tramCurve&&tramCars.length){
    const baseT=0.5+0.38*sin(clock*0.095)
    for(let i=0;i<tramCars.length;i++){
     const u=max(0.02,min(0.98,baseT+(i-1)*0.036))
     const pt=tramCurve.getPoint(u),tg=tramCurve.getTangent(u)
     tramCars[i].position.copy(pt);tramCars[i].rotation.y=atan2(tg.x,tg.z)
    }
   }
   for(const b of balloons){b.bg.position.y=b.by+3.8*sin(clock*0.42+b.phase);b.bg.rotation.y=clock*0.08+b.phase}
   const ba=clock*0.065
   blimp.position.set(skyCenter[0]+sin(ba)*135,96+4*sin(clock*0.3),skyCenter[1]+cos(ba)*115)
   blimp.rotation.y=ba+pi/2
   for(const bd of birds){
    const a=bd.a+clock*bd.spd
    bd.bd.position.set(skyCenter[0]+sin(a)*bd.r,bd.y+2.2*sin(clock*1.4+bd.phase),skyCenter[1]+cos(a)*bd.r)
    bd.bd.rotation.y=a+pi/2;const flap=0.45*sin(clock*6.5+bd.phase);bd.wL.rotation.z=flap;bd.wR.rotation.z=-flap
   }
   for(const cf of crowdFans)cf.fan.position.y=cf.wy+max(0,sin(clock*cf.speed+cf.phase))*0.24
   for(const sl of startLights)sl.orb.scale.setScalar(0.14+0.06*(0.65+0.35*sin(clock*4+sl.k)))
   for(const sr of spinRings){sr.r.rotation.z=clock*1.2;sr.glowR.rotation.z=-clock*1.8}
   for(const cg_ of clockGears)cg_.gear.rotation.z=clock*0.85*cg_.s
   if(skyTramCar&&skyTramCurve){
    const u=0.5+0.4*sin(clock*0.35),pt=skyTramCurve.getPoint(u),tg=skyTramCurve.getTangent(u)
    skyTramCar.position.copy(pt).y+=1.55;skyTramCar.rotation.y=atan2(tg.x,tg.z)
   }
  }
 }
}
