// REGIA: mette insieme pista, kart, avversari, camera, gara e online. La logica dei singoli pezzi sta nei loro file.
import * as T from 'three'
import {circuit,makeKart,spawn,step,interact,rocketStart,giveBoost,angle,mix,clamp,TUNE} from './drive.js'
import {racingLine,makeBot,LEVELS} from './ai.js'
import {TRACKS} from './tracks.js'
import {RACERS} from './racers.js'
import {initLook,canvasTexture} from './look.js'
import {post} from './finish.js'
import {buildEnvironment} from './environment.js'
import {buildProps} from './props.js'
import {createGags} from './gags.js'
import {createTerrain} from './terrain.js'
import {optimize,cityLight,balance,aimSun} from './lighting.js'
import {buildStage,buildPodium} from './stage.js'
import {createRitrovo} from './ritrovo.js'
import {buildKart} from './kart.js'
import {buildDriver,portrait} from './character.js'
import {createItems,KINDS} from './items.js'
import {itemIcon} from './item-models.js'
import {createFX} from './fx.js'
import {createHUD,baseCSS} from './hud.js'
import {createMenu,outline} from './menu.js'
import {createAudio} from './audio.js'
import * as phone from './mobile.js'
import {createTram} from './tram.js'
import {createPigeons} from './piccioni.js'
import {createPad} from './gamepad.js'
import {connect,follow,SITO,STANZE} from './net.js'
import {createLobby} from './lobby.js'

const {sin,cos,abs,min,max,PI,exp,hypot,floor}=Math,H=1/120,SCALE=.68;let LAPS=3
const query=new URLSearchParams(location.search),asked=TRACKS.findIndex(t=>query.has(t.query)) // ?centro, ?ss80: mappa gia' selezionata nel menu (inviti)
const preload=asked>=0&&(navigator.webdriver||query.has('prova')) // solo per le prove: pista caricata subito. Chi gioca vede sempre prima il titolo
const loader=window.loader,tick=(p,text)=>{loader.set(p,text);return new Promise(ok=>{const t=setTimeout(ok,80);requestAnimationFrame(()=>setTimeout(()=>{clearTimeout(t);ok()}))})} // lascia disegnare la barra
const mobile=matchMedia('(pointer:coarse)').matches

baseCSS() // il carattere del gioco serve subito, gia' nella copertina
if(mobile){phone.touch();if(navigator.audioSession)navigator.audioSession.type='playback'} // iPhone: suona anche col tasto del silenzioso
const T0=performance.now();let tp=T0;const lap=n=>{const t=performance.now();performance.measure(n,{start:tp,end:t});tp=t}
// --- scena -------------------------------------------------------------------
// due scene: `lobby` (menu, sempre pronta) e quella della pista, costruita da loadWorld solo quando la scelta e' confermata
const lobby=new T.Scene(),camera=new T.PerspectiveCamera(62,1,.25,900),renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'})
renderer.toneMapping=T.NoToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
let scene=lobby
document.body.prepend(renderer.domElement);if(mobile)phone.guard(renderer.domElement)
let quality=mobile?1.35:1.6
function resize(){renderer.setPixelRatio(min(devicePixelRatio,quality));renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize()
initLook(renderer)
await tick(.16,'Apriamo il garage')
const city=await fetch(new URL('padova.json',import.meta.url)).then(r=>r.json())
// --- pista: tutto cio' che cambia da una mappa all'altra ---------------------------
let TRACK=null,variant=-1,world=null,track=null,line=null,L=1,env=null,props=null,sun=null,sunDir=new T.Vector3(-.5,.8,.4),fx=null,items=null,gags=null,hud=null,cityShade=null,lobbyStale=false,nearOnly=null,pigeons=null
const cityLights=[],shaded=new WeakSet() // i materiali condivisi si modificano una volta sola; cambiando pista si aggiornano i valori
const shade=(m,kind)=>{if(m&&!shaded.has(m)){shaded.add(m);cityShade?.patch(m,kind)}}
function softSun(sun,r){ // ombra dinamica: segue solo kart e oggetti
 Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:200,far:400});sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(mobile?768:1536,mobile?768:1536);sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;sun.shadow.radius=2.4
}
async function loadWorld(i){
 tp=performance.now();dropWorld()
 const next=new T.Scene();TRACK=TRACKS[i];LAPS=TRACK.giri||3;track=circuit(city.routes[TRACK.route],TRACK);line=racingLine(track);L=track.L
 scene=world=next
 // la citta' si costruisce in piano; subito dopo il terreno la alza tutta insieme
 const flat={...track,hills:[],bumps:[],ramps:track.ramps,baseHeightAt:()=>0,heightAt:track.rampAt}
 await tick(.06,'Tiriamo su i palazzi')
 env=await buildEnvironment({scene,renderer,track:flat,city,variant:TRACK.env});const terrain=createTerrain(track,city)
 lap('ambiente');await tick(.38,'Stendiamo l\'asfalto');const cityRoots=[...scene.children]
 optimize(scene,cityRoots,t=>env.update(t,camera),{lift:terrain.at,fine:mobile?phone.FINE:0});if(env.materials)scene.add(terrain.mesh(env.materials.ground,9.5,env.materials.stone));lap('unione citta')
 await tick(.56,'Montiamo le rampe');props=buildProps(scene,track)
 if(TRACK.tram)track.tram=await createTram({scene,track,city,height:terrain.at,cfg:TRACK.tram})
 pigeons=createPigeons({scene,track,height:terrain.at,flocks:TRACK.piccioni,each:mobile?6:9})
 // due ombre: quella della citta' e' calcolata una volta sola (lighting.js), quella dinamica segue solo kart e oggetti
 sun=env.sun;let light=null
 if(sun){
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of track.segments){x0=min(x0,p.x);x1=max(x1,p.x);z0=min(z0,p.z);z1=max(z1,p.z)}
  if(!query.has('piatto')){
   balance(scene,sun)
   const casts=o=>o.isMesh&&o.castShadow&&!o.material.transparent,box={x0:x0-60,x1:x1+60,z0:z0-60,z1:z1+60}
   window.sunDark=aimSun(renderer,scene,sun,casts,track,{box})
   light=cityLight(renderer,scene,sun,casts,{box})
   for(const u of cityLights)for(const k in u)u[k].value=light.uniforms[k].value
   cityLights.push(light.uniforms);cityShade=light
   scene.traverse(o=>{if(o.isMesh){shade(o.material);o.castShadow=false}})
  }
  softSun(sun,light?(mobile?13:24):46);scene.add(sun.target);renderer.shadowMap.autoUpdate=true
 }
 lap('luce')
 sunDir=sun?sun.position.clone().normalize():new T.Vector3(-.5,.8,.4)
 await tick(.66,'Spargiamo monete e oggetti');fx=createFX(scene);gags=createGags({scene,karts,camera});items=createItems({scene,track,karts,fx,audio,hooks})
 hud?.root.remove();hud=createHUD({track,racers:RACERS,icon,portrait:id=>portraits[id],mobile,laps:LAPS});hud.show(false)
 moveTo(world);for(const v of views)v.g.traverse(o=>{for(const m of [o.material].flat())shade(m,'kart')})
 lap('oggetti');await tick(.7,'Scaldiamo le gomme');if(mobile)phone.slimTextures(scene);await warm(.7,.99,'Scaldiamo le gomme');if(mobile){nearOnly=phone.farDetail(scene,env.crowd);phone.freeCity(scene)}lap('materiali pista');variant=i;lobbyStale=true
}
// sposta i kart nella scena data e la rende quella disegnata
function moveTo(to){
 gather?.out();if(to!==lobby&&mobile)gather?.free()
 for(const v of views){to.add(v.g,v.blob);v.lean.children[0].position.y=0;if(v.ghosted){v.ghosted=false;v.g.traverse(o=>{if(o.isMesh&&o.userData.m){o.material=o.userData.m;o.castShadow=true}})}}
 scene=to
}
// libera la memoria della pista precedente. Geometrie e materiali condivisi si ricaricano da soli al prossimo uso
function dropWorld(){
 if(!world)return;moveTo(lobby);variant=-1;nearOnly=null;const old=world;world=null
 old.traverse(o=>{o.geometry?.dispose();o.shadow?.map?.dispose();if(o.isInstancedMesh)o.dispose()
  for(const m of [o.material].flat())if(m){for(const v of [...Object.values(m),...Object.values(m.uniforms||{}).map(u=>u?.value)])if(v?.isTexture&&!v.isRenderTargetTexture)v.dispose();m.dispose()}})
 cityShade?.dispose?.();cityShade=null
}
// luci del palco: stessa resa della citta', senza doverla costruire
let gather=null;const lobbySun=new T.DirectionalLight(0xffdfae,3.5),lobbySky=new T.HemisphereLight(0x4a5aa8,0x804258,.72)
{const s=lobbySun;s.castShadow=true;softSun(s,14);s.target.position.set(0,-200,0);s.position.set(0,-200,0).addScaledVector(new T.Vector3(-.42,.72,.62).normalize(),300);lobby.add(s,s.target,lobbySky)}
function shadowAt(x,z,dir=sunDir){if(!sun)return;const q=48/1536;x=Math.round(x/q)*q;z=Math.round(z/q)*q;sun.target.position.set(x,0,z);sun.position.set(x,0,z).addScaledVector(dir,300)}


// --- kart ----------------------------------------------------------------------
const softShadow=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{k:{value:.9}},
 vertexShader:'varying vec2 q;void main(){q=(uv-.5)*vec2(3.1,3.9);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 q;uniform float k;float box(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
 void main(){float body=1.-smoothstep(-.3,.42,box(q,vec2(1.02,1.36),.4));float w=0.;for(int i=0;i<4;i++){vec2 c=vec2(i%2==0?-.69:.69,i<2?-.66:.66);w=max(w,1.-smoothstep(-.16,.2,box(q-c,vec2(.24,.34),.12)));}
 gl_FragColor=vec4(.03,.025,.07,min(1.,max(body*.8,w*1.25)*k));}`})
const karts=RACERS.map((r,i)=>makeKart(i,r,true)),views=[]
for(const c of karts){
 await tick(.18+.4/karts.length*c.slot,'Entra in pista '+c.racer.name)
 const g=new T.Group(),lean=new T.Group(),flip=new T.Group(),kart=buildKart(c.racer),driver=await buildDriver(c.racer.id)
 flip.rotation.y=PI;flip.add(kart.root);kart.body.add(driver.root);driver.root.position.copy(kart.seat)
 lean.add(flip);g.add(lean);g.scale.setScalar(SCALE);lobby.add(g)
 g.traverse(o=>{if(o.isMesh&&!o.material.isMeshBasicMaterial){o.castShadow=true;o.receiveShadow=true}})
 const blob=new T.Mesh(new T.PlaneGeometry(3.1,3.9),softShadow());blob.rotation.x=-PI/2;blob.renderOrder=1;lobby.add(blob)
 c.exhausts=kart.exhausts.map(e=>e.clone().multiplyScalar(SCALE))
 views.push({g,lean,flip,kart,driver,blob,spinA:0,squash:1,ghosted:false})
}
lap('kart e piloti');const store={get(k){try{return localStorage[k]}catch{}},set(k,v){try{localStorage[k]=v}catch{}}};let musicOn=store.get('ss80musica')!=='0';const audio=createAudio({musicOn})

// --- stato di gara ---------------------------------------------------------------
let mode='menu',me=0,net=null,lastRace=0,startAt=0,clock=0,raceTime=0,acc=0,seed=80,countdown=9,bots=[],finished=[],resultsAt=0,resultsShown=false,intro=0,selectedAt=0,quitAt=-9
// Schermo diviso: team = posti di chi gioca su questo computer (vuoto = uno solo). players = chi si comanda qui, ognuno con il suo riquadro, HUD, camera e comandi
let team=[],players=[]
const playerOf=slot=>players.find(p=>p.slot===slot),mineIs=c=>c.slot===me||!!playerOf(c.slot),split=()=>players.length>1
const jolt=(c,k)=>{const p=playerOf(c.slot);if(p)p.cam.shake=max(p.cam.shake,k)}
const nearMe=(x,z)=>players.reduce((m,p)=>min(m,hypot(x-karts[p.slot].x,z-karts[p.slot].z)),1e9)
const sayAll=(t,k)=>{for(const p of players)p.hud.message(t,k)}
// Coppa: tutte le piste con la stessa `coppa` (in tracks.js, PADOVA se manca) una dopo l'altra. points e last sono per slot
let cup=null,level=clamp(parseInt(store.get('ss80livello')??1)||0,0,2) // difficolta' scelta nel menu (LEVELS in ai.js)
const POINTS=[15,12,10,9,8,7,6,5,4,3,2],cupList=TRACKS.map((_,i)=>i).filter(i=>(TRACKS[i].coppa||'PADOVA')==='PADOVA')
const cupOrder=(p=cup.points)=>karts.map(c=>c.slot).sort((a,b)=>p[b]-p[a]||cup.last[a]-cup.last[b]) // a pari punti vale l'ultima gara
const rnd=()=>(seed=seed*16807%2147483647)/2147483647
const owns=c=>!net||net.owns(c.slot)
const order=()=>[...karts].sort((a,b)=>(a.finish??1e9)-(b.finish??1e9)||b.s-a.s)
const rank=c=>order().indexOf(c)+1
const hooks={owns,rank,send:ev=>net?.event(ev),raceTime:()=>raceTime,
 onHit(victim,kind,by){
  const name=karts[by]?.racer.name
  gags.hit(victim,kind)
  const mine=playerOf(by),p=playerOf(victim.slot)
  if(mine&&mine!==p){mine.hud.gotcha?.(kind,victim.racer);audio.play('coin',{gain:.9});karts[by].coins=min(10,karts[by].coins+1)}
  if(p){p.hud.hit(kind,name);if(['soldi','flash','nebbione'].includes(kind))p.hud.blind(kind,{flash:1.7,soldi:2.8,nebbione:3.6}[kind]);jolt(victim,.55)}
 },
 onRoll(c){if(mineIs(c))audio.play('roulette')},onReady(c){if(mineIs(c))audio.play('item')},
 onCharged(c){const p=playerOf(c.slot);if(p&&!auto){audio.play('special');p.hud.message('MOSSA PRONTA!','boost')}},onShake(p,k){for(const q of players){const c=karts[q.slot],r=hypot(p.x-c.x,p.z-c.z);if(r<26)jolt(c,k*(1-r/26))}},
 onUse(c,kind){if(nearMe(c.x,c.z)<45)gags.use(c,kind)}}
const icon=k=>itemIcon(k,renderer)
const portraits=Object.fromEntries(RACERS.map(r=>[r.id,null]))
await tick(.6,'Foto di gruppo')
for(const r of RACERS)portraits[r.id]=await portrait(r.id,renderer)
lap('ritratti');await tick(.74,'Ultimi ritocchi')
const stage=buildStage();stage.group.position.set(0,-200,0);lobby.add(stage.group)
gather=createRitrovo({views,racers:RACERS,sun:lobbySun,sky:lobbySky,mobile});lobby.add(gather.group);lap('ritrovo') // schermata iniziale: la sera all'80
let invited=/^#\d{5}$/.test(location.hash) // link di una stanza
const menu=createMenu({racers:RACERS,tracks:TRACKS,track:max(0,asked),laps:LAPS,icon,portrait:id=>portraits[id],outline:i=>city.routes[TRACKS[i].route],invited,press:!invited&&(!navigator.webdriver||query.has('intro'))&&(()=>{audio.resume();audio.music('menu');audio.play('confirm')}),music:{get on(){return musicOn},toggle(){musicOn=!musicOn;store.set('ss80musica',musicOn?'1':'0');audio.setMusic(musicOn)}},sound:n=>audio.play(n),
 onSelect:id=>{if(net)return;me=RACERS.findIndex(r=>r.id===id);selectedAt=clock;stage.tint(RACERS[me].color)},
 levels:LEVELS,level,onLevel:i=>{level=i;store.set('ss80livello',i)},
 local:mobile?null:n=>seats(n),
 onStart:async(i,ids)=>{setTeam(ids);if(!net&&await enter(i))begin({seed:floor(Math.random()*1e9)})},onOnline:online,cup:cupList,onCup:ids=>{if(!net){setTeam(ids);startCup()}},onCancel:leaveRoom})
// carica la pista scelta (se non e' gia' pronta) con la sua schermata; false se qualcosa va storto o si sta gia' caricando
async function enter(i){
 if(mode==='load')return false
 if(variant===i)return true
 if(!net)audio.music(null) // il brano del menu sfuma mentre si carica
 const t=TRACKS[i];mode='load';loader.show({name:t.name,sub:(net?'STANZA '+net.code+' · ':cup?'GARA '+(cup.race+1)+' DI '+cupList.length+' · ':'')+t.km+' · '+(t.giri||3)+' GIRI',image:new URL('pista-'+t.query+'.jpg',import.meta.url).href,outline:outline(city.routes[t.route])})
 try{await loadWorld(i);await tick(1,'Si parte!');return true}
 catch(e){console.error(e);window.aggiorna?.();dropWorld();loader.hide();if(!net)audio.music('menu');menu.status('Questa pista non si è caricata. Riprova.');return false}
 finally{moveTo(lobby);mode='menu'}
}
const setTeam=(ids=[])=>{team=ids.length>1?ids.map(id=>RACERS.findIndex(r=>r.id===id)):[];if(team.length)me=team[0]}
// chi usa cosa: prima le tastiere (WASD, poi le frecce), poi un controller a testa. Con abbastanza controller la tastiera non serve
function seats(n){
 const all=pad.all(),kb=clamp(n-all.length,0,2),miss=max(0,n-kb-all.length)
 return {miss,who:Array.from({length:n-miss},(_,i)=>i<kb?kb>1?KB[i]:KB[2]:{pad:all[i-kb].index,name:'CONTROLLER'+(n-kb>1?' '+(i-kb+1):''),...pad.names(all[i-kb].index)})}
}
// due affiancati, tre o quattro in quadrati
const pane=i=>{const w=innerWidth/2,h=players.length>2?innerHeight/2:innerHeight;return {x:i%2*w,y:(i>>1)*h,w,h}}
const layout=()=>{if(split())players.forEach((p,i)=>p.hud.pane(pane(i)));logo.style.display=players.length===3?'grid':'none'}
const logo=Object.assign(document.createElement('div'),{className:'ss',innerHTML:'<span class="big k" data-t="SS80">SS80</span>'});logo.style.cssText='left:50%;top:50%;display:none;place-items:center;background:#17103f;font-size:12vmin';document.body.append(logo)
addEventListener('resize',layout)
function seatPlayers(){
 clearPlayers();const slots=net||!team.length?[me]:team,s=slots.length>1?seats(slots.length).who:[]
 players=slots.map((slot,i)=>({slot,src:s[i]||(slots.length>1?KB[2]:null),cam:i?newCam():cams0,inp:{},was:{},gasSince:null,lastRank:karts.length,wrongFor:0,
  hud:slots.length>1?createHUD({track,racers:RACERS,icon,portrait:id=>portraits[id],mobile:false,laps:LAPS,keys:s[i]}):hud}))
 cam=cams0;for(const p of players){Object.assign(p.cam,{a:karts[p.slot].a,init:false,shake:0,kick:0,orbit:0})}
 layout()
}
function clearPlayers(){if(bits)for(const b of bits)b[0].visible=true;if(!world)bits=bitsOf=null;for(const p of players)if(p.hud!==hud)p.hud.root.remove();players=[];logo.style.display='none';resize()}
function grid(i){return [-7-i*2.6,i%2?2.3:-2.3]}
async function startCup(){cup={race:0,points:karts.map(()=>0),last:karts.map(c=>c.slot)};await cupRace()}
async function cupRace(){
 if(await enter(cupList[cup.race]))return begin({seed:floor(Math.random()*1e9)})
 cup=null;hud?.show(false);menu.show(true,'map');menu.status('Questa pista non si è caricata. Riprova.')
}
function begin(m){if(!net&&variant<0)return enter(max(0,asked)).then(ok=>ok&&begin(m));const s=m.seed;moveTo(world)
 audio.resume();seed=max(1,s%2147483646);resultsShown=false;finished=[];raceTime=0;acc=0;countdown=9;intro=net||team.length?0:1
 const slots=karts.map(c=>c.slot).filter(i=>net?!net.person(i):i!==me&&!team.includes(i));for(let i=slots.length-1;i>0;i--){const j=floor(rnd()*(i+1));[slots[i],slots[j]]=[slots[j],slots[i]]}
 // le persone partono in fondo, come nei giochi di kart: rimontare e' il bello
 const humans=net?net.humans():team.length?[...team]:[me];for(let i=humans.length-1;i>0;i--){const j=floor(rnd()*(i+1));[humans[i],humans[j]]=[humans[j],humans[i]]}
 let line0=[...slots,...humans]
 if(cup?.race){line0=cupOrder();slots.sort((a,b)=>line0.indexOf(a)-line0.indexOf(b))} // dalla seconda gara si parte in ordine di classifica
 line0.forEach((slot,i)=>{const c=karts[slot],[gs,gd]=grid(i);c.coins=0;c.finish=undefined;c.item=null;c.limit=1;spawn(track,c,gs,gd);c.lap=0;c.net=null;c.remote=!owns(c);c.events.length=0})
 bots=karts.map((c,i)=>makeBot(track,line,c,slots.length-1-slots.indexOf(i),rnd,net?LEVELS[2]:LEVELS[level]))
 items.reset(s);fx.reset();gags.reset();seatPlayers();for(const p of players)karts[p.slot].sp=.15;mode='race';startAt=net?clock-net.elapsed():clock+(intro?7.6:4.2)
 menu.show(false);hud.show(!intro&&!split());for(const p of players)if(split())p.hud.show(true);audio.music(null);requestAnimationFrame(()=>requestAnimationFrame(()=>loader.hide()))
}
// torna al menu senza ricaricare la pagina: la pista resta pronta, la stessa gara riparte subito
async function toMenu(stay){
 cup=null;const wasOnline=!!net;if(stay!==true)leaveRoom();const last=players.at(-1)?.slot??me;clearPlayers();hud.show(false);mode='load';audio.music('menu');items.reset(1);fx.reset();gags.reset();moveTo(lobby)
 loader.show({plain:true});await tick(.5,'Torniamo al garage');if(lobbyStale){lobbyStale=false;await warm()}
 for(const k in keys)keys[k]=false
 mode='menu';show.last=-1;if(team.length)me=last;menu.select(RACERS[me].id);loader.hide();if(net){net.send({t:'stanza'});showRoom();sync()}else menu.show(true,wasOnline?'stanza':'map')
}
// chiude la stanza: gli altri tornano al computer
function leaveRoom(){invited=false;const n=net;net=null;lobbyUI?.hide();for(const c of karts)c.remote=false;n?.close();if(location.hash||location.search)history.replaceState(null,'',location.pathname)}

// --- online ---------------------------------------------------------------------------
// Stanza su Cloudflare (online/worker.js), uguale per ogni sito da cui si apre il gioco. L'elenco `room` che arriva dal server dice tutto: chi c'e', che pista, se si corre.
const server=query.get('stanze')||STANZE
let lobbyUI=null,busy=false
const showRoom=()=>{lobbyUI.show((query.get('stanze')?location.origin:SITO)+'/#'+net.code,net.code);menu.show(false);if(net.room)lobbyUI.render(net.room)}
// typed = numero scritto da chi entra; senza, e senza invito, se ne crea una nuova
function online(i,typed,again=0){
 if(net)return
 team=[]
 audio.resume()
 const make=!typed&&!invited,code=typed||(invited?location.hash.slice(1):String(10000+crypto.getRandomValues(new Uint32Array(1))[0]%90000))
 let key;try{key=sessionStorage.stanza||=crypto.randomUUID()}catch{key=crypto.randomUUID()}
 history.replaceState(null,'','#'+code);menu.status(make?'Creo la stanza...':'Entro nella stanza '+code+'...');lastRace=0
 lobbyUI??=createLobby({racers:RACERS,tracks:TRACKS,portrait:id=>portraits[id],sound:n=>audio.play(n),onStart:()=>net?.send({t:'via'}),onMap:map=>net?.send({t:'map',map}),onPick:p=>net?.send({t:'pick',p}),
  onLeave(){leaveRoom();menu.show(true,'stanza')}})
 const others=RACERS.map(r=>r.id).filter(id=>id!==RACERS[me].id).sort(()=>Math.random()-.5)
 const room=net=connect({server,code,key,make,map:i,ids:RACERS.map(r=>r.id),picks:()=>[RACERS[me].id,...others],
  onRoom(r){if(net!==room)return
   const mine=RACERS.findIndex(q=>q.id===(mode==='race'&&r.on&&r.run[r.you]||r.seats[r.you]?.p));if(mine>=0&&mine!==me&&mode!=='race'){me=mine;stage.tint(RACERS[me].color)}
   if(mode==='race'&&lastRace===r.race)handover(r)
   if(mode==='race'&&lastRace===r.race&&!r.on&&!karts[me].finish){toMenu(true);return} // rientrato a gara gia' finita
   if(mode==='race'&&lastRace!==r.race&&!r.run[r.you]){toMenu(true);return} // ripartiti su un'altra pista mentre ero qui
   if(mode==='menu'&&!lobbyUI.visible){menu.wait(false);menu.status('');showRoom()}
   lobbyUI.render(r);sync()},
  onEvent(ev){if(net===room&&items&&mode==='race')items.apply(ev)},
  onFin(slot,time){const c=karts[slot];if(net===room&&mode==='race'&&c&&!c.finish){c.finish=time;if(resultsShown)results()}},
  onLost(){if(net===room){if(mode==='race')hud.message('RETE PERSA, RIPROVO...','bad');else lobbyUI.note('Rete persa, riprovo...')}},
  onNo(why){if(net!==room)return
   if(why==='occupata'&&again<6){net=null;return online(i,null,again+1)}
   const say={nessuna:'Nessuna stanza ha il numero '+code+'. Controlla e riprova.',piena:'La stanza è piena: si corre al massimo in 8.',versione:'La stanza usa una versione diversa del gioco. Ricaricate tutti la pagina.',altrove:'Hai aperto la stanza in un\'altra scheda.'}[why]||'Non riesco a collegarmi alla stanza. Controlla la rete e riprova.'
   if(mode==='race'){leaveRoom();hud.message('FUORI DALLA STANZA: ORA GUIDA IL COMPUTER','bad')}else{leaveRoom();if(mode==='menu')menu.show(true,make?'stanza':'numero');menu.wait(false);menu.status(say)}}})
 net.code=code;net.onState=b=>{if(net===room&&mode==='race'&&track)net.receive(b,karts,track)}
}
// porta il gioco dove dice la stanza: pista giusta caricata, poi gara se e' partita
async function sync(){
 if(busy||!net?.room)return
 busy=true
 try{for(;;){
  const r=net?.room;if(!r||mode==='load'||mode==='podium')return
  const mine=r.on&&r.run[r.you]&&!r.seats[r.you]?.back
  if(mine&&lastRace!==r.race&&variant===r.map){lastRace=r.race;me=RACERS.findIndex(q=>q.id===r.run[r.you]);lobbyUI.hide();begin({seed:r.seed});for(const [slot,time] of r.fins)karts[slot].finish=time;return}
  if(mode==='race')return
  if(variant!==r.map){lobbyUI.hide();const ok=await enter(r.map);loader.hide();if(!net)return;if(!ok){leaveRoom();menu.show(true,'stanza');menu.status('Questa pista non si è caricata. Riprova.');return}if(!(net.room.on&&net.room.run[net.room.you]&&!net.room.seats[net.room.you]?.back))showRoom();continue}
  if(r.seats[r.you]&&r.seats[r.you].map!==variant)net.send({t:'pronto',map:variant})
  return
 }}finally{busy=false}
}
// qualcuno e' uscito o rientrato: i kart cambiano mano senza fermarsi
let gone=''
function handover(r){
 for(const c of karts){const far=!owns(c);if(c.remote&&!far){c.net=null;c.real=null;c.px=c.pz=c.vy=c.lat=c.yawV=0}c.remote=far}
 const out=r.run.filter((p,i)=>p&&i!==r.you&&!r.seats[i]?.on);for(const p of out)if(!gone.includes(p))hud.message((RACERS.find(q=>q.id===p)?.name||p)+' è uscito: ora guida il computer','info')
 gone=out.join()
}
document.addEventListener('visibilitychange',()=>{net?.hide(document.hidden);if(!document.hidden&&mode==='menu'&&!net)window.aggiorna?.()}) // tornando al menu dopo un po': se c'e' una versione nuova si ricarica (index.html, tools/sito.sh)

// --- comandi ---------------------------------------------------------------------------
const keys={},raw={};let useHeld=0
// tastiera in due: ognuno la sua meta'. Il terzo e' la tastiera intera, per chi gioca contro uno o piu' controller
const KB=[{name:'TASTI WASD',left:'KeyA',right:'KeyD',gas:'KeyW',brake:'KeyS',drift:'Space',use:'KeyE',sp:'KeyQ',look:'KeyC',rec:'KeyR',tag:{gas:'W A S D',drift:'SPAZIO',use:'E',sp:'Q',rec:'R'}},
 {name:'FRECCE',left:'ArrowLeft',right:'ArrowRight',gas:'ArrowUp',brake:'ArrowDown',drift:'ShiftRight',use:'Enter',sp:'Period',look:'Comma',rec:'KeyP',tag:{gas:'FRECCE',drift:'MAIUSC',use:'INVIO',sp:'. PUNTO',rec:'P'}},
 {name:'TASTIERA',whole:true,rec:'KeyR',tag:{gas:'WASD O FRECCE',drift:'SPAZIO',use:'E',sp:'Q',rec:'R'}}]
const code=e=>({KeyW:'ArrowUp',KeyS:'ArrowDown',KeyA:'ArrowLeft',KeyD:'ArrowRight',ShiftLeft:'KeyE',ShiftRight:'KeyE',KeyL:'KeyE'}[e.code]||e.code)
addEventListener('keydown',e=>{
 const k=code(e);if(e.repeat){if(mode==='race'){keys[k]=true;if(['Space','ArrowUp','ArrowDown'].includes(k))e.preventDefault()}return} // dopo un attimo senza fuoco il tasto tenuto giu' torna valido
 if(['Space','ArrowUp','ArrowDown'].includes(k)&&mode!=='menu')e.preventDefault()
 keys[k]=raw[e.code]=true
 if(mode!=='race')return
 if(intro&&clock<startAt-4.2&&(k==='Space'||k==='Enter')){startAt=clock+4.2;intro=0;cam.init=false;hud.show(true)}
 if(split()){for(const p of players)if(p.src.rec===e.code)recover(p.slot)}else if(k==='KeyR')recover()
 if(k==='KeyM'){muted=!muted;audio.mute(muted)}
 if(k==='Escape')quit()
})
function quit(){
 if((!cup&&!mobile&&!pad.on&&!split())||clock-quitAt<3)toMenu();else if(!resultsShown){quitAt=clock;sayAll(split()?'ANCORA UNA VOLTA PER USCIRE':pad.on?'ANCORA '+pad.startName+' PER USCIRE':mobile?'TOCCA ANCORA PER USCIRE':'ESC DI NUOVO PER LASCIARE LA COPPA','info')}
}
addEventListener('keyup',e=>{keys[code(e)]=raw[e.code]=false});addEventListener('blur',()=>{for(const m of [keys,raw])for(const k in m)m[k]=false})
document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('[data-k]');if(b){keys[b.dataset.k]=true;b.setPointerCapture?.(e.pointerId)}})
for(const n of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(n,e=>{const b=e.target.closest?.('[data-k]');if(b)keys[b.dataset.k]=false})
let muted=false
function recover(slot=me){const c=karts[slot];if(clock>startAt&&!c.finish){spawnKeep(c,c.s)}}
function spawnKeep(c,s){const keep={coins:c.coins,item:c.item};spawn(track,c,s,0);Object.assign(c,keep);c.safe=1.5}
// controller: gamepad.js. Sul telefono il gas e' automatico solo se si gioca con le dita
addEventListener('gamepaddisconnected',e=>{if(mode==='race'&&!resultsShown)players.find(p=>p.src?.pad===e.gamepad.index)?.hud.message('CONTROLLER SCOLLEGATO','bad')})
const pad=createPad({mode:()=>mode,split,kart:()=>karts[me],onPress:()=>audio.resume(),onQuit:()=>dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',bubbles:true})),onLost:()=>{if(mode==='race'&&!resultsShown&&!split())hud.message('CONTROLLER SCOLLEGATO','bad')}})
const autoGas=()=>mobile&&!pad.on
function controls(noPad){
 const p=!noPad&&pad.drive();if(p)return p
 let steer=Number(!!keys.ArrowRight)-Number(!!keys.ArrowLeft),gas=!!keys.ArrowUp||autoGas(),brake=!!keys.ArrowDown,drift=!!keys.Space,use=!!keys.KeyE,sp=!!keys.KeyQ,back=brake
 if(phone.pad.on)steer=phone.pad.steer
 return {steer,gas,brake,drift,use,sp,back,look:!!keys.KeyC}
}
const still={steer:0,gas:false,brake:false,drift:false,use:false,sp:false,back:false}
function readInput(p){
 const s=p.src;if(!split())return controls()
 if(s.pad!=null){const v=pad.drive(s.pad)||still;if(v.quit&&!p.was.quit)quit();if(v.rec&&!p.was.rec)recover(p.slot);p.was=v;pad.feel(s.pad,karts[p.slot]);return v}
 if(s.whole)return controls(true)
 const k=n=>!!raw[s[n]];return {steer:k('right')-k('left'),gas:k('gas'),brake:k('brake'),drift:k('drift'),use:k('use'),sp:k('sp'),back:k('brake'),look:k('look')}
}

// --- ciclo fisso ------------------------------------------------------------------------
let auto=false // auto: solo per le prove, guida il computer anche per te
function simulate(dt){
 if(net?.room){if(clock<startAt)startAt=clock-net.elapsed();else raceTime=max(raceTime,net.elapsed())} // orologio della stanza: il via e i tempi sono gli stessi per tutti
 for(const c of karts)if(c.real){Object.assign(c,c.real);c.real=null}
 const go=clock>=startAt,c0=karts[me];for(const p of [...players])p.inp=readInput(p);if(mode!=='race')return
 // partenza a razzo
 if(!go){
  for(const p of players){if(p.inp.gas&&p.gasSince===null&&!autoGas())p.gasSince=clock;if(!p.inp.gas)p.gasSince=null;karts[p.slot].gas=p.inp.gas}
  const left=Math.ceil(startAt-clock)
  if(left<=3&&left<countdown){countdown=left;for(const p of players){p.hud.countdown(left);p.cam.kick=1}audio.play('count')}
  return
 }
 if(countdown>0){
  countdown=0;audio.play('go');audio.music('race')
  for(const p of players){p.hud.countdown(0);p.cam.kick=1.6;const r=rocketStart(karts[p.slot],autoGas()?1.5:p.gasSince===null?0:clock-p.gasSince);if(r==='perfect')p.hud.message('PARTENZA A RAZZO!','boost');if(r==='stall')p.hud.message('MOTORE INGOLFATO!','bad')}
  for(const c of karts)if(!mineIs(c)&&owns(c)&&!net?.person(c.slot)){const q=rnd();if(q>.62)giveBoost(c,q>.87?1.2:.6,.8)}
 }
 acc=min(acc+dt,.1)
 // online il computer si regola sulla persona a meta' classifica, non su chi lo sta calcolando
 const people=net?net.humans():players.map(p=>p.slot),pace=people.map(i=>karts[i]).sort((a,b)=>b.s-a.s)[people.length>>1]||c0
 while(acc>=H){
  acc-=H;raceTime+=H
  for(const c of karts){const p=c.prev??={};p.x=c.x;p.y=c.y;p.z=c.z;p.a=c.a;p.yaw=c.yaw}
  for(const c of karts){
   if(!owns(c)){follow(c,H,track);continue}
   let u
   const p=playerOf(c.slot)
   if(p&&!c.finish&&!auto)u=p.inp
   else{u=bots[c.slot](H,karts,c.finish||p?null:pace,raceTime);if(u.reset)spawnKeep(c,c.s);if(!c.finish&&!p)items.botThink(c,net?H:H*LEVELS[level].items)}
   c.tram>0?items.ride(c,H):step(track,c,H,u);track.tram?.hit(c,H,raceTime)
   if(c.throwPulse){c.throwT=.45;c.throwPulse=0}
   if(!c.finish&&c.s>=LAPS*L){c.finish=raceTime;net?.send({t:'fin',slot:c.slot,time:raceTime});if(p)finishMe(p)}
  }
  interact(karts,H,owns)
 }
 for(const p of players){const c=karts[p.slot],i=p.inp
  if(i.use&&!p.used&&!c.finish)items.use(c,i.back);p.used=c.useHeld=i.use
  if(i.sp&&!p.usedSp)items.special(c,i.back);p.usedSp=i.sp}
 items.update(dt,raceTime)
 for(const c of karts){
  const lap=clamp(floor(c.s/L)+1,1,LAPS)
  const p=playerOf(c.slot);if(p&&lap>c.lap&&c.lap>0&&!c.finish){if(lap===LAPS){p.hud.message('ULTIMO GIRO!','lap');audio.play('finallap');audio.music('final')}else{p.hud.message('GIRO '+lap,'lap');audio.play('lap')}}
  c.lap=max(c.lap,lap)
 }
 net?.state(karts,track)
 // fra un passo di fisica e l'altro si disegna la posizione intermedia: senza, a 60 Hz il kart trema
 const k=clamp(acc/H,0,1)
 for(const c of karts){const p=c.prev;if(!p||abs(c.x-p.x)+abs(c.z-p.z)>2)continue
  c.real={x:c.x,y:c.y,z:c.z,a:c.a,yaw:c.yaw};c.x=mix(p.x,c.x,k);c.y=mix(p.y,c.y,k);c.z=mix(p.z,c.z,k);c.yaw=mix(p.yaw,c.yaw,k);c.a=p.a+angle(c.a-p.a)*k}
}
const allDone=()=>players.every(p=>karts[p.slot].finish)
function finishMe(p){ // in due o piu' la classifica arriva quando hanno finito tutti
 const c=karts[p.slot],place=rank(c);p.hud.message('TRAGUARDO!','finish');audio.play('finish');if(allDone()){audio.music('finish');resultsAt=clock+5}p.cam.orbit=0
 for(let i=0;i<4;i++)setTimeout(()=>fx.burst('confetti',new T.Vector3(c.x+sin(c.a)*3,3,c.z-cos(c.a)*3),{count:60}),i*450)
 c.place=place
}
function results(){
 resultsShown=true;if(split())for(const p of players)p.hud.show(false)
 const best=split()&&order().find(mineIs),title=best&&order()[0]===best?best.racer.name+' VINCE!':undefined
 const rank=order(),rows=rank.map((c,i)=>({id:c.racer.id,name:c.racer.name,place:i+1,time:c.finish??raceTime+(LAPS*L-c.s)/(TUNE.top*.93),points:POINTS[i],me:mineIs(c),color:c.racer.color}))
 if(!cup)return hud.results(rows,{title,...(net?{go:'STANZA',menu:'ESCI'}:{}),onRetry:()=>net?toMenu(true):begin({seed:floor(Math.random()*1e9)}),onMenu:toMenu})
 const old=[...cup.points],before=cupOrder();rank.forEach((c,i)=>{cup.points[c.slot]+=POINTS[i];cup.last[c.slot]=i})
 const n=cupList.length,end=cup.race+1>=n,table=cupOrder().map((slot,i)=>{const q=karts[slot].racer;return {id:q.id,name:q.name,place:i+1,from:old[slot],total:cup.points[slot],was:cup.race?before.indexOf(slot):i,me:mineIs(karts[slot]),color:q.color}})
 const next=()=>{cup.race++;audio.play('confirm');cupRace()}
 hud.results(rows,{title,sub:'GARA '+(cup.race+1)+' DI '+n+' · '+TRACK.name,go:'AVANTI',onRetry:()=>hud.results(table,{title:'CLASSIFICA',sub:'COPPA PADOVA · DOPO '+(cup.race+1)+(cup.race?' GARE SU ':' GARA SU ')+n,go:end?'PREMIAZIONE':'PROSSIMA GARA',onRetry:end?()=>podium(table):next,onMenu:end?null:toMenu,menu:'LASCIA'})})
}

// premiazione: i primi tre sui gradini, nella scena del menu
async function podium(table){
 const top=table.slice(0,3).map(r=>RACERS.findIndex(q=>q.id===r.id))
 mode='load';loader.show({plain:true});await tick(.3,'Si sale sul podio');moveTo(lobby);steps??=buildPodium();lobby.add(steps.group);steps.group.position.set(0,-200,0)
 lobbyStale=false;await warm(.3,.98,'Si sale sul podio');show.top=top;show.p=0;stage.disc.visible=false;steps.group.visible=true;stage.tint(RACERS[top[0]].color);mode='podium';stage.group.visible=true
 audio.play('finish');audio.music('finish');loader.hide()
 const mine=table.find(r=>r.me).place
 hud.results(table.map(r=>({...r,from:r.total,was:undefined})),{title:mine===1?'COPPA VINTA!':mine<=3?'SUL PODIO!':'COPPA FINITA',sub:'COPPA PADOVA · '+cupList.length+' GARE',side:true,go:'MENU',menu:'RIGIOCA',onRetry:toMenu,onMenu:()=>{stage.disc.visible=true;steps.group.visible=false;startCup()}})
}
let steps=null
function podiumShot(dt){
 show.p+=dt;const tall=innerWidth/innerHeight<.85;steps.fit(tall)
 for(const o of views)o.g.visible=o.blob.visible=false
 show.top.forEach((slot,i)=>{const v=views[slot],[x,y,z]=steps.spots[i],t=show.p-[1.5,.9,.3][i],hop=t<0?6:max(0,.9-t*3)+(i?0:.35*max(0,sin(t*5))*exp(-6*((t%4)-.6)**2))
  v.g.visible=true;v.g.scale.setScalar(1);v.g.position.set(x,-200+y+hop,z);v.g.rotation.y=PI+[-.35,-.6,.25][i]+.12*sin(clock*.8+i);v.lean.rotation.set(0,0,0);v.lean.position.y=0
  if(v.lod){v.lod=0;v.kart.setLod?.(0);v.driver.setLod?.(0)}
  const p=idle(slot,t>0&&t%4<1.1?.4:0);v.kart.update(p,dt,clock);v.driver.update(p,dt,clock);v.kart.steering.rotation.z=v.driver.wheel||0})
 const d=tall?36:20;camera.position.set(0,-200+3.3,d);cam.fov=34;camera.lookAt(0,-200+(tall?-4.1:1.9),0);camera.translateX(tall?0:-4.5*camera.aspect/1.75);stage.update(clock,dt)
}

// --- eventi della fisica -> suoni, effetti, camera -----------------------------------------
const P=new T.Vector3(),at=(c,back=0,y=.3)=>P.set(c.x-sin(c.a)*back,c.y+y,c.z+cos(c.a)*back).clone()
function drain(c){
 const mine=mineIs(c),near=mine?1:clamp(1-nearMe(c.x,c.z)/28,0,1)*.55
 const play=(n,g=1)=>near>.05&&audio.play(n,{gain:g*near,pan:mine||split()?0:clamp(sin(angle(Math.atan2(c.x-karts[me].x,karts[me].z-c.z)-karts[me].a)),-1,1)})
 for(const [e,v] of c.events){
  if(e==='hop')play('hop',.6)
  else if(e==='tier'){play('tier'+v,.8);fx.burst('tier',at(c,.7,.15),{tier:v,kart:c})}
  else if(e==='boost'){play('boost',.9);if(mine){const q=playerOf(c.slot).cam;q.kick=max(q.kick,.8*v)}}
  else if(e==='land'){play('land',v);fx.burst('land',at(c,0,.05),{power:v});if(mine)jolt(c,v*.18)}
  else if(e==='wall'){play('bump',.5+v*.5);fx.burst('bump',at(c,-.4,.4),{power:v});if(mine)jolt(c,.12+v*.3)}
  else if(e==='bump'){play('bump',.4+v*.4);fx.burst('bump',at(c,0,.5),{power:v});if(mine)jolt(c,.1+v*.15)}
  else if(e==='hurt'){play(v==='launch'?'hit':'spin');fx.burst('hit',at(c,0,.8),{kind:v,kart:c});if(mine)jolt(c,.6)}
  else if(e==='trick'){play('hop');fx.burst('trick',at(c,0,.6),{kart:c})}
 }
 c.events.length=0
}

const TILT=1
const ghosts=new Map()
function ghostOf(m){let g=ghosts.get(m);if(!g){g=m.clone();g.onBeforeCompile=m.onBeforeCompile;g.customProgramCacheKey=m.customProgramCacheKey;g.transparent=true;g.opacity=.32;ghosts.set(m,g)}return g}
// compila tutto prima della gara: ogni materiale nuovo in corsa costerebbe uno scatto
async function warm(from=0,to=0,text=''){
 const hid=[]
 for(const k of KINDS)icon(k)
 const done=scene===lobby?()=>{}:items.warm();const cull=[];scene.traverse(o=>{if(o.isLight)return;if(!o.visible){hid.push(o);o.visible=true}if(o.frustumCulled){cull.push(o);o.frustumCulled=false}})
 // stesso bersaglio della corsa: lo spazio colore cambia lo shader. Poi un disegno vero carica texture e geometrie
 renderer.setRenderTarget(draw.target)
 try{let end=false;const job=renderer.compileAsync(scene,camera).finally(()=>end=true)
  while(!end){const l=renderer.info.programs;if(to)loader.set(from+(to-from)*l.filter(p=>p.isReady()).length/max(1,l.length),text);await Promise.race([job,new Promise(ok=>setTimeout(ok,60))])}}catch{}
 renderer.setRenderTarget(draw.target);renderer.render(scene,camera)
 const solid=[];if(scene!==lobby)for(const v of views)v.g.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material)){solid.push([o,o.material]);o.material=ghostOf(o.material)}})
 if(solid.length)renderer.render(scene,camera);renderer.setRenderTarget(null);for(const [o,m] of solid)o.material=m
 for(const o of cull)o.frustumCulled=true
 done()
 for(const o of hid)o.visible=false
}

// --- posa dei kart --------------------------------------------------------------------------
function pose(c,dt){
 const v=views[c.slot],{g,lean}=v
 g.visible=mode!=='menu';v.blob.visible=g.visible
 g.position.set(c.x,c.y,c.z)
 v.spinA=c.spin>0?(1-(c.spin/1.05)**2)*PI*4:0
 g.rotation.y=-(c.a+c.yaw)-v.spinA
 const tumble=c.launch>.55?(1.35-c.launch)/.8*PI*2:0
 v.tilt=mix(v.tilt||0,c.air>.05?clamp(-c.vy*.045,-.3,.3):-Math.atan((c.slope||0)+(track.rampAt(c.s+.6,c.d)-track.rampAt(c.s-.6,c.d))/1.2)*cos(c.a-c.road),1-exp(-dt*16))
 lean.position.y=tumble?.8:0;lean.rotation.x=tumble+v.tilt*TILT;lean.children[0].position.y=tumble?-.8:0
 lean.rotation.z=c.trick>0?sin((1-c.trick/.62)*PI)*.5:0;if(c.trick>0)g.rotation.y+=(1-c.trick/.62)*PI*2
 const s=c.shrink>0?.58:1,sq=c.squash>0?.35:1;v.squash+=(sq-v.squash)*min(1,dt*12);v.size=mix(v.size??1,s,min(1,dt*8))
 g.scale.set(SCALE*v.size*(2-v.squash)**.4,SCALE*v.size*v.squash,SCALE*v.size*(2-v.squash)**.4)
 const far=players.reduce((m,p)=>min(m,hypot(c.x-p.cam.eye.x,c.z-p.cam.eye.z)),1e9),lod=!mineIs(c)&&far>(mobile?(v.lod?5.5:7):v.lod?9:11)?1:0;if(lod!==v.lod&&!split()){v.lod=lod;v.kart.setLod?.(lod);v.driver.setLod?.(lod)}
 v.kart.update(c,dt,clock);v.driver.update(c,dt,clock);v.kart.steering.rotation.z=v.driver.wheel||0
 v.blob.position.set(c.x+sin(c.a)*.0,track.heightAt(c.s,c.d)+.028,c.z);v.blob.rotation.z=-(c.a+c.yaw);v.blob.material.uniforms.k.value=.74*exp(-max(0,c.y-track.heightAt(c.s,c.d))*.9)*(c.ghost>0?.2:1);v.blob.scale.setScalar(v.size)
 // trasparente se e' fantasma o se un avversario finisce fra la camera e il giocatore
 const ghost=c.ghost>0||(!mineIs(c)&&mode==='race'&&!intro&&players.some(p=>hypot(c.x-p.cam.eye.x,c.z-p.cam.eye.z)<(c.s<karts[p.slot].s?3:2.2)+(v.ghosted?.5:0)))
 if(ghost!==v.ghosted){v.ghosted=ghost;g.traverse(o=>{if(!o.isMesh)return
  if(ghost){const u=o.userData;u.m=o.material;o.material=ghostOf(o.material);o.castShadow=false}
  else if(o.userData.m){o.material=o.userData.m;o.castShadow=true}})}
}

// --- camera -----------------------------------------------------------------------------------
const newCam=()=>({probe:{x:0,z:0,i:0,s:0,d:0},a:0,init:false,fov:62,len:4.2,orbit:0,shake:0,kick:0,eye:new T.Vector3(),look:new T.Vector3(),y:0,roll:0}),cams0=newCam();let cam=cams0 // cam = quella del riquadro che si sta disegnando
function chase(c,dt){
 const portraitView=camera.aspect<1,back=playerOf(c.slot)?.inp.look,dir=back?c.a+PI:c.a
 if(!cam.init){cam.a=dir;cam.y=c.y;cam.init=true}
 cam.a+=angle(dir+(c.drift.dir?c.yaw*.2:0)-cam.a)*(back?1:1-exp(-dt*(c.drift.dir?7.2:8.5)))
 cam.y=mix(cam.y,c.y,1-exp(-dt*9))
 const boosting=c.boost>0||c.star>0,speed=clamp(c.v/TUNE.top,0,1.35)
 const tr=cam.tram=mix(cam.tram||0,c.tram>0?1:0,1-exp(-dt*6)) // il tram e' alto: si guarda da piu' su
 const len=(portraitView?6.4:4.75)+speed*.45+(boosting?.55:0)+tr*2.2,h=(portraitView?2.8:2.02)+tr*1.5
 cam.len=mix(cam.len,len,1-exp(-dt*4))
 const d=cam.len
 const sx=sin(cam.a),cz=cos(cam.a)
 // la camera resta dentro la carreggiata: niente muri davanti agli occhi
 const q=cam.probe;q.x=c.x-sx*d;q.z=c.z+cz*d;q.i=c.i;q.s=c.s;track.project(q,9)
 const out=abs(q.d)-(q.width+.25);if(out>0){const k=Math.sign(q.d)*out;q.x-=cos(q.road)*k;q.z-=sin(q.road)*k}
 cam.slope=mix(cam.slope||0,c.air>.1?0:(c.slope||0)*(back?-1:1),1-exp(-dt*4.5))
 camera.position.set(q.x,max(cam.y+h-cam.slope*d*.75,track.baseHeightAt(q.s)+1.25),q.z)
 cam.look.set(c.x+sx*4.2,cam.y+.72+cam.slope*4.6,c.z-cz*4.2);camera.lookAt(cam.look)
 cam.roll=mix(cam.roll,-(c.drift.dir?c.drift.dir*.028:c.turn*.016)*speed,1-exp(-dt*6));camera.rotateZ(cam.roll)
 cam.fov=mix(cam.fov,(portraitView?72:59)+speed*5+(boosting?13:0)+cam.kick*3,1-exp(-dt*(boosting?9:3.2)))
 cam.shake=max(0,cam.shake-dt*1.5)
 if(cam.shake>0){const q=cam.shake*cam.shake*.35;camera.position.x+=sin(clock*71)*q;camera.position.y+=sin(clock*83+1)*q;camera.rotateZ(sin(clock*67)*q*.12)}
}
function introShot(c,left){ // left = secondi al via
 const t=7.6-left
 if(t<2.6&&TRACK.apertura){const k=t/2.6,[A,B,q]=TRACK.apertura,s=mix(A[0],B[0],k),p=track.pose(s,mix(A[1],B[1],k));camera.position.set(p.x,track.baseHeightAt(s)+mix(A[2],B[2],k),p.z);camera.lookAt(...q);cam.fov=62} // il monumento della partenza
 else if(t<2.1){const k=t/2.1,s=L*.93+k*26,p=track.pose(s,-1.5);camera.position.set(p.x,track.baseHeightAt(s)+7.5-k*2.5,p.z);const q=track.pose(s+34,0);camera.lookAt(q.x,track.baseHeightAt(s+34)+2,q.z);cam.fov=66}
 else{const k=clamp((t-2.1)/2,0,1),e=k*k*(3-2*k),a=c.a+PI*(1.12-.55*e),front=karts.reduce((m,x)=>x.s>m.s?x:m,c),x=mix(front.x,c.x,e),z=mix(front.z,c.z,e),d=6.2-e*2.5;camera.position.set(x-sin(a)*d,.75+e*.35,z+cos(a)*d);camera.lookAt(x,.72,z);cam.fov=48}
}
function orbit(c,dt){cam.orbit+=dt;const a=c.a+PI*(1-.86*exp(-cam.orbit*1.3))+.42*sin(cam.orbit*.45),d=camera.aspect<1?5.4:3.5;camera.position.set(c.x-sin(a)*d,c.y+1.25,c.z+cos(a)*d);camera.lookAt(c.x,c.y+.72,c.z);if(resultsShown&&!split()&&innerWidth>innerHeight)camera.translateX(-1.15);cam.fov=mix(cam.fov,50,1-exp(-dt*3))}

// --- menu ------------------------------------------------------------------------------------------
const show={k:1,last:-1}
const idle=(slot,trick)=>({turn:.55*sin(clock*.9+slot),v:0,drift:{dir:0,tier:0},boost:0,spin:0,launch:0,star:0,stun:0,shrink:0,air:0,trick,throwT:0,landed:0,yaw:0,slot,blind:0})
function menuShot(dt){
 if(steps?.group.visible){steps.group.visible=false;stage.disc.visible=true;stage.tint(RACERS[me].color)}
 if(menu.step!=='pilot'&&menu.step!=='map'&&!lobbyUI?.visible){stage.group.visible=false;show.last=-1;cam.fov=gather.update(clock,dt,camera,menu.step);return}
 gather.out();stage.group.visible=true
 const v=views[me],vertical=innerWidth/innerHeight<.85
 if(show.last!==me){show.last=me;show.k=0}
 show.k+=dt
 for(const o of views)o.g.visible=o.blob.visible=false
 v.g.visible=true
 const pop=1+.16*exp(-show.k*7)*sin(show.k*22),drop=max(0,.7-show.k*3.2)
 v.g.position.set(0,-200+drop,0);v.g.scale.setScalar(pop);v.lean.rotation.set(0,0,0);v.lean.position.y=0
 const a=2.52+.5*sin(show.k*.42)-exp(-show.k*4)*1.2;v.g.rotation.y=a
 const pose0=idle(me,show.k<.9&&show.k>.15?.4:0)
 if(v.lod){v.lod=0;v.kart.setLod?.(0);v.driver.setLod?.(0)}
 v.kart.update(pose0,dt,clock);v.driver.update(pose0,dt,clock);v.kart.steering.rotation.z=v.driver.wheel||0
 const d=vertical?14.2:7.6;camera.position.set(0,-200+1.75,d);cam.fov=34
 const shift=vertical?0:1.72*min(1.15,camera.aspect/1.78);show.y=mix(show.y??.98,vertical?(menu.step==='title'?.35:-1.05):.98,1-exp(-dt*9));camera.lookAt(0,-200+show.y,0);camera.translateX(-shift)
 stage.update(clock,dt)
}

// --- quadro ------------------------------------------------------------------------------------------
const draw=post(renderer,lobby,camera,mobile)
let last=performance.now(),slow=0,frames=0
function hudState(p){
 const c=karts[p.slot],st=order(),place=st.indexOf(c)+1
 if(place!==p.lastRank&&raceTime>1.5&&!c.finish)audio.play(place<p.lastRank?'pos_up':'pos_down',{gain:.6});p.lastRank=place
 p.wrongFor=abs(angle(c.a-c.road))>1.9&&c.v>3?p.wrongFor+1/60:0
 return {place,total:karts.length,lap:clamp(floor(c.s/L)+1,1,LAPS),laps:LAPS,time:c.finish??raceTime,coins:c.coins,kmh:abs(c.v)*3.6,item:c.item,special:{kind:c.racer.item,k:c.sp||0,color:c.racer.accent},tier:c.drift.tier,boosting:c.boost>0||c.star>0,
  street:TRACK.streets.filter(([s])=>s<=((c.s%L)+L)%L).at(-1)?.[1]||'',wrong:p.wrongFor>.7,
  karts:karts.map(k=>({x:k.x,z:k.z,color:k.racer.color,me:k===c,id:k.racer.id})),standings:st.map((k,i)=>({id:k.racer.id,name:k.racer.name,place:i+1,me:k===c,color:k.racer.color,item:k.item?.kind})),finished:!!c.finish}
}
function frame(now){
 let dt=clamp((now-last)/1000,0,.1);last=now
 requestAnimationFrame(frame);if(!document.hidden)pad.poll();if(mode==='load')return
 if(window.__slow)dt*=window.__slow
 clock+=dt;for(const p of players)p.cam.kick=max(0,p.cam.kick-dt*2.6)
 const c=karts[me]
 if(mode==='menu')menuShot(dt)
 else if(mode==='podium')podiumShot(dt)
 else{
  simulate(dt);if(mode!=='race')return
  for(const k of karts){pose(k,dt);fx.kart(k,dt);drain(k)}
  const left=startAt-clock
  if(split()){splitFrame(dt);return tune(dt)}
  if(intro&&left>3.35)introShot(c,left);else{if(intro){intro=0;cam.init=false;hud.show(true)}c.finish?orbit(c,dt):chase(c,dt)}
  if(photo){const [ps,pd,ph,pl]=photo,a=track.pose(ps,pd),b=track.pose(ps+pl,0);camera.position.set(a.x,track.baseHeightAt(ps)+ph,a.z);camera.lookAt(b.x,track.baseHeightAt(ps+pl)+2,b.z);cam.fov=58}
  {const q=mobile?7:20;shadowAt(c.x+sin(cam.a)*q,c.z-cos(cam.a)*q)}
  cam.eye.copy(camera.position);hud.update(hudState(players[0]))
  if(c.finish&&clock>resultsAt&&!resultsShown)results()
  audio.engine({v:c.v,boost:c.boost>0,tier:c.drift.tier,drift:c.drift.dir!==0,air:c.air>0,gas:c.gas})
 }
 if(mode==='race'){fx.update(dt,camera);gags.update(dt);props.update(clock);env.update(clock,camera);nearOnly?.(camera);track.tram?.update(raceTime,dt,karts[me],audio);pigeons.update(dt,karts)}
 if(abs(camera.fov-cam.fov)>.01){camera.fov=cam.fov;camera.updateProjectionMatrix()}
 draw({scene,focus:mode==='menu'?0:0,boost:mode==='race'&&!c.finish?clamp((camera.fov-68)/12,0,1):0,flash:c.blind>0?1:0})
 tune(dt)
}
// ogni riquadro e' un disegno in piu': le cose piccole e lontane si saltano, i monumenti restano
let bits=null,bitsOf=null
function thin(p,k){
 if(bitsOf!==world){bitsOf=world;bits=[];world.getObjectByName('citta-ferma')?.traverse(o=>{if(!o.isMesh||!o.visible||!o.geometry.attributes.position)return;o.geometry.boundingSphere||o.geometry.computeBoundingSphere();const b=(o.isInstancedMesh?(o.boundingSphere||o.computeBoundingSphere(),o.boundingSphere):o.geometry.boundingSphere).clone().applyMatrix4(o.matrixWorld);bits.push([o,b.center.x,b.center.z,b.radius])})}
 for(const [o,x,z,r] of bits){const d=hypot(x-p.x,z-p.z)-r;o.visible=d<max(55,r*5.5)*k}
 for(const c of karts){const v=views[c.slot],l=hypot(c.x-p.x,c.z-p.z)>7?1:0;if(l!==v.lod){v.lod=l;v.kart.setLod?.(l);v.driver.setLod?.(l)}} // in ogni riquadro solo i kart vicini sono completi
}
// un disegno per persona, uno dopo l'altro, ognuno nel suo riquadro; il mondo si aggiorna una volta sola
function splitFrame(dt){
 const sound=players.map(p=>karts[p.slot]).reduce((a,b)=>b.v>a.v?b:a)
 audio.engine({v:sound.v,boost:sound.boost>0,tier:sound.drift.tier,drift:sound.drift.dir!==0,air:sound.air>0,gas:sound.gas})
 fx.update(dt);gags.update(dt);props.update(clock);env.update(clock,camera);track.tram?.update(raceTime,dt,karts[me],audio);pigeons.update(dt,karts)
 players.forEach((p,i)=>{
  const c=karts[p.slot],r=pane(i);cam=p.cam;camera.aspect=r.w/r.h;c.finish?orbit(c,dt):chase(c,dt);cam.eye.copy(camera.position)
  camera.fov=cam.fov;camera.updateProjectionMatrix();env.eye?.(camera.position);shadowAt(c.x+sin(cam.a)*20,c.z-cos(cam.a)*20)
  // il kart di un amico addosso alla camera coprirebbe tutto: in questo riquadro sparisce
  const hid=players.filter(q=>q!==p&&hypot(karts[q.slot].x-camera.position.x,karts[q.slot].z-camera.position.z)<2.3).map(q=>views[q.slot].g);for(const g of hid)g.visible=false;thin(camera.position,players.length>2?1:1.6)
  draw({scene,rect:r,boost:c.finish?0:clamp((cam.fov-68)/12,0,1)});for(const g of hid)g.visible=true;if(!resultsShown)p.hud.update(hudState(p))
 })
 cam=cams0;if(allDone()&&clock>resultsAt&&!resultsShown)results()
}
function tune(dt){
 // qualita' adattiva: se il Mac fatica abbassa la risoluzione, mai sotto 1
 if(++frames>120){slow=mix(slow,dt,.05);const low=mobile?.85:1;if(slow>.024&&quality>low&&frames%90===0){quality=max(low,quality-.2);resize()}}
}
menu.show(true);stage.tint(RACERS[me].color)
for(const n of ['pointerdown','keydown'])addEventListener(n,()=>{if(mode==='menu'&&(!audio.disc||audio.disc.paused)){audio.resume();audio.music('menu')}}) // i browser suonano solo dopo il primo gesto
if(mobile)addEventListener('pointerup',()=>audio.resume()) // iPhone sblocca l'audio solo quando il dito si alza, e di nuovo dopo una telefonata
let photo=null
window.qa={audio,get net(){return net},photo(v){photo=v},karts,get track(){return track},get items(){return items},get fx(){return fx},get hud(){return hud},get scene(){return scene},get env(){return env},enter,menu,toMenu,startCup,get cup(){return cup},finish(){resultsAt=0;for(const p of players)karts[p.slot].finish=raceTime},get players(){return players},spawn:(s,d)=>spawn(track,karts[me],s,d),begin,camera,cam,renderer,views,skip(){startAt=clock;intro=0;if(!split())hud.show(true)},set auto(v){auto=v},give:(k)=>items.give(karts[me],k),get me(){return me},get mode(){return mode},get time(){return raceTime},keys,set slow(v){window.__slow=v}}
lap('interfaccia');moveTo(lobby);await warm(.78,.98,'Accendiamo i motori');lap('materiali')
if(preload&&!invited)await enter(asked)
else if(!invited&&location.search)history.replaceState(null,'',location.pathname)
loader.set(1,'Pronti!');mode='menu';window.ready=true;if(!invited){audio.resume();audio.music('menu')} // dove il browser lo permette la musica parte da sola
loader.hide()
requestAnimationFrame(frame)
