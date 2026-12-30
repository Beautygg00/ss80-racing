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
  if(kind==='loggia_amulea')buildLoggiaAmulea(world,poly,ic,M)
  else if(kind==='palazzo_zacco')buildPalazzoZacco(world,poly,ic,M)
  else if(kind==='palazzo_angeli')buildPalazzoAngeli(world,poly,ic,M)
  else if(kind==='foro_boario')buildForoBoario(world,poly,ic,M)
  else if(kind==='san_daniele')buildSanDaniele(world,poly,nearestSeg(poly),M)
 }
 buildGattamelata(world,city.gattamelata,M)
 buildOrtoBotanico(world,city.orto,M)
}
