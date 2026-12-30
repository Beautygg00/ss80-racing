// BAKE: scolpisce ogni pilota (testa + corpo), semplifica i triangoli dove la forma e' liscia e scrive public/model-<id>.bin
//   node tools/bake.mjs            tutti      |   node tools/bake.mjs nick gere     solo quelli
// Formato (gzip): u32 lunghezza, json {meta,lods:[[{name,mat,tint,bone,lo,sz,v,i,o:[pos,nor,col,uv,idx]}]]}, poi i flussi:
//   posizioni i16 delta per asse, normali i8, colori u8 (radice quadrata del lineare), uv u16 su [-1,2], indici i32 delta.
import fs from 'node:fs'
import zlib from 'node:zlib'
import {RACERS} from '../public/racers.js'
import {mesh} from '../public/sculpt.js'
import body from '../public/driver-body.js'
const {min,max,abs,sqrt,hypot,round}=Math,dir=new URL('../public/',import.meta.url)
const EPS=[.0008,.0026],PRO=[.0011,.0050]   // errore massimo ammesso (unita' kart) per lod 0 e lod 1

// --- semplificazione: collasso di spigoli con quadriche (Garland-Heckbert), poi ogni vertice torna sulla scultura -------
function simplify(d,f,p,eps){
 const nv=d.position.length/3,P=Float64Array.from(d.position),N=d.normal,C=d.color,U=d.uv,Q=new Float64Array(nv*10),W=new Float64Array(nv),T=Uint32Array.from(d.index),nt=T.length/3,alive=new Uint8Array(nt).fill(1)
 const vt=Array.from({length:nv},()=>new Set()),ver=new Uint32Array(nv),dead=new Uint8Array(nv)
 for(let t=0;t<nt;t++){const a=T[t*3],b=T[t*3+1],c=T[t*3+2];if(a===b||b===c||a===c){alive[t]=0;continue}
  const n=nrm(P,a,b,c),w=n[3];if(w<1e-12){}
  const D=-(n[0]*P[a*3]+n[1]*P[a*3+1]+n[2]*P[a*3+2])
  for(const v of [a,b,c]){vt[v].add(t);const q=v*10,[x,y,z]=n;Q[q]+=x*x;Q[q+1]+=x*y;Q[q+2]+=x*z;Q[q+3]+=x*D;Q[q+4]+=y*y;Q[q+5]+=y*z;Q[q+6]+=y*D;Q[q+7]+=z*z;Q[q+8]+=z*D;Q[q+9]+=D*D;W[v]++}}
 const err=(a,b,x,y,z)=>{let s=0;for(const q of [a*10,b*10])s+=Q[q]*x*x+2*Q[q+1]*x*y+2*Q[q+2]*x*z+2*Q[q+3]*x+Q[q+4]*y*y+2*Q[q+5]*y*z+2*Q[q+6]*y+Q[q+7]*z*z+2*Q[q+8]*z+Q[q+9];return max(0,s)/(W[a]+W[b])}
 const lim=eps*eps,heap=[],pushH=e=>{heap.push(e);let i=heap.length-1;while(i){const j=i-1>>1;if(heap[j][0]<=heap[i][0])break;[heap[i],heap[j]]=[heap[j],heap[i]];i=j}}
 const popH=()=>{const r=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let k=i*2+1;if(k>=heap.length)break;if(k+1<heap.length&&heap[k+1][0]<heap[k][0])k++;if(heap[i][0]<=heap[k][0])break;[heap[i],heap[k]]=[heap[k],heap[i]];i=k}}return r}
 const cand=(a,b)=>{const i=a*3,j=b*3,mx=(P[i]+P[j])/2,my=(P[i+1]+P[j+1])/2,mz=(P[i+2]+P[j+2])/2,l2=(P[i]-P[j])**2+(P[i+1]-P[j+1])**2+(P[i+2]-P[j+2])**2
  let e0=err(a,b,P[i],P[i+1],P[i+2]),e1=err(a,b,P[j],P[j+1],P[j+2]),e2=err(a,b,mx,my,mz),k=e2<=e0&&e2<=e1?2:e0<e1?0:1,e=min(e0,e1,e2)
  e+=l2*.012*(1-(N[i]*N[j]+N[i+1]*N[j+1]+N[i+2]*N[j+2]))                                      // non spianare le curve strette
  if(C)e+=((C[i]-C[j])**2+(C[i+1]-C[j+1])**2+(C[i+2]-C[j+2])**2)*l2*.35                          // ne' i bordi di colore
  if(l2>(eps*75)**2)return
  if(e<lim)pushH([e,a,b,k,ver[a],ver[b]])}
 for(let t=0;t<nt;t++)if(alive[t])for(let k=0;k<3;k++){const a=T[t*3+k],b=T[t*3+(k+1)%3];if(a<b)cand(a,b)}
 const ring=v=>{const s=new Set();for(const t of vt[v])for(let k=0;k<3;k++)s.add(T[t*3+k]);s.delete(v);return s}
 while(heap.length){
  const [,a,b,k,va,vb]=popH();if(dead[a]||dead[b]||ver[a]!==va||ver[b]!==vb)continue
  const ra=ring(a),rb=ring(b);let common=0;for(const v of ra)if(rb.has(v))common++;if(common!==2)continue
  const i=a*3,j=b*3,np=k===2?[(P[i]+P[j])/2,(P[i+1]+P[j+1])/2,(P[i+2]+P[j+2])/2]:k?[P[j],P[j+1],P[j+2]]:[P[i],P[i+1],P[i+2]]
  let ok=true
  for(const v of [a,b]){for(const t of vt[v]){const q=[T[t*3],T[t*3+1],T[t*3+2]];if(q.includes(a)&&q.includes(b))continue
    const n0=nrm(P,...q),g=q.map(u=>u===v?np:[P[u*3],P[u*3+1],P[u*3+2]]),n1=nrm3(...g);if(n0[0]*n1[0]+n0[1]*n1[1]+n0[2]*n1[2]<.55||n1[3]<.06*len2(g)){ok=false;break}}if(!ok)break}
  if(!ok)continue
  P[i]=np[0];P[i+1]=np[1];P[i+2]=np[2]
  if(k===1){for(let c=0;c<3;c++){N[i+c]=N[j+c];if(C)C[i+c]=C[j+c]}}else if(k===2)for(let c=0;c<3;c++){N[i+c]=(N[i+c]+N[j+c])/2;if(C)C[i+c]=(C[i+c]+C[j+c])/2}
  for(let c=0;c<10;c++)Q[a*10+c]+=Q[b*10+c]
  for(const t of vt[b]){const o=t*3;if(T[o]===a||T[o+1]===a||T[o+2]===a){alive[t]=0;for(let c=0;c<3;c++)if(T[o+c]!==b)vt[T[o+c]].delete(t)}else{for(let c=0;c<3;c++)if(T[o+c]===b)T[o+c]=a;vt[a].add(t)}}
  W[a]+=W[b];vt[b].clear();dead[b]=1;ver[a]++
  for(const v of ring(a))cand(min(a,v),max(a,v))
 }
 // ricompatta e riproietta sulla forma esatta: normali, colori e uv tornano precisi
 const map=new Int32Array(nv).fill(-1),pos=[],ix=[],h=p.h
 for(let t=0;t<nt;t++)if(alive[t])for(let k=0;k<3;k++){const v=T[t*3+k];if(map[v]<0){map[v]=pos.length/3;pos.push(P[v*3],P[v*3+1],P[v*3+2])}ix.push(map[v])}
 const n=pos.length/3,nor=new Float32Array(n*3),col=p.color&&new Float32Array(n*3),uv=p.uv&&new Float32Array(n*2),e=h*.5
 for(let i=0;i<n;i++){let x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],a,b,c
  for(let s=0;s<3;s++){a=f(x+e,y,z)-f(x-e,y,z);b=f(x,y+e,z)-f(x,y-e,z);c=f(x,y,z+e)-f(x,y,z-e);const l=hypot(a,b,c)||1;a/=l;b/=l;c/=l
   if(s<2){const q=max(-eps*2,min(eps*2,f(x,y,z)));x-=a*q;y-=b*q;z-=c*q}}
  pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;nor[i*3]=a;nor[i*3+1]=b;nor[i*3+2]=c
  if(col)col.set(p.color(x,y,z,a,b,c),i*3);if(uv)uv.set(p.uv(x,y,z,a,b,c),i*2)}
 return order({position:Float32Array.from(pos),normal:nor,color:col,uv,index:Uint32Array.from(ix)})
}
const nrm=(P,a,b,c)=>nrm3([P[a*3],P[a*3+1],P[a*3+2]],[P[b*3],P[b*3+1],P[b*3+2]],[P[c*3],P[c*3+1],P[c*3+2]])
const nrm3=(a,b,c)=>{const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2],n=[y*w-z*v,z*u-x*w,x*v-y*u],l=hypot(...n);return [n[0]/(l||1),n[1]/(l||1),n[2]/(l||1),l]}
const len2=g=>max(...[0,1,2].map(i=>(g[i][0]-g[(i+1)%3][0])**2+(g[i][1]-g[(i+1)%3][1])**2+(g[i][2]-g[(i+1)%3][2])**2))
// vertici nell'ordine d'uso: i delta diventano piccoli e il file si comprime bene
function order(d){return d}

// --- scrittura ----------------------------------------------------------------------
function pack(d,store){
 const v=d.position.length/3,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9]
 for(let i=0;i<v*3;i++){lo[i%3]=min(lo[i%3],d.position[i]);hi[i%3]=max(hi[i%3],d.position[i])}
 const sz=hi.map((x,i)=>x-lo[i]||1e-6),q=new Int16Array(v*3),nq=new Int8Array(v*3)
 for(let c=0;c<3;c++)for(let i=0,a=0;i<v;i++){const x=round((d.position[i*3+c]-lo[c])/sz[c]*65535)-32768;q[c*v+i]=x-a;a=x;nq[c*v+i]=round(d.normal[i*3+c]*127)}
 const o=[store(q),store(nq),-1,-1,-1]
 if(d.color){const u=new Uint8Array(v*3);for(let i=0;i<v;i++)for(let c=0;c<3;c++)u[c*v+i]=round(sqrt(max(0,min(1,d.color[i*3+c])))*255);o[2]=store(u)}
 if(d.uv){const u=new Uint16Array(v*2);for(let i=0;i<v;i++)for(let c=0;c<2;c++)u[c*v+i]=round(max(0,min(1,(d.uv[i*2+c]+1)/3))*65535);o[3]=store(u)}
 const e=new Int32Array(d.index.length);for(let i=0,a=0;i<e.length;i++){e[i]=d.index[i]-a;a=d.index[i]}o[4]=store(e)
 return {lo,sz,v,i:d.index.length,o}
}
const ids=process.argv.slice(2).length?process.argv.slice(2):RACERS.map(r=>r.id)
for(const id of ids){
 if(!fs.existsSync(new URL('driver-'+id+'.js',dir))){console.log(id,'manca driver-'+id+'.js, salto');continue}
 const t=Date.now(),m=await import('../public/driver-'+id+'.js'),parts=[...m.default().map(p=>({...p,bone:'head'})),...(m.body||body)(id)],chunks=[],lods=[[],[]],tri=[0,0],per={};let size=0,raw=0
 const store=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),pad=(8-b.length%8)%8,o=size;chunks.push(b,Buffer.alloc(pad));size+=b.length+pad;return o}
 for(const p of parts){
  if(p.geo){for(const l of [0,1]){if(l&&p.lod===0)continue;const s=p.geo(l);tri[l]+=s.index.length/3;(per[p.name]??=[0,0])[l]+=s.index.length/3;if(!l)raw+=s.index.length/3;lods[l].push({name:p.name,mat:p.mat,tint:p.tint,bone:p.bone,...pack(s,store)})}continue} // superfici parametriche: gia' leggere
  const d=mesh(p.f,p.box,p.h,p);if(!d.index.length){console.log('  vuoto:',id,p.name);continue}
  const two=p.bone==='arm'||p.bone==='hand'||p.bone==='fist'?2:1;raw+=d.index.length/3*two
  for(const l of [0,1]){if(l&&p.lod===0)continue
   const s=simplify({...d,position:d.position.slice(),normal:d.normal.slice(),color:d.color&&d.color.slice()},p.f,p,(m.meta?.pro?PRO:EPS)[l]*(p.eps||1));tri[l]+=s.index.length/3*two;(per[p.name]??=[0,0])[l]+=s.index.length/3*two
   lods[l].push({name:p.name,mat:p.mat,tint:p.tint,opacity:p.opacity,bone:p.bone,shift:p.shift,tex:p.tex?1:undefined,...pack(s,store)})}
 }
 let head=Buffer.from(JSON.stringify({meta:m.meta||{},lods}));head=Buffer.concat([head,Buffer.alloc((4-head.length%8+8)%8,32)])
 const n=Buffer.alloc(4);n.writeUInt32LE(head.length)
 const z=zlib.gzipSync(Buffer.concat([n,head,...chunks]),{level:9});fs.writeFileSync(new URL('model-'+id+'.bin',dir),z)
 if(process.env.PEZZI)console.log(Object.entries(per).map(([k,v])=>k+' '+v.join('/')).join(', '))
 console.log(id.padEnd(11),'triangoli',raw,'->',tri[0],'| lod1',tri[1],'|',(z.length/1024|0)+' KB',Date.now()-t+' ms')
}
