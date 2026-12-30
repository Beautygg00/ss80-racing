// npm test: guida senza grafica. Verifica pista, derapata, rampe e che gli avversari finiscano la gara.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {circuit,makeKart,spawn,step,interact,rocketStart,hurt,TUNE} from './public/drive.js'
import {racingLine,makeBot} from './public/ai.js'
import {RACERS} from './public/racers.js'
import {TRACKS} from './public/tracks.js'
const city=JSON.parse(fs.readFileSync('public/padova.json')),H=1/120
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
for(const T of TRACKS){
 const track=circuit(city.routes[T.route],T),line=racingLine(track)
 const karts=RACERS.map((r,i)=>makeKart(i,r,true)),bots=karts.map((c,i)=>makeBot(track,line,c,7-i>6?6:7-i,rnd))
 karts.forEach((c,i)=>spawn(track,c,-4-i*2.2,i%2?2:-2))
 let t=0,wall=0,mt=[0,0,0,0],resets=0,done=[]
 while(t<260&&done.length<8){
  for(const c of karts){const u=bots[c.slot](H,karts,null,t);if(u.reset){resets++;spawn(track,c,c.s,0)}step(track,c,H,u)
   for(const [e,v] of c.events){if(e==='wall')wall++;if(e==='mt')mt[v]++}c.events.length=0
   if(c.s>=(T.giri||3)*track.L&&!done.includes(c.slot)){done.push(c.slot);c.t=t}}
  interact(karts,H);t+=H
 }
 console.log(T.name,'L',track.L.toFixed(0),'tempi',karts.map(c=>c.racer.id+' '+(c.t||0).toFixed(1)).join(', '),'| muri',wall,'mini-turbo',mt.slice(1).join('/'),'reset',resets)
 const tt=karts.map(c=>c.t).sort((a,b)=>a-b);console.log('  distacco primo-ultimo',(tt[7]-tt[0]).toFixed(1)+' s, primo-secondo',(tt[1]-tt[0]).toFixed(1)+' s');assert(tt[7]-tt[0]>6,'avversari troppo uguali')
 assert.equal(done.length,8,'tutti al traguardo');assert(resets<4,'bot incastrati')
}
const track=circuit(city.routes[TRACKS[0].route],TRACKS[0]),c=makeKart(0,RACERS[0])
const run=(t,u)=>{for(let i=0;i<t/H;i++)step(track,c,H,typeof u==='function'?u(i*H):u)}
spawn(track,c,-9);run(.8,{brake:true});assert(c.s<-9,'retromarcia')
spawn(track,c,-9);run(3.2,{gas:true});assert(c.v>23,'accelerazione '+c.v)
c.events.length=0;run(.25,{gas:true,drift:true,steer:1});assert.equal(c.drift.dir,1,'derapata parte');run(.45,{gas:true,drift:true,steer:-.2});assert(c.drift.tier>=1,'scintille blu');run(.02,{gas:true});assert(c.boost>0,'mini-turbo');const v0=c.v;run(.3,{gas:true});assert(c.v>v0,'spinge')
spawn(track,c,10);assert.equal(rocketStart(c,1.7),'perfect');assert.equal(rocketStart(c,3),'stall')
spawn(track,c,20);c.v=20;assert(hurt(c));assert(!hurt(c),'protezione dopo il colpo');run(1.2,{gas:true});assert.equal(c.spin,0)
if(track.ramps.length){const [s,d]=track.ramps[0];spawn(track,c,s-8,d);c.v=25;let high=0;for(let i=0;i<150;i++){step(track,c,H,{gas:true,drift:c.air>.1&&c.air<.2&&c.fromRamp});high=Math.max(high,c.y)}console.log('salto',high);assert(high>1,'rampa '+high);assert(c.events.some(e=>e[0]==='trickland'),'trick')}
for(const k of ['x','z','a','v','s','d'])assert(Number.isFinite(c[k]))
console.log('ok')
