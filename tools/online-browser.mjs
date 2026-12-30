// node tools/online-browser.mjs [indirizzo] [cartella foto]  -> due browser veri: uno apre la stanza, l'altro entra scrivendo il numero, corrono e tornano alla stanza
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const url=process.argv[2]||'http://localhost:8787',out=process.argv[3]||'.'
const {chromium}=createRequire(import.meta.url)('/Users/geremia/Desktop/JobSearch/toy-planet/node_modules/playwright') // come tools/shot.mjs
const b=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']}),stanze=process.env.STANZE?'?stanze='+process.env.STANZE:''
async function open(opts,hash=''){const c=await b.newContext(opts),p=await c.newPage();p.errors=[];p.on('pageerror',e=>p.errors.push(e.message));await p.goto(url+'/'+stanze+hash);await p.waitForFunction(()=>window.ready===true,null,{timeout:120000});return p}
const A=await open({viewport:{width:1280,height:720}})
await A.click('.duo');await A.waitForTimeout(400);await A.screenshot({path:out+'/crea.png'});await A.click('.new');for(let i=0;i<4&&!await A.evaluate(()=>!!qa.net);i++){await A.click('#ss-menu .fwd');await A.waitForTimeout(700)}
await A.waitForSelector('#ss-stanza:not([hidden])',{timeout:120000});await A.waitForFunction(()=>qa.net.room?.seats[0]?.map===qa.net.room?.map,null,{timeout:120000})
const hash=await A.evaluate(()=>location.hash);console.log('stanza',hash)
const B=await open({viewport:process.env.VERTICALE?{width:390,height:844}:{width:844,height:390},hasTouch:true,isMobile:true})
const type=async n=>{for(const d of n)await B.click(`.tasti [data-n="${d}"]`)},bad=hash==='#10001'?'10002':'10001'
await B.click('.duo');await B.waitForTimeout(400);await B.screenshot({path:out+'/crea-telefono.png'});await B.click('.join');await type(bad);await B.waitForFunction(()=>document.querySelector('.stat').textContent.includes('Nessuna stanza'),null,{timeout:15000});await B.screenshot({path:out+'/numero-sbagliato.png'})
await type(hash.slice(1,5));await B.click('.tasti .del');await type(hash.slice(4));await B.screenshot({path:out+'/numero.png'})
await A.waitForFunction(()=>qa.net.room.seats.filter(s=>s&&s.map===qa.net.room.map).length===2,null,{timeout:120000});await A.waitForTimeout(1200)
await A.screenshot({path:out+'/stanza.png'});await B.screenshot({path:out+'/stanza-telefono.png'})
// AMICI=6: altri giocatori finti riempiono la stanza (entrano e poi tacciono: li guida il computer)
const {connect,STANZE}=await import('../public/net.js'),{RACERS}=await import('../public/racers.js'),ids=RACERS.map(r=>r.id),finti=[]
for(let i=0;i<+(process.env.AMICI||0);i++){const f=connect({server:process.env.STANZE||STANZE,code:hash.slice(1),key:'finto'+i+hash,ids,picks:()=>[...ids].sort(()=>Math.random()-.5),onRoom(r){if(r.seats[r.you]?.map!==r.map)f.send({t:'pronto',map:r.map})},onEvent(){},onFin(){},onNo(w){console.log('finto respinto',w)},onLost(){}});finti.push(f);await A.waitForTimeout(150)}
if(finti.length){await A.waitForFunction(n=>qa.net.room.seats.filter(s=>s&&s.map===qa.net.room.map).length===n,finti.length+2,{timeout:15000});await A.screenshot({path:out+'/stanza-piena.png'});console.log('ok stanza con',finti.length+2)}
await A.click('#ss-stanza .go');for(const p of [A,B]){await p.waitForFunction(()=>qa.mode==='race',null,{timeout:20000});await p.evaluate(()=>{qa.auto=true})}
await A.waitForTimeout(22000);await A.screenshot({path:out+'/gara.png'});await B.screenshot({path:out+'/gara-telefono.png'})
const see=p=>p.evaluate(()=>({t:qa.time,me:qa.me,s:qa.karts.map(k=>+k.s.toFixed(1)),rtt:qa.net.rtt,age:qa.net.age}));console.log(JSON.stringify(await see(A)),'\n'+JSON.stringify(await see(B)))
for(const p of [A,B])await p.evaluate(()=>{qa.karts[qa.me].s=1e5})
await A.waitForSelector('.res',{timeout:30000});await A.waitForTimeout(1500);await A.screenshot({path:out+'/arrivo.png'})
for(const p of [A,B]){await p.waitForSelector('.res .go');await p.evaluate(()=>document.querySelector('.res .go').click())}
await A.waitForFunction(()=>qa.mode==='menu'&&!qa.net.room.on,null,{timeout:60000});await A.waitForSelector('#ss-stanza:not([hidden])')
await A.click('.nextm');for(const p of [A,B])await p.waitForFunction(()=>qa.net.room.seats.filter(Boolean).every(s=>s.map===1),null,{timeout:180000})
await A.waitForTimeout(500);await A.click('#ss-stanza .go');await B.waitForFunction(()=>qa.mode==='race'&&qa.net.room.race===2,null,{timeout:20000})
console.log('ok seconda gara su un\'altra pista');console.log('errori',A.errors,B.errors);assert(!A.errors.length&&!B.errors.length);for(const f of finti)f.close();await b.close();process.exit(0)
