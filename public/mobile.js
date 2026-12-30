// TELEFONO: tutto cio' che cambia solo li' (memoria, dettagli lontani, sterzo col pollice). Sul computer non viene mai chiamato.
import * as T from 'three'

// Texture grandi a meta': sullo schermo di un telefono non si nota, la memoria scende di tre quarti.
const small=new WeakSet()
export function slimTextures(scene,limit=1024){
 scene.traverse(o=>{for(const m of [o.material].flat())if(m)for(const t of [...Object.values(m),...Object.values(m.uniforms||{}).map(u=>u?.value)]){
  const s=t?.isTexture&&t.source,c=s?.data;if(!(c instanceof HTMLCanvasElement)||small.has(s)||c.width*c.height<limit*limit/2)continue
  const d=document.createElement('canvas');d.width=c.width/2|0;d.height=c.height/2|0;const a=d.getContext('2d');a.imageSmoothingQuality='high';a.drawImage(c,0,0,d.width,d.height)
  small.add(s);t.dispose();s.data=d;s.needsUpdate=true;t.needsUpdate=true}})
}
// I pezzi minuti della citta' spariscono dove sarebbero grandi un paio di pixel: [lato massimo del triangolo, distanza] in metri.
export const FINE=[[.35,60],[1.1,170]]
// `crowd` = gruppo di cio' che si muove (tifosi, palloncini, bandiere): ogni elemento si disegna solo finche' si nota.
export function farDetail(scene,crowd){
 const list=[],people=[],box=new T.Box3(),s=new T.Sphere(),v=new T.Vector3();let n=0
 scene.traverse(o=>{if(o.userData.fine){o.geometry.computeBoundingBox();list.push([o,o.geometry.boundingBox,o.userData.fine])}})
 for(const o of crowd?.children||[]){box.setFromObject(o);if(!box.isEmpty()&&o.visible)people.push([o,o.worldToLocal(box.getBoundingSphere(s).center.clone()),s.radius*62])}
 return camera=>{if(n++%8)return;const p=camera.position
  for(const [o,b,reach] of list)o.visible=b.distanceToPoint(p)<reach
  for(const [o,c,reach] of people)o.visible=v.copy(c).applyMatrix4(o.matrixWorld).distanceTo(p)<reach}
}
// Dopo il primo disegno la citta' sta nella scheda grafica: la copia in memoria non serve piu'.
export function freeCity(scene){
 scene.getObjectByName('citta-ferma')?.traverse(o=>{const g=o.geometry;if(g)for(const a of [g.index,...Object.values(g.attributes)])if(a?.array.length)a.array=new a.array.constructor(0)})
}
// Se il telefono butta via la grafica (app in secondo piano a lungo) si riparte puliti.
export function guard(canvas){canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();setTimeout(()=>location.reload(),document.hidden?0:400)})}

// Sterzo: un'unica zona sotto le due frecce. Conta dove sta il pollice, quindi si passa da sinistra a destra senza staccarlo e in mezzo si sterza meno.
export const pad={steer:0,on:false}
let finger=null
function steer(e,zone){
 const [l,r]=[...zone.querySelectorAll('i')].map(b=>b.getBoundingClientRect()),a=l.left+l.width/2,b=r.left+r.width/2,k=Math.max(-1,Math.min(1,(e.clientX-(a+b)/2)/((b-a)/2)))
 pad.on=true;pad.steer=Math.abs(k)<.12?0:Math.sign(k)*Math.min(1,(Math.abs(k)-.12)/.63);zone.dataset.to=pad.steer<-.05?'l':pad.steer>.05?'r':''
}
const free=()=>{finger=null;pad.steer=0;pad.on=false;const z=document.querySelector('.ss .pad');if(z)z.dataset.to=''}
export function touch(){
 addEventListener('pointerdown',e=>{const z=e.target.closest?.('.ss .pad');if(!z||finger!==null)return;finger=e.pointerId;z.setPointerCapture?.(finger);steer(e,z)})
 addEventListener('pointermove',e=>{if(e.pointerId===finger){const z=document.querySelector('.ss .pad');if(z)steer(e,z)}})
 for(const n of ['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerId===finger)free()})
 addEventListener('blur',free)
 document.addEventListener('click',e=>{if(e.target.closest?.('#ss-menu .fwd'))fullscreen()})
 // niente lente, menu del tocco lungo o "indietro" dal bordo mentre si guida
 document.addEventListener('touchstart',e=>{if(e.target.closest?.('.ss .pad,.ss [data-k]'))e.preventDefault()},{passive:false})
 document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault())
}
// Android: a tutto schermo dal primo AVANTI. Su iPhone Safari non lo permette alle pagine.
function fullscreen(){const d=document.documentElement;if(!document.fullscreenElement)d.requestFullscreen?.({navigationUI:'hide'}).catch(()=>{})}
