// OGGETTI: collega le regole (items-logic.js) alla scena. Un'entita' = un modello riciclato, mosso in (s,d).
import * as T from 'three'
import {hurt,giveBoost} from './drive.js'
import {createLogic,INFO,KINDS,POOL,SPECIALS,DROPPABLE,CHARGE} from './items-logic.js'
import {itemModel,itemIcon,boxLite,boxMaterial,boxUniforms,digitsLite,digitsMaterial,coinLite,coinLiteMaterial} from './item-models.js'
export {INFO,KINDS,POOL,SPECIALS}
const {sin,cos,PI,min,max,abs,hypot,atan2,random,floor}=Math,ease=t=>1-(1-min(1,max(0,t)))**3,back=t=>{t=min(1,max(0,t))-1;return 1+2.7*t*t*t+1.7*t*t}
export function createItems({scene,track,karts,fx,audio,hooks,renderer}){
 const root=new T.Group();root.name='items';scene.add(root)
 const cam=new T.Vector3(),look=new T.Vector3(0,0,-1);let gl=renderer||null,seen=false,clock=0
 const sound=(n,p,g=1)=>{if(!audio?.play)return;const d=p&&seen?hypot(p.x-cam.x,p.z-cam.z):0,k=g*max(0,1-d/55);if(k>.04)try{audio.play(n.replace('use_',''),{gain:k})}catch{}}
 const at=(s,d)=>{const p=track.pose(s,d);p.y=track.heightAt?.(s,d)??0;return p}
 // ---- magazzino di modelli: si creano una volta e si riusano ----
 const store=new Map()
 function take(kind){const l=store.get(kind);const o=l?.pop()??solid(itemModel(kind));o.visible=true;o.scale.setScalar(1);o.rotation.set(0,0,0);root.add(o);return o}
 function giveBack(kind,o){root.remove(o);if(!store.has(kind))store.set(kind,[]);store.get(kind).push(o)}
 const solid=o=>{o.traverse(m=>{if(m.isMesh){const t=m.material.transparent;m.castShadow=!t;m.receiveShadow=!t&&!m.material.isMeshBasicMaterial}});return o}

 // ---- cubi e monete istanziati ----
 const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),P=new T.Vector3(),S=new T.Vector3()
 const inst=(g,m,n,order=0)=>{const o=new T.InstancedMesh(g,m,max(1,n));o.frustumCulled=false;o.renderOrder=order;root.add(o);return o}
 const visuals=new Map(),held=new Map(),passing=[]
 const logic=createLogic({track,karts,laps:track.giri,hooks,act:{hurt,giveBoost},emit:(n,d)=>on[n]?.(d)})
 const boxes=logic.boxes.map(b=>({...at(b.s,b.d),pop:1})),coins=logic.coins.map(b=>({...at(b.s,b.d),pop:1}))
 const shells=inst(boxLite(),boxMaterial(),boxes.length,6),cores=inst(digitsLite(),digitsMaterial(),boxes.length),gold=inst(coinLite(),coinLiteMaterial(),coins.length)
 gold.castShadow=cores.castShadow=true
 const spy=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,0,0,0,0,0],3)),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));spy.frustumCulled=false;root.add(spy) // scopre camera e renderer
 spy.onBeforeRender=(r,s,c)=>{if(!c.isPerspectiveCamera)return;gl??=r;cam.setFromMatrixPosition(c.matrixWorld);c.getWorldDirection(look);seen=true}
 function pickups(dt){
  let nb=0,nc=0                                                       // solo quelli entro 130 m
  boxes.forEach((b,i)=>{
   b.pop=logic.boxes[i].off>0?0:min(1,b.pop+dt*2.6);const k=b.pop?back(b.pop):0,t=clock*1.15+i*.7;if(!k||!near(b,130))return
   const y=b.y+.98+sin(clock*2.1+i*1.3)*.07
   M.compose(P.set(b.x,y,b.z),Q.setFromEuler(E.set(.42*sin(t*.6),t,.38*cos(t*.5))),S.setScalar(k*.98||1e-5));shells.setMatrixAt(nb,M)
   M.compose(P,Q.setFromEuler(E.set(0,seen?atan2(cam.x-b.x,cam.z-b.z):0,sin(t*1.7)*.1)),S.setScalar(k*.68||1e-5));cores.setMatrixAt(nb++,M)
   if(k&&near(b,60))fx?.sprite?.('shadow',b.x,b.y+.03,b.z,1.5,'#3a2a5a',{flat:1,alpha:.4})
  })
  coins.forEach((b,i)=>{
   b.pop=logic.coins[i].off>0?0:min(1,b.pop+dt*3);const k=b.pop?back(b.pop):0;if(!k||!near(b,130))return
   M.compose(P.set(b.x,b.y+.62+sin(clock*2.6+i*.5)*.04,b.z),Q.setFromEuler(E.set(0,clock*3.1+i*.35,0)),S.setScalar(k*.95||1e-5));gold.setMatrixAt(nc++,M)
   if(k&&near(b,45)){fx?.sprite?.('shadow',b.x,b.y+.03,b.z,.8,'#3a2410',{flat:1,alpha:.38});if(random()<dt*.5)fx?.spawn?.('flare',b.x+(random()-.5)*.6,b.y+.7+(random()-.5)*.6,b.z,{life:.4,size:.5,size1:.05,color:'#fff0a8',add:.5,rot:.4,spin:2})}
  })
  shells.count=cores.count=nb;gold.count=nc
  for(const o of [shells,cores,gold])o.instanceMatrix.needsUpdate=true
 }
 const near=(p,r)=>!seen||abs(p.x-cam.x)<r&&abs(p.z-cam.z)<r
 const put=(o,e,y=0)=>{const p=at(e.s,e.d);o.position.set(p.x,p.y+(e.h||0)+y,p.z);o.rotation.y=PI-p.a;e.p=o.position;return p}
 const shade=(p,y,size,a=.45)=>fx?.sprite?.('shadow',p.x,p.y+.035,p.z,size/(1+y*.05),'#1a1020',{flat:1,alpha:a/(1+y*.12)})
 const wind=(e,k=.6)=>{const p=track.pose(e.s);return {vx:sin(p.a)*(e.speed||e.vs||0)*k*(e.dir??1),vz:-cos(p.a)*(e.speed||e.vs||0)*k*(e.dir??1)}}

 // ---- come si vede ogni entita' ----
 const chartLine=(()=>{const p=[[0,0],[.55,2.1],[-.35,3.2],[.75,5.6],[-.15,6.8],[.95,9.6],[.2,10.8],[1.25,14]].map(q=>new T.Vector3(q[0],q[1],0)),c=new T.CurvePath();for(let i=1;i<p.length;i++)c.add(new T.LineCurve3(p[i-1],p[i]));const g=new T.TubeGeometry(c,84,.13,12);return g})()
 const VIEW={
  soldi:{
   make(e){const g=new T.Group();g.a=take('soldi');g.b=take('pile');g.add(g.a,g.b);return g},
   up(o,e,dt){const p=put(o,e);o.a.visible=!e.pile;o.b.visible=!!e.pile;shade(p,e.h,e.pile?2.8:1.3)
    if(e.pile){e.k=min(1,(e.k||0)+dt*4);const f=min(1,(e.life-e.age)*3);o.b.scale.setScalar(max(.01,back(e.k)*f));if(random()<dt*2.5&&near(p,45))fx?.spawn?.('note',p.x,p.y+.5,p.z,{vx:random()*2-1,vy:1.6,vz:random()*2-1,life:1.4,size:.55,g:1.6,drag:1,mode:2,spin:4})}
    else{o.a.scale.setScalar(1.15);o.a.rotation.set(-e.age*9,sin(e.age*7)*.4,0);if(random()<dt*22)fx?.spawn?.('note',p.x,p.y+e.h+.3,p.z,{...wind(e,.35),vy:1.5,life:1,size:.52,g:2.4,drag:1.5,mode:2,spin:7})}},
   free(o){giveBack('soldi',o.a);giveBack('pile',o.b)}},
  token:{
   make(){const o=take('token');o.scale.setScalar(.92);return o},
   up(o,e,dt){const p=put(o,e);if(e.dir<0)o.rotation.y+=PI;o.rotation.y+=atan2(-(e.d-(e.pd??e.d)),max(.05,(e.speed||20)*dt))*(e.dir??1);e.pd=e.d;shade(p,0,2.5)
    o.userData.bots.forEach((b,i)=>{const t=e.age*27+i*2.1,u=b.userData,hop=abs(sin(t));u.body.position.y=.2+hop*.1;u.body.rotation.set(.16,0,sin(t)*.12);b.position.x=[0,-.6,.6][i]+sin(e.age*5+i*2)*.1
     u.legs.forEach((l,j)=>l.rotation.x=sin(t+(j===0||j===3?0:PI))*.95);u.arms.forEach((l,j)=>{l.rotation.x=-1.9+sin(t+j*PI)*.4})})
    if(random()<dt*26)fx?.spawn?.('puff',p.x+random()*1.4-.7,p.y+.12,p.z,{...wind(e,.15),vy:.5,life:.5,size:.25,size1:.95,color:'#fff1dc',alpha:.5,drag:2,fade:1})
    if(random()<dt*16)fx?.spawn?.('glow',p.x+random()*1.4-.7,p.y+.5,p.z,{...wind(e,.4),vy:.6,life:.45,size:.3,size1:.03,color:random()<.6?'#ff8a1c':'#6a5aff',add:.4})},
   free(o){giveBack('token',o)}},
  falce:{
   make(e){const g=new T.Group();g.k=e.tool?'martello':'falce';g.o=take(g.k);g.o.scale.setScalar(1.5);g.add(g.o);return g},
   up(o,e,dt){const p=put(o,e,.35);o.visible=e.age>=0;if(!o.visible)return;o.o.rotation.set(0,.95,0);o.o.rotateZ(-e.age*(e.tool?13:19)*e.dir);shade(p,.6,1.7)
    if(random()<dt*34)fx?.spawn?.('glow',p.x,p.y+1.1,p.z,{...wind(e,.3),vy:.4,life:.4,size:.75,size1:.05,color:random()<.6?'#ff2a1a':'#ffc832',add:.45})
    if(random()<dt*14)fx?.spawn?.('star',p.x,p.y+1.1,p.z,{...wind(e,.2),vy:1.2,life:.6,size:.34,size1:.05,color:'#ffd23f',add:.2,spin:5})},
   free(o){giveBack(o.k,o.o);o.clear()}},
  crollo:{
   make(){const g=new T.Group();g.c=take('crollo');g.t=new T.Mesh(chartLine,glowRed());g.add(g.c,g.t);return g},
   up(o,e,dt){const p=put(o,e),left=e.fall-e.age,l=e.age-e.fall
    if(seen)o.rotation.y=atan2(cam.x-p.x,cam.z-p.z)
    if(!e.landed){const w=left>.62?sin(e.age*16)*.05:0;o.c.scale.set(2.3,2.3*(left<.6?1.14:1),2.3);o.c.rotation.set(0,left>.62?sin(e.age*5)*.35:0,w)
     o.t.visible=true;o.t.position.set(0,3.9,-.2);o.t.scale.set(1.5,left<.62?1.7:.75+.1*sin(e.age*9),1.5)
     const q=min(1,e.age/.8),b=.5+.5*sin(e.age*(left<1?34:16));fx?.sprite?.('ring',p.x,p.y+.06,p.z,3.8+(1-q)*6,'#ff2a1a',{flat:1,add:.25,alpha:.55+.45*b});fx?.sprite?.('shadow',p.x,p.y+.04,p.z,2+2*q,'#3a0508',{flat:1,alpha:.35+.4*q})
     if(left<.62)for(let i=0;i<3;i++)fx?.spawn?.('glow',p.x+random()*2-1,p.y+e.h+random()*2,p.z+random()*2-1,{vy:6,life:.4,size:.9,size1:.1,color:'#ff4a1a',add:.45})
    }else{const q=min(1,l*5),sq=1-.34*sin(min(PI,l*12))*Math.exp(-l*5);o.c.scale.set(2.3*(2-sq),2.3*sq,2.3*(2-sq));o.c.rotation.z=.12*q;o.t.visible=false;o.c.position.y=-.25-max(0,l-1.15)*7;shade(p,0,3.4)}},
   free(o){o.c.position.set(0,0,0);giveBack('crollo',o.c)}},
  mozzarella:{
   make(){const o=take('mozzarella');o.scale.setScalar(1.25);return o},
   up(o,e,dt){const p=put(o,e);o.visible=e.age>=0;if(!o.visible)return;const w=1+.10*sin(e.age*24);o.rotation.x=-e.age*8*e.dir;o.scale.set(1.25*w,1.25/w,1.25*w);shade(p,.5,1.5)
    if(random()<dt*30)fx?.spawn?.('ball',p.x+random()*.5-.25,p.y+1.1,p.z+random()*.5-.25,{...wind(e,.35),vy:1+random()*1.5,life:.5,size:.18,size1:.04,color:'#ffffff',g:9})
    if(random()<dt*16)fx?.spawn?.('puff',p.x,p.y+1.1,p.z,{...wind(e,.2),vy:.3,life:.35,size:.4,size1:.9,color:'#eaf6ff',alpha:.45,drag:2,fade:1})},
   free(o){giveBack('mozzarella',o)}},
  gocce:{ // il libro di fisica: vola aperto e sbatte le pagine
   make(){return take('libro')},
   up(o,e,dt){const p=put(o,e);o.position.y+=.15+.12*sin(e.age*9);if(e.dir<0)o.rotation.y+=PI;o.rotation.x=-.35;o.rotation.z=.25*sin(e.age*7);o.scale.setScalar(1.35);const f=.35+.5*abs(sin(e.age*16));o.userData.ali.forEach((a,i)=>a.rotation.z=(i?-1:1)*f);shade(p,.6,1.6)
    if(random()<dt*26)fx?.spawn?.('star',p.x+random()*.6-.3,p.y+1,p.z+random()*.6-.3,{...wind(e,.3),vy:.8,life:.5,size:.3,size1:.04,color:ARCO[floor(random()*6)],spin:5})},
   free(o){giveBack('libro',o)}},
  penny:{ // Penny corre a balzi, orecchie al vento
   make(){return take('penny')},
   up(o,e,dt){const p=put(o,e);if(e.dir<0)o.rotation.y+=PI;const h=abs(sin(e.age*13));o.position.y+=h*.35;o.rotation.x=.22*sin(e.age*26);o.scale.setScalar(1.9);shade(p,h*.35,1.5)
    if(random()<dt*14)fx?.spawn?.('puff',p.x,p.y+.15,p.z,{vy:.5,life:.35,size:.3,size1:.8,color:'#e8dcc8',alpha:.5,drag:2,fade:1})},
   free(o){giveBack('penny',o)}},
  cimelio:{ // medaglie che girano come monete lanciate
   make(){return take('medaglia')},
   up(o,e,dt){const p=put(o,e);o.visible=e.age>=0;if(!o.visible)return;o.rotation.y+=e.age*19;o.rotation.z=.25*sin(e.age*11);o.scale.setScalar(1.15);shade(p,.5,1.1)
    if(random()<dt*22)fx?.spawn?.('flare',p.x,p.y+1.1,p.z,{...wind(e,.25),life:.3,size:.45,size1:.05,color:'#ffd66a',add:.5})},
   free(o){giveBack('medaglia',o)}},
  flash:{
   make(){return take('flash')},
   up(o,e){const p=put(o,e),c=logic.by(e.by),k=back(e.age*8)*(1-ease((e.age-.75)*4));o.position.y=(c?.y||0)+1.75+(e.age>.22?.12*Math.exp(-(e.age-.22)*9):0);o.scale.setScalar(max(.01,k*1.15));o.rotation.x=e.fired?-.35*Math.exp(-(e.age-.22)*7):0},
   free(o){giveBack('flash',o)}},
  sguardo:{
   make(){return take('sguardo')},
   up(o,e){ // sorge dietro l'orizzonte, davanti a chi guarda
    const k=back(e.age/.8)*(1-ease((e.age-2.7)*1.6)),l=hypot(look.x,look.z)||1,D=26;o.position.set(cam.x+look.x/l*D,-6+k*(9.3+.2*sin(e.age*2.4)),cam.z+look.z/l*D);o.scale.setScalar(8.6)
    o.rotation.set(.1,atan2(cam.x-o.position.x,cam.z-o.position.z)+sin(e.age*1.7)*.07,e.age>1.25?sin(e.age*38)*.02*Math.exp(-(e.age-1.25)*3):0)
    if(e.age>.5)fx?.sprite?.('glow',o.position.x,o.position.y+3.6,o.position.z,17,'#ffcf5a',{add:.7,alpha:.35*k})},
   free(o){giveBack('sguardo',o)}}
 }
 // ---- pool comune ----
 const roll=(o,e,dt)=>{const b=o.userData.ball;b.rotation.x+=(e.speed||e.vs)*dt/.5}
 const boccia=(kind,trail)=>({
  make(){const o=take(kind);o.scale.setScalar(1.12);return o},
  up(o,e,dt){const p=put(o,e);if(e.a!=null)o.rotation.y=PI-e.a;else if(e.dir<0)o.rotation.y+=PI;roll(o,e,dt);shade(p,0,1.35)
   if(kind==='rossa')fx?.sprite?.('glow',p.x,p.y+.45,p.z,1.9+.25*sin(e.age*22),'#ff3a2a',{add:.4,alpha:.5,bias:-.1})
   if(random()<dt*34)fx?.spawn?.('puff',p.x+random()*.4-.2,p.y+.12,p.z+random()*.4-.2,{vy:.5,life:.4,size:.25,size1:.8,color:'#fff1dc',alpha:.45,drag:2,fade:1})
   if(random()<dt*40)fx?.spawn?.('glow',p.x+random()*.3-.15,p.y+.45+random()*.3-.15,p.z+random()*.3-.15,{life:.35,size:.45,size1:.05,color:trail,add:.4})},
  free(o){giveBack(kind,o)}})
 Object.assign(VIEW,{
  boccia:boccia('boccia','#4dff7a'),rossa:boccia('rossa','#ff5a3a'),
  bacala:{
   make(){return take('bacala')},
   up(o,e,dt){const p=put(o,e);e.k=min(1,(e.k||0)+dt*4);o.scale.setScalar(max(.01,1.08*back(e.k)*min(1,(e.life-e.age)*3)));shade(p,e.h,1.7)
    if(e.fly)o.rotation.x=e.age*9;else{o.rotation.y=e.seed%6;o.rotation.z=sin(e.age*3)*.05
     fx?.sprite?.('glow',p.x,p.y+.03,p.z,2.1,'#bfe9ff',{flat:1,alpha:.35});if(random()<dt*1.4&&near(p,40))fx?.spawn?.('flare',p.x+random()*.8-.4,p.y+.3+random()*.3,p.z+random()*.8-.4,{life:.4,size:.45,size1:.05,color:'#ffffff',add:.5,spin:2})}},
   free(o){giveBack('bacala',o)}},
  prosecco:{
   make(){const o=take('prosecco');o.rotation.order='YXZ';return o},
   up(o,e,dt){if(e.landed){o.visible=false;return}
    const p=put(o,e),left=(e.fuse??9)-e.age,hot=e.fly?0:min(1,max(0,1-left/1.2));shade(p,e.h,1)
    o.scale.setScalar(1.05*(1+.22*hot+.06*hot*sin(e.age*40)));o.rotation.set(e.fly?e.age*10:sin(e.age*46)*.09*(.4+hot),o.rotation.y,e.fly?0:sin(e.age*39)*.11*(.4+hot))
    if(!e.fly){fx?.sprite?.('ring',p.x,p.y+.05,p.z,9.2,'#ffd84a',{flat:1,add:.3,alpha:.25+.35*(.5+.5*sin(e.age*(14+20*hot)))})
     if(random()<dt*(18+40*hot))fx?.spawn?.('ball',p.x,p.y+1.35,p.z,{vx:random()*2-1,vy:2+random()*3,vz:random()*2-1,life:.6,size:.16,size1:.05,color:'#fff6d8',g:9})}},
   free(o){giveBack('prosecco',o)}},
  campana:{
   make(){return take('campana')},
   up(o,e){const p=put(o,e),c=logic.by(e.by),y=c?.y||0,f=1-e.age/e.life,sw=sin(e.age*20)*.55*f;if(seen)o.rotation.y=atan2(cam.x-p.x,cam.z-p.z);o.position.y=y+1.72
    o.scale.setScalar(max(.01,1.35*back(e.age*7)*(1-ease((e.age-.68)*4))));o.userData.bell.rotation.z=sw;o.userData.clap.rotation.z=-sw*1.5
    for(let i=0;i<3;i++){const r=max(0,e.r-i*1.6);if(r>.3)fx?.sprite?.('ring',p.x,y+.1+i*.05,p.z,r*2.3,['#ffffff','#ffe27a','#ffb01e'][i],{flat:1,add:.3,alpha:f*(1-i*.2)})}
    fx?.bubble?.(p.x,y+.2,p.z,0,e.r,e.r*.55,e.r,[1.4*f,1.0*f,.3*f],0)},
   free(o){giveBack('campana',o)}},
  nebbione:{
   make(){return take('nebbione')},
   up(o,e,dt){const p=put(o,e),c=logic.by(e.by),k=back(e.age*5)*(1-ease((e.age-1.1)*3));if(seen)o.rotation.y=atan2(cam.x-p.x,cam.z-p.z);o.position.y=(c?.y||0)+1.75+e.age*.25;o.scale.setScalar(max(.01,1.15*k*(1+.1*sin(e.age*9))))
    if(random()<dt*24)fx?.spawn?.('puff',p.x+random()*1.6-.8,o.position.y+.4,p.z+random()*1.6-.8,{vx:sin(c?.a||0)*(c?.v||0)*.9,vz:-cos(c?.a||0)*(c?.v||0)*.9,life:.7,size:.5,size1:1.7,color:'#dfe8ff',alpha:.6,fade:1})},
   free(o){giveBack('nebbione',o)}},
  acqua:{
   make(){return take('acqua')},
   up(o,e){const p=put(o,e),c=logic.by(e.by),y=c?.y||0,l=max(0,e.age-e.at),k=back(e.age*4)*(1-ease((e.age-1.3)*3)),hop=e.fired?0:abs(sin(min(1,e.age/e.at)*PI))*.7;if(seen)o.rotation.y=atan2(cam.x-p.x,cam.z-p.z)+.5
    o.position.y=y+1.7+hop;o.scale.setScalar(max(.01,1.15*k))
    if(l>0)for(let i=0;i<4;i++){const r=max(0,l*34-i*3);if(r>.5)fx?.sprite?.('ring',p.x,y+.12+i*.03,p.z,r*2,['#ffffff','#8fe0ff','#3aa8ff','#1c62f2'][i],{flat:1,add:.15,alpha:max(0,1-l/1.2)})}},
   free(o){giveBack('acqua',o)}},
  piccione:{
   make(){const o=take('piccione');o.rotation.order='YXZ';o.scale.setScalar(1.5);return o},
   up(o,e,dt){const p=put(o,e),left=e.fall==null?9:e.fall-e.age,dive=left<.45&&!e.landed;o.visible=!e.landed
    for(const [i,w] of o.userData.wings.entries())w.rotation.z=(i?1:-1)*(dive?1.15:sin(e.age*30)*.75+.1)
    o.rotation.x=dive?1.25:e.fall==null?.22:-.15;if(e.fall!=null&&!dive)o.rotation.y+=sin(e.age*7)*.35
    if(e.landed)return
    if(e.fall!=null){const b=.5+.5*sin(e.age*26);fx?.sprite?.('ring',p.x,p.y+.06,p.z,5.2,'#3a6bff',{flat:1,add:.25,alpha:.45+.45*b});shade(p,0,2.4,.5)}
    else{shade(p,e.h,1.6);fx?.sprite?.('glow',p.x,p.y+e.h+.6,p.z,3.2,'#5a8bff',{add:.4,alpha:.45,bias:-.2})}
    if(random()<dt*16)fx?.spawn?.('shard',p.x+random()*.6-.3,p.y+e.h+.5,p.z+random()*.6-.3,{vx:random()*2-1,vy:random(),vz:random()*2-1,life:.9,size:.26,color:random()<.5?'#a9bbe8':'#5b74b8',g:2.5,drag:2,spin:5,mode:2})},
   free(o){giveBack('piccione',o)}}
 })
 // il tram copre il kart intero finche' dura la corsa
 const trams=new Map()
 function wagon(c,dt){
  let o=trams.get(c)
  if(!(c.tram>0)){if(o){giveBack('tram',o);trams.delete(c);fx?.burst('smoke',[c.x,(c.y||0)+.8,c.z],{count:16,kart:c});sound('smash',c,.7)}return}
  if(!o){o=take('tram');o.k=0;trams.set(c,o);fx?.burst('smoke',[c.x,(c.y||0)+.8,c.z],{count:16,kart:c})}
  o.k=min(1,o.k+dt*4);const y=c.y||0,j=sin(clock*31)*.02;o.position.set(c.x,y+.02+abs(j),c.z);o.rotation.set(-Math.atan(c.slope||0),PI-c.a,j*.8,'YXZ');o.scale.setScalar(1.95*max(.05,back(o.k)))
  fx?.sprite?.('shadow',c.x,y+.04,c.z,5,'#1a1020',{flat:1,alpha:.5})
  const X=sin(c.a),Z=-cos(c.a);for(const s of [-1,1])if(random()<dt*50)fx?.spawn?.('streak',c.x-X*1.9+cos(c.a)*s*.6,y+.1,c.z-Z*1.9+sin(c.a)*s*.6,{vx:X*c.v*.5+random()*4-2,vy:1+random()*3,vz:Z*c.v*.5+random()*4-2,life:.35,size:.2,size1:.04,color:random()<.5?'#9fe6ff':'#ffd84a',add:.4,g:14,mode:1,stretch:.05,floor:y+.03})
  if(random()<dt*9)fx?.spawn?.('flare',c.x-X*.8,y+2.75,c.z-Z*.8,{vx:X*c.v*.9,vz:Z*c.v*.9,life:.16,size:1.1,size1:.2,color:'#9fe6ff',add:.6})
 }
 const glowRed=()=>glowRed.m??=new T.MeshBasicMaterial({color:0xff2a22,toneMapped:false})

 // ---- scenette brevi agganciate a un kart ----
 function gag(kind,c,life,up){const o=take(kind);passing.push({kind,o,c,life,t:0,up})}
 const above=(y,s)=>(g,q)=>{const {o,c}=g,k=back(q*5)*(1-ease((q-.72)*4));o.position.set(c.x,(c.y||0)+y+q*.25,c.z);o.rotation.set(0,seen?atan2(cam.x-c.x,cam.z-c.z):PI-c.a,0);o.scale.setScalar(max(.01,k*s))}
 const vel=c=>({kart:c})

 // ---- eventi dalle regole ----
 const on={
  use({c,kind,ev}){
   hooks.onUse?.(c,kind,INFO[kind]);sound('use_'+kind,c)
   if(kind==='spritz'||kind==='spritz3'){const o=above(1.35,.62);gag('spritz',c,.62,(g,q)=>{o(g,q);g.o.rotation.z=-ease((q-.2)*2.6)*1.5});fx?.burst('spritz',[c.x,(c.y||0)+1.3,c.z],vel(c))}
   if(kind==='pizza'){gag('pizza',c,.95,above(1.45,1.05));fx?.burst('sparkle',[c.x,(c.y||0)+1,c.z],{count:16,kart:c})}
   if(kind==='monete'){gag('monete',c,.7,above(1.45,.8));fx?.burst('coin',[c.x,(c.y||0)+1.5,c.z],vel(c))}
   if(kind==='nebbia'){gag('nebbia',c,1.3,above(1.4,1.05));fx?.burst('smoke',[c.x,(c.y||0)+.6,c.z],{count:14,color:'#6a6aa0',kart:c})}
   if(kind==='mozzarella'){const o=above(1.5,1.35);gag('mozzarella',c,.75,(g,q)=>{o(g,q);g.o.position.y-=ease((q-.3)*2)*.55;g.o.scale.multiplyScalar(q<.35?1:q<.55?.72:q<.72?.45:.2)});fx?.burst('sparkle',[c.x,(c.y||0)+1.4,c.z],{count:14,color:'#ffffff',kart:c})} // tre morsi e via
   if(kind==='gocce'){const o=above(1.55,1.2);gag('gocce',c,1,(g,q)=>{o(g,q);g.o.rotation.z=2.5*ease((q-.15)*4);g.o.position.y+=.35});for(let q=0;q<26;q++)fx?.spawn?.('ball',c.x,(c.y||0)+1.9,c.z,{vx:sin(c.a)*(c.v||0)+random()*8-4,vy:1+random()*5,vz:-cos(c.a)*(c.v||0)+random()*8-4,life:.9,size:.16+random()*.16,size1:.04,color:ARCO[q%6],g:9})}
   if(kind==='cimelio')fx?.burst('smoke',[c.x,(c.y||0)+1.1,c.z],{count:6,color:'#d8cbb0',kart:c}) // polvere di soffitta
   if(kind==='penny')fx?.burst('sparkle',[c.x,(c.y||0)+1.2,c.z],{count:14,color:'#ff8fc0',kart:c})
   if(ev.sp){fx?.burst('trick',[c.x,(c.y||0)+.7,c.z],vel(c));fx?.burst('sparkle',[c.x,(c.y||0)+1,c.z],{count:14,color:c.racer.accent,kart:c})}
  },
  spawn({e}){const v=VIEW[e.kind];if(v){const o=v.make(e);root.add(o);visuals.set(e,o);v.up(o,e,0)}},
  settle({e,why}){const p=at(e.s,e.d);if(e.kind==='bacala'||e.kind==='prosecco'){fx?.burst('land',[p.x,p.y+.1,p.z],{power:.3});sound('bump',p,.6)}else{fx?.burst('notes',[p.x,p.y+.5,p.z],{count:why==='drop'?12:26});sound('money',p)}},
  impact({e}){const p=at(e.s,e.d),c=logic.by(e.by)
   if(e.kind==='crollo'){fx?.burst('crash',[p.x,p.y+.1,p.z]);for(let q=0;q<9;q++)fx?.spawn?.('flare',p.x+(q%2-.5)*1.1,p.y+q*1.5,p.z,{life:.3,size:2.6-q*.15,size1:.2,color:q%3?'#fff27a':'#ffffff',add:.7});sound('crash',p,1.2);hooks.onShake?.(p,1)}
   if(e.kind==='flash'&&c){const a=c.a;fx?.burst('flash',[c.x+sin(a)*.6,(c.y||0)+2.5,c.z-cos(a)*.6],vel(c));fx?.burst('photos',[c.x,(c.y||0)+2,c.z],{count:7,kart:c});sound('flash',c)
    for(const s of e.targets){const v=logic.by(s);if(v)fx?.burst('photos',[v.x,(v.y||0)+1.4,v.z],{count:3,kart:v})}}
   if(e.kind==='prosecco'){fx?.burst('foam',[p.x,p.y+.3,p.z]);sound('pop',p,1.2);hooks.onShake?.(p,.5)}
   if(e.kind==='piccione'){fx?.burst('feathers',[p.x,p.y+.2,p.z]);sound('crash',p,1.1);hooks.onShake?.(p,1)}
   if(e.kind==='acqua'){sound('splash');for(const s of e.targets){const v=logic.by(s);if(v)fx?.burst('splash',[v.x,(v.y||0)+.2,v.z],{kart:v})}}
   if(e.kind==='nebbione')for(const s of e.targets){const v=logic.by(s);if(v)fx?.burst('smoke',[v.x,(v.y||0)+1,v.z],{count:16,color:'#dfe8ff',kart:v})}},
  bounce({e}){const p=at(e.s,e.d);fx?.burst('bump',[p.x,p.y+.45,p.z],{power:.5});sound('bump',p,.8)},
  charged({c}){hooks.onCharged?.(c)},
  hit({c,kind,by,blocked,armor,e}){
   const p=[c.x,(c.y||0)+.8,c.z]
   if(armor){const h=elmi.get(c);if(h)h.hit=1;fx?.burst('bump',[p[0],p[1]+.7,p[2]],{power:1.2,kart:c});sound('clang',c);return}
   if(blocked){fx?.burst('bump',p,{power:1,kart:c});fx?.burst(kind==='token'?'robots':kind==='soldi'?'notes':'bump',p,{count:12,kart:c});sound('block',c);return}
   if(kind==='soldi')fx?.burst('notes',p,{count:18,kart:c})
   if(kind==='token'){fx?.burst('robots',p,vel(c));sound('swarm_hit',c)}
   if(kind==='falce'){fx?.burst('sparkle',p,{count:18,color:'#ffc832',kart:c});fx?.burst('bump',p,{power:1,kart:c});sound('falce_hit',c)}
   if(kind==='mozzarella'){fx?.burst('smoke',p,{count:12,color:'#fffdf6',kart:c});for(let q=0;q<22;q++)fx?.spawn?.('ball',p[0],p[1]+.3,p[2],{vx:random()*8-4,vy:2+random()*5,vz:random()*8-4,life:.8,size:.12+random()*.2,size1:.05,color:'#ffffff',g:13});sound('mozza_hit',c)}
   if(kind==='gocce'){fx?.burst('trick',p,vel(c));for(let q=0;q<9;q++)fx?.spawn?.('note',p[0],p[1]+.4,p[2],{vx:random()*6-3,vy:3+random()*4,vz:random()*6-3,life:1.4,size:.4,g:3,drag:1.5,spin:5,mode:2,color:'#fff6e0'});sound('libro_hit',c)}
   if(kind==='cimelio'){fx?.burst('sparkle',p,{count:16,color:'#ffd66a',kart:c});sound('clang',c)}
   if(kind==='penny'){fx?.burst('sparkle',p,{count:14,color:'#ff8fc0',kart:c});sound('use_penny',c)}
   if(kind==='flash')fx?.burst('sparkle',p,{count:8,color:'#ffffff',kart:c})
  },
  gone({e,why}){const o=visuals.get(e);if(o){VIEW[e.kind].free(o);root.remove(o);visuals.delete(e)}
   if(why==='smash'){const p=at(e.s,e.d);fx?.burst(e.kind==='token'?'robots':e.kind==='soldi'?'notes':e.kind==='piccione'?'feathers':'smoke',[p.x,p.y+.5+min(3,e.h||0),p.z],{count:14,...(e.kind==='mozzarella'&&{color:'#fffdf6'})});sound('smash',p)}
   else if(why==='end'&&e.kind==='token'){const p=at(e.s,e.d);fx?.burst('smoke',[p.x,p.y+.5,p.z],{count:8})}},
  steal({v,c}){if(v)fx?.burst('smoke',[v.x,(v.y||0)+1,v.z],{count:10,color:'#b6ff3b',kart:v});if(c){fx?.burst('sparkle',[c.x,(c.y||0)+1.2,c.z],{count:10,color:'#b6ff3b',kart:c});sound('steal',c)}},
  box({i,c}){const b=boxes[i];b.pop=0;fx?.burst('box',[b.x,b.y+1,b.z],c?{kart:{a:c.a,v:(c.v||0)*.95}}:{});sound('box',b)},
  coin({i,c}){const b=coins[i];b.pop=0;fx?.burst('coin',[b.x,b.y+.7,b.z],c?vel(c):{});sound('coin',b)},
  roll({c}){hooks.onRoll?.(c)},
  ready({c}){hooks.onReady?.(c)}
 }

 // ---- oggetti in mano: scudo dietro al kart, tre spritz in orbita ----
 function carry(c,dt){
  const it=c.item,want=c.holding&&it&&DROPPABLE.has(it.kind)?it.kind:/3$/.test(it?.kind)&&!(it.rolling>0)?it.kind:null
  let h=held.get(c)
  if(h&&h.want!==want){for(const [k,o] of h.o)giveBack(k,o);held.delete(c);h=null}
  if(!want)return
  if(!h){h={want,t:0,o:/3$/.test(want)?[0,1,2].map(()=>[want.slice(0,-1),take(want.slice(0,-1))]):[[want,take(want)]]};held.set(c,h)}
  h.t+=dt;const S=c.shrink>0?.6:1,k=back(h.t*4)*S,y=c.y||0,yaw=c.a+(c.yaw||0)
  if(/3$/.test(want))h.o.forEach(([,o],i)=>{o.visible=i<it.count;const a=clock*3.2+i*PI*2/max(1,it.count);o.position.set(c.x+cos(a)*1.55*S,y+.28+.08*sin(clock*5+i),c.z+sin(a)*1.55*S);o.rotation.set(0,-a,.12);if(o.userData.ball)o.userData.ball.rotation.x+=dt*7;o.scale.setScalar(max(.01,.72*k));fx?.sprite?.('shadow',o.position.x,y+.03,o.position.z,.7,'#1a1020',{flat:1,alpha:.35})})
  else{const o=h.o[0][1],r=(want==='token'?1.95:1.8)*S;o.position.set(c.x-sin(yaw)*r,y+.06+.03*abs(sin(clock*13)),c.z+cos(yaw)*r);o.rotation.set(0,PI-yaw,sin(clock*9)*.05);o.scale.setScalar(max(.01,(want==='token'?.5:.82)*k));fx?.sprite?.('shadow',o.position.x,y+.03,o.position.z,1.1,'#1a1020',{flat:1,alpha:.4})
   o.userData.bots?.forEach((b,i)=>b.userData.legs.forEach((l,j)=>l.rotation.x=sin(clock*24+i+(j===0||j===3?0:PI))*.8))}
 }
 // elmetto calcato in testa finche' dura JUST AN INTEREST!: cade dall'alto, sobbalza ai colpi, vola via alla fine
 const elmi=new Map(),ARCO=['#ff3f98','#ff8a2a','#ffe04a','#35d8a8','#3f8cf0','#8a48e0']
 function helmet(c,dt){
  let h=elmi.get(c);if(!(c.armor>0)){if(h){giveBack('cimelio',h.o);elmi.delete(c);fx?.burst('sparkle',[c.x,(c.y||0)+1.6,c.z],{count:8,color:'#cfd6e0',kart:c})}return}
  if(!h){h={o:take('cimelio'),t:0,hit:0};elmi.set(c,h)}
  h.t+=dt;h.hit=max(0,h.hit-dt*3);const S=c.shrink>0?.58:1,yaw=c.a+(c.yaw||0),k=min(1,h.t*3.2),y=(1.63+(1-k*k)*1.6+.10*sin(h.hit*PI))*S,o=h.o
  o.position.set(c.x-sin(yaw)*.24*S,(c.y||0)+y,c.z+cos(yaw)*.24*S);o.rotation.set(-.06+.3*h.hit*sin(h.hit*20),PI-yaw,-(c.turn||0)*.10);const q=k<1?1:1-.22*Math.exp(-(h.t-.31)*9)*Math.cos((h.t-.31)*30);o.scale.set(1.0*S*(2-q),1.0*S*q,1.0*S*(2-q));o.visible=c.armor>1.2||sin(clock*28)>-.2
 }
 // tasto premuto: gli oggetti da lancio restano dietro finche' c.useHeld e' vero, poi partono
 const manual=new Map()
 function use(c,back=false){
  if(!c.item||c.finish)return false
  if(!(c.item.rolling>0)&&DROPPABLE.has(c.item.kind)){if(logic.hold(c,true)){manual.set(c,back);return true}return false}
  return logic.use(c,back)
 }
 const queue=[]
 function update(dt,t){
  clock+=dt;boxUniforms.t.value=clock
  for(const [c,b] of manual)if(!c.holding)manual.delete(c);else if(!c.useHeld){manual.delete(c);logic.hold(c,false,b)}
  logic.update(dt)
  for(const [e,o] of visuals)VIEW[e.kind].up(o,e,dt)
  for(let i=passing.length;i--;){const g=passing[i];g.t+=dt;if(g.t>=g.life){giveBack(g.kind,g.o);passing.splice(i,1)}else g.up(g,g.t/g.life)}
  for(const c of karts){for(const [e,v] of c.events)if(e==='mt')logic.charge(c,CHARGE.mt*v);else if(e==='trickland')logic.charge(c,CHARGE.trick)
   if(c.lunch>0&&random()<dt*(c.lunch<2?5:13)&&near(c,45))fx?.spawn?.(random()<.6?'star':'ball',c.x+random()*1.6-.8,(c.y||0)+.5+random(),c.z+random()*1.6-.8,{vx:sin(c.a)*(c.v||0)*.7,vy:1.4,vz:-cos(c.a)*(c.v||0)*.7,life:.6,size:.32,size1:.05,color:random()<.5?'#ffd23f':'#ffffff',add:.2,spin:4}) // pranzo in corso
   carry(c,dt);wagon(c,dt);helmet(c,dt)}
  pickups(dt)
  if(gl&&queue.length)paint(queue.shift())
 }
 // icon(kind) funziona anche prima del primo fotogramma: il canvas si riempie appena c'e' un renderer
 const icons=new Map()
 const paint=k=>icons.get(k).getContext('2d').drawImage(itemIcon(k,gl),0,0)
 function icon(kind){
  if(!icons.has(kind)){const c=document.createElement('canvas');c.width=c.height=192;icons.set(kind,c);gl?paint(kind):queue.push(kind)}
  return icons.get(kind)
 }
 function reset(){
  logic.reset();manual.clear()
  for(const g of passing)giveBack(g.kind,g.o);passing.length=0
  for(const h of held.values())for(const [k,o] of h.o)giveBack(k,o);held.clear()
  for(const o of trams.values())giveBack('tram',o);trams.clear()
  for(const b of [...boxes,...coins])b.pop=1
  pickups(0)
 }
 // prepara tutto ora, cosi' il primo lancio non fa scattare il gioco
 for(const k of ['spritz','spritz','spritz','soldi','pile','token','falce','martello','crollo','mozzarella','mozzarella','libro','medaglia','medaglia','medaglia','gocce','cimelio','flash','sguardo','nebbia','pizza','monete','penny'])giveBack(k,take(k))
 pickups(0)
 // prepara ogni modello (in scena un istante) cosi' la prima volta che appare non costa uno scatto
 const POOLS=['soldi','pile','token','falce','martello','crollo','mozzarella','libro','medaglia','gocce','cimelio','flash','sguardo','nebbia','penny','spritz','pizza','monete','bacala','boccia','rossa','prosecco','campana','nebbione','acqua','piccione','tram']
 function warm(){const l=POOLS.flatMap(k=>{const n={spritz:3,token:3,soldi:3,pile:3,falce:2,martello:2,mozzarella:3,medaglia:3,bacala:4,boccia:6,rossa:2,prosecco:2}[k]||1;try{return Array.from({length:n},()=>[k,take(k)])}catch{return []}}),t=new T.Mesh(chartLine,glowRed());root.add(t);return ()=>{for(const [k,o] of l)giveBack(k,o);root.remove(t)}}
 return {warm,update,use,special:(c,back)=>logic.special(c,back),ride:logic.ride,give:(c,kind)=>logic.give(c,kind),apply:logic.apply,reset,icon,botThink:logic.botThink,info:INFO,logic}
}
