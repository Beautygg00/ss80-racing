// STAGE: piattaforma girevole dietro al menu
import * as T from 'three'
import {mat,canvasTexture} from './look.js'
export function buildStage(){
 const g=new T.Group(),tint={value:new T.Color(0x1668e8)},time={value:0},goal=new T.Color(0x1668e8)
 g.add(new T.Mesh(new T.SphereGeometry(30,48,32),new T.ShaderMaterial({side:T.BackSide,uniforms:{t:time,tint},
  vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float t;uniform vec3 tint;varying vec3 dir;
  void main(){vec3 p=normalize(dir);float an=atan(p.x,-p.z),r=length(p.xy);
   float ray=smoothstep(-.02,.02,sin(an*14.+t*.25+p.y*1.5));
   vec2 q=mat2(.8,-.6,.6,.8)*vec2(an*5.,p.y*7.)+vec2(t*.15,-t*.1);float dots=smoothstep(.34,.30,length(fract(q)-.5)*(1.4-p.y));
   vec3 c=mix(tint*.5,mix(tint,vec3(1.),.1),smoothstep(-.35,.75,p.y+.25));
   c+=ray*.05+dots*.045;c=mix(c,vec3(1.),.22*exp(-abs(p.y+.02)*9.));
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`})))
 const top=canvasTexture(1024,1024,(a,w)=>{const c=w/2
  a.fillStyle='#f4f7ff';a.fillRect(0,0,w,w)
  const ring=(r,k)=>{a.fillStyle=k;a.beginPath();a.arc(c,c,r,0,7);a.fill()}
  ring(512,'#17224a');for(let i=0;i<48;i++){a.fillStyle=i%2?'#ffffff':'#17224a';a.beginPath();a.moveTo(c,c);a.arc(c,c,498,i*Math.PI/24,(i+1)*Math.PI/24);a.fill()}
  ring(440,'#ffc21a');ring(424,'#2b6fe0');ring(300,'#3b83f2');ring(292,'#2b6fe0')
  a.save();a.translate(c,c);a.fillStyle='#ffffff30';a.font='italic 900 250px "Arial Black",Impact,Arial';a.textAlign='center';a.textBaseline='middle';a.fillText('SS80',0,16);a.restore()})
 const disc=new T.Group(),lathe=new T.Mesh(new T.LatheGeometry([[0,-.5],[2.0,-.5],[2.16,-.44],[2.2,-.36],[2.2,-.1],[2.17,-.03],[2.1,0]].map(p=>new T.Vector2(...p)),96),mat('paint',{color:0x17224a}))
 const face=new T.Mesh(new T.CircleGeometry(2.11,96),mat('paint',{map:top}));face.rotation.x=-Math.PI/2;face.position.y=.001
 const trim=new T.Mesh(new T.TorusGeometry(2.2,.045,12,128),mat('gold',{color:0xffc33a}));trim.rotation.x=Math.PI/2;trim.position.y=-.1
 for(const o of [lathe,face,trim]){o.receiveShadow=true;disc.add(o)}
 g.add(disc)
 return {group:g,disc,tint:c=>goal.set(c),update(t,dt){time.value=t;tint.value.lerp(goal,1-Math.exp(-dt*7));disc.rotation.y=t*.25}}
}
// PODIO: tre gradini tondi per la premiazione della coppa. spots[i] = [x,altezza] del classificato i+1
export function buildPodium(){
 const g=new T.Group(),spots=[[0,1.35,0],[-4.1,.8,0],[4.1,.45,0]],dark=mat('paint',{color:0x17224a}),R=1.95
 spots.forEach(([x,y],i)=>{
  const metal=mat(i===1?'metal':'gold',{color:[0xffc33a,0xdfe8f5,0xe08a4a][i]}),col=['#ffd60a','#dfe8f5','#f0a065'][i],p=new T.Group();p.position.x=x
  p.add(new T.Mesh(new T.LatheGeometry([[0,-1.6],[R,-1.6],[R,y-.14],[R-.05,y-.05],[R-.14,y],[0,y]].map(q=>new T.Vector2(...q)),72),dark))
  for(const h of [y-.12,-.02]){const t=new T.Mesh(new T.TorusGeometry(R+.01,.055,12,96),metal);t.rotation.x=Math.PI/2;t.position.y=h;p.add(t)}
  const top=new T.Mesh(new T.CircleGeometry(R-.22,64),mat('paint',{color:[0xffc21a,0xb9c9e6,0xe58d4d][i]}));top.rotation.x=-Math.PI/2;top.position.y=y+.004;p.add(top)
  const num=canvasTexture(512,512,(a,w)=>{a.fillStyle='#17224a';a.fillRect(0,0,w,w);a.beginPath();a.arc(256,256,205,0,7);a.fillStyle=col;a.fill();a.lineWidth=16;a.strokeStyle='#fff';a.stroke();a.fillStyle='#17224a';a.font="300px 'SS80 Kart','Arial Black',Arial";a.textAlign='center';a.textBaseline='middle';a.fillText(i+1,250,276)})
  const H=1.5,W=H/R,face=new T.Mesh(new T.CylinderGeometry(R+.012,R+.012,H,24,1,true,-W/2,W),mat('paint',{map:num}));face.position.y=y-.25-H/2;p.add(face)
  for(const o of p.children){o.castShadow=o.receiveShadow=true}
  g.add(p)
 })
 // in verticale i gradini laterali stanno piu' stretti e un passo indietro
 const fit=tall=>[1,2].forEach(i=>{const x=(i===1?-1:1)*(tall?3.3:4.1),z=tall?-2.2:0;spots[i][0]=x;spots[i][2]=z;g.children[i].position.set(x,0,z)})
 return {group:g,spots,fit}
}
