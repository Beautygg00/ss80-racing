// REGOLE DEGLI OGGETTI, senza Three: gira anche in Node (tools/items-test.mjs).
// Tutto vive nello spazio pista (s,d). La grafica ascolta tramite emit(nome,dati) in items.js.
// Rete: chi usa manda {t:'use'}; solo il proprietario della VITTIMA decide il colpo e manda {t:'hit'}.
const {abs,min,max,sin,cos,atan2,PI,hypot,floor,sqrt,sign,round}=Math
const clamp=(a,b,c)=>a<b?b:a>c?c:a,angle=a=>atan2(sin(a),cos(a)),r2=v=>round(v*100)/100
export const INFO={
 spritz:{name:'SPRITZ',line:'CON OLIVA. SEMPRE.'},
 spritz3:{name:'TRE SPRITZ',line:"L'ULTIMO E POI VADO"},
 soldi:{name:'TIENI IL RESTO',line:'TIENI IL RESTO!',hit:'STAI INSEGUENDO I SOLDI'},
 token:{name:'SCIAME DI AGENTI',line:'SWARM IT!',hit:'TI HANNO AUTOMATIZZATO'},
 falce:{name:'FALCE E MARTELLO',line:'RED RISE!',hit:'COLLETTIVIZZATO'},
 crollo:{name:'TIME TO SELL!',line:'TIME TO SELL!',hit:'-80% IN UNA CANDELA'},
 flash:{name:'SAY CHEESE!',line:'SAY CHEESE!',hit:'OCCHI CHIUSI, LA RIFACCIAMO'},
 mozzarella:{name:'THE LUNCH!',line:'THE LUNCH!',hit:'MOZZARELLA IN FACCIA'},
 gocce:{name:'I HEAR COLORS!',line:'I HEAR COLORS!',hit:'UNA LEZIONE DI FISICA'},
 cimelio:{name:'JUST AN INTEREST!',line:'JUST AN INTEREST!',hit:'COLPITO DA UN CIMELIO'},
 sguardo:{name:'LO SGUARDO',line:'TUTTO BENE?',hit:'NO, NON VA TUTTO BENE'},
 penny:{name:'GO PENNY!',line:'GO PENNY!',hit:'PENNY TI HA FATTO LE FESTE'},
 nebbia:{name:'PROFILO NASCOSTO',line:'...',hit:'TI HANNO VISUALIZZATO'},
 pizza:{name:"PIZZA DELL'UNA",line:'ANCORA CALDA!',hit:'TRAVOLTO DA UNA MARGHERITA'},
 monete:{name:'SPICCI',line:'DUE SPICCI'},
 bacala:{name:'BACCALÀ',line:'OCIO CHE SCIVOLA!',hit:'SCIVOLATO SUL BACCALÀ'},
 boccia:{name:'BOCCIA VERDE',line:'BOCCIO!',hit:'BOCCIATO'},
 boccia3:{name:'TRE BOCCE',line:'UNA PER UNO!'},
 rossa:{name:'BOCCIA ROSSA',line:'QUESTA TI TROVA!',hit:'BOCCIATO A COLPO SICURO'},
 prosecco:{name:'PROSECCO AGITATO',line:'CIN CIN!',hit:'STAPPATO IN FACCIA'},
 campana:{name:'CAMPANA DEL SANTO',line:'DOOONG!',hit:'SUONATO COME UNA CAMPANA'},
 nebbione:{name:'NEBBIA IN VAL PADANA',line:'NO SE VEDE GNENTE!',hit:'NEBBIA A BANCHI'},
 acqua:{name:'ACQUA ALTA',line:'FUORI GLI STIVALI!',hit:'RISTRETTO IN LAVAGGIO'},
 piccione:{name:'PICCIONE DI PIAZZA',line:'VAI, BEPI!',hit:'CENTRATO DAL PICCIONE'},
 tram:{name:'IL TRAM',line:'PERMESSO!',hit:'TIMBRATO DAL TRAM'}
}
export const SPECIALS=['token','soldi','falce','crollo','flash','mozzarella','gocce','cimelio','sguardo','nebbia','penny'] // mosse personali: si caricano, non escono dai cubi
export const KINDS=Object.keys(INFO),POOL=KINDS.filter(k=>!SPECIALS.includes(k))
export const DROPPABLE=new Set(['bacala','boccia','rossa'])   // si possono tenere dietro come scudo
// carica della mossa: quota di gara che si riempie solo guidando, poi i premi
export const CHARGE={race:1.45,rear:.35,mt:.02,trick:.03,hit:.08,hurt:.05,coin:.006}
const SHOTS=new Set(['token','boccia','rossa','falce','mozzarella','gocce','cimelio','penny']),RARE=['acqua','piccione','tram'],shot=e=>SHOTS.has(e.kind)||e.kind==='soldi'&&!e.pile
// pesi per posizione: colonne = 1o, avanti, meta', dietro, ultimo
const KNOTS=[0,.2,.45,.75,1]
export const ODDS={
 monete:[34,14,4,0,0],bacala:[30,18,9,2,0],boccia:[24,20,12,4,0],campana:[10,5,3,2,0],rossa:[0,20,20,10,0],boccia3:[0,10,12,6,0],
 prosecco:[0,8,9,5,0],nebbione:[0,3,5,4,1],spritz:[0,14,18,16,4],spritz3:[0,2,10,22,22],pizza:[0,0,4,13,22],
 piccione:[0,0,4,6,3],acqua:[0,0,0,3,8],tram:[0,0,0,6,26]}
export function weights(place,total,{early=false,taken=[]}={}){
 const p=total>1?clamp((place-1)/(total-1),0,1):0,out={}
 let i=0;while(i<3&&p>KNOTS[i+1])i++
 const f=(p-KNOTS[i])/(KNOTS[i+1]-KNOTS[i])
 for(const k of POOL)out[k]=early&&RARE.includes(k)||taken.includes(k)?0:ODDS[k][i]+(ODDS[k][i+1]-ODDS[k][i])*f
 return out
}
export function pick(w,r){let n=0;for(const k in w)n+=w[k];n*=r;for(const k in w)if((n-=w[k])<0)return k;return 'spritz'}

// file di cubi e scie di monete: rettilinei per i cubi, interno curva per le monete
export function layout(track){
 const L=track.L,mod=s=>((s%L)+L)%L,gap=(a,b)=>{const d=mod(a-b);return min(d,L-d)}
 const bend=(s,r=7)=>angle(track.pose(s+r).a-track.pose(s-r).a)
 const busy=(s,r)=>(track.pads||[]).some(p=>gap(p[0],s)<r)||(track.ramps||[]).some(p=>gap(p[0]+(p[3]||0)/2,s)<r+(p[3]||0)/2)
 const rows=[]
 for(const f of [.16,.41,.66,.91]){
  let best=null
  for(let o=-.085;o<=.085;o+=.004){
   const s=mod((f+o)*L);let cost=abs(o)*3
   for(let j=-15;j<=18;j+=3)cost+=abs(bend(s+j))
   if(busy(s,17))cost+=20
   if(gap(s,0)<28)cost+=20
   if(!best||cost<best.cost)best={s,cost}
  }
  rows.push(best.s)
 }
 const boxes=[]
 rows.forEach((s,row)=>{
  const w=track.pose(s).w,n=w>4.6?5:4,step=min(2.1,(2*w-2.2)/(n-1))
  for(let i=0;i<n;i++)boxes.push({s,d:(i-(n-1)/2)*step,row,off:0})
 })
 const coins=[],spots=[]
 for(let k=0;k<9;k++){
  let best=null
  for(let o=0;o<1;o+=.1){
   const s=mod((k+.35+o*.9)/9*L),mid=mod(s+8)
   if(rows.some(r=>gap(r,mid)<20)||gap(mid,0)<22||spots.some(r=>gap(r,mid)<26)||(track.ramps||[]).some(p=>gap(p[0],mid)<20))continue
   const cost=o-abs(bend(mid,12))*.8;if(!best||cost<best.cost)best={s,mid,cost}
  }
  if(!best)continue
  spots.push(best.mid)
  const turn=bend(best.mid,12),w=track.pose(best.mid).w,inside=clamp(turn*3.2,-1,1)*(w-1.7)
  const side=abs(turn)<.12?(k%2?1:-1)*w*.38:0
  for(let i=0;i<6;i++){const t=i/5*2-1;coins.push({s:mod(best.s+i*3),d:clamp(side+inside*(1-t*t*.75),1.2-w,w-1.2),off:0})}
 }
 return {rows,boxes,coins}
}

export function createLogic({track,karts,hooks,act,emit=()=>{},rand=Math.random,laps=3}){
 const L=track.L,{boxes,coins,rows}=layout(track)
 const ground=(s,d)=>track.heightAt?.(s,d)??0
 const rel=(a,b)=>{let d=(a-b)%L;return d>L/2?d-L:d<-L/2?d+L:d}      // distanza con segno lungo il giro
 const by=slot=>karts.find(c=>c.slot===slot),owns=c=>!!c&&hooks.owns(c),rank=c=>hooks.rank(c)
 const sig=c=>c.racer?.item??c.item0
 let ents=[],time=0,serial=0
 const brains=new Map(),dead=new Set()
 const charge=(c,n)=>{if(!c||!owns(c)||c.finish||c.sp>=1)return;c.sp=min(1,(c.sp||0)+n*(c.lunch>0?2:1));if(c.sp>=1)emit('charged',{c})}
 const send=ev=>hooks.send?.(ev)
 const immune=c=>!!c.finish||c.star>0||c.ghost>0||c.safe>0||c.spin>0||c.launch>0
 const high=c=>(c.y||0)-ground(c.s,c.d)

 // ---- colpi ----
 function wound(c,how,kind,from,eid){
  if(immune(c))return false
  if(c.armor>0&&(how==='spin'||how==='launch')){                     // cappotto ed elmetto: il colpo si sente appena
   c.v*=.8;c.safe=max(c.safe||0,.7);const ev={t:'hit',victim:c.slot,kind,by:from,blocked:1,armor:1};if(eid)ev.eid=eid
   send(ev);struck(ev);return true}
  if(how==='blind')c.blind=max(c.blind||0,kind==='flash'?3.2:2.6)
  else if(how==='shrink'){c.shrink=max(c.shrink||0,3.6);c.item=null;c.holding=false}
  else{
   if(act.hurt(c,how)===false)return false
   c.safe=max(c.safe||0,max(c.spin||0,c.launch||0,.6)+1.5)      // pieta' di 1.5 s DOPO essersi ripreso
   c.holding=false
   c.coins=max(0,(c.coins||0)-3)
  }
  const ev={t:'hit',victim:c.slot,kind,by:from};if(eid)ev.eid=eid
  send(ev);struck(ev);return true
 }
 function struck(ev){
  const e=ev.eid&&ents.find(e=>e.eid===ev.eid),c=by(ev.victim)
  if(e){
   if(ev.blocked)drop(e,'block')
   else if(e.kind==='soldi'&&!e.pile){settle(e,'burst');e.life=e.age+5;e.grace=e.age+3}
   else if(e.kind==='soldi')drop(e,'hit')
   else if(SHOTS.has(e.kind)||e.kind==='bacala')drop(e,'hit')
   else if(e.kind==='prosecco')blast(e)
  }else if(ev.eid)dead.add(ev.eid)
  if(!c)return
  if(!owns(c)&&!ev.blocked){                                         // copia remota: solo l'aspetto
   if(ev.kind==='flash'||ev.kind==='nebbione')c.blind=2.6
   if(ev.kind==='sguardo'||ev.kind==='acqua'){c.shrink=3.6;c.item=null}
  }
  emit('hit',{c,kind:ev.kind,by:ev.by,blocked:!!ev.blocked,armor:!!ev.armor,e})
  if(!ev.blocked){hooks.onHit?.(c,ev.kind,ev.by);charge(c,CHARGE.hurt);if(ev.by!==c.slot&&POOL.includes(ev.kind)&&!['acqua','nebbione'].includes(ev.kind))charge(by(ev.by),CHARGE.hit)}
 }
 function block(c,e){
  if(c.item&&--c.item.count<=0)c.item=null
  c.holding=false;c.safe=max(c.safe||0,.5)
  const ev={t:'hit',victim:c.slot,kind:e.kind,by:e.by,eid:e.eid,blocked:1};send(ev);struck(ev)
 }
 function drop(e,why){const i=ents.indexOf(e);if(i>=0)ents.splice(i,1);emit('gone',{e,why})}
 function blast(e){if(e.landed)return;e.landed=true;e.h=0;e.life=e.age+.12;emit('impact',{e})}
 function gone(e){send({t:'gone',eid:e.eid});drop(e,'smash')}
 function settle(e,why){e.pile=true;e.vs=0;e.h=0;e.life=e.age+7;emit('settle',{e,why})}

 // ---- uso ----
 function use(c,back=false,forward=false){
  const it=c.item
  if(!it||!owns(c)||c.finish)return false
  if(it.rolling>0){if(it.rolling<2)it.rolling=min(it.rolling,.12);return false}
  if(c.spin>0||c.launch>0||c.stun>0)return false
  if(!launch(c,it.kind,back,forward))return false
  if(--it.count<=0)c.item=null
  c.holding=false;return true
 }
 // la mossa personale: parte solo a carica piena e non tocca l'oggetto in mano
 function special(c,back=false,forward=false){
  if(!owns(c)||c.finish||!(c.sp>=1)||c.spin>0||c.launch>0||c.stun>0||c.tram>0||!launch(c,sig(c),back,forward,true))return false
  c.sp=0;return true
 }
 function launch(c,kind,back,forward,sp){
  const me=rank(c)
  if(['crollo','piccione'].includes(kind)&&ents.some(e=>e.kind===kind))return false
  const ev={t:'use',kind,eid:c.slot+'.'+(++serial).toString(36),by:c.slot,s:r2(c.s),d:r2(c.d),x:r2(c.x),z:r2(c.z),a:r2(c.a),v:r2(c.v||0),seed:floor(rand()*1e6)}
  if(back)ev.back=1;if(forward)ev.fwd=1;if(sp)ev.sp=1
  const order=karts.filter(k=>k!==c&&!k.finish).sort((a,b)=>rank(a)-rank(b))
  const front=order.filter(k=>rank(k)<me).reverse(),rear=order.filter(k=>rank(k)>me)
  if(kind==='token'&&sp){if(!front.length)ev.back=1;ev.targets=(front.length?front.slice(0,3):rear.slice(0,1)).map(k=>k.slot)}
  else if(kind==='falce'||kind==='mozzarella'||kind==='gocce'||kind==='cimelio'||kind==='penny'){if(!front.length)ev.back=1;const l=(front.length?front:rear).slice(0,2);ev.targets=l.length?[l[0].slot,l.at(-1).slot]:[-1,-1]}
  else if(kind==='token'||kind==='rossa')ev.target=(back?order.find(k=>rank(k)>me):order.filter(k=>rank(k)<me).pop())?.slot??-1
  if(kind==='crollo'){const l=(front.length?front:rear).slice(0,3);ev.targets=[0,1,2].map(i=>l[min(i,l.length-1)]?.slot??-1)}
  if(['flash','sguardo','nebbione'].includes(kind))ev.targets=(front.length?front:rear).map(k=>k.slot)
  if(kind==='acqua')ev.targets=order.map(k=>k.slot)
  if(kind==='nebbia'){
   const full=order.filter(k=>k.item&&!(k.item.rolling>0)),from=full.length?full:order.filter(k=>!owns(k))
   ev.target=from.length?from[floor(rand()*from.length)].slot:-1
  }
  if(['soldi','token','falce','mozzarella','gocce','cimelio','penny','bacala','boccia','boccia3','rossa','prosecco'].includes(kind))c.throwPulse=1
  send(ev);fire(ev);return true
 }
 const side=(s,d)=>{const w=track.pose(s).w-1.1;return clamp(d,-w,w)}
 function fire(ev){
  const c=by(ev.by);if(!c||ents.some(e=>e.eid===ev.eid))return
  const mine=owns(c),k=ev.kind
  emit('use',{c,kind:k,ev})
  const add=(o,tail='')=>{
   const eid=ev.eid+tail;if(dead.delete(eid))return
   const e={eid,kind:k,by:ev.by,s:ev.s,d:ev.d,h:0,vs:0,vd:0,age:0,life:5,seed:ev.seed,done:new Set(),...o};ents.push(e);emit('spawn',{e,c});return e}
  if(k==='spritz'||k==='spritz3'){if(mine)act.giveBoost(c,1.5,1)}
  else if(k==='monete'){if(mine)c.coins=min(10,(c.coins||0)+2)}
  else if(k==='pizza'){c.star=7;if(mine)act.giveBoost(c,.6,.6)}
  else if(k==='nebbia'){c.ghost=5;const v=by(ev.target);if(owns(v))stolen(v,c)}
  else if(ev.sp&&k==='soldi'){for(const i of [0,1,2]){const d=side(ev.s,ev.d+[0,-1.9,1.9][i]),e=add(ev.back?{s:ev.s-2.4-i*.8,d,life:9}:{s:ev.s+1.8-(i?1:0),d,vs:max(12,ev.v)+19,h:.75,vh:3.2,life:3},'abc'[i]);if(e&&ev.back)settle(e,'drop')}}
  else if(ev.sp&&k==='token')(ev.targets||[]).slice(0,3).forEach((target,i)=>add({s:ev.s+(ev.back?-2.4:2.2)-i*1.1,d:side(ev.s,ev.d+[0,-1.7,1.7][i]),vs:max(26,ev.v+7),dir:ev.back?-1:1,target,life:9},'abc'[i]))
  else if(k==='falce')(ev.targets||[-1,-1]).forEach((target,i)=>add({s:ev.s+(ev.back?-2.2:2.2),h:.75,tool:i,age:i?-.4:0,vs:max(i?29:34,ev.v+(i?8:12)),dir:ev.back?-1:1,target,life:8},'ab'[i])) // prima la falce, poi il martello
  else if(k==='mozzarella'){ // ne mangia una: turbo lungo e per 10 s la mossa si ricarica al doppio. Intanto ne tira due
   c.lunch=10;if(mine)act.giveBoost(c,2.6,.8)
   ;(ev.targets||[-1,-1]).forEach((target,i)=>add({s:ev.s+(ev.back?-2.2:2.2),h:.75,age:i?-.5:0,vs:max(28,ev.v+9),dir:ev.back?-1:1,target,life:6},'ab'[i]))}
  else if(k==='gocce'){ // due gocce: 5,5 s di colori, piu' veloce e intoccabile, e un libro di fisica a chi sta davanti
   c.trip=5.5;c.star=max(c.star||0,5.5);if(mine)act.giveBoost(c,.6,.6)
   add({s:ev.s+(ev.back?-2.2:2.2),h:.75,vs:max(30,ev.v+10),dir:ev.back?-1:1,target:(ev.targets||[-1])[0],life:6})}
  else if(k==='cimelio'){ // cappotto ed elmetto: per 7 s i colpi lo rallentano appena. Tre medaglie in fila, una dietro l'altra
   c.armor=7;const t=ev.targets||[-1,-1]
   for(const i of [0,1,2])add({s:ev.s+(ev.back?-2.2:2.2),h:.75,age:-.22*i,vs:max(32,ev.v+11),dir:ev.back?-1:1,target:t[i?1:0],life:6},'abc'[i])}
  else if(k==='penny'){ // SUCA!: turbo (il verme si gonfia) e Penny corre addosso a chi sta davanti
   if(mine)act.giveBoost(c,2,.8)
   add({s:ev.s+(ev.back?-2.2:2.2),vs:max(27,ev.v+9),dir:ev.back?-1:1,target:(ev.targets||[-1])[0],life:8})}
  else if(k==='bacala')add(ev.fwd?{s:ev.s+1.5,vs:max(8,ev.v)+15,h:1,vh:8.2,fly:true,life:45}:{s:ev.s-2.2,life:45})
  else if(k==='boccia'||k==='boccia3')add({kind:'boccia',s:ev.s+(ev.back?-2.1:2.1),a:angle(ev.a+(ev.back?PI:0)),vs:max(34,ev.v+11),dir:ev.back?-1:1,life:7,hops:0})
  else if(k==='rossa')add({s:ev.s+(ev.back?-2.2:2.2),vs:max(31,ev.v+9),dir:ev.back?-1:1,target:ev.target,life:9})
  else if(k==='prosecco')add(ev.back?{s:ev.s-2.3,fuse:2.6,life:9}:{s:ev.s+1.5,vs:max(8,ev.v)+17,h:1.1,vh:7.4,fly:true,fuse:9,life:14})
  else if(k==='campana')add({life:.95,r:0,follow:ev.by})
  else if(k==='nebbione')add({life:1.5,at:.45,targets:ev.targets||[],follow:ev.by})
  else if(k==='acqua')add({life:1.9,at:.6,targets:ev.targets||[],follow:ev.by})
  else if(k==='piccione')add({s:ev.s+2,vs:62,h:2,target:-1,life:30})
  else if(k==='tram'){c.tram=4.8;c.star=4.8;c.holding=false}
  else if(k==='soldi'){
   if(ev.back)settle(add({s:ev.s-2.4,life:9})??{age:0},'drop')
   else add({s:ev.s+1.8,vs:max(12,ev.v)+19,h:.75,vh:3.2,life:3})
  }
  else if(k==='token')add({s:ev.s+(ev.back?-2.4:2.2),vs:max(26,ev.v+7),dir:ev.back?-1:1,target:ev.target,life:9})
  else if(k==='crollo')(ev.targets||[]).forEach((target,i)=>add({target,life:2.6+i*.28,fall:1.5+i*.28,h:30,s:by(target)?.s??ev.s,d:by(target)?.d??ev.d},'abc'[i])) // tre fulmini in fila
  else if(k==='flash')add({life:1.2,at:.22,targets:ev.targets||[],follow:ev.by})
  else if(k==='sguardo')add({life:3.4,at:1.25,targets:ev.targets||[],follow:ev.by})
 }
 function stolen(v,thief){
  if(!v.item||v.item.rolling>0||v.star>0)return
  const ev={t:'steal',from:v.slot,to:thief.slot,kind:v.item.kind,count:v.item.count}
  send(ev);loot(ev)
 }
 function loot(ev){
  const v=by(ev.from),c=by(ev.to);if(v){v.item=null;v.holding=false}
  if(c&&!c.item)c.item={kind:ev.kind,count:ev.count||1,rolling:0}
  emit('steal',{v,c,kind:ev.kind})
  if(v)hooks.onHit?.(v,'nebbia',ev.to)
 }
 function give(c,kind,rolling=0){
  c.item={kind,count:/3$/.test(kind)?3:1,rolling};c.holding=false
  if(!rolling)announce(c)
 }
 const announce=c=>owns(c)&&send({t:'item',by:c.slot,kind:c.item.kind,count:c.item.count})
 // tasto giu' = tieni dietro (se si puo'), tasto su = lascia andare
 function hold(c,on,back=false,forward=false){
  if(!owns(c))return false
  if(on){
   if(!c.item||c.item.rolling>0||!DROPPABLE.has(c.item.kind))return use(c,back,forward)
   if(!c.holding){c.holding=true;send({t:'hold',by:c.slot,kind:c.item.kind,on:1});emit('hold',{c})}
   return true
  }
  if(!c.holding)return false
  c.holding=false;return use(c,back,forward)
 }

 // ---- tempo ----
 function move(e,h){
  e.age+=h
  if(e.age<0){const c=by(e.by);if(c){e.s=c.s+2.2*e.dir;e.d=c.d}return}                  // il secondo tiro aspetta il suo turno in mano a chi lancia
  const k=e.kind
  if(e.follow!=null){const c=by(e.follow);if(c){e.s=c.s;e.d=c.d}}
  if(k==='soldi'&&!e.pile){
   e.s+=e.vs*h;e.vh-=17*h;e.h+=e.vh*h
   if(e.h<.3){e.h=.3;e.vh=abs(e.vh)*.62}
   if(e.age>=e.life)settle(e,'burst')
  }else if(e.fly){
   e.s+=e.vs*h;e.vh-=17*h;e.h+=e.vh*h
   if(e.h<=0){e.fly=false;e.h=0;e.vs=0;if(e.fuse)e.fuse=e.age+.7;emit('settle',{e,why:'land'})}
  }else if(k==='boccia'){                                     // va dritta nel mondo e rimbalza sui muri
   const p=track.pose(e.s),q=angle(e.a-p.a),w=p.w-.55;e.dir=cos(q)<0?-1:1;e.speed=e.vs
   e.s+=cos(q)*e.vs*h;e.d+=sin(q)*e.vs*h
   if(abs(e.d)>w&&e.d*sin(q)>0){e.d=clamp(e.d,-w,w);const t=min(abs(sin(q)),.8);e.a=angle(p.a+(e.dir>0?-sign(e.d)*Math.asin(t):PI+sign(e.d)*Math.asin(t)));emit('bounce',{e});if(++e.hops>6)e.life=e.age}
  }else if(k==='piccione'){
   const t=karts.filter(o=>!o.finish&&o.slot!==e.by).sort((a,b)=>rank(a)-rank(b))[0]
   if(e.fall==null){
    e.h+=(3.6-e.h)*min(1,h*2.5);e.s+=e.vs*h;e.d+=(0-e.d)*min(1,h*2)
    if(!t){e.life=e.age;return}
    const g=rel(t.s,e.s);if(abs(g)<3||g<0&&g>-20){e.target=t.slot;e.fall=e.age+1.5}
   }else{
    const v=by(e.target),left=e.fall-e.age
    if(v&&left>.05){const q=min(1,h*9);e.s+=(v.v||0)*h+rel(v.s+3.2*min(1,left/.45),e.s)*q;e.d+=(v.d-e.d)*q}
    e.h=left>.45?3.6-1.1*sin(min(1,(1.5-left)/1.05)*PI/2):max(0,2.5*(left/.45))   // sta davanti al primo, cosi' lo vede arrivare
   }
  }else if(SHOTS.has(k)){
   const t=by(e.target)
   let goal=0,v=e.vs
   if(t){
    const gap=rel(t.s,e.s)*e.dir;goal=gap<34?t.d:0
    v=max(v,(t.v||0)*e.dir+8);if(gap<-3)e.target=-1
   }
   e.s+=e.dir*v*h;e.speed=v
   const w=max(.5,track.pose(e.s).w-.8);e.d+=clamp(clamp(goal,-w,w)-e.d,-6.5*h,6.5*h)
  }else if(k==='crollo'){
   const t=by(e.target),left=e.fall-e.age
   if(t&&left>.3){                                             // mira dove sarai: chi frena o scarta si salva
    const q=min(1,h*14),v=t.v||0,w=track.pose(e.s).w-1
    e.s+=v*h+(rel(t.s+v*min(left,.6),e.s))*q-(left<.6?v*h:0);e.d+=(clamp(t.d,-w,w)-e.d)*q}
   e.h=left>.62?17+min(26,max(0,left-1.4)*40):max(0,17*(left/.62)**1.4)
  }else if(k==='campana')e.r=12.5*(1-(1-min(1,e.age/.6))**2.2)
 }
 function strike(e){
  const k=e.kind
  if(k==='prosecco'){
   if(e.fly&&e.h>1.3)return
   if(!e.landed&&!e.fly&&e.age>=e.fuse)blast(e)
   if(!e.landed)for(const c of karts)if(owns(c)&&!(c.ghost>0)&&(c.slot!==e.by||e.age>.9)&&hypot(rel(c.s,e.s),c.d-e.d)<1.5&&high(c)<1.4){send({t:'boom',eid:e.eid});blast(e);break}
   if(e.landed&&!e.fired){e.fired=true;for(const c of karts)if(owns(c)){const r=hypot(rel(c.s,e.s),c.d-e.d);if(r<4.6)wound(c,r<2.4?'launch':'spin',k,e.by)}}
  }else if(k==='crollo'||k==='piccione'){
   if(!e.landed&&e.age>=e.fall){
    e.landed=true;e.h=0;if(k==='piccione')e.life=e.age+.9;emit('impact',{e})
    for(const c of karts)if(owns(c)&&c.slot!==e.by){
     const r=hypot(rel(c.s,e.s),c.d-e.d)
     if(r<(k==='crollo'?1.9:2.7))wound(c,'launch',k,e.by,e.eid);else if(r<(k==='crollo'?3.2:6))wound(c,'spin',k,e.by,e.eid)
    }
   }
  }else if(e.at!=null){
   if(!e.fired&&e.age>=e.at){
    e.fired=true;emit('impact',{e})
    for(const slot of e.targets){const c=by(slot);if(owns(c)&&wound(c,k==='flash'||k==='nebbione'?'blind':'shrink',k,e.by)&&k==='flash'&&slot===e.targets[0])c.stun=max(c.stun||0,.75)} // il piu' vicino resta stordito
   }
  }else if(k==='campana'){
   for(const c of karts)if(c.slot!==e.by&&owns(c)&&!e.done.has(c.slot)){
    const ds=rel(c.s,e.s),dd=c.d-e.d,r=hypot(ds,dd)
    if(r<e.r&&r<11){e.done.add(c.slot)
     if(wound(c,r<4.5?'launch':'spin',k,e.by)){const o=by(e.by),x=c.x-o.x,z=c.z-o.z,l=hypot(x,z)||1;c.px=(c.px||0)+x/l*8;c.pz=(c.pz||0)+z/l*8}}
   }
   if(owns(by(e.by)))for(const q of [...ents])if(q!==e&&q.at==null&&q.r==null&&!q.landed){
    if(hypot(rel(q.s,e.s),q.d-e.d)<e.r+1&&(q.kind!=='crollo'||q.age>.8))gone(q)}
  }else{
   if(SHOTS.has(k)&&owns(by(e.by)))for(const q of ents)if(q!==e&&q.h<.6&&q.at==null&&q.r==null&&(e.age>.25||q.by!==e.by)&&!['crollo','piccione'].includes(q.kind)&&!(q.by===e.by&&q.kind===k)&&hypot(rel(q.s,e.s),q.d-e.d)<1.15){gone(q);gone(e);return} // due oggetti che si scontrano
   const solid=!e.fly,R=['penny','token','falce','mozzarella','gocce','cimelio'].includes(k)?1.35:e.pile?1.45:1.2
   if(solid)for(const c of karts){
    if(!owns(c)||c.ghost>0||c.slot===e.by&&e.age<(e.grace??.9))continue
    const ds=rel(c.s,e.s),dd=c.d-e.d
    if(abs(ds)>R+.45||abs(dd)>R||hypot(ds*.8,dd)>R||high(c)>1.25)continue
    if(c.star>0){gone(e);return}
    if(shot(e)&&(c.holding&&ds*(e.dir??1)>-.2||c.item?.kind==='boccia3'&&!(c.item.rolling>0))){block(c,e);return}
    if(wound(c,e.tool?'launch':'spin',k,e.by,e.eid))return
   }
  }
 }
 function update(dt){
  let left=min(dt,.25)
  for(const c of karts){
   for(const k of ['lunch','trip','armor'])if(c[k]>0)c[k]=max(0,c[k]-dt)
   if(!owns(c)){if(c.tram>0)c.tram=max(0,c.tram-dt);continue}
   const ds=c.s-(c.spS??c.s);c.spS=c.s                              // carica: strada fatta, un po' piu' in fretta da dietro
   if(ds>0&&ds<12)charge(c,ds/(laps*L)*CHARGE.race*(1+CHARGE.rear*(rank(c)-1)/max(1,karts.length-1)))
  }
  while(left>1e-6){
   const h=min(left,1/60);left-=h;time+=h
   for(const e of [...ents]){
    if(!ents.includes(e))continue
    move(e,h);if(e.age<0)continue;strike(e)
    if(e.age>=e.life&&ents.includes(e))drop(e,'end')
   }
   for(const c of karts){
    if(c.item?.rolling>0&&(c.item.rolling-=h)<=0){c.item.rolling=0;if(owns(c)){announce(c);emit('ready',{c})}}
    if(!owns(c)||c.finish)continue
    if(!(c.star>0)&&!immune(c))for(const o of karts)if(o!==c&&o.star>0&&hypot(o.x-c.x,o.z-c.z)<1.95&&abs((o.y||0)-(c.y||0))<1.4){wound(c,'spin',o.tram>0?'tram':o.trip>0?'gocce':'pizza',o.slot);break}
    if(high(c)>2.4)continue
    for(let i=0;i<boxes.length;i++){const b=boxes[i];if(b.off<=0&&abs(rel(c.s,b.s))<1.3&&abs(c.d-b.d)<1.25){const ev={t:'box',i,by:c.slot};send(ev);box(ev);if(!c.item)roll(c)}}
    if((c.coins||0)<10)for(let i=0;i<coins.length;i++){const b=coins[i];if(b.off<=0&&abs(rel(c.s,b.s))<1.1&&abs(c.d-b.d)<1.1){c.coins=(c.coins||0)+1;charge(c,CHARGE.coin);const ev={t:'coin',i,by:c.slot};send(ev);coin(ev)}}
   }
   for(let i=0;i<boxes.length;i++)if(boxes[i].off>0&&(boxes[i].off-=h)<=0)emit('boxback',{i})
   for(let i=0;i<coins.length;i++)if(coins[i].off>0&&(coins[i].off-=h)<=0)emit('coinback',{i})
  }
 }
 function roll(c){
  const taken=['acqua','piccione'].filter(k=>ents.some(e=>e.kind===k)||karts.some(o=>o.item?.kind===k))
  give(c,pick(weights(rank(c),karts.length,{early:(hooks.raceTime?.()??time)<25,taken}),rand()),3)
  emit('roll',{c})
 }
 // il tram va da solo sui binari in mezzo alla strada: sostituisce un passo di fisica
 function ride(c,h){
  c.tram-=h;if(rank(c)===1)c.tram=min(c.tram,.5)
  c.v+=(43-c.v)*min(1,h*3.5);c.s+=c.v*h;c.d-=c.d*min(1,h*2.5)
  const p=track.pose(c.s,c.d),y=track.heightAt?.(c.s,c.d)??0
  c.x=p.x;c.z=p.z;c.i=p.i;c.road=p.a;c.width=p.w;c.a=angle(c.a+angle(p.a-c.a)*min(1,h*14))
  c.y+=(y-c.y)*min(1,h*16);c.vy=c.air=c.px=c.pz=c.lat=c.turn=c.rate=c.yawV=c.spin=c.launch=0;c.yaw*=1-min(1,h*8);c.slope=track.slopeAt?.(c.s)??0
  c.vx=sin(c.a)*c.v;c.vz=-cos(c.a)*c.v;if(c.drift)c.drift.dir=c.drift.tier=c.drift.charge=0
  c.star=max(c.tram,.02)
  if(c.tram<=0){c.tram=c.star=0;c.y=y;c.safe=max(c.safe||0,1.2);act.giveBoost(c,.9,.9);emit('tramend',{c})}
 }
 function box(ev){const b=boxes[ev.i];if(b){b.off=1;emit('box',{i:ev.i,c:by(ev.by)})}}
 function coin(ev){const b=coins[ev.i];if(b){b.off=4;emit('coin',{i:ev.i,c:by(ev.by)})}}
 function apply(ev){
  if(!ev||typeof ev!=='object')return
  const c=by(ev.by)
  if(ev.t==='use'){
   if(!INFO[ev.kind]||![ev.s,ev.d,ev.v,ev.seed].every(Number.isFinite)||owns(c))return
   if(c?.item&&!ev.sp&&--c.item.count<=0)c.item=null
   if(c)c.holding=false
   fire(ev)
  }
  else if(ev.t==='hit'){if(INFO[ev.kind]&&!owns(by(ev.victim))){const v=by(ev.victim);if(v&&ev.blocked&&!ev.armor){v.holding=false;v.item=null}struck(ev)}}
  else if(ev.t==='box')box(ev)
  else if(ev.t==='coin')coin(ev)
  else if(ev.t==='gone'){const e=ents.find(e=>e.eid===ev.eid);e?drop(e,'smash'):dead.add(ev.eid)}
  else if(ev.t==='boom'){const e=ents.find(e=>e.eid===ev.eid);if(e)blast(e)}
  else if(ev.t==='steal'){if(INFO[ev.kind])loot(ev)}
  else if(ev.t==='item'&&c&&!owns(c)&&INFO[ev.kind])c.item={kind:ev.kind,count:ev.count||1,rolling:0}
  else if(ev.t==='hold'&&c&&!owns(c)&&DROPPABLE.has(ev.kind)){c.holding=!!ev.on;c.item??={kind:ev.kind,count:1,rolling:0}}
 }

 // ---- avversari ----
 function choose(c,kind,held,sp){
  const me=rank(c),bend=abs(angle(track.pose(c.s+16).a-track.pose(c.s+2).a))
  let ahead=99,aim=9,behind=99
  for(const o of karts)if(o!==c){const g=rel(o.s,c.s);if(g>0&&g<ahead){ahead=g;aim=abs(o.d-c.d)}if(g<0&&-g<behind)behind=-g}
  const danger=ents.some(e=>shot(e)&&e.by!==c.slot&&abs(rel(e.s,c.s))<13&&(e.target==null||e.target===c.slot))
   ||ents.some(e=>(e.kind==='crollo'||e.kind==='piccione')&&e.target===c.slot&&e.age>e.fall-.65&&!e.landed)
  let go=false,back=false,fwd=false,limit=11
  switch(kind){
   case'monete':go=true;break
   case'spritz':case'spritz3':go=bend<.3&&!(c.boost>.25);break
   case'pizza':go=bend<.8||held>3;break
   case'soldi':if(ahead>3&&ahead<30&&aim<(sp?3:1.9)&&bend<.3)go=true;else if(behind>2.5&&behind<8)go=back=true;break
   case'boccia':case'boccia3':if(ahead>3&&ahead<28&&aim<1.7&&bend<.25)go=true;else if(behind>2.5&&behind<9&&bend<.25)go=back=true;break
   case'bacala':if(behind>2.5&&behind<12)go=true;else if(ahead>17&&ahead<28&&aim<2&&bend<.2&&held>2)go=fwd=true;break
   case'prosecco':if(ahead>15&&ahead<27&&aim<2.5&&bend<.3)go=true;else if(behind>3&&behind<11)go=back=true;break
   case'rossa':go=me>1&&ahead<60||behind<14;back=me===1||ahead>60;limit=20;break
   case'token':case'falce':case'mozzarella':case'gocce':case'cimelio':case'penny':go=me>1||held>6;limit=30;break
   case'crollo':case'piccione':go=me>1&&held>.8;limit=30;break
   case'flash':case'sguardo':case'nebbione':go=me>2||me>1&&held>4;limit=30;break
   case'acqua':case'tram':go=me>3||held>4;break
   case'campana':go=danger||min(ahead,behind)<5&&held>1.2;limit=25;break
   case'nebbia':go=danger||held>4+c.slot%3;break
  }
  return {go:go||held>limit,back,fwd,near:behind<16&&me<=4}
 }
 function botThink(c,dt){
  let b=brains.get(c);if(!b)brains.set(c,b={wait:null,held:0,kind:null,sw:null,sh:0})
  if(c.tram>0)return
  // mossa personale: aspetta un attimo suo, poi il momento buono
  if(c.sp>=1){b.sw??=1+rand()*7;if((b.sw-=dt)<=0){b.sh+=dt;const q=choose(c,sig(c),b.sh,true);if(q.go&&special(c,q.back,q.fwd))b.sw=null,b.sh=0}}
  const it=c.item
  if(!it||it.rolling>0){b.wait=null;b.held=0;return}
  if(b.kind!==it.kind){b.kind=it.kind;b.wait=null}
  if(b.wait==null){b.wait=.5+rand()*2;b.held=0}
  if((b.wait-=dt)>0)return
  b.held+=dt
  const q=choose(c,it.kind,b.held)
  if(q.go){b.wait=it.count>1?.9+rand()*1.2:null;use(c,q.back,q.fwd);return}
  if(DROPPABLE.has(it.kind)&&!c.holding&&q.near)hold(c,true)
 }
 function reset(){
  for(const e of [...ents])drop(e,'reset')
  time=0;brains.clear();dead.clear()
  for(const b of [...boxes,...coins])b.off=0
  for(const c of karts){c.item=null;c.holding=false;c.tram=c.lunch=c.trip=c.armor=0;c.spS=undefined;c.sp=rand()*.3}
  emit('reset',{})
 }
 return {update,use,special,charge,ride,hold,give,apply,reset,botThink,boxes,coins,rows,rel,by,get ents(){return ents},get time(){return time}}
}
