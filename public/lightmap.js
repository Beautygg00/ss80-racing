// lightmap.js — Baker lightmap/AO world-space + pozze di luce calda dei lampioni e dei portici
// Calcolato una volta all'avvio su canvas 1024x1024 (~120ms) e iniettato via onBeforeCompile su strada, piazza ed edifici!
import * as T from 'three'

const {min,max,floor,hypot,sin,cos,PI:pi}=Math

// mood: 'golden' (Prato), 'twilight' (Centro Rome Avanti), 'morning' (SS80 Grand Prix)
export function bakeWorldLightmap({city,track,buildings,mood='golden',lamps=[],size=1024}){
 const bList=buildings||city.buildings||[]
 let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity
 const expand=(x,z)=>{if(x<minX)minX=x;if(x>maxX)maxX=x;if(z<minZ)minZ=z;if(z>maxZ)maxZ=z}
 for(const s of track.segments){expand(s.x,s.z)}
 for(const b of bList){
  for(const [x,z] of b[2]){expand(x,z)}
 }
 // Margine generoso
 const pad=55
 minX-=pad;maxX+=pad;minZ-=pad;maxZ+=pad
 const spanX=max(1,maxX-minX),spanZ=max(1,maxZ-minZ)
 const toU=x=>((x-minX)/spanX)*size
 const toV=z=>((z-minZ)/spanZ)*size

 const c=document.createElement('canvas')
 c.width=c.height=size
 const a=c.getContext('2d')

 // Base ambiente (R=r, G=g, B=b multiplicativi sul lighting!)
 const baseColor=mood==='twilight'?'#5c6896':mood==='golden'?'#f6ecd8':'#f4f7ff'
 a.fillStyle=baseColor
 a.fillRect(0,0,size,size)

 // 1) Soft directional sun shadow & building Ambient Occlusion (blur single-pass su canvas temporaneo!)
 const sunOffX=mood==='twilight'?18:mood==='golden'?14:11
 const sunOffZ=mood==='twilight'?-14:mood==='golden'?-11:-9
 const shC=document.createElement('canvas');shC.width=shC.height=size
 const sa=shC.getContext('2d')
 sa.fillStyle=mood==='twilight'?'rgba(20,24,62,0.58)':mood==='golden'?'rgba(58,48,88,0.42)':'rgba(48,64,104,0.34)'
 for(const b of bList){
  const poly=b[2]
  if(!poly||poly.length<4)continue
  const h=b[1]||12
  const k=min(1.5,h/12)
  sa.beginPath()
  poly.forEach(([x,z],i)=>{
   const px=toU(x)+sunOffX*k*0.65,pz=toV(z)+sunOffZ*k*0.65
   if(i===0)sa.moveTo(px,pz);else sa.lineTo(px,pz)
  })
  sa.closePath();sa.fill()
 }
 a.save()
 a.filter='blur(5px)'
 a.drawImage(shC,0,0)
 a.restore()

 // Tight dark contact AO right under building footprints (single-pass blur!)
 sa.clearRect(0,0,size,size)
 sa.strokeStyle=mood==='twilight'?'rgba(14,14,38,0.68)':'rgba(32,26,52,0.42)'
 sa.lineWidth=6
 for(const b of bList){
  const poly=b[2]
  if(!poly||poly.length<4)continue
  sa.beginPath()
  poly.forEach(([x,z],i)=>{
   const px=toU(x),pz=toV(z)
   if(i===0)sa.moveTo(px,pz);else sa.lineTo(px,pz)
  })
  sa.closePath();sa.stroke()
 }
 a.save()
 a.filter='blur(2.5px)'
 a.drawImage(shC,0,0)
 a.restore()

 // 2) Soft AO sotto gli alberi di Prato / Isola Memmia
 a.save()
 a.fillStyle=mood==='twilight'?'rgba(16,24,52,0.36)':'rgba(28,52,44,0.28)'
 for(const [x,z] of (city.trees||[])){
  const u=toU(x),v=toV(z)
  const g=a.createRadialGradient(u,v,1,u,v,11)
  g.addColorStop(0,'rgba(24,42,46,0.4)');g.addColorStop(1,'rgba(24,42,46,0)')
  a.fillStyle=g;a.beginPath();a.arc(u,v,11,0,pi*2);a.fill()
 }
 a.restore()

 // 3) Warm Amber GI bounce & streetlamp light pools (dramatic in Twilight / Via Umberto I / Via Santa Sofia!)
 a.save()
 a.globalCompositeOperation='lighter'
 const poolStrength=mood==='twilight'?0.64:mood==='golden'?0.28:0.16
 const poolRadius=mood==='twilight'?26:18
 // Pozze lungo la carreggiata ogni 22m
 const step=max(12,floor(track.L/58))
 for(let s=0;s<track.L;s+=step){
  const p=track.pose(s)
  for(const j of [-1,1]){
   const lx=p.x+cos(p.a)*j*(p.w+1.4),lz=p.z+sin(p.a)*j*(p.w+1.4)
   const u=toU(lx),v=toV(lz)
   const g=a.createRadialGradient(u,v,1,u,v,poolRadius)
   g.addColorStop(0,`rgba(255,186,86,${poolStrength})`)
   g.addColorStop(0.45,`rgba(255,142,48,${poolStrength*0.42})`)
   g.addColorStop(1,'rgba(255,120,30,0)')
   a.fillStyle=g;a.beginPath();a.arc(u,v,poolRadius,0,pi*2);a.fill()
  }
 }
 // Pozze extra su lampioni specificati (es. ponti, Giostra, Casa SS80, Piazza del Santo)
 for(const [lx,lz,rad=28,pow=0.9] of lamps){
  const u=toU(lx),v=toV(lz)
  const g=a.createRadialGradient(u,v,2,u,v,rad)
  g.addColorStop(0,`rgba(255,212,118,${pow*poolStrength*1.25})`)
  g.addColorStop(0.5,`rgba(255,152,58,${pow*poolStrength*0.5})`)
  g.addColorStop(1,'rgba(255,120,30,0)')
  a.fillStyle=g;a.beginPath();a.arc(u,v,rad,0,pi*2);a.fill()
 }
 a.restore()

 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 tex.flipY=false // v=0 corrisponde a minZ!
 tex.anisotropy=4
 tex.needsUpdate=true

 const bounds=new T.Vector4(minX,minZ,1/spanX,1/spanZ)
 return {tex,bounds}
}

// Inietta lightmap world-space su qualsiasi MeshStandard/PhysicalMaterial!
export function applyWorldLightmap(mat,lightmap,strength=0.68,cacheKey='wlm'){
 if(!mat||!lightmap)return mat
 const prev=mat.onBeforeCompile
 mat.onBeforeCompile=shader=>{
  if(prev)prev(shader)
  shader.uniforms.uLM={value:lightmap.tex}
  shader.uniforms.uLMBounds={value:lightmap.bounds}
  shader.uniforms.uLMStr={value:strength}
  if(!shader.vertexShader.includes('vLMWorld')){
   shader.vertexShader='varying vec3 vLMWorld;\n'+shader.vertexShader.replace(
    '#include <begin_vertex>',
    '#include <begin_vertex>\nvLMWorld=(modelMatrix*vec4(transformed,1.0)).xyz;'
   )
  }
  if(!shader.fragmentShader.includes('uniform sampler2D uLM')){
   shader.fragmentShader='uniform sampler2D uLM;uniform vec4 uLMBounds;uniform float uLMStr;\nvarying vec3 vLMWorld;\n'+shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `vec2 lmUv=(vLMWorld.xz-uLMBounds.xy)*uLMBounds.zw;
     vec3 lmCol=texture2D(uLM,clamp(lmUv,0.002,0.998)).rgb;
     outgoingLight*=mix(vec3(1.0),lmCol,uLMStr);
     #include <opaque_fragment>`
   )
  }
 }
 const prevKey=mat.customProgramCacheKey
 mat.customProgramCacheKey=()=>((prevKey?prevKey.call(mat):'')+'_'+cacheKey)
 return mat
}
