import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
process.chdir(path.dirname(fileURLToPath(import.meta.url)))
const TYPE={js:'text/javascript',html:'text/html; charset=utf-8',css:'text/css',json:'application/json',png:'image/png',jpg:'image/jpeg',webp:'image/webp',svg:'image/svg+xml',bin:'application/octet-stream',glb:'model/gltf-binary'}
const LIB={'/round.js':'node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js','/merge.js':'node_modules/three/examples/jsm/utils/BufferGeometryUtils.js','/gltf.js':'node_modules/three/examples/jsm/loaders/GLTFLoader.js'}
const server=http.createServer((req,res)=>{
 let p=req.url.split('?')[0]
 if(p==='/')p='/index.html'
 const f=LIB[p]||(/^\/three\.(module|core)\.js$/.test(p)?'node_modules/three/build'+p:/^\/[\w.-]+\.\w+$/.test(p)&&TYPE[p.split('.').pop()]?'public'+p:null)
 if(!f||!fs.existsSync(f)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',TYPE[f.split('.').pop()]);res.setHeader('Cache-Control','no-cache')
 fs.createReadStream(f).pipe(res)
})
// Le stanze online stanno su Cloudflare (online/worker.js), anche quando il gioco si apre da qui.
server.listen(process.env.PORT||8090,()=>console.log('SS80 Racing: http://localhost:'+(process.env.PORT||8090)))
