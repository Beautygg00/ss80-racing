// STANZA ONLINE: chi c'e', che pista si corre, link da mandare. Sta sopra il palco del menu; la parte di rete e' in net.js, la regia in game.js.
// createLobby({racers,tracks,portrait,sound,onStart,onMap(i),onPick(id),onLeave}) -> { show(link,numero), hide(), render(room), note(testo), visible }
import {baseCSS,canvasOf} from './hud.js'
const CSS=`
#ss-stanza[hidden]{display:none}
#ss-stanza{z-index:13;display:grid;place-items:center start;padding:calc(3*var(--u)) calc(4*var(--u)) calc(3*var(--u)) max(calc(4*var(--u)),env(safe-area-inset-left));--w:calc(88*var(--u))}
#ss-stanza .box{width:min(var(--w),92vw);max-height:94vh;overflow-y:auto;scrollbar-width:none;touch-action:pan-y;pointer-events:auto;display:grid;gap:calc(1.7*var(--u));padding:calc(2.6*var(--u));background:#17103fe0;border:calc(.55*var(--u)) solid #fff;outline:calc(.45*var(--u)) solid var(--ink);border-radius:calc(2.4*var(--u))}
#ss-stanza h2{margin:0;font-size:calc(5*var(--u));font-weight:400;-webkit-text-stroke:.2em var(--ink);paint-order:stroke fill}
#ss-stanza h2 em{font-style:normal;color:var(--sun);letter-spacing:.08em;margin-left:.15em}
#ss-stanza .top,#ss-stanza .pista,#ss-stanza .end{display:flex;align-items:center;justify-content:space-between;gap:calc(1.6*var(--u))}
#ss-stanza .pista b{flex:1;text-align:center;font-weight:400;font-size:calc(3.2*var(--u))}
#ss-stanza .btn{font-size:calc(2.6*var(--u))}#ss-stanza .btn.go{font-size:calc(4.4*var(--u))}
#ss-stanza .who{display:grid;grid-template-columns:1fr 1fr;gap:calc(1.1*var(--u))}
#ss-stanza .seat{display:grid;grid-template-columns:calc(7*var(--u)) 1fr;align-items:center;gap:calc(1.2*var(--u));height:calc(8.2*var(--u));padding:0 calc(1*var(--u));border-radius:calc(1.3*var(--u));background:#ffffff14;font-size:calc(2.3*var(--u))}
#ss-stanza .seat.in{background:linear-gradient(100deg,var(--tc),var(--td))}#ss-stanza .seat.me{outline:calc(.45*var(--u)) solid var(--sun)}
#ss-stanza .seat canvas{width:calc(7*var(--u));height:calc(7*var(--u));display:block}
#ss-stanza .seat small{display:block;margin-top:.3em;font:700 max(calc(1.7*var(--u)),10px)/1.1 'Avenir Next','Segoe UI',Roboto,Arial,sans-serif;letter-spacing:0;text-transform:none}
#ss-stanza .pil{display:flex;flex-wrap:wrap;gap:calc(.9*var(--u))}#ss-stanza .pil button{width:calc(7.2*var(--u));height:calc(7.2*var(--u));border-radius:calc(1.2*var(--u));border:calc(.4*var(--u)) solid #fff;background:var(--tc);overflow:hidden}
#ss-stanza .pil canvas{width:100%;height:100%;display:block}#ss-stanza .pil button:disabled{opacity:.28}#ss-stanza .pil .sel{border-color:var(--sun);outline:calc(.35*var(--u)) solid var(--sun);opacity:1!important}
#ss-stanza .link{-webkit-user-select:text;user-select:text;font-size:max(calc(1.9*var(--u)),11px);overflow-wrap:anywhere}#ss-stanza .note{min-height:1.3em;font-size:max(calc(2.1*var(--u)),12px);color:var(--sun)}
/* telefono in orizzontale: tutto in vista, il VIA! non si deve cercare */
@media(orientation:landscape) and (max-height:480px){#ss-stanza{padding-top:calc(1.5*var(--u));padding-bottom:calc(1.5*var(--u))}#ss-stanza .box{max-height:97vh;gap:calc(1*var(--u));padding:calc(1.6*var(--u)) calc(2.6*var(--u))}#ss-stanza .seat{height:calc(6.1*var(--u));grid-template-columns:calc(5.4*var(--u)) 1fr}#ss-stanza .seat canvas{width:calc(5.4*var(--u));height:calc(5.4*var(--u))}#ss-stanza .end{position:sticky;bottom:calc(-1.6*var(--u))}#ss-stanza .btn.go{font-size:calc(3.8*var(--u))}}
@media(orientation:portrait){#ss-stanza{place-items:end center;padding:calc(3*var(--u)) calc(3*var(--u)) max(calc(3*var(--u)),env(safe-area-inset-bottom))}#ss-stanza .box{max-height:72vh}}
`
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
export function createLobby({racers,tracks,portrait,sound=()=>{},onStart,onMap,onPick,onLeave}){
 baseCSS(CSS,'ss-stanza-css')
 const root=el('section','ss');root.id='ss-stanza';root.hidden=true
 root.innerHTML=`<div class="box"><div class="top"><h2 class="k">STANZA <em></em></h2><button class="btn send"><span>MANDA INVITO</span></button></div><div class="link">Gli amici aprono il gioco, premono CON GLI AMICI, poi ENTRA, e scrivono questo numero.</div><div class="pista"><button class="btn prev" aria-label="Pista precedente"><span>&lt;</span></button><b class="k"></b><button class="btn nextm" aria-label="Pista successiva"><span>&gt;</span></button></div><div class="who k"></div><div class="pil"></div><div class="note"></div><div class="end"><button class="btn out"><span>ESCI</span></button><button class="btn go"><span></span></button></div></div>`
 document.body.append(root)
 const q=s=>root.querySelector(s),go=q('.go'),byId=Object.fromEntries(racers.map(r=>[r.id,r]));let link='',code='',room=null
 const face=id=>canvasOf(portrait(id),160)
 const pil=racers.map(r=>{const b=el('button');b.setAttribute('aria-label',r.name);b.style.setProperty('--tc',r.color);b.append(face(r.id));b.onclick=()=>{sound('select');onPick(r.id)};q('.pil').append(b);return b})
 const note=t=>{q('.note').textContent=t||''}
 async function send(){
  try{if(navigator.share&&matchMedia('(pointer:coarse)').matches)await navigator.share({title:'SS80 Racing',text:'Corri con me! Stanza '+code,url:link});else{await navigator.clipboard.writeText('Corri con me su SS80 Racing! Stanza '+code+': '+link);note('Invito copiato: incollalo dove vuoi.')}}
  catch(e){if(e.name!=='AbortError')note('Di\' agli amici il numero '+code+'.')}
 }
 q('.send').onclick=()=>{sound('select');send()};q('.out').onclick=()=>{sound('select');onLeave()};go.onclick=()=>{sound('confirm');onStart()}
 q('.prev').onclick=()=>{sound('select');onMap((room.map+tracks.length-1)%tracks.length)};q('.nextm').onclick=()=>{sound('select');onMap((room.map+1)%tracks.length)}
 function render(r){
  room=r;const people=r.seats.filter(Boolean),boss=r.boss===r.you,me=r.seats[r.you]
  q('.pista b').textContent=tracks[r.map]?.name||'';for(const b of [q('.prev'),q('.nextm')])b.style.visibility=boss?'':'hidden'
  q('.who').replaceChildren(...r.seats.map((s,i)=>{const d=el('div','seat'+(s?' in':'')+(i===r.you?' me':'')),R=s&&byId[s.p]
   if(!R){d.append(el('span'),el('span','','<small>posto libero: guida il computer</small>'));return d}
   d.style.setProperty('--tc',R.color);d.style.setProperty('--td',R.dark);const t=el('span');t.textContent=R.name
   const say=el('small');say.textContent=!s.on?'si è scollegato':r.on&&r.run[i]&&!s.back?'in gara':s.map!==r.map?'sta caricando la pista':i===r.boss?'pronto, dà il via':'pronto';t.append(say);d.append(face(s.p),t);return d}))
  racers.forEach((x,i)=>{const own=x.id===me?.p;pil[i].classList.toggle('sel',own);pil[i].disabled=own||people.some(s=>s.p===x.id)})
  const racing=r.on&&r.seats.some((s,i)=>s?.on&&r.run[i]&&!s.back),loading=people.some(s=>s.on&&s.map!==r.map)
  go.hidden=!boss;go.disabled=me?.map!==r.map;go.firstChild.textContent=racing||loading?'VIA LO STESSO':'VIA!'
  note(racing?'Gara in corso: '+(boss?'aspetta che finiscano, oppure falli ripartire tutti.':'entri dalla prossima.'):loading?'Qualcuno sta ancora caricando la pista.':boss?(people.length<2?'Aspetta gli amici: si corre fino a 8 persone.':'Ci siete tutti? Dai il via.'):'Il via lo dà '+(byId[r.seats[r.boss]?.p]?.name||'chi ha aperto la stanza')+'.')
 }
 return {render,note,show(l,n){link=l;code=n;q('h2 em').textContent=n;root.hidden=false},hide(){root.hidden=true},get visible(){return !root.hidden}}
}
