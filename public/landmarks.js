// landmarks.js — Monumenti reali di Padova scolpiti in 3D in stile glossy Mario Kart
import * as T from 'three'

const pi=Math.PI,{sin,cos,abs,min,max,hypot,atan2}=Math
const cubeGeo=new T.BoxGeometry(1,1,1)
const ballGeo=new T.SphereGeometry(1,24,18)

// mattoni sempre della stessa misura: la trama si ripete ogni 6 m (3 per il Santo, che ha gia' la sua ripetizione)
function brickBox(w,h,d){const g=new T.BoxGeometry(1,1,1),u=g.attributes.uv,s=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<24;i++){const [a,b]=s[i>>2];u.setXY(i,u.getX(i)*a/6,u.getY(i)*b/6)}return g}
function mkHelpers(parent){
 const grp=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
 const add=(p,g,mat,x=0,y=0,z=0)=>{const m=new T.Mesh(g,mat);m.position.set(x,y,z);p.add(m);return m}
 const box=(p,mat,x,y,z,w,h,d)=>{const m=add(p,mat.userData.mattoni?brickBox(w,h,d):cubeGeo,mat,x,y,z);m.scale.set(w,h,d);return m}
 const cyl=(p,mat,x,y,z,r,h,t=r,n=16)=>add(p,new T.CylinderGeometry(t,r,h,n),mat,x,y,z)
 const cone=(p,mat,x,y,z,r,h,n=16)=>add(p,new T.CylinderGeometry(0.05,r,h,n),mat,x,y,z)
 const oval=(p,mat,x,y,z,w,h,d)=>{const m=add(p,ballGeo,mat,x,y,z);m.scale.set(w,h,d);return m}
 // Arco gotico o a tutto sesto vero in 3D (ExtrudeGeometry con foro)
 function archBay(p,mat,x,y,z,w,h,depth,pointed=false){
  const s=new T.Shape()
  const hw=w/2
  s.moveTo(-hw,0);s.lineTo(-hw,h);s.lineTo(hw,h);s.lineTo(hw,0)
  const iw=hw*0.72,ah=h*0.86,spring=h*0.50
  s.lineTo(iw,0);s.lineTo(iw,spring)
  if(pointed){
   s.quadraticCurveTo(iw,ah*0.92,0,ah)
   s.quadraticCurveTo(-iw,ah*0.92,-iw,spring)
  } else {
   s.absarc(0,spring,iw,0,pi,false)
  }
  s.lineTo(-iw,0);s.closePath()
  const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:0.06,bevelSize:0.05,bevelSegments:1})
  g.translate(0,0,-depth/2)
  return add(p,g,mat,x,y,z)
 }
 return {grp,add,box,cyl,cone,oval,archBay}
}

// Calcola l'edge lungo del poligono piu' vicino e rivolto verso il target (Prato della Valle o pista)
export function faceToward(poly,tx,tz,minLen=14){
 let best=null,bestD=Infinity
 const n=poly.length-1
 for(let i=0;i<n;i++){
  const p=poly[i],q=poly[(i+1)%n]
  const dx=q[0]-p[0],dz=q[1]-p[1],len=hypot(dx,dz)
  if(len<minLen)continue
  const mx=(p[0]+q[0])/2,mz=(p[1]+q[1])/2
  const d=hypot(tx-mx,tz-mz)
  if(d<bestD){
   bestD=d
   const ux=dx/len,uz=dz/len
   let nx=-uz,nz=ux
   if(nx*(tx-mx)+nz*(tz-mz)<0){nx=-nx;nz=-nz}
   best={cx:mx,cz:mz,ux,uz,nx,nz,len,rotY:atan2(nx,nz)}
  }
 }
 // Fallback se nessun lato e' >=minLen
 if(!best)for(let i=0;i<n;i++){
  const p=poly[i],q=poly[(i+1)%n]
  const dx=q[0]-p[0],dz=q[1]-p[1],len=hypot(dx,dz)
  if(len<6)continue
  const mx=(p[0]+q[0])/2,mz=(p[1]+q[1])/2
  const d=hypot(tx-mx,tz-mz)
  if(d<bestD){
   bestD=d
   const ux=dx/len,uz=dz/len
   let nx=-uz,nz=ux
   if(nx*(tx-mx)+nz*(tz-mz)<0){nx=-nx;nz=-nz}
   best={cx:mx,cz:mz,ux,uz,nx,nz,len,rotY:atan2(nx,nz)}
  }
 }
 return best
}

// Materiali ausiliari per i monumenti
function makeLandmarkMats(envMap,stoneMat,brickMat,leadMat,roofMat,goldMat,darkMat){
 const phys=(o)=>new T.MeshPhysicalMaterial({envMap,envMapIntensity:0.9,...o})
 return {
  stone:stoneMat,
  brick:brickMat,
  lead:leadMat,
  roof:roofMat,
  gold:goldMat,
  dark:darkMat,
  roseBrick:phys({color:0xc95240,roughness:0.62,metalness:0.02,clearcoat:0.12}),
  ivory:phys({color:0xf7efd8,roughness:0.38,metalness:0.02,clearcoat:0.32,clearcoatRoughness:0.3}),
  butter:phys({color:0xf2d99a,roughness:0.46,metalness:0.02,clearcoat:0.22}),
  salmon:phys({color:0xd86e54,roughness:0.62,metalness:0.02}),
  ochre:phys({color:0xdc9a4c,roughness:0.55,metalness:0.02,clearcoat:0.16}),
  shutter:phys({color:0x1b4e38,roughness:0.48,metalness:0.04,clearcoat:0.2}),
  glass:phys({color:0x2b7fd4,roughness:0.05,metalness:0.15,clearcoat:1.0,clearcoatRoughness:0.04,envMapIntensity:1.6}),
  glassTeal:phys({color:0x4cd0d6,roughness:0.06,metalness:0.12,clearcoat:1.0,clearcoatRoughness:0.04,transparent:true,opacity:0.78,envMapIntensity:1.5}),
  recess:phys({color:0x7a4c30,roughness:0.85,metalness:0.0,envMapIntensity:0.3,emissive:0x8a4a1c,emissiveIntensity:0.32}),
  lampGlow:new T.MeshBasicMaterial({color:0xffe99a,toneMapped:false}),
  flagGreen:phys({color:0x008c45,roughness:0.6,side:T.DoubleSide}),
  flagWhite:phys({color:0xfaf6ec,roughness:0.6,side:T.DoubleSide}),
  flagRed:phys({color:0xcd212a,roughness:0.6,side:T.DoubleSide}),
  flagBlue:phys({color:0x0d50a8,roughness:0.6,side:T.DoubleSide}),
 }
}

// 1. BASILICA DI SANTA GIUSTINA (OSM 131798543)
// Facciata grezza in cotto, scalinata in marmo bianco, 3 portali, rosone, timpano, 8 cupole in piombo + campanile!
export function buildSantaGiustina(parent,poly,ic,matsIn){
 const {grp,box,cyl,cone,oval}=mkHelpers(parent)
 const M=matsIn
 const f=faceToward(poly,ic[0],ic[1])
 if(!f)return

 // Centro del corpo basilica
 let cx=0,cz=0
 for(const [x,z] of poly.slice(0,-1)){cx+=x;cz+=z}
 cx/=poly.length-1;cz/=poly.length-1

 // Corpo facciata monumentale rivolto verso Prato della Valle (+Z locale = verso Prato!)
 const fg=grp(parent,f.cx,0,f.cz)
 fg.rotation.y=f.rotY
 const W=min(56,max(42,f.len*0.86)),H=27

 // Grande scalinata in marmo bianco a 6 gradini davanti alla facciata
 for(let i=0;i<6;i++){
  box(fg,M.ivory,0,0.22+i*0.34,4.8-i*0.65,W*0.92-i*0.8,0.36,1.25+i*0.18)
 }
 // Facciata principale a mattoni a vista (3 campate tripartite)
 box(fg,M.brick,0,H*0.5+1.8,-0.8,W,H,4.2)
 // Zoccolatura in pietra chiara
 box(fg,M.ivory,0,3.1,1.35,W+0.5,2.6,0.5)
 // 4 grandi paraste verticali con capitelli bianchi
 for(const px of [-W*0.47,-W*0.18,W*0.18,W*0.47]){
  box(fg,M.ivory,px,H*0.5+2.0,1.45,1.8,H-2.2,0.7)
  box(fg,M.ivory,px,H+0.7,1.6,2.6,1.3,1.1)
 }
 // Cornicione orizzontale bianco + secondo ordine
 box(fg,M.ivory,0,H+1.8,1.5,W+1.4,1.3,1.5)
 // Grande timpano triangolare sopra il corpo centrale
 {
  const s=new T.Shape()
  s.moveTo(-W*0.29,0);s.lineTo(W*0.29,0);s.lineTo(0,8.2);s.closePath()
  const tg=new T.ExtrudeGeometry(s,{depth:4.2,bevelEnabled:false})
  tg.translate(0,0,-2.1)
  const tm=new T.Mesh(tg,M.brick);tm.position.set(0,H+2.4,-0.8);fg.add(tm)
  // Cornice rampante bianca del timpano
  for(const side of [-1,1]){
   const beam=box(fg,M.ivory,side*W*0.145,H+6.5,1.4,hypot(W*0.29,8.2)+0.9,0.95,0.85)
   beam.rotation.z=-side*atan2(8.2,W*0.29)
  }
  // Croce dorata in cima
  box(fg,M.gold,0,H+12.2,1.2,0.45,3.2,0.45)
  box(fg,M.gold,0,H+12.8,1.2,1.8,0.45,0.45)
 }
 // 3 portali monumentali in pietra d'Istria
 for(const [px,pw,ph] of [[-W*0.32,4.4,7.6],[0,5.8,9.8],[W*0.32,4.4,7.6]]){
  box(fg,M.ivory,px,2.2+ph/2,1.5,pw+1.8,ph+1.2,0.9)
  box(fg,M.recess,px,2.0+ph/2,1.62,pw,ph,0.75)
  box(fg,M.ivory,px,2.2+ph+0.9,1.75,pw+2.6,0.9,1.2)
 }
 // Grande rosone / oculo centrale sopra il portale maggiore
 cyl(fg,M.ivory,0,20.5,1.5,4.1,0.9,4.1,28).rotation.x=pi/2
 cyl(fg,M.glass,0,20.5,1.72,3.1,0.6,3.1,24).rotation.x=pi/2
 for(let i=0;i<8;i++){
  const a=i*pi/4
  const spoke=box(fg,M.ivory,sin(a)*1.55,20.5+cos(a)*1.55,2.0,0.28,3.1,0.22)
  spoke.rotation.z=-a
 }
 // 2 finestre laterali centinate
 for(const sx of [-1,1]){
  box(fg,M.ivory,sx*W*0.32,18.2,1.45,3.4,5.4,0.7)
  box(fg,M.glass,sx*W*0.32,18.2,1.65,2.4,4.2,0.5)
 }

 // 8 cupole bizantine in piombo grigio-azzurro lucido su tamburi cilindrici finestrati!
 const domeSpecs=[
  [0,-22,12.5,24,13.5], // Cupola centrale maggiore
  [0,-48,10.5,23,11.5], // Cupola navata sud
  [0,-74,9.2,22,10.0],  // Cupola presbiterio
  [-24,-46,8.8,22,9.5], // Transetto ovest
  [24,-46,8.8,22,9.5],  // Transetto est
  [-19,-22,6.8,22,7.2], // Cappella NW
  [19,-22,6.8,22,7.2],  // Cappella NE
  [0,-95,6.8,21,7.4],   // Abside
 ]
 for(const [dx,dz,r,baseY,dh] of domeSpecs){
  cyl(fg,M.brick,dx,baseY+dh*0.42,dz,r*1.02,dh*0.85,r*1.02,24)
  cyl(fg,M.ivory,dx,baseY+dh*0.86,dz,r*1.08,1.15,r*1.08,24)
  // Finestre del tamburo
  const wn=max(6,Math.round(r))
  for(let k=0;k<wn;k++){
   const a=(k/wn)*pi*2
   const wx=dx+sin(a)*(r*1.01),wz=dz+cos(a)*(r*1.01)
   const win=box(fg,M.recess,wx,baseY+dh*0.45,wz,1.3,2.6,0.4)
   win.rotation.y=a
  }
  // Cupola in piombo lucido
  const dome=new T.Mesh(new T.SphereGeometry(r,26,18,0,pi*2,0,pi*0.56),M.lead)
  dome.position.set(dx,baseY+dh*0.88,dz)
  dome.scale.set(1,1.16,1)
  fg.add(dome)
  // Lanternino bianco + cuspide dorata + croce
  const ly=baseY+dh*0.88+r*1.12
  cyl(fg,M.ivory,dx,ly+1.9,dz,max(1.2,r*0.18),4.2,max(1.2,r*0.18),12)
  cone(fg,M.lead,dx,ly+5.1,dz,max(1.4,r*0.21),2.8,12)
  cyl(fg,M.gold,dx,ly+7.2,dz,0.18,2.2,0.18,8)
  box(fg,M.gold,dx,ly+7.6,dz,1.1,0.22,0.22)
 }

 // Alto campanile in cotto e pietra di Santa Giustina (lato est/nord della basilica)
 const cp=grp(fg,W*0.52+10,0,-68)
 box(cp,M.brick,0,28,0,10.5,56,10.5)
 box(cp,M.ivory,0,28,0,11.0,1.2,11.0)
 box(cp,M.ivory,0,46,0,11.2,1.2,11.2)
 // Cella campanaria aperta ad archi
 for(let side=0;side<4;side++){
  const s=grp(cp,0,50,0);s.rotation.y=side*pi/2
  box(s,M.recess,0,0,5.15,5.2,7.2,0.5)
  box(s,M.ivory,0,3.9,5.3,6.4,0.8,0.8)
  box(s,M.ivory,-2.6,0,5.3,0.9,7.6,0.8)
  box(s,M.ivory,2.6,0,5.3,0.9,7.6,0.8)
 }
 box(cp,M.ivory,0,56.5,0,12.2,1.5,12.2)
 // Tamburo ottagonale e cuspide conica
 cyl(cp,M.ivory,0,61.5,0,4.8,8.5,4.5,8)
 cone(cp,M.lead,0,74.5,0,4.9,18,8)
 cyl(cp,M.gold,0,84.8,0,0.22,3.4,0.22,8)
}

// 2. LOGGIA AMULEA (OSM 131997736) — Neo-gotico rosso terracotta e pietra d'Istria su 2 piani di archi ogivali!
export function buildLoggiaAmulea(parent,poly,ic,matsIn){
 const {grp,box,cyl,oval,archBay}=mkHelpers(parent)
 const M=matsIn
 const f=faceToward(poly,ic[0],ic[1])
 if(!f)return
 const g=grp(parent,f.cx+f.nx*0.12,0,f.cz+f.nz*0.12)
 g.rotation.y=f.rotY
 const W=min(36,f.len*0.92),bays=7,bw=W/bays
 // Corpo arretrato profondo della loggia (effetto ombra calda!)
 box(g,M.recess,0,6.5,-2.6,W-0.4,13,3.8)
 // Soffitti voltati e parete interna calda terracotta
 box(g,M.roseBrick,0,6.5,-4.4,W,13,0.9)
 // Due piani di arcate ogivali veneziane-gotiche in 3D!
 for(let fl=0;fl<2;fl++){
  const y=fl*6.0
  // Pavimento / marcapiano bianco
  box(g,M.ivory,0,y+0.25,-0.5,W+0.8,0.55,3.2)
  // Balaustra gotica al primo piano
  if(fl===1){
   for(let i=0;i<bays;i++){
    const bx=-W/2+(i+0.5)*bw
    box(g,M.ivory,bx,y+1.15,0.65,bw-0.6,0.22,0.34)
    for(let k=-3;k<=3;k++)box(g,M.ivory,bx+k*(bw*0.11),y+0.7,0.65,0.16,0.85,0.22)
   }
  }
  for(let i=0;i<bays;i++){
   const bx=-W/2+(i+0.5)*bw
   archBay(g,M.roseBrick,bx,y+0.5,0.62,bw,5.4,0.82,true)
   // Colonnette binate bianche gotiche con capitelli
   for(const s of [-1,1]){
    cyl(g,M.ivory,bx+s*(bw*0.46),y+2.2,0.95,0.22,3.4,0.20,10)
    box(g,M.ivory,bx+s*(bw*0.46),y+3.95,0.95,0.58,0.28,0.58)
   }
   // Medaglione quadrilobo bianco nello spandrel
   if(i<bays-1){
    const mx=bx+bw/2
    cyl(g,M.ivory,mx,y+4.95,1.05,0.48,0.26,0.48,12).rotation.x=pi/2
   }
   // Lampade calde sospese dentro la loggia
   const glow=new T.Mesh(ballGeo,M.lampGlow);glow.position.set(bx,y+3.8,-1.0);glow.scale.setScalar(0.28);g.add(glow)
  }
  // Statue di Dante e Giotto al piano terra (nicchie alle estremita')
  if(fl===0){
   for(const sx of [-W*0.36,W*0.36]){
    box(g,M.ivory,sx,0.9,-1.3,1.2,1.8,1.0)
    cyl(g,M.ivory,sx,2.55,-1.3,0.38,1.5,0.28,10)
    oval(g,M.ivory,sx,3.55,-1.3,0.24,0.30,0.24)
   }
  }
 }
 // Parapetto merlato neo-gotico rosso e bianco in cima!
 box(g,M.ivory,0,12.4,0.65,W+1.0,0.55,1.2)
 for(let i=0;i<=18;i++){
  const mx=-W/2+i*(W/18)
  box(g,M.roseBrick,mx,13.55,0.72,1.0,1.65,0.75)
  box(g,M.ivory,mx,14.5,0.72,1.22,0.32,0.9)
 }
 // Tetto in coppi dietro i merli
 box(g,M.roof,0,13.3,-2.5,W,1.2,4.4)
}

// 3. PALAZZO ZACCO (OSM 248796657) — Avorio rinascimentale, 7 archi, balaustra continua, persiane verdi, 9 obelischi sul tetto!
export function buildPalazzoZacco(parent,poly,ic,matsIn){
 const {grp,box,cyl,cone,archBay}=mkHelpers(parent)
 const M=matsIn
 const f=faceToward(poly,ic[0],ic[1],24)
 if(!f)return
 const g=grp(parent,f.cx+f.nx*0.12,0,f.cz+f.nz*0.12)
 g.rotation.y=f.rotY
 const W=min(42,f.len*0.96),bays=7,bw=W/bays,H=14.6
 // Corpo principale avorio
 box(g,M.ivory,0,H*0.5+0.4,-4.6,W,H,9.2)
 // Finestre anche sui fianchi laterali (zero muri bianchi piatti!)
 for(const side of [-1,1]){
  for(const zOff of [-2.4,-6.2]){
   for(const yOff of [8.4,12.2]){
    box(g,M.glass,side*(W/2+0.12),yOff,zOff,0.22,yOff<10?3.1:2.0,1.6)
    box(g,M.shutter,side*(W/2+0.18),yOff,zOff-1.0,0.16,yOff<10?3.1:2.0,0.45)
    box(g,M.shutter,side*(W/2+0.18),yOff,zOff+1.0,0.16,yOff<10?3.1:2.0,0.45)
   }
  }
 }
 // Portico rinascimentale a 7 archi a tutto sesto
 box(g,M.recess,0,2.7,-0.4,W-0.6,5.2,2.4)
 for(let i=0;i<bays;i++){
  const bx=-W/2+(i+0.5)*bw
  archBay(g,M.ivory,bx,0,0.75,bw,5.1,0.95,false)
  const glow=new T.Mesh(ballGeo,M.lampGlow);glow.position.set(bx,3.9,-0.6);glow.scale.setScalar(0.24);g.add(glow)
 }
 // Marcapiano + balaustra continua centrale al piano nobile
 box(g,M.ivory,0,5.3,0.95,W+0.9,0.52,1.35)
 const balW=bw*5
 box(g,M.ivory,0,5.65,1.45,balW+0.6,0.28,1.15)
 box(g,M.ivory,0,6.85,1.92,balW+0.4,0.24,0.32)
 for(let k=-14;k<=14;k++)box(g,M.ivory,k*(balW/28),6.28,1.92,0.14,1.0,0.18)
 // Finestre del piano nobile e secondo piano con persiane verde scuro e vetri glossy
 for(let i=0;i<bays;i++){
  const bx=-W/2+(i+0.5)*bw
  // Piano nobile
  box(g,M.ivory,bx,8.4,0.34,2.6,3.9,0.45)
  box(g,M.glass,bx,8.4,0.52,1.8,3.2,0.25)
  for(const s of [-1,1])box(g,M.shutter,bx+s*1.2,8.4,0.56,0.62,3.2,0.16)
  // Secondo piano
  box(g,M.ivory,bx,12.2,0.34,2.2,2.5,0.4)
  box(g,M.glass,bx,12.2,0.5,1.5,1.9,0.24)
  for(const s of [-1,1])box(g,M.shutter,bx+s*1.0,12.2,0.54,0.52,1.9,0.16)
 }
 // Timpano centrale triangolare e stemma Zacco
 {
  const s=new T.Shape()
  s.moveTo(-bw*1.4,0);s.lineTo(bw*1.4,0);s.lineTo(0,2.8);s.closePath()
  const tg=new T.ExtrudeGeometry(s,{depth:1.0,bevelEnabled:false})
  tg.translate(0,0,-0.5)
  const tm=new T.Mesh(tg,M.ivory);tm.position.set(0,H+0.4,0.6);g.add(tm)
  cyl(g,M.gold,0,10.9,0.65,0.65,0.22,0.65,12).rotation.x=pi/2
 }
 // Bandiere italiana e del Veneto inclinate sul balcone centrale
 const flagMats=[[M.flagGreen,M.flagWhite,M.flagRed],[M.flagBlue,M.flagWhite,M.flagBlue]]
 for(const [idx,fx] of [[-1.6,0],[1.6,1]].map(([x,i])=>[i,x])){
  const pole=cyl(g,M.dark,fx,7.9,2.4,0.06,4.2,0.06,8);pole.rotation.x=0.55
  for(let k=0;k<3;k++)box(g,flagMats[idx][k],fx,8.6+k*0.02,3.1+k*0.42,0.05,1.1,0.42)
 }
 // Cornicione superiore + 9 PINNACOLI / OBELISCHI PUNTITI IN CONFONDIBILI!
 box(g,M.ivory,0,H+0.35,0.55,W+1.2,0.85,1.5)
 for(let i=0;i<=8;i++){
  const ox=-W/2+i*(W/8)
  box(g,M.ivory,ox,H+1.25,0.75,0.95,1.1,0.95)
  cone(g,M.ivory,ox,H+3.7,0.75,0.48,3.9,4)
  const sp=new T.Mesh(ballGeo,M.ivory);sp.position.set(ox,H+5.85,0.75);sp.scale.setScalar(0.2);g.add(sp)
 }
 box(g,M.roof,0,H+1.0,-4.2,W-0.5,1.6,7.8)
}

// 4. PALAZZO ANGELI (Museo del Precinema, angolo NW di Prato)
export function buildPalazzoAngeli(parent,poly,ic,matsIn){
 const {grp,box,cyl,archBay}=mkHelpers(parent)
 const M=matsIn
 const f=faceToward(poly,ic[0],ic[1])
 if(!f)return
 const g=grp(parent,f.cx+f.nx*0.12,0,f.cz+f.nz*0.12)
 g.rotation.y=f.rotY
 const W=min(24,f.len*0.96),H=13.8
 // Facciata giallo-burro / arenaria calda
 box(g,M.butter,0,H*0.5+0.2,-3.8,W,H,7.6)
 // Interno portico salmone-terracotta (dettaglio autentico!)
 box(g,M.salmon,0,2.5,-0.5,W-0.6,4.8,2.2)
 // 3 grandi arcate a tutto sesto
 const bw=W/3
 for(let i=0;i<3;i++){
  archBay(g,M.butter,-W/2+(i+0.5)*bw,0,0.65,bw,4.8,0.85,false)
 }
 // Polifora veneziana centrale a 4 luci al piano nobile
 box(g,M.ivory,0,8.1,0.18,7.4,3.4,0.45)
 for(let k=-1.5;k<=1.5;k++){
  box(g,M.glass,k*1.65,8.0,0.34,1.2,2.7,0.25)
  cyl(g,M.ivory,k*1.65+0.82,7.9,0.42,0.14,2.8,0.14,8)
 }
 // Piccole finestre quadrate del sottotetto
 for(let k=-2;k<=2;k++){
  box(g,M.ivory,k*3.2,12.0,0.18,1.3,1.25,0.3)
  box(g,M.glass,k*3.2,12.0,0.32,0.9,0.9,0.2)
 }
 // Tetto a padiglione in coppi + altana/belvedere centrale sul tetto!
 box(g,M.ivory,0,H+0.15,0.2,W+0.9,0.65,1.0)
 const hip=new T.Mesh(new T.CylinderGeometry(3.2,W*0.62,3.4,4),M.roof)
 hip.position.set(0,H+2.0,-3.8);hip.rotation.y=pi/4;g.add(hip)
 box(g,M.butter,0,H+4.2,-2.2,6.2,2.4,3.8)
 box(g,M.glass,0,H+4.3,-0.22,4.4,1.4,0.2)
 box(g,M.roof,0,H+5.7,-2.2,6.8,0.75,4.4)
}

// 5. EX FORO BOARIO (OSM 131807113) — lato sud di Prato della Valle
export function buildForoBoario(parent,poly,ic,matsIn){
 const {grp,box,archBay}=mkHelpers(parent)
 const M=matsIn
 const f=faceToward(poly,ic[0],ic[1],24)
 if(!f)return
 const g=grp(parent,f.cx+f.nx*0.12,0,f.cz+f.nz*0.12)
 g.rotation.y=f.rotY
 const W=min(76,f.len*0.86),bays=11,bw=W/bays,H=15.5
 box(g,M.ochre,0,H*0.5+0.2,-5,W,H,10)
 box(g,M.recess,0,2.7,-0.4,W-0.8,5.2,1.8)
 for(let i=0;i<bays;i++){
  const bx=-W/2+(i+0.5)*bw
  archBay(g,M.ochre,bx,0,0.65,bw,5.1,0.9,false)
  box(g,M.ivory,bx,9.4,0.2,2.2,3.2,0.38)
  box(g,M.glass,bx,9.4,0.34,1.6,2.6,0.22)
  box(g,M.ivory,bx,13.2,0.2,1.8,2.0,0.32)
  box(g,M.glass,bx,13.2,0.34,1.3,1.5,0.22)
 }
 box(g,M.ivory,0,5.3,0.6,W+1.0,0.6,1.2)
 box(g,M.ivory,0,H+0.3,0.5,W+1.2,0.9,1.5)
}

// 6. CHIESA DI SAN DANIELE (OSM 131987864) — direttamente su Via Umberto I (?centro!)
export function buildSanDaniele(parent,poly,trackPose,matsIn){
 const {grp,box,cyl,cone}=mkHelpers(parent)
 const M=matsIn
 const f=faceToward(poly,trackPose.x,trackPose.z)
 if(!f)return
 const g=grp(parent,f.cx+f.nx*0.12,0,f.cz+f.nz*0.12)
 g.rotation.y=f.rotY
 const W=min(18,f.len*0.88),H=14.8
 box(g,M.brick,0,H*0.5,-3,W,H,6)
 box(g,M.ivory,0,1.2,0.2,W+0.5,2.4,0.6)
 // 4 paraste classiche + portale + rosone + timpano
 for(const px of [-W*0.44,-W*0.18,W*0.18,W*0.44]){
  box(g,M.ivory,px,H*0.5+0.4,0.25,1.1,H-1.2,0.55)
 }
 box(g,M.ivory,0,3.8,0.35,4.8,6.6,0.75)
 box(g,M.recess,0,3.4,0.52,3.4,5.6,0.6)
 cyl(g,M.ivory,0,10.8,0.35,2.3,0.7,2.3,20).rotation.x=pi/2
 cyl(g,M.glass,0,10.8,0.58,1.6,0.4,1.6,18).rotation.x=pi/2
 {
  const s=new T.Shape()
  s.moveTo(-W*0.54,0);s.lineTo(W*0.54,0);s.lineTo(0,4.2);s.closePath()
  const tg=new T.ExtrudeGeometry(s,{depth:1.0,bevelEnabled:false});tg.translate(0,0,-0.5)
  const tm=new T.Mesh(tg,M.brick);tm.position.set(0,H+0.1,0.1);g.add(tm)
  box(g,M.gold,0,H+5.4,0.2,0.28,2.0,0.28);box(g,M.gold,0,H+5.7,0.2,1.1,0.28,0.28)
 }
 // Piccolo campanile a vela
 box(g,M.brick,W*0.38,H+4.0,-2.8,3.6,8.0,3.6)
 cone(g,M.roof,W*0.38,H+9.6,-2.8,2.4,3.6,4)
}

// 7. BASILICA DI SANT'ANTONIO (IL SANTO, OSM 27198535) — Eroe dello skyline di Padova!
export function buildIlSanto(parent,santoData,matsIn){
 if(!santoData)return
 const {grp,box,cyl,cone,oval,archBay}=mkHelpers(parent)
 const M=matsIn
 // Orientata leggermente verso Prato della Valle / Via Belludi (SW)
 const g=grp(parent,santoData.cx,0,santoData.cz)
 g.rotation.y=-0.62

 const W=42,H=24
 // Corpo basilica + facciata a capanna romanico-gotica in cotto padovano texturizzato
 const santoBrick=M.brick.clone()
 santoBrick.color=new T.Color().setRGB(.66,.92,.94)
 santoBrick.roughness=0.88
 santoBrick.emissive=new T.Color(0x6b4a3a);santoBrick.emissiveIntensity=.42
 const piombo=new T.MeshStandardMaterial({color:0x9a9c98,roughness:.75,metalness:.1})
 const santoVetro=new T.MeshStandardMaterial({color:0x3d4c5c,roughness:.3,metalness:.1})
 if(santoBrick.map){
  const sm=santoBrick.map.clone();sm.repeat.set(3,3);sm.needsUpdate=true;santoBrick.map=sm
 }
 if(santoBrick.normalMap){
  const sn=santoBrick.normalMap.clone();sn.repeat.set(3,3);sn.needsUpdate=true;santoBrick.normalMap=sn
 }
 const santoRecess=new T.MeshStandardMaterial({color:0x4a2920,roughness:0.92,metalness:0.0,envMapIntensity:0.18})
 box(g,santoBrick,0,H*0.5,-16,W,H,56)
 // Fianchi: contrafforti, archi ciechi con bifore illuminate e cornice ad archetti (prima erano muri lisci)
 for(const [fx,fz,ry,len] of [[-W/2,-16,-pi/2,56],[W/2,-16,pi/2,56],[0,-44,pi,W]]){const fl=grp(g,fx,0,fz),nb=Math.round(len/7),st=len/nb;fl.rotation.y=ry
  for(let k=0;k<=nb;k++){const x=-len/2+k*st;box(fl,santoBrick,x,H*0.46,0.5,1.3,H*0.92,1.2);box(fl,M.ivory,x,H*0.92,0.55,1.6,0.5,1.5);if(k===nb)break
   const c=x+st/2;archBay(fl,santoBrick,c,0,0.35,5.6,H*0.72,0.5,true);box(fl,santoRecess,c,H*0.3,0.06,4.0,H*0.56,0.1)
   for(const j of [-1,1]){box(fl,santoVetro,c+j*0.75,H*0.36,0.16,0.9,H*0.2,0.1);box(fl,M.ivory,c+j*0.75,H*0.25,0.3,1.2,0.3,0.4)}
   for(let q=0;q<5;q++)cyl(fl,M.ivory,x+1.2+q*1.15,H*0.84,0.2,0.42,0.3,0.42,12).rotation.x=pi/2}
  box(fl,M.ivory,0,H-0.4,0.35,len+1,0.8,1.0);box(fl,M.ivory,0,0.7,0.35,len+1,1.4,0.7)
 }
 // Cornicioni orizzontali in pietra d'Istria sulla facciata
 box(g,M.ivory,0,22.4,12.2,W+0.6,0.48,1.2)
 box(g,M.ivory,0,24.0,12.2,W+1.0,0.55,1.4)
 // Grande timpano triangolare della facciata
 {
  const s=new T.Shape()
  s.moveTo(-W*0.52,0);s.lineTo(W*0.52,0);s.lineTo(0,11.5);s.closePath()
  const tg=new T.ExtrudeGeometry(s,{depth:4.0,bevelEnabled:false});tg.translate(0,0,-2.0)
  const tm=new T.Mesh(tg,santoBrick);tm.position.set(0,H,10.2);g.add(tm)
 }
 // 5 grandi arcate cieche gotiche sulla facciata con cornice in pietra d'Istria e nicchie calde in ombra
 for(let i=-2;i<=2;i++){
  box(g,santoRecess,i*8.0,6.8,11.65,5.8,13.6,1.1)
  archBay(g,M.roseBrick,i*8.0,0,12.5,7.8,14.5,1.2,true)
  box(g,M.ivory,i*8.0,14.55,12.6,7.9,0.65,1.5)
  box(g,M.ivory,i*8.0-3.55,6.8,12.55,0.55,13.6,1.15)
 }
 box(g,M.ivory,W*0.5-0.45,6.8,12.55,0.55,13.6,1.15)
 // Galleria orizzontale ad archetti (loggetta iconica del Santo!)
 box(g,santoRecess,0,18.2,12.0,W-2,3.4,1.6)
 for(let i=-7;i<=7;i++){
  cyl(g,M.ivory,i*2.55,18.0,12.75,0.3,3.25,0.3,8)
 }
 box(g,M.ivory,0,19.8,12.6,W+1.0,0.7,1.55)
 box(g,M.ivory,0,16.45,12.6,W+1.0,0.5,1.5)
 // Rosone circolare + portale centrale bronzeo
 cyl(g,M.ivory,0,24.8,12.6,4.0,0.85,4.0,24).rotation.x=pi/2
 cyl(g,M.glass,0,24.8,12.88,2.95,0.52,2.95,20).rotation.x=pi/2
 box(g,M.ivory,0,4.5,12.85,6.8,9.0,1.2)
 box(g,santoRecess,0,4.0,13.1,4.8,7.8,0.8)
 box(g,M.gold,0,3.6,13.45,4.0,6.8,0.18)
 box(g,santoRecess,0,3.6,13.52,0.28,6.8,0.22)

 // 8 cupole bizantine argentee + alta cuspide conica centrale!
 for(const [dx,dz,r,by,dh] of [
  [0,2,10.2,24,12],
  [0,-18,10.5,24,13],
  [0,-38,9.8,24,12],
  [-19,-18,8.5,23,10],
  [19,-18,8.5,23,10],
  [-12,-42,6.5,22,8],
  [12,-42,6.5,22,8],
 ]){
  cyl(g,santoBrick,dx,by+dh*0.45,dz,r*1.02,dh,r*1.02,22)
  cyl(g,M.ivory,dx,by+dh*0.92,dz,r*1.08,1.0,r*1.08,22)
  const dm=new T.Mesh(new T.SphereGeometry(r,22,16,0,pi*2,0,pi*0.56),piombo)
  dm.position.set(dx,by+dh*0.92,dz);dm.scale.set(1,1.18,1);g.add(dm)
  cyl(g,M.ivory,dx,by+dh*0.92+r*1.2,dz,1.4,3.8,1.4,10)
  cyl(g,M.gold,dx,by+dh*0.92+r*1.2+3.4,dz,0.2,2.4,0.2,8)
 }
 // Cuspide conica centrale slanciata iconica del Santo!
 cyl(g,santoBrick,0,39,-24,5.4,14,4.8,8)
 cone(g,piombo,0,58,-24,5.2,26,8)
 cyl(g,M.gold,0,72.5,-24,0.25,4.2,0.25,8)
 // Torri campanarie gemelle ottagonali ai lati del transetto
 for(const sx of [-1,1]){
  const tx=sx*26,tz=-28
  cyl(g,santoBrick,tx,28,tz,4.2,56,4.2,8)
  cyl(g,M.ivory,tx,56.5,tz,4.6,1.4,4.6,8)
  cyl(g,santoRecess,tx,52,tz,3.6,7.0,3.6,8)
  cone(g,piombo,tx,67.5,tz,4.5,21,8)
  cyl(g,M.gold,tx,79.2,tz,0.2,2.8,0.2,8)
 }
}

// 8. ORTO BOTANICO 1545 (OSM 30001347) — mura storiche circolari + serre in vetro turchese lucido!
export function buildOrtoBotanico(parent,ortoData,matsIn){
 if(!ortoData)return
 const {grp,cyl,oval}=mkHelpers(parent)
 const M=matsIn
 const g=grp(parent,ortoData.cx-42,0,ortoData.cz-10)
 // Muro circolare storico dell'Orto rinascimentale
 const wallR=26
 const ring=new T.Mesh(new T.TorusGeometry(wallR,1.1,8,48),M.ivory)
 ring.rotation.x=pi/2;ring.position.y=2.2;g.add(ring)
 // Serra botanica vittoriana con cupole in vetro turchese lucido!
 const sg=grp(g,-8,0,18)
 cyl(sg,M.ivory,0,1.8,0,12.5,3.6,12.5,24)
 const dome=new T.Mesh(new T.SphereGeometry(12,24,14,0,pi*2,0,pi*0.5),M.glassTeal)
 dome.position.y=3.5;dome.scale.set(1,1.15,1);sg.add(dome)
 cyl(sg,M.ivory,0,17.8,0,2.2,2.2,1.6,12)
 // Cipressi e palme interne
 const cypMat=new T.MeshStandardMaterial({color:0x1f6d34,roughness:0.65})
 for(let i=0;i<14;i++){
  const a=(i/14)*pi*2,r=wallR-4.5
  const h=8+(i%3)*2.5
  oval(g,cypMat,sin(a)*r,h*0.55,cos(a)*r,1.8,h*0.55,1.8)
 }
}

// 11. MONUMENTO EQUESTRE AL GATTAMELATA (Donatello, 1453 — OSM node 1452290639!)
export function buildGattamelata(parent,pos,matsIn){
 if(!pos)return
 const {grp,box,cyl,oval}=mkHelpers(parent)
 const M=matsIn
 const bronzeVerd=new T.MeshPhysicalMaterial({color:0x365446,roughness:0.32,metalness:0.84,clearcoat:0.35,envMapIntensity:1.15})
 const g=grp(parent,pos[0],0,pos[1])
 g.rotation.y=-0.65
 // Alto basamento rinascimentale in pietra d'Istria
 box(g,M.ivory,0,0.45,0,5.2,0.9,7.0)
 box(g,M.ivory,0,3.2,0,3.4,4.8,5.2)
 box(g,M.ivory,0,5.8,0,4.2,0.55,6.0)
 // Cavallo in bronzo scultoreo
 const hg=grp(g,0,6.08,0)
 oval(hg,bronzeVerd,0,2.15,0,0.78,0.88,2.05) // corpo
 oval(hg,bronzeVerd,0,3.15,1.45,0.52,0.85,0.58).rotation.x=0.38 // collo
 oval(hg,bronzeVerd,0,3.78,1.98,0.34,0.38,0.78).rotation.x=0.35 // testa
 // Zampe (anteriore sinistra sollevata su palla di cannone!)
 for(const [lx,lz,lift] of [[-0.48,1.15,0.38],[0.48,1.15,0],[-0.5,-1.15,0],[0.5,-1.15,0]]){
  cyl(hg,bronzeVerd,lx,0.95+lift*0.7,lz,0.16,1.9-lift*0.4,0.12,8).rotation.x=lift?-0.5:0
 }
 oval(hg,bronzeVerd,-0.48,0.3,1.55,0.28,0.28,0.28) // sfera sotto lo zoccolo
 // Condottiero Erasmo da Narni (Gattamelata) con bastone di comando
 cyl(hg,bronzeVerd,0,3.45,-0.1,0.48,1.45,0.36,10)
 oval(hg,bronzeVerd,0,4.45,-0.08,0.28,0.34,0.28)
 const baton=cyl(hg,M.gold,0.52,3.55,0.55,0.06,1.3,0.05,8);baton.rotation.x=0.95
}

export function buildAllLandmarks({world,city,ic,track,envMap,stoneMat,brickMat,leadMat,roofMat,goldMat,darkMat}){
 const M=makeLandmarkMats(envMap,stoneMat,brickMat,leadMat,roofMat,goldMat,darkMat)
 const nearestSeg=poly=>{
  let best=track.segments[0],bd=Infinity
  const px=poly[0][0],pz=poly[0][1]
  for(const s of track.segments){const d=(s.x-px)**2+(s.z-pz)**2;if(d<bd){bd=d;best=s}}
  return best
 }
 for(const b of city.buildings){
  const [id,h,poly,kind='std']=b
  if(poly.length<4)continue
  if(kind==='santa_giustina')buildSantaGiustina(world,poly,ic,M)
  else if(kind==='loggia_amulea')buildLoggiaAmulea(world,poly,ic,M)
  else if(kind==='palazzo_zacco')buildPalazzoZacco(world,poly,ic,M)
  else if(kind==='palazzo_angeli')buildPalazzoAngeli(world,poly,ic,M)
  else if(kind==='foro_boario')buildForoBoario(world,poly,ic,M)
  else if(kind==='san_daniele')buildSanDaniele(world,poly,nearestSeg(poly),M)
 }
 buildIlSanto(world,city.santo,M)
 buildGattamelata(world,city.gattamelata,M)
 buildOrtoBotanico(world,city.orto,M)
}
