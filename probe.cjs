const {chromium}=require('/Users/geremia/Desktop/JobSearch/toy-planet/node_modules/playwright')
;(async()=>{
let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:960,height:540}})
p.on('pageerror',e=>console.log(e.message));p.on('console',e=>{if(e.type()==='error')console.log(e.text())})
await p.route('**/game.js',async route=>{
 const response=await route.fetch()
 await route.fulfill({response,body:(await response.text())+`;window.qa={cars,L,pose,begin,go(s){spawn(cars[me],s,0);cam=cars[me].a;startAt=performance.now()+1500},win(){spawn(cars[me],L*3-.4,0);cars[me].vx=sin(cam)*10;cars[me].vz=-cos(cam)*10;startAt=performance.now()-150000},skip(){celebration=3},get mode(){return mode}}`})
})
await p.goto('http://localhost:8090/'+(process.argv[2]||''))
await p.waitForFunction(()=>window.qa,null,{timeout:15000})
const shot=async n=>{await p.waitForTimeout(600);await p.screenshot({path:'/tmp/v2'+n+'.jpg',quality:92})}
await shot(0);await p.click('.driver:nth-child(2)');await shot(1);await p.click('#go');await shot(2);await p.evaluate(()=>qa.go(-9));await shot('grid');await p.keyboard.down('c');await shot('track');await p.keyboard.up('c');await p.evaluate(()=>qa.go(880));await shot('chase')
for(let s of [180,425,665,875]){await p.evaluate(s=>qa.go(s),s);await shot(s)}
await p.evaluate(()=>{qa.go(0);qa.win()});await p.waitForFunction(()=>qa.mode==='celebrate',null,{timeout:4500});await p.evaluate(()=>qa.skip());await shot(3)
}finally{await b.close()}
})()
