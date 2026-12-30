const {chromium}=require('/Users/geremia/Desktop/JobSearch/toy-planet/node_modules/playwright')
;(async()=>{
let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:960,height:540}})
p.on('pageerror',e=>console.log(e.message));p.on('console',e=>{if(e.type()==='error')console.log(e.text())})
let q=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
q.on('pageerror',e=>console.log(e.message))
for(let page of [p,q])await page.route('**/game.js',async route=>{
 const response=await route.fetch()
 await route.fulfill({response,body:(await response.text())+`;window.qa={cars,L,pose,begin,get mode(){return mode},win(){let c=cars[me];spawn(c,L*3-.4,0);c.vx=sin(c.a)*10;c.vz=-cos(c.a)*10;startAt=performance.now()-172000},skip(){celebration=4.96}}`})
})
await p.goto('http://localhost:8090/')
await p.waitForFunction(()=>window.qa)
await p.screenshot({path:'/tmp/v2desk.jpg'})
await p.click('#online')
await q.goto(p.url())
await q.waitForFunction(()=>window.qa)
await q.screenshot({path:'/tmp/v2phone.jpg'})
await q.click('#online')
await p.waitForSelector('#hud')
await p.keyboard.down('ArrowUp')
await p.waitForTimeout(7200)
console.log(await p.evaluate(()=>qa.cars.map(c=>[c.v,c.s])))
await q.screenshot({path:'/tmp/v2mobile.jpg'})
await p.evaluate(()=>qa.win())
for(let page of [p,q]){await page.waitForFunction(()=>qa.mode==='celebrate',null,{timeout:6000});await page.evaluate(()=>qa.skip());await page.waitForSelector('#retry');console.log(await page.innerText('#middle'))}
}finally{await b.close()}
})()
