// RITROVO: la schermata iniziale. Sera in Via Santa Sofia, i kart parcheggiati davanti al cancellone dell'80 e tutti fuori a fare casino.
// createRitrovo({views,racers,sun,sky,mobile}) -> { group, update(t,dt,camera,step)->fov, out(), free() }
// `views` = kart e piloti gia' costruiti da game.js: qui si prestano soltanto, out() li rimette a posto.
import * as T from 'three'
import {RoundedBoxGeometry} from '/round.js'
import {mergeGeometries} from '/merge.js'
import {createFacciate} from './facciate.js'
import {SCHEDE} from './vie.js'
import {mat,canvasTexture,studio} from './look.js'
import {itemModel} from './item-models.js'
import {noteCanvas} from './fx.js'
const {sin,cos,PI,abs,min,max,exp,floor,random}=Math,Y=-200,K=.68
// posti: [x,z,gradi (0 = verso chi guarda),seduta | null = nel suo kart, x,z,gradi del kart vuoto]. Seduta in unita' kart.
const LARGO={
 nick:[-2.6,5.3,16,.42,-5.7,4.9,38],gere:[-.95,5.9,8,.42,-5.9,2.3,24],matte:[.75,5.9,-8,.42,5.7,2.2,-26],gabri:[2.25,5.4,-16,.42,5.9,5,-40],
 ale:[-3.55,3.1,20],pietro:[-1.8,3.5,8],tommi:[0,3.6,0],andre:[1.7,3.5,-8],tonino:[3.3,3.1,-20],misterioso:[.95,1.2,-4,1.55,.95,1.2,-4]}
const ALTO={
 nick:[-1.75,5.6,14,.42,-3.9,3.6,40],gere:[0,6.1,0,.42,-3.8,1,20],gabri:[1.75,5.6,-14,.42,3.9,3.6,-40],
 ale:[-1.75,3.2,10],tommi:[0,3.5,0],tonino:[1.75,3.2,-10],
 matte:[-1.95,1.0,8,1.45,-1.95,.8,8],pietro:[-.66,.8,2,1.6,-.66,.6,2],andre:[.66,.8,-2,1.6,.66,.6,-2],misterioso:[1.95,1.0,-8,1.45,1.95,.8,-8]}
const TURNI=['nick','tonino','gere','andre','ale','gabri','pietro','misterioso','matte','tommi']

function glowTexture(){return canvasTexture(128,128,(a,w)=>{const g=a.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.18,'#ffffffb0');g.addColorStop(.5,'#ffffff30');g.addColorStop(1,'#ffffff00');a.fillStyle=g;a.fillRect(0,0,w,w)})}
const tinta=(g,c)=>{g=g.index?g.toNonIndexed():g;const k=new T.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');return g}
const lathe=(p,n=28)=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),n)

export function createRitrovo({views,racers,sun,sky,mobile}){
 const group=new T.Group();group.name='ritrovo';group.position.y=Y
 const idx=Object.fromEntries(racers.map((r,i)=>[r.id,i])),tx=[]
 // --- la casa e le due vicine, dalle stesse schede della pista. In piano: fronte su z=0, cancellone a x=0
 const dim=new T.Color(0x6f77b8),phys=(k,o)=>new T.MeshPhysicalMaterial({envMap:studio.env,envMapIntensity:.3,color:dim,...o})
 const casa=createFacciate({world:group,phys,mood:'twilight',scheda:b=>({...SCHEDE[b[0]],chiuse:.12}),segments:[-24,-16,-8,0,8,16,24].map(x=>({x,z:9,a:-PI/2,s:0,w:4}))})
 const box=(id,a,b)=>casa([id,0,[[a,0],[b,0],[b,-11],[a,-11],[a,0]]])
 box(131997102,-19,-7);box(132001259,-7,11.66);box(132000633,11.66,21.6)
 for(const m of casa.mats){m.emissiveIntensity=m.emissiveMap?1.25:0;tx.push(m)}
 // --- cielo della sera
 const cielo=new T.Mesh(new T.SphereGeometry(70,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;void main(){vec3 p=normalize(d);float h=p.y;
   vec3 c=mix(vec3(.95,.36,.20),vec3(.42,.16,.42),smoothstep(.0,.26,h));c=mix(c,vec3(.075,.07,.24),smoothstep(.2,.62,h));
   vec2 q=vec2(atan(p.x,-p.z)*26.,h*34.),i=floor(q);float r=fract(sin(dot(i,vec2(12.98,78.23)))*43758.5);c+=step(.86,r)*smoothstep(.13,.0,length(fract(q)-.5))*smoothstep(.3,.6,h)*.9;
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`}));group.add(cielo)
 // --- strada: sanpietrini, piu' caldi sotto le luci
 const pietre=canvasTexture(512,512,(a,w)=>{a.fillStyle='#4b4450';a.fillRect(0,0,w,w);let s=9;const r=()=>(s=s*16807%2147483647)/2147483647
  for(let j=0;j<16;j++)for(let i=0;i<16;i++){const l=52+r()*16,x=i*32+(j%2?16:0);a.fillStyle=`hsl(${18+r()*20} ${7+r()*8}% ${l}%)`;for(const o of [0,-512]){a.beginPath();a.roundRect(x+2+o,j*32+2,28,28,8);a.fill()}}})
 pietre.wrapS=pietre.wrapT=T.RepeatWrapping
 {const g=new T.PlaneGeometry(60,34,40,30);g.rotateX(-PI/2);g.translate(0,0,14);const p=g.attributes.position,c=new Float32Array(p.count*3),u=g.attributes.uv
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),k=exp(-((x/7)**2+((z-4)/5.5)**2));c.set([.30+.95*k,.26+.66*k,.42+.24*k],i*3);u.setXY(i,x/3.2,z/3.2)}
  g.setAttribute('color',new T.BufferAttribute(c,3));const m=new T.Mesh(g,mat('cloth',{map:pietre,vertexColors:true}));m.receiveShadow=true;group.add(m)}
 // --- sedute e tavolino: un solo pezzo
 const pezzi={L:[],A:[]},put=(list,g,c,x,y,z,r=0)=>{g=tinta(g,c);g.rotateY(r);g.translate(x,y,z);list.push(g)}
 const gomma=(l,x,z,h)=>{const n=max(1,Math.round(h/.19)),e=h/n;for(let i=0;i<n;i++)put(l,lathe([[.13,.02],[.3,0],[.36,.05],[.37,e/2],[.36,e-.05],[.3,e],[.13,e-.02],[.13,.02]]),i%2?0x3a3a46:0x2b2b35,x,i*e,z)}
 for(const [l,S] of [[pezzi.L,LARGO],[pezzi.A,ALTO]])for(const id in S){const [x,z,r,h]=S[id];if(h>.3&&h<1)gomma(l,x-sin(r*PI/180)*.05,z-.05,h*K-.03)}
 const tav=(l,x,z)=>{put(l,lathe([[0,.36],[.44,.36],[.47,.385],[.44,.41],[0,.41]],40),0xf4f0e6,x,0,z);put(l,lathe([[.05,.36],[.05,.05],[.26,.03],[.27,0]]),0xd9d4c8,x,0,z)}
 const arredi={};for(const k in pezzi){if(k==='L'){tav(pezzi.L,0,6.75);tav(pezzi.L,-3.95,5.5)}else tav(pezzi.A,-.88,6.6);const m=arredi[k]=new T.Mesh(mergeGeometries(pezzi[k]),mat('plastic',{vertexColors:true}));m.castShadow=m.receiveShadow=true;group.add(m)}
 // --- lucine appese e aloni
 const bulbs=[],festone=(a,b,n,calo)=>{const pts=[];for(let i=0;i<=n;i++){const t=i/n;pts.push(new T.Vector3(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-calo*4*t*(1-t),a[2]+(b[2]-a[2])*t));if(i%2)bulbs.push(pts.at(-1))}
  group.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),n*2,.014,5),mat('rubber',{color:0x1c1a26})))}
 festone([-9.4,4.7,.3],[.1,5,3.2],24,.75);festone([.1,5,3.2],[9.6,4.7,.3],24,.75);festone([-7,4.6,.3],[7,4.6,.3],34,.55)
 const COL=[0xffc060,0xff7a50,0xffd98a,0x7fd6c8,0xffb0c0],lamp=new T.InstancedMesh(new T.SphereGeometry(.062,12,10),new T.MeshBasicMaterial({toneMapped:false}),bulbs.length),M=new T.Matrix4(),C=new T.Color()
 bulbs.forEach((p,i)=>{lamp.setMatrixAt(i,M.makeTranslation(p.x,p.y-.07,p.z));lamp.setColorAt(i,C.set(COL[i%5]).multiplyScalar(1.5))});group.add(lamp)
 const glow=glowTexture(),alone=(c,o)=>new T.SpriteMaterial({map:glow,color:c,opacity:o,blending:T.AdditiveBlending,depthWrite:false,transparent:true,toneMapped:false})
 {const g=new T.BufferGeometry().setFromPoints(bulbs.map(p=>new T.Vector3(p.x,p.y-.07,p.z))),c=new Float32Array(bulbs.length*3);bulbs.forEach((p,i)=>C.set(COL[i%5]).toArray(c,i*3));g.setAttribute('color',new T.BufferAttribute(c,3))
  group.add(new T.Points(g,new T.PointsMaterial({map:glow,vertexColors:true,size:.75,opacity:.42,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false})))}
 // luce calda dentro il portico, una pozza per arco
 {const m=new T.MeshBasicMaterial({map:glow,color:0xff9a4a,opacity:.34,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}),g=[]
  for(const x of [-16.6,-12.8,-9,-4.67,0,4.67,9.33])  {const p=new T.PlaneGeometry(5.6,5.2);p.translate(x,2.5,-2.35);g.push(p)}group.add(new T.Mesh(mergeGeometries(g),m))}
 {const g=[];for(const x of [-9.3,-6.9,-4.6,-2.3,0,2.3,4.6,6.9,9.3]){const p=new T.PlaneGeometry(6.4,5.6);p.translate(x,4.3,.42);g.push(p)}group.add(new T.Mesh(mergeGeometries(g),new T.MeshBasicMaterial({map:glow,color:0xff8a3a,opacity:.13,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false})))}
 // --- cose in mano
 const roba=[],tieni=(id,kind,s,[x,y,z],[a,b,c]=[0,0,0])=>{const o=typeof kind==='string'?itemModel(kind):kind;o.scale.setScalar(s);o.position.set(x,y,z);o.rotation.set(a,b,c);o.traverse(m=>{if(m.isMesh)m.castShadow=true});views[idx[id]].driver.root.add(o);const v={id,o,y,s};roba.push(v);return v}
 const cellulare=(()=>{const g=new T.Group(),b=new T.Mesh(new RoundedBoxGeometry(.24,.42,.035,3,.03),mat('plastic',{color:0x17171f})),s=new T.Mesh(new T.PlaneGeometry(.2,.36),mat('glow',{map:canvasTexture(100,180,a=>{a.fillStyle='#0d1a2a';a.fillRect(0,0,100,180);a.lineWidth=7;a.strokeStyle='#ff4d5e';a.beginPath();[[8,40],[28,62],[44,48],[62,100],[76,88],[92,150]].forEach(p=>a.lineTo(...p));a.stroke()})}));s.rotation.y=PI;s.position.z=-.019;g.add(b,s);return g})()
 const portatile=(()=>{const g=new T.Group(),m=mat('metal',{color:0xb9c0cc}),b=new T.Mesh(new RoundedBoxGeometry(.66,.03,.44,3,.014),m),l=new T.Mesh(new RoundedBoxGeometry(.66,.44,.03,3,.014),m),s=new T.Mesh(new T.PlaneGeometry(.6,.38),mat('glow',{color:0x8fe4ff})),e=new T.Mesh(new T.CircleGeometry(.07,24),mat('glow',{color:0xffffff})),h=new T.Group()
  s.rotation.y=PI;s.position.set(0,.22,-.017);l.position.y=.22;e.position.set(0,.23,.017);h.add(l,s,e);h.position.set(0,.01,.22);h.rotation.x=.32;g.add(b,h);return g})()
 tieni('gere',portatile,1,[0,.24,.62]);tieni('gabri',cellulare,1,[-.2,.70,.74],[-.25,.1,0])
 const foto=tieni('andre','flash',.44,[-.30,.60,.80]),mozza=tieni('pietro','mozzarella',.42,[-.62,1.22,.32]),fetta=tieni('tommi','pizza',.5,[-.34,.62,.80],[.1,.3,.2])
 const posa=(kind,s,L,A)=>{const o=itemModel(kind);o.scale.setScalar(s);group.add(o);return tall=>o.position.set(...(tall?A:L))}
 const sparsi=[posa('spritz',.24,[-.16,.41,6.75],[-1.02,.41,6.6]),posa('spritz',.24,[-4.0,.41,5.5],[-.74,.41,6.68])]
 const bot=itemModel('token');bot.scale.setScalar(.34);group.add(bot)
 // --- effetti: banconote, note colorate, lampo, fumetto
 const nt=new T.CanvasTexture(noteCanvas());nt.colorSpace=T.SRGBColorSpace
 const soldi=new T.InstancedMesh(new T.PlaneGeometry(.42,.21),new T.MeshBasicMaterial({map:nt,side:T.DoubleSide,color:0xd8d2e6}),36),fogli=[...Array(36)].map(()=>({l:0,p:new T.Vector3(),v:new T.Vector3(),r:random()*9}));soldi.frustumCulled=false;group.add(soldi)
 const nota=canvasTexture(64,64,a=>{a.fillStyle='#fff';a.beginPath();a.ellipse(20,50,13,9,-.3,0,7);a.fill();a.fillRect(27,10,6,40);a.beginPath();a.moveTo(27,8);a.quadraticCurveTo(56,16,48,36);a.quadraticCurveTo(46,22,30,22);a.fill()})
 const note=[0xff5fa8,0xffd23f,0x46e0c0,0x7aa2ff,0xff8a3c].map((c,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:nota,color:c,transparent:true,depthWrite:false,toneMapped:false}));group.add(s);return s})
 const lampo=new T.Sprite(alone(0xffffff,1));group.add(lampo)
 const fc=document.createElement('canvas');fc.width=768;fc.height=230;const ft=new T.CanvasTexture(fc);ft.colorSpace=T.SRGBColorSpace
 const fumo=new T.Sprite(new T.SpriteMaterial({map:ft,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));fumo.renderOrder=60;fumo.center.set(.5,.08);fumo.visible=false;group.add(fumo)
 const scrivi=(text,color)=>{const a=fc.getContext('2d'),W=768;a.clearRect(0,0,W,230);a.textAlign='center';a.textBaseline='middle';let px=74;do{a.font=`${px}px 'SS80 Kart',system-ui,sans-serif`;px-=4}while(a.measureText(text).width>W-130&&px>24)
  const w=min(W-24,a.measureText(text).width+90),x=(W-w)/2;a.beginPath();a.roundRect(x,16,w,136,52);a.moveTo(350,150);a.lineTo(384,212);a.lineTo(420,150);a.closePath();a.lineJoin='round';a.lineWidth=22;a.strokeStyle='#1b1030';a.stroke();a.fillStyle=color;a.fill();a.fillStyle='#fff';a.lineWidth=12;a.strokeText(text,W/2,88);a.fillText(text,W/2,88);ft.needsUpdate=true}

 // --- entra ed esce
 const luce={c:sun.color.clone(),i:sun.intensity,p:sun.position.clone(),s:sky.color.clone(),g:sky.groundColor.clone(),k:sky.intensity}
 let on=false,tall=null,turno=-1,da=0,chi=null
 const fuori=views.map(()=>new T.Group());fuori.forEach(g=>{g.scale.setScalar(K);group.add(g)})
 function place(){const S=tall?ALTO:LARGO
  arredi.L.visible=!tall;arredi.A.visible=tall;for(const f of sparsi)f(tall)
  bot.position.set(...(tall?[.86,.2,6.7]:[-1.95,.2,6.7]));bot.rotation.y=tall?-.3:.3
  const dritto=(x,z)=>tall?x:-2.3+(x+2.3)*(17.4-z)/12.4 // la camera sta a sinistra: chi e' dietro si sposta quanto basta per restare fra le teste davanti
  for(const id in S){const i=idx[id],v=views[i],[x0,z,r,h,k0,kz=z,kr=r]=S[id],a=r*PI/180,x=h>1||h==null?dritto(x0,z):x0,kx=k0==null||h>1?x:k0
   v.g.position.set(kx,Y,kz);v.g.rotation.y=PI+kr*PI/180;v.g.scale.setScalar(K);v.lean.rotation.set(0,0,0);v.lean.position.y=0;v.lean.children[0].position.y=0
   v.blob.position.set(kx,Y+.012,kz);v.blob.rotation.set(-PI/2,0,kr*PI/180);v.blob.scale.setScalar(K)
   const g=fuori[i];g.position.set(x,(h||0)*K,z);g.rotation.y=a
   if(h!=null){g.add(v.driver.root);v.driver.root.position.set(0,0,0)}else{v.kart.body.add(v.driver.root);v.driver.root.position.copy(v.kart.seat)}
  }}
 function enter(){on=true;group.visible=true;sun.color.set(0xffbf88);sun.intensity=2.5;sun.position.set(-90,Y+215,205);sky.color.set(0x7a74d8);sky.groundColor.set(0x9a4a3a);sky.intensity=1.0
  for(const r of roba)r.o.visible=true;views.forEach((v,i)=>{v.g.visible=v.blob.visible=true;v.lod=mobile?1:0;v.kart.setLod?.(mobile||LARGO[racers[i].id][3]<1?1:0);v.driver.setLod?.(v.lod)})}
 function out(){if(!on)return;on=false;tall=null;group.visible=false;fumo.visible=false
  for(const r of roba)r.o.visible=false
  for(const v of views){v.kart.setLod?.(v.lod);v.kart.body.add(v.driver.root);v.driver.root.position.copy(v.kart.seat);v.blob.scale.setScalar(1);v.blob.rotation.set(-PI/2,0,0)}
  sun.color.copy(luce.c);sun.intensity=luce.i;sun.position.copy(luce.p);sky.color.copy(luce.s);sky.groundColor.copy(luce.g);sky.intensity=luce.k}
 // mani di chi sta fuori dal kart: [sinistra,destra] nello spazio del pilota
 const MANI={gere:[[.20,.36,.60],[-.20,.36,.60]],nick:[[.40,.34,.42],[-.46,.62,.62]],gabri:[[.38,.32,.44],[-.22,.60,.66]],matte:[[.60,.74,.40],[-.60,.74,.40]],pietro:[null,[-.62,1.10,.30]],andre:[[.05,.52,.72],[-.42,.52,.72]],tommi:[null,[-.42,.55,.72]],misterioso:[[.34,.30,.50],[-.34,.30,.50]]}
 const w=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler(),one=new T.Vector3(1,1,1),zero=M.clone().makeScale(0,0,0)
 function update(t,dt,camera,step){
  if(!on)enter()
  const wide=camera.aspect,v=wide<.85;if(v!==tall){tall=v;place()}
  // a turno: uno fa la sua, col fumetto
  da-=dt;if(da<=0){turno=(turno+1)%TURNI.length;chi=TURNI[turno];da=2.9;const r=racers[idx[chi]];scrivi(r.line,r.color);if(chi==='andre')lampo.userData.t=0}
  const g=2.9-da,S=tall?ALTO:LARGO
  racers.forEach((r,i)=>{const id=r.id,k=views[i],me=id===chi,f=i*1.7,seat=S[id][3]!=null
   const p={turn:.34*sin(t*.55+f)+.16*sin(t*1.3+f*2),v:0,drift:{dir:0,tier:0},boost:0,spin:0,launch:0,star:id==='matte'?1:0,stun:0,shrink:0,air:0,trick:0,throwT:0,landed:0,slot:i,mani:seat||id==='pietro'||id==='andre'||id==='tommi'?MANI[id]:null}
   if(me){if(id==='nick')p.throwT=g<2&&g%.62<.3?.4:0
    else if(id==='gabri')p.stun=g<1.7?1:0
    else if(id==='tonino'||id==='misterioso')p.turn=0
    else if(id!=='gere'&&id!=='andre'&&id!=='matte')p.trick=g<1.5?1:0
    else p.boost=g<.25&&id!=='andre'?1:0}
   if(id==='gere'&&p.mani)p.mani=[0,1].map(j=>[MANI.gere[j][0],.36+.03*abs(sin(t*11+j*1.6)),.60])
   if(id==='matte'&&p.mani)p.mani=[0,1].map(j=>[MANI.matte[j][0],.74+.15*sin(t*4.2+j*2.2),.42])
   k.kart.update({...p,turn:seat?0:p.turn*.6,boost:0},dt,t);k.driver.update(p,dt,t);if(!seat)k.kart.steering.rotation.z=k.driver.wheel||0})
  for(const r of roba)if(r===mozza){const a=chi==='pietro'&&g<1.6?g%.8/.8:0;r.o.position.y=r.y+(a?2.2*a*(1-a):0);r.o.rotation.x=a*6.28}else if(r===fetta)r.o.position.set(...(chi==='tommi'&&g<1.6?[-.86,1.5,.2]:[-.34,.62,.80]))
  bot.position.y=.2+.05*abs(sin(t*5))
  // banconote
  if(chi==='nick'&&g<2)for(const o of fogli)if(o.l<=0&&random()<dt*2.2){fuori[idx.nick].localToWorld(o.p.set(-.5,1.1,.7));o.p.y-=Y;o.v.set(1.6*(random()-.35),1.6+random()*1.4,.5+random());o.l=3.4}
  fogli.forEach((o,i)=>{if(o.l<=0)return soldi.setMatrixAt(i,zero);o.l-=dt;o.v.y+=(-.75-o.v.y)*min(1,dt*2.4);o.v.x*=1-dt*.8;o.v.z*=1-dt*.8;if(o.p.y>.03){o.p.addScaledVector(o.v,dt);o.p.x+=sin(t*3+o.r)*dt*.4;e.set(-1.2+sin(t*4+o.r)*.9,o.r+t,sin(t*3.1+o.r)*.7)}else e.set(-PI/2,0,o.r);soldi.setMatrixAt(i,M.compose(o.p,q.setFromEuler(e),one.setScalar(min(1,o.l*2))))});soldi.instanceMatrix.needsUpdate=true
  // note colorate attorno a Matte
  const m=fuori[idx.matte].position;note.forEach((s,i)=>{const a=(t*.42+i/5)%1;s.position.set(m.x+(i-2)*.24+.12*sin(t*2+i*2),m.y+1.35+a*.95,m.z+.1);s.scale.setScalar(.24*sin(a*PI)*(chi==='matte'?1.5:1))})
  // lampo della macchina foto
  foto.o.getWorldPosition(w);w.y-=Y;lampo.position.copy(w);lampo.position.y+=.18;lampo.position.z+=.25;const z=chi==='andre'?exp(-abs(g-.8)*14)+exp(-abs(g-1.35)*14):0;lampo.scale.setScalar(.01+4.2*z);sky.intensity=1+z*.9
  // inquadratura
  const T2=.6115,d=tall?5.5/(T2*wide):max(9.6,13.4/(T2*wide)),su=tall?step==='title'?0:-2.6:0,a=sin(t*.16)*.035
  camera.position.set(sin(a)*d,Y+(tall?6.2:3.5),4+cos(a)*d);camera.lookAt(0,Y+(tall?.75+su:1.9),4);if(!tall)camera.translateX(-.195*T2*d*wide)
  // fumetto sopra chi ha la parola
  {const i=idx[chi];views[i].driver.head.getWorldPosition(w);w.y-=Y;fumo.visible=g<2.5&&step==='title';fumo.position.set(w.x,w.y+.62,w.z);const s=(tall?1.75:2.1)*(1-exp(-g*14))*(1+.16*exp(-g*6)*sin(g*22))*min(1,(2.5-g)*9);{const D=4+d-w.z,W=T2/2*D*wide-s*.42,cx=camera.position.x*(tall?0:1);fumo.position.x=max(cx-W,min(cx+W,w.x))} // mai tagliato dal bordo
   fumo.scale.set(max(.001,s),max(.001,s*230/768),1)}
  return 34
 }
 group.visible=false;for(const r of roba)r.o.visible=false
 return {group,update,out,get on(){return on},free(){group.traverse(o=>o.geometry?.dispose());for(const m of tx){m.map?.dispose();m.emissiveMap?.dispose()}}}
}
