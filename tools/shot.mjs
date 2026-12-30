// node tools/shot.mjs out.png "studio.html?live=gere&a=0,40,90,180" [larghezza altezza]
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('/Users/geremia/Desktop/JobSearch/toy-planet/node_modules/playwright')
const [,,out,url,w=1400,h=560]=process.argv
const b=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']})
const p=await b.newPage({viewport:{width:+w,height:+h}})
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',e=>{if(['error','warning'].includes(e.type()))console.log(e.text().slice(0,600))})
const t=Date.now();await p.goto((process.env.BASE||'http://localhost:8091/')+url);await p.waitForFunction(()=>window.ready,null,{timeout:60000}).catch(e=>console.log('timeout'))
await p.waitForTimeout(150);await p.screenshot({path:out});console.log(out,Date.now()-t,'ms');await b.close()
