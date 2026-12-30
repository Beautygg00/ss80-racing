// KART / RUOTE: carcassa al tornio, tasselli veri che avvolgono la spalla, scritta in rilievo, cerchi per telaio.
import {T,Kit,geo,toZone,turn,cyl,bolt,plate,circle,ring,ball,pipe,once,Q0,V,clamp,Z} from './kart-kit.js'
const {sin,cos,PI,max,min,hypot,abs}=Math
// striscia del fianco nell'atlante: un terzo di giro, ripetuta tre volte
export const RUB='#4d4747'
export function tyreArt(a){const [x,y,w,h]=Z.tyre;a.save();a.translate(x,y);a.fillStyle=RUB;a.fillRect(0,0,w,h);a.fillStyle='#aaa29c';a.textBaseline='middle';a.textAlign='center'
 a.font=`italic 900 ${h*.62}px "Arial Black",Arial,sans-serif`;a.fillText('SS80 GRIP',w*.40,h*.48);a.font=`700 ${h*.28}px Arial`;a.fillText('80/80 R10',w*.84,h*.42);a.fillRect(w*.76,h*.66,w*.16,h*.06);a.restore()}
// tyre: asse X, lato esterno +X. raggio r, larghezza w
export function tyre(r,w,style='kart'){return once(`tyre${r},${w},${style}`,()=>{
 const lo=Q0.k<1,P=[],N=[],C=[],U=[],I=[],hw=w/2,sh=min(.13,hw*.62),rim=r*.56,base=r-.034
 // profilo dal centro del battistrada al cerchio: [x,raggio]; lista fitta, poi campionata per lunghezza d'arco
 const line=[];const crown=.014,flat=hw-sh
 for(let i=0;i<=6;i++){const t=i/6;line.push([flat*t,base-crown*t*t])}
 for(let i=1;i<=10;i++){const t=i/10*PI/2*.93;line.push([flat+sh*sin(t),base-crown-sh+sh*cos(t)])}
 const e=line.at(-1);line.push([hw+.012,e[1]-(e[1]-rim)*.45],[hw-.004,rim+.05],[hw-.035,rim+.012],[hw-.075,rim-.004])
 const len=[0];for(let i=1;i<line.length;i++)len.push(len[i-1]+hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
 const at=t=>{const s=t<0?-1:1;t=abs(t);let i=0;while(i<line.length-2&&len[i+1]<t)i++;const k=clamp((t-len[i])/(len[i+1]-len[i]),0,1),a=line[i],b=line[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy);return [s*(a[0]+dx*k),a[1]+dy*k,s*-dy/l,dx/l]}
 const put=(x,R,a,nx,nr,c,u,v_)=>{P.push(x,R*cos(a),R*sin(a));N.push(nx,nr*cos(a),nr*sin(a));C.push(c*1.06,c*.98,c*.98);const z=u==null?W0:toZone(Z.tyre,u,v_);U.push(z[0],z[1]);return P.length/3-1}
 // carcassa
 const W0=toZone(Z.white,.5,.5),seg=lo?12:style==='lite'?24:30,prof=[];for(let i=line.length-1;i>0;i--)prof.push([-1,i]);for(let i=0;i<line.length;i++)prof.push([1,i])
 let keep=prof.filter(([s,i])=>i>15||(lo?i===0||i===6:i%4===0));keep=keep.flatMap(k=>k[1]!==16?[k]:k[0]<0?[k,[-1,16,1]]:[[1,16,1],k]) // riga doppia: il fianco usa la striscia, il battistrada no
 keep.forEach(([s,i,tw])=>{
  const n0=at(s*max(0,len[i]-.004)),n1=at(s*(len[i]+.004)),l=hypot(n0[2]+n1[2],n0[3]+n1[3]),nx=(n0[2]+n1[2])/l,nr=(n0[3]+n1[3])/l,side=i>=16&&!tw
  const c=side?1:lo?.052:.019 // il fianco prende il colore dalla striscia, i solchi sono scuri
  const vv=side?clamp((line[i][1]-rim-.015)/(e[1]+.012-rim-.015),0,1):0,th=seg/3
  for(let j=0;j<=seg;j++){const t=j/th,g=Math.min(2,Math.floor(t));const f=t-g;put(s*line[i][0],line[i][1],j/seg*2*PI,nx,nr,c,side?(s>0?1-f:f):null,vv)
   if(j%th===0&&j&&j<seg)put(s*line[i][0],line[i][1],j/seg*2*PI,nx,nr,c,side?(s>0?0:1):null,vv)}
 })
 // colonne: alle due giunture interne il vertice e' doppio, il tratto fra i gemelli non si disegna
 const W=seg+3;for(let i=0;i<keep.length-1;i++)for(let j=0,q=0;j<seg;j++){const a=i*W+q,b=a+W;I.push(a,a+1,b,b,a+1,b+1);q++;if((j+1)%(seg/3)===0&&j<seg-1)q++}
 // tasselli: quadrilateri in (t,angolo) estrusi con smusso
 const block=(q,h,bev,ni,nj,c=.066)=>{ // q=[[t,a]x4] in senso orario
  const S=n=>{const o=[0,.09];for(let i=1;i<n;i++)o.push(.09+.82*i/n);o.push(.91,1);return lo?[0,1]:o},su=S(ni),sv=style==='lite'?[0,1]:S(nj),id=[]
  const pt=(u,v)=>{const a=[0,1].map(k=>(q[0][k]*(1-u)+q[1][k]*u)*(1-v)+(q[3][k]*(1-u)+q[2][k]*u)*v);return a}
  su.forEach((u,i)=>sv.forEach((v,j)=>{const [t,a]=pt(u,v),[x,R,nx,nr]=at(t),ex=(i===0?-1:i===su.length-1?1:0),ey=(j===0?-1:j===sv.length-1?1:0),edge=ex||ey,H=edge?h-bev:h
   // normale: verso l'alto, piegata in fuori sul bordo
   const tx=nr,tr=-nx,dt=(q[1][0]-q[0][0])>0?1:-1,b=.75
   let n=[nx+ex*dt*tx*b,nr+ex*dt*tr*b,ey*b];const l=hypot(...n)
   P.push(x+nx*H,(R+nr*H)*cos(a),(R+nr*H)*sin(a));N.push(n[0]/l,(n[1]*cos(a)-n[2]*sin(a))/l,(n[1]*sin(a)+n[2]*cos(a))/l);const k=edge?c*1.9:c;C.push(k*1.06,k*.98,k*.98);U.push(...W0);id.push(P.length/3-1)}))
  const nu=su.length,nv=sv.length,f=(q[1][0]>q[0][0])
  const tri=(a,b,c)=>f?I.push(a,c,b):I.push(a,b,c)
  for(let i=0;i<nu-1;i++)for(let j=0;j<nv-1;j++){const a=id[i*nv+j],b=id[(i+1)*nv+j],c=id[(i+1)*nv+j+1],d=id[i*nv+j+1];tri(a,b,c);tri(a,c,d)}
  // fianchi
  const loop=[];for(let i=0;i<nu;i++)loop.push([i,0]);for(let j=1;j<nv;j++)loop.push([nu-1,j]);for(let i=nu-2;i>=0;i--)loop.push([i,nv-1]);for(let j=nv-2;j>0;j--)loop.push([0,j])
  const low=loop.map(([i,j])=>{const [t,a]=pt(su[i],sv[j]),[x,R]=at(t),k=id[i*nv+j]*3;P.push(x,(R-.004)*cos(a),(R-.004)*sin(a));N.push(N[k],N[k+1],N[k+2]);C.push(.016,.015,.015);U.push(...W0);return P.length/3-1})
  loop.forEach(([i,j],k)=>{const m=(k+1)%loop.length,[i2,j2]=loop[m],a=id[i*nv+j],b=id[i2*nv+j2];tri(low[k],low[m],b);tri(low[k],b,a)})
 }
 const h=.038,bv=.011,n=style==='buggy'?14:style==='lite'?13:style==='classic'?24:18,da=2*PI/n,F=line[6][0],T_=len[16]
 if(!lo)for(let i=0;i<n;i++){const a=i*da
  for(const s of [1,-1]){const o=s>0?0:da/2
   if(style==='classic'){ // rigato stradale anni 50
    block([[s*.022,a+o],[s*F*.52,a+o+da*.18],[s*F*.52,a+o+da*1.0],[s*.022,a+o+da*.82]],h*.8,bv*.8,1,1)
    block([[s*F*.66,a+o+da*.1],[s*(T_*.8),a+o+da*.1],[s*(T_*.8),a+o+da*.86],[s*F*.66,a+o+da*.86]],h*.8,bv*.8,3,1)
   }else if(style==='buggy'){ // artigli da sterrato
    block([[s*.014,a+o],[s*F*.72,a+o+da*.34],[s*F*.72,a+o+da*.86],[s*.014,a+o+da*.52]],h*1.25,bv*1.2,2,1)
    block([[s*F*.9,a+o+da*.55],[s*T_*.84,a+o+da*.72],[s*T_*.84,a+o+da*1.18],[s*F*.9,a+o+da*1.12]],h*1.25,bv*1.2,3,1)
   }else{ // spina di pesce
    block([[s*.013,a+o],[s*F*.80,a+o+da*.62],[s*F*.80,a+o+da*1.38],[s*.013,a+o+da*.80]],h,bv,style==='lite'?1:2,1)
    block([[s*F*.95,a+o+da*.70],[s*T_*.80,a+o+da*.95],[s*T_*.80,a+o+da*1.66],[s*F*.95,a+o+da*1.48]],h,bv,style==='lite'?1:3,1)
   }}}
 if(style==='classic'){ // fascia bianca
  for(const s of [1,-1]){const st=P.length/3,L=[.40,.44,.74,.78].map(k=>at(s*(len[16]+(len[18]-len[16])*(1.35-k*1.25))))
   L.forEach(([x,R,nx,nr],i)=>{for(let j=0;j<=seg;j++)put(x+nx*(i%3?.012:0),R+nr*(i%3?.012:0),j/seg*2*PI,nx,nr,.82,null,0)})
   for(let i=0;i<3;i++)for(let j=0;j<seg;j++){const a=st+i*(seg+1)+j,b=a+seg+1;s>0?I.push(a,b,a+1,b,b+1,a+1):I.push(a,a+1,b,b,a+1,b+1)}}
 }
 const g=geo(P,N,U,I,C);g.userData.atlas=true;return g
})}
// cerchio: tutto in metallo a colori vertice, asse X verso l'esterno
export function wheelKit(r,w,{style,rim,spoke,cap,dark},k=new Kit()){
 const R=r*.56,hw=w/2,ax=[0,0,-PI/2],lip='#c3cad6' // Y del tornio -> +X
 const o=(x,e={})=>({p:[x,0,0],r:ax,...e}),f=hw-.085
 k.add('gold',turn([[R*1.03,-hw+.03],[R*.82,-hw+.08,.02],[0,-hw+.13]],16),dark,o(0,{s:[1,1,1]}))
 // labbro lucido e canale colorato
 k.add('gold',turn([[R*.80,f-.12],[R*.84,hw-.075,.03],[R*.93,hw-.030,.012]].reverse(),30),rim,o(0))
 k.add('gold',turn([[R*.92,hw-.034],[R*.955,hw-.012,.01],[R*1.05,hw-.016,.012],[R*1.05,hw-.055]].reverse(),30),style==='classic'?'#e4e9f0':style==='formula'?rim:lip,o(0))
 k.add('gold',turn([[R*.83,f-.125],[0,f-.12]],18),dark,o(0))
 if(style==='classic'){ // coppa cromata bombata
  k.add('gold',turn([[R*.90,f-.07],[R*.86,f+.0,.02],[R*.62,f+.03,.03],[R*.56,f+.0,.02],[R*.44,f+.01,.03],[R*.34,f+.075,.04],[0,f+.105,.01]],24),'#c9d0db',o(0))
  for(let i=0;i<10;i++){const a=i/10*2*PI;k.add('gold',ball(.022,7),cap,{p:[f+.03,cos(a)*R*.73,sin(a)*R*.73],s:[.5,1.4,1.4]})}
  k.add('gold',turn([[.055,0],[.05,.016,.008],[0,.022]],14),cap,o(f+.096));return k
 }
 const n=style==='buggy'?6:5
 if(style==='formula'){ // coprimozzo pieno con feritoie
  k.add('gold',turn([[R*.88,f-.06],[R*.88,f+.0,.03],[R*.55,f+.045,.05],[0,f+.05]],24),rim,o(0))
  for(let i=0;i<3;i++){const a=i/3*2*PI;k.add('gold',pipe([[0,-.055,0],[0,.055,0]],.028,{n:3,rad:8}),dark,{p:[f+.034,cos(a)*R*.55,sin(a)*R*.55],r:[a,0,0],s:[.7,1,1]})}
  for(let i=0;i<6;i++){const a=(i+.5)/6*2*PI;k.add('gold',ball(.021,6),lip,{p:[f+.014,cos(a)*R*.76,sin(a)*R*.76],r:ax})}
 }else for(let i=0;i<n;i++){const a=i/n*2*PI,m=new T.Matrix4().makeRotationX(a)
  // razza: nasce larga dal mozzo, si stringe e si riapre sul labbro
  k.add('gold',pipe([[f+.012,R*.2,0],[f+.018,R*.5,0],[f+.0,R*.74,0],[f-.03,R*.92,0]],t=>.036+.055*(t-.45)**2*4*(t>.45?.62:.5),{n:4,rad:7,cap:false}),spoke,{m})
  k.add('gold',ball(.021,6),lip,{m:new T.Matrix4().makeRotationX(a+PI/n).multiply(new T.Matrix4().compose(V(f+.026,R*.33,0),new T.Quaternion().setFromEuler(new T.Euler(...ax)),V(1,1,1)))})
 }
 k.add('gold',turn([[R*.44,f-.09],[R*.44,f+.0,.02],[R*.36,f+.03,.02],[R*.21,f+.034,.01],[R*.19,f+.085,.02],[0,f+.095]],16),cap,o(0))
 k.add('gold',turn([[R*.11,f+.085],[R*.11,f+.11,.012],[0,f+.115]],10),lip,o(0))
 return k
}
