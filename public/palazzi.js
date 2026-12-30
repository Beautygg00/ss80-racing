// PALAZZI DI PADOVA. Impronte vere (OpenStreetMap), linguaggio vero delle strade: portici ad arco, intonaci ocra e crema,
// finestre rettangolari con le persiane verdi, cornicioni, tetti in coppi. Riferimento: via del Santo, via San Francesco, via Umberto I.
import * as T from 'three'
const {PI,min,max,hypot,floor,round,sin,cos,atan2,abs}=Math
const FL=340,GR=380,W=1024,H=3*FL+GR+80,GROUND=4.3 // atlante: 3 piani, piano terra dipinto, intonaco liscio, pietra
const STILI=[
 {w:'#e9b45a',t:'#f4e6c8',s:'#1f5b40'},{w:'#f0dfb8',t:'#fff6e0',s:'#2c6148'},{w:'#e6a06c',t:'#f8e8cf',s:'#23503f'},
 {w:'#ddd6c4',t:'#fbf6ea',s:'#33594c'},{w:'#b9694a',t:'#efdcc0',s:'#4b3524',brick:1,gothic:1},{w:'#efc77e',t:'#fff0d0',s:'#5a3a26'},
 {w:'#e8b7a0',t:'#fff1e2',s:'#1d4f4b'},{w:'#f3ead6',t:'#ffffff',s:'#24523a',gothic:1}]
function facade(k,rnd,glow){
 const st=STILI[k],mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return[c,c.getContext('2d')]},[c,g]=mk(),[e,q]=mk();q.fillStyle='#000';q.fillRect(0,0,W,H)
 g.fillStyle=st.w;g.fillRect(0,0,W,H)
 if(st.brick)for(let y=0;y<H-40;y+=13)for(let x=(y/13%2)*-17;x<W;x+=34){g.fillStyle=rnd()<.5?'rgba(255,214,170,.13)':'rgba(70,20,8,.15)';g.fillRect(x,y,31,10)}
 else for(let i=0;i<260;i++){const r=20+rnd()*80;g.fillStyle=rnd()<.5?'rgba(255,248,225,.035)':'rgba(96,52,24,.03)';g.beginPath();g.ellipse(rnd()*W,rnd()*H,r,r*.5,0,0,7);g.fill()}
 const open=(cx,y,w,h)=>{g.beginPath();if(st.gothic){g.moveTo(cx-w/2,y+h);g.lineTo(cx-w/2,y+w*.5);g.quadraticCurveTo(cx-w/2,y+w*.1,cx,y-w*.12);g.quadraticCurveTo(cx+w/2,y+w*.1,cx+w/2,y+w*.5);g.lineTo(cx+w/2,y+h)}else g.rect(cx-w/2,y,w,h);g.closePath()}
 for(let f=0;f<3;f++){const y0=f*FL
  if(f===0){g.fillStyle='rgba(60,30,20,.3)';g.fillRect(0,0,W,30)} // ombra sotto la gronda
  g.fillStyle=st.t;g.fillRect(0,y0+FL-16,W,13);g.fillStyle='rgba(50,28,20,.22)';g.fillRect(0,y0+FL-3,W,6)
  const h=f===0?150:210,y=y0+(f===0?100:78),w=88
  for(let i=0;i<4;i++){const cx=128+i*256,closed=!st.gothic&&rnd()<.2,lit=rnd()<.4
   g.fillStyle='rgba(50,28,20,.25)';open(cx+5,y+6,w+30,h+10);g.fill()
   g.fillStyle=st.t;open(cx,y-13,w+26,h+26);g.fill()
   const a=g.createLinearGradient(0,y,0,y+h);if(lit){a.addColorStop(0,'#ffe2a0');a.addColorStop(1,'#c98238')}else{a.addColorStop(0,'#5d86a6');a.addColorStop(.5,'#2c4660');a.addColorStop(1,'#1b2b3d')}
   g.fillStyle=a;open(cx,y,w,h);g.fill();if(lit&&!closed){q.fillStyle=glow;q.save();q.beginPath();q.rect(cx-w/2,y+4,w,h-4);q.fill();q.restore()}
   g.fillStyle=st.t;g.fillRect(cx-3,y,6,h);g.fillRect(cx-w/2,y+h*.45,w,5)
   if(!st.gothic)for(const j of[-1,1]){const x=closed?(j<0?cx-w/2:cx+1):(j<0?cx-w/2-54:cx+w/2+8),sw=closed?w/2-1:46;g.fillStyle='rgba(30,20,20,.28)';g.fillRect(x+5,y+3,sw,h+4);g.fillStyle=st.s;g.fillRect(x,y-3,sw,h+4);g.fillStyle='rgba(0,0,0,.28)';for(let l=y+5;l<y+h-6;l+=9)g.fillRect(x+5,l,sw-10,4);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x,y-3,3,h+4)}
   g.fillStyle=st.t;g.fillRect(cx-w/2-20,y+h,w+40,13);g.fillStyle='rgba(50,28,20,.3)';g.fillRect(cx-w/2-18,y+h+13,w+36,7)
   if(f===1&&i%2===k%2){g.fillStyle='#2f7a3a';g.fillRect(cx-w/2,y+h-14,w,14);for(let n=0;n<9;n++){g.fillStyle=n%2?'#e23b52':'#ff8fa6';g.beginPath();g.arc(cx-w/2+6+n*9.6,y+h-13+rnd()*8,6,0,7);g.fill()}}
  }}
 // piano terra dipinto (lati lontani): quattro arcate in ombra
 {const y0=3*FL;for(let i=0;i<4;i++){const cx=128+i*256;g.fillStyle=st.t;g.beginPath();g.arc(cx,y0+165,108,PI,0);g.rect(cx-108,y0+165,216,215);g.fill();const a=g.createLinearGradient(0,y0+60,0,y0+GR);a.addColorStop(0,'#3a2822');a.addColorStop(1,'#7a5238');g.fillStyle=a;g.beginPath();g.arc(cx,y0+165,96,PI,0);g.rect(cx-96,y0+165,192,215);g.fill();g.fillStyle='#f2bd6a';g.fillRect(cx-52,y0+205,104,120);g.fillStyle='#4a2e1c';g.fillRect(cx-4,y0+205,8,120);q.fillStyle=glow;q.fillRect(cx-52,y0+205,104,120)}}
 g.fillStyle=st.t;g.fillRect(0,H-40,W,40)
 const tex=(c)=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=8;return t}
 return{map:tex(c),emissiveMap:tex(e)}
}
const NEGOZI=['BAR','LIBRERIA','OSTERIA','TABACCHI','GELATERIA','FORNO','SPRITZ','FARMACIA']
function shops(){
 const c=document.createElement('canvas');c.width=2048;c.height=256;const g=c.getContext('2d'),e=document.createElement('canvas');e.width=2048;e.height=256;const q=e.getContext('2d');q.fillStyle='#000';q.fillRect(0,0,2048,256)
 NEGOZI.forEach((n,i)=>{const x=i*256,col=['#7a2f24','#2d4b3c','#5b3a22','#1f3b5c','#8a4a5a','#6b4a2a','#c2541c','#1f6b4a'][i];g.fillStyle='#e2bf8c';g.fillRect(x,0,256,256);g.fillStyle='#c99a66';g.fillRect(x,214,256,42)
  g.fillStyle=col;g.fillRect(x+18,46,220,190);const a=g.createLinearGradient(0,86,0,230);a.addColorStop(0,'#fff0c0');a.addColorStop(1,'#d58a3c');g.fillStyle=a;g.fillRect(x+30,90,112,120);g.fillRect(x+158,90,66,146);q.fillStyle='#a8692a';q.fillRect(x+30,90,112,120);q.fillRect(x+158,90,66,146)
  g.fillStyle='rgba(80,40,20,.55)';for(let k=0;k<5;k++)g.fillRect(x+36+k*21,170-(k*37%30),14,40+(k*37%30));g.fillStyle=col;g.fillRect(x+188,90,5,146)
  g.fillStyle='#fff3d2';g.font='bold 28px Georgia, serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n,x+128,68,200);q.fillStyle='#7a6a48';q.font=g.font;q.textAlign='center';q.textBaseline='middle';q.fillText(n,x+128,68,200)})
 const tex=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=8;return t};return{map:tex(c),emissiveMap:tex(e)}
}
class Soup{ // triangoli raccolti per materiale: una mesh sola a isolato
 constructor(){this.v=[];this.u=[]}
 quad(a,b,c,d,ua,ub,uc,ud){this.v.push(...a,...b,...c,...a,...c,...d);this.u.push(...ua,...ub,...uc,...ua,...uc,...ud)}
 mesh(mat,par){if(!this.v.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.v,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.computeVertexNormals();const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;par.add(m);return m}
}
export function createPalazzi({world,segments,phys,stoneMat,darkMat,mood,box,lightmap,rand}){
 const glow=mood==='twilight'?'#ffb050':'#5a3a18',mats=STILI.map((_,k)=>{const p=facade(k,rand,glow),m=phys('pal'+k,{map:p.map,emissive:new T.Color(0xffffff),emissiveMap:p.emissiveMap,emissiveIntensity:mood==='twilight'?.95:.35,roughness:.86,metalness:0,clearcoat:0,envMapIntensity:.75,side:T.DoubleSide});lightmap?.(m);return m})
 const sh=shops(),shopMat=phys('negozi',{map:sh.map,emissive:new T.Color(0xffffff),emissiveMap:sh.emissiveMap,emissiveIntensity:mood==='twilight'?1.1:.6,roughness:.7,metalness:0,side:T.DoubleSide})
 const V=y=>1-y/H,PLAIN=V(H-60),STONE=V(H-20)
 const build=(b,far)=>{
  const [id,h,poly]=b,k=(id*7+floor(id/13))%STILI.length,F=new Soup,S=new Soup,P=new Soup,n=max(1,min(3,round((h-GROUND)/3.3))),top=far?h:max(h,GROUND+2.8)
  for(let i=1;i<poly.length;i++){
   const p=poly[i-1],q=poly[i],dx=q[0]-p[0],dz=q[1]-p[1],len=hypot(dx,dz);if(len<.4)continue
   const tx=dx/len,tz=dz/len,nx=-tz,nz=tx,at=(t,y,o=0)=>[p[0]+tx*t+nx*o,y,p[1]+tz*t+nz*o],bays=max(1,round(len/3.5)),bw=len/bays,u0=(id+i)%4/4,uu=t=>u0+t/bw/4
   const mx=p[0]+dx/2,mz=p[1]+dz/2;let dd=1e9,face=0;for(const o of segments){const ex=o.x-mx,ez=o.z-mz,d=ex*ex+ez*ez;if(d<dd){dd=d;face=ex*nx+ez*nz}}
   const near=!far&&dd<34*34&&face>.4*Math.sqrt(dd)&&len>3.2
   F.quad(at(0,GROUND),at(len,GROUND),at(len,top),at(0,top),[uu(0),V(n*FL)],[uu(len),V(n*FL)],[uu(len),V(0)],[uu(0),V(0)])
   if(!near){F.quad(at(0,-.2),at(len,-.2),at(len,GROUND),at(0,GROUND),[uu(0),V(3*FL+GR)],[uu(len),V(3*FL+GR)],[uu(len),V(3*FL)],[uu(0),V(3*FL)]);continue}
   // portico vero: pilastri, archi, volta in ombra e botteghe in fondo
   const D=2.7,pw=.34,spring=2.35,rx=bw/2-pw,ry=min(rx*(k===4||k===7?1.15:.95),GROUND-spring-.35),N=10,pl=[.1,PLAIN],st=[.1,STONE]
   for(let j=0;j<bays;j++){const c=(j+.5)*bw,A=[];for(let a=0;a<=N;a++){const w=PI*a/N;let y=spring+sin(w)*ry;if(k===4||k===7)y=spring+ry*(1-abs(cos(w))**1.7);A.push([c-cos(w)*rx,y])}
    F.quad(at(j*bw,-.2),at(c-rx,-.2),at(c-rx,GROUND),at(j*bw,GROUND),pl,pl,pl,pl);F.quad(at(c+rx,-.2),at((j+1)*bw,-.2),at((j+1)*bw,GROUND),at(c+rx,GROUND),pl,pl,pl,pl)
    for(let a=0;a<N;a++){const [t0,y0]=A[a],[t1,y1]=A[a+1];F.quad(at(t0,y0),at(t1,y1),at(t1,GROUND),at(t0,GROUND),pl,pl,pl,pl);F.quad(at(t0,y0),at(t0,y0,-.5),at(t1,y1,-.5),at(t1,y1),pl,pl,pl,pl)
     // ghiera in pietra
     const o=(t,y,r)=>[c+(t-c)*(1+r/rx),spring+(y-spring)*(1+r/ry)];const g0=o(t0,y0,.2),g1=o(t1,y1,.2);S.quad(at(t0,y0,.05),at(t1,y1,.05),at(g1[0],g1[1],.05),at(g0[0],g0[1],.05),st,st,st,st)}
    for(const s of[-1,1]){const t=c+s*rx;F.quad(at(t,-.2),at(t,-.2,-.5),at(t,spring,-.5),at(t,spring),pl,pl,pl,pl)}
    const s=(id+i*3+j)%8/8;P.quad(at(j*bw,-.1,-D),at((j+1)*bw,-.1,-D),at((j+1)*bw,3.6,-D),at(j*bw,3.6,-D),[s,0],[s+.125,0],[s+.125,1],[s,1])
    // capitello e zoccolo
    for(const [y,hh,g] of[[spring-.06,.2,.1],[.22,.6,.07]]){const a=(j+0)*bw;S.quad(at(a-pw-.04,y-hh/2,g),at(a+pw+.04,y-hh/2,g),at(a+pw+.04,y+hh/2,g),at(a-pw-.04,y+hh/2,g),st,st,st,st)}
   }
   for(const t of[0,len])F.quad(at(t,-.2),at(t,-.2,-D),at(t,GROUND,-D),at(t,GROUND),pl,pl,pl,pl)
   F.quad(at(0,GROUND-.15,-.5),at(len,GROUND-.15,-.5),at(len,3.6,-D),at(0,3.6,-D),pl,pl,pl,pl)
   S.quad(at(0,.02,.0),at(len,.02,.0),at(len,.02,-D),at(0,.02,-D),st,st,st,st)
   // marcapiano, cornicione con mensole, pluviale
   const bar=(y,hh,o)=>{S.quad(at(0,y,o),at(len,y,o),at(len,y+hh,o),at(0,y+hh,o),st,st,st,st);S.quad(at(0,y),at(len,y),at(len,y,o),at(0,y,o),st,st,st,st);S.quad(at(0,y+hh,o),at(len,y+hh,o),at(len,y+hh),at(0,y+hh),st,st,st,st)}
   bar(GROUND-.05,.22,.16);bar(top-.28,.34,.55)
   for(let t=.4;t<len;t+=.9)for(const s of[-.09,.09])S.quad(at(t+s,top-.62),at(t+s,top-.28),at(t+s,top-.28,.42),at(t+s,top-.36,.42),st,st,st,st)
   if(len>6&&(id+i)%3===0){const c=(floor(bays/2)+.5)*bw,y=GROUND+.12;for(const [a,b2,o]of[[c-1.15,c+1.15,.95]]){S.quad(at(a,y,o),at(b2,y,o),at(b2,y+.16,o),at(a,y+.16,o),st,st,st,st);S.quad(at(a,y+.16),at(b2,y+.16),at(b2,y+.16,o),at(a,y+.16,o),st,st,st,st);S.quad(at(a,y),at(b2,y),at(b2,y,o),at(a,y,o),st,st,st,st);S.quad(at(a,y+.95,o),at(b2,y+.95,o),at(b2,y+1.07,o),at(a,y+1.07,o),st,st,st,st);for(let t=a+.1;t<b2;t+=.28)S.quad(at(t-.05,y+.16,o),at(t+.05,y+.16,o),at(t+.05,y+.95,o),at(t-.05,y+.95,o),st,st,st,st)}}
  }
  F.mesh(mats[k],world);S.mesh(mats[k],world);P.mesh(shopMat,world)
  return top
 }
 build.mats=mats
 return build
}

function board(text,bg,fg,line){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,128);g.strokeStyle=line;g.lineWidth=7;g.strokeRect(9,9,494,110);g.fillStyle=fg;g.font='bold 58px Georgia, serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,68,462);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
// Targhe delle vie (marmo, come quelle vere) e cartelli marroni dei monumenti: si capisce dove si passa
export function buildSigns({world,pose,L,segments,metalDarkMat,box,cyl,addMesh,place,group,streets,places}){
 const sign=(s,side,text,bg,fg,line,w,y)=>{const p=pose(s),g=place(group(world),s,side*(p.w+1.25)),t=board(text,bg,fg,line),m=new T.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.3,roughness:.6});g.rotation.y+=side*-.22
  cyl(g,metalDarkMat,0,y/2,0,.07,y,.07,8);box(g,metalDarkMat,0,y+.45,-.03,w+.12,1.02,.06);addMesh(g,new T.PlaneGeometry(w,.9),m,0,y+.45,.02);addMesh(g,new T.PlaneGeometry(w,.9),m,0,y+.45,-.08).rotation.y=PI}
 for(const [s,n,o=9] of streets)sign((s+o)%L,1,n,'#f4efe2','#2a251e','#8d8472',3.7,2.9)
 const used=[];for(const [n,c,r] of places){if(!c)continue;let b=null,d=1e9;for(const o of segments){const q=hypot(o.x-c[0],o.z-c[1]);if(q<d){d=q;b=o}}if(d>r)continue;let s=(b.s-26+L)%L;while(used.some(u=>abs(u-s)<14))s=(s-15+L)%L;used.push(s);sign(s,-1,n,'#6b3d1f','#fff6e6','#fff6e6',3.5,2.95)}
}
