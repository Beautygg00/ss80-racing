// node tools/aggiorna-test.mjs cartella1 cartella2 ...  -> lo stesso browser apre il sito mentre passa da una versione alla successiva, con la cache di GitHub Pages (10 minuti)
// Ogni cartella e' uscita da tools/sito.sh. Controlla che si veda subito la versione nuova, con al massimo una ricarica e senza file mancanti.
import {createRequire} from 'node:module'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const {chromium}=createRequire(import.meta.url)('/Users/geremia/Desktop/JobSearch/toy-planet/node_modules/playwright') // come tools/shot.mjs
const TYPE={js:'text/javascript',html:'text/html',json:'application/json',txt:'text/plain',jpg:'image/jpeg',webp:'image/webp'},dirs=process.argv.slice(2);let dir=dirs[0]
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]).replace(/^\/gioco\//,'');if(!p)p='index.html';const f=path.join(dir,p)
 if(!f.startsWith(dir)||!fs.existsSync(f)){r.writeHead(404,{'cache-control':'max-age=600'});return r.end()}
 r.writeHead(200,{'content-type':TYPE[f.split('.').pop()]||'application/octet-stream','cache-control':'max-age=600'});fs.createReadStream(f).pipe(r)}).listen(0)
const url=`http://localhost:${srv.address().port}/gioco/`,b=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']}),c=await b.newContext({viewport:{width:900,height:500}})
let open=null
for(const d of dirs){
 dir=d;const want=fs.existsSync(d+'/versione.txt')?fs.readFileSync(d+'/versione.txt','utf8').trim():'vecchia'
 const visit=async(p,go,name)=>{let loads=0;const bad=[],on=r=>{if(r.status()===404)bad.push(r.url())},ld=()=>loads++;p.on('response',on);p.on('load',ld);await go();await p.waitForTimeout(1500);await p.waitForFunction(()=>window.ready===true,null,{timeout:60000})
  const got=await p.evaluate(()=>[...new Set(performance.getEntriesByType('resource').map(r=>r.name.match(/\/g-(\w+)\//)?.[1]).filter(Boolean))].join()||'vecchia');p.off('response',on);p.off('load',ld);console.log(name,'->',got,'caricamenti',loads,'mancanti',bad.length);assert.equal(got,want);assert(loads<=2,'troppe ricariche');assert.equal(bad.length,0,bad.join())}
 if(open)await visit(open,()=>open.evaluate(()=>document.dispatchEvent(new Event('visibilitychange'))),'scheda rimasta aperta')
 const p=await c.newPage();await visit(p,()=>p.goto(url+'#12345'),'riapre il link');assert(p.url().endsWith('#12345'),'invito perso')
 await p.goto('about:blank');await p.goto(url);await p.waitForFunction(()=>window.ready===true,null,{timeout:60000})
 if(open)await open.close();open=want==='vecchia'?null:p;if(!open)await p.close()
}
console.log('ok');await b.close();process.exit(0)
