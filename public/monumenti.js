// MONUMENTI VERI: Santo, Santa Giustina, le 78 statue di Prato della Valle e il tram, cotti in monumenti.bin da tools/monumenti.mjs.
// Forme da Padova in bici (github.com/Beautygg00/openpadova), rifacimento di Open Glasgow (github.com/thedigidon/open-glasgow, MIT). I materiali sono del gioco.
import * as T from 'three'
let file=null
export const monumenti=()=>file??=fetch(new URL('monumenti.bin',import.meta.url)).then(r=>new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()).then(b=>{const n=new DataView(b).getUint32(0,true);return {b,o:4+n,...JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)))}}).catch(e=>{file=null;throw e})
// un pezzo del file -> geometria in metri. Le trame seguono la faccia: 6 m a ripetizione, come i mattoni del resto della citta'
export function pezzo(f,q,k=1/200){
 const P=new Int16Array(f.b,f.o+q.p,q.v*3),N=new Int8Array(f.b,f.o+q.n,q.v*3),p=new Float32Array(q.v*3),n=new Float32Array(q.v*3),u=new Float32Array(q.v*2),g=new T.BufferGeometry()
 for(let i=0;i<q.v;i++){for(let c=0;c<3;c++){p[i*3+c]=P[i*3+c]*k;n[i*3+c]=N[i*3+c]/127}
  const x=Math.abs(n[i*3]),y=Math.abs(n[i*3+1]),z=Math.abs(n[i*3+2]);u[i*2]=(y>.8||z>=x?p[i*3]:p[i*3+2])/6;u[i*2+1]=(y>.8?p[i*3+2]:p[i*3+1])/6}
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setAttribute('uv',new T.BufferAttribute(u,2))
 g.setIndex(new T.BufferAttribute(new Uint16Array(f.b,f.o+q.x,q.i).slice(),1));return g
}
// near(x,z) = metri dalla pista: decide quanto dettaglio serve
export async function buildMonumenti(parent,{near,brickMat,leadMat,roofMat,goldMat,stoneMat,statue=true}){
 const f=await monumenti(),std=o=>new T.MeshStandardMaterial(o)
 const cotto=brickMat.clone();cotto.color.multiplyScalar(1.28);cotto.name='cotto' // il cotto vero e' piu' chiaro delle nostre case
 const M={mattone:cotto,piombo:leadMat,coppi:roofMat,oro:goldMat,marmo:std({color:0xf3e8d2,roughness:.6,envMapIntensity:.42}),vetro:std({color:0x35506e,roughness:.25,envMapIntensity:.9}),buio:std({color:0x33241f,roughness:.9,envMapIntensity:.15}),legno:std({color:0x5b3a24,roughness:.7,envMapIntensity:.3}),bronzo:std({color:0x3f7a68,roughness:.45,metalness:.3,envMapIntensity:.7})}
 for(const c of Object.values(f.case)){
  const d=Math.min(...[0,-30,-60,-90,-115].map(z=>near(c.x+Math.sin(c.yaw)*z,c.z+Math.cos(c.yaw)*z))),g=new T.Group();if(d>650)continue
  g.position.set(c.x,0,c.z);g.rotation.y=c.yaw;parent.add(g)
  for(const q of c.lod[d<170?0:1])g.add(new T.Mesh(pezzo(f,q),M[q.k]))
 }
 if(!statue)return
 const geo=f.statue.map(l=>l.map(q=>pezzo(f,q,1.34/15000))),pr=[[.66,0],[.66,.3],[.6,.35],[.51,.55],[.425,.98],[.46,1.03],[.42,1.09],[.42,1.6],[.545,1.7],[.545,1.79],[.435,1.82],[.435,2.02],[0,2.02]].map(p=>new T.Vector2(...p)),base=[14,8].map(n=>new T.LatheGeometry(pr,n))
 const put=(x,z,yaw,v)=>{const l=near(x,z)<34?0:1,g=new T.Group();g.position.set(x,0,z);g.rotation.y=yaw;g.scale.setScalar(1.12);parent.add(g);g.add(new T.Mesh(base[l],stoneMat));if(v>=0){const m=new T.Mesh(geo[v][l],M.marmo);m.position.y=2;g.add(m)}}
 for(const p of f.posti)put(...p);for(const [x,z,yaw] of f.vuoti)put(x,z,yaw,-1)
}
