// ONLINE fino a 8. Ogni telefono muove il suo kart e lo racconta agli altri; la stanza su Cloudflare (online/worker.js) inoltra.
// I kart del computer li muove una persona sola: il posto sveglio piu' basso. Se esce, tocca al successivo.
// Ritardo: ogni pacchetto porta l'ora comune, chi riceve porta avanti il kart di quel tempo. Senza Three: gira anche in Node (tools/online-test.mjs).
const {sin,cos,max,min,hypot,round,exp,atan2,PI,abs}=Math,clamp=(v,a,b)=>max(a,min(b,v)),angle=a=>atan2(sin(a),cos(a))
export const SITO='https://beautygg00.github.io/ss80-racing' // dove si gioca: finisce negli inviti
export const STANZE='https://ss80-racing.baratin-geremia.workers.dev' // il server delle stanze, sempre lo stesso da qualunque pagina
export const VERSIONE='4'            // alzala quando cambiano pacchetti, piste o regole: chi ha la pagina vecchia viene avvisato
export const SEND=1/15               // secondi fra due pacchetti: ogni messaggio in arrivo consuma la quota gratuita di Cloudflare

// ---- pacchetto: 6 byte di testa + 36 per kart ----
const T=['boost','spin','launch','star','ghost','shrink','squash','stun','blind'],HEAD=6,SIZE=36
export function pack(seat,race,ms,karts,track){
 const v=new DataView(new ArrayBuffer(HEAD+SIZE*karts.length));v.setUint8(0,seat);v.setUint8(1,race&255);v.setUint32(2,max(0,round(ms+1e4)))
 karts.forEach((c,i)=>{let o=HEAD+i*SIZE;const i16=(x,k)=>{v.setInt16(o,clamp(round((x||0)*k),-32767,32767));o+=2}
  v.setUint8(o,c.slot);o++
  for(const f of ['s','x','z']){v.setFloat32(o,c[f]);o+=4}
  i16(c.d,1e3);i16(c.y-track.baseHeightAt(c.s),200);i16(angle(c.a),1e4);i16(c.yaw,5e3);i16(c.v,400);i16(c.rate,2e3)
  v.setInt8(o++,clamp(round((c.turn||0)*100),-127,127))
  for(const f of T)v.setUint8(o++,min(255,Math.ceil((c[f]||0)*20)))
  v.setUint8(o,min(15,c.coins|0)|(c.drift.dir+1)<<4|c.drift.tier<<6)})
 return v.buffer
}
export function unpack(b,track){
 const v=new DataView(b),n=(b.byteLength-HEAD)/SIZE;if(n<0||n%1)return null
 const list=[];for(let i=0;i<n;i++){let o=HEAD+i*SIZE;const i16=k=>{o+=2;return v.getInt16(o-2)/k},c={slot:v.getUint8(o++)}
  for(const f of ['s','x','z']){c[f]=v.getFloat32(o);o+=4}
  c.d=i16(1e3);c.h=i16(200);c.a=i16(1e4);c.yaw=i16(5e3);c.v=i16(400);c.rate=i16(2e3);c.turn=v.getInt8(o++)/100
  for(const f of T)c[f]=v.getUint8(o++)/20
  const k=v.getUint8(o);c.coins=k&15;c.dir=(k>>4&3)-1;c.tier=k>>6;list.push(c)}
 return {seat:v.getUint8(0),race:v.getUint8(1),ms:v.getUint32(2)-1e4,karts:list}
}
// porta avanti di t secondi una posizione ricevuta
export function advance(o,t){const a=o.a+o.rate*t/2;o.x+=sin(a)*o.v*t;o.z-=cos(a)*o.v*t;o.s+=o.v*t*.98;o.a+=o.rate*t;for(const f of T)o[f]=max(0,o[f]-t)}
// kart di un altro: corre da solo con l'ultima velocita' nota e corregge l'errore poco a poco, senza restare indietro
export function follow(c,h,track){
 const o=c.net;if(!o)return
 o.age=(o.age||0)+h;if(o.age>.6){o.v*=1-min(1,h*2);o.rate=0} // pacchetti fermi: rallenta invece di sparire nei muri
 const a=o.a+o.rate*h/2;c.x+=sin(a)*o.v*h;c.z-=cos(a)*o.v*h;c.s+=o.v*h*.98;c.a+=o.rate*h
 advance(o,h)
 const k=1-exp(-h*11),far=hypot(o.x-c.x,o.z-c.z)>9,q=far?1:k,y=track.baseHeightAt(o.s)+o.h
 for(const f of ['x','z','s','d','v','turn','yaw'])c[f]+=(o[f]-c[f])*q
 c.y+=(y-c.y)*(far?1:1-exp(-h*18));c.a=angle(c.a+angle(o.a-c.a)*q)
 c.rate=o.rate;c.vx=sin(c.a)*c.v;c.vz=-cos(c.a)*c.v;c.air=o.h>.05?1:0
 for(const f of T)c[f]=o[f]
 c.coins=o.coins;c.drift.dir=o.dir;c.drift.tier=o.tier
 const p=track.pose(c.s);c.i=p.i;c.road=p.a;c.width=p.w
}
const MOVING=new Set(['token','boccia','boccia3','rossa','falce','mozzarella','gocce','cimelio','penny'])

// ---- collegamento ----
// ids = id dei piloti nell'ordine degli slot. picks = pilota voluto, poi gli altri (se e' preso si passa al successivo)
export function connect({server,code,key,make=false,map=0,picks,ids,onRoom,onEvent,onFin,onNo,onLost,WS=globalThis.WebSocket}){
 let ws=null,done=false,tries=0,room=null,drivers=[],off=0,best=1e9,pings=0,timer=0,retry=0,sent=0,quiSent=0,wait=0
 const api={
  get room(){return room},get rtt(){return best===1e9?0:best},get open(){return ws?.readyState===1},
  now:()=>Date.now()+off,
  elapsed:()=>room?(Date.now()+off-room.at)/1000:0,
  humans:()=>room?room.run.map(p=>p?ids.indexOf(p):-1).filter(i=>i>=0):[],
  owns:slot=>!!room&&drivers[slot]===room.you,
  person:slot=>!!room&&room.run.some(p=>p&&ids.indexOf(p)===slot),
  send:m=>{if(ws?.readyState===1)ws.send(JSON.stringify({...m,race:room?.race}))},
  event:ev=>api.send({t:'ev',ev,at:Math.round(api.now())}),
  // da chiamare a ogni quadro di gara
  state(karts,track){
   const t=Date.now()/1000;if(!room?.on||ws?.readyState!==1)return
   if(room.run[room.you]&&!room.seats[room.you]?.on){ // si riprende il volante solo quando si sa dove il computer ha portato il kart
    const c=karts[ids.indexOf(room.run[room.you])];wait||=t;if(t-quiSent>1&&(c?.net||t-wait>2)){quiSent=t;api.send({t:'qui'})}return}
   wait=0
   if(t-sent<SEND-.004)return;sent=t
   const mine=karts.filter(c=>api.owns(c.slot));if(mine.length)ws.send(pack(room.you,room.race,api.elapsed()*1000,mine,track))
  },
  receive(b,karts,track){
   const m=unpack(b,track);if(!m||!room||m.race!==(room.race&255))return
   const age=clamp(api.elapsed()-m.ms/1000,0,.35);api.age=api.age==null?age:api.age*.95+age*.05
   for(const o of m.karts){const c=karts[o.slot];if(!c||drivers[o.slot]!==m.seat||m.seat===room.you)continue;advance(o,age);c.net=o}
  },
  close(){done=true;clearTimeout(timer);clearTimeout(retry);try{ws?.close(1000)}catch{}},
  hide(b){if(b&&room?.on)api.send({t:'via da qui'});else if(!b&&!done&&ws?.readyState>1){clearTimeout(retry);open()}}
 }
 function assign(){
  drivers=[];const awake=room.seats.map((s,i)=>s?.on&&room.run[i]?i:-1).filter(i=>i>=0),bot=awake.length?awake[0]:-1
  ids.forEach((id,slot)=>{const i=room.run.indexOf(id);drivers[slot]=i>=0&&awake.includes(i)?i:bot})
 }
 function ping(){if(ws?.readyState!==1)return;ws.send(JSON.stringify({t:'p',c:Date.now()}));pings++;if(pings<6||room?.on)timer=setTimeout(ping,pings<6?250:6000);else timer=0}
 function open(){
  const w=ws=new WS(server.replace(/^http/,'ws')+'/stanza/'+code+'?'+new URLSearchParams({k:key,v:VERSIONE,map,pick:picks().join(','),...(make?{make:1}:{})}))
  w.binaryType='arraybuffer';let no=false
  w.onopen=()=>{tries=0;pings=0;best=1e9;clearTimeout(timer);ping()}
  w.onmessage=e=>{if(ws!==w)return
   if(typeof e.data!=='string'){api.onState?.(e.data);return}
   const m=JSON.parse(e.data)
   if(m.t==='p'){const r=Date.now()-m.c;if(r<=best+2){best=min(best,r);off=m.s+r/2-Date.now()}else best+=.5}
   else if(m.t==='r'){if(!room)off=m.now-Date.now();room=m;assign();if(m.on&&!timer)ping();onRoom(m)}
   else if(m.t==='ev'){
    const ev=m.ev,age=clamp((api.now()-m.at)/1000,0,.35)
    if(ev?.t==='use'&&!ev.back&&MOVING.has(ev.kind))ev.s+=max(30,ev.v||0)*age // il tiro parte gia' avanti del tempo di viaggio
    onEvent(ev)}
   else if(m.t==='fin')onFin(m.slot,m.time)
   else if(m.t==='no'){no=true;done=true;onNo(m.why)}}
  w.onclose=e=>{if(ws!==w||done)return;if(e.code===4001){done=true;return onNo('altrove')}
   onLost();if(++tries>12){done=true;return onNo('rete')}
   retry=setTimeout(open,min(4000,300*1.6**tries))}
  w.onerror=()=>{}
 }
 open();return api
}
