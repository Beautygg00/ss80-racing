// MENU a passi, come nei giochi di kart: titolo -> coppa o corsa singola -> difficolta' -> pilota -> mappa. Il kart 3D gira dietro. CSS qui dentro, base e font in hud.js.
// createMenu({racers,tracks,track,laps,icon,portrait,outline(i)->punti,sound,invited,cup:[indici],onSelect(id),onStart(i),onCup(),onOnline(i,numero|undefined),onCancel}) -> {show,go,status,wait,setPortrait,select,selected}
// La mappa scelta qui e' solo una scelta: la carica game.js dopo GARA! / INVITA. La cartina di Padova e' public/cartina.webp (tools/cartina.mjs); i percorsi sopra arrivano dai dati delle piste. Foto: public/pista-<query>.jpg (tools/previews.mjs).
import {CARTINA as MAP} from './cartina.js'
import {baseCSS,canvasOf,drawIcon,fallbackPortrait,ITEM,KEY} from './hud.js'
const CSS=`
#ss-menu{z-index:12;--w:min(43vw,82*var(--u));--c:#1668e8;--d:#0c2f7a;--a:#ffd21f}
#ss-menu .edge,#ss-menu .slab{position:absolute;left:0;top:0;bottom:0;width:calc(var(--w) + var(--x,0px));clip-path:polygon(0 0,100% 0,calc(100% - 9*var(--u)) 100%,0 100%)}
#ss-menu .e0{--x:calc(4.4*var(--u));background:var(--ink)}
#ss-menu .e1{--x:calc(3.7*var(--u));background:repeating-linear-gradient(#f0282d 0 calc(6*var(--u)),#fff 0 calc(12*var(--u)))}
#ss-menu .e2{--x:calc(.7*var(--u));background:var(--ink)}
#ss-menu .slab{background:var(--d);overflow:hidden}
#ss-menu .slab i{position:absolute;inset:0;background:linear-gradient(160deg,color-mix(in srgb,var(--c) 72%,#fff) 0,var(--c) 38%,var(--d) 100%)}
#ss-menu .slab i:after{content:attr(data-n);position:absolute;right:calc(7*var(--u));top:calc(8*var(--u));font:calc(42*var(--u))/1 'SS80 Kart';color:#fff;opacity:.11}
#ss-menu .slab:after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(99deg,#ffffff12 0 calc(4*var(--u)),#0000 0 calc(8*var(--u)))}
#ss-menu .panel{position:absolute;left:calc(3*var(--u));top:0;bottom:calc(13.5*var(--u));width:calc(var(--w) - 10*var(--u));display:flex;flex-direction:column;justify-content:space-evenly;padding:calc(1.4*var(--u)) 0 calc(1*var(--u))}
#ss-menu header{display:flex;align-items:center;gap:calc(1.6*var(--u))}
#ss-menu .sign{font-size:calc(5.4*var(--u));padding:.3em .4em .2em;border-radius:.24em;background:linear-gradient(#3f86ff,#0f49c4);border:.1em solid #fff;outline:.1em solid var(--ink);box-shadow:0 .2em 0 .09em var(--ink);transform:rotate(-3deg)}
#ss-menu .rac{font-size:calc(5.8*var(--u));-webkit-text-stroke:0;letter-spacing:.03em;--g:linear-gradient(#fff,#fff)}#ss-menu .rac:before{-webkit-text-stroke:.2em var(--ink)}
#ss-menu .who{display:grid;justify-items:start}
#ss-menu .tag{font-size:calc(2.25*var(--u));background:var(--ink);padding:.6em .95em .5em;transform:skewX(-9deg);border-radius:.35em;color:#fff;margin-bottom:.35em}#ss-menu .tag span{display:block;transform:skewX(9deg)}
#ss-menu .name{font-size:calc(12*var(--u));white-space:nowrap;margin-left:.06em;transform-origin:0 70%;letter-spacing:.045em;-webkit-text-stroke:0;filter:drop-shadow(0 .055em 0 var(--ink));--g:linear-gradient(#fffbd0 22%,#ffe531 46%,#ffb700 60%,#ff8a00 84%)}
#ss-menu .name:before{-webkit-text-stroke:.15em var(--ink)}
#ss-menu .grid{display:grid;grid-template-columns:repeat(var(--cols,4),1fr);gap:calc(1.9*var(--u)) calc(1.7*var(--u));padding-left:calc(.8*var(--u))}
#ss-menu .tile{position:relative;height:calc(14*var(--u));transform:skewX(-7deg);border-radius:calc(1.9*var(--u));border:calc(.55*var(--u)) solid #fff;outline:calc(.45*var(--u)) solid var(--ink);box-shadow:0 calc(1.15*var(--u)) 0 var(--ink);background:linear-gradient(150deg,color-mix(in srgb,var(--tc) 45%,#fff),var(--tc) 60%,var(--td));transition:transform .18s cubic-bezier(.3,1.9,.5,1)}
#ss-menu .tile .cl{position:absolute;inset:0;border-radius:calc(1.3*var(--u));overflow:hidden}
#ss-menu .tile canvas{position:absolute;left:50%;top:50%;height:112%;aspect-ratio:1;transform:translate(-50%,-55%) skewX(7deg)}
#ss-menu .tile b{position:absolute;left:0;right:0;bottom:0;font-size:calc(1.95*var(--u));padding:.42em 0 .34em;background:#17103fe6;border-radius:0 0 calc(1.25*var(--u)) calc(1.25*var(--u));white-space:nowrap;text-align:center}
#ss-menu .grid.wide{gap:calc(1.9*var(--u)) calc(1.3*var(--u))}#ss-menu .grid.wide .tile{height:calc(12.6*var(--u))}#ss-menu .grid.wide .tile b{font-size:calc(1.6*var(--u))}
#ss-menu .tile:hover{transform:skewX(-7deg) translateY(calc(-.6*var(--u))) scale(1.03)}
#ss-menu .tile.sel{z-index:3;transform:skewX(-7deg) translateY(calc(-.8*var(--u))) scale(1.09);border-color:var(--sun);animation:ssglow .7s infinite alternate ease-in-out}
#ss-menu .tile.sel:active,#ss-menu .tile:active{transform:skewX(-7deg) scale(.97)}
@keyframes ssglow{from{box-shadow:0 calc(1.15*var(--u)) 0 var(--ink),0 0 0 calc(.8*var(--u)) #ffd60a00}to{box-shadow:0 calc(1.15*var(--u)) 0 var(--ink),0 0 0 calc(1.15*var(--u)) #ffd60acc}}
#ss-menu .p1{position:absolute;left:calc(-1.5*var(--u));top:calc(-1.7*var(--u));z-index:2;font-size:calc(3*var(--u));padding:.34em .42em .24em;border-radius:.35em;background:var(--sun);color:var(--ink);border:.14em solid var(--ink);transform:skewX(7deg) rotate(-9deg)}
#ss-menu .data{display:grid;grid-template-columns:1fr 1.12fr;gap:calc(2*var(--u));align-items:center}
#ss-menu .bars{display:grid;grid-template-columns:auto 1fr;gap:calc(1*var(--u)) calc(1.2*var(--u));align-items:center;font-size:calc(1.75*var(--u))}
#ss-menu .bar{display:grid;grid-template-columns:repeat(5,1fr);gap:calc(.45*var(--u));height:calc(2.1*var(--u));transform:skewX(-16deg)}
#ss-menu .bar i{background:#0005;border:calc(.28*var(--u)) solid var(--ink);border-radius:calc(.4*var(--u));overflow:hidden}#ss-menu .bar i:after{content:'';display:block;height:100%;background:linear-gradient(#fff59a,#ffc800 55%,#ff9500);transform:scaleX(var(--v,0));transform-origin:0 0;transition:transform .22s calc(var(--i)*45ms) cubic-bezier(.3,1.5,.5,1)}
#ss-menu .sig{display:grid;grid-template-columns:auto 1fr;gap:calc(1.1*var(--u));align-items:center;background:#17103fbf;border-radius:calc(1.6*var(--u));padding:calc(.9*var(--u)) calc(1.2*var(--u)) calc(.9*var(--u)) calc(.8*var(--u));min-height:calc(13*var(--u))}
#ss-menu .sig canvas{display:block;width:calc(9.5*var(--u));height:calc(9.5*var(--u))}
#ss-menu .sig b{display:block;font-size:calc(2.15*var(--u));line-height:1.1;color:var(--sun);margin-bottom:.35em}#ss-menu .sig p{margin:0;font-size:calc(1.95*var(--u));line-height:1.2}
#ss-menu footer{position:absolute;left:0;right:0;bottom:0;height:calc(13.5*var(--u));display:flex;align-items:center;gap:calc(1.8*var(--u));padding:0 calc(3.4*var(--u)) calc(1*var(--u));background:linear-gradient(#2a1d72,#17103f);border-top:calc(.7*var(--u)) solid #fff;box-shadow:0 calc(-.6*var(--u)) 0 var(--ink)}
#ss-menu .sp{flex:1}#ss-menu .go{font-size:calc(5*var(--u));padding:.5em 1em .42em}
#ss-menu .go span{animation:ssgo 1.1s infinite cubic-bezier(.4,0,.6,1)}@keyframes ssgo{50%{transform:skewX(9deg) scale(1.1)}}
#ss-menu .stat{position:absolute;right:calc(3.4*var(--u));bottom:calc(16*var(--u));max-width:min(92vw,calc(84*var(--u)));background:#fff;color:var(--ink);border:calc(.45*var(--u)) solid var(--ink);border-radius:calc(1.4*var(--u));padding:calc(1.2*var(--u)) calc(1.8*var(--u));font-size:max(calc(2*var(--u)),12px);overflow-wrap:anywhere;pointer-events:auto;box-shadow:0 calc(.8*var(--u)) 0 #17103f80}
#ss-menu .stat,#ss-menu .stat *{-webkit-user-select:text;user-select:text;touch-action:auto}
#ss-menu .keys{position:absolute;right:calc(3.4*var(--u));top:calc(3*var(--u));display:flex;gap:calc(1.5*var(--u));font-size:calc(1.8*var(--u));background:#17103fbf;padding:calc(.9*var(--u)) calc(1.4*var(--u));border-radius:calc(1.2*var(--u))}
#ss-menu .keys span{display:flex;gap:.45em;align-items:center}#ss-menu .keys kbd{font:inherit;background:#fff;color:var(--ink);border-radius:.3em;padding:.3em .45em .2em}#ss-menu .keys svg{display:block;width:.9em;height:.9em}
#ss-menu [data-on]{display:none!important}
#ss-menu .edge,#ss-menu .slab{transition:transform .42s cubic-bezier(.2,.9,.3,1)}
#ss-menu[data-step=title] .edge,#ss-menu[data-step=title] .slab{transform:translateX(-112%)}
#ss-menu .home{position:absolute;left:calc(6*var(--u));top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:calc(2.6*var(--u))}
#ss-menu .home .lg{display:grid;justify-items:start}#ss-menu .home .sign{font-size:calc(17*var(--u));border-width:.07em;outline-width:.07em;box-shadow:0 .13em 0 .06em var(--ink)}
#ss-menu .home .rac{font-size:calc(11.5*var(--u));margin:calc(3*var(--u)) 0 calc(3.5*var(--u)) calc(1*var(--u));transform:rotate(-3deg);letter-spacing:.045em;filter:drop-shadow(0 .06em 0 var(--ink));--g:linear-gradient(#fffbd0 22%,#ffe531 46%,#ffb700 60%,#ff8a00 84%)}
#ss-menu .home .btn{font-size:calc(3.9*var(--u));width:calc(50*var(--u));justify-content:flex-start;padding:.72em 1em .62em}#ss-menu .home .go{font-size:calc(5.4*var(--u));width:calc(56*var(--u))}
#ss-menu .home .btn:not(.on){filter:brightness(.93)}#ss-menu .btn.on{z-index:2}
#ss-menu .ttl{font-size:calc(4.3*var(--u));line-height:1.1;-webkit-text-stroke:.2em var(--ink);paint-order:stroke fill}
#ss-menu .panel.list{justify-content:center;gap:calc(3.1*var(--u))}#ss-menu .list .card{flex:none}
#ss-menu .card{position:relative;display:flex;align-items:center;gap:calc(2*var(--u));width:100%;height:calc(13.5*var(--u));padding:0 calc(2.6*var(--u));text-align:left;transform:skewX(-7deg);border-radius:calc(1.9*var(--u));border:calc(.55*var(--u)) solid #fff;outline:calc(.45*var(--u)) solid var(--ink);box-shadow:0 calc(1.15*var(--u)) 0 var(--ink);background:linear-gradient(#4a90ff,#1c62f2 55%,#134bd0);transition:transform .18s cubic-bezier(.3,1.9,.5,1)}
#ss-menu .card>*{transform:skewX(7deg)}
#ss-menu .card .t{flex:1;min-width:0;display:grid;gap:.55em;font-size:calc(2*var(--u))}
#ss-menu .card .t b{font-weight:400;font-size:calc(3.3*var(--u));line-height:1.05;-webkit-text-stroke:.2em var(--ink);paint-order:stroke fill}
#ss-menu .card.sel{background:linear-gradient(#fff48a,#ffd60a 48%,#ff9d00);border-color:#fff;transform:skewX(-7deg) translateX(calc(1.2*var(--u))) scale(1.03);animation:ssglow .7s infinite alternate ease-in-out;z-index:2}#ss-menu .card.sel .t{color:var(--ink)}#ss-menu .card.sel .t b{color:#fff}
#ss-menu .card.trk{height:calc(11.6*var(--u))}#ss-menu .card.trk .t b{font-size:calc(2.9*var(--u))}#ss-menu .card.trk svg{height:calc(8.6*var(--u));width:calc(8.6*var(--u));flex:none;overflow:visible}
#ss-menu .city{position:absolute;inset:0 0 calc(13*var(--u));overflow:hidden;background:#fff}
#ss-menu .city .w{position:absolute;left:0;top:0;transform-origin:0 0;transition:transform .75s cubic-bezier(.4,0,.15,1)}#ss-menu .city .w>img,#ss-menu .city .w>svg{position:absolute;inset:0;width:100%;height:100%;display:block}
#ss-menu .city svg{overflow:visible}#ss-menu .city path{fill:none;stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}
#ss-menu .city .veil{fill:#2a1d72;opacity:.14}
#ss-menu .city .ln{pointer-events:stroke;cursor:pointer;opacity:.8}#ss-menu .city .ln .a{stroke:var(--ink);stroke-width:9px}#ss-menu .city .ln .b{stroke:#fff;stroke-width:4px}#ss-menu .city .ln .c,#ss-menu .city .ln .h{stroke:none}
#ss-menu .city .ln.sel{opacity:1}#ss-menu .city .ln.sel .h{stroke:var(--sun);stroke-width:30px;animation:cyh .8s infinite alternate ease-in-out}#ss-menu .city .ln.sel .a{stroke-width:19px}#ss-menu .city .ln.sel .b{stroke-width:11px}#ss-menu .city .ln.sel .c{stroke:#f0282d;stroke-width:11px;stroke-linecap:butt;stroke-dasharray:15 15;animation:cyd .7s linear infinite}
@keyframes cyh{from{opacity:.35}to{opacity:.85}}@keyframes cyd{to{stroke-dashoffset:-30}}
#ss-menu .city .pl{position:absolute;transform:translate(-50%,-50%) scale(var(--ik));transition:transform .75s cubic-bezier(.4,0,.15,1),opacity .3s;white-space:nowrap;font-size:calc(1.9*var(--u));color:#fff;-webkit-text-stroke:.24em var(--ink);paint-order:stroke fill}
#ss-menu .city .pl.ss{position:absolute;inset:auto;overflow:visible;font:calc(2.6*var(--u))/1 'SS80 Kart';-webkit-text-stroke:0;padding:.3em .4em .2em;border-radius:.24em;background:linear-gradient(#3f86ff,#0f49c4);border:.1em solid #fff;outline:.1em solid var(--ink)}
#ss-menu .city .via,#ss-menu .city .me{position:absolute;left:0;top:0;width:0;height:0}
#ss-menu .city .via i,#ss-menu .city .me i{position:absolute;display:block;transform:translate(-50%,-50%) scale(var(--ik));transition:transform .75s cubic-bezier(.4,0,.15,1);border:calc(.45*var(--u)) solid #fff;outline:calc(.4*var(--u)) solid var(--ink);border-radius:50%}
#ss-menu .city .via i{width:calc(3.2*var(--u));height:calc(3.2*var(--u));background:repeating-conic-gradient(#17103f 0 25%,#fff 0 50%) 0 0/50% 50%}
#ss-menu .city .me{offset-rotate:0deg;animation:cym 16s linear infinite}@keyframes cym{from{offset-distance:0%}to{offset-distance:100%}}
#ss-menu .city .me i{width:calc(6.4*var(--u));height:calc(6.4*var(--u));background:var(--c);overflow:hidden}#ss-menu .city .me canvas{width:100%;height:100%;display:block}
#ss-menu .cap{position:absolute;left:calc(var(--w) + 4*var(--u));right:calc(3.4*var(--u));bottom:calc(16.5*var(--u));display:flex;align-items:flex-end;gap:calc(2.4*var(--u))}
#ss-menu .cap .ph{position:relative;flex:none;width:calc(24*var(--u));height:calc(15*var(--u));transform:skewX(-7deg);border-radius:calc(1.6*var(--u));border:calc(.55*var(--u)) solid #fff;outline:calc(.45*var(--u)) solid var(--ink);box-shadow:0 calc(1*var(--u)) 0 var(--ink);overflow:hidden;background:#1a59e0}
#ss-menu .cap img{position:absolute;inset:0 -10%;width:120%;height:100%;object-fit:cover;transform:skewX(7deg);opacity:0;transition:opacity .2s}#ss-menu .cap img.in{opacity:1}
#ss-menu .cap .nm{font-size:calc(6*var(--u));line-height:1;-webkit-text-stroke:.24em var(--ink);paint-order:stroke fill}
#ss-menu .cap span{display:inline-block;margin-top:calc(1.2*var(--u));font-size:calc(2.4*var(--u));padding:.5em .8em .4em;border-radius:.35em;background:var(--sun);color:var(--ink);border:.14em solid var(--ink);transform:skewX(-9deg)}
#ss-menu .panel.maps{justify-content:flex-start}#ss-menu .maps .scr{flex:0 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;pointer-events:auto;scrollbar-width:none;scroll-padding:calc(5*var(--u)) 0;display:flex;flex-direction:column;gap:calc(2.5*var(--u));margin:0 calc(-3*var(--u));padding:calc(1.2*var(--u)) calc(3*var(--u)) calc(2.2*var(--u))}#ss-menu .maps .scr::-webkit-scrollbar{display:none}
#ss-menu .maps .scr.up{mask-image:linear-gradient(#0000,#000 9%)}#ss-menu .maps .scr.dn{mask-image:linear-gradient(#000 91%,#0000)}#ss-menu .maps .scr.up.dn{mask-image:linear-gradient(#0000,#000 9% 91%,#0000)}
#ss-menu .card.md{height:calc(19*var(--u))}#ss-menu .card.md svg{width:calc(12*var(--u));height:calc(12*var(--u));flex:none}#ss-menu .card.md .t{font-size:calc(2.1*var(--u));line-height:1.2}#ss-menu .card.md .t b{font-size:calc(4.2*var(--u))}
#ss-menu.cup .card.trk,#ss-menu.cup .city .ln{pointer-events:none}#ss-menu.cup .card.trk.sel,#ss-menu.cup .card.trk.hov{animation:none;transform:skewX(-7deg);background:linear-gradient(#4a90ff,#1c62f2 55%,#134bd0)}#ss-menu.cup .card.trk .t{color:#fff}#ss-menu.cup .card.trk.hov{border-color:var(--sun);transform:skewX(-7deg) translateX(calc(1.2*var(--u)))}
#ss-menu.cup .city .ln{opacity:1}#ss-menu.cup .city .ln .a{stroke-width:15px}#ss-menu.cup .city .ln .b{stroke-width:8px}#ss-menu.cup .city .ln.sel .a{stroke-width:19px}#ss-menu.cup .city .ln.sel .b{stroke-width:11px}
#ss-menu .nn{font-size:calc(9*var(--u));width:calc(9*var(--u));text-align:center;-webkit-text-stroke:.16em var(--ink);paint-order:stroke fill}#ss-menu .tile.preso{filter:saturate(.35) brightness(.7)}#ss-menu .p1.fisso{background:#fff}
#ss-menu .card.hov:not(.sel){background:linear-gradient(#8fc0ff,#3f86ff 55%,#1c62f2);transform:skewX(-7deg) translateX(calc(1.2*var(--u)))}
#ss-menu .steps{display:flex;gap:calc(1*var(--u));font-size:calc(2.1*var(--u))}
#ss-menu .steps span{display:flex;align-items:center;gap:.6em;padding:.55em .9em .45em;border-radius:.4em;transform:skewX(-9deg);background:#0004;color:#a9b2e6}#ss-menu .steps .now{background:#fff;color:var(--ink)}#ss-menu .steps .done{color:#fff;background:#1c62f2}
#ss-menu .cifre{display:flex;gap:calc(1.6*var(--u))}#ss-menu .cifre i{flex:1;height:calc(13*var(--u));display:grid;place-items:center;font:calc(8.5*var(--u))/1 'SS80 Kart';background:#17103fbf;border:calc(.5*var(--u)) solid #fff8;border-radius:calc(1.6*var(--u));transform:skewX(-7deg)}#ss-menu .cifre i.now{border-color:var(--sun)}
#ss-menu .tasti{display:grid;grid-template-columns:repeat(6,1fr);gap:calc(1.5*var(--u)) calc(1.1*var(--u))}#ss-menu .tasti .btn{height:calc(10.5*var(--u));padding:0;font-size:calc(4.6*var(--u))}#ss-menu .tasti .del{grid-row:1/3;grid-column:6;height:auto;font-size:calc(2.2*var(--u))}
@media(orientation:landscape){#ss-menu .home{gap:calc(2.3*var(--u))}#ss-menu .home .sign{font-size:calc(13*var(--u))}#ss-menu .home .rac{font-size:calc(9*var(--u));margin:calc(2*var(--u)) 0 calc(1.5*var(--u)) calc(1*var(--u))}#ss-menu .home .go{font-size:calc(4.8*var(--u))}}
#ss-menu[data-step=comandi] .steps{visibility:hidden}
#ss-menu .com{margin:0;display:grid;grid-template-columns:auto 1fr;gap:calc(1.7*var(--u)) calc(1.8*var(--u));align-items:center;font-size:max(calc(2.3*var(--u)),12px);line-height:1.15}#ss-menu .com dt{background:#fff;color:var(--ink);border-radius:.4em;padding:.5em .6em .4em;text-align:center}#ss-menu .com dd{margin:0}
#ss-menu .home small{display:block;font-size:max(.46em,11px);margin-top:.35em;opacity:.85}#ss-menu .home .btn>span{text-align:left}#ss-menu .home .how{width:auto!important;font-size:calc(2.6*var(--u))}
#ss-menu .card .t{font-size:max(calc(2.1*var(--u)),11px)}
#ss-menu .back{font-size:calc(2.7*var(--u))}
#ss-menu .stat{left:calc(var(--w) + 5*var(--u));right:calc(3.4*var(--u));max-width:none;top:calc(10*var(--u));bottom:auto}
#ss-menu[data-step=pilot] .stat{top:auto;bottom:calc(16.5*var(--u))}
#ss-menu .press{display:none;font-size:calc(5*var(--u));line-height:1.1;-webkit-text-stroke:.2em var(--ink);paint-order:stroke fill;animation:sspress 1.1s infinite alternate ease-in-out}@keyframes sspress{to{opacity:.35}}
#ss-menu.zitto{cursor:pointer}#ss-menu.zitto .press{display:block}#ss-menu.zitto :is(.home .btn,.keys,.mus){display:none}@media(orientation:portrait){#ss-menu .press{margin-bottom:calc(16*var(--u))}}
#ss-menu .com+.cred{margin:0;font:11px/1.35 Arial,sans-serif;opacity:.9}#ss-menu .cred a{color:#fff}
#ss-menu .mus{position:absolute;z-index:4;right:calc(3.4*var(--u) + var(--sr));top:calc(3*var(--u) + var(--st));width:max(calc(5.6*var(--u)),36px);height:max(calc(5.6*var(--u)),36px);padding:0;display:grid;place-items:center;pointer-events:auto;cursor:pointer;color:#fff;background:#17103fd0;border:max(calc(.35*var(--u)),2px) solid #fff;border-radius:calc(1.6*var(--u))}#ss-menu .mus svg{width:64%;height:64%;display:block}#ss-menu .mus .no{display:none}#ss-menu .mus.off{color:#a9b2e6;border-color:#a9b2e6}#ss-menu .mus.off .no{display:block}
#ss-menu .keys{right:calc(11*var(--u))!important}
@media(pointer:coarse){#ss-menu .keys{display:none}}
/* iPhone: contenuti fuori da tacca e barra in basso */
@media(orientation:landscape){#ss-menu{--w0:var(--sl,0px)}#ss-menu :is(.edge,.slab){padding-left:var(--sl);width:calc(var(--w) + var(--x,0px) + var(--sl))}#ss-menu :is(.panel,.home,.cap){translate:var(--sl) 0}#ss-menu footer{padding-left:calc(3.4*var(--u) + var(--sl));padding-right:calc(3.4*var(--u) + var(--sr));}}
@media(orientation:portrait){#ss-menu footer{box-sizing:border-box;padding-bottom:max(12px,var(--sb))!important}#ss-menu header{translate:0 var(--st)}#ss-menu .home{margin-bottom:var(--sb)}}
@media(orientation:portrait){
 #ss-menu .keys{display:none}
 #ss-menu .edge,#ss-menu .slab{width:100%;top:auto;height:calc(107*var(--u) + var(--x,0px));clip-path:polygon(0 calc(5*var(--u)),100% 0,100% 100%,0 100%)}
 #ss-menu .e1{background:repeating-linear-gradient(90deg,#f0282d 0 calc(6*var(--u)),#fff 0 calc(12*var(--u)))}
 #ss-menu .slab i:after{right:0;top:calc(4*var(--u));font-size:calc(34*var(--u))}
 #ss-menu .panel{top:auto;left:calc(3.5*var(--u));right:calc(3.5*var(--u));width:auto;height:calc(80*var(--u));bottom:calc(25*var(--u))}
 #ss-menu header{transform:scale(.82);transform-origin:0 0;position:fixed;left:calc(4*var(--u));top:calc(4*var(--u))}
 #ss-menu .name{font-size:calc(11*var(--u))}#ss-menu .tile{height:calc(17*var(--u))}#ss-menu .tile b{font-size:calc(2.4*var(--u))}#ss-menu .grid.wide .tile{height:calc(16*var(--u))}#ss-menu .grid.wide .tile b{font-size:calc(2*var(--u))}
 #ss-menu .bars{font-size:calc(2.1*var(--u))}#ss-menu .sig b{font-size:calc(2.5*var(--u))}#ss-menu .sig p{font-size:calc(2.5*var(--u))}
 #ss-menu footer{height:calc(25*var(--u));align-items:center;gap:calc(1.8*var(--u));padding:0 calc(3.5*var(--u)) 12px}
 #ss-menu .go{font-size:calc(5.2*var(--u));padding:.4em 1.1em .32em}
 #ss-menu[data-step=title] .edge,#ss-menu[data-step=title] .slab{transform:translateY(112%)}
 #ss-menu .home{left:0;right:0;top:auto;height:auto;bottom:calc(9*var(--u));align-items:center}#ss-menu .home .lg{position:fixed;top:calc(9*var(--u));left:0;right:0;display:grid;justify-items:center}#ss-menu .home .rac{margin:calc(1*var(--u)) 0 0}#ss-menu .home .btn{width:86vw!important}
 #ss-menu .panel.list{gap:calc(2.2*var(--u))}#ss-menu .card .t{font-size:calc(2.5*var(--u))}
 #ss-menu .city{bottom:calc(100*var(--u))}#ss-menu .cap{left:calc(4*var(--u));bottom:calc(110*var(--u))}#ss-menu .cap .ph{width:calc(19*var(--u));height:calc(13*var(--u))}#ss-menu .cap .nm{font-size:calc(5*var(--u))}
 #ss-menu footer{justify-content:space-between}#ss-menu .steps{display:none}#ss-menu .back{font-size:calc(3.4*var(--u))}
 #ss-menu .stat,#ss-menu[data-step=pilot] .stat{left:4vw;right:4vw;top:calc(17*var(--u));bottom:auto}
}
`
const HERE=new URL('.',import.meta.url).href // sul sito i file stanno in una cartella per versione
const NAMES={speed:'VELOCITÀ',accel:'ACCELERAZIONE',handling:'MANOVRA',weight:'PESO'}
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
const CUPSVG='<svg viewBox="0 0 48 48"><g stroke="#17103f" stroke-width="3" stroke-linejoin="round"><path d="M12 10H4c0 9 4 13 10 14M36 10h8c0 9-4 13-10 14" fill="none" stroke-width="8"/><path d="M12 10H4c0 9 4 13 10 14M36 10h8c0 9-4 13-10 14" fill="none" stroke="#ffc21a"/><path d="M20 30h8v7h-8z" fill="#ff9d00"/><path d="M11 5h26c0 15-4 26-13 26S11 20 11 5Z" fill="#ffd60a"/><path d="M13 37h22v6H13z" fill="#fff"/></g><path d="M16 9c.4 8 2 13 4.5 16" fill="none" stroke="#fffbd0" stroke-width="3" stroke-linecap="round"/></svg>'
const STARS=n=>`<svg viewBox="0 0 48 48"><g stroke="#17103f" stroke-width="2.4" stroke-linejoin="round">${[[24,13],[12,34],[36,34]].map(([x,y],i)=>`<path transform="translate(${x} ${y})" d="M0-11 3.2-3.8 11-3.2 5 2 7 10 0 5.8-7 10-5 2-11-3.2-3.2-3.8Z" fill="${i<n?'#ffd60a':'#0004'}"/>`).join('')}</g></svg>`
const KEYSVG='<svg viewBox="0 0 48 48"><g stroke="#17103f" stroke-width="3" stroke-linejoin="round" fill="#fff"><path d="M4 4h22v40H4z" fill="#ffc21a"/><path d="M46 20H34v-6L20 24l14 10v-6h12z"/></g></svg>'
const FLAGSVG='<svg viewBox="0 0 48 48"><path d="M9 4v41" stroke="#17103f" stroke-width="8" stroke-linecap="round"/><path d="M9 4v41" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M11 7h32l-5 11 5 11H11z" fill="#fff" stroke="#17103f" stroke-width="3" stroke-linejoin="round"/><path d="M12 8h8v7h-8zM28 8h8v7h-8zM20 15h8v7h-8zM12 22h8v6h-8zM28 22h8v6h-8z" fill="#17103f"/></svg>'
// sagoma della pista vista dall'alto, dai punti del tracciato
export function outline(pts=[]){
 if(!pts.length)return ''
 const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),x0=Math.min(...xs),z0=Math.min(...zs),w=Math.max(...xs)-x0,h=Math.max(...zs)-z0,k=84/Math.max(w,h),X=x=>(8+(84-w*k)/2+(x-x0)*k).toFixed(1),Y=z=>(8+(84-h*k)/2+(z-z0)*k).toFixed(1)
 const d='M'+pts.filter((_,i)=>i%3===0).map(p=>X(p[0])+' '+Y(p[1])).join('L')+'Z',l=(c,s)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${s}" stroke-linejoin="round"/>`
 return `<svg viewBox="0 0 100 100">${l('#17103f',13)}${l('#fff',6.5)}<circle cx="${X(pts[0][0])}" cy="${Y(pts[0][1])}" r="6.5" fill="#f0282d" stroke="#17103f" stroke-width="3"/></svg>`
}
export function createMenu(opts={}){
 baseCSS(CSS,'ss-menu-css')
 const {racers=[],tracks=[],track=0,laps=3,icon,portrait,sound=()=>{},mobile=matchMedia('(pointer:coarse)').matches}=opts
 const cupIds=opts.cup||[],cupN=cupIds.length
 const root=el('section','ss');root.id='ss-menu';root.hidden=true
 const LOGO='<span class="sign k">SS80</span><span class="rac big k" data-t="RACING">RACING</span>'
 root.innerHTML=`<div class="city" data-s="map"><div class="w" style="width:${MAP.w}px;height:${MAP.h}px"><img alt="Cartina di Padova" src="${HERE}cartina${mobile?'-s.webp" loading="lazy':'.webp'}"><svg viewBox="${MAP.x0} ${MAP.z0} ${MAP.w} ${MAP.h}"><rect class="veil" x="${MAP.x0-3000}" y="${MAP.z0-3000}" width="9000" height="9000"/></svg>${MAP.labels.map(([t,[x,z],s])=>`<b class="pl ${s?'ss':'k'}" style="left:${x-MAP.x0}px;top:${z-MAP.z0}px">${t}</b>`).join('')}<div class="via"><i></i></div><div class="me"><i></i></div></div></div>
 <div class="cap k" data-s="map"><div class="ph">${tracks.map(t=>`<img alt="" src="${HERE}pista-${t.query}.jpg">`).join('')}</div><div><div class="nm"></div><span></span></div></div>
 <div class="edge e0"></div><div class="edge e1"></div><div class="edge e2"></div><div class="slab"><i></i></div>
 <div class="home" data-s="title"><div class="lg">${LOGO}</div><div class="press k">PREMI PER INIZIARE</div><button class="btn go"><span>GIOCA DA SOLO<small>COPPA O CORSA SINGOLA</small></span></button><button class="btn duo"><span>CON GLI AMICI<small>ONLINE, FINO A 8</small></span></button>${opts.local?'<button class="btn loc"><span>SCHERMO DIVISO<small>DA 2 A 4 SU QUESTO COMPUTER</small></span></button>':''}<button class="btn how"><span>COME SI GUIDA</span></button></div>
 <div class="panel list" data-s="mode"><header>${LOGO}</header><div class="ttl k">COME VUOI CORRERE?</div><button class="card md k">${CUPSVG}<span class="t"><b>COPPA PADOVA</b>${cupN} GARE DI FILA, UNA CLASSIFICA</span></button><button class="card md k">${FLAGSVG}<span class="t"><b>CORSA SINGOLA</b>UNA GARA SULLA MAPPA CHE VUOI</span></button></div>
 <div class="panel list" data-s="local"><header>${LOGO}</header><div class="ttl k">IN QUANTI SIETE?</div>${[2,3,4].map(n=>`<button class="card md num k"><span class="nn">${n}</span><span class="t"><b>${n} GIOCATORI</b><span class="wh"></span></span></button>`).join('')}</div>
 <div class="panel list" data-s="level"><header>${LOGO}</header><div class="ttl k">QUANTO TOSTI?</div>${(opts.levels||[]).map((l,i)=>`<button class="card md lv k">${STARS(i+1)}<span class="t"><b>${l.name}</b>${l.text}</span></button>`).join('')}</div>
 <div class="panel list" data-s="stanza"><header>${LOGO}</header><div class="ttl k">CORRI CON GLI AMICI</div><button class="card md k new">${FLAGSVG}<span class="t"><b>CREA STANZA</b>RICEVI UN NUMERO DA DIRE AGLI AMICI</span></button><button class="card md k join">${KEYSVG}<span class="t"><b>ENTRA</b>UN AMICO TI HA DATO IL NUMERO</span></button></div>
 <div class="panel list" data-s="comandi"><header>${LOGO}</header><div class="ttl k">COME SI GUIDA</div><dl class="com k">${(mobile?[['POLLICE SINISTRO','STERZI. IL KART ACCELERA DA SOLO'],['DRIFT','TIENILO IN CURVA: QUANDO LASCI HAI IL TURBO'],['USA','LANCI L\'OGGETTO PRESO DAI CUBI'],['MOSSA','IL TUO COLPO SPECIALE, QUANDO È CARICO'],['▼','FRENI E VAI INDIETRO']]:[['↑ ↓','ACCELERI E FRENI'],['← →','STERZI'],['SPAZIO','DRIFT: TIENILO IN CURVA, QUANDO LASCI HAI IL TURBO'],['E','LANCI L\'OGGETTO PRESO DAI CUBI'],['Q','LA TUA MOSSA SPECIALE, QUANDO È CARICA'],['R','TORNI IN PISTA SE SEI BLOCCATO']]).map(([k,t])=>`<dt>${k}</dt><dd>${t}</dd>`).join('')}</dl><p class="cred">Musica: “Midnight Cruiser” di Zane Little (CC0). “Funkorama” Kevin MacLeod (<a href="https://incompetech.com" target="_blank" rel="noopener">incompetech.com</a>), Licensed under Creative Commons: By Attribution 4.0, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">creativecommons.org/licenses/by/4.0</a>, adattata.</p></div>
 <div class="panel list" data-s="numero"><header>${LOGO}</header><div class="ttl k">NUMERO DELLA STANZA</div><div class="cifre">${'<i></i>'.repeat(5)}</div><div class="tasti">${[1,2,3,4,5,6,7,8,9,0].map(n=>`<button class="btn" data-n="${n}"><span>${n}</span></button>`).join('')}<button class="btn del"><span>CANC</span></button></div></div>
 <div class="panel pil" data-s="pilot"><header>${LOGO}</header>
 <div class="who"><div class="tag k"><span></span></div><div class="name big k"></div></div><div class="grid"></div>
 <div class="data"><div class="bars k">${Object.entries(NAMES).map(([k,n])=>`<span class="o">${n}</span><div class="bar" data-s="${k}">${'<i></i>'.repeat(5)}</div>`).join('')}</div><div class="sig"><div class="ic"></div><div><b class="k"></b><p></p></div></div></div></div>
 <div class="panel list maps" data-s="map"><header>${LOGO}</header><div class="ttl k">SCEGLI LA MAPPA</div><div class="scr"></div></div>
 ${mobile?'':`<div class="keys k"><span><kbd>${KEY(0)}</kbd><kbd>${KEY(90)}</kbd><kbd>${KEY(-90)}</kbd><kbd>${KEY(180)}</kbd>SCEGLI</span><span><kbd>INVIO</kbd>AVANTI</span><span class="esc"><kbd>ESC</kbd>INDIETRO</span></div>`}
 <button class="mus" aria-label="Musica"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><g fill="currentColor"><circle cx="6.2" cy="18" r="2.6"/><circle cx="17.2" cy="16" r="2.6"/></g><path class="no" d="M3 3l18 18" stroke="#f0282d" stroke-width="3.4"/></svg></button>
 <footer data-s="local mode level stanza numero comandi pilot map"><button class="btn back"><span>INDIETRO</span></button><div class="sp"></div><div class="steps k"></div><div class="sp"></div><button class="btn go fwd"><span></span></button></footer><div class="stat" hidden></div>`
 document.body.append(root)
 const q=s=>root.querySelector(s),grid=q('.grid'),name=q('.name'),stat=q('.stat'),icons={},fwd=q('.fwd'),back=q('.back'),home=[q('.home .go'),q('.duo'),q('.loc'),q('.how')].filter(Boolean),shots=[...root.querySelectorAll('.cap img')],sections=[...root.children].filter(e=>e.dataset.s)
 for(const m of shots)m.onerror=()=>m.remove()
 const ico=k=>{if(!icons[k]){let c;try{c=icon?.(k)}catch{}icons[k]=canvasOf(c||drawIcon(k),224)}return icons[k]}
 const cols=Math.max(4,Math.ceil(racers.length/2));grid.style.setProperty('--cols',cols);grid.classList.toggle('wide',cols>4) // sempre due righe
 // cliccare cio' che e' gia' scelto vale come AVANTI
 const tiles=racers.map((r,i)=>{const b=el('button','tile','<div class="cl"></div>');b.setAttribute('aria-label',r.name);b.style.setProperty('--tc',r.color);b.style.setProperty('--td',r.dark)
  b.firstChild.append(canvasOf(portrait?.(r.id)||fallbackPortrait(r),256));b.append(el('b','k',r.name.replace(/^IL /,'')));b.onclick=()=>{if(waiting)return;i===sel?next():pick(i)};grid.append(b);return b})
 const p1=el('span','p1 k','1P')
 // passare sopra accende il percorso sulla cartina, cliccare lo sceglie, cliccare la scelta va avanti
 const choose=(e,i)=>{e.onclick=()=>{if(waiting)return;!cup&&i===map?next():pickMap(i)};e.onpointerenter=v=>{if(v.pointerType==='mouse'&&!waiting)light(i)};e.onpointerleave=v=>{if(v.pointerType==='mouse')light(map)}}
 const cards=tracks.map((t,i)=>{const b=el('button','card trk k',`${outline(opts.outline?.(i))}<span class="t"><b>${t.name}</b>${t.km||''} · ${t.giri||laps} GIRI</span>`);choose(b,i);q('.scr').append(b);return b})
 const roads=tracks.map((t,i)=>{const pts=(opts.outline?.(i)||[]).map(p=>[p[0],p[1]]),line=(x0,z0)=>'M'+pts.filter((_,j)=>j%4===0).map(p=>(p[0]-x0).toFixed(1)+' '+(p[1]-z0).toFixed(1)).join('L')+'Z',g=document.createElementNS('http://www.w3.org/2000/svg','g'),xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]);if(!pts.length)return null
  g.setAttribute('class','ln');g.innerHTML='habc'.split('').map(k=>`<path class="${k}" d="${line(0,0)}"/>`).join('');choose(g,i);q('.city svg').append(g)
  return {g,local:line(MAP.x0,MAP.z0),start:pts[0],box:[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)]}})
 const modes=[...root.querySelectorAll('[data-s=mode] .card.md')];modes.forEach((b,i)=>b.onclick=()=>{setCup(!i);next()})
 const lvs=[...root.querySelectorAll('.lv')],setLevel=(i,quiet)=>{level=i;lvs.forEach((b,j)=>b.classList.toggle('sel',j===i));if(!quiet){sound('select');opts.onLevel?.(i);label()}}
 lvs.forEach((b,i)=>b.onclick=()=>{setLevel(i);next()})
 q('.how').onclick=()=>go('comandi',1)
 // schermo diviso: quanti siete, poi ognuno sceglie il pilota a turno (picks = chi ha gia' scelto)
 const nums=[...root.querySelectorAll('.num')];let duo=false,many=2,picks=[]
 const seatsText=()=>nums.forEach((b,i)=>{const s=opts.local(i+2);b.querySelector('.wh').textContent=s.miss?'COLLEGA ANCORA '+s.miss+' CONTROLLER E PREMI UN TASTO':s.who.map(w=>w.name).join(' + ')})
 const setMany=(n,quiet)=>{many=n;nums.forEach((b,i)=>b.classList.toggle('sel',i+2===n));if(!quiet){sound('select');label()}}
 nums.forEach((b,i)=>b.onclick=()=>{setMany(i+2);next()})
 for(const n of ['gamepadconnected','gamepaddisconnected'])addEventListener(n,()=>{if(step==='local')seatsText()})
 const turn=()=>{tiles.forEach((t,i)=>{t.querySelector('.fisso')?.remove();const k=duo?picks.indexOf(i):-1;t.classList.toggle('preso',k>=0);if(k>=0)t.append(el('span','p1 k fisso',k+1+'P'))})
  p1.textContent=(duo?picks.length+1:1)+'P';tagText();label()}
 const tagText=()=>{const r=racers[sel];q('.tag span').textContent=duo?'GIOCATORE '+(picks.length+1)+' · '+(opts.local(many).who[picks.length]?.name||''):'N. '+r.number+' · '+r.tag}
 const freeFrom=(i,d)=>{while(duo&&picks.includes(i))i=(i+d+racers.length)%racers.length;return i}
 const team=()=>duo?[...picks,sel].map(i=>racers[i].id):undefined
 // primo gesto: i browser non fanno suonare niente prima. Sveglia la musica e fa entrare i pulsanti, senza premerne nessuno
 if(opts.press){root.classList.add('zitto')
  const wake=e=>{if(root.hidden||!document.querySelector('#ss-menu.zitto')||e.repeat||e.metaKey||e.ctrlKey||!window.ready)return;e.stopImmediatePropagation();e.preventDefault();for(const n of ['click','keydown'])removeEventListener(n,wake,true)
   root.classList.remove('zitto');opts.press();for(const b of home)b.animate([{transform:'translateX(-60%)',opacity:0},{}],{duration:320,easing:'cubic-bezier(.2,.9,.3,1)'})}
  for(const n of ['click','keydown'])addEventListener(n,wake,true)}
 const mus=q('.mus'),lit=()=>{mus.classList.toggle('off',!opts.music?.on);mus.setAttribute('aria-pressed',!!opts.music?.on);mus.title=(opts.music?.on?'Togli':'Rimetti')+' la musica (M)'};mus.hidden=!opts.music;mus.onclick=()=>{opts.music.toggle();lit();mus.blur()};lit()
 let level=opts.level??1,cup=cupN>1,shown=-1,sel=-1,map=-1,step='title',foot=0,friend=false,join=false,digits='',guest=!!opts.invited,waiting=false
 fwd.onclick=()=>next();back.onclick=()=>prev()
 if(opts.local)q('.loc').onclick=()=>{friend=false;duo=true;picks=[];turn();setCup(false);go('local',1)}
 home[0].onclick=()=>{friend=duo=false;turn();setCup(cupN>1);go(flow()[1],1)};home[1].onclick=()=>{friend=true;duo=false;turn();setCup(false);go('stanza',1)};home.forEach((b,i)=>b.onpointerenter=()=>{foot=i;mark()})
 const rooms=[q('.new'),q('.join')],side=b=>{join=b;rooms.forEach((e,i)=>e.classList.toggle('sel',join===!!i));label()}
 rooms.forEach((b,i)=>b.onclick=()=>{side(!!i);next()})
 // numero: tasti a schermo (niente tastiera del telefono) oppure cifre della tastiera
 function digit(n){if(waiting)return;digits=n==null?digits.slice(0,-1):(digits+n).slice(0,5);sound('select');status('');showNum();if(digits.length===5&&n!=null)setTimeout(()=>step==='numero'&&next(),180)} // all'ultima cifra si entra da soli
 function showNum(){[...q('.cifre').children].forEach((e,i)=>{e.textContent=digits[i]||'';e.classList.toggle('now',i===digits.length)});label()}
 for(const b of root.querySelectorAll('.tasti .btn'))b.onclick=()=>digit(b.dataset.n)
 const mark=()=>home.forEach((b,i)=>b.classList.toggle('on',i===foot))
 function fitName(){name.style.fontSize='';const w=name.offsetWidth,m=q('.pil').clientWidth*.95;if(w>m)name.style.fontSize=parseFloat(getComputedStyle(name).fontSize)*m/w+'px'}
 const flow=()=>guest?['title','pilot','map']:friend?(join?['title','stanza','numero']:['title','stanza','pilot','map']):['title',...(duo?['local']:[]),'mode','level','pilot','map']
 function setCup(b){cup=b&&cupN>1;modes.forEach((m,i)=>m.classList.toggle('sel',cup===!i));root.classList.toggle('cup',cup);q('.maps .ttl').textContent=cup?'COPPA PADOVA: '+cupN+' GARE':'SCEGLI LA MAPPA'
  cards.forEach((c,i)=>{const n=cupIds.indexOf(i);c.hidden=cup&&n<0;c.querySelector('b').textContent=(cup?n+1+'. ':'')+tracks[i].name});if(cup)pickMap(cupIds[0],true);label()}
 function label(){fwd.firstChild.textContent=waiting?'IN ATTESA':step==='comandi'?'HO CAPITO':guest||step==='numero'?'ENTRA!':step!=='map'?'AVANTI':friend?'CREA!':cup?'VIA!':'GARA!';fwd.disabled=waiting||step==='numero'&&digits.length<5;back.firstChild.textContent=waiting?'ANNULLA':'INDIETRO'
  const say={local:['GIOCATORI',many+' GIOCATORI'],stanza:['STANZA',join?'ENTRA':'CREA'],numero:['NUMERO',''],mode:['MODALITÀ',cup?'COPPA':'SINGOLA'],level:['LIVELLO',opts.levels?.[level]?.name],pilot:[duo?'PILOTA '+(picks.length+1):'PILOTA',racers[sel]?.name],map:[cup?'GARE':'MAPPA','']},F=flow().slice(1),n=F.indexOf(step)
  q('.steps').replaceChildren(...F.map((k,i)=>{const e=el('span',i===n?'now':i<n?'done':'');e.textContent=say[k][i<n?1:0];return e}))}
 // in coppa le mappe si guardano soltanto: i percorsi si accendono uno alla volta, in ordine di gara
 let tour=0
 function go(to,dir=0){
  clearInterval(tour);if(to==='map'&&cup){light(cupIds[0]);tour=setInterval(()=>light(cupIds[(cupIds.indexOf(shown)+1)%cupN]),2600)}
  step=to;root.dataset.step=to;stat.hidden=true
  for(const e of sections)e.toggleAttribute('data-on',!e.dataset.s.split(' ').includes(to));const esc=q('.esc');if(esc)esc.hidden=to==='title'
  if(dir){sound(dir>0?'confirm':'select');for(const e of sections)if(!e.hasAttribute('data-on')&&e.matches('.panel,.home'))e.animate([{translate:dir*18+'% 0',opacity:0},{translate:'-1.5% 0',opacity:1,offset:.7},{translate:'0 0'}],{duration:300,easing:'ease-out'})}
  if(to==='pilot'){tagText();fitName()}if(to==='local')seatsText();if(to==='stanza'){friend=true;digits='';showNum();side(join)}if(to==='numero'){friend=join=true;digits='';showNum()}if(to==='map'){q('.city .me i').replaceChildren(canvasOf(tiles[sel].querySelector('canvas'),256));fades();frame(true,true);requestAnimationFrame(()=>frame())}label();mark();document.activeElement?.blur?.()
 }
 function next(){
  if(waiting)return
  if(step==='local'){const s=opts.local(many);if(s.miss){seatsText();sound('select');return status(many===3?'In 3 serve almeno un controller: collegalo e premi un tasto.':'In 4 servono almeno due controller: collegali e premi un tasto su ognuno.')}}
  if(step==='pilot'&&duo&&picks.length<many-1){picks.push(sel);sound('confirm');pick(freeFrom(sel,1));turn();return}
  if(step==='title')home[foot].click()
  else if(step==='comandi')go('title',-1)
  else if(!guest&&step!==flow().at(-1)){const F=flow();go(F[F.indexOf(step)+1],1)}
  else if(step==='numero'){if(digits.length===5){sound('confirm');wait(true);opts.onOnline?.(map,digits)}}
  else{sound('confirm');if(friend||guest){wait(true);opts.onOnline?.(map)}else if(cup)opts.onCup?.(team());else opts.onStart?.(map,team())}
 }
 function prev(){
  if(waiting){wait(false);status('');sound('select');guest=false;friend=true;opts.onCancel?.();label();return}
  if(step==='title')return
  if(step==='comandi')return go('title',-1)
  if(guest){guest=false;opts.onCancel?.();return go('title',-1)}
  if(step==='pilot'&&duo&&picks.length){const i=picks.pop();sound('select');pick(i);turn();return}
  const F=flow();go(F[F.indexOf(step)-1],-1)
 }
 function wait(b){waiting=b;label()}
 function status(t){stat.hidden=!t;stat.textContent=t||'';if(t)stat.animate([{transform:'translateY(-30%) scale(.9)',opacity:0},{transform:'none',opacity:1}],{duration:240,easing:'cubic-bezier(.3,1.7,.5,1)'})}
 // inquadra il percorso nella parte di cartina che resta libera; whole = tutta la citta'
 function frame(whole,jump){
  const r=roads[shown],c=q('.city'),sl=q('.slab'),W=innerWidth,tall=innerHeight>W,x=tall?0:sl.offsetWidth,u=parseFloat(getComputedStyle(name).fontSize)&&Math.max(Math.min(W,innerHeight)/100,4.5),w=W-x,h=tall?sl.offsetTop:c.clientHeight;if(!w||!h)return
  const all=cup?cupIds.map(i=>roads[i]).filter(Boolean).map(o=>o.box):[],B=all.length?[0,1].map(j=>Math.min(...all.map(v=>v[j]))).concat([2,3].map(j=>Math.max(...all.map(v=>v[j])))):r?.box
  const [a,b,d,e]=whole||!r?[MAP.x0,MAP.z0,MAP.x0+MAP.w,MAP.z0+MAP.h]:B,top=(tall?15:9)*u,low=20*u,k=whole?Math.max(w/MAP.w,h/MAP.h):Math.min((w-14*u)/(d-a),(h-top-low)/(e-b),2)
  let X=x+w/2-((a+d)/2-MAP.x0)*k,Y=(whole?h/2:top+(h-top-low)/2)-((b+e)/2-MAP.z0)*k
  X=MAP.w*k<w?x+(w-MAP.w*k)/2:Math.min(x,Math.max(W-MAP.w*k,X));Y=Math.min(0,Math.max(h-MAP.h*k,Y)) // mai oltre il bordo
  // via le scritte che finirebbero sotto il nome della pista o i comandi
  names.forEach((e,i)=>{const [px,pz]=MAP.labels[i][1],X1=X+(px-MAP.x0)*k,Y1=Y+(pz-MAP.z0)*k;e.style.opacity=Y1>h-low-u||Y1<(tall?11:9)*u||X1<x+8*u||X1>W-9*u?0:1})
  const el=q('.city .w');if(jump)el.style.transition='none';el.style.transform=`translate(${X}px,${Y}px) scale(${k})`;el.style.setProperty('--ik',1/k);if(jump){el.offsetWidth;el.style.transition=''}
 }
 function light(i){
  if(i===shown)return;shown=i;const t=tracks[i],r=roads[i];cards.forEach((c,j)=>c.classList.toggle('hov',j===i));shots.forEach((m,j)=>m.classList.toggle('in',j===i))
  roads.forEach((o,j)=>o?.g.classList.toggle('sel',j===i))
  if(r){q('.city svg').append(r.g);q('.via i').style.cssText=`left:${r.start[0]-MAP.x0}px;top:${r.start[1]-MAP.z0}px`;q('.city .me').style.offsetPath=`path('${r.local}')`}
  q('.cap .nm').textContent=t.name;q('.cap span').textContent=(t.km||'')+' · '+(t.giri||laps)+' GIRI'
  if(step==='map'){frame();q('.cap').animate([{translate:'6% 0',opacity:0},{translate:'0 0',opacity:1}],{duration:260,easing:'ease-out'})}
 }
 function pickMap(i,quiet){
  if(i!==map){map=i;cards.forEach((c,j)=>c.classList.toggle('sel',j===i));if(!quiet)sound('select');if(step==='map')cards[i].scrollIntoView({block:'nearest',behavior:'smooth'})}
  light(i);label()
 }
 const names=[...root.querySelectorAll('.city .pl')],scr=q('.scr'),fades=()=>{scr.classList.toggle('up',scr.scrollTop>4);scr.classList.toggle('dn',scr.scrollTop+scr.clientHeight<scr.scrollHeight-4)};scr.onscroll=fades

 function pick(i,quiet){
  if(i===sel||duo&&picks.includes(i))return;sel=i;const r=racers[i],it=ITEM[r.item]||{name:r.item,desc:''}
  root.style.setProperty('--c',r.color);root.style.setProperty('--d',r.dark);root.style.setProperty('--a',r.accent);q('.slab i').dataset.n=r.number
  q('.slab i').animate([{clipPath:'polygon(0 0,0 0,-20% 100%,0 100%)'},{clipPath:'polygon(0 0,120% 0,100% 100%,0 100%)'}],{duration:320,easing:'cubic-bezier(.2,.8,.3,1)'})
  tiles.forEach((t,j)=>t.classList.toggle('sel',j===i));tiles[i].append(p1);p1.animate([{scale:0},{scale:1.4,offset:.6},{scale:1}],{duration:260})
  tagText();name.textContent=name.dataset.t=r.name;fitName()
  name.animate([{transform:'translateX(-60%) skewX(-24deg) scale(.8)',opacity:0},{transform:'translateX(3%) skewX(8deg) scale(1.05)',opacity:1,offset:.6},{transform:'none'}],{duration:330,easing:'ease-out'})
  for(const b of q('.pil').querySelectorAll('.bar'))[...b.children].forEach((s,j)=>{s.style.setProperty('--i',j);s.style.setProperty('--v',j<(r.stats?.[b.dataset.s]||0)?1:0)})
  q('.sig .ic').replaceChildren(ico(r.item));q('.sig b').textContent='MOSSA: '+it.name;q('.sig p').textContent=it.desc
  q('.sig canvas').animate([{transform:'scale(.3) rotate(-50deg)'},{transform:'scale(1.2) rotate(8deg)',offset:.55},{transform:'none'}],{duration:380,easing:'ease-out'})
  label();if(!quiet){sound('select');opts.onSelect?.(r.id)}
 }
 addEventListener('keydown',e=>{
  if(root.hidden||e.metaKey||e.ctrlKey)return
  if(e.code==='KeyM'&&!e.repeat&&opts.music)return mus.click()
  const k=e.code,dx=(k==='ArrowRight'||k==='KeyD')-(k==='ArrowLeft'||k==='KeyA'),dy=(k==='ArrowDown'||k==='KeyS')-(k==='ArrowUp'||k==='KeyW'),n=racers.length,m=tracks.length
  if(dx||dy)e.preventDefault()
  if((dx||dy)&&!waiting){
   if(step==='title'&&dy){foot=(foot+dy+home.length)%home.length;sound('select');mark()}
   if(step==='pilot'){if(dx)pick(freeFrom((sel+dx+n)%n,dx));else {const i=sel+dy*cols;pick(freeFrom(i<0?Math.min(n-1,i+2*cols):i>=n?(sel<cols?n-1:i%cols):i,1))}}
   if(step==='mode'){setCup(!cup);sound('select')}
   if(step==='local')setMany((many-2+(dy||dx)+3)%3+2)
   if(step==='level')setLevel((level+(dy||dx)+lvs.length)%lvs.length)
   if(step==='stanza'){side(!join);sound('select')}
   if(step==='map'&&!cup)pickMap((map+(dy||dx)+m)%m)
  }
  if(step==='numero'&&/^(Digit|Numpad)\d$/.test(k)){e.preventDefault();return digit(k.at(-1))}
  if(step==='numero'&&k==='Backspace'&&digits){e.preventDefault();return digit()}
  if(e.repeat)return
  if(k==='Enter'||k==='NumpadEnter'||k==='Space'){e.preventDefault();e.stopImmediatePropagation();next()}
  if(k==='Escape'||k==='Backspace'){e.preventDefault();e.stopImmediatePropagation();prev()}
 })
 addEventListener('resize',()=>{fitName();fades();if(step==='map')frame(false,true)});document.fonts?.load("40px 'SS80 Kart'").then(()=>{fitName();for(const k in icons)if(!icon)delete icons[k]}).catch(()=>{})
 pick(0,true);setMany(2,true);setLevel(level,true);setCup(cup);pickMap(Math.min(track,tracks.length-1),true);go(guest?'pilot':'title');if(guest)status('Ti hanno invitato a correre! Scegli il pilota ed entra.')
 return {root,go,wait,status,
  show(b,to){root.hidden=!b;if(!b)clearInterval(tour);if(b&&to){waiting=guest=false;go(to)}},
  setPortrait(id,c){const i=racers.findIndex(r=>r.id===id);if(i>=0)tiles[i].querySelector('canvas').replaceWith(canvasOf(c,256))},
  select(id){const i=racers.findIndex(r=>r.id===id);if(i>=0)pick(i,true)},get step(){return step},get selected(){return racers[sel]?.id}}
}
