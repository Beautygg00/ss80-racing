// node tools/race-sim.mjs [gare] : gare intere con soli avversari, senza grafica. Conta mosse speciali, oggetti e colpi.
import fs from 'node:fs'
import {circuit,makeKart,spawn,step,interact,hurt,giveBoost} from '../public/drive.js'
import {racingLine,makeBot} from '../public/ai.js'
import {RACERS} from '../public/racers.js'
import {TRACKS} from '../public/tracks.js'
import {createLogic,CHARGE} from '../public/items-logic.js'
import {tramLogic} from '../public/tram.js'
const city=JSON.parse(fs.readFileSync(new URL('../public/padova.json',import.meta.url))),H=1/120,N=+process.argv[2]||3
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
for(const T of TRACKS){
 const use={},hit={},sp=RACERS.map(()=>0),place={};let time=0,hits=0,first=0,span=0
 for(let g=0;g<N;g++){
  const track=circuit(city.routes[T.route],T),line=racingLine(track),karts=RACERS.map((r,i)=>makeKart(i,r,true)),tram=T.tram&&!process.env.SENZATRAM?track.tram=tramLogic(track,city,T.tram):null,start=[...karts].sort(()=>rnd()-.5)
  start.forEach((c,i)=>spawn(track,c,-7-i*2.6,i%2?2.3:-2.3));const bots=karts.map(c=>makeBot(track,line,c,start.indexOf(c),rnd))
  let t=0;const order=()=>[...karts].sort((a,b)=>(a.finish??1e9)-(b.finish??1e9)||b.s-a.s)
  const logic=createLogic({track,karts,laps:T.giri||3,act:{hurt,giveBoost},rand:rnd,hooks:{owns:()=>true,rank:c=>order().indexOf(c)+1,raceTime:()=>t,onHit(v,k){hits++;hit[k]=(hit[k]||0)+1}},
   emit(n,d){if(n==='use'){if(d.ev.sp)sp[d.c.slot]++;else use[d.kind]=(use[d.kind]||0)+1}}})
  logic.reset()
  while(t<400&&karts.some(c=>!c.finish)){
   for(const c of karts){const u=bots[c.slot](H,karts,null,t);if(u.reset)spawn(track,c,c.s,0);if(!c.finish)logic.botThink(c,H);c.tram>0?logic.ride(c,H):step(track,c,H,u);if(tram?.hit(c,H,t)){hits++;hit['tram in strada']=(hit['tram in strada']||0)+1}
    for(const [e,v] of c.events)if(e==='mt')logic.charge(c,CHARGE.mt*v);else if(e==='trickland')logic.charge(c,CHARGE.trick);c.events.length=0
    if(!c.finish&&c.s>=(T.giri||3)*track.L)c.finish=t}
   interact(karts,H);if(Math.round(t/H)%2===0)logic.update(H*2);t+=H
  }
  const o=order();time+=o[0].finish;span+=o[7].finish-o[0].finish
 }
 const f=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+(v/N).toFixed(1)).join(', ')
 console.log(T.name,'| gara',(time/N).toFixed(0)+' s, primo-ultimo',(span/N).toFixed(0)+' s\n  mosse speciali a testa',sp.map((v,i)=>RACERS[i].id+' '+(v/N).toFixed(1)).join(', '),'\n  oggetti',f(use),'\n  colpi',(hits/N).toFixed(0)+':',f(hit))
}
