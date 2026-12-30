// ONLINE: due persone sulla stessa rete, il server inoltra soltanto. Chi ha slot 0 (host) muove anche gli avversari.
export function connect({room,pick,onStart,onMessage,onLeave,onError}){
 const ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/'+room)
 let started=false
 ws.onopen=()=>ws.send(JSON.stringify({t:'join',pick}))
 ws.onmessage=e=>{const m=JSON.parse(e.data)
  if(m.t==='start'){started=true;onStart(m)}else if(m.t==='left')onLeave();else onMessage(m)}
 ws.onclose=()=>started?onLeave():onError()
 return {send:m=>{if(ws.readyState===1)ws.send(JSON.stringify(m))},close:()=>ws.close()}
}
const F=['s','d','x','z','y','a','yaw','v','turn','boost','spin','launch','star','ghost','shrink','squash','stun','blind','coins','rate']
const r3=v=>Math.round((v||0)*1000)/1000
export const pack=c=>[c.slot,...F.map(k=>r3(c[k])),c.drift.dir,c.drift.tier]
export function unpack(a){const o={slot:a[0]};F.forEach((k,i)=>o[k]=a[i+1]);o.dir=a[F.length+1];o.tier=a[F.length+2];return o}
