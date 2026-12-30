// EFFETTI: un solo InstancedBuffer di particelle simulate nel vertex shader (si scrive solo alla nascita),
// uno "live" riscritto ogni fotogramma (bagliori, stelle, ombre), fiamme e segni di gomma istanziati.
// Nessuna Mesh creata durante la gara. Ordine nel ciclo: items.update, kart(c,dt) per tutti, poi update(dt,camera).
import * as T from 'three'
const {sin,cos,PI,min,max,random:rnd,floor,hypot}=Math
const rr=(a,b)=>a+(b-a)*rnd()
export const SPR={glow:0,puff:1,star:2,streak:3,flare:4,ring:5,note:6,photo:7,paper:8,shard:9,onion:10,leaf:11,chart:12,bang:13,ball:14,shadow:15}
const N=4096,LIVE=640,SK=1500

function atlas(){
 const S=256,c=document.createElement('canvas');c.width=c.height=S*4;const a=c.getContext('2d')
 const cell=(i,f)=>{a.save();a.beginPath();a.rect((i%4)*S,floor(i/4)*S,S,S);a.clip();a.translate((i%4+.5)*S,(floor(i/4)+.5)*S);f(a);a.restore()}
 const radial=(stops,r=116)=>{const g=a.createRadialGradient(0,0,0,0,0,r);for(const [t,k] of stops)g.addColorStop(t,k);a.fillStyle=g;a.fillRect(-128,-128,256,256)}
 const star=(r,q,n=5,o=-PI/2)=>{a.beginPath();for(let i=0;i<n*2;i++){const t=o+i*PI/n,k=i%2?r*q:r;a.lineTo(cos(t)*k,sin(t)*k)}a.closePath()}
 // nei bagliori il canale colore = quanto e' bianco il cuore
 cell(0,()=>radial([[0,'rgba(255,255,255,1)'],[.16,'rgba(240,240,240,.95)'],[.34,'rgba(90,90,90,.6)'],[.62,'rgba(0,0,0,.2)'],[1,'rgba(0,0,0,0)']]))
 cell(1,()=>{ // sbuffo tondo: lobi con luce dall'alto
  for(const [x,y,r] of [[0,0,74],[-40,18,48],[42,14,50],[-24,-32,48],[30,-34,46],[4,40,46]]){const g=a.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(215,215,215,.95)');g.addColorStop(.62,'rgba(205,205,205,.72)');g.addColorStop(1,'rgba(200,200,200,0)');a.fillStyle=g;a.beginPath();a.arc(x,y,r,0,7);a.fill()}
  a.globalCompositeOperation='source-atop';const g=a.createLinearGradient(0,-90,0,90);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.5,'rgba(236,232,228,.45)');g.addColorStop(1,'rgba(150,140,140,.62)');a.fillStyle=g;a.fillRect(-128,-128,256,256)})
 cell(2,()=>{ // stella dorata bombata: facce chiare e scure
  a.lineJoin='round';star(88,.5);a.lineWidth=26;a.strokeStyle='#e8920a';a.stroke();a.fillStyle='#ffd02a';a.fill();a.lineWidth=13;a.strokeStyle='#ffc21c';a.stroke()
  for(let i=0;i<10;i++){const t=-PI/2+i*PI/5,u=t+PI/5,k=i%2?47:92,j=i%2?92:47;a.beginPath();a.moveTo(0,0);a.lineTo(cos(t)*k,sin(t)*k);a.lineTo(cos(u)*j,sin(u)*j);a.closePath();a.fillStyle=i%2?'rgba(255,240,130,.85)':'rgba(255,178,18,.6)';a.fill()}
  const g=a.createRadialGradient(-26,-30,0,-26,-30,90);g.addColorStop(0,'rgba(255,255,235,.9)');g.addColorStop(1,'rgba(255,255,200,0)');a.globalCompositeOperation='source-atop';a.fillStyle=g;a.fillRect(-128,-128,256,256)})
 cell(3,()=>{ // scia: testa piena, coda sottile (verso -x)
  for(const [w,k,al] of [[30,0,.35],[19,0,.9],[10,255,1]]){a.fillStyle=`rgba(${k},${k},${k},${al})`;a.beginPath();a.moveTo(-116,0);a.quadraticCurveTo(20,-w,82,-w);a.arc(82,0,w,-PI/2,PI/2);a.quadraticCurveTo(20,w,-116,0);a.fill()}})
 cell(4,()=>{ // lampo a raggi irregolari
  radial([[0,'rgba(255,255,255,1)'],[.2,'rgba(170,170,170,.8)'],[.5,'rgba(0,0,0,.24)'],[1,'rgba(0,0,0,0)']],84)
  for(let i=0;i<9;i++){const t=i*PI*2/9+(i%3)*.17,l=[118,70,96][i%3],w=[.13,.1,.12][i%3],g=a.createRadialGradient(0,0,0,0,0,l);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(150,150,150,.95)');g.addColorStop(1,'rgba(0,0,0,0)');a.fillStyle=g;a.beginPath();a.moveTo(cos(t-w*2.4)*20,sin(t-w*2.4)*20);a.lineTo(cos(t)*l,sin(t)*l);a.lineTo(cos(t+w*2.4)*20,sin(t+w*2.4)*20);a.fill()}})
 cell(5,()=>{const g=a.createRadialGradient(0,0,70,0,0,118);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.6,'rgba(20,20,20,.22)');g.addColorStop(.83,'rgba(190,190,190,.85)');g.addColorStop(.93,'rgba(30,30,30,.4)');g.addColorStop(1,'rgba(0,0,0,0)');a.fillStyle=g;a.fillRect(-128,-128,256,256)})
 cell(6,()=>a.drawImage(noteCanvas(),-118,-58,236,116))
 cell(7,()=>{ // polaroid: pilota venuto con gli occhi chiusi
  a.fillStyle='#fffdf4';a.beginPath();a.roundRect(-92,-112,184,224,7);a.fill();const g=a.createLinearGradient(0,-98,0,58);g.addColorStop(0,'#6fc8f5');g.addColorStop(.6,'#ffe3a8');g.addColorStop(1,'#d99a57');a.fillStyle=g;a.fillRect(-78,-98,156,150)
  a.fillStyle='#e8231c';a.beginPath();a.roundRect(-52,8,104,40,18);a.fill();a.fillStyle='#f3b48c';a.beginPath();a.arc(0,-24,36,0,7);a.fill();a.fillStyle='#3a241c';a.beginPath();a.arc(0,-34,38,PI,0);a.fill()
  a.strokeStyle='#2a1b18';a.lineWidth=6;a.lineCap='round';for(const x of [-15,15]){a.beginPath();a.arc(x,-24,8,.2,PI-.2);a.stroke()}a.beginPath();a.arc(0,-2,9,PI+.3,-.3);a.stroke()})
 cell(8,()=>{a.fillStyle='#fff';a.beginPath();a.roundRect(-92,-54,184,108,22);a.fill();a.fillStyle='rgba(190,190,190,.7)';a.fillRect(-92,20,184,34)})
 cell(9,()=>{a.fillStyle='rgba(225,225,225,.75)';a.beginPath();a.moveTo(-70,84);a.lineTo(-22,-96);a.lineTo(88,40);a.closePath();a.lineJoin='round';a.lineWidth=16;a.strokeStyle='#fff';a.stroke();a.fill();a.fillStyle='rgba(255,255,255,.9)';a.beginPath();a.moveTo(-40,60);a.lineTo(-14,-56);a.lineTo(10,-26);a.closePath();a.fill()})
 cell(10,()=>{const g=a.createRadialGradient(-28,-20,6,0,14,96);g.addColorStop(0,'#fff');g.addColorStop(.55,'#f6efd2');g.addColorStop(1,'#c9ba7c');a.fillStyle=g;a.beginPath();a.arc(0,18,84,0,7);a.fill();a.beginPath();a.moveTo(-50,-46);a.quadraticCurveTo(-12,-70,0,-112);a.quadraticCurveTo(12,-70,50,-46);a.fill()
  a.strokeStyle='rgba(150,140,80,.42)';a.lineWidth=5;for(const k of [-46,-18,18,46]){a.beginPath();a.moveTo(k*.12,-92);a.quadraticCurveTo(k*1.7,14,k*.3,100);a.stroke()}})
 cell(11,()=>{a.fillStyle='#3fae3a';a.beginPath();a.moveTo(-104,0);a.quadraticCurveTo(-20,-78,104,0);a.quadraticCurveTo(-20,78,-104,0);a.fill();a.strokeStyle='#b8e88a';a.lineWidth=7;a.beginPath();a.moveTo(-96,0);a.lineTo(84,0);a.stroke()})
 cell(12,()=>{a.fillStyle='#fff';a.beginPath();a.roundRect(-9,-112,18,224,9);a.fill();a.beginPath();a.roundRect(-42,-70,84,140,20);a.fill();a.fillStyle='rgba(200,200,200,.55)';a.beginPath();a.roundRect(10,-66,28,132,14);a.fill()})
 cell(13,()=>{a.font='900 200px "Arial Black",Arial';a.textAlign='center';a.textBaseline='middle';a.lineJoin='round';a.lineWidth=30;a.strokeStyle='#23180f';a.strokeText('?!',0,12,180);a.fillStyle='#fff';a.fillText('?!',0,12,180)})
 cell(14,()=>{const g=a.createRadialGradient(-34,-38,4,0,0,108);g.addColorStop(0,'#fff');g.addColorStop(.3,'#eee');g.addColorStop(.85,'#aaa');g.addColorStop(1,'#888');a.fillStyle=g;a.beginPath();a.arc(0,0,106,0,7);a.fill()})
 cell(15,()=>radial([[0,'rgba(255,255,255,.95)'],[.45,'rgba(255,255,255,.72)'],[.8,'rgba(255,255,255,.18)'],[1,'rgba(255,255,255,0)']]))
 const t=new T.CanvasTexture(c);t.premultiplyAlpha=true;t.colorSpace=T.NoColorSpace;t.anisotropy=8;return t
}
// banconota inventata "80 SS" (nessuna valuta reale): usata anche da item-models.js
let noteC
export function noteCanvas(){
 if(noteC)return noteC
 const c=noteC=document.createElement('canvas');c.width=512;c.height=252;const a=c.getContext('2d')
 a.beginPath();a.roundRect(2,2,508,248,18);a.clip()
 const g=a.createLinearGradient(0,0,512,252);g.addColorStop(0,'#8fe0a4');g.addColorStop(.5,'#e9f7c8');g.addColorStop(1,'#63c48b');a.fillStyle=g;a.fillRect(0,0,512,252)
 a.strokeStyle='rgba(24,120,78,.34)';a.lineWidth=1.6;for(let i=0;i<44;i++){a.beginPath();for(let x=0;x<=512;x+=8)a.lineTo(x,i*8-46+22*sin(x*.02+i*.32));a.stroke()}
 a.strokeStyle='#147046';a.lineWidth=11;a.beginPath();a.roundRect(13,13,486,226,14);a.stroke();a.lineWidth=2.5;a.beginPath();a.roundRect(25,25,462,202,9);a.stroke()
 a.fillStyle='#f3ffdc';a.lineWidth=7;a.beginPath();a.ellipse(256,126,82,88,0,0,7);a.fill();a.stroke()
 // calice al posto del ritratto
 a.save();a.translate(256,130);a.lineCap='round';a.fillStyle='#ff8a1c';a.beginPath();a.moveTo(-46,-28);a.quadraticCurveTo(-40,24,0,26);a.quadraticCurveTo(40,24,46,-28);a.fill();a.beginPath();a.moveTo(-40,-58);a.quadraticCurveTo(-54,22,0,26);a.quadraticCurveTo(54,22,40,-58);a.moveTo(0,26);a.lineTo(0,60);a.moveTo(-26,62);a.lineTo(26,62);a.stroke();a.fillStyle='#ffd02a';a.beginPath();a.arc(40,-50,18,0,7);a.fill();a.stroke();a.restore()
 a.fillStyle='#0f5c39';a.font='900 94px "Arial Black",Arial';a.textAlign='center';a.textBaseline='middle';a.fillText('80',100,112,120);a.fillText('SS',412,112,120)
 a.font='900 25px Arial';a.fillText('BANCA DEL RESTO',100,192,132);a.fillText('VALE UNO SPRITZ',412,192,132)
 return c
}

const VERT=`
attribute vec4 aP,aV,aC,aS,aK,aF;uniform float uT;uniform vec3 uCam;varying vec2 vUv;varying vec4 vC;varying vec2 vX;
void main(){
 float t=uT-aP.w,k=t/aV.w;vUv=vec2(0.);vC=vec4(0.);vX=vec2(0.);
 if(aF.w==3.)k=0.;
 if(t<0.||k>=1.||aV.w<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
 if(aF.w==3.)t=0.;
 float g=aK.x,dr=max(aK.y,.001),e=(1.-exp(-dr*t))/dr;vec3 p=aP.xyz,v=aV.xyz;
 if(aF.y>-900.){
  p.xz+=v.xz*e;float y=max(p.y-aF.y,0.),vy=v.y,q=t;
  for(int i=0;i<5;i++){float w=sqrt(vy*vy+2.*g*y),th=(vy+w)/g;if(q<th)break;q-=th;vy=w*.52;y=0.;}
  p.y=aF.y+max(0.,y+vy*q-.5*g*q*q);v.y=vy-g*q;v.xz*=exp(-dr*t);
 }else{p+=v*e;p.y-=g*(t-e)/dr;v*=exp(-dr*t);v.y-=g*e;}
 float s=mix(aS.x,aS.y,1.-(1.-k)*(1.-k)),rot=aF.z+aK.z*t;vec2 c=position.xy,cu=c;
 if(aF.w==1.)vC.a=min(1.,k*9.)*pow(1.-k,1.4);else if(aF.w==2.)vC.a=(.55+.45*sin(t*30.+aF.z*9.))*(1.-k*k);else if(aF.w==3.)vC.a=1.;else vC.a=1.-smoothstep(.55,1.,k);
 vC.a*=aC.a;vC.rgb=aC.rgb;float sh=1.;vec4 m;
 if(aF.x<.5){m=viewMatrix*vec4(p,1.);float a=cos(rot),b=sin(rot);m.xy+=mat2(a,b,-b,a)*c*s;}
 else if(aF.x<1.5){
  m=viewMatrix*vec4(p,1.);vec3 d=(viewMatrix*vec4(v-uCam,0.)).xyz;float l=length(d.xy)+1e-4;vec2 u=d.xy/l;
  float len=s*.9+min(l*aK.w,s*3.2);m.xy+=u*(c.x*len-len*.5+s*.4)+vec2(-u.y,u.x)*c.y*s*1.15;}
 else if(aF.x<2.5){
  float a=cos(rot),b=sin(rot),q=rot*.61+aF.z*3.,f=cos(q),h=sin(q);vec3 o=vec3(c.x,c.y,0.)*s;
  o=vec3(o.x,o.y*a,o.y*b);o=vec3(o.x*f+o.z*h,o.y,-o.x*h+o.z*f);vec3 n=vec3(a*h,-b,a*f);if(dot(n,cameraPosition-p)<0.)cu.x=-cu.x;sh=.72+.42*abs(dot(normalize(n+vec3(.001)),vec3(.35,.8,.48)));
  m=viewMatrix*vec4(p+o,1.);}
 else{float a=cos(rot),b=sin(rot);vec2 o=mat2(a,b,-b,a)*vec2(c.x,c.y*aK.w)*s;m=viewMatrix*vec4(p+vec3(o.x,0.,-o.y),1.);}
 vUv=(vec2(mod(aS.z,4.),3.-floor(aS.z/4.))+.5+cu*.96)/4.;
 if(aF.w!=3.)vC.a*=smoothstep(.9,2.6,-m.z);vX=vec2(aS.w,sh);gl_Position=projectionMatrix*m;
 if(aF.x<.5){vec4 q=projectionMatrix*vec4(m.xy,min(m.z+s*aK.w,-.3),1.);gl_Position.z=q.z/q.w*gl_Position.w;} // niente taglio netto contro l'asfalto
}`
const FRAG=`
uniform sampler2D tex;varying vec2 vUv;varying vec4 vC;varying vec2 vX;
void main(){
 vec4 x=texture2D(tex,vUv);float a=x.a*vC.a;if(a<.004)discard;
 vec3 q=x.rgb/max(x.a,.002),c=vX.x>.001?mix(vC.rgb,vec3(1.25),q.r*q.r):pow(q,vec3(2.2))*vC.rgb*vX.y;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 gl_FragColor=vec4(gl_FragColor.rgb*a,a*(1.-vX.x));
}`
const names=['aP','aV','aC','aS','aK','aF']
const col=new Map(),C=k=>{if(Array.isArray(k))return k;if(!col.has(k)){const c=new T.Color(k);col.set(k,[c.r,c.g,c.b])}return col.get(k)}
export const TIERS=[null,
 {core:'#8fd8ff',main:'#1e7bff',deep:'#0a3dff'},
 {core:'#ffe08a',main:'#ff8a12',deep:'#ff4a00'},
 {core:'#ffb0ff',main:'#c02bff',deep:'#7a12ff'}]
const PAPER=['#ff3b30','#ffd21f','#1fc95f','#1e7bff','#ff7ac6','#ffffff']
const GLASS=['#8fe4ff','#ff9ee6','#ffe58a','#a8ffcb','#b9a8ff']
export const hue=h=>{const f=n=>{const k=(n+h*6)%6;return max(0,min(1,min(k,4-k)))};return [f(5)**2*1.3+.03,f(3)**2*1.3+.03,f(1)**2*1.3+.03]}

export function createFX(scene){
 const quad=new T.PlaneGeometry(1,1),uT={value:0},uCam={value:new T.Vector3()},root=new T.Group();root.name='fx';scene.add(root)
 const premul={transparent:true,depthWrite:false,toneMapped:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}
 const material=new T.ShaderMaterial({uniforms:{uT,uCam,tex:{value:atlas()}},vertexShader:VERT,fragmentShader:FRAG,side:T.DoubleSide,...premul})
 function pool(n,order){
  const g=new T.InstancedBufferGeometry();g.index=quad.index;g.setAttribute('position',quad.attributes.position)
  const A={};for(const k of names){A[k]=new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage);g.setAttribute(k,A[k])}
  g.instanceCount=n;const m=new T.Mesh(g,material);m.frustumCulled=false;m.renderOrder=order;root.add(m);return {A,g,m,at:0,lo:1e9,hi:-1}
 }
 const parts=pool(N,20),live=pool(LIVE,21);live.g.instanceCount=0
 let time=1,states=new WeakMap(),pending=false,quiet=1
 function put(P,i,x,y,z,birth,vx,vy,vz,life,c,al,s0,s1,type,add,g,drag,spin,stretch,mode,floorY,rot,fade){
  const {aP,aV,aC,aS,aK,aF}=P.A,s=(b,p,q,r,w)=>{const a=b.array;a[i]=p;a[i+1]=q;a[i+2]=r;a[i+3]=w};i*=4
  s(aP,x,y,z,birth);s(aV,vx,vy,vz,life);s(aC,c[0],c[1],c[2],al);s(aS,s0,s1,type,add);s(aK,g,drag,spin,stretch);s(aF,mode,floorY,rot,fade)
 }
 // particella: vive da sola. mode 0 verso camera, 1 scia, 2 foglietto che svolazza, 3 a terra
 function spawn(type,x,y,z,o={}){
  const i=parts.at;parts.at=(i+1)%N;parts.lo=min(parts.lo,i);parts.hi=max(parts.hi,i)
  put(parts,i,x,y,z,time+(o.delay||0),o.vx||0,o.vy||0,o.vz||0,o.life||.5,C(o.color||'#ffffff'),o.alpha??1,o.size||.3,o.size1??o.size??.3,SPR[type],o.add||0,o.g||0,o.drag||0,o.spin||0,o.stretch??(o.mode===3?1:o.mode?.05:.5),o.mode||0,o.floor??-999,o.rot??rnd()*6.28,o.fade||0)
 }
 // sprite di questo fotogramma soltanto
 function sprite(type,x,y,z,size,color='#ffffff',o={}){
  if(live.at<LIVE)put(live,live.at++,x,y,z,0,0,0,0,1,C(color),o.alpha??1,size,size,SPR[type],o.add||0,0,0,0,o.flat?o.aspect??1:o.bias??.42,o.flat?3:0,-999,o.rot||0,3)
 }

 // ---- fiamme ----
 const FL=72,fg=new T.CylinderGeometry(1,1,1,20,18,true);fg.translate(0,.5,0)
 const fI=new T.InstancedBufferAttribute(new Float32Array(FL*4),4).setUsage(T.DynamicDrawUsage);fg.setAttribute('aI',fI)
 const fire=new T.InstancedMesh(fg,new T.ShaderMaterial({uniforms:{uT},...premul,
  vertexShader:`attribute vec4 aI;uniform float uT;varying float vY,vF,vG;varying vec4 vI;
  void main(){float y=position.y,ph=aI.y*17.,an=atan(position.z,position.x);vI=aI;vY=y;vG=an;
   float r=(.5+.9*smoothstep(0.,.24,y))*pow(max(0.,1.-y),.72)*1.05+.02,fl=1.+.13*sin(uT*47.+ph)+.09*sin(uT*83.+ph*2.);
   vec3 p=vec3(position.x*r,y*fl,position.z*r);
   p.x+=(sin(uT*31.+y*7.+ph)*.32+sin(uT*53.-y*11.+ph)*.16)*y*y;p.z+=cos(uT*37.+y*8.+ph)*.28*y*y;
   p.xz*=1.+.12*sin(an*5.+uT*40.-y*16.);
   mat3 q=mat3(instanceMatrix);vec3 n=normalize(q*(vec3(position.x,.75,position.z)/vec3(dot(q[0],q[0]),dot(q[1],q[1]),dot(q[2],q[2]))));
   vec4 m=modelViewMatrix*instanceMatrix*vec4(p,1.);vF=abs(dot(normalize(mat3(modelViewMatrix)*n),normalize(-m.xyz)));gl_Position=projectionMatrix*m;}`,
  fragmentShader:`uniform float uT;varying float vY,vF,vG;varying vec4 vI;
  void main(){
   float tongue=.5+.5*sin(vG*4.+sin(vY*9.-uT*26.+vI.y*9.)*1.6),e=smoothstep(.02,.62,vF),heat=vF*1.05-vY*.8+tongue*.13+vI.z;
   vec3 c=mix(vec3(1.,.13,.01),vec3(1.4,.42,.03),smoothstep(.0,.3,heat));c=mix(c,vec3(1.8,1.15,.25),smoothstep(.28,.6,heat));c=mix(c,vec3(1.5,1.75,2.1),smoothstep(.62,.95,heat));
   c=mix(c,vec3(.25,.6,2.2),(1.-smoothstep(.0,.13,vY))*.7);
   float a=e*(1.-smoothstep(.55+tongue*.3,1.,vY))*vI.x;
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
   gl_FragColor=vec4(gl_FragColor.rgb*a,a*vI.w);}`}),FL)
 fire.frustumCulled=false;fire.renderOrder=19;fire.count=0;root.add(fire)
 const M=new T.Matrix4(),Q=new T.Quaternion(),UP=new T.Vector3(0,1,0),D=new T.Vector3(),P=new T.Vector3(),S3=new T.Vector3()
 // getto di fuoco: base (x,y,z), direzione, raggio e lunghezza in metri
 function flame(x,y,z,dx,dy,dz,r,l,alpha=1,seed=0){
  fresh()
  for(const [k,j,h,al,op] of [[1,1,-.22,.82,.5],[.62,.74,.2,.95,.35]]){
   if(fire.count>=FL)return
   Q.setFromUnitVectors(UP,D.set(dx,dy,dz).normalize());M.compose(P.set(x,y,z),Q,S3.set(r*k,l*j,r*k));fire.setMatrixAt(fire.count,M)
   fI.setXYZW(fire.count,al*alpha,seed+k,h,op);fire.count++
  }
 }

 // ---- segni di gomma ----
 const sg=new T.InstancedBufferGeometry();sg.index=quad.index;sg.setAttribute('position',quad.attributes.position);sg.instanceCount=SK
 const [sA,sB,sT]=['aA','aB','aT'].map(k=>{const b=new T.InstancedBufferAttribute(new Float32Array(SK*4),4).setUsage(T.DynamicDrawUsage);sg.setAttribute(k,b);return b})
 const skid=new T.Mesh(sg,new T.ShaderMaterial({uniforms:{uT},transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
  vertexShader:`attribute vec4 aA,aB,aT;uniform float uT;varying vec2 v;varying float vA;
  void main(){float q=position.y+.5,a=mix(aA.w,aB.w,q),w=aT.y*position.x;vec3 p=mix(aA.xyz,aB.xyz,q)+vec3(cos(a)*w,.012,sin(a)*w);
   v=vec2(position.x*2.,q);vA=mix(aT.z,aT.w,q)*(1.-smoothstep(3.5,7.,uT-aT.x))*step(.001,aT.y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec2 v;varying float vA;void main(){float e=1.-smoothstep(.55,1.,abs(v.x)),g=.72+.28*smoothstep(.1,.35,abs(abs(v.x)-.38));gl_FragColor=vec4(vec3(.035,.028,.03),e*g*vA);
  #include <colorspace_fragment>
  }`}))
 skid.frustumCulled=false;skid.renderOrder=2;root.add(skid)
 let sAt=0,sLo=1e9,sHi=-1
 function mark(st,j,x,y,z,ang,w,al){
  const o=st.skid[j],l=o?hypot(x-o[0],z-o[2]):9
  if(l<.3)return
  if(l<2.5){const i=sAt;sAt=(i+1)%SK;sLo=min(sLo,i);sHi=max(sHi,i);sA.setXYZW(i,o[0],o[1],o[2],o[3]);sB.setXYZW(i,x,y,z,ang);sT.setXYZW(i,time,w,o[4],al)}
  st.skid[j]=[x,y,z,ang,l<2.5?al:0]
 }

 // ---- guscio (pizza, fantasma) ----
 const SH=16,shg=new T.SphereGeometry(1,40,28),shI=new T.InstancedBufferAttribute(new Float32Array(SH*4),4).setUsage(T.DynamicDrawUsage);shg.setAttribute('aI',shI)
 const shell=new T.InstancedMesh(shg,new T.ShaderMaterial({uniforms:{uT},...premul,
  vertexShader:`attribute vec4 aI;varying vec3 vN,vV,vP;varying vec4 vI;void main(){vI=aI;vP=position;vec4 m=modelViewMatrix*instanceMatrix*vec4(position,1.);vN=mat3(modelViewMatrix)*mat3(instanceMatrix)*normal;vV=-m.xyz;gl_Position=projectionMatrix*m;}`,
  fragmentShader:`uniform float uT;varying vec3 vN,vV,vP;varying vec4 vI;
  vec3 hue(float h){return clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);}
  void main(){float f=1.-abs(dot(normalize(vN),normalize(vV))),r=pow(f,2.3)*(1.-smoothstep(.9,1.,f)*.75),sw=pow(.5+.5*sin(vP.y*7.+vP.x*3.-uT*11.),6.);
   vec3 c=mix(vI.rgb,hue(vP.y*.45+vP.x*.25-uT*.9)*1.5+.12,vI.a);float a=(r*.95+sw*.12*(.3+f))*smoothstep(-.85,-.3,vP.y);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
   gl_FragColor=vec4(gl_FragColor.rgb*a,a*.45);}`}),SH)
 shell.frustumCulled=false;shell.renderOrder=22;shell.count=0;root.add(shell)
 function bubble(x,y,z,yaw,sx,sy,sz,color,rainbow){
  fresh();if(shell.count>=SH)return
  M.compose(P.set(x,y,z),Q.setFromAxisAngle(UP,-yaw),S3.set(sx,sy,sz));shell.setMatrixAt(shell.count,M);const k=C(color);shI.setXYZW(shell.count,k[0],k[1],k[2],rainbow);shell.count++
 }
 // ---- bordo arcobaleno (pizza) o lime (fantasma) sopra kart e pilota: la texture sotto resta leggibile ----
 const rimM=m=>new T.ShaderMaterial({uniforms:{uT,m:{value:m}},...premul,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
  vertexShader:`#include <common>
   #include <skinning_pars_vertex>
   varying vec3 n,v,p;void main(){
   #include <beginnormal_vertex>
   #include <skinbase_vertex>
   #include <skinnormal_vertex>
   #include <begin_vertex>
   #include <skinning_vertex>
   vec4 w=modelViewMatrix*vec4(transformed,1.);n=normalMatrix*objectNormal;v=-w.xyz;p=(modelMatrix*vec4(transformed,1.)).xyz;gl_Position=projectionMatrix*w;}`,
  fragmentShader:`uniform float uT,m;varying vec3 n,v,p;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.3),h=p.y*.55-uT*1.5,b=pow(.5+.5*sin(p.y*5.-uT*13.),5.);
   vec3 c=mix(clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.)*1.35+.1,vec3(.45,1.3,.12),m);float a=min(.78,f*.95+b*.14+.03)*mix(1.,.8,m);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
   gl_FragColor=vec4(gl_FragColor.rgb*a,a*.4);}`})
 const rims=[rimM(0),rimM(1)],coats=new WeakMap()
 function coat(c,i){ // i: 0 pizza, 1 fantasma, -1 niente
  let l=coats.get(c)
  if(!l){if(i<0||!c.racer)return;let k=null;scene.traverse(o=>{if(!k&&o.name==='kart-'+c.racer.id){o.getWorldPosition(P);if(hypot(P.x-c.x,P.z-c.z)<4)k=o}});if(!k)return
   l=[];const src=[];k.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.visible&&!o.material.transparent&&!o.material.isMeshBasicMaterial)src.push(o)})
   for(const o of src){const m=o.isSkinnedMesh?new T.SkinnedMesh(o.geometry,rims[0]):new T.Mesh(o.geometry,rims[0]);if(o.isSkinnedMesh){m.bind(o.skeleton,o.bindMatrix);m.frustumCulled=false}m.renderOrder=18;m.castShadow=false;o.add(m);l.push(m)}coats.set(c,l);l.i=0}
  if(l.i===i)return;l.i=i;for(const m of l){m.visible=i>=0;if(i>=0)m.material=rims[i]}
 }
 // la prima fiamma o bolla del fotogramma nuovo svuota quelle vecchie
 const fresh=()=>{if(pending){pending=false;fire.count=shell.count=0}}
 const rate=(st,k,n,dt)=>{st[k]=(st[k]||0)+n*quiet*dt;const i=floor(st[k]);st[k]-=i;return min(i,12)}

 function kart(c,dt){
  let st=states.get(c);if(!st)states.set(c,st={skid:[],tier:0,boost:0,landed:0,shrink:0,kick:1})
  const S=c.shrink>0?.6:1,yaw=c.a+(c.yaw||0),fx=sin(yaw),fz=-cos(yaw),rx=cos(yaw),rz=sin(yaw),v=c.v||0,mx=sin(c.a)*v,mz=-cos(c.a)*v,y=c.y||0,grounded=!(c.air>0)
  const loc=(X,Y,Z)=>[c.x+(rx*X+fx*Z)*S,y+Y*S,c.z+(rz*X+fz*Z)*S],dr=c.drift||{dir:0,tier:0}
  // --- derapata: la firma del gioco
  if(dr.dir&&grounded)for(const side of [dr.dir,-dr.dir]){
   const inner=side===dr.dir,w=loc(side*.7,.07,-.92),t=TIERS[dr.tier]
   if(t){
    const f=(inner?1:.62)*(1+.18*dr.tier),j=.85+.3*rnd()
    sprite('glow',w[0],w[1]+.01,w[2],2.1*f,t.deep,{flat:1,add:.25,alpha:.6})
    sprite('glow',w[0],w[1]+.14,w[2],1.3*f*j,t.main,{add:.4,alpha:.85})
    sprite('flare',w[0],w[1]+.12,w[2],1.35*f*(.6+.65*rnd()),t.main,{add:.3,rot:rnd()*6.28})
    sprite('glow',w[0],w[1]+.1,w[2],.62*f*j,t.core,{add:.15})
    for(let i=rate(st,'sp'+inner,(inner?96:34)+dr.tier*16,dt);i--;){ // scie che rimbalzano
     const out=side*rr(.6,3.4),b=rr(1,7.5),q=rnd()
     spawn('streak',w[0]+rr(-.06,.06),w[1]+.03,w[2]+rr(-.06,.06),{vx:mx*.88-fx*b+rx*out,vy:rr(1.4,5.8),vz:mz*.88-fz*b+rz*out,life:rr(.26,.6),size:(rnd()<.25?rr(.3,.44):rr(.16,.3))*(1+.12*dr.tier),size1:.06,color:q<.3?t.core:q<.75?t.main:t.deep,add:.3,g:19,drag:.8,mode:1,stretch:.055,floor:y+.03})}
    for(let i=rate(st,'bl'+inner,inner?15:5,dt);i--;)                    // gocce di luce tonde
     spawn('glow',w[0],w[1]+.05,w[2],{vx:mx*.8-fx*rr(1,4)+rx*side*rr(.3,2.2),vy:rr(1.5,4),vz:mz*.8-fz*rr(1,4)+rz*side*rr(.3,2.2),life:rr(.3,.6),size:rr(.28,.5),size1:.05,color:t.main,add:.3,g:13,floor:y+.05})
   }else if(inner)for(let i=rate(st,'s0',26,dt);i--;)
    spawn('streak',w[0],w[1],w[2],{vx:mx*.7+rx*side*rr(0,2)-fx*rr(2,5),vy:rr(1,3),vz:mz*.7+rz*side*rr(0,2)-fz*rr(2,5),life:rr(.15,.32),size:.1,size1:.03,color:'#ffe9b0',add:.3,g:18,mode:1,floor:y+.03})
   for(let i=rate(st,'sm'+inner,inner?13:8,dt);i--;)
    spawn('puff',w[0]+rr(-.1,.1),y+.18,w[2]+rr(-.1,.1),{vx:mx*.32-fx*rr(.5,2)+rx*side*rr(.2,1.2),vy:rr(.4,1.1),vz:mz*.32-fz*rr(.5,2)+rz*side*rr(.2,1.2),life:rr(.45,.85),size:rr(.3,.45),size1:rr(1,1.45),color:'#fff4e6',alpha:.5,drag:2.2,spin:rr(-1.4,1.4),fade:1})
  }
  // i kart remoti non emettono eventi fisici: qui li ricaviamo dallo stato
  if(c.remote&&dr.tier>st.tier)burst('tier',loc(dr.dir*.66,.14,-.8),{tier:dr.tier,kart:c})
  st.tier=dr.tier
  // --- segni di gomma
  if(grounded&&(dr.dir||c.spin>0||c.braking&&v>9))[-1,1].forEach((s,j)=>{const w=loc(s*.6,0,-.68);mark(st,j,w[0],y+.012,w[2],yaw,.27*S,c.spin>0?.5:.62)})
  else st.skid.length=0
  // --- turbo
  const boost=c.boost||0,pw=min(1.15,c.boostPower||1)
  if(boost>0){
   const fade=min(1,boost/.22),ex=c.exhausts||[[-.28,.455,-1.22],[.28,.455,-1.22]]
   st.kick=max(st.kick-dt*1.2,1);if(boost>st.boost+.12){st.kick=1.45;burst('boost',loc(0,.45,-1.3),{kart:c})}
   ex.forEach((e,i)=>{
    const w=e.isVector3?loc(e.x,e.y,e.z):loc(...e),k=fade*st.kick*(.72+.42*pw)*S
    flame(w[0]-fx*.02,w[1],w[2]-fz*.02,-fx,.1,-fz,.235*k,1.15*k,min(1,fade*1.4),i+(c.slot||0))
    for(let j=4;j>=0;j--){const q=.1+j*.2*k,z=(.86-j*.13)*k*(.85+.3*rnd()),u=j*.035; // sbuffi di fuoco: tengono il volume anche visti da dietro
     sprite(j%2?'flare':'glow',w[0]-fx*q+rr(-u,u),w[1]+q*.08+rr(-u,u),w[2]-fz*q+rr(-u,u),z*(j%2?1.35:1),['#ffb020','#ff9414','#ff7a10','#ff560a','#ff3a06'][j],{add:.35,alpha:.8*fade,rot:rnd()*6.28})}
    sprite('glow',w[0]-fx*.06,w[1],w[2]-fz*.06,.4*k,'#7ab8ff',{add:.5,alpha:.9})})
   for(let i=rate(st,'em',34,dt);i--;){const w=loc(rr(-.32,.32),rr(.35,.55),-1.7)
    spawn('glow',...w,{vx:mx*.5-fx*rr(1,5)+rr(-.8,.8),vy:rr(-.2,1.6),vz:mz*.5-fz*rr(1,5)+rr(-.8,.8),life:rr(.22,.5),size:rr(.16,.34),size1:.03,color:rnd()<.5?'#ff9a1c':'#ff5a0a',add:.5,drag:1.4})}
   if(grounded)for(let i=rate(st,'bs',9,dt);i--;){const w=loc(rr(-.7,.7),.15,-1)
    spawn('puff',...w,{vx:mx*.2,vy:rr(.3,.9),vz:mz*.2,life:rr(.4,.7),size:.3,size1:1.2,color:'#fff1dc',alpha:.4,drag:2,spin:rr(-1,1),fade:1})}
  }else if(v>2&&c.gas)for(let i=rate(st,'ex',6,dt);i--;){const w=loc(rnd()<.5?-.28:.28,.455,-1.25)
   spawn('puff',...w,{vx:mx*.5-fx,vy:rr(.3,.7),vz:mz*.5-fz,life:.38,size:.12,size1:.42,color:'#f4f0ee',alpha:.3,drag:2,fade:1})}
  st.boost=boost
  if(c.remote&&(c.spin>0||c.launch>0)&&!st.hurt)burst('hit',[c.x,y+.8,c.z],{kart:c})
  st.hurt=c.spin>0||c.launch>0
  if((c.shrink>0)!==(st.shrink>0))burst('smoke',[c.x,y+.5,c.z],{n:9,color:'#e9d8ff',kart:c})
  st.shrink=c.shrink||0
  // --- stelle in testa
  if(c.spin>0||c.launch>0||c.stun>0){
   const h=y+1.75*S,k=time*5.4
   for(let i=0;i<5;i++){const a=k+i*PI*.4,q=.64*S;sprite('star',c.x+cos(a)*q,h+sin(a*2)*.05,c.z+sin(a)*q,(.35+.05*sin(a))*S,'#ffffff',{rot:sin(k+i)*.35})}
   for(let i=rate(st,'tw',9,dt);i--;){const a=rnd()*6.28;spawn('flare',c.x+cos(a)*.62,h+rr(-.1,.2),c.z+sin(a)*.62,{vx:mx*.8,vy:.5,vz:mz*.8,life:.3,size:.26,size1:.04,color:'#ffd84a',add:.4})}
  }
  if(c.spin>0&&grounded)for(let i=rate(st,'sk',16,dt);i--;){const w=loc(rnd()<.5?-.6:.6,.15,-.68);spawn('puff',...w,{vx:mx*.3,vy:.8,vz:mz*.3,life:.7,size:.35,size1:1.3,color:'#fff4e6',alpha:.55,drag:2,spin:rr(-1,1),fade:1})}
  coat(c,c.tram>0?-1:c.star>0&&(c.star>1.4||sin(time*26)>0)?0:c.ghost>0?1:-1)
  // --- pizza: arcobaleno
  if(c.star>0&&!(c.tram>0)){
   const end=c.star<1.4?.45+.55*(sin(time*26)>0):1
   const h=time*1.3
   for(let i=0;i<2;i++)sprite('flare',c.x+fx*.3,y+.75,c.z+fz*.3,(4.4-i*.7)*(1+.07*sin(time*17+i)),hue((h+i*.3)%1),{add:.45,alpha:.5*end,rot:time*(i%2?-1.5:1.1)+i,bias:-.08})
   sprite('glow',c.x+fx*.3,y+.7,c.z+fz*.3,3.7,hue((h+.5)%1),{add:.4,alpha:.42*end,bias:-.08})
   for(let i=0;i<2;i++)sprite('ring',c.x,y+.05,c.z,2.4+1.7*((time*1.6+i*.5)%1),hue((h+i*.5)%1),{flat:1,add:.3,alpha:end*(1-(time*1.6+i*.5)%1)})
   for(let i=0;i<4;i++){const w=loc((i-1.5)*.42,.28,-1.15);sprite('glow',...w,.62,hue(h*1.0+i*.25),{add:.35,alpha:.9*end})}
   for(let i=rate(st,'rt',70,dt);i--;){const u=rnd(),w=loc((u-.5)*1.7,rr(.12,.5),-1.2);spawn('glow',...w,{vx:mx*.35,vy:rr(0,.5),vz:mz*.35,life:rr(.35,.6),size:.46,size1:.08,color:hue(u*.85),add:.3})}
   for(let i=rate(st,'rb',46,dt);i--;){const w=loc(rr(-.8,.8),rr(.15,1.25),rr(-1.3,.4)),f=rnd()<.42
    spawn(f?'star':'glow',...w,{vx:mx*.82+rr(-1.6,1.6),vy:rr(.6,3),vz:mz*.82+rr(-1.6,1.6),life:rr(.4,.85),size:f?rr(.2,.4):rr(.2,.42),size1:.03,color:f?'#ffffff':hue(rnd()),add:f?0:.4,drag:1.2,spin:rr(-6,6)})}
  }
  // --- fantasma: nebbia lime e indaco
  if(c.ghost>0){
   sprite('glow',c.x+fx*.2,y+.6,c.z+fz*.2,3.5+.2*sin(time*6),'#9dff3a',{add:.4,alpha:.5,bias:-.25});sprite('glow',c.x,y+.05,c.z,3.6,'#3a3870',{flat:1,alpha:.7})
   for(let i=0;i<3;i++){const a=time*3.4+i*2.09;sprite('puff',c.x+cos(a)*1.05,y+.35+.2*sin(a*2),c.z+sin(a)*1.05,1.05,i?'#5a588e':'#b9ff6a',{alpha:.62,rot:a})}
   for(let i=rate(st,'gh',34,dt);i--;){const w=loc(rr(-.8,.8),rr(.1,.9),rr(-1.2,.5));spawn('puff',...w,{vx:mx*.85,vy:rr(.2,.9),vz:mz*.85,life:rr(.5,.9),size:.4,size1:1.35,color:rnd()<.35?'#b9ff6a':'#4b4a78',alpha:.42,drag:1.5,spin:rr(-1.5,1.5),fade:1})}
  }
  if(c.blind>0)for(let i=rate(st,'bd',7,dt);i--;)spawn('flare',c.x+rr(-.4,.4),y+rr(1.1,1.6),c.z+rr(-.4,.4),{vx:mx*.9,vz:mz*.9,vy:.6,life:.35,size:.5,size1:.05,color:'#fff6d8',add:.4})
  if(c.drafting&&v>15)for(let i=rate(st,'df',16,dt);i--;){const s=rnd()<.5?-1:1,w=loc(s*rr(.7,1.1),rr(.3,1.2),1.4);spawn('streak',...w,{vx:mx*.15,vz:mz*.15,life:.28,size:.1,color:'#ffffff',alpha:.5,add:.3,mode:1,stretch:.07})}
 }

 // pos=[x,y,z] o Vector3. opts: kart (eredita la velocita'), tier, power, count
 function burst(kind,pos,o={}){
  const [x,y,z]=Array.isArray(pos)?pos:[pos.x,pos.y||0,pos.z],k=o.kart,vx=o.vx??(k?sin(k.a)*(k.v||0):0),vz=o.vz??(k?-cos(k.a)*(k.v||0):0),f0=o.floor??y-.1
  const cloud=(n,type,sp,up,q)=>{for(let i=0;i<n;i++){const a=i/n*6.283+rnd()*.7,s=rr(...sp);spawn(type,x,y,z,{vx:vx*.75+cos(a)*s,vy:rr(...up),vz:vz*.75+sin(a)*s,...q(i,a)})}}
  const puffs=(n,sp,size,size1,color='#fff1dc',alpha=.65)=>cloud(n,'puff',[sp*.4,sp],[.2,1.6],()=>({life:rr(.45,.85),size,size1,color,alpha,drag:2.6,spin:rr(-1,1),fade:1}))
  switch(kind){
  case'tier':{
   const t=TIERS[o.tier||1]
   spawn('flare',x,y+.1,z,{vx,vz,life:.24,size:1.6,size1:3.4,color:t.main,add:.45});spawn('glow',x,y+.1,z,{vx,vz,life:.2,size:1.8,size1:.5,color:t.core,add:.4});spawn('ring',x,y+.1,z,{vx,vz,life:.3,size:.4,size1:2.7,color:t.main,add:.4})
   cloud(22,'streak',[2,6.5],[2,6.5],i=>({life:rr(.3,.6),size:rr(.18,.32),size1:.05,color:i%3?t.main:t.core,add:.3,g:18,mode:1,stretch:.06,floor:f0}));break}
  case'boost':
   spawn('ring',x,y,z,{vx:vx*.85,vz:vz*.85,life:.24,size:.4,size1:1.9,color:'#ffb347',add:.5});spawn('flare',x,y,z,{vx,vz,life:.18,size:2.4,size1:1.2,color:'#ffd27a',add:.6})
   cloud(9,'puff',[.5,2.4],[.3,1.5],()=>({vx:vx*.25+rr(-2,2),vz:vz*.25+rr(-2,2),life:rr(.5,.85),size:.45,size1:1.7,color:'#fff1dc',alpha:.6,drag:2.4,spin:rr(-1,1),fade:1}));break
  case'land':{const n=o.power||.7;cloud(14,'puff',[2+2*n,3+3.4*n],[.2,.9],()=>({life:rr(.45,.8),size:.4,size1:1.3+n*.5,color:'#fbe9cd',alpha:.72,drag:3,spin:rr(-1,1),fade:1}));break}
  case'bump':cloud(6+floor((o.power||.5)*8),'streak',[1,5],[1,4],()=>({life:rr(.2,.4),size:rr(.12,.2),size1:.04,color:'#ffd668',add:.35,g:15,mode:1}));spawn('star',x,y+.1,z,{vx,vy:1.8,vz,life:.45,size:.5,size1:.2,spin:5});break
  case'hit':
   spawn('flare',x,y,z,{vx,vz,life:.2,size:2.2,size1:3.6,color:'#ffe27a',add:.5});spawn('ring',x,y,z,{vx,vz,life:.32,size:.5,size1:3.6,color:'#fff0b0',add:.4})
   cloud(8,'star',[3,5.4],[2,4.6],()=>({life:rr(.55,.9),size:rr(.36,.62),size1:.1,g:9,spin:rr(-7,7)}));puffs(7,2.4,.5,1.5,'#fff6ea');break
  case'trick':
   spawn('ring',x,y,z,{vx,vz,life:.36,size:.5,size1:3,color:'#8fe4ff',add:.45});cloud(14,'flare',[1.5,4],[.5,4],()=>({life:rr(.35,.7),size:rr(.3,.6),size1:.04,color:hue(rnd()),add:.35,g:4,fade:2}))
   cloud(5,'star',[1.5,3.4],[2,4],()=>({life:.7,size:.4,size1:.08,g:7,spin:rr(-7,7)}));break
  case'coin':
   spawn('flare',x,y,z,{vx,vz,vy:1,life:.26,size:1.3,size1:.3,color:'#ffd84a',add:.45});cloud(7,'flare',[.4,1.7],[.8,3.2],()=>({life:rr(.3,.6),size:rr(.26,.44),size1:.03,color:'#ffcf2a',add:.3,g:5,spin:4,fade:2}));break
  case'box':
   spawn('glow',x,y,z,{life:.2,size:2.4,size1:1,color:'#d6f2ff',add:.55});spawn('ring',x,y,z,{life:.26,size:.6,size1:2.1,color:'#9fdcff',alpha:.6,add:.45})
   cloud(24,'shard',[1.5,5],[1,5.5],i=>({life:rr(.5,.95),size:rr(.18,.44),size1:.08,color:GLASS[i%5],alpha:.92,g:12,spin:rr(-14,14),mode:2,floor:f0-.4}))
   cloud(8,'flare',[.5,2],[0,2],()=>({life:rr(.3,.6),size:.4,size1:.05,color:hue(rnd()),add:.35,fade:2}));break
  case'notes':
   cloud(o.count||34,'note',[.6,4.8],[2.5,7.5],()=>({life:rr(1.5,2.9),size:rr(.5,.72),g:2.6,drag:1.7,spin:rr(3,8)*(rnd()<.5?-1:1),mode:2}));spawn('puff',x,y,z,{vx,vz,life:.4,size:.8,size1:2.2,color:'#e6ffe0',alpha:.7,fade:1});break
  case'confetti':cloud(o.count||60,'paper',[.5,5.5],[4,11],i=>({life:rr(1.8,3.4),size:rr(.13,.24),color:PAPER[i%6],g:4.6,drag:1.5,spin:rr(4,13)*(rnd()<.5?-1:1),mode:2}));break
  case'photos':cloud(o.count||9,'photo',[.4,2.6],[1.5,4.4],()=>({life:rr(1.5,2.6),size:.8,g:2.4,drag:1.6,spin:rr(1.6,4)*(rnd()<.5?-1:1),mode:2}));break
  case'flash':
   spawn('glow',x,y,z,{vx,vz,life:.22,size:15,size1:4,color:'#fffbe8',add:.7});spawn('flare',x,y,z,{vx,vz,life:.32,size:9,size1:2.5,color:'#cfe6ff',add:.6,rot:.2});spawn('ring',x,y,z,{vx,vz,life:.4,size:1,size1:11,color:'#ffffff',alpha:.45,add:.6});break
  case'robots':
   cloud(22,'ball',[1.5,5],[2,6],i=>({life:rr(.5,.95),size:rr(.12,.24),size1:.06,color:['#ff7a1a','#ffffff','#4b3df0'][i%3],g:14,floor:f0}));puffs(6,2.2,.5,1.5);break
  case'crash':
   spawn('flare',x,y+.4,z,{life:.26,size:6,size1:9,color:'#ff5a2a',add:.6});for(const [d,s] of [[0,13],[.09,9]])spawn('ring',x,y+.12,z,{delay:d,life:.5,size:1.5,size1:s,color:'#ff8a5a',add:.4,mode:3})
   cloud(26,'puff',[5,11],[.4,2.6],()=>({life:rr(.7,1.3),size:.9,size1:3,color:'#f6dcc4',alpha:.75,drag:3,spin:rr(-1,1),fade:1}))
   cloud(18,'chart',[3,9],[4,10],()=>({life:rr(.8,1.4),size:rr(.45,.85),size1:.2,color:rnd()<.8?'#ff2a2a':'#24c46a',g:17,spin:rr(-9,9),mode:2,floor:y}));break
  case'splash':
   spawn('ring',x,y+.05,z,{vx,vz,life:.45,size:.6,size1:4.6,color:'#8fe0ff',add:.2,mode:3});cloud(30,'ball',[1,4.4],[3,8],i=>({life:rr(.5,.95),size:rr(.12,.34),size1:.05,color:['#3aa8ff','#8fe0ff','#ffffff'][i%3],alpha:.92,g:14,floor:f0}));puffs(8,2.4,.5,1.7,'#dff5ff',.7);break
  case'foam':
   spawn('flare',x,y+.5,z,{life:.22,size:4,size1:7,color:'#fff0b0',add:.6});for(const [d,s] of [[0,9.4],[.08,6.5]])spawn('ring',x,y+.1,z,{delay:d,life:.45,size:1,size1:s,color:'#ffe9a0',add:.35,mode:3})
   cloud(40,'ball',[2,8.5],[3,9.5],i=>({life:rr(.6,1.15),size:rr(.14,.42),size1:.06,color:i%4?'#fffaf0':'#ffd86a',alpha:.95,g:14,floor:y}));cloud(20,'puff',[3,8],[.5,3],()=>({life:rr(.6,1.1),size:.7,size1:2.3,color:'#fffdf4',alpha:.8,drag:3,spin:rr(-1,1),fade:1}));cloud(10,'shard',[2,7],[3,8],i=>({life:rr(.6,1),size:rr(.2,.36),size1:.1,color:i%3?'#1c8a4c':'#ffc93a',g:15,spin:rr(-14,14),mode:2,floor:y}));break
  case'feathers':
   spawn('flare',x,y+.4,z,{life:.26,size:5,size1:8,color:'#7aa8ff',add:.6});for(const [d,s] of [[0,11],[.09,7]])spawn('ring',x,y+.12,z,{delay:d,life:.5,size:1.5,size1:s,color:'#9fc0ff',add:.4,mode:3})
   cloud(18,'puff',[4,9],[.4,2.6],()=>({life:rr(.7,1.2),size:.8,size1:2.6,color:'#e6ecff',alpha:.75,drag:3,spin:rr(-1,1),fade:1}));cloud(34,'paper',[1,6],[3,9],i=>({life:rr(1.4,2.6),size:rr(.18,.34),color:['#a9bbe8','#5b74b8','#ffffff','#2c3566'][i%4],g:3,drag:1.7,spin:rr(3,9)*(rnd()<.5?-1:1),mode:2}));break
  case'smoke':puffs(o.count||o.n||10,2.2,.5,1.6,o.color||'#fff6ea',.75);break
  case'sparkle':cloud(o.count||6,'flare',[.2,1],[.3,1.4],i=>({life:rr(.35,.7),size:rr(.22,.42),size1:.03,color:i%2?'#ffffff':o.color||'#ffe27a',add:.4,spin:3}));break
  case'spritz':cloud(20,'ball',[.6,3],[1.5,5],i=>({life:rr(.4,.8),size:rr(.09,.22),size1:.05,color:i%4?'#ff8412':'#fff1c4',alpha:.95,g:12}));spawn('flare',x,y,z,{vx,vz,life:.24,size:1.6,size1:2.6,color:'#ffb054',add:.45});break
  }
 }
 const last=new T.Vector3();let had=false
 const flush=(bs,lo,hi)=>{for(const b of bs){b.clearUpdateRanges();b.addUpdateRange(lo*4,(hi-lo+1)*4);b.needsUpdate=true}}
 function update(dt,camera){
  if(camera){
   const p=camera.position,u=uCam.value;if(had&&dt>0){const k=min(1,dt*20);u.x+=((p.x-last.x)/dt-u.x)*k;u.z+=((p.z-last.z)/dt-u.z)*k;if(u.length()>70)u.set(0,0,0)}
   last.copy(p);had=true
  }
  if(pending)fresh()
  if(parts.hi>=0){flush(Object.values(parts.A),parts.lo,parts.hi);parts.lo=1e9;parts.hi=-1}
  live.g.instanceCount=live.at;live.m.visible=live.at>0;if(live.at)flush(Object.values(live.A),0,live.at-1);live.at=0
  fire.visible=fire.count>0;if(fire.count)fire.instanceMatrix.needsUpdate=fI.needsUpdate=true
  shell.visible=shell.count>0;if(shell.count)shell.instanceMatrix.needsUpdate=shI.needsUpdate=true
  if(sHi>=0){flush([sA,sB,sT],sLo,sHi);sLo=1e9;sHi=-1}
  uT.value=time;time+=dt;pending=true
 }
 function reset(){
  parts.A.aV.array.fill(0);parts.lo=0;parts.hi=N-1;live.at=0;fire.count=shell.count=0;states=new WeakMap();sT.array.fill(0);sLo=0;sHi=SK-1;had=false;uCam.value.set(0,0,0)
 }
 return {kart,burst,update,reset,spawn,sprite,flame,bubble,set quality(q){quiet=q},get time(){return time}}
}
