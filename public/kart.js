// KART: monta telaio, ruote e oggetto personale di un pilota. Contratto in AGENTS.md.
import * as T from 'three'
import {canvasTexture} from './look.js'
import {Kit,ATLAS,Z,Q0,clamp,kartMaterial,glassMaterial} from './kart-kit.js'
import {tyre,tyreArt,wheelKit} from './kart-wheel.js'
import {steeringWheel,badge,CREAM,INK} from './kart-chassis.js'
import * as CH from './kart-chassis.js'
import {PROPS} from './kart-props.js'
import {rtx} from './kart-gere.js'
import {cash} from './kart-nick.js'
import {garage} from './kart-ale.js'
import {toro} from './kart-gabri.js'
import {espresso} from './kart-andre.js'
import {commissione} from './kart-pietro.js'
import {fisica} from './kart-matte.js'
import {antiquario} from './kart-tommi.js'
import {cuccia} from './kart-alle.js'
const CHASSIS={...CH,rtx,cash},SLIM={rtx:1,cash:1},OWN={ale:garage,gabri:toro,andre:espresso,pietro:commissione,matte:fisica,tommi:antiquario,alle:cuccia} // OWN: telaio completo per id, senza oggetto a parte
const {min,max,abs,sin,cos,sign,PI}=Math
const FONT='"Arial Black","Avenir Next",Arial,sans-serif'
const atlas=(c,arts,plate=c.name)=>canvasTexture(...ATLAS,(a,w)=>{
 a.scale(w/ATLAS[0],w/ATLAS[0]);a.fillStyle=c.C;a.fillRect(0,0,...ATLAS)
 for(const [z,k] of [[Z.white,'#fff'],[Z.paint,c.C],[Z.dark,INK]]){a.fillStyle=k;a.fillRect(...z)}
 {const [x,y,w,h]=Z.plate;a.save();a.translate(x,y);a.fillStyle=CREAM;a.fillRect(0,0,w,h);a.fillStyle=c.D;a.fillRect(0,0,h*.62,h);a.fillStyle='#fff';a.font=`900 ${h*.24}px ${FONT}`;a.textAlign='center';a.textBaseline='middle';a.fillText('SS',h*.33,h*.36);a.fillText('80',h*.33,h*.66)
  a.fillStyle='#1d1c26';let s=h*.62;a.font=`900 ${s}px ${FONT}`;const m=a.measureText(plate).width,room=w-h*.62-86;a.translate(h*.62+(w-h*.62)/2-8,h*.53);a.scale(min(1,room/m),1);a.fillText(plate,0,0);a.restore()}
 {const [x,y,w]=Z.round;a.save();a.fillStyle=c.D;a.fillRect(x,y,w,w);a.translate(x+w/2,y+w/2);badge(a,c,w/2);a.restore()}
 for(const f of arts)f&&f(a);tyreArt(a)
})
export function buildKart(racer,{lod=0}={}){
 const deep=new T.Color(racer.color),q={};deep.getHSL(q,T.SRGBColorSpace);deep.setHSL(q.h,min(1,q.s*1.12),q.l*.92,T.SRGBColorSpace) // la vernice lucida schiarisce: si parte piu' saturi
 const c={C:'#'+deep.getHexString(),A:racer.accent,D:racer.dark,n:racer.number,name:racer.name==='IL MISTERIOSO'?'???':racer.name}
 // tutte le geometrie di un livello di dettaglio, in un'unica mesh: ogni pezzo mobile e' un osso.
 // ossa: 0 scocca, 1 sterzo, 2..5 ruote (ant sx, ant dx, post sx, post dx), 6.. pezzi mobili
 const make=k0=>{Q0.k=k0;Q0.slim=!!(OWN[racer.id]||SLIM[racer.chassis]) // curve piu' leggere per i kart ricchi di pezzi
  const k=new Kit(),movers=[],limb=(bone,base)=>{const q=new Kit(base);q.b=k.b;q.bone=bone;return q}
  const mover=(at,x,y,z,rx,ry,rz,fn,fill)=>{fill(limb(6+movers.length));movers.push({m:at.base.clone().multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(1,1,1))),fn})}
  const ch=(OWN[racer.id]||CHASSIS[racer.chassis]||CH.standard)(k,c,{mover}),pk=k.sub(...ch.mount||[0,.9,-1.2],0,0,0,ch.mountScale||1)
  const art=!OWN[racer.id]&&PROPS[racer.prop]?.(pk,c,{mover});(ch.wheel3d||steeringWheel)(limb(1),c)
  for(const f of [0,1])for(const j of [0,1]){const [,r,w]=f?ch.wheels.r:ch.wheels.f,q=limb(2+f*2+j,new T.Matrix4().makeRotationY(j?PI:0));
   (ch.wheelKit||wheelKit)(r,w,{style:ch.style,rim:ch.rim||c.A,spoke:ch.spoke||'#e9edf2',cap:ch.cap||c.C,dark:'#2b2b35'},q);q.add('rubber',tyre(r,w,ch.style))}
  const o={ch,art,movers,solid:k.geometry(),glass:k.geometry(['glass'])};Q0.k=1;Q0.slim=false;return o}
 const L=[make(1),make(.28)],{ch,art}=L[0],M=kartMaterial(atlas(c,[ch.paint,art],ch.plate)),pulse=M.userData.pulse.value
 const root=new T.Group(),body=new T.Bone();root.name='kart-'+racer.id;root.add(body)
 const movers=L[0].movers.map(v=>{const g=new T.Group(),o=new T.Bone();g.applyMatrix4(v.m);g.add(o);body.add(g);return {o,fn:v.fn}})
 // sterzo: centro a seduta+(0,.52,.70), inclinato di 30 gradi; ruota attorno al proprio asse Z
 const seat=new T.Vector3(0,.62,-.30),steering=new T.Bone();steering.position.set(0,1.14,.40);steering.rotation.x=PI/6;body.add(steering)
 const wheels=[]
 for(const front of [true,false]){const [x,r,,z]=front?ch.wheels.f:ch.wheels.r
  for(const j of [1,-1]){const hub=new T.Group(),spin=new T.Bone();hub.position.set(j*x,r,z);hub.add(spin);root.add(hub);wheels.push({hub,spin,front,r})}}
 const bones=[body,steering,...wheels.map(w=>w.spin),...movers.map(m=>m.o)],solid=new T.SkinnedMesh(L[0].solid,M)
 solid.castShadow=solid.receiveShadow=true;solid.boundingSphere=new T.Sphere(new T.Vector3(0,.85,-.1),2.7);solid.boundingBox=new T.Box3(new T.Vector3(-1.4,0,-2.6),new T.Vector3(1.4,2,2.1))
 root.add(solid);solid.bind(new T.Skeleton(bones,bones.map(()=>new T.Matrix4())),new T.Matrix4())
 const swap=[[solid,L.map(l=>l.solid)]]
 if(L[0].glass){const g=new T.Mesh(L[0].glass,glassMaterial());g.receiveShadow=true;body.add(g);swap.push([g,L.map(l=>l.glass)])}
 let level=0
 const setLod=n=>{n=n?1:0;if(n===level)return;level=n;for(const [o,g] of swap){o.visible=!!g[n];if(g[n])o.geometry=g[n]}}
 setLod(lod)
 // --- vita: sospensioni a molla ---
 const s={roll:0,rv:0,pitch:0,pv:0,y:0,yv:0,v:0,acc:0,air:0,land:0,seed:racer.id.length*1.7}
 const spring=(p,v,goal,k,d,h)=>{v+=((goal-p)*k-v*d)*h;return [p+v*h,v]}
 function update(k,dt,t=0){
  dt=min(.05,dt||0);const v=k?.v||0,turn=k?.turn||0,drift=k?.drift?.dir||0,boost=k?.boost>0,fast=clamp(v/22,-1,1.2),air=k?.air>0
  if(dt>0){s.acc+=(clamp((v-s.v)/dt,-40,70)-s.acc)*min(1,dt*10);s.v=v}
  for(const w of wheels){w.spin.rotation.x=(w.spin.rotation.x+v*dt/(w.r*.68))%(2*PI);if(w.front){const g=drift?-drift*.30-turn*.16:-turn*.44;w.hub.rotation.y+=(g-w.hub.rotation.y)*min(1,dt*16)}}
  steering.rotation.z+=((drift?drift*.35+turn*.6:turn*1.05)-steering.rotation.z)*min(1,dt*16)
  // atterraggio: impulso quando c.landed sale (oppure quando finisce c.air)
  const land=k?.landed||0;if(land>s.land+.02||(s.air&&!air&&!land)){s.yv-=.9+1.5*(land||.4);s.pv+=.35}s.land=land;s.air=air
  const n=max(1,Math.ceil(dt/.012)),h=dt/n
  for(let i=0;i<n;i++){
   ;[s.roll,s.rv]=spring(s.roll,s.rv,-(turn*.055+drift*.045)*max(0,fast),130,13,h)
   ;[s.pitch,s.pv]=spring(s.pitch,s.pv,clamp(-s.acc*.0016,-.055,.055)-(boost?.035:0)-(air?.03:0),120,12,h)
   ;[s.y,s.yv]=spring(s.y,s.yv,(air?.05:0)-(boost?.018:0),190,14,h)}
  const idle=.0035*(1-.5*min(1,abs(fast))),buzz=sin(t*47+s.seed)*idle+sin(t*71+s.seed)*.0018
  body.position.y=clamp(s.y,-.10,.10)+buzz;body.rotation.set(s.pitch,0,s.roll+sin(t*39+s.seed)*.0022)
  pulse.x=(pulse.x+dt*(2.5+max(0,v)*.45+(boost?26:0)))%(2*PI);pulse.y+=((boost?1:0)-pulse.y)*min(1,dt*9)
  for(let i=0;i<movers.length;i++)movers[i].fn(movers[i].o,dt,t,k)
 }
 return {root,body,seat,steering,wheels,exhausts:ch.exhausts,update,setLod}
}
