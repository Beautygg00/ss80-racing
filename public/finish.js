import * as T from 'three'

// Height derivatives and packed AO/roughness texture. The maps repeat with UV0.
export function surface(material,source,size,strength,noise){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=size
 const a=canvas.getContext('2d',{willReadFrequently:true})
 a.drawImage(source,0,0,size,size)
 const pixels=a.getImageData(0,0,size,size).data
 const h=new Float32Array(size*size),n=new Uint8Array(size*size*4),arm=n.slice()
 for(let i=0;i<h.length;i++){
  const x=i%size,y=Math.floor(i/size)
  h[i]=(.3*pixels[4*i]+.5*pixels[4*i+1]+.2*pixels[4*i+2])/255+
  noise*(Math.sin(i*277.3)*.06+Math.sin(29*x+Math.cos(14*y))*Math.sin(y*17)*.09)
 }
 const sample=(x,y)=>h[((y+size)%size)*size+(x+size)%size]
 for(let i=0;i<h.length;i++){
  let x=i%size,y=Math.floor(i/size)
  let dx=(sample(x-1,y)-sample(x+1,y))*strength,dy=(sample(x,y+1)-sample(x,y-1))*strength
  let k=127/Math.hypot(dx,dy,1)
  n.set([128+dx*k,128+dy*k,128+k,255],i*4)
  arm.set([Math.min(255,182+110*h[i]),Math.max(92,241-Math.abs(dx+dy)*34-h[i]*43),0,255],i*4)
 }
 const make=arr=>{
  let t=new T.DataTexture(arr,size,size);t.flipY=true;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
  t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;t.anisotropy=4;return t
 }
 material.normalMap=make(n);material.roughnessMap=material.aoMap=make(arm)
 material.roughness=.97;material.aoMapIntensity=.86
}
export function rim(m,skin=false){
 m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float edge=pow(1.0-max(0.,dot(normal,normalize(vViewPosition))),3.5);
   outgoingLight+=edge*vec3(0.42,0.6,0.85)*${skin?'.075':'.38'};
   ${skin?'outgoingLight += diffuseColor.rgb * vec3(0.32,0.105,0.053) * (0.25+edge);':''}
   #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>skin?'head':'clearcoat'
}
// Post-effetti: occlusione leggera, bagliore, curva colore satura, sfocatura radiale in turbo.
export function post(renderer,scene,camera,low){
 const float=renderer.extensions.has('EXT_color_buffer_float')
 const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),samples:low?2:4,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,type:float?T.HalfFloatType:T.UnsignedByteType})
 const view=new T.Scene(),quad=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const u={colorTex:{value:target.texture},depthTex:{value:target.depthTexture},px:{value:new T.Vector2()},near:{value:.25},far:{value:900},boost:{value:0},aspect:{value:1}}
 view.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,
  vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
  varying vec2 coord;uniform sampler2D colorTex,depthTex;uniform vec2 px;uniform float near,far,boost,aspect;
  float dist(vec2 q){float z=texture2D(depthTex,q).r;return near*far/(far-z*(far-near));}
  void main(){
   float d=dist(coord);vec2 o=coord-vec2(.5,.46);
   vec3 base=textureLod(colorTex,coord,0.).rgb;
   // occlusione da contatto, solo vicino
   float ao=0.;
   if(d<40.)for(int i=0;i<10;i++){float a=float(i)*2.39996;vec2 q=coord+vec2(cos(a),sin(a)*aspect)*(.0022+.0016*float(i))*min(1.4,6./d);float g=d-dist(q);ao+=smoothstep(.02,.12,g)*(1.-smoothstep(.2,.9,g));}
   base*=1.-ao*.05;
   if(boost>.01){float r=smoothstep(.16,.75,length(o*vec2(1.,.85)));vec3 s=base;for(int i=1;i<9;i++)s+=textureLod(colorTex,coord-o*float(i)*.0135*boost*r,0.).rgb;base=mix(base,s/9.,min(1.,r*1.6));}
   vec3 b1=textureLod(colorTex,coord,3.).rgb,b2=textureLod(colorTex,coord,5.).rgb;
   vec3 col=base+max(vec3(0.),b1-.92)*.2+max(vec3(0.),b2-.85)*.22;
   col*=1.06-.3*dot(o,o);
   col*=1.1;col=mix(col,col*col*(3.-2.*min(col,vec3(1.))),.1);col=min(col,vec3(.8))+(1.-exp(-max(col-vec3(.8),vec3(0.))*3.2))*.2; // contrasto + spalla morbida
   float l=dot(col,vec3(.2126,.7152,.0722));col=max(vec3(0.),mix(vec3(l),col,1.13));
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`})))
 const size=new T.Vector2()
 const draw=({boost=0,scene:sc=scene,rect}={})=>{ // rect = riquadro in pixel della pagina (schermo diviso)
  renderer.getDrawingBufferSize(size);if(rect){const k=renderer.getPixelRatio();size.set(Math.floor(rect.w*k),Math.floor(rect.h*k))}
  if(target.width!==size.x||target.height!==size.y)target.setSize(size.x,size.y)
  u.px.value.set(1/size.x,1/size.y);u.near.value=camera.near;u.far.value=camera.far;u.boost.value=boost;u.aspect.value=size.x/size.y
  renderer.setRenderTarget(target);renderer.render(sc,camera);renderer.setRenderTarget(null)
  if(rect){const y=innerHeight-rect.y-rect.h;renderer.setViewport(rect.x,y,rect.w,rect.h);renderer.setScissor(rect.x,y,rect.w,rect.h);renderer.setScissorTest(true)}
  renderer.render(view,quad);if(rect){renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight)}
 }
 draw.target=target;return draw
}
