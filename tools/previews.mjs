// node tools/previews.mjs [query]  -> foto delle mappe per il menu: public/pista-<query>.jpg. Rifalle quando la citta' cambia. Serve il gioco acceso sulla 8091.
import {createRequire} from 'node:module'
import {TRACKS} from '../public/tracks.js'
const {chromium}=createRequire(import.meta.url)('/Users/geremia/Desktop/JobSearch/toy-planet/node_modules/playwright')
const b=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']})
for(const t of TRACKS)if(!process.argv[2]||process.argv[2]===t.query){
 const p=await b.newPage({viewport:{width:1600,height:1000}});p.on('pageerror',e=>console.log('ERR',e.message))
 await p.goto((process.env.BASE||'http://localhost:8091/')+'?'+t.query);await p.waitForFunction(()=>window.ready,null,{timeout:90000})
 // photo:[s,d,altezza,metri guardati avanti] in tracks.js, se la vista predefinita non piace
 await p.evaluate(v=>{qa.begin({seed:1});qa.photo(v)},t.photo||[20,-2,5,45])
 await p.addStyleTag({content:'#ss-hud,#ss-menu,#osm,#load{display:none!important}'});await p.waitForTimeout(700)
 await p.screenshot({path:`public/pista-${t.query}.jpg`,type:'jpeg',quality:82});console.log(t.query);await p.close()
}
await b.close()
