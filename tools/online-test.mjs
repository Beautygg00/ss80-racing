// node tools/online-test.mjs [indirizzo] [persone] [ritardo aggiunto ms] [secondi]  -> gara vera fra giocatori simulati attraverso la stanza.
// Ogni giocatore ha la sua copia della gara. Misura: ritardo dei pacchetti e distanza fra dove un kart e' davvero e dove lo vedono gli altri.
// Controlla anche: capo che cade e rientra, computer che passa di mano, tempi uguali per tutti, nono giocatore respinto.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {circuit,makeKart,spawn,step,interact,hurt,giveBoost} from '../public/drive.js'
import {racingLine,makeBot} from '../public/ai.js'
import {RACERS} from '../public/racers.js'
import {TRACKS} from '../public/tracks.js'
import {createLogic} from '../public/items-logic.js'
import {connect,follow} from '../public/net.js'
const server=process.argv[2]||'http://localhost:8787',N=+process.argv[3]||8,LAG=+process.argv[4]||0,SEC=+process.argv[5]||60,GIRI=+process.env.GIRI||9
const city=JSON.parse(fs.readFileSync(new URL('../public/padova.json',import.meta.url))),H=1/120,ids=RACERS.map(r=>r.id),code=String(10000+Math.floor(Math.random()*90000))
const wait=ms=>new Promise(ok=>setTimeout(ok,ms)),until=async(f,ms=6000)=>{const t=Date.now();while(!f()&&Date.now()-t<ms)await wait(10);return Date.now()-t},pct=(a,p)=>{a.sort((x,y)=>x-y);return a[Math.floor(a.length*p)]??NaN}
let sentBytes=0,gotBytes=0,sentMsgs=0
// rete lenta finta: ritardo piu' un po' di tremolio, senza cambiare l'ordine
class Slow extends WebSocket{
 constructor(u){super(u);this.next=0}
 send(m){sentMsgs++;sentBytes+=m.length??m.byteLength;if(!LAG)return super.send(m);const at=Math.max(this.next,Date.now()+LAG*(.8+Math.random()*.6));this.next=at;setTimeout(()=>{if(this.readyState===1)super.send(m)},at-Date.now())}
}
const T=TRACKS[0]
function player(n){
 const track=circuit(city.routes[T.route],T),line=racingLine(track),karts=RACERS.map((r,i)=>makeKart(i,r,true)),P={n,karts,track,race:0,ages:[],why:null,hits:0,uses:0,moves:new Set()}
 let bots=[],logic=null,seed=1,acc=0,last=0,t=0;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
 const order=()=>[...karts].sort((a,b)=>(a.finish??1e9)-(b.finish??1e9)||b.s-a.s);P.order=order
 function begin(r){P.race=r.race;seed=Math.max(1,r.seed%2147483646)
  karts.forEach((c,i)=>{c.net=null;c.finish=undefined;c.item=null;spawn(track,c,-7-i*2.6,i%2?2.3:-2.3)});bots=karts.map((c,i)=>makeBot(track,line,c,i,rnd))
  logic=createLogic({track,karts,laps:GIRI,act:{hurt,giveBoost},rand:Math.random,hooks:{owns:c=>P.net.owns(c.slot),rank:c=>order().indexOf(c)+1,raceTime:()=>P.net.elapsed(),send:ev=>P.net.event(ev),onHit(){P.hits++}},emit(k,d){if(k==='use'){P.uses++;if(d.ev.sp)P.moves.add(d.kind)}}});logic.reset();for(const c of karts)c.sp=1 // mosse subito cariche: cosi' passano tutte dalla rete
  ;acc=0;last=0}
 P.join=(key='k'+n+code)=>{P.key=key;P.net=connect({server,code:P.code||code,key,make:P.make??n===0,map:0,ids,picks:()=>[ids[0],...ids.slice(1).sort(()=>Math.random()-.5)],WS:Slow,
  onRoom(r){P.room=r;if(r.seats[r.you]?.map!==r.map)P.net.send({t:'pronto',map:r.map});if(r.on&&r.run[r.you]&&P.race!==r.race)begin(r)},
  onEvent:ev=>logic?.apply(ev),onFin(s,time){karts[s].finish=time},onLost(){P.lost=true},onNo(w){P.why=w}});
  P.net.onState=b=>{gotBytes+=b.byteLength;P.net.receive(b,karts,track)}}
 P.tick=()=>{const e=P.net.elapsed();if(!P.race||!P.room?.on||e<0)return
  acc=Math.min(acc+(last?e-last:0),.1);last=e
  while(acc>=H){acc-=H;for(const c of karts){if(!P.net.owns(c.slot)){follow(c,H,track);continue}
    c.net=null;const u=bots[c.slot](H,karts,null,e);if(u.reset)spawn(track,c,c.s,0);if(!c.finish)logic.botThink(c,H);c.tram>0?logic.ride(c,H):step(track,c,H,u);c.events.length=0
    if(!c.finish&&c.s>=GIRI*track.L){c.finish=e;P.net.send({t:'fin',slot:c.slot,time:e})}}
   interact(karts,H,c=>P.net.owns(c.slot))}
  logic.update(1/60);P.net.state(karts,track);if(P.net.age!=null)P.ages.push(P.net.age*1000)}
 return P
}
const all=Array.from({length:N},(_,i)=>player(i));
{const lost=player(20);lost.make=false;lost.join();await until(()=>lost.why);assert.equal(lost.why,'nessuna');console.log('ok numero mai creato: non si entra')}
for(const p of all){p.join();if(p.n===0)await until(()=>p.room);await wait(60)}
{const thief=player(21);thief.make=true;thief.join();await until(()=>thief.why);assert.equal(thief.why,'occupata');console.log('ok numero gia\' in uso: non si ruba')}
await until(()=>all.every(p=>p.room&&all[0].room.seats.filter(s=>s?.map===0).length===N));await wait(1200+LAG*4);for(const p of all)assert(p.room,'giocatore '+p.n+' non entrato: '+p.why)
all.sort((a,b)=>a.room.you-b.room.you) // in rete vera l'ordine d'ingresso non e' quello di partenza: il primo della lista e' chi comanda
assert.equal(new Set(all[0].room.seats.filter(Boolean).map(s=>s.p)).size,N,'piloti doppi')
if(N===8){const extra=player(8);extra.join();await until(()=>extra.why);assert.equal(extra.why,'piena');console.log('ok nono giocatore respinto')}
all[0].net.send({t:'via'});console.log('via ricevuto da tutti in',await until(()=>all.every(p=>p.race===1)),'ms');assert(all.every(p=>p.race===1),'via non arrivato')
console.log('ok via, scarto fra gli orologi',(Math.max(...all.map(p=>p.net.now()))-Math.min(...all.map(p=>p.net.now()))).toFixed(1),'ms; andata e ritorno col server',all.map(p=>p.net.rtt).join(' '),'ms')
const loop=setInterval(()=>{for(const p of all)if(!p.dead)p.tick()},1000/60)
await wait(6000);sentBytes=gotBytes=sentMsgs=0
const err=[],errBot=[],t0=Date.now();let worst=0
const probe=setInterval(()=>{const boss=all.find(p=>!p.dead);for(const slot of ids.keys()){const own=all.find(p=>!p.dead&&p.net.owns(slot));if(!own)continue;const a=own.karts[slot]
  for(const p of all)if(p!==own&&!p.dead&&!p.net.owns(slot)){const b=p.karts[slot],e=Math.hypot(a.x-b.x,a.z-b.z);(boss.net.person(slot)?err:errBot).push(e)}}},50)
await wait(SEC*500);const secs=(Date.now()-t0)/1000,up=sentBytes/secs/N,down=gotBytes/secs/N,msg=sentMsgs/secs
// il capo cade senza salutare: il suo kart e i kart del computer passano al secondo
if(N>1){
 const p0=all[0],slot=ids.indexOf(p0.room.run[p0.room.you]);const s0=all[1].karts[slot].s;p0.dead=true
 const t1=Date.now();while(!all[1].net.owns(slot)&&Date.now()-t1<9000)await wait(20);console.log('passaggio al computer dopo',Date.now()-t1,'ms',all[1].net.owns(slot)?'':JSON.stringify({io:all[1].room.you,boss:all[1].room.boss,race:all[1].room.race,on:all[1].room.on,seats:all[1].room.seats,why:all.map(p=>p.why),lost:all.map(p=>!!p.lost)}));assert(all[1].net.owns(slot),'il kart di chi e\' fermo non e\' passato');await wait(2500);assert(all[1].karts[slot].s>s0+10,'kart abbandonato fermo')
 console.log('ok telefono bloccato: guida il computer');p0.dead=false;await wait(3000+LAG*4);assert(p0.net.owns(slot),'non ha ripreso il volante');assert(Math.abs(p0.karts[slot].s-all[2%N].karts[slot].s)<12,'rientrato nel posto sbagliato')
 console.log('ok rientro: riprende il suo kart dove l\'aveva portato il computer')
}
await wait(SEC*500)
clearInterval(probe)
console.log(`pacchetti: eta' all'arrivo mediana ${pct(all.flatMap(p=>p.ages),.5).toFixed(0)} ms, 95% ${pct(all.flatMap(p=>p.ages),.95).toFixed(0)} ms`)
console.log(`errore di posizione persone: mediana ${pct(err,.5).toFixed(2)} m, 95% ${pct(err,.95).toFixed(2)} m, 99% ${pct(err,.99).toFixed(2)} m | computer: mediana ${pct(errBot,.5)?.toFixed(2)} m, 95% ${pct(errBot,.95)?.toFixed(2)} m`)
console.log(`a testa: su ${(up*8/1000).toFixed(0)} kbit/s, giu' ${(down*8/1000).toFixed(0)} kbit/s; messaggi in arrivo al server ${msg.toFixed(0)}/s`)
console.log('mosse personali viste',[...all[0].moves].join(' '));assert(all.every(p=>p.moves.size===all[0].moves.size),'mosse diverse')
console.log('oggetti usati visti da ognuno',all.map(p=>p.uses).join(' '),'| colpi',all.map(p=>p.hits).join(' '))
if(process.env.GIRI){for(let i=0;i<400&&!all.every(p=>p.karts.every(c=>c.finish));i++)await wait(500);const f=all.map(p=>p.order().map(c=>c.slot+':'+(c.finish||0).toFixed(2)).join());console.log(f[0]);assert(f.every(x=>x===f[0]),'classifiche diverse');console.log('ok stessa classifica e stessi tempi per tutti')}
clearInterval(loop);for(const p of all)p.net.close();setTimeout(()=>process.exit(0),400)
