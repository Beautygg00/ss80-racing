import os from 'node:os'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {WebSocketServer} from 'ws'
process.chdir(path.dirname(fileURLToPath(import.meta.url)))
const TYPE={js:'text/javascript',html:'text/html; charset=utf-8',css:'text/css',json:'application/json',png:'image/png',jpg:'image/jpeg',webp:'image/webp',svg:'image/svg+xml',bin:'application/octet-stream',glb:'model/gltf-binary'}
const LIB={'/round.js':'node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js','/merge.js':'node_modules/three/examples/jsm/utils/BufferGeometryUtils.js','/gltf.js':'node_modules/three/examples/jsm/loaders/GLTFLoader.js'}
const server=http.createServer((req,res)=>{
 let p=req.url.split('?')[0]
 if(p==='/lan')return res.end(Object.values(os.networkInterfaces()).flat().find(a=>a.family==='IPv4'&&!a.internal)?.address||'')
 if(p==='/')p='/index.html'
 const f=LIB[p]||(/^\/three\.(module|core)\.js$/.test(p)?'node_modules/three/build'+p:/^\/[\w.-]+\.\w+$/.test(p)&&TYPE[p.split('.').pop()]?'public'+p:null)
 if(!f||!fs.existsSync(f)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',TYPE[f.split('.').pop()]);res.setHeader('Cache-Control','no-cache')
 fs.createReadStream(f).pipe(res)
})
// Stanze da due: il primo che entra e' l'host. Il server inoltra i messaggi all'altro e basta.
const rooms=new Map(),IDS=['gere','nick','ale','gabri','andre','pietro','tonino','misterioso']
new WebSocketServer({server,maxPayload:8192}).on('connection',(s,r)=>{
 const k=r.url.slice(1)
 if(!/^\d[a-f0-9]{12}$/.test(k))return s.close()
 const a=rooms.get(k)||[]
 if(a.length>=2)return s.close()
 rooms.set(k,a);a.push(s)
 const other=()=>a.find(x=>x!==s)
 s.on('message',b=>{
  const text=b.toString()
  if(!s.pick){
   let m;try{m=JSON.parse(text)}catch{return}
   if(m?.t!=='join'||!IDS.includes(m.pick))return
   s.pick=m.pick
   if(a.length===2&&a.every(x=>x.pick)){
    if(a[0].pick===a[1].pick)a[1].pick=IDS.find(i=>i!==a[0].pick)
    const seed=Math.floor(Math.random()*1e9);a.live=true
    a.forEach((x,i)=>x.send(JSON.stringify({t:'start',host:i===0,me:x.pick,peer:a[1-i].pick,seed})))
   }
  }else if(a.live&&other()?.readyState===1)other().send(text)
 })
 s.on('close',()=>{
  const o=other();a.splice(a.indexOf(s),1)
  if(a.live){if(rooms.get(k)===a)rooms.delete(k);if(o?.readyState===1)o.send('{"t":"left"}')}
  else if(!a.length&&rooms.get(k)===a)rooms.delete(k)
 })
 s.on('error',()=>{})
})
server.listen(process.env.PORT||8090,()=>console.log('SS80 Racing: http://localhost:'+(process.env.PORT||8090)))
