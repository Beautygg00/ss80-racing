// node tools/monumenti.mjs <cartella di openpadova> <cartella con node_modules/esbuild ed earcut>  -> public/monumenti.bin
// Cuoce Santo, Santa Giustina, statue del Prato e tram da https://github.com/Beautygg00/openpadova (rifacimento di Open Glasgow, codice MIT). Solo forme: i materiali li da' monumenti.js.
import fs from 'node:fs';import path from 'node:path';import zlib from 'node:zlib';import {createRequire} from 'node:module'
const [,,PAD,DEP]=process.argv,F=path.resolve(PAD,'src/features'),req=createRequire(path.resolve(DEP)+'/x.js'),out=path.join(import.meta.dirname,'../public/monumenti.bin')
const js=(await req('esbuild').build({stdin:{contents:`export {santo} from '${F}/monumenti/santo';export {giustina} from '${F}/monumenti/giustina';export {Shape} from '${F}/landmarks/kit';export {modulo} from '${F}/tram/carrozza'`,resolveDir:F},bundle:true,format:'esm',write:false,alias:{earcut:req.resolve('earcut')}})).outputFiles[0].text
const {santo,giustina,Shape,modulo}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
const bufs=[];let at=0
const put=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),o=at,pad=(4-b.length%4)%4;bufs.push(b,Buffer.alloc(pad));at+=b.length+pad;return o}
const pack=(P,N,I,k)=>({k,v:P.length/3,i:I.length,p:put(Int16Array.from(P,v=>Math.round(v*200))),n:put(Int8Array.from(N,v=>Math.round(v))),x:put(Uint16Array.from(I))})
// tipo di superficie di openpadova + colore -> materiale del gioco
const FAM={1:'marmo',2:'mattone',5:'coppi',10:'vetro',19:'piombo',24:'bronzo',28:'legno'}
const fam=(s,r,g,b)=>FAM[s]||(r>190&&b<100?'oro':(r+g+b)/3<75?'buio':r-b>60?'coppi':g>r?'bronzo':'marmo')
const head={case:{},statue:[],posti:[]}
for(const [n,m] of Object.entries({santo,giustina})){
 const e=head.case[n]={x:m.x,z:m.z,yaw:+m.yaw.toFixed(5),lod:[]}
 for(const l of [1,2]){
  const s=new Shape(l);m.build(s);const o=s.done(),G={}
  for(let k=0;k<o.index.length;k+=3){const a=o.index[k],f=fam(o.kind[a*4],o.color[a*4],o.color[a*4+1],o.color[a*4+2]),g=G[f]??={P:[],N:[],I:[],m:new Map()}
   for(const v of [a,o.index[k+1],o.index[k+2]]){let j=g.m.get(v);if(j===undefined){j=g.P.length/3;g.m.set(v,j);for(let c=0;c<3;c++){g.P.push(o.position[v*3+c]);g.N.push(o.normal[v*4+c]/32767*127)}}g.I.push(j)}}
  e.lod.push(Object.entries(G).map(([k,g])=>{if(g.P.length/3>65535)throw k;return pack(g.P,g.N,g.I,k)}));console.log(n,l,o.index.length/3,Object.entries(G).map(([k,g])=>k+' '+g.I.length/3).join(', '))
 }
}
{const b=fs.readFileSync(F+'/prato/statue.bin'),n=b.readUInt32LE(0),h=JSON.parse(b.subarray(4,4+n)),ab=b.buffer.slice(b.byteOffset+4+n,b.byteOffset+b.length)
 head.statue=h.map(l=>l.slice(1).map(q=>{const p=new Int16Array(ab,q.p,q.v*4),m=new Int8Array(ab,q.n,q.v*4);return {raw:1,v:q.v,i:q.i,p:put(Int16Array.from({length:q.v*3},(_,i)=>p[(i/3|0)*4+i%3])),n:put(Int8Array.from({length:q.v*3},(_,i)=>m[(i/3|0)*4+i%3])),x:put(new Uint16Array(ab,q.x,q.i))}}))
 const d=JSON.parse(fs.readFileSync(F+'/prato/dati.json'));head.posti=d.statue.map(s=>s.slice(0,4));head.vuoti=d.vuoti}
// Translohr: tre casse (muso davanti, centrale, coda), +z avanti
const TINTA=([r,g,b],luce)=>luce===1?(g>.5?'faro':'stop'):b>.09&&r<.02?'blu':r>.5?'chiaro':r>.6?'ambra':b>.045&&r>.03&&r<.04?'vetro':'scuro'
head.tram=[[1,9.4],[0,5.6],[-1,9.4]].map(([m,len])=>{const f=modulo(len,m),G={};for(let k=0;k<f.I.length;k++){const v=f.I[k],a=f.I[k-k%3],q=TINTA(f.C.slice(a*3,a*3+3),f.M[a*2+1]),g=G[q]??={P:[],N:[],I:[],m:new Map()};let j=g.m.get(v);if(j===undefined){j=g.P.length/3;g.m.set(v,j);for(let c=0;c<3;c++){g.P.push(f.P[v*3+c]);g.N.push(f.N[v*3+c]*127)}}g.I.push(j)}
 console.log('tram',m,f.I.length/3,Object.keys(G).join());return {len,parti:Object.entries(G).map(([k,g])=>pack(g.P,g.N,g.I,k))}})
let H=Buffer.from(JSON.stringify(head));H=Buffer.concat([H,Buffer.alloc((4-(H.length+4)%4)%4,32)]);const L=Buffer.alloc(4);L.writeUInt32LE(H.length)
fs.writeFileSync(out,zlib.gzipSync(Buffer.concat([L,H,...bufs]),{level:9}));console.log('monumenti.bin',Math.round(fs.statSync(out).size/1024)+' KB')
