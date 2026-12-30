// textures.js — Generatore PBR AAA lucido stile Mario Kart 8 / Rome Avanti per Padova
// Include shader atmosferico Rayleigh/Mie per 3 mood (golden, twilight, morning),
// sanpietrini a ventaglio con micro-grana, coppi invecchiati con muschio e 8 facciate con insegne italiane e vetrine calde!
import * as T from 'three'

const {sin,cos,min,max,floor,abs,PI:pi}=Math
let _s=1337
const rnd=()=>((_s=(_s*16807)%2147483647)/2147483647)
const reseed=v=>{_s=Math.max(1,Math.floor(v)%2147483647)}

function mkCanvas(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d',{willReadFrequently:true})]
}
function toTex(c,{srgb=true,repeat=true,aniso=8,mip=true}={}){
 const t=new T.CanvasTexture(c)
 t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace
 if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping
 t.anisotropy=aniso
 t.generateMipmaps=mip
 t.needsUpdate=true
 return t
}

// Sobel normal map da height canvas (canale R)
function normalFromHeight(hCanvas,strength=2.2,repeat=true){
 const w=hCanvas.width,h=hCanvas.height
 const ctx=hCanvas.getContext('2d',{willReadFrequently:true})
 const src=ctx.getImageData(0,0,w,h).data
 const out=ctx.createImageData(w,h),d=out.data
 const at=(x,y)=>src[(((y+h)%h)*w+((x+w)%w))*4]/255
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const dx=(at(x-1,y)-at(x+1,y))*strength
  const dy=(at(x,y+1)-at(x,y-1))*strength
  const inv=127/Math.hypot(dx,dy,1)
  const i=(y*w+x)*4
  d[i]=128+dx*inv;d[i+1]=128+dy*inv;d[i+2]=128+inv;d[i+3]=255
 }
 const [oc,octx]=mkCanvas(w,h);octx.putImageData(out,0,0)
 return toTex(oc,{srgb:false,repeat,aniso:4})
}

// Environment map PMREM personalizzato per i 3 mood (golden / twilight / morning)
export function createPadovaEnv(renderer,mood='golden'){
 const [c,a]=mkCanvas(1024,512)
 const g=a.createLinearGradient(0,0,0,512)
 const stops=mood==='twilight'?[
  [0,'#091438'],[.18,'#152c6e'],[.36,'#443a7a'],[.465,'#c86f58'],
  [.498,'#ffbc6e'],[.52,'#6b4052'],[.68,'#2c2440'],[1,'#141226']
 ]:mood==='morning'?[
  [0,'#0d5cd8'],[.22,'#2fa2ff'],[.40,'#98e2ff'],[.475,'#eefaff'],
  [.50,'#fff5d8'],[.54,'#c9b196'],[.74,'#826a5d'],[1,'#4d3d3c']
 ]:[ // golden festival afternoon
  [0,'#0b4ec8'],[.22,'#2c8cf5'],[.39,'#7cc9ff'],[.468,'#ffe3b0'],
  [.495,'#fff4cc'],[.52,'#d49b6c'],[.70,'#805c50'],[1,'#4b3736']
 ]
 for(const [t,col] of stops)g.addColorStop(t,col)
 a.fillStyle=g;a.fillRect(0,0,1024,512)
 // Nuvole luminose riflesse
 a.filter='blur(9px)'
 a.fillStyle=mood==='twilight'?'rgba(255,168,120,0.45)':'rgba(255,252,240,0.88)'
 for(let i=0;i<14;i++){
  const x=(i*87+40)%1024,y=92+((i*37)%98)
  a.beginPath();a.ellipse(x,y,55+(i%3)*28,18+(i%2)*10,0,0,pi*2);a.fill()
 }
 // Disco solare/lunare per specular netti su strada, vetri, cupole e acqua
 a.filter='blur(14px)'
 const sx=mood==='twilight'?740:280,sy=mood==='twilight'?222:155
 const sg=a.createRadialGradient(sx,sy,4,sx,sy,78)
 sg.addColorStop(0,'#ffffff')
 sg.addColorStop(.35,mood==='twilight'?'#ffae62':'#fff4c2')
 sg.addColorStop(1,'rgba(255,220,140,0)')
 a.fillStyle=sg;a.beginPath();a.arc(sx,sy,78,0,pi*2);a.fill()
 a.filter='none'
 const eq=toTex(c,{srgb:true,repeat:false,aniso:4})
 eq.mapping=T.EquirectangularReflectionMapping
 const pm=new T.PMREMGenerator(renderer)
 const env=pm.fromEquirectangular(eq).texture
 pm.dispose();eq.dispose()
 return env
}

// Sky dome fisico Rayleigh + Mie GLSL shader con stelle soffuse in twilight!
export function createAtmosphericSkyMaterial(sunDir,mood='golden'){
 const cfg=mood==='twilight'?{
  zenith:new T.Color(0x0c1b52),
  mid:new T.Color(0x283578),
  horizon:new T.Color(0xef8856),
  ground:new T.Color(0x261d3a),
  sunCol:new T.Color(0xffbe6a),
  stars:1.0
 }:mood==='morning'?{
  zenith:new T.Color(0x0e5de0),
  mid:new T.Color(0x47baff),
  horizon:new T.Color(0xdcf6ff),
  ground:new T.Color(0xc5dce8),
  sunCol:new T.Color(0xfff4cf),
  stars:0.0
 }:{
  zenith:new T.Color(0x0c54d4),
  mid:new T.Color(0x3ca8ff),
  horizon:new T.Color(0xffd292),
  ground:new T.Color(0xd9b394),
  sunCol:new T.Color(0xffe8a8),
  stars:0.0
 }
 return new T.ShaderMaterial({
  side:T.BackSide,fog:false,depthWrite:false,
  uniforms:{
   uSunDir:{value:sunDir.clone().normalize()},
   uZenith:{value:cfg.zenith},
   uMid:{value:cfg.mid},
   uHorizon:{value:cfg.horizon},
   uGround:{value:cfg.ground},
   uSunCol:{value:cfg.sunCol},
   uStars:{value:cfg.stars},
   uTime:{value:0},
  },
  vertexShader:`varying vec3 vDir;void main(){vDir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`
   varying vec3 vDir;
   uniform vec3 uSunDir,uZenith,uMid,uHorizon,uGround,uSunCol;
   uniform float uStars,uTime;
   float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   void main(){
    vec3 d=normalize(vDir);
    float y=d.y;
    vec3 col;
    if(y>=0.0){
     float t1=pow(1.0-y,2.8);
     float t2=pow(1.0-y,0.85);
     col=mix(uZenith,uMid,t2);
     col=mix(col,uHorizon,t1);
     // Scattering Mie (alone solare caldo)
     float mu=max(0.0,dot(d,uSunDir));
     col+=uSunCol*(pow(mu,6.0)*0.22+pow(mu,32.0)*0.45+pow(mu,260.0)*1.35);
     // Stelline circolari fini al crepuscolo di Centro Storico
     if(uStars>0.01&&y>0.10){
      vec2 suv=vec2(atan(d.x,d.z)*52.0,y*88.0);
      vec2 id=floor(suv);
      vec2 gv=fract(suv)-0.5;
      float h=hash(id);
      if(h>0.975){
       vec2 off=(vec2(hash(id+1.7),hash(id+9.3))-0.5)*0.55;
       float dist=length(gv-off);
       float tw=0.65+0.35*sin(uTime*3.2+h*45.0);
       float star=smoothstep(0.14,0.02,dist);
       col+=vec3(1.0,0.97,0.90)*star*tw*uStars*smoothstep(0.10,0.42,y)*1.15;
      }
     }
    } else {
     col=mix(uHorizon,uGround,smoothstep(0.0,-0.32,y));
    }
    gl_FragColor=vec4(col,1.0);
   }`
 })
}

// Retrocompatibilita' con import precedenti
export function createSkyTexture(){
 const [c,a]=mkCanvas(256,256)
 const g=a.createLinearGradient(0,0,0,256)
 g.addColorStop(0,'#0a52d4');g.addColorStop(.5,'#53c4ff');g.addColorStop(1,'#fff4d8')
 a.fillStyle=g;a.fillRect(0,0,256,256)
 return toTex(c,{srgb:true,repeat:false,aniso:2})
}

// Strada in porfido/sanpietrini lucidi a file sfalsate fitte stile Rome Avanti / Paris Promenade
export function createCobbleRoadPack(mood='golden'){
 reseed(4201)
 const W=1024,H=1024
 const [mc,ma]=mkCanvas(W,H)
 const [hc,ha]=mkCanvas(W,H)
 const [rc,ra]=mkCanvas(W,H)

 ma.fillStyle=mood==='twilight'?'#181826':'#252330';ma.fillRect(0,0,W,H)
 ha.fillStyle='#141414';ha.fillRect(0,0,W,H)
 ra.fillStyle='#d8d8d8';ra.fillRect(0,0,W,H)

 const roadL=74,roadR=W-74
 const rows=44,rowH=H/rows
 const palette=mood==='twilight'
  ?['#3f435a','#49475c','#393e52','#524b5d','#424658','#4a4f66']
  :['#4d5264','#595768','#454a5b','#625d69','#4f5364','#585d70']

 for(let r=0;r<rows;r++){
  const y=r*rowH
  const cols=24,cw=(roadR-roadL)/cols
  const off=(r%2)*cw*0.5
  for(let ci=-1;ci<=cols+1;ci++){
   const x=roadL+ci*cw+off
   const px=max(roadL,x+1.5),pw=min(roadR,x+cw-1.5)-px
   if(pw<4)continue
   // Leggera ondulazione stile ventaglio "a coda di pavone" tipica del porfido padovano
   const arch=sin(((px-roadL)/(roadR-roadL))*pi*6)*2.2
   const py=y+1.5+arch,ph=rowH-3
   ma.fillStyle=palette[floor(rnd()*palette.length)]
   ma.beginPath();ma.roundRect(px,py,pw,ph,4.5);ma.fill()
   const sheen=ma.createLinearGradient(px,py,px,py+ph)
   sheen.addColorStop(0,'rgba(225,240,255,0.16)')
   sheen.addColorStop(.5,'rgba(255,255,255,0)')
   sheen.addColorStop(1,'rgba(8,10,22,0.28)')
   ma.fillStyle=sheen;ma.beginPath();ma.roundRect(px,py,pw,ph,4.5);ma.fill()
   const hv=178+floor(rnd()*42)
   ha.fillStyle=`rgb(${hv},${hv},${hv})`
   ha.beginPath();ha.roundRect(px+1,py+1,pw-2,ph-2,5);ha.fill()
   // Twilight = porfido leggermente bagnato con riflessi ambrati stile Rome Avanti!
   const rv=(mood==='twilight'?42:58)+floor(rnd()*36)
   ra.fillStyle=`rgb(${rv},${rv},${rv})`
   ra.beginPath();ra.roundRect(px+1,py+1,pw-2,ph-2,4);ra.fill()
  }
 }
 // Micro-grana minerale su ogni cubetto
 for(let i=0;i<14000;i++){
  ma.fillStyle=rnd()<.5?'rgba(255,255,255,0.045)':'rgba(10,12,24,0.075)'
  ma.fillRect(roadL+rnd()*(roadR-roadL),rnd()*H,2,2)
 }
 // Traiettorie lucide gommate
 for(const cx of [250,370,654,774]){
  const rg=ma.createLinearGradient(cx-58,0,cx+58,0)
  rg.addColorStop(0,'rgba(12,16,32,0)');rg.addColorStop(.5,'rgba(12,16,32,0.2)');rg.addColorStop(1,'rgba(12,16,32,0)')
  ma.fillStyle=rg;ma.fillRect(cx-58,0,116,H)
  const rr=ra.createLinearGradient(cx-58,0,cx+58,0)
  rr.addColorStop(0,'rgba(30,30,30,0)');rr.addColorStop(.5,'rgba(30,30,30,0.55)');rr.addColorStop(1,'rgba(30,30,30,0)')
  ra.fillStyle=rr;ra.fillRect(cx-58,0,116,H)
 }
 // Linea tratteggiata centrale oro-bianca
 ma.fillStyle=mood==='twilight'?'#ffe58f':'#fff6cf'
 for(let i=0;i<8;i++)ma.fillRect(W/2-7,i*128+14,14,72)
 ra.fillStyle='#404040'
 for(let i=0;i<8;i++)ra.fillRect(W/2-7,i*128+14,14,72)
 // Strisce laterali in pietra d'Istria
 for(const x of [48,W-74]){
  ma.fillStyle=mood==='twilight'?'#d8ccb8':'#f0e6d2';ma.fillRect(x,0,26,H)
  ha.fillStyle='#e2e2e2';ha.fillRect(x,0,26,H)
  ra.fillStyle='#585858';ra.fillRect(x,0,26,H)
 }
 // Cordoli lucidi rosso-bianco Mario Kart
 for(let i=0;i<8;i++){
  const col=i%2?'#fbf3e6':(mood==='twilight'?'#ff2d3c':'#dd1c28')
  for(const x of [0,W-48]){
   ma.fillStyle=col;ma.fillRect(x,i*128,48,128)
   ma.fillStyle='rgba(255,255,255,0.14)';ma.fillRect(x+4,i*128+2,40,124)
   ha.fillStyle='#ececec';ha.fillRect(x,i*128+2,48,124)
   ra.fillStyle='#2a2a2a';ra.fillRect(x,i*128,48,128)
  }
 }
 for(const x of [46,W-50]){ma.fillStyle='#ffffff';ma.fillRect(x,0,4,H)}
 return {
  map:toTex(mc,{srgb:true,aniso:8}),
  normalMap:normalFromHeight(hc,3.2),
  roughnessMap:toTex(rc,{srgb:false,aniso:4})
 }
}

// Pavimentazione trachite calda di Prato della Valle
export function createPiazzaPack(){
 reseed(1902)
 const S=512
 const [mc,ma]=mkCanvas(S,S)
 const [hc,ha]=mkCanvas(S,S)
 const [rc,ra]=mkCanvas(S,S)
 ma.fillStyle='#968771';ma.fillRect(0,0,S,S)
 ha.fillStyle='#3c3c3c';ha.fillRect(0,0,S,S)
 ra.fillStyle='#c4c4c4';ra.fillRect(0,0,S,S)
 const rows=16,rh=S/rows,cw=64
 const tones=['#c8b79e','#beac91','#cfc0a7','#b6a488','#c3b197']
 for(let r=0;r<rows;r++){
  const off=(r%2)*32
  for(let ci=-1;ci<10;ci++){
   const x=ci*cw+off,y=r*rh
   ma.fillStyle=tones[floor(rnd()*tones.length)]
   ma.fillRect(x+1,y+1,cw-2,rh-2)
   const hv=172+floor(rnd()*42)
   ha.fillStyle=`rgb(${hv},${hv},${hv})`;ha.fillRect(x+2,y+2,cw-4,rh-4)
   const rv=118+floor(rnd()*44)
   ra.fillStyle=`rgb(${rv},${rv},${rv})`;ra.fillRect(x+2,y+2,cw-4,rh-4)
  }
 }
 for(let i=0;i<11000;i++){
  ma.fillStyle=rnd()<.5?'rgba(95,78,56,0.08)':'rgba(255,250,235,0.10)'
  ma.fillRect(rnd()*S,rnd()*S,2,2)
 }
 return {
  map:toTex(mc,{srgb:true,aniso:8}),
  normalMap:normalFromHeight(hc,1.55),
  roughnessMap:toTex(rc,{srgb:false,aniso:4})
 }
}

// Coppi padovani ricchi con patina antica e riflessi satinati
export function createRoofPack(){
 reseed(5501)
 const S=512
 const [mc,ma]=mkCanvas(S,S)
 const [hc,ha]=mkCanvas(S,S)
 const [rc,ra]=mkCanvas(S,S)
 ma.fillStyle='#682410';ma.fillRect(0,0,S,S)
 ha.fillStyle='#1c1c1c';ha.fillRect(0,0,S,S)
 ra.fillStyle='#aeaeae';ra.fillRect(0,0,S,S)
 const cols=18,cw=S/cols,rows=14,rh=S/rows
 const reds=['#bf4922','#cc582c','#a83b1b','#d66636','#b44420','#9d3719','#c75227']
 for(let r=0;r<rows;r++){
  const y=r*rh
  for(let ci=0;ci<cols;ci++){
   const x=ci*cw
   const c=reds[floor(rnd()*reds.length)]
   const cg=ma.createLinearGradient(x,y,x+cw,y)
   cg.addColorStop(0,'#63200e');cg.addColorStop(.32,c);cg.addColorStop(.72,c);cg.addColorStop(1,'#561c0b')
   ma.fillStyle=cg;ma.fillRect(x,y,cw,rh-2)
   // Ombra sovrapposizione fila
   ma.fillStyle='rgba(20,8,4,0.28)';ma.fillRect(x,y+rh-5,cw,3)
   // Leggero muschio padovano occasionale
   if(rnd()<0.08){ma.fillStyle='rgba(72,96,42,0.34)';ma.fillRect(x+3,y+2,cw-6,rh*0.45)}
   ma.fillStyle='rgba(255,220,175,0.20)';ma.fillRect(x+cw*.25,y,cw*.24,rh-4)
   const hg=ha.createLinearGradient(x,y,x+cw,y)
   hg.addColorStop(0,'#1e1e1e');hg.addColorStop(.5,'#f8f8f8');hg.addColorStop(1,'#1e1e1e')
   ha.fillStyle=hg;ha.fillRect(x,y,cw,rh-2)
   const rv=82+floor(rnd()*38)
   ra.fillStyle=`rgb(${rv},${rv},${rv})`;ra.fillRect(x+2,y+1,cw-4,rh-3)
  }
 }
 return {
  map:toTex(mc,{srgb:true,aniso:8}),
  normalMap:normalFromHeight(hc,3.2),
  roughnessMap:toTex(rc,{srgb:false,aniso:4})
 }
}

// Erba stilizzata Mario Kart
export function createTurfPack(){
 reseed(7721)
 const S=512
 const [mc,ma]=mkCanvas(S,S)
 const [hc,ha]=mkCanvas(S,S)
 for(let i=0;i<8;i++){
  ma.fillStyle=i%2?'#49b43a':'#5dca43'
  ma.fillRect(i*64,0,64,S)
 }
 ha.fillStyle='#808080';ha.fillRect(0,0,S,S)
 for(let i=0;i<18000;i++){
  const x=rnd()*S,y=rnd()*S
  ma.fillStyle=rnd()<.48?'rgba(218,255,120,0.22)':'rgba(24,84,34,0.18)'
  ma.fillRect(x,y,2,4+rnd()*4)
  ha.fillStyle=rnd()<.5?'#a4a4a4':'#626262';ha.fillRect(x,y,2,3)
 }
 for(let i=0;i<50;i++){
  ma.fillStyle=i%3?'rgba(255,255,240,0.8)':'rgba(255,235,90,0.85)'
  ma.beginPath();ma.arc(rnd()*S,rnd()*S,2.2,0,pi*2);ma.fill()
 }
 return {map:toTex(mc,{srgb:true,aniso:4}),normalMap:normalFromHeight(hc,0.9)}
}

// Mattone a vista padovano
export function createBrickPack(tint='#be5536',alt='#a44126'){
 reseed(3105)
 const S=512
 const [mc,ma]=mkCanvas(S,S)
 const [hc,ha]=mkCanvas(S,S)
 const [rc,ra]=mkCanvas(S,S)
 ma.fillStyle='#d8c4aa';ma.fillRect(0,0,S,S)
 ha.fillStyle='#2a2a2a';ha.fillRect(0,0,S,S)
 ra.fillStyle='#d4d4d4';ra.fillRect(0,0,S,S)
 const rows=24,rh=S/rows,cols=10,cw=S/cols
 for(let r=0;r<rows;r++){
  const off=(r%2)*cw*0.5
  for(let ci=-1;ci<=cols;ci++){
   const x=ci*cw+off,y=r*rh
   ma.fillStyle=rnd()<.5?tint:alt
   ma.fillRect(x+2,y+2,cw-4,rh-4)
   ma.fillStyle=rnd()<.5?'rgba(255,220,180,0.14)':'rgba(38,14,10,0.16)'
   ma.fillRect(x+2,y+2,cw-4,rh-4)
   const hv=172+floor(rnd()*50)
   ha.fillStyle=`rgb(${hv},${hv},${hv})`;ha.fillRect(x+2,y+2,cw-4,rh-4)
   const rv=124+floor(rnd()*35)
   ra.fillStyle=`rgb(${rv},${rv},${rv})`;ra.fillRect(x+2,y+2,cw-4,rh-4)
  }
 }
 return {
  map:toTex(mc,{srgb:true,aniso:8}),
  normalMap:normalFromHeight(hc,2.1),
  roughnessMap:toTex(rc,{srgb:false,aniso:4})
 }
}

// Piombo a costoloni lucido per le cupole bizantine
export function createLeadDomePack(){
 const S=512
 const [mc,ma]=mkCanvas(S,S)
 const [hc,ha]=mkCanvas(S,S)
 const [rc,ra]=mkCanvas(S,S)
 const g=ma.createLinearGradient(0,0,0,S)
 g.addColorStop(0,'#bdd5e2');g.addColorStop(.5,'#7898a8');g.addColorStop(1,'#4d6878')
 ma.fillStyle=g;ma.fillRect(0,0,S,S)
 ha.fillStyle='#808080';ha.fillRect(0,0,S,S)
 ra.fillStyle='#4e4e4e';ra.fillRect(0,0,S,S)
 for(let i=0;i<16;i++){
  const x=i*32
  ma.fillStyle='#d8eaf2';ma.fillRect(x,0,4,S)
  ma.fillStyle='#3a505d';ma.fillRect(x+4,0,3,S)
  ha.fillStyle='#f8f8f8';ha.fillRect(x,0,5,S)
  ra.fillStyle='#2a2a2a';ra.fillRect(x,0,5,S)
 }
 for(let j=0;j<8;j++){
  const y=j*64
  ma.fillStyle='rgba(40,60,72,0.35)';ma.fillRect(0,y,S,3)
  ha.fillStyle='#383838';ha.fillRect(0,y,S,3)
 }
 return {
  map:toTex(mc,{srgb:true,aniso:4}),
  normalMap:normalFromHeight(hc,2.1),
  roughnessMap:toTex(rc,{srgb:false,aniso:4})
 }
}

// 8 stili autentici padovani con insegne italiane e finestre riflettenti glossy
const FACADE_STYLES=[
 {wall:'#d8573c',trim:'#fff4df',shutter:'#1d5d43',awning:'#e02b2a',inner:'#a63a29',shop:'#ffcf75',sign:'BAR SPRITZ'},
 {wall:'#e8b444',trim:'#fff5e0',shutter:'#1a5d66',awning:'#1867c4',inner:'#bf7c28',shop:'#ffd788',sign:'GELATERIA'},
 {wall:'#f2e2c2',trim:'#fffaf0',shutter:'#3b5e35',awning:'#26804b',inner:'#cfa278',shop:'#ffe09c',sign:'PASTICCERIA'},
 {wall:'#e47d68',trim:'#fff4e6',shutter:'#1e5446',awning:'#c9283e',inner:'#b55644',shop:'#ffcf78',sign:'OSTERIA'},
 {wall:'#c65e3a',trim:'#f7ebd6',shutter:'#4a3826',awning:'#df8a1e',inner:'#8c4228',shop:'#ffd27d',sign:'LIBRERIA'},
 {wall:'#ebc976',trim:'#fff7e8',shutter:'#4d3523',awning:'#0b7c74',inner:'#b97b42',shop:'#ffe29e',sign:'CAFFÈ'},
 {wall:'#d69a88',trim:'#fdf4e8',shutter:'#234848',awning:'#b8203c',inner:'#9d6858',shop:'#ffcf72',sign:'PIZZERIA'},
 {wall:'#e0c8a2',trim:'#fffaf0',shutter:'#2d4d2c',awning:'#0e5ea8',inner:'#b3946c',shop:'#ffdd96',sign:'FORNERIA'},
]

export function createFacadePack(styleIdx){
 reseed(9000+styleIdx*137)
 const st=FACADE_STYLES[styleIdx%FACADE_STYLES.length]
 const W=512,H=1024
 const [mc,ma]=mkCanvas(W,H)
 const [hc,ha]=mkCanvas(W,H)
 const [rc,ra]=mkCanvas(W,H)
 const [ec,ea]=mkCanvas(W,H)

 ma.fillStyle=st.wall;ma.fillRect(0,0,W,H)
 ha.fillStyle='#808080';ha.fillRect(0,0,W,H)
 ra.fillStyle='#9c9c9c';ra.fillRect(0,0,W,H)
 ea.fillStyle='#000000';ea.fillRect(0,0,W,H)

 // AO verticale baked sotto il cornicione e alla base
 const wg=ma.createLinearGradient(0,0,0,H)
 wg.addColorStop(0,'rgba(24,12,24,0.28)')
 wg.addColorStop(0.055,'rgba(255,248,225,0.10)')
 wg.addColorStop(0.55,'rgba(0,0,0,0)')
 wg.addColorStop(0.80,'rgba(28,14,26,0.18)')
 wg.addColorStop(1,'rgba(18,10,22,0.44)')
 ma.fillStyle=wg;ma.fillRect(0,0,W,H)

 if(styleIdx===4){
  for(let r=0;r<64;r++)for(let c=0;c<12;c++){
   ma.fillStyle=rnd()<.5?'rgba(255,220,180,0.14)':'rgba(56,18,10,0.16)'
   ma.fillRect(c*44+(r%2)*22,r*16,40,13)
   ha.fillStyle=rnd()<.5?'#969696':'#666666';ha.fillRect(c*44+(r%2)*22,r*16,40,13)
  }
 } else {
  for(let i=0;i<7500;i++){
   ma.fillStyle=rnd()<.5?'rgba(255,245,225,0.055)':'rgba(38,18,14,0.055)'
   ma.fillRect(rnd()*W,rnd()*H,3+rnd()*5,3+rnd()*5)
  }
 }

 ma.fillStyle=st.inner;ma.fillRect(0,720,W,304)
 const drawCornice=(y,h)=>{
  ma.fillStyle=st.trim;ma.fillRect(0,y,W,h)
  ma.fillStyle='rgba(20,16,36,0.28)';ma.fillRect(0,y+h,W,11)
  ha.fillStyle='#efefef';ha.fillRect(0,y,W,h)
  ra.fillStyle='#606060';ra.fillRect(0,y,W,h)
 }
 drawCornice(0,26);drawCornice(250,18);drawCornice(484,18);drawCornice(710,24)
 for(const px of [0,W-20]){
  ma.fillStyle=st.trim;ma.fillRect(px,0,20,H)
  ha.fillStyle='#dcdcdc';ha.fillRect(px,0,20,H)
  ra.fillStyle='#6c6c6c';ra.fillRect(px,0,20,H)
 }

 const floors=[{y:58,h:158},{y:292,h:162},{y:524,h:158}]
 for(let fi=0;fi<floors.length;fi++){
  const {y,h}=floors[fi]
  for(let wi=0;wi<3;wi++){
   const cx=86+wi*170,ww=78
   for(const s of [-1,1]){
    const sx=s<0?cx-ww/2-30:cx+ww/2+2
    ma.fillStyle=st.shutter;ma.fillRect(sx,y+26,28,h-26)
    ha.fillStyle='#c4c4c4';ha.fillRect(sx,y+26,28,h-26)
    ra.fillStyle='#727272';ra.fillRect(sx,y+26,28,h-26)
    ma.fillStyle='rgba(0,0,0,0.3)'
    for(let ly=y+32;ly<y+h-6;ly+=10)ma.fillRect(sx+3,ly,22,4)
   }
   ma.fillStyle=st.trim
   ma.beginPath();ma.arc(cx,y+ww/2,ww/2+8,pi,0);ma.lineTo(cx+ww/2+8,y+h+4);ma.lineTo(cx-ww/2-8,y+h+4);ma.closePath();ma.fill()
   ha.fillStyle='#eaeaea'
   ma.beginPath();ma.arc(cx,y+ww/2,ww/2+8,pi,0);ma.lineTo(cx+ww/2+8,y+h+4);ma.lineTo(cx-ww/2-8,y+h+4);ma.closePath();ma.fill()
   ra.fillStyle='#5c5c5c';ra.fillRect(cx-ww/2-8,y,ww+16,h+4)

   const lit=(fi===2&&wi===1)||rnd()<.34
   const gg=ma.createLinearGradient(cx-ww/2,y,cx+ww/2,y+h)
   if(lit){gg.addColorStop(0,'#fff3be');gg.addColorStop(.55,'#ffba4e');gg.addColorStop(1,'#bd6f28')}
   else{gg.addColorStop(0,'#1950a4');gg.addColorStop(.38,'#56c4ff');gg.addColorStop(.68,'#183d70');gg.addColorStop(1,'#10203c')}
   ma.fillStyle=gg
   ma.beginPath();ma.arc(cx,y+ww/2,ww/2-1,pi,0);ma.lineTo(cx+ww/2-1,y+h-2);ma.lineTo(cx-ww/2+1,y+h-2);ma.closePath();ma.fill()
   ma.fillStyle='rgba(255,255,255,0.32)'
   ma.beginPath();ma.moveTo(cx-ww/2+6,y+h*.62);ma.lineTo(cx+ww/2-8,y+h*.18);ma.lineTo(cx+ww/2-4,y+h*.34);ma.lineTo(cx-ww/2+14,y+h*.76);ma.closePath();ma.fill()
   ha.fillStyle='#202020'
   ha.beginPath();ha.arc(cx,y+ww/2,ww/2-1,pi,0);ha.lineTo(cx+ww/2-1,y+h-2);ha.lineTo(cx-ww/2+1,y+h-2);ha.closePath();ha.fill()
   ra.fillStyle='#0e0e0e'
   ra.beginPath();ha.arc(cx,y+ww/2,ww/2-1,pi,0);ha.lineTo(cx+ww/2-1,y+h-2);ha.lineTo(cx-ww/2+1,y+h-2);ra.closePath();ra.fill()
   if(lit){
    ea.fillStyle='#784812'
    ea.beginPath();ea.arc(cx,y+ww/2,ww/2-2,pi,0);ea.lineTo(cx+ww/2-2,y+h-4);ea.lineTo(cx-ww/2+2,y+h-4);ea.closePath();ea.fill()
   }
   ma.fillStyle=st.trim;ma.fillRect(cx-3,y+6,6,h-8);ma.fillRect(cx-ww/2,y+h*.48,ww,6);ma.fillRect(cx-ww/2,y+h*.76,ww,5)
   ma.fillStyle=st.trim;ma.fillRect(cx-ww/2-12,y+h,ww+24,14)
   if(fi>=1&&(wi+styleIdx)%2===0){
    ma.fillStyle='#267a34'
    for(let k=-2;k<=2;k++){ma.beginPath();ma.arc(cx+k*15,y+h-2,11,0,pi*2);ma.fill()}
    for(let k=-2;k<=2;k++){
     ma.fillStyle=k%2?'#ff3e64':'#ffd22c'
     ma.beginPath();ma.arc(cx+k*14+(rnd()-.5)*6,y+h-5+(rnd()-.5)*4,5.5,0,pi*2);ma.fill()
    }
   }
  }
 }

 // Piano terra: 2 ampie arcate con insegna italiana & vetrine calde emissive!
 for(let wi=0;wi<2;wi++){
  const cx=128+wi*256,aw=156,ay=756
  ma.fillStyle=st.trim
  ma.beginPath();ma.arc(cx,ay+aw/2,aw/2+14,pi,0);ma.lineTo(cx+aw/2+14,1024);ma.lineTo(cx-aw/2-14,1024);ma.closePath();ma.fill()
  ha.fillStyle='#dcdcdc'
  ma.beginPath();ma.arc(cx,ay+aw/2,aw/2+14,pi,0);ma.lineTo(cx+aw/2+14,1024);ma.lineTo(cx-aw/2-14,1024);ma.closePath();ma.fill()
  const sg=ma.createRadialGradient(cx,ay+120,10,cx,ay+140,126)
  sg.addColorStop(0,'#fff5cc');sg.addColorStop(.48,st.shop);sg.addColorStop(1,'#562a16')
  ma.fillStyle=sg
  ma.beginPath();ma.arc(cx,ay+aw/2,aw/2,pi,0);ma.lineTo(cx+aw/2,1024);ma.lineTo(cx-aw/2,1024);ma.closePath();ma.fill()
  // Interno negozio realistico: soffitto caldo, lampade a sospensione, bancone scuro
  ma.fillStyle='rgba(44,24,18,0.34)';ma.fillRect(cx-aw/2+12,ay+120,aw-24,42)
  ma.fillStyle='rgba(36,20,16,0.52)';ma.fillRect(cx-aw/2+6,920,aw-12,38)
  for(const lx of [cx-34,cx+34]){
   ma.strokeStyle='rgba(30,18,14,0.55)';ma.lineWidth=3
   ma.beginPath();ma.moveTo(lx,ay+90);ma.lineTo(lx,ay+126);ma.stroke()
   ma.fillStyle='#fff6c8';ma.beginPath();ma.arc(lx,ay+128,8,0,pi*2);ma.fill()
  }
  // Legno negozio + insegna
  ma.fillStyle='#5c311b';ma.fillRect(cx-aw/2,956,aw,68)
  ma.fillStyle='#462413';ma.fillRect(cx-5,ay+aw/2,10,268)
  ea.fillStyle='#6e4014'
  ea.beginPath();ea.arc(cx,ay+aw/2,aw/2-6,pi,0);ea.lineTo(cx+aw/2-6,950);ea.lineTo(cx-aw/2+6,950);ea.closePath();ea.fill()
  ra.fillStyle='#141414';ra.fillRect(cx-aw/2+4,ay+40,aw-8,160)
  // Insegna elegante sopra la tenda
  if(wi===0){
   ma.fillStyle='#182238';ma.fillRect(cx-64,ay+48,128,22)
   ma.fillStyle='#ffe266';ma.font='bold 15px Arial';ma.textAlign='center';ma.textBaseline='middle'
   ma.fillText(st.sign,cx,ay+59,120)
   ea.fillStyle='#8c6f20';ea.fillRect(cx-62,ay+50,124,18)
  }
  // Tenda a righe
  const ty=ay+72,th=38
  for(let s=0;s<8;s++){
   ma.fillStyle=s%2?'#fffaf0':st.awning
   ma.fillRect(cx-aw/2+s*(aw/8),ty,aw/8+1,th)
   ma.beginPath();ma.arc(cx-aw/2+(s+.5)*(aw/8),ty+th,aw/16,0,pi);ma.fill()
  }
  ha.fillStyle='#ffffff';ha.fillRect(cx-aw/2,ty,aw,th)
  ma.fillStyle='#fff9cf';ma.beginPath();ma.arc(cx,ay+34,11,0,pi*2);ma.fill()
  ea.fillStyle='#ffda75';ea.beginPath();ma.arc(cx,ay+34,14,0,pi*2);ea.fill()
 }

 return {
  map:toTex(mc,{srgb:true,aniso:8}),
  normalMap:normalFromHeight(hc,1.8),
  roughnessMap:toTex(rc,{srgb:false,aniso:4}),
  emissiveMap:toTex(ec,{srgb:true,aniso:4})
 }
}

export function createBannerTexture(text,bg='#0a4ed4',fg='#fffef0',accent='#ffdd1f'){
 const [c,a]=mkCanvas(512,96)
 a.fillStyle=bg;a.fillRect(0,0,512,96)
 a.fillStyle=accent
 for(let r=0;r<4;r++)for(let col=0;col<3;col++)if((r+col)%2===0)a.fillRect(col*24,r*24,24,24)
 a.fillStyle=accent;a.fillRect(0,0,512,6);a.fillRect(0,90,512,6)
 a.fillStyle=fg;a.font='italic 900 48px Arial';a.textAlign='center';a.textBaseline='middle'
 a.fillText(text,290,50,396)
 return toTex(c,{srgb:true,repeat:false,aniso:8})
}

export function createCloudTexture(mood='golden'){
 reseed(8831)
 const [c,a]=mkCanvas(512,256)
 // Cumulo a strati larghi e morbidi con base piatta in ombra e cresta illuminata
 const baseCol=mood==='twilight'?'rgba(116,96,152,0.58)':mood==='golden'?'rgba(226,184,162,0.62)':'rgba(196,222,248,0.62)'
 const midCol=mood==='twilight'?'rgba(218,148,142,0.66)':mood==='golden'?'rgba(255,228,198,0.78)':'rgba(242,250,255,0.82)'
 const topCol=mood==='twilight'?'rgba(255,204,162,0.78)':mood==='golden'?'rgba(255,250,236,0.92)':'rgba(255,255,255,0.95)'
 a.filter='blur(6px)'
 // Ombra piatta inferiore
 a.fillStyle=baseCol
 for(let i=0;i<7;i++){
  const x=96+i*54+(rnd()-0.5)*16,y=156+(rnd()-0.5)*10
  a.beginPath();a.ellipse(x,y,58+rnd()*24,22+rnd()*10,0,0,pi*2);a.fill()
 }
 // Corpo soffice centrale
 a.fillStyle=midCol
 for(let i=0;i<8;i++){
  const t=i/7,arch=Math.sin(t*pi)
  const x=86+t*340+(rnd()-0.5)*18,y=136-arch*32+(rnd()-0.5)*12
  a.beginPath();a.ellipse(x,y,46+arch*28+rnd()*12,28+arch*22+rnd()*10,0,0,pi*2);a.fill()
 }
 // Creste illuminate dal sole
 a.fillStyle=topCol
 for(let i=0;i<6;i++){
  const t=0.14+i*0.14,arch=Math.sin(t*pi)
  const x=82+t*348+(rnd()-0.5)*12,y=118-arch*38+(rnd()-0.5)*8
  a.beginPath();a.ellipse(x,y,38+arch*24,22+arch*18,0,0,pi*2);a.fill()
 }
 a.filter='none'
 return toTex(c,{srgb:true,repeat:false,aniso:2})
}
