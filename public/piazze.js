// LE PIAZZE: i monumenti della terza pista. Palazzo della Ragione, Torre degli Anziani, Volto della Corda, Torre dell'Orologio,
// Gran Guardia, colonna del leone, San Clemente, Duomo, Battistero, e il mercato. Coordinate del mondo in metri, tutto costruito in piano (il terreno lo alza lighting.js).
import * as T from 'three'
const PI=Math.PI,{sin,cos,abs,min,max,hypot,atan2,round}=Math
const cubo=new T.BoxGeometry(1,1,1),palla=new T.SphereGeometry(1,16,12),frutto=new T.IcosahedronGeometry(1,1)

// quadrante azzurro dell'orologio astrale: 24 ore romane, segni, sole dorato
function quadrante(){const c=document.createElement('canvas');c.width=c.height=512;const k=c.getContext('2d');k.translate(256,256)
 const cer=(r,f)=>{k.fillStyle=f;k.beginPath();k.arc(0,0,r,0,7);k.fill()};cer(256,'#e8d9b0');cer(244,'#b98a34');cer(236,'#20408f');k.fillStyle='#ffe9a8';k.font='bold 27px Georgia, serif';k.textAlign='center';k.textBaseline='middle'
 const R=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];for(let i=0;i<24;i++){k.save();k.rotate(i*PI/12);k.fillText(R[(i+11)%12],0,-210);k.restore()}
 cer(186,'#c99a3c');cer(180,'#173274');k.fillStyle='#ffe9a8';for(let i=0;i<12;i++){k.save();k.rotate(i*PI/6+.26);k.beginPath();k.arc(0,-152,11,0,7);k.fill();k.fillRect(-3,-138,6,22);k.restore()}
 cer(116,'#c99a3c');cer(111,'#1c4aa6');for(let i=0;i<46;i++){k.fillStyle='#fff4c8';const a=i*2.4,r=22+i*1.85;k.beginPath();k.arc(cos(a)*r,sin(a)*r,i%3?2:3.6,0,7);k.fill()}
 k.save();k.rotate(.9);k.fillStyle='#ffd24a';k.fillRect(-6,-176,12,190);k.beginPath();k.arc(0,-126,25,0,7);k.fill();for(let i=0;i<12;i++){k.save();k.translate(0,-126);k.rotate(i*PI/6);k.beginPath();k.moveTo(-6,-24);k.lineTo(6,-24);k.lineTo(0,-40);k.fill();k.restore()}k.restore();cer(17,'#ffd24a')
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}

// mattoni veri di Padova: bruni, beige, rosati, corsi fitti (una piastrella = 3 m)
function mattoni(){const c=document.createElement('canvas');c.width=c.height=512;const k=c.getContext('2d'),C=['#a98468','#b18c6e','#9f7a60','#b9957a','#a67f69','#c0a084','#96735c'];k.fillStyle='#c4b198';k.fillRect(0,0,512,512);let r=7;const R=()=>(r=r*16807%2147483647)/2147483647
 for(let y=0;y<32;y++)for(let x=-1;x<12;x++){k.fillStyle=C[R()*7|0];k.fillRect(x*46.55+(y%2)*23.3+1.5,y*16+1.5,43.5,13)}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}

export function buildPiazze({world,anim,pose,std,stoneMat,brickMat,leadMat,roofMat,goldMat,darkMat,glassGlowMat}){
 const M={pietra:stoneMat,mattone:std('pz_mattoni',{map:mattoni(),roughness:.9}),piombo:std('pz_piombo',{color:0x9b9a98,roughness:.75,metalness:0}),tetto:roofMat,oro:goldMat,scuro:std('pz_scuro',{color:0x3a2c28,roughness:.9}),
  bianco:std('pz_bianco',{color:0xf6efe0,roughness:.5}),marmo:std('pz_marmo',{color:0xfaf4e6,roughness:.6,emissive:0xb8a888,emissiveIntensity:.32}),chiara:std('pz_chiara',{color:0xf0dcb0,roughness:.8,emissive:0xb89868,emissiveIntensity:.3}),fondo:std('pz_fondo',{color:0xd9b98c,roughness:.9,emissive:0x8a6238,emissiveIntensity:.45}),coppo:std('pz_coppo',{color:0xa8694c,roughness:.9}),rosato:std('pz_rosato',{color:0xe9c3a0,roughness:.75}),avorio:std('pz_avorio',{color:0xefdcb8,roughness:.7}),ombra:std('pz_ombra',{color:0x8a6248,roughness:.95}),verde:std('pz_verde',{color:0x2f6b4a,roughness:.6}),blu:std('pz_blu',{color:0x24408c,roughness:.5}),vetro:std('pz_vetro',{color:0x33495c,roughness:.25}),accesa:glassGlowMat,cotto:std('pz_cotto',{color:0xb9694a,roughness:.85})}
 for(const m of Object.values(M))if(![stoneMat,leadMat,roofMat,goldMat,darkMat,glassGlowMat].includes(m))m.userData.fermo=true
 const std0=std;std=(n,o)=>{const m=std0(n,o);m.userData.fermo=true;return m} // questi pezzi non vanno accostati al bordo da keepClear
 const gruppo=(p,x=0,y=0,z=0,ry=0)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);return g}
 const add=(p,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;o.userData.fermo=true;p.add(o);return o}
 // tetto a padiglione: w x d alla base, si stringe di k in cima
 const pad=(p,m,x,y,z,w,h,d,k=.35)=>{const g=new T.CylinderGeometry(k*Math.SQRT1_2,Math.SQRT1_2,1,4);g.rotateY(PI/4);g.scale(w,h,d);const q=g.toNonIndexed();q.computeVertexNormals();return add(p,q,m,x,y+h/2,z)}
 const box=(p,m,x,y,z,w,h,d)=>{const o=add(p,cubo,m,x,y,z);o.scale.set(w,h,d);return o}
 // muro di mattoni con la trama della misura giusta
 const muro=(p,m,x,y,z,w,h,d)=>{const g=cubo.clone(),u=g.attributes.uv,s=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<24;i++){const [a,b]=s[i>>2];u.setXY(i,u.getX(i)*a/6,u.getY(i)*b/6)}g.scale(w,h,d);return add(p,g,m,x,y,z)}
 const cil=(p,m,x,y,z,r,h,t=r,n=14)=>add(p,new T.CylinderGeometry(t,r,h,n),m,x,y,z)
 const ova=(p,m,x,y,z,a,b,c)=>{const o=add(p,palla,m,x,y,z);o.scale.set(a,b,c);return o}
 // parete con archi veri: n campate larghe bw, alta h, imposta a ys, spessa d. rm = quanto e' largo il vuoto
 const arcata=(p,m,x0,y,z,n,bw,h,ys,d,rm=.76,ry=0)=>{const s=new T.Shape(),W=n*bw;s.moveTo(0,0)
  for(let i=0;i<n;i++){const c=(i+.5)*bw,r=bw*rm/2;s.lineTo(c-r,0);s.lineTo(c-r,ys);s.absellipse(c,ys,r,ry||r,PI,0,true);s.lineTo(c+r,0)}
  s.lineTo(W,0);s.lineTo(W,h);s.lineTo(0,h);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:7});return add(p,g,m,x0,y,z)}
 const disco=(p,m,x,y,z,r,n=24)=>add(p,new T.CircleGeometry(r,n),m,x,y,z)
 const finArco=(p,x,y,z,w,h,m=M.vetro,c=M.bianco)=>{const f=(W,H,q,mm)=>{const s=new T.Shape(),r=W/2;s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,H-r);s.absarc(0,H-r,r,0,PI,false);s.closePath();const o=add(p,new T.ShapeGeometry(s,8),mm,x,y,q);return o};if(c)f(w+.5,h+.25,z,c);f(w,h,z+.05,m)}
 const balaustra=(p,x0,x1,y,z)=>{const n=max(2,round((x1-x0)/.62));box(p,M.bianco,(x0+x1)/2,y+.95,z,x1-x0,.18,.36);box(p,M.bianco,(x0+x1)/2,y+.08,z,x1-x0,.16,.36);for(let i=0;i<n;i++)cil(p,M.bianco,x0+(i+.5)*(x1-x0)/n,y+.5,z,.11,.72,.08,6)}
 const merli=(p,m,x0,x1,y,z,q=1.5,d=.6)=>{const n=max(2,round((x1-x0)/(q*1.75)));for(let i=0;i<n;i++)box(p,m,x0+(i+.5)*(x1-x0)/n,y+.8,z,q*.9,1.6,d)}

 // ===== PALAZZO DELLA RAGIONE: due ordini di logge bianche e il grande tetto a carena =====
 {const g=gruppo(world,-66.4,0,-972.6,.047),W=74,D=26,N=19,bw=W/N,H=21
  box(g,M.rosato,0,H/2,0,W,H,D);box(g,M.pietra,0,.5,0,W+.4,1,D+.4)
  for(const l of[-1,1]){const f=gruppo(g,0,0,0,l<0?PI:0),z=D/2,P=7.6
   // piano terra: archi profondi con botteghe, sopra la loggia con la balaustra bianca
   box(f,M.ombra,0,3.2,z+.15,W,6.4,.3);arcata(f,M.pietra,-W/2,0,z+P-.9,N,bw,7,3.9,.9,.8);box(f,M.bianco,0,7.15,z+P/2,W+.8,.5,P+.7)
   for(let i=0;i<N;i++){const c=-W/2+(i+.5)*bw;box(f,i%3?M.accesa:M.verde,c,1.6,z+.36,2.3,2.7,.14);box(f,[M.cotto,M.verde,M.blu][i%3],c,3.35,z+.5,2.7,.6,.4)}
   const n2=N*2,b2=W/n2;arcata(f,M.bianco,-W/2,8.45,z+P-.75,n2,b2,4.1,2.45,.55,.8);for(let i=0;i<=n2;i++)cil(f,M.bianco,-W/2+i*b2,9.6,z+P-.45,.2,2.5,.17,8)
   balaustra(f,-W/2,W/2,7.4,z+P-.3);box(f,M.bianco,0,12.65,z+P-.4,W+.8,.35,1.1)
   {const s=new T.Shape();s.moveTo(0,0);s.lineTo(P+.4,0);s.lineTo(0,2.6);s.closePath();const q=add(f,new T.ExtrudeGeometry(s,{depth:W+.6,bevelEnabled:false}),M.piombo,-W/2-.3,12.8,z);q.rotation.y=PI/2;q.scale.x=-1;q.scale.z=1;q.material=M.piombo;q.rotation.y=-PI/2;q.position.x=W/2+.3;q.scale.x=1}
   box(f,M.rosato,0,10,z+.1,W,5,.2);for(let i=0;i<N;i+=2)finArco(f,-W/2+(i+.5)*bw,8.2,z+.25,1.5,3.1,M.vetro)
   // sopra: archi ciechi, finestrelle tonde e merli
   for(let i=0;i<N;i++){const c=-W/2+(i+.5)*bw;box(f,M.bianco,-W/2+i*bw,18,z+.12,.32,5.4,.26);if(i%2)disco(f,M.vetro,c,18.6,z+.12,.7,14);else finArco(f,c,16.6,z+.08,1,2.6,M.vetro)}
   box(f,M.bianco,0,20.8,z+.25,W+.6,.5,.8);merli(f,M.bianco,-W/2,W/2,21,z+.1,1.2,.5)}
  for(const l of[-1,1]){const f=gruppo(g,0,0,0,l*PI/2),z=W/2;for(let i=0;i<5;i++){const c=(i-2)*4.8;finArco(f,c,1,z+.05,2.6,4.6,i%2?M.accesa:M.ombra);finArco(f,c,8,z+.05,1.6,3.4);finArco(f,c,16.4,z+.05,1,2.6)}box(f,M.bianco,0,7.1,z+.2,D,.4,.6);box(f,M.bianco,0,20.8,z+.25,D+.6,.5,.8);merli(f,M.bianco,-D/2,D/2,21,z+.1,1.2,.5)}
  // carena rovesciata: sezione a sesto acuto che si chiude alle due punte
  {const NU=30,NV=14,v=[],uv=[],ix=[];for(let i=0;i<=NU;i++){const u=i/NU*2-1,e=Math.pow(max(0,1-Math.pow(abs(u),7)),.5),x=u*(W/2+.2);for(let j=0;j<=NV;j++){const t=j/NV*2-1,a=1-Math.pow(abs(t),1.75);v.push(x,20.9+15.5*a*(.35+.65*e)*(abs(u)>.999?0:1),t*(D/2+.3)*(.86+.14*e));uv.push(i,j)}}
   for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const a=i*(NV+1)+j,b=a+NV+1;ix.push(a,a+1,b,b,a+1,b+1)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));q.setAttribute('uv',new T.Float32BufferAttribute(uv,2));q.setIndex(ix);q.computeVertexNormals();const m=M.piombo.clone();m.userData.fermo=true;m.side=T.DoubleSide;add(g,q,m)
   // costole del piombo e abbaini
   for(let i=-8;i<=8;i++){const x=i*W/18.5,pts=[];for(let j=0;j<=12;j++){const t=j/12*2-1;pts.push(new T.Vector3(x,21.05+15.5*(1-Math.pow(abs(t),1.75)),t*(D/2+.25)))}add(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),16,.13,5),M.piombo)}
   for(const l of[-1,1])for(let i=-3;i<=3;i++){const o=gruppo(g,i*9.5,27.6,l*9.1,l<0?PI:0);ova(o,M.piombo,0,.2,-.3,1,1,1.1);disco(o,M.scuro,0,.2,.82,.6,12)}}
  for(const a of[-1,1]){cil(g,M.oro,a*22,37.4,0,.14,3,.05,8);ova(g,M.oro,a*22,38.2,0,.42,.42,.42);for(const b of[-1,1]){cil(g,M.bianco,a*W/2,23,b*D/2,1.15,4.4,1.05,10);cil(g,M.piombo,a*W/2,27,b*D/2,1.35,3.6,.05,10);ova(g,M.oro,a*W/2,29,b*D/2,.26,.26,.26)}}
  cil(g,M.oro,0,38.6,0,.16,5.2,.05,8);ova(g,M.oro,0,39.4,0,.6,.6,.6)}

 // ===== TORRE DEGLI ANZIANI, accanto al Volto =====
 {const g=gruppo(world,7.6,0,-991,.02);muro(g,M.mattone,0,17,0,7.4,34,8.6);box(g,M.pietra,0,1.6,0,7.9,3.2,9.1);for(const y of[12,22,33.6])box(g,M.pietra,0,y,0,7.9,.5,9.1)
  for(let r=0;r<4;r++){const f=gruppo(g,0,0,0,r*PI/2),z=r%2?3.7:4.3;for(const s of[-1.4,1.4])finArco(f,s,27.4,z+.05,1.9,4.8,M.scuro,M.pietra);disco(f,M.bianco,0,17,z+.08,1.6);disco(f,M.scuro,0,17,z+.12,.2,8);const a=box(f,M.scuro,0,17.5,z+.14,.16,1.2,.05);a.rotation.z=.4;merli(f,M.pietra,-3.7,3.7,34,z-.1,1.1,.5)}
  pad(g,M.tetto,0,35.4,0,8.2,5,9.4,.02);ova(g,M.oro,0,40.9,0,.4,.4,.4)}

 const attr=(s,d=0,y=0)=>{const p=pose(s,d);return gruppo(world,p.x,y,p.z,-p.a)}
 // ===== VOLTO DELLA CORDA: il passaggio ad arco fra Erbe e Frutta, la pista ci passa sotto =====
 {const s0=126,s1=139,w=max(pose(s0).w,pose(s1).w,pose((s0+s1)/2).w)+2,W=(w+1.2)*2,Y=7.3;for(const [q,l]of[[s0,1],[s1,-1]]){const g=attr(q);arcata(g,M.marmo,-W/2,0,l>0?-.7:-.3,1,W,Y,3.7,1,w*2/W,2.7)
   // sopra l'arco: casa chiara a due piani, persiane e balconcino
   const f=gruppo(g,0,0,0,l>0?0:PI);box(f,M.marmo,0,Y,.5,W+.3,.35,.6);box(f,M.chiara,0,Y+3.6,.1,W,7,.8);for(let k=0;k<2;k++)for(let i=-2;i<=2;i++){const y=Y+1.9+k*3.3,x=i*W/5.4;box(f,M.marmo,x,y,.52,1.5,2.3,.1);box(f,M.vetro,x,y,.58,1.1,1.9,.1);for(const q of[-1,1])box(f,M.verde,x+q*.88,y,.6,.58,2,.12)}
   box(f,M.pietra,0,Y+.75,.95,3,.16,1);for(let i=0;i<=8;i++)cil(f,M.scuro,-1.4+i*.35,Y+1.25,1.4,.03,.9,.03,5);box(f,M.scuro,0,Y+1.7,1.4,2.9,.07,.07);box(f,M.marmo,0,Y+7.1,.3,W+.6,.4,1)
   // le pietre con le misure, dove finiva chi vendeva pane di peso falso
   for(const i of[-1,1])disco(f,M.oro,i*(w+.55),4.4,.78,.34,12)}
  const g=attr((s0+s1)/2);box(g,M.chiara,0,Y+3.6,0,W-.1,7,s1-s0-.4);pad(g,M.coppo,0,Y+7.1,0,W+1.6,2.4,s1-s0+2.4,.35)
  for(const l of[-1,1])muro(g,l<0?M.mattone:M.marmo,l*(w+.7),Y/2,0,.9,Y,s1-s0-1)}

 // ===== PIAZZA DEI SIGNORI: Torre dell'Orologio in fondo, palazzo del Capitanio ai lati =====
 {const g=gruppo(world,-262,0,-1029.5,PI/2)
  arcata(g,M.marmo,-6,0,-6,1,12,14.4,6.2,6,.42);for(const x of[-5.2,-3.3,3.3,5.2])cil(g,M.bianco,x,5,.5,.42,10,.36,12)
  box(g,M.pietra,0,10.4,.5,12.6,.9,1.6);box(g,M.pietra,0,14.3,.3,12.8,.8,1.4);
  // leone di San Marco sopra l'arco
  ova(g,M.oro,-.2,12.2,.5,1.2,.7,.4);ova(g,M.oro,1.1,12.8,.6,.5,.55,.45);{const a=ova(g,M.oro,-.5,13.1,.3,1,.32,.16);a.rotation.z=.7}
  muro(g,M.mattone,0,23,-3.4,10,18,6.6);for(const x of[-4.8,4.8])box(g,M.pietra,x,23,-.1,.7,18,.5)
  const q=new T.MeshBasicMaterial({map:quadrante(),toneMapped:true});box(g,M.bianco,0,21,.05,9.2,9.2,.5);disco(g,M.oro,0,21,.33,4.35,40);disco(g,q,0,21,.38,4.15,48)
  box(g,M.pietra,0,26.6,.1,10.6,.5,1);for(const x of[-2.6,0,2.6])finArco(g,x,27.4,.0,1.5,3.6,M.scuro);box(g,M.bianco,0,32,-3.4,11.4,.8,8);merli(g,M.bianco,-5.4,5.4,32.2,.2,1.1,.5);cil(g,M.bianco,0,34.4,-3.4,2.7,4.4,2.7,8);cil(g,M.piombo,0,38,-3.4,3.1,3.2,.1,8);ova(g,M.oro,0,40,-3.4,.4,.4,.4)
  // palazzo del Capitanio: lungo quasi tutto il lato, due piani di finestre ad arco e il balcone di pietra
  for(const [c,W,n]of[[20.5,29,8],[-13.6,15.2,4]]){const f=gruppo(g,c,0,-3.4),b=W/n;box(f,M.chiara,0,7,0,W,14,6.4);box(f,M.pietra,0,.8,.1,W+.1,1.6,6.6);for(let i=0;i<=n;i++)box(f,M.marmo,-W/2+i*b,7,3.3,.42,13.6,.3)
   for(let i=0;i<n;i++){const x=(i+.5)*b-W/2;finArco(f,x,2.2,3.28,1.6,3.3,M.vetro,M.marmo);finArco(f,x,8.2,3.28,1.7,4,M.vetro,M.marmo)}box(f,M.pietra,0,6.8,3.4,W,.45,.7);balaustra(f,-b*1.5,b*1.5,7,4.3);box(f,M.marmo,0,6.95,3.9,b*3+.3,.3,1.3);box(f,M.marmo,0,14.1,.2,W+.5,.7,7.4);pad(f,M.coppo,0,14.4,0,W+1,2.4,8,.6)}}
 // ===== GRAN GUARDIA: loggia di marmo bianco, scalinata, archi larghi =====
 {const g=gruppo(world,-229.8,0,-992.6,PI+.01),W=23.6,b=W/5;box(g,M.marmo,0,7.2,-3.6,W,13.2,5);box(g,M.marmo,0,11.2,1.6,W,5.2,6);for(let i=0;i<5;i++)box(g,M.marmo,0,.13+i*.22,6.6-i*.55,W+1.6-i*.3,.26,2.4)
  box(g,M.pietra,0,1.05,2,W,.12,7);box(g,M.fondo,0,4.8,-1,W-.6,7.4,.2);for(let i=0;i<5;i++)box(g,i===2?M.scuro:M.accesa,(i-2)*b,3,-.86,1.7,3.8,.1);for(const l of[-1,1])box(g,M.marmo,l*(W/2-.2),4.8,1.6,.4,7.6,5.6)
  arcata(g,M.marmo,-W/2,4.3,4.2,5,b,4.4,.3,.7,.88);for(let i=0;i<=5;i++){const x=-W/2+i*b+(i?i===5?-.3:0:.3);cil(g,M.marmo,x,2.8,4.55,.27,3.3,.23,12);box(g,M.marmo,x,4.42,4.55,.8,.3,.8);box(g,M.marmo,x,1.2,4.55,.75,.3,.75)}
  box(g,M.pietra,0,8.75,4.6,W+.6,.4,1.1);for(let i=0;i<5;i++){const x=(i-2)*b,k=i===2?3:2;for(let q=0;q<k;q++)finArco(g,x+(q-(k-1)/2)*1.15,9.5,4.63,.85,i===2?3.3:2.8,M.vetro,M.pietra);if(i)box(g,M.pietra,x-b/2,11.4,4.65,.4,4.9,.2)}box(g,M.marmo,0,13.9,4,W+1,.6,2);pad(g,M.coppo,0,14.1,.2,W+1.2,2,11,.5)}
 // colonna col leone, in mezzo alla piazza
 {const g=gruppo(world,-196,0,-1019);for(let i=0;i<3;i++)cil(g,M.pietra,0,.2+i*.35,0,2.6-i*.6,.4,2.6-i*.6,8);cil(g,M.bianco,0,5.6,0,.62,9,.52,16);cil(g,M.bianco,0,10.4,0,.55,.8,.95,10);box(g,M.bianco,0,10.95,0,1.9,.3,1.9);ova(g,M.oro,0,11.9,0,1.15,.62,.45);ova(g,M.oro,1,12.55,0,.52,.55,.48);for(const s of[-1,1]){const a=ova(g,M.oro,-.25,12.8,s*.35,1.05,.38,.1);a.rotation.z=.75;for(const x of[-.7,.7])cil(g,M.oro,x,11.3,s*.26,.15,.7,.13,6)}}
 // San Clemente, facciata chiara col timpano sul lato est della piazza
 {const g=gruppo(world,-153.4,0,-1011.8,-PI/2),W=11.4;box(g,M.avorio,0,6.5,-7,W,13,14);for(const x of[-5,-2.1,2.1,5])box(g,M.bianco,x,6.2,.2,.8,12.4,.5);finArco(g,0,.2,.1,2.2,4.6,M.scuro);disco(g,M.vetro,0,8.6,.1,1.1);for(const x of[-3.5,3.5])finArco(g,x,3,.1,1.2,3,M.vetro);box(g,M.bianco,0,12.7,.3,W+.6,.7,1.2)
  const s=new T.Shape();s.moveTo(-W/2-.3,0);s.lineTo(W/2+.3,0);s.lineTo(0,3.2);s.closePath();add(g,new T.ExtrudeGeometry(s,{depth:.8,bevelEnabled:false}),M.bianco,0,13,-.2);add(g,new T.ExtrudeGeometry(s,{depth:13.6,bevelEnabled:false}),M.tetto,0,13.05,-14)
  for(const x of[-5.4,0,5.4]){cil(g,M.bianco,x,x?14.4:17,.2,.34,1.6,.2,8);ova(g,M.bianco,x,x?15.4:18,.2,.3,.36,.3)}}

 // ===== DUOMO: facciata di mattoni rimasta grezza, e il BATTISTERO rotondo =====
 {const g=gruppo(world,-331,0,-886,PI/2-.02),W=30;g.scale.setScalar(1.28);muro(g,M.mattone,0,11,-16,W*.56,22,34);for(const l of[-1,1])muro(g,M.mattone,l*W*.39,6.6,-16,W*.24,13.2,34)
  for(const x of[-W*.28,W*.28,-4.2,4.2])muro(g,M.mattone,x,10.6,1.3,1,21.2,.6);for(const x of[-W*.5+.5,W*.5-.5])muro(g,M.mattone,x,6.4,1.3,1,12.8,.6)
  for(const [x,w,h]of[[0,4,7.4],[-W*.39,2.6,5],[W*.39,2.6,5]]){finArco(g,x,.5,1.05,w+1.3,h+.8,M.marmo,null);finArco(g,x,.6,1.12,w,h,M.scuro,null);box(g,M.marmo,x,h+1.7,1.3,w+2,.45,.8);for(const q of[-1,1])cil(g,M.marmo,x+q*(w/2+.5),h*.42,1.4,.24,h*.8,.2,10)}box(g,M.pietra,0,.3,2.6,W+2,.6,4)
  disco(g,M.pietra,0,15.4,1.1,2.5,28);disco(g,M.vetro,0,15.4,1.16,1.95,24);
  const s=new T.Shape(),q=W*.29;s.moveTo(-q,0);s.lineTo(q,0);s.lineTo(0,4.4);s.closePath();{const e=new T.ExtrudeGeometry(s,{depth:.9,bevelEnabled:false}),u=e.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/6,u.getY(i)/6);add(g,e,M.mattone,0,22,.2)}
  const s2=new T.Shape();s2.moveTo(-q-.4,0);s2.lineTo(q+.4,0);s2.lineTo(0,4.7);s2.closePath();add(g,new T.ExtrudeGeometry(s2,{depth:32,bevelEnabled:false}),M.tetto,0,22,-32.6);for(const l of[-1,1]){const t=box(g,M.tetto,l*W*.395,14.1,-16,W*.27,.4,34.4);t.rotation.z=-l*.2}
  // cupola e campanile dietro
  cil(g,M.mattone,0,25,-30,7,8,7,16);add(g,new T.SphereGeometry(7.4,24,12,0,PI*2,0,PI/2),M.piombo,0,29,-30);cil(g,M.bianco,0,38,-30,1.3,3.4,1.2,8);cil(g,M.piombo,0,40.4,-30,1.5,1.8,.05,8);ova(g,M.oro,0,41.8,-30,.35,.35,.35)
  muro(g,M.mattone,-W*.5-3.4,17,-22,6,34,6);for(let r=0;r<4;r++){const f=gruppo(g,-W*.5-3.4,0,-22,r*PI/2);for(const x of[-1.2,1.2])finArco(f,x,27.4,3.05,1.6,4.4,M.scuro,M.pietra);box(f,M.pietra,0,34,2.9,6.6,.6,.7)}pad(g,M.piombo,-W*.5-3.4,34.2,-22,6.6,6.4,6.6,.02)}
 // Battistero: cubo di mattoni con lesene e archetti, tamburo e cupola
 {const g=gruppo(world,-324,0,-921.5,PI/2-.25),W=12;g.scale.setScalar(.86);muro(g,M.mattone,0,5,0,W,10,W);box(g,M.pietra,0,.4,0,W+.5,.8,W+.5);muro(g,M.mattone,0,3.3,W/2+1.6,6,6.6,3.4);pad(g,M.coppo,0,6.6,W/2+1.6,6.6,1.3,4,.4)
  finArco(g,0,.2,W/2+3.36,1.7,3.4,M.scuro,M.marmo);for(let r=0;r<4;r++){const f=gruppo(g,0,0,0,r*PI/2),z=W/2;for(let i=0;i<=4;i++)muro(f,M.mattone,(i-2)*2.85,5,z+.18,.55,9.6,.36);for(let i=0;i<14;i++)finArco(f,-W/2+.6+i*.83,8.7,z+.06,.46,.8,M.ombra,null);box(f,M.pietra,0,10.1,z+.15,W+.5,.35,.6)}
  // tamburo liscio a lesene, tetto basso di coppi
  pad(g,M.coppo,0,10.2,0,W+.7,1,W+.7,.8);cil(g,M.mattone,0,13.2,0,5.3,5.4,5.3,28);for(let i=0;i<16;i++)muro(gruppo(g,0,0,0,i*PI/8),M.mattone,0,13.2,5.35,.5,5.2,.4);cil(g,M.pietra,0,15.9,0,5.75,.4,5.75,28);add(g,new T.SphereGeometry(5.7,28,8,0,PI*2,0,PI/2),M.coppo,0,16,0).scale.y=.34;cil(g,M.pietra,0,18.2,0,.45,.8,.4,8);ova(g,M.oro,0,18.9,0,.2,.2,.2)}

 // ===== IL MERCATO: banchi di frutta e verdura col telo, fontana di piazza delle Erbe =====
 const teli=[['#f4efe2','#c8402f'],['#f4efe2','#2f7a4e'],['#f4efe2','#e09a2c'],['#f4efe2','#2f5fa8'],['#f8f4ea','#efe8d8']].map(([a,b],i)=>{const c=document.createElement('canvas');c.width=128;c.height=16;const k=c.getContext('2d');for(let q=0;q<8;q++){k.fillStyle=q%2?a:b;k.fillRect(q*16,0,16,16)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return std('pz_telo'+i,{map:t,roughness:.8,side:T.DoubleSide})})
 const frutta=[0xe2402c,0xf39a1e,0xf4d03a,0x5fa83c,0x7c3a78,0xd86a8a].map((c,i)=>std('pz_frutta'+i,{color:c,roughness:.45})),legno=std('pz_legno',{color:0x9a6a3c,roughness:.85})
 const banco=(s,d,i)=>{const p=pose(s,d),g=gruppo(world,p.x,0,p.z,-p.a+(d>0?-PI/2:PI/2));for(const x of[-1.7,1.7])for(const z of[-1,1])cil(g,M.bianco,x,1.3,z,.05,2.6,.05,6)
  const t=add(g,new T.CylinderGeometry(.35,2.15,.85,4,1,true),teli[i<0?4:i%4],0,2.95,0);t.rotation.y=PI/4;box(g,legno,0,.45,.1,3.3,.9,1.5)
  for(let a=0;a<4;a++)for(let b=0;b<2;b++){const m=frutta[(a+b*2+i)%6],x=(a-1.5)*.8,z=-.25+b*.65;box(g,legno,x,.97-b*.1+.05,z+.05,.72,.14,.58);for(let q=0;q<4;q++){const o=add(g,frutto,m,x+(q%3-1)*.21,1.12-b*.1+(q>2?.12:0),z+(q>2?.02:q%2?.1:-.08));o.scale.setScalar(.15)}}}
 return {world,banco,M,box,cil,ova,gruppo,fontana(x,z){const g=gruppo(world,x,0,z);cil(g,M.pietra,0,.2,0,3.4,.4,3.4,8);cil(g,M.bianco,0,.7,0,2.5,.9,2.7,8);cil(g,std('pz_acqua',{color:0x3f9fc0,roughness:.1}),0,1.12,0,2.35,.08,2.35,16);cil(g,M.bianco,0,1.9,0,.42,2.4,.3,10);cil(g,M.bianco,0,3,0,.3,.35,1.1,12);ova(g,M.bianco,0,3.6,0,.35,.5,.35)}}
}
// dove stanno banchi e fontana (s, d dal bordo)
export function mercato(k,pose,free,verde){const v=(s,l,o,i)=>{const d=l*(pose(s).w+o),p=pose(s,d);if([[0,0],[3,0],[-3,0],[0,3],[0,-3]].every(([a,b])=>free(p.x+a,p.z+b,.6)))k.banco(s,d,i)};let i=0
 for(let s=952;s<968;s+=5)for(const o of[3.6,8.4,13.2])v(s,-1,o,i++);for(let s=6;s<58;s+=5)for(const o of[3.6,8.4,13.2])v(s,-1,o,i++)
 for(let s=150;s<196;s+=5)for(const o of[3.6,8.4,13.2,18])v(s,1,o,i++%5?-1:0);k.fontana(-14,-941)
 // alberi oltre il passaggio dell'orologio
 for(const [x,z]of[[-284,-1027],[-290,-1034],[-300,-1024],[-306,-1033]])verde.albero(x,z)
 // via dei Soncin: il grande pilastro di pietra che regge l'angolo
 {const g=k.gruppo(k.world,-124.5,0,-864.8,.6),M=k.M;for(let i=0;i<6;i++)k.box(g,i%2?M.pietra:M.marmo,0,.42+i*.8,0,i%2?1.5:1.62,.8,i%2?1.5:1.62);k.box(g,M.marmo,0,5.05,0,2.1,.5,2.1)}}
