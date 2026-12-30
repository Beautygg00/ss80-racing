// STANZE ONLINE, fino a 8 persone. La gara gira su ogni telefono: la stanza inoltra, tiene l'orologio comune e l'elenco di chi c'e'.
// Messaggi binari = posizioni dei kart (primo byte: posto di chi manda), solo inoltrati. Testo = JSON.
// Comanda (sceglie la pista, da' il via) il posto collegato piu' basso. Chi guida i posti vuoti lo decide public/net.js dall'elenco.
import {DurableObject} from 'cloudflare:workers'
const MAX=8,BIG=4096,SILENT=2500,RATE=90
const HOME=/^https:\/\/beautygg00\.github\.io$|^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/

export default {
 async fetch(request,env){
  const url=new URL(request.url),code=url.pathname.match(/^\/stanza\/(\d{5})$/)?.[1]
  if(!code)return new Response('Non trovato',{status:404})
  if(request.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response('Solo WebSocket',{status:426})
  const from=request.headers.get('Origin')
  if(from&&from!==url.origin&&!HOME.test(from))return new Response('Origine non ammessa',{status:403})
  return env.ROOMS.getByName(code).fetch(request)
 }
}

export class Room extends DurableObject{
 constructor(ctx,env){
  super(ctx,env);this.heard=[];this.count=[];this.checked=0
  ctx.blockConcurrencyWhile(async()=>{this.r=await ctx.storage.get('room')||null})
 }
 socket(i){return this.ctx.getWebSockets('p'+i).find(w=>w.readyState===WebSocket.OPEN&&!w.deserializeAttachment()?.old)}
 all(){return this.ctx.getWebSockets().filter(w=>w.readyState===WebSocket.OPEN&&!w.deserializeAttachment()?.old)}
 boss(){return this.r.seats.findIndex((s,i)=>s&&this.socket(i))}
 // allowUnconfirmed: senza, Cloudflare trattiene i pacchetti in uscita finche' la scrittura non e' confermata
 save(){return this.ctx.storage.put('room',this.r,{allowUnconfirmed:true})}
 // elenco a tutti, e salvato: la stanza puo' addormentarsi mentre si aspetta
 tell(){
  const r=this.r,boss=this.boss(),now=Date.now()
  for(const w of this.all())w.send(JSON.stringify({t:'r',you:w.deserializeAttachment().seat,boss,now,map:r.map,race:r.race,on:r.on,at:r.at,seed:r.seed,run:r.run,fins:r.fins,
   seats:r.seats.map((s,i)=>s&&(this.socket(i)||r.on&&r.run[i])?{p:s.p,on:!!this.socket(i)&&!s.away,map:s.map,back:s.back}:null)}))
  this.save()
 }
 async fetch(request){
  const q=new URL(request.url).searchParams,k=(q.get('k')||'').slice(0,40),v=(q.get('v')||'').slice(0,12),picks=(q.get('pick')||'').split(',').filter(p=>/^[a-z]{2,16}$/.test(p)).slice(0,24)
  const {0:client,1:ws}=new WebSocketPair(),no=why=>{ws.accept();ws.send(JSON.stringify({t:'no',why}));ws.close(4000,why);return new Response(null,{status:101,webSocket:client})}
  if(!k||!picks.length)return no('dati')
  // make = chi crea la stanza. Un numero gia' in uso non si ruba, uno mai creato non si apre
  const make=!!q.get('make')
  if(make&&this.r&&!this.r.seats.some(s=>s?.k===k))return no('occupata')
  if(!make&&!this.r)return no('nessuna')
  if(!this.r)this.r={v,map:Math.max(0,Math.min(20,+q.get('map')||0)),race:0,on:false,at:0,seed:0,run:[],fins:[],seats:Array(MAX).fill(null)}
  const r=this.r
  if(r.v!==v)return no('versione')
  let seat=r.seats.findIndex(s=>s?.k===k)
  if(seat<0)seat=r.seats.findIndex(s=>!s)
  if(seat<0)seat=r.seats.findIndex((s,i)=>!this.socket(i)&&!(r.on&&r.run[i])) // posto di chi se n'e' andato
  if(seat<0)return no('piena')
  const old=this.socket(seat);if(old){old.serializeAttachment({seat,old:true});try{old.close(4001,'altrove')}catch{}}
  this.ctx.acceptWebSocket(ws,['p'+seat]);ws.serializeAttachment({seat})
  const mine=r.seats[seat]?.k===k?r.seats[seat]:null
  // chi rientra a gara in corso resta "via" finche' non dice `qui`: intanto lo guida il computer
  r.seats[seat]={k,p:mine&&r.on&&r.run[seat]?r.run[seat]:this.free(seat,picks),map:-1,away:!!(r.on&&r.run[seat]),back:mine?mine.back:true}
  this.heard[seat]=Date.now();this.tell()
  return new Response(null,{status:101,webSocket:client})
 }
 free(seat,picks){const r=this.r,taken=r.seats.filter((s,i)=>s&&i!==seat&&(this.socket(i)||r.on&&r.run[i])).map(s=>s.p);return picks.find(p=>!taken.includes(p))||picks[0]}
 webSocketMessage(ws,m){
  const me=ws.deserializeAttachment(),r=this.r,now=Date.now()
  if(me.old||!r||(m.length??m.byteLength)>BIG)return
  const i=me.seat,s=r.seats[i],sec=Math.floor(now/1000);if(!s)return
  const c=this.count[i]?.[0]===sec?this.count[i]:this.count[i]=[sec,0];if(++c[1]>RATE)return
  if(typeof m!=='string'){
   this.heard[i]=now // solo le posizioni: un telefono in tasca continua a mandare i colpetti dell'orologio
   if(!r.on||new Uint8Array(m,0,1)[0]!==i)return
   for(const w of this.all())if(w!==ws)w.send(m)
   if(now-this.checked>500){this.checked=now;this.quiet(now)}
   return
  }
  let d;try{d=JSON.parse(m)}catch{return}
  if(d?.t==='p')return ws.send(JSON.stringify({t:'p',c:d.c,s:now}))
  const boss=this.boss()===i
  if(d.t==='ev'||d.t==='fin'){
   if(!r.on||d.race!==r.race)return
   if(d.t==='fin'){if(!Number.isInteger(d.slot)||!Number.isFinite(d.time)||r.fins.some(f=>f[0]===d.slot)||r.fins.length>31)return;r.fins.push([d.slot,d.time]);this.save()}
   d.f=i;const text=JSON.stringify(d);for(const w of this.all())if(w!==ws)w.send(text);return
  }
  if(d.t==='pronto'&&Number.isInteger(d.map))s.map=d.map
  else if(d.t==='pick'&&(!r.on||s.back)&&/^[a-z]{2,16}$/.test(d.p)&&this.free(i,[d.p,s.p])===d.p)s.p=d.p
  else if(d.t==='map'&&boss&&(!r.on||s.back)&&Number.isInteger(d.map)&&d.map>=0&&d.map<=20)r.map=d.map
  else if(d.t==='qui'){s.away=false;this.heard[i]=now}
  else if(d.t==='via'&&boss&&(!r.on||s.back)){
   const run=r.seats.map((s,i)=>s&&this.socket(i)&&s.map===r.map?s.p:null);if(!run[i])return
   Object.assign(r,{race:r.race+1,on:true,at:now+5200,seed:Math.floor(Math.random()*1e9),run,fins:[]})
   r.seats.forEach((s,i)=>{if(s&&run[i]){s.away=s.back=false;this.heard[i]=now+8000}})
  }
  else if(d.t==='stanza')s.back=true
  else if(d.t==='via da qui')s.away=true // scheda nascosta
  else return
  this.over();this.tell()
 }
 // chi tace per 2.5 s (telefono in tasca, rete caduta) passa al computer finche' non torna
 quiet(now){
  const r=this.r;let change=false
  r.seats.forEach((s,i)=>{if(s&&r.run[i]&&!s.away&&!s.back&&this.socket(i)&&now-(this.heard[i]??=now)>SILENT)s.away=change=true})
  if(change)this.tell()
 }
 // finita quando chi c'e' ancora e' tornato in stanza: chi ha messo via il telefono non tiene fermi gli altri
 over(){const r=this.r,run=r.seats.filter((s,i)=>s&&r.run[i]);if(r.on&&(!run.length||run.some(s=>s.back)&&run.every(s=>s.back||s.away)))r.on=false}
 async webSocketClose(ws,code){
  const me=ws.deserializeAttachment();if(me?.old||!this.r)return
  ws.serializeAttachment({...me,old:true});try{ws.close()}catch{}
  const s=this.r.seats[me.seat]
  if(s){if(code===1000){this.r.seats[me.seat]=null;this.r.run[me.seat]=null}else s.away=!!(this.r.on&&this.r.run[me.seat])} // 1000 = uscito apposta
  this.over()
  if(this.all().length)this.tell();else if(!this.r.seats.some(Boolean)){this.r=null;await this.ctx.storage.deleteAll()}else{this.save();await this.ctx.storage.setAlarm(Date.now()+36e5)}
 }
 webSocketError(ws){return this.webSocketClose(ws,1006)}
 async alarm(){if(!this.all().length){this.r=null;await this.ctx.storage.deleteAll()}}
}
