// CONTROLLER: Xbox, PlayStation, Switch e tutti quelli che il browser riconosce come "standard". Tasti come in Mario Kart.
// In gara la regia legge drive(); nei menu il controller manda gli stessi tasti della tastiera, cosi' menu.js e hud.js non sanno che esiste.
const {abs,sign,min,max}=Math
const KIND=id=>/xbox|xinput|045e/i.test(id)?'xbox':/nintendo|joy-?con|pro controller|057e/i.test(id)?'switch':/sony|playstation|dualsense|dualshock|054c|^wireless controller/i.test(id)?'ps':'xbox'
// nomi scritti sui tasti: gas/conferma, freno/indietro, mossa, dietro, oggetto, drift, start, select
const NAME={xbox:['A','B','X','Y','LB / LT','RB / RT','MENU','VISTA'],ps:['✕','○','□','△','L1 / L2','R1 / R2','OPTIONS','CREATE'],switch:['A','B','Y','X','L / ZL','R / ZR','+','−']}
const CSS=`.padsel{outline:max(3px,.3vmin) solid #fff!important;outline-offset:2px;opacity:1!important}html[data-pad] .ss .touch{opacity:0}`
export function createPad({mode,split=()=>false,kart,onPress,onQuit,onLost}){
 document.head.append(Object.assign(document.createElement('style'),{textContent:CSS}))
 let on=false,index=-1,kind='xbox',was=[],now=[],dirWas='',nextAt=0,resAt=0,resEl=null,focus=null,room=null;const felt={}
 const seenBefore={} // tasti gia' giu' su ogni controller: serve ad accorgersi di chi viene preso in mano
 const key=code=>{for(const t of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(t,{code,bubbles:true,cancelable:true}))}
 const list=()=>[...navigator.getGamepads?.()||[]].filter(p=>p?.connected)
 const read=p=>p.buttons.map(b=>b.pressed||b.value>.5)
 const swap=()=>kind==='switch' // su Switch A sta a destra e B in basso
 const ok=()=>swap()?1:0,no=()=>swap()?0:1
 const pad=()=>list().find(p=>p.index===index)
 function use(v,p){if(p){index=p.index;kind=KIND(p.id)}const tag=v?kind:'';on=v;if((document.documentElement.dataset.pad||'')!==tag){if(v)document.documentElement.dataset.pad=tag;else{delete document.documentElement.dataset.pad;focus?.classList.remove('padsel');focus=null}}dress()}
 // chi torna alla tastiera o al dito ritrova le sue scritte
 addEventListener('keydown',e=>{if(e.isTrusted&&on)use(false)},true);addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'&&on)use(false)},true)
 addEventListener('gamepaddisconnected',e=>{if(e.gamepad.index===index){const v=on;index=-1;was=[];use(false);if(v)onLost?.()}})
 // --- scritte: COME SI GUIDA, tasti del menu, promemoria in gara ---
 const kept=new WeakMap()
 function put(e,html){if(!e)return;const tag=on?kind:'';if(e.dataset.padset===tag&&kept.has(e))return;if(!kept.has(e))kept.set(e,e.innerHTML);e.innerHTML=on?html():kept.get(e);e.dataset.padset=tag}
 function dress(){
  const [a,b,x,y,l,r,st,sel]=NAME[kind],K=t=>`<kbd>${t}</kbd>`
  put(document.querySelector('#ss-menu .com'),()=>[[a,'ACCELERI'],[b,'FRENI E VAI INDIETRO'],['LEVETTA','STERZI. GIÙ MENTRE LANCI: L\'OGGETTO VA DIETRO'],[r,'DRIFT: TIENILO IN CURVA, QUANDO LASCI HAI IL TURBO'],[l,'LANCI L\'OGGETTO PRESO DAI CUBI'],[x,'LA TUA MOSSA SPECIALE, QUANDO È CARICA'],[y,'GUARDI DIETRO'],[sel,'TORNI IN PISTA SE SEI BLOCCATO']].map(([k,t])=>`<dt>${k}</dt><dd>${t}</dd>`).join(''))
  // .esc e' nascosto da menu.js sul titolo: si cambiano solo i nomi dei tasti
  document.querySelectorAll('#ss-menu .keys span').forEach((e,i)=>put(e,()=>i?K(i===1?a:b)+(i===1?'AVANTI':'INDIETRO'):K('LEVETTA')+'SCEGLI'))
  const h=document.querySelector('.ss .hints');if(h?.innerHTML)put(h,()=>[[a,'GAS'],[b,'FRENO'],[r,'DRIFT'],[l,'OGGETTO'],[x,'MOSSA'],[y,'DIETRO'],[sel,'RECUPERO'],[st,'ESCI']].map(([k,t])=>`<span>${K(k)}${t}</span>`).join(''))
 }
 // --- schermate a pulsanti (stanza, numero): si va al tasto piu' vicino nella direzione premuta ---
 const seen=e=>!e.disabled&&e.offsetParent&&getComputedStyle(e).visibility!=='hidden'
 function pick(e){if(focus===e)return;focus?.classList.remove('padsel');focus=e||null;focus?.classList.add('padsel');focus?.scrollIntoView?.({block:'nearest'})}
 function near(all,dx,dy){
  const a=focus.getBoundingClientRect(),cx=a.left+a.width/2,cy=a.top+a.height/2;let best=null,m=1e9
  for(const e of all)if(e!==focus){const r=e.getBoundingClientRect(),gx=max(r.left-a.right,a.left-r.right,0),gy=max(r.top-a.bottom,a.top-r.bottom,0),x=r.left+r.width/2-cx,y=r.top+r.height/2-cy
   if(dx?x*dx<=4||gx<=0&&gy>0:y*dy<=4||gy<=0&&gx>0)continue
   const s=dx?abs(x)+abs(y)*4:abs(y)+gx*2+abs(x)*.4;if(s<m){m=s;best=e}}
  if(best)pick(best)
 }
 function buttons(all,first,dir,yes,back){
  all=all.filter(seen);if(!all.length)return
  if(!focus||!all.includes(focus))pick(first&&all.includes(first)?first:all[0])
  if(dir)near(all,(dir==='ArrowRight')-(dir==='ArrowLeft'),(dir==='ArrowDown')-(dir==='ArrowUp'))
  if(yes)focus.click()
  if(back)back===true||back(all)
 }
 function menus(m,dir,yes,back,start,sel,t){
  const res=document.querySelector('.ss .res'),st=document.querySelector('#ss-stanza:not([hidden])'),menu=document.querySelector('#ss-menu:not([hidden])')
  if(res){ // chi sta ancora premendo il gas al traguardo non deve saltare la classifica
   if(res!==resEl){resEl=res;resAt=t+1500}if(dir==='ArrowLeft'||dir==='ArrowRight')key(dir);if((yes||start)&&t>resAt)key('Enter');return}
  if(m!=='menu')return
  const s=st||menu?.dataset.step;if(s!==room){room=s;pick(null)}
  if(st){const out=st.querySelector('.out');buttons([...st.querySelectorAll('button')],st.querySelector('.go'),dir,yes||start,back&&(()=>pick(out)));return} // indietro porta su ESCI, che va confermato
  if(!menu)return
  if(s==='numero'&&!menu.querySelector('.back').textContent.includes('ANNULLA')){buttons([...menu.querySelectorAll('.tasti .btn')],null,dir,yes);if(back)key('Backspace');if(start)key('Enter');return}
  if(dir)key(dir);if(yes||start)key('Enter');else if(back)key('Escape');else if(sel)key('KeyM')
 }
 // --- vibrazione: guarda il kart e scatta quando succede qualcosa ---
 function rumble(p,strong,weak,ms){const v=p?.vibrationActuator;if(v?.playEffect)v.playEffect('dual-rumble',{duration:ms,strongMagnitude:strong,weakMagnitude:weak}).catch(()=>{})}
 function shake(c,p=on&&pad()){
  if(!p)return
  const f={hit:(c.spin>0)+(c.launch>0)*2+(c.stun>0)*4,boost:c.boost||0,tier:c.drift.tier,air:c.air||0,v:c.v},o=felt[p.index];felt[p.index]=f;if(!o)return
  if(f.hit&&!o.hit)rumble(p,1,.8,380);else if(f.boost>o.boost+.15)rumble(p,.35,.7,220);else if(f.tier>o.tier)rumble(p,0,.25+f.tier*.15,90);else if(o.air>.35&&f.air<=0)rumble(p,.6,.3,120);else if(o.v-f.v>5)rumble(p,.7,.4,140)
 }
 return {
  get on(){return on},get startName(){return NAME[kind][6]},
  // schermo diviso: un controller a testa, scelto per numero
  all:list,feel:(i,c)=>shake(c,list().find(p=>p.index===i)),
  names(i){const [a,,x,,l,r,,sel]=NAME[KIND(list().find(p=>p.index===i)?.id||'')];return {tag:{gas:a,drift:r,use:l,sp:x,rec:sel}}},
  // una volta a fotogramma, anche mentre si carica
  poll(){
   const t=performance.now(),all=list();if(!all.length)return
   for(const p of all)if(p.index!==index||!on){const b=read(p),before=p.index===index?was:seenBefore[p.index]||[];seenBefore[p.index]=b
    if(b.some((v,i)=>v&&!before[i])||max(abs(p.axes[0]||0),abs(p.axes[1]||0))>.7&&t>2000){was=before;use(true,p);break}}
   const p=pad();if(!p||!on)return
   now=read(p);const m=mode(),x=p.axes[0]||0,y=p.axes[1]||0
   let dir=now[12]?'ArrowUp':now[13]?'ArrowDown':now[14]?'ArrowLeft':now[15]?'ArrowRight':max(abs(x),abs(y))>(dirWas?.45:.6)?abs(x)>abs(y)?x>0?'ArrowRight':'ArrowLeft':y>0?'ArrowDown':'ArrowUp':'',go=''
   if(dir!==dirWas){go=dir;nextAt=t+400}else if(dir&&t>nextAt){go=dir;nextAt=t+130}dirWas=dir
   if(now.some((v,i)=>v&&!was[i]))onPress?.()
   const old=was;was=now;seenBefore[p.index]=now
   const H=i=>now[i]&&!old[i]
   if(m==='race'&&!document.querySelector('.ss .res')){
    if(split())return // ognuno il suo: li legge la regia con drive(numero)
    if(H(ok()))key('Enter');if(H(9))onQuit?.();if(H(8))key('KeyR');if(H(11))key('KeyM');shake(kart())
   }else{for(const k in felt)delete felt[k];menus(m,go,H(ok()),H(no()),H(9),H(8),t)}
   dress()
  },
  // stesso formato di controls() in game.js; null se si sta usando altro
  drive(i){
   const p=i==null?on&&pad():list().find(q=>q.index===i);if(!p)return null
   const sw=KIND(p.id)==='switch',ok=()=>sw?1:0,no=()=>sw?0:1
   const b=i=>p.buttons[i]?.pressed||p.buttons[i]?.value>.35,x=p.axes[0]||0,k=min(1,max(0,(abs(x)-.13)/.8)),brake=b(no()),down=(p.axes[1]||0)>.6||b(13)
   return {steer:b(14)?-1:b(15)?1:sign(x)*k**1.25,gas:b(ok()),brake,drift:b(5)||b(7),use:b(4)||b(6),sp:b(2),back:brake||down,look:b(3),quit:b(9),rec:b(8)}
  }}
}
