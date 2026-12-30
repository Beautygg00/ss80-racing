// FACCIATE. Ogni casa si disegna da una scheda: colore, piani, finestre, persiane, balconi, piano terra. Le schede vere stanno in vie.js.
// Una sola immagine (atlante) disegnata qui per tutta la citta': un materiale per i muri, uno per i ferri traforati.
import * as T from 'three'
const {PI,min,max,hypot,floor,round,sin,cos,abs,sqrt}=Math
const S=2048
const MATTONI=new Set(['mrosso','mbruno','mchiaro','mgiallo'])
export const COLORI={crema:'#f0dcae',ocra:'#dfa548',pesca:'#efb283',rosa:'#e5a48e',mattonerosa:'#cf7f63',rosso:'#b9543c',giallo:'#f1cf76',paglia:'#f3e2b0',bianco:'#f4eee0',avorio:'#e9dcc2',
 grigio:'#c3bdb0',pietra:'#e2d4b8',pietrabruna:'#b39a7c',arancio:'#e58a45',corallo:'#d9624c',salvia:'#c2c6a2',terracotta:'#c8764a',cemento:'#aaa9a4',scuro:'#4a3a34',soffitto:'#cfc9bd',ferro:'#24262c',verdone:'#1f4a38',legno:'#6a4428',nero:'#1a1c22',marciapiede:'#b9b3a8',
 tenda:'#f7f3ea',siepe:'#3f7a37',siepe2:'#578f3e',tronco:'#5c4433',fucsia:'#e63f8f',rame:'#8fa3a0',marmorosa:'#e8b9a4',ruggine:'#8a4a2c',nocciola:'#cdb394',rosaocra:'#d9a487',calcestruzzo:'#d5d2c8',pietrascura:'#77716a',rossoscuro:'#7a1f1c',marmochiaro:'#f6dccf'}
const PERS={verde:'#1f5440',verdegrigio:'#4f6a5e',marrone:'#6b432c',grigia:'#7d8480',scura:'#2f3b36',notte:'#26332f'}

function atlante(glow){
 const mk=()=>{const c=document.createElement('canvas');c.width=c.height=S;return[c,c.getContext('2d')]},[c,g]=mk(),[e,q]=mk();q.fillStyle='#000';q.fillRect(0,0,S,S);g.fillStyle='#888';g.fillRect(0,0,S,S)
 let x=0,y=0,row=0,seed=7;const R={},rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
 const cell=(n,w,h,f,f2)=>{if(x+w>S){x=0;y+=row;row=0}if(y+h>S)throw Error('atlante pieno: '+n);row=max(row,h)
  for(const [k,fn] of [[g,f],[q,f2]])if(fn){k.save();k.beginPath();k.rect(x,y,w,h);k.clip();k.translate(x,y);fn(k,w,h);k.restore()}
  const m=k=>min(k*.03,5);R[n]=[(x+m(w))/S,1-(y+h-m(h))/S,(w-2*m(w))/S,(h-2*m(h))/S];x+=w}
 const fill=(k,col,a=0,b=0,w=S,h=S)=>{k.fillStyle=col;k.fillRect(a,b,w,h)}
 const macchie=(k,w,h,n,al=.05)=>{for(let i=0;i<n;i++){const r=w*(.08+rnd()*.25);k.fillStyle=rnd()<.5?`rgba(255,250,232,${al})`:`rgba(84,46,24,${al})`;k.beginPath();k.ellipse(rnd()*w,rnd()*h,r,r*.55,0,0,7);k.fill()}}
 // --- finestre 192x384: vetro chiuso, vetro acceso, tenda
 const vetro=(k,w,h,lit)=>{const a=k.createLinearGradient(0,0,w*.5,h);if(lit){a.addColorStop(0,'#ffe8ae');a.addColorStop(1,'#d08a3e')}else{a.addColorStop(0,'#7fa3bb');a.addColorStop(.45,'#35506a');a.addColorStop(1,'#1c2c3e')}k.fillStyle=a;k.fillRect(0,0,w,h);if(!lit){k.fillStyle='rgba(255,255,255,.13)';k.beginPath();k.moveTo(w*.1,0);k.lineTo(w*.5,0);k.lineTo(w*.1,h*.6);k.lineTo(0,h*.6);k.fill()}}
 const telaio=(k,w,h,col='#efe6d2')=>{k.strokeStyle=col;k.lineWidth=w*.075;k.strokeRect(w*.03,h*.015,w*.94,h*.97);k.fillStyle=col;k.fillRect(w*.465,0,w*.07,h);for(const t of[.34,.67])k.fillRect(0,h*t,w,h*.016)}
 cell('vetro',192,384,(k,w,h)=>{vetro(k,w,h);telaio(k,w,h)})
 cell('acceso',192,384,(k,w,h)=>{vetro(k,w,h,1);telaio(k,w,h)},(k,w,h)=>{fill(k,glow,0,0,w,h);telaio(k,w,h,'#000')})
 cell('tende',192,384,(k,w,h)=>{vetro(k,w,h);for(const j of[0,1])for(let i=0;i<5;i++){k.fillStyle=i%2?'#e9e2d2':'#fbf6ea';k.fillRect(j?w-w*.3+i*w*.06:i*w*.06,0,w*.062,h)}telaio(k,w,h)})
 // grate: ricci e rombi, davanti al vetro scuro
 const fondo=(k,w,h)=>{vetro(k,w,h);k.fillStyle='rgba(10,14,22,.45)';k.fillRect(0,0,w,h)}
 cell('ricci',192,384,(k,w,h)=>{fondo(k,w,h);k.strokeStyle='#15171b';k.lineWidth=6;for(let i=0;i<=4;i++){k.beginPath();k.moveTo(i*w/4,0);k.lineTo(i*w/4,h);k.stroke()}k.lineWidth=5;for(let r=0;r<6;r++)for(let i=0;i<4;i++)for(const s of[0,1]){k.beginPath();k.arc((i+.5)*w/4,(r+.28+s*.44)*h/6,w*.075,s?0:PI,s?PI*1.6:PI*2.6);k.stroke()}k.lineWidth=9;k.strokeRect(3,3,w-6,h-6);k.beginPath();k.moveTo(0,h/2);k.lineTo(w,h/2);k.stroke()})
 cell('rombi',192,384,(k,w,h)=>{fondo(k,w,h);k.strokeStyle='#15171b';k.lineWidth=6;for(let i=-9;i<9;i++)for(const s of[-1,1]){k.beginPath();k.moveTo(i*w/4,0);k.lineTo(i*w/4+s*h*.6,h);k.stroke()}k.lineWidth=9;k.strokeRect(3,3,w-6,h-6)})
 // cancellone di ferro scuro a volute, due ante e sopraluce
 cell('cancello',320,384,(k,w,h)=>{fill(k,'#0e1014',0,0,w,h);const a=k.createLinearGradient(0,0,0,h);a.addColorStop(0,'#3b4a5c');a.addColorStop(1,'#1b222c');k.fillStyle=a;k.fillRect(10,10,w-20,h-20);k.strokeStyle='#07080a';k.lineWidth=8;for(let i=1;i<12;i++){k.beginPath();k.moveTo(i*w/12,0);k.lineTo(i*w/12,h);k.stroke()}
  k.lineWidth=6;for(const cx of[w*.25,w*.75])for(const cy of[h*.36,h*.52,h*.68])for(const s of[-1,1]){k.beginPath();for(let t=0;t<=26;t++){const r=4+t*1.35,an=t*.42;k.lineTo(cx+s*(r*cos(an)+14),cy+r*sin(an)*.8)}k.stroke()}
  fill(k,'#111318',0,h*.76,w,h*.24);k.strokeStyle='#2c323b';k.lineWidth=4;for(const X of[.06,.29,.54,.77])k.strokeRect(w*X,h*.79,w*.18,h*.17);k.fillStyle='#0a0b0e';k.fillRect(w*.485,0,w*.03,h);k.fillRect(0,h*.215,w,h*.03);k.lineWidth=5;k.strokeStyle='#07080a';for(let i=0;i<9;i++){k.beginPath();k.arc(w/2,h*.215,i*20,PI,2*PI);k.stroke()}
  k.fillStyle='#f3efe4';k.fillRect(w*.57,h*.56,w*.17,h*.11);k.strokeStyle='#d02a24';k.lineWidth=5;k.beginPath();k.arc(w*.655,h*.605,13,0,7);k.stroke();k.fillStyle='#3557b0';k.fill()})
 const porta=(n,col,d)=>cell(n,192,384,(k,w,h)=>{fill(k,col,0,0,w,h);k.fillStyle=d;for(const j of[0,1])for(const [a,b]of[[.30,.26],[.60,.32]])k.fillRect(w*(.09+j*.46),h*a,w*.36,h*b);k.fillStyle='rgba(255,255,255,.14)';for(const j of[0,1])for(const a of[.30,.60])k.fillRect(w*(.09+j*.46),h*a,w*.36,4);k.fillStyle='#0c0f12';k.fillRect(w*.49,h*.24,w*.02,h);k.fillRect(0,h*.235,w,5);fill(k,'#25323f',w*.06,h*.03,w*.88,h*.2);k.strokeStyle='#101216';k.lineWidth=5;for(let i=0;i<=8;i++){k.beginPath();k.moveTo(w/2,h*.23);k.lineTo(w*i/8,h*.02);k.stroke()}k.fillStyle='#d9b25a';k.beginPath();k.arc(w*.55,h*.58,6,0,7);k.fill()})
 porta('portaverde','#1f4d3a','#17392b');porta('portalegno','#754a2a','#573419')
 // --- persiane 96x384
 for(const [n,col]of Object.entries(PERS))cell('p_'+n,96,384,(k,w,h)=>{fill(k,col,0,0,w,h);for(const [a,b]of[[.05,.46],[.53,.95]])for(let l=h*a;l<h*b;l+=13){k.fillStyle='rgba(0,0,0,.34)';k.fillRect(w*.13,l,w*.74,5);k.fillStyle='rgba(255,255,255,.10)';k.fillRect(w*.13,l+6,w*.74,2)}k.fillStyle='rgba(255,255,255,.16)';k.fillRect(0,0,4,h);k.fillStyle='rgba(0,0,0,.3)';k.fillRect(w-4,0,4,h)})
 // --- mattoni e pietre 256x256 (un modulo = una campata)
 const mattoni=(n,base,giunto,var1)=>cell(n,256,256,(k,w,h)=>{fill(k,giunto,0,0,w,h);const H=8,B=21.33;for(let r=0;r<32;r++)for(let i=-1;i<13;i++){const t=rnd(),X=i*B+(r%2)*B/2+.6;k.fillStyle=base;k.fillRect(X,r*H+.7,B-1.2,H-1.4);k.fillStyle=t<.5?`rgba(255,232,200,${var1*t})`:`rgba(60,34,22,${var1*(t-.4)})`;k.fillRect(X,r*H+.7,B-1.2,H-1.4)}macchie(k,w,h,18,.06)})
 mattoni('mrosso','#a4705a','#b89480',.38);mattoni('mbruno','#83604f','#9a7b69',.38);mattoni('mchiaro','#cfae88','#dcc4a4',.34);mattoni('mgiallo','#cdb07c','#dcc79c',.3)
 // intonaco rosato consumato: i mattoni affiorano a chiazze
 cell('consumato',256,256,(k,w,h)=>{fill(k,'#d8a58a',0,0,w,h);macchie(k,w,h,30,.10);for(let z=0;z<5;z++){const cx=rnd()*w,cy=rnd()*h,R=14+rnd()*24;for(let r=-5;r<=5;r++)for(let i=-3;i<=3;i++){const X=i*20+(r&1)*10,Y=r*8;if(X*X/(R*R*2.2)+Y*Y/(R*R)<.6+rnd()*.5){k.fillStyle=rnd()<.5?'#a9775f':'#b5846a';k.fillRect(cx+X,cy+Y,18.6,6.6)}}}})
 cell('cassettoni',128,128,(k,w,h)=>{fill(k,'#e9e2d2',0,0,w,h);for(let i=0;i<3;i++)for(let j=0;j<3;j++){fill(k,'#a89f8e',i*w/3+6,j*h/3+6,w/3-12,h/3-12);fill(k,'#cbc2b0',i*w/3+11,j*h/3+11,w/3-19,h/3-19)}})
 const bugne=(n,col,d,H=64,B=128)=>cell(n,256,256,(k,w,h)=>{fill(k,d,0,0,w,h);for(let r=0;r<h/H;r++)for(let i=-1;i<w/B+1;i++){const X=i*B+(r%2)*B/2;k.fillStyle=col;k.fillRect(X+4,r*H+4,B-8,H-8);k.fillStyle='rgba(255,255,255,.22)';k.fillRect(X+4,r*H+4,B-8,5);k.fillStyle='rgba(40,30,24,.20)';k.fillRect(X+4,r*H+H-10,B-8,6)}macchie(k,w,h,14,.05)})
 bugne('bugnato','#b9b4aa','#85807a');bugne('bugnatochiaro','#e9e0cd','#b8ab95');bugne('conci','#efe8d8','#cdbfa6',42,86)
 const righe=(n,a,b,H=32)=>cell(n,256,256,(k,w,h)=>{for(let r=0;r<h/H;r++)fill(k,r%2?a:b,0,r*H,w,H);macchie(k,w,h,12,.05)})
 righe('fasce','#cdc7bb','#a7a199');righe('fascepietra','#e6d6b6','#c9b490',42);bugne('lastre','#a9a8a4','#7d7c79',128,128)
 // vetrate moderne, pannelli, griglia bianca, affresco
 cell('vetrata',256,256,(k,w,h)=>{const a=k.createLinearGradient(0,0,w,h);a.addColorStop(0,'#3d5266');a.addColorStop(.5,'#16202c');a.addColorStop(1,'#2b3c4d');k.fillStyle=a;k.fillRect(0,0,w,h);k.fillStyle='rgba(255,226,160,.35)';for(const X of[.12,.45,.8])k.fillRect(w*X,h*.16,w*.1,h*.05);k.fillStyle='#0b0f14';for(let i=0;i<=3;i++)k.fillRect(i*w/3-4,0,8,h);k.fillRect(0,h*.7,w,5)},(k,w,h)=>{k.fillStyle='#3a2c16';k.fillRect(0,0,w,h*.6)})
 cell('pannelli',256,256,(k,w,h)=>{for(let i=0;i<4;i++){k.fillStyle=['#7a4a30','#8f5a3a','#6d4029','#a06a44'][i];k.fillRect(i*w/4,0,w/4,h);k.fillStyle='rgba(0,0,0,.3)';k.fillRect(i*w/4,0,4,h)}})
 cell('griglia',256,256,(k,w,h)=>{fill(k,'#8d8a84',0,0,w,h);k.fillStyle='#f6f3ea';for(let i=0;i<=8;i++){k.fillRect(i*w/8-6,0,12,h);k.fillRect(0,i*h/8-6,w,12)}})
 cell('affresco',256,256,(k,w,h)=>{fill(k,'#eadfc6',0,0,w,h);for(let i=0;i<70;i++){k.fillStyle=['rgba(176,96,70,.16)','rgba(120,140,120,.15)','rgba(196,150,80,.18)','rgba(255,250,236,.3)'][i%4];k.beginPath();k.ellipse(rnd()*w,rnd()*h,8+rnd()*34,6+rnd()*20,rnd()*3,0,7);k.fill()}k.strokeStyle='rgba(140,80,56,.28)';k.lineWidth=5;for(let i=0;i<3;i++){k.beginPath();k.arc(50+i*78,150,30,PI,0);k.lineTo(80+i*78,230);k.stroke()}})
 cell('coppi',256,256,(k,w,h)=>{fill(k,'#a9512f',0,0,w,h);for(let r=0;r<8;r++)for(let i=0;i<10;i++){k.fillStyle=['#c0643c','#b45633','#cd7547','#a94c2c'][floor(rnd()*4)];k.beginPath();k.ellipse(i*26+13,r*32+16,12,19,0,0,7);k.fill()}})
 // --- vetrine 224x224
 const NEG=['BAR','LIBRERIA','OSTERIA','TABACCHI','GELATERIA','FORNO','SPRITZ','FARMACIA'],NC=['#7a2f24','#2d4b3c','#5b3a22','#1f3b5c','#8a4a5a','#6b4a2a','#c2541c','#1f6b4a']
 let nv=0;const VET=[[[20,72,108,112],[142,72,62,152]],[[20,72,184,124]],[[20,72,52,152],[86,72,118,112]],[[20,72,56,120],[84,72,56,152],[148,72,56,120]]],LUCE=[['#fff0c0','#d58a3c'],['#f4f1e2','#b9a88a'],['#ffe2b0','#a8683a'],['#e6f0ea','#8fa79a']]
 const negozio=(n,txt,col,muro='#e3c69a',fg='#fff3d2')=>{const v=nv++,R=VET[v%4],[l0,l1]=LUCE[(v*3+floor(v/4))%4];cell(n,224,224,(k,w,h)=>{fill(k,muro,0,0,w,h);fill(k,col,10,30,w-20,h-30);for(const [X,Y,A,B]of R){const a=k.createLinearGradient(0,70,0,h);a.addColorStop(0,l0);a.addColorStop(1,l1);k.fillStyle=a;k.fillRect(X,Y,A,B);if(B<140)for(let i=0;i*22+20<A;i++){const H=16+(i*37+v*23)%42;k.fillStyle=['rgba(80,40,20,.55)','rgba(150,44,40,.6)','rgba(36,70,96,.6)','rgba(52,92,60,.6)'][(i+v)%4];if(v%3===1){k.beginPath();k.arc(X+16+i*22,Y+B-12,9,0,7);k.fill();k.fillRect(X+8+i*22,Y+B*.45,16,6)}else k.fillRect(X+8+i*22,Y+B-H,14,H)}else{k.fillStyle=col;k.fillRect(X+A/2-2,Y,5,B);k.fillRect(X,Y+B*.62,A,6)}}
  k.fillStyle=fg;k.font=(v%2?'italic bold':'bold')+' 25px Georgia, serif';k.textAlign='center';k.textBaseline='middle';k.fillText(txt,w/2,52,w-34)},
  k=>{k.fillStyle=['#a8692a','#8c7c5e','#9a5a2a','#6f8276'][(v*3+floor(v/4))%4];for(const r of R)k.fillRect(...r)})}
 NEG.forEach((n,i)=>negozio('n'+i,n,NC[i]));negozio('ngiallo','ALIMENTARI','#e2a91f','#f1d98f','#5a3208');negozio('nmoda','MODA','#2b2b30','#cfc9bd','#ffffff');negozio('nmoda1','SCARPE','#3a2430','#d8cdbd','#ffffff');negozio('nmoda2','PROFUMI','#22343c','#cfc9bd','#ffffff');negozio('nmoda3','GIOIELLI','#3b3420','#ddd2bb','#ffe9b0')
 cell('nane',448,112,(k,w,h)=>{fill(k,'#1f6a3c',0,0,w,h);k.strokeStyle='#e9e2bb';k.lineWidth=5;k.strokeRect(8,8,w-16,h-16);k.fillStyle='#fdf6d8';k.textAlign='center';k.textBaseline='middle';k.font='italic bold 44px Georgia, serif';k.fillText('Da Nane della Giulia',w/2,h*.42,w-40);k.font='bold 21px Georgia, serif';k.fillText('TRATTORIA',w/2,h*.78)})
 cell('gatta',448,112,(k,w,h)=>{fill(k,'#fbf7ee',0,0,w,h);k.fillStyle='#a3271f';k.textAlign='center';k.textBaseline='middle';k.font='bold 46px Georgia, serif';k.fillText('BAR GATTAMELATA',w/2,h*.52,w-30)})
 cell('bancaditalia',160,160,(k,w,h)=>{fill(k,'#8a4a2c',0,0,w,h);macchie(k,w,h,26,.12);k.strokeStyle='#5f2f1a';k.lineWidth=6;k.beginPath();k.arc(w/2,h/2,w*.42,0,7);k.stroke();k.fillStyle='#e0b48c';k.textAlign='center';k.textBaseline='middle';k.font='bold 27px Georgia, serif';k.fillText('BANCA',w/2,h*.40);k.fillText("D'ITALIA",w/2,h*.60)})
 cell('ottanta',112,112,(k,w,h)=>{fill(k,'#f7f3e8',0,0,w,h);k.strokeStyle='#24408c';k.lineWidth=9;k.strokeRect(9,9,w-18,h-18);k.fillStyle='#24408c';k.font='bold 64px Georgia, serif';k.textAlign='center';k.textBaseline='middle';k.fillText('80',w/2,h*.55)})
 // colonne tonde leggibili anche in ombra: chiare davanti, scure ai fianchi
 for(const [n,a,b]of[['pietratonda','#fbf4e4','#7d7468'],['marmotondo','#fbe3d6','#c39a8a']])cell(n,96,96,(k,w,h)=>{const q=k.createLinearGradient(w*.35,0,w,0);q.addColorStop(0,b);q.addColorStop(1,a);k.fillStyle=q;k.fillRect(0,0,w,h)})
 // --- tinte di intonaco 96x96
 for(const [n,col]of Object.entries(COLORI))cell(n,96,96,(k,w,h)=>{fill(k,col,0,0,w,h);if(!['nero','ferro','soffitto','fucsia'].includes(n))macchie(k,w,h,16,.045)})
 // --- ferri traforati (fondo trasparente): la stessa immagine, secondo materiale
 const buco=(n,w,h,f)=>{cell(n,w,h,(k,W,H)=>{k.clearRect(0,0,W,H);f(k,W,H)})}
 buco('ringhiera',256,128,(k,w,h)=>{k.strokeStyle=k.fillStyle='#17191e';k.fillRect(0,4,w,12);k.fillRect(0,h-16,w,12);k.lineWidth=7;for(let i=0;i<=8;i++)k.fillRect(i*w/8-4,8,8,h-16);k.lineWidth=6;for(let i=0;i<8;i++)for(const s of[0,1]){k.beginPath();k.arc((i+.5)*w/8,h*(.36+s*.3),11,0,7);k.stroke()}})
 buco('sbarre',256,128,(k,w,h)=>{k.fillStyle='#1c1f25';k.fillRect(0,4,w,12);k.fillRect(0,h-16,w,10);for(let i=0;i<=12;i++)k.fillRect(i*w/12-4,8,8,h-14)})
 buco('traforo',256,128,(k,w,h)=>{k.fillStyle='#e8dcc4';k.fillRect(0,0,w,h);k.globalCompositeOperation='destination-out';for(let i=0;i<8;i++)for(const [a,b,r]of[[.5,.5,12],[.22,.28,7],[.78,.28,7],[.22,.72,7],[.78,.72,7]]){k.beginPath();k.arc((i+a)*w/8,h*(.12+.76*b),r,0,7);k.fill()}k.globalCompositeOperation='source-over'})
 buco('cancellata',256,256,(k,w,h)=>{k.strokeStyle=k.fillStyle='#a9c6d6';k.fillRect(0,40,w,10);k.fillRect(0,h-34,w,12);k.fillRect(0,h*.55,w,8);for(let i=0;i<=10;i++)k.fillRect(i*w/10-4,14,8,h);k.lineWidth=6;for(let i=0;i<5;i++){k.beginPath();k.arc((i+.5)*w/5,h*.38,19,0,7);k.stroke()}})
 const tex=k=>{const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
 return{map:tex(c),emissiveMap:tex(e),R}
}

class Zuppa{ // triangoli raccolti: una mesh sola a casa
 constructor(R){this.R=R;this.v=[];this.u=[]}
 uv(n,a,b){const r=this.R[n];if(!r)throw Error('cella '+n);return[r[0]+r[2]*a,r[1]+r[3]*b]}
 quad(a,b,c,d,n,k=[0,0,1,1]){const A=this.uv(n,k[0],k[1]),B=this.uv(n,k[2],k[1]),C=this.uv(n,k[2],k[3]),D=this.uv(n,k[0],k[3]);this.v.push(...a,...b,...c,...a,...c,...d);this.u.push(...A,...B,...C,...A,...C,...D)}
 tri(a,b,c,n,A=[0,0],B=[1,0],C=[.5,1]){this.v.push(...a,...b,...c);this.u.push(...this.uv(n,...A),...this.uv(n,...B),...this.uv(n,...C))}
 mesh(mat,par,ombra=true){if(!this.v.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.v,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.computeVertexNormals();const m=new T.Mesh(g,mat);m.castShadow=ombra;m.receiveShadow=true;par.add(m);return m}
}
// Penna: disegna su un piano verticale. t = metri lungo il muro, y = altezza, o = sporgenza
export function penna(Z,F,p,tx,tz){
 const nx=-tz,nz=tx,at=(t,y,o=0)=>[p[0]+tx*t+nx*o,y,p[1]+tz*t+nz*o]
 const P={at,Z,F,
  rect(n,t0,t1,y0,y1,o=0,k){Z.quad(at(t0,y0,o),at(t1,y0,o),at(t1,y1,o),at(t0,y1,o),n,k)},
  muro(n,t0,t1,y0,y1,o=0,mt=3.4,my=3.2){if(MATTONI.has(n)){mt=min(mt,2.3);my=min(my,2.3)}const a=max(1,round((t1-t0)/mt)),b=max(1,round((y1-y0)/my));for(let i=0;i<a;i++)for(let j=0;j<b;j++)P.rect(n,t0+(t1-t0)*i/a,t0+(t1-t0)*(i+1)/a,y0+(y1-y0)*j/b,y0+(y1-y0)*(j+1)/b,o)},
  box(n,t0,t1,y0,y1,o0,o1){P.rect(n,t0,t1,y0,y1,o1);Z.quad(at(t0,y1,o1),at(t1,y1,o1),at(t1,y1,o0),at(t0,y1,o0),n);Z.quad(at(t0,y0,o0),at(t1,y0,o0),at(t1,y0,o1),at(t0,y0,o1),n);Z.quad(at(t0,y0,o0),at(t0,y0,o1),at(t0,y1,o1),at(t0,y1,o0),n);Z.quad(at(t1,y0,o1),at(t1,y0,o0),at(t1,y1,o0),at(t1,y1,o1),n)},
  // sagoma ad arco: rettangolo da y0 a ys, poi arco alto ry
  arcuato(n,c,w,y0,ys,ry,o,N=8){const A=[[c-w/2,y0],[c+w/2,y0]],H=ys+ry-y0;for(let i=0;i<=N;i++){const a=PI*i/N;A.push([c+cos(a)*w/2,ys+(P.punta?sqrt(max(0,1-(abs(cos(a))/2+.5)**2))/.866:sin(a))*ry])}const uv=q=>[(q[0]-c+w/2)/w,(q[1]-y0)/H];for(let i=1;i<A.length-1;i++)Z.tri(at(...A[0],o),at(...A[i],o),at(...A[i+1],o),n,uv(A[0]),uv(A[i]),uv(A[i+1]))},
  ghiera(n,c,w,ys,ry,s,o,N=8){for(let i=0;i<N;i++){const q=(a,k)=>[c+cos(a)*(w/2+k),ys+sin(a)*(ry+k)],a=PI*i/N,b=PI*(i+1)/N;Z.quad(at(...q(a,0),o),at(...q(a,s),o),at(...q(b,s),o),at(...q(b,0),o),n);Z.quad(at(...q(a,s),o),at(...q(a,s),0),at(...q(b,s),0),at(...q(b,s),o),n)}},
  tondo(n,c,y,r,o,N=16){for(let i=0;i<N;i++){const a=2*PI*i/N,b=2*PI*(i+1)/N;Z.tri(at(c,y,o),at(c+cos(a)*r,y+sin(a)*r,o),at(c+cos(b)*r,y+sin(b)*r,o),n,[.5,.5],[.5+cos(a)/2,.5+sin(a)/2],[.5+cos(b)/2,.5+sin(b)/2])}},
  colonna(n,t,o,y0,y1,r,N=8,r2=r*.86){for(let i=0;i<N;i++){const a=2*PI*i/N,b=2*PI*(i+1)/N;Z.quad(at(t+cos(a)*r,y0,o+sin(a)*r),at(t+cos(b)*r,y0,o+sin(b)*r),at(t+cos(b)*r2,y1,o+sin(b)*r2),at(t+cos(a)*r2,y1,o+sin(a)*r2),n,n.endsWith('tondo')||n.endsWith('tonda')?[(sin(a)+1)/2,.1,(sin(b)+1)/2,.9]:[.45,.1,.55,.9])}},
  ferro(n,t0,t1,y0,y1,o){const k=max(1,round((t1-t0)/2));for(let i=0;i<k;i++)F.quad(at(t0+(t1-t0)*i/k,y0,o),at(t0+(t1-t0)*(i+1)/k,y0,o),at(t0+(t1-t0)*(i+1)/k,y1,o),at(t0+(t1-t0)*i/k,y1,o),n)}}
 return P
}
// finestre: larghezza, altezza, arco, davanzale da terra piano
export const FIN={alta:[1.15,2.15,0,.55],media:[1.1,1.65,0,.85],quadra:[.95,.95,0,1.15],piccola:[.75,.6,0,.55],porta:[1.2,2.5,0,.08],arco:[1.15,2.1,.5,.6],gotico:[1.25,2.7,1.05,.45],arcogrande:[2.3,3.1,1,.7],moderna:[1.7,1.5,0,.9],nera:[1.35,1.35,0,1],striscia:[2.9,1.5,0,.9],trifora:[3,2,.5,.6],timpano:[1.2,2.2,0,.6]}
function finestra(P,tipo,c,y,o,rnd,notte){
 const [w,h,arc,dav]=FIN[tipo],y0=y+dav,{Z,at}=P,cor=o.cor===undefined?'pietra':o.cor,lit=rnd()<(notte?.42:.1),pane=o.grata||(['moderna','nera','striscia'].includes(tipo)?'vetrata':lit?'acceso':rnd()<.3?'tende':'vetro')
 if(tipo==='trifora'){const n=o.luci||3,q=w/n;P.rect(cor||'pietra',c-w/2-.15,c+w/2+.15,y0-.1,y0+h+.5,.05);for(let i=0;i<n;i++){const x=c-w/2+(i+.5)*q;P.arcuato(pane,x,q*.74,y0,y0+h-q*.37,q*.45,.09);if(i)P.colonna('bianco',x-q/2,.14,y0,y0+h-q*.4,.07,6)}P.box('pietra',c-w/2-.25,c+w/2+.25,y0-.2,y0-.05,0,.25);return}
 const ys=y0+h-(arc?w*arc:0),s=.16;P.punta=tipo==='gotico'
 if(cor){if(arc){P.arcuato(cor,c,w+2*s,y0-.05,ys,w*arc+s,.05)}else P.rect(cor,c-w/2-s,c+w/2+s,y0-.05,y0+h+s,.05)}
 if(arc)P.arcuato(pane,c,w,y0,ys,w*arc,.08);else P.rect(pane,c-w/2,c+w/2,y0,y0+h,.08)
 if(cor&&tipo!=='nera'){P.box(cor,c-w/2-.24,c+w/2+.24,y0-.15,y0,0,.2);if(!arc&&h>1.2)P.box(cor,c-w/2-.22,c+w/2+.22,y0+h+s,y0+h+s+.12,0,.2)}
 P.punta=false
 if(tipo==='timpano')for(const z of[.2])Z.tri(at(c-w/2-.35,y0+h+.3,z),at(c+w/2+.35,y0+h+.3,z),at(c,y0+h+.85,z),cor||'pietra')
 if(o.bugne)for(let i=0;i<6;i++)for(const j of[-1,1])P.box('bianco',c+j*(w/2+.22)-(i%2?.22:.30),c+j*(w/2+.22)+(i%2?.22:.30),y0+i*h/6,y0+(i+.86)*h/6,0,.13)
 if(o.per&&!o.grata){const chiusa=rnd()<(o.chiuse??.14),n='p_'+o.per,yh=arc?ys:y0+h
  for(const j of[-1,1])if(chiusa)P.rect(n,j<0?c-w/2:c+.02,j<0?c-.02:c+w/2,y0,yh,.12);else{const e=c+j*(w/2+.03),ap=rnd()<.35?.38:.07,k=w/2*(ap>.1?.8:.96);const a=at(e,y0,.09),b=at(e+j*k,y0,.09+ap),d=at(e+j*k,yh,.09+ap),f=at(e,yh,.09);Z.quad(a,b,d,f,n)}}
}
// balcone: lastra, mensole, ringhiera. tipo: ferro | bombato | pietra | griglia
function balcone(P,c,w,y,b){
 const t0=c-w/2,t1=c+w/2,D=b.d||.85,{F,Z,at}=P,f=b.t==='pietra'?'traforo':b.t==='sbarre'?'sbarre':'ringhiera'
 P.box('pietra',t0,t1,y-.16,y,0,D)
 for(let i=0,n=max(2,round(w/1.6));i<n;i++){const t=t0+.2+(w-.4)*i/(n-1);P.box('pietra',t-.11,t+.11,y-.42,y-.16,0,D*.75)}
 if(b.t==='griglia'){P.box('griglia',t0,t1,y,y+.95,D-.08,D);return}
 const H=b.t==='pietra'?.85:.98
 if(b.t==='bombato'){const k=max(1,round(w/2)),pr=[[0,D-.1],[.32,D+.2],[H,D-.08]];for(let i=0;i<k;i++)for(let r=0;r<2;r++){const a=t0+w*i/k,e=t0+w*(i+1)/k;F.quad(at(a,y+pr[r][0],pr[r][1]),at(e,y+pr[r][0],pr[r][1]),at(e,y+pr[r+1][0],pr[r+1][1]),at(a,y+pr[r+1][0],pr[r+1][1]),f,[0,pr[r][0]/H,1,pr[r+1][0]/H])}}
 else P.ferro(f,t0,t1,y,y+H,D-.05)
 for(const t of[t0,t1])F.quad(at(t,y,0),at(t,y,D-.05),at(t,y+H,D-.05),at(t,y+H,0),f,[0,0,.45,1])
 P.box(b.t==='pietra'?'pietra':'ferro',t0-.03,t1+.03,y+H,y+H+.06,D-.1,D)
 if(b.fiori){const k=max(2,round(w/.55));for(let i=0;i<k;i++){const t=t0+w*(i+.5)/k;P.box('siepe',t-.26,t+.26,y+.62,y+.95,D-.02,D+.26);for(const [a,h]of[[-.13,.98],[.12,.84],[0,.7]])P.box(b.fiori,t+a-.1,t+a+.1,y+h-.09,y+h+.09,D+.18,D+.33)}}
}
const VETRINE=['n0','n1','n2','n3','n4','n5','n6','n7']
// contenuto di una campata a terra (muro in fondo al portico o muro su strada)
function terra(P,cosa,c,bw,y0,o,rnd,H=3.4){
 const w=min(bw-.5,1.25),k=cosa
 if(k==='-')return
 if(k==='grata'||k==='rombi'){P.rect('pietra',c-w/2-.14,c+w/2+.14,y0+.85,y0+min(3.1,H-.2),o+.03);P.rect(k==='grata'?'ricci':'rombi',c-w/2,c+w/2,y0+.95,y0+min(3,H-.3),o+.06);return}
 if(k==='cancello'){const q=min(bw-.2,2.7);P.rect('pietra',c-q/2-.16,c+q/2+.16,y0,y0+min(3.45,H),o+.03);P.rect('cancello',c-q/2,c+q/2,y0,y0+min(3.3,H-.1),o+.07);return}
 if(k==='verde'||k==='legno'){const q=min(bw-.5,1.5);P.rect('pietra',c-q/2-.16,c+q/2+.16,y0,y0+2.95,o+.03);P.rect('porta'+k,c-q/2,c+q/2,y0,y0+2.8,o+.07);return}
 if(k==='portone'||k==='portoneverde'){const q=min(bw-.6,2.3),ys=y0+H*.62;P.arcuato('bugnatochiaro',c,q+.9,y0,ys,q/2+.45,o+.08);P.arcuato(k==='portone'?'portalegno':'portaverde',c,q,y0,ys,q/2,o+.13);P.ghiera('pietra',c,q,ys,q/2,.45,o+.22);return}
 if(k==='arcomattone'){const q=min(bw-.5,2.6);P.arcuato('scuro',c,q,y0,y0+1.9,q/2,o+.06);P.ghiera('mrosso',c,q,y0+1.9,q/2,.4,o+.14);return}
 if(k==='portoncino'){P.arcuato('pietra',c,1.6,y0,y0+2.1,.8,o+.04);P.arcuato('portalegno',c,1.25,y0,y0+2.1,.62,o+.08);return}
 const q=min(bw-.12,3.2);P.rect(k==='negozio'?VETRINE[floor(rnd()*8)]:k==='nmoda'?['nmoda','nmoda1','nmoda2','nmoda3'][floor(rnd()*4)]:k,c-q/2,c+q/2,y0,y0+min(3.5,H),o+.05)
}

export function createFacciate({world,segments,phys,mood,lightmap,scheda}){
 const notte=mood==='twilight',A=atlante(notte?'#ffb050':'#5a3a18')
 const muri=phys('facciate',{map:A.map,emissive:new T.Color(0xffffff),emissiveMap:A.emissiveMap,emissiveIntensity:notte?1:.35,roughness:.84,metalness:0,clearcoat:0,envMapIntensity:.72,side:T.DoubleSide})
 const ferri=phys('ferri',{map:A.map,alphaTest:.5,roughness:.5,metalness:.2,clearcoat:0,envMapIntensity:.8,side:T.DoubleSide})
 // in ombra le case tengono il loro colore: un po' di luce calda rimbalzata dalla strada
 for(const m of[muri,ferri]){m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`outgoingLight+=diffuseColor.rgb*${notte?'vec3(.98,.97,.95)*.36':'vec3(1.,.90,.74)*.30'};\n#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'facciate'+notte}
 lightmap?.(muri);lightmap?.(ferri)
 const zuppa=()=>[new Zuppa(A.R),new Zuppa(A.R)],posa=([Z,F],par=world)=>{Z.mesh(muri,par);F.mesh(ferri,par)}
 const build=(b,far)=>{
  const [id,,poly]=b;let cs=segments[0],cd=1e9;const cx=poly.reduce((a,p)=>a+p[0],0)/poly.length,cz=poly.reduce((a,p)=>a+p[1],0)/poly.length
  // lato del poligono piu' vicino alla strada = fronte
  let main=-1,mb=1e9;const L=[]
  for(let i=1;i<poly.length;i++){const p=poly[i-1],q=poly[i],dx=q[0]-p[0],dz=q[1]-p[1],len=hypot(dx,dz);if(len<.3){L.push(null);continue}
   const mx=p[0]+dx/2,mz=p[1]+dz/2;let dd=1e9,sg=null;for(const o of segments){const d=(o.x-mx)**2+(o.z-mz)**2;if(d<dd){dd=d;sg=o}}dd=sqrt(dd)
   const face=(-dz*(sg.x-mx)+dx*(sg.z-mz))/len/dd,near=!far&&dd<(id>=7000001?80:48)&&face>.4;L.push({p,len,tx:dx/len,tz:dz/len,dd,sg,near});if(dd<cd){cd=dd;cs=sg}
   if(near){const v=dd-min(len,24)*.45;if(v<mb){mb=v;main=i-1}}}
  const lato=(cx-cs.x)*cos(cs.a)+(cz-cs.z)*sin(cs.a)>0?1:-1
  let seme=(id*48271)%2147483647;const rnd=()=>(seme=(seme*16807)%2147483647)/2147483647;for(let i=0;i<5;i++)rnd()
  const sp=scheda(b,cs.s,lato,rnd,cd),g=sp.g,ZF=zuppa(),[Z,F]=ZF,gh=g.h,tetto=gh+sp.p.reduce((a,f)=>a+f.h,0)
  let alto=poly;if(sp.arretra&&main>=0){const l=L[main],r=sp.arretra;alto=poly.map(q=>[...q]);const sposta=i=>{alto[i]=[poly[i][0]+l.tz*r,poly[i][1]-l.tx*r]};sposta(main);sposta(main+1);if(main===0)alto[poly.length-1]=alto[0];if(main+1===poly.length-1)alto[0]=alto[main+1]}
  build.pianta=alto
  if(sp.giro)for(const l of L)if(l&&l.dd<80)l.near=true // finestre vere su tutti i lati
  L.forEach((l,i)=>{if(!l)return
   const {p,len,tx,tz}=l,P=penna(Z,F,p,tx,tz),hero=i===main,near=l.near&&len>2.4,n=max(1,round(len/(sp.passo||3.4))),bw=len/n,rev=tx*sin(l.sg.a)-tz*cos(l.sg.a)<0,ord=j=>rev?n-1-j:j
   let y=gh;const PT=P,arr=hero&&sp.arretra||0
   {const A=alto[i],E=alto[i+1],len1=hypot(E[0]-A[0],E[1]-A[1]);if(arr)Z.quad(PT.at(0,gh+.05,.35),PT.at(len,gh+.05,.35),PT.at(len,gh+1.3,-arr),PT.at(0,gh+1.3,-arr),'coppi')
   if(len1>.3){const P=alto===poly?PT:penna(Z,F,A,(E[0]-A[0])/len1,(E[1]-A[1])/len1),len=len1,bw=len/n
   // piani alti
   for(let f=0;f<sp.p.length;f++){const q=sp.p[f],m=q.w||sp.w;P.muro(m,0,len,y,y+q.h,0,bw,q.h)
    if(near){
     for(let j=0;j<n;j++){const k=ord(j),c=(j+.5)*bw,t=q.solo&&hero?(q.solo.includes(k)?q.f:null):Array.isArray(q.f)?q.f[k%q.f.length]:q.f;if(!t||t==='-')continue;if(FIN[t][0]>bw-.25&&t!=='striscia'){if(bw>1.6)finestra(P,'media',c,y,q,rnd,notte);continue}
      const dx=q.sfasa?(rnd()-.5)*bw*.35:0;finestra(P,t,c+dx,y+(q.sfasa?(rnd()-.4)*.7:0),{per:sp.per,chiuse:sp.chiuse,...q},rnd,notte)}
     if(hero||q.balt)for(const B of q.balc||[]){const a=max(0,B.da),e=min(n-1,B.a??B.da);if(a>e)continue;const u=rev?n-1-e:a,z=rev?n-a:e+1;balcone(P,(u+z)/2*bw,(z-u)*bw-(B.m??.5),y+.05,B)}
     if(q.fascia!==0)P.box(q.fascia||'pietra',0,len,y-.09,y+.09,0,.12)
    }else if(l.dd<(id>=7000001?140:62)&&len>4&&!sp.cieco){const t=(Array.isArray(q.f)?q.f[0]:q.f)||'media';if(FIN[t]&&t!=='-'){const [w,h,,d]=FIN[t];for(let j=0;j<n;j+=1){const c=(j+.5)*bw;P.rect(rnd()<(notte?.4:.08)?'acceso':'vetro',c-w/2,c+w/2,y+d,y+d+h,.04);if(sp.per)for(const s of[-1,1])P.rect('p_'+sp.per,c+s*w/2,c+s*w,y+d,y+d+h,.07)}}}
    y+=q.h}}}
   // piano terra
   const m=g.w||sp.w,D=g.d||2.6
   if(!near){P.muro(m,0,len,-.2,gh,0,bw,gh+.2)}
   else if(g.t==='portico'){
    const col=g.sost==='colonna',cm=g.cm||'grigio',pw=col?(g.rc||.27)+.03:(g.pw||.34),rx=bw/2-pw,basso=g.arco==='basso',arch=g.arco==='architrave',ry=arch?0:g.imposta?gh-(g.sopra||.42)-g.imposta:min(basso?rx*(g.rib||.42):rx,gh-1.9),sp0=g.imposta||max(1.5,gh-ry-(g.sopra||.42)),am=g.am||m
    for(let j=0;j<n;j++){const c=(j+.5)*bw,k=ord(j),N=10,Q=[];for(let a=0;a<=N;a++){const w=PI-PI*a/N;Q.push([c+cos(w)*rx,sp0+sin(w)*ry])}
     P.rect(m,j*bw,c-rx,sp0,gh);P.rect(m,c+rx,(j+1)*bw,sp0,gh)
     if(!col){P.rect(g.pm||m,j*bw,c-rx,-.2,sp0);P.rect(g.pm||m,c+rx,(j+1)*bw,-.2,sp0);for(const s of[-1,1])Z.quad(P.at(c+s*rx,-.2),P.at(c+s*rx,-.2,-.5),P.at(c+s*rx,sp0,-.5),P.at(c+s*rx,sp0),g.pm||m)}
     if(arch){P.rect(m,c-rx,c+rx,sp0,gh);Z.quad(P.at(c-rx,sp0),P.at(c+rx,sp0),P.at(c+rx,sp0,-.5),P.at(c-rx,sp0,-.5),m)}
     else for(let a=0;a<N;a++){const [t0,y0]=Q[a],[t1,y1]=Q[a+1];P.Z.quad(P.at(t0,y0),P.at(t1,y1),P.at(t1,gh),P.at(t0,gh),m,[a/N,y0/gh,(a+1)/N,1]);Z.quad(P.at(t0,y0),P.at(t0,y0,-.5),P.at(t1,y1,-.5),P.at(t1,y1),am)}
     if(!arch)P.ghiera(g.gh||'pietra',c,rx*2,sp0,ry,g.am?.36:.17,.05,N)
     terra(P,(g.int||['negozio','negozio','portoncino','grata'])[g.int?k%g.int.length:floor(rnd()*4)],c,bw,-.05,-D,rnd,gh-.7)
     if(col&&j>0){P.colonna(cm,j*bw,-.25,-.1,sp0-.28,g.rc||.27,/t[oa]nd[oa]$/.test(cm)||g.rc>.3?14:8);P.box(cm,j*bw-(g.rc>.3?.5:.34),j*bw+(g.rc>.3?.5:.34),sp0-.28,sp0,-.7,g.rc>.3?.2:.06);P.box(cm,j*bw-.33,j*bw+.33,-.1,.18,-.55,.06)}
     else if(!col)P.box('pietra',j*bw-pw-.04,j*bw+pw+.04,sp0-.12,sp0+.06,0,.08)}
    if(col)for(const t of[.3,len-.3]){P.colonna(cm,t,-.25,-.1,sp0-.28,g.rc||.27,g.rc>.3?14:8);P.box(cm,t-.3,t+.3,sp0-.28,sp0,-.55,.06)}
    if(g.muretto)P.box('bianco',0,len,-.1,g.muretto,-.55,.05);P.muro(g.fw||m,0,len,-.2,gh-.2,-D,bw,gh);for(const t of[0,len])Z.quad(P.at(t,-.2,-.45),P.at(t,-.2,-D),P.at(t,gh,-D),P.at(t,gh,-.45),m)
    Z.quad(P.at(0,gh-.22,-.4),P.at(len,gh-.22,-.4),P.at(len,gh-.22,-D),P.at(0,gh-.22,-D),'soffitto');if(g.sof)for(let j=0;j<n;j++)Z.quad(P.at(j*bw,gh-.24,-.4),P.at((j+1)*bw,gh-.24,-.4),P.at((j+1)*bw,gh-.24,-D),P.at(j*bw,gh-.24,-D),g.sof);if(g.cornice)P.box(g.cornice,-.1,len+.1,gh-.3,gh+.05,0,.3);Z.quad(P.at(0,.02,.05),P.at(len,.02,.05),P.at(len,.02,-D),P.at(0,.02,-D),'marciapiede')
   }else if(g.t==='pilotis'){ // moderno: piano terra rientrante
    P.muro(g.fw||'vetrata',0,len,-.2,gh,-D,3,gh);Z.quad(P.at(0,gh,0),P.at(len,gh,0),P.at(len,gh,-D),P.at(0,gh,-D),'soffitto');Z.quad(P.at(0,.02,.05),P.at(len,.02,.05),P.at(len,.02,-D),P.at(0,.02,-D),'marciapiede');if(hero)for(let j=0;j<(g.pil||n);j++)P.colonna('cemento',(j+.5)*len/(g.pil||n),-.6,-.1,gh,g.r||.35,12,g.r||.35)
   }else{P.muro(m,0,len,-.2,gh,0,bw,gh+.2);for(let j=0;j<n;j++){const k=ord(j);terra(P,(g.int||['grata','portoncino','grata'])[k%(g.int||[1,1,1]).length],(j+.5)*bw,bw,-.05,0,rnd,gh-.3)}if(g.zoc)P.box(g.zoc,0,len,-.1,g.zh||.9,0,.07)}
   // gronda, spigoli, merli, pluviale
   if(near){const G=sp.gronda??.45,PB=P;{const P=arr?penna(Z,F,alto[i],tx,tz):PB;if(!sp.merli){P.box(sp.cg||'pietra',0,len,tetto-.22,tetto,0,G*.6);P.box('coppi',-.1,len+.1,tetto,tetto+.13,-.2,G)}}
    if(sp.merli)for(let t=.15,k=0;t<len-.8;t+=1.55,k++){P.box(sp.w,t,t+.95,tetto,tetto+1.25,-.5,.12);Z.tri(P.at(t,tetto+1.25,.12),P.at(t+.95,tetto+1.25,.12),P.at(t+.475,tetto+1.7,.12),sp.w)}
    if(sp.merli)P.box('pietra',0,len,tetto-.25,tetto,0,.3)
    if(sp.spigoli)for(const t of[0,len-.7])for(let q=0;q<tetto-.3;q+=.62)P.box(sp.spigoli,t+(floor(q/.62)%2?.12:0),t+(floor(q/.62)%2?.58:.7),q,q+.54,0,.1)
    if(sp.lesene)for(let j=0;j<=n;j++)P.box(sp.lesene,max(0,j*bw-.3),min(len,j*bw+.3),gh,tetto-.25,0,.16)
    if(!sp.nudo)P.box('scuro',len-.2,len-.1,gh*.6,tetto-.1,.05,.15)
    if(hero&&!sp.nudo&&len>5&&(sp.lampione??id%3===0)){const c=round(n/2)*bw,y=gh-.05,at=P.at;P.box('ferro',c-.03,c+.03,y+.25,y+.32,0,1.05);P.box('ferro',c-.03,c+.03,y-.25,y+.25,0,.07);P.box('ferro',c-.17,c+.17,y+.08,y+.14,.86,1.2);P.box('acceso',c-.13,c+.13,y-.38,y+.08,.9,1.16);P.box('ferro',c-.09,c+.09,y-.46,y-.38,.94,1.12)}
    if(hero)sp.extra?.(P,{len,n,bw,gh,tetto,ord,rev,c:j=>(rev?n-1-j+.5:j+.5)*bw,finestra,balcone,terra,rnd,notte})}
  })
  posa(ZF);build.tetto=sp.tetto;return tetto
 }
 build.mats=[muri,ferri];build.zuppa=zuppa;build.posa=posa
 return build
}
