// LOOK: l'unica fonte dei materiali. Faccia, vestiti, kart e oggetti usano questi, cosi' sembrano dello stesso gioco.
import * as T from 'three'
const cache=new Map()
export const studio={env:null}
// luce ambiente riflessa, stile "giocattolo lucido sotto il sole"
export function initLook(renderer){
 const c=document.createElement('canvas');c.width=1024;c.height=512;const a=c.getContext('2d')
 const g=a.createLinearGradient(0,0,0,512)
 for(const [t,k] of [[0,'#5b9df2'],[.3,'#a9ddff'],[.47,'#fff6e0'],[.5,'#d9c3a0'],[.56,'#a98a68'],[1,'#7d6550']])g.addColorStop(t,k)
 a.fillStyle=g;a.fillRect(0,0,1024,512)
 a.filter='blur(5px)';a.fillStyle='#fff'
 a.fillRect(120,60,250,58);a.fillRect(560,40,330,40);a.beginPath();a.ellipse(420,120,60,40,0,0,7);a.fill()
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.mapping=T.EquirectangularReflectionMapping
 const p=new T.PMREMGenerator(renderer);studio.env=p.fromEquirectangular(t).texture;p.dispose()
}
const KIND={
 skin:{roughness:.62,env:.42,sss:.16,rim:.16},
 hair:{roughness:.5,env:.5,rim:.22},
 cloth:{roughness:.86,env:.34,rim:.2},
 leather:{roughness:.5,env:.5,rim:.16},
 paint:{roughness:.26,env:.85,clearcoat:1,clearcoatRoughness:.05,rim:.12},
 plastic:{roughness:.42,env:.6,rim:.14},
 rubber:{roughness:.88,env:.35,rim:.14},
 metal:{roughness:.24,metalness:1,env:1.25,rim:.05},
 gold:{roughness:.3,metalness:.85,env:1.2,rim:.05},
 glass:{roughness:.05,env:1.5,clearcoat:1,clearcoatRoughness:0,rim:.35},
 eye:{roughness:.12,env:.7,clearcoat:1,clearcoatRoughness:.02,rim:0},
 glow:{glow:1}
}
// mat('paint',{color:0xff0000}) ; opzioni: color,map,vertexColors,opacity,emissive,side,normalMap...
export function mat(kind,o={}){
 const key=kind+JSON.stringify(o,(k,v)=>v?.isTexture?v.uuid:v)
 if(cache.has(key))return cache.get(key)
 const {glow,env=1,sss=0,rim:edge=0,...base}=KIND[kind],{rim=edge,...own}=o
 let m;o=own
 if(glow)m=new T.MeshBasicMaterial({toneMapped:false,...o})
 else{
  m=new T.MeshPhysicalMaterial({...base,...o,envMap:studio.env,envMapIntensity:env})
  if(o.opacity<1)m.transparent=true
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
   outgoingLight+=edge*mix(vec3(.55,.75,1.),diffuseColor.rgb*2.,.55)*${rim.toFixed(3)};
   outgoingLight+=diffuseColor.rgb*vec3(1.,.42,.3)*${sss.toFixed(3)};
   #include <opaque_fragment>`)}
  m.customProgramCacheKey=()=>kind+rim
 }
 cache.set(key,m);return m
}
// da output di sculpt.mesh()/bake a BufferGeometry
export function toGeometry(d){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(d.position,3));g.setAttribute('normal',new T.BufferAttribute(d.normal,3,d.normal instanceof Int8Array))
 if(d.color)g.setAttribute('color',new T.BufferAttribute(d.color,3,d.color instanceof Uint8Array||d.color instanceof Uint16Array))
 if(d.uv)g.setAttribute('uv',new T.BufferAttribute(d.uv,2))
 g.setIndex(new T.BufferAttribute(d.index,1));return g
}
export function canvasTexture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
