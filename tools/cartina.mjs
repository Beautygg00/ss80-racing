// node tools/cartina.mjs -> cartina illustrata di Padova per la scelta della mappa: public/cartina.webp + public/cartina.js (posizione in metri ed etichette).
// Usa tutti i dati OpenStreetMap in geo/osm*.json, senza rete. Per allargare la citta' basta aggiungere un altro file li' e rilanciarlo.
import fs from 'node:fs'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('/Users/geremia/Desktop/JobSearch/toy-planet/node_modules/playwright')
const PX=2,PAD=30,r1=v=>Math.round(v*10)/10
const nodes=new Map(),ways=new Map(),rels=new Map(),trees=[]
for(const f of fs.readdirSync('geo').filter(f=>/^osm.*\.json$/.test(f)))for(const e of JSON.parse(fs.readFileSync('geo/'+f)).elements){
 if(e.type==='node'){nodes.set(e.id,[r1((e.lon-11.876)*78300),r1((45.3985-e.lat)*111135)]);if(e.tags?.natural==='tree')trees.push(e.id)}
 else (e.type==='way'?ways:rels).set(e.id,e)}
const pts=w=>w.nodes.map(i=>nodes.get(i)).filter(Boolean)
const city=JSON.parse(fs.readFileSync('public/padova.json'))
const out={build:[],road:[],area:[],green:[],water:[],canal:[],trees:[...new Set(trees)].map(i=>nodes.get(i)),city:{island:city.island,water:city.water,grass:city.grass,statues:city.statues,trees:city.trees}}
const H=(t,id)=>+t.height||(+t['building:levels']||2+id%3)*3.4+1,seen=new Set()
const kind=t=>/church|basilica|cathedral|chapel/.test(t.building)||t.amenity==='place_of_worship'?1:0
function join(list){const L=list.map(w=>pts(w)).filter(p=>p.length>1),R=[],same=(a,b)=>a[0]===b[0]&&a[1]===b[1]
 while(L.length){let c=L.pop().slice(),go=true;while(go&&!same(c[0],c.at(-1))){go=false;for(let i=0;i<L.length;i++){let p=L[i];if(same(p.at(-1),c.at(-1)))p=p.slice().reverse();if(same(p[0],c.at(-1))){c.push(...p.slice(1));L.splice(i,1);go=true;break}}}
  if(c.length>3)R.push(c)}return R}
for(const r of rels.values()){const t=r.tags||{};if(t.type!=='multipolygon')continue
 const m=k=>r.members.filter(x=>x.type==='way'&&(k==='inner')===(x.role==='inner')).map(x=>ways.get(x.ref)).filter(Boolean),rings=[...join(m('outer')),...join(m('inner'))];if(!rings.length)continue
 if(t.building){out.build.push({p:rings,h:H(t,r.id),k:kind(t),n:t.name});for(const w of m('outer'))seen.add(w.id)}
 else if(t.natural==='water')out.water.push(rings);else if(/park|garden/.test(t.leisure))out.green.push(rings)}
for(const w of ways.values()){const t=w.tags||{},p=pts(w);if(p.length<2)continue;const closed=w.nodes[0]===w.nodes.at(-1)&&p.length>3
 if(t.building){if(closed&&!seen.has(w.id)&&t.building!=='roof'){seen.add(w.id);out.build.push({p:[p],h:t.building==='hut'?3:H(t,w.id),k:kind(t),n:t.name})}}
 else if(closed&&(/park|garden|pitch|playground/.test(t.leisure)||/grass|meadow|forest|village_green/.test(t.landuse)))out.green.push([p])
 else if(closed&&t.natural==='water')out.water.push([p])
 else if(t.waterway&&!t.tunnel&&/canal|river|stream/.test(t.waterway))out.canal.push(p)
 else if(t.highway&&!t.tunnel&&t.indoor!=='yes'&&!/corridor|proposed|construction|steps/.test(t.highway)){if(closed&&t.area==='yes')out.area.push(p);else out.road.push([p,/primary|secondary|tertiary|trunk/.test(t.highway)?2:/residential|unclassified|living|pedestrian/.test(t.highway)?1:0])}}
for(const b of city.buildings)if(!seen.has(b[0])&&!rels.has(b[0]))out.build.push({p:[b[2]],h:b[1]*.6,k:0})
// confini: dove ci sono davvero palazzi
const xs=out.build.map(b=>b.p[0][0][0]).sort((a,b)=>a-b),zs=out.build.map(b=>b.p[0][0][1]).sort((a,b)=>a-b),n=xs.length
const x0=xs[n*.004|0]-PAD,x1=xs[n*.996|0]+PAD,z0=zs[n*.004|0]-PAD,z1=zs[n*.996|0]+PAD,w=Math.round(x1-x0),h=Math.round(z1-z0)
const mid=p=>{let x=0,z=0;for(const q of p){x+=q[0];z+=q[1]}return [Math.round(x/p.length),Math.round(z/p.length)]},find=(re,o)=>{const b=o.find(b=>re.test(b.n||''));return b&&mid(b.p[0])}
const labels=[['PRATO DELLA VALLE',city.islandCenter.map(Math.round)],['IL SANTO',[Math.round(city.santo.cx),Math.round(city.santo.cz)]],['SANTA GIUSTINA',find(/Santa Giustina/,out.build)],['ORTO BOTANICO',[Math.round(city.orto.cx),Math.round(city.orto.cz)]],['PALAZZO DELLA RAGIONE',find(/della Ragione/,out.build)],['SS80',city.ss80Pos.map(Math.round),1]].filter(l=>l[1])
fs.writeFileSync('public/cartina.js','// generato da tools/cartina.mjs: angolo e misure della cartina in metri del gioco, luoghi da scrivere sopra\nexport const CARTINA='+JSON.stringify({x0:Math.round(x0),z0:Math.round(z0),w,h,labels})+'\n')
const b=await chromium.launch({channel:'chrome'}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',e=>console.log(e.text()))
const url=await p.evaluate(({D,x0,z0,w,h,PX,santo,orto})=>{
 const c=document.createElement('canvas');c.width=w*PX;c.height=h*PX;const g=c.getContext('2d');let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647
 g.fillStyle='#efd3a2';g.fillRect(0,0,c.width,c.height);g.scale(PX,PX);g.translate(-x0,-z0);g.lineJoin=g.lineCap='round'
 const path=(R,dy=0,dx=0)=>{const q=new Path2D();for(const r of R){r.forEach(([x,z],i)=>i?q.lineTo(x+dx,z+dy):q.moveTo(x+dx,z+dy));q.closePath()}return q},line=p=>{const q=new Path2D();p.forEach(([x,z],i)=>i?q.lineTo(x,z):q.moveTo(x,z));return q}
 const area=r=>{let a=0;for(let i=0,j=r.length-1;i<r.length;j=i++)a+=r[j][0]*r[i][1]-r[i][0]*r[j][1];return Math.abs(a/2)}
 const st=(q,k,l)=>{g.strokeStyle=k;g.lineWidth=l;g.stroke(q)},inside=(q,x,z)=>{g.save();g.setTransform(1,0,0,1,0,0);const v=g.isPointInPath(q,x,z,'evenodd');g.restore();return v}
 // verde
 const G=[...D.green,...D.city.grass.map(p=>[p]),[orto]],T=[...D.trees,...D.city.trees]
 for(const R of G){const q=path(R);st(q,'#5fae3f',2.4);g.fillStyle='#93d45c';g.fill(q,'evenodd');const r=R[0],xs=r.map(p=>p[0]),zs=r.map(p=>p[1]),a=Math.min(...xs),b=Math.max(...xs),d=Math.min(...zs),e=Math.max(...zs),m=Math.min(60,area(r)/170);for(let i=0;i<m;i++){const x=a+rnd()*(b-a),z=d+rnd()*(e-d);if(inside(q,x,z))T.push([x,z])}}
 // strade
 const W=[3,7,10.5],C=['#fbeac8','#fff8e6','#ffe08a']
 for(const p of D.area)st(line([...p,p[0]]),'#d8b27a',2.2);for(const k of [0,1,2])for(const [p,t] of D.road)if(t===k)st(line(p),'#d3ab72',W[k]+2.2)
 g.fillStyle='#fff3d8';for(const p of D.area)g.fill(path([p]));for(const k of [0,1,2])for(const [p,t] of D.road)if(t===k)st(line(p),C[k],W[k])
 // acqua
 const wat=[...D.water.map(R=>path(R)),path([D.city.water])],can=D.canal.map(line)
 for(const q of can)st(q,'#fff6dc',14);for(const q of wat)st(q,'#fff6dc',4);for(const q of can)st(q,'#1fa9d6',10.5);for(const q of can)st(q,'#3fcbec',7.5)
 for(const q of wat){g.fillStyle='#3fcbec';g.fill(q,'evenodd');st(q,'#1fa9d6',1.2)}
 {const q=path([D.city.island]);st(q,'#fff6dc',3);g.fillStyle='#93d45c';g.fill(q);for(const [p] of [])0}
 for(const [p,t] of D.road)if(t===2)st(line(p),C[2],W[2]) // ponti
 {const xs=D.city.island.map(p=>p[0]),zs=D.city.island.map(p=>p[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cz=(Math.min(...zs)+Math.max(...zs))/2,rx=Math.max(...xs)-cx,rz=Math.max(...zs)-cz
  st(line([[cx-rx*.93,cz],[cx+rx*.93,cz]]),'#fff3d8',6);st(line([[cx,cz-rz*.93],[cx,cz+rz*.93]]),'#fff3d8',6);g.fillStyle='#fff3d8';g.beginPath();g.arc(cx,cz,15,0,7);g.fill();g.fillStyle='#3fcbec';g.beginPath();g.arc(cx,cz,6,0,7);g.fill()
  for(const [x,z] of D.city.statues){g.fillStyle='#0003';g.fillRect(x-.5,z-.5,4,2);g.fillStyle='#fff';g.fillRect(x-1.2,z-4.5,2.4,5)}}
 // ombre e palazzi, da nord a sud: visti dall'alto e un po' da sud
 const K=.72;g.fillStyle='rgba(70,35,90,.24)';for(const b of D.build)g.fill(path(b.p,b.h*.28,b.h*.62),'evenodd')
 const roof=['#e8794f','#dd6a45','#ef8d60','#d9603f','#f29e6e','#e2835c'],wall=['#ffe2a8','#ffd08c','#ffc9a0','#fff0cf','#f8c27c']
 const items=[...D.build.map(b=>({z:Math.max(...b.p[0].map(p=>p[1])),b})),...T.map(t=>({z:t[1],t}))].sort((a,b)=>a.z-b.z)
 const dome=(x,z,r,k='#8fa9c4')=>{const q=g.createRadialGradient(x-r*.35,z-r*.45,r*.1,x,z,r);q.addColorStop(0,'#eef6ff');q.addColorStop(.45,k);q.addColorStop(1,'#546c92');g.fillStyle=q;g.beginPath();g.arc(x,z,r,0,7);g.fill();st(new Path2D(`M${x} ${z-r}v${-r*.5}`),'#ffd60a',1.4)}
 const big=re=>D.build.filter(b=>re.test(b.n||'')).sort((a,b)=>area(b.p[0])-area(a.p[0]))[0],SANT=big(/sant'Antonio Di Padova/i),GIUS=big(/Santa Giustina/)
 items.forEach((o,i)=>{
  if(o.t){const [x,z]=o.t,r=3+rnd()*1.7;g.fillStyle='rgba(70,35,90,.22)';g.beginPath();g.ellipse(x+3,z+1.5,r*1.1,r*.7,0,0,7);g.fill();for(const [d,k,s] of [[0,'#2f8f45',1],[.8,'#4fb654',.8],[1.7,'#8bdc6a',.42]]){g.fillStyle=k;g.beginPath();g.arc(x-d*.5,z-r*.8-d,r*s,0,7);g.fill()}return}
  const {b}=o,up=b.h*K,sant=b===SANT,gius=b===GIUS,rag=/della Ragione/.test(b.n||'')
  const w=b.k?'#fff1d6':wall[i*7%wall.length];for(const r of b.p)for(let j=1;j<r.length;j++){const [ax,az]=r[j-1],[bx,bz]=r[j],l=Math.hypot(bx-ax,bz-az)||1,s=Math.abs(bz-az)/l;g.fillStyle=`color-mix(in srgb,${w},#8a4a63 ${Math.round(14+s*34)}%)`;g.strokeStyle=g.fillStyle;g.lineWidth=.3;const q=new Path2D(`M${ax} ${az}L${bx} ${bz}L${bx} ${bz-up}L${ax} ${az-up}Z`);g.fill(q);g.stroke(q)
   if(l>7&&up>5)for(let f=0;f<Math.floor(up/3.4);f++)for(let e=2.4;e<l-1.5;e+=3.6){const x=ax+(bx-ax)*e/l,z=az+(bz-az)*e/l;g.fillStyle='rgba(92,48,84,.5)';g.fillRect(x-.55,z-2.7-f*3.1,1.1,1.6)}}
  const top=path(b.p,-up),base=rag?'#5fa79a':b.k?'#d9845f':roof[i*13%roof.length];g.fillStyle=base;g.fill(top,'evenodd')
  // falde: mezza copertura in ombra lungo il lato piu' lungo
  const r=b.p[0];let L=0,an=0,mx=0,mz=0;for(let j=1;j<r.length;j++){const dx=r[j][0]-r[j-1][0],dz=r[j][1]-r[j-1][1],l=Math.hypot(dx,dz);if(l>L){L=l;an=Math.atan2(dz,dx)}mx+=r[j][0];mz+=r[j][1]}mx/=r.length-1;mz/=r.length-1;if(Math.cos(an)<0)an+=Math.PI
  g.save();g.clip(top,'evenodd');g.translate(mx,mz-up);g.rotate(an);g.fillStyle='rgba(120,30,50,.2)';g.fillRect(-500,0,1000,500);g.strokeStyle='rgba(255,240,205,.75)';g.lineWidth=.9;g.beginPath();g.moveTo(-500,0);g.lineTo(500,0);g.stroke();g.restore()
  st(top,'rgba(116,44,48,.75)',.7)
  if(sant){const [x,z]=santo;for(const [dx,dz,s] of [[-34,4,9],[-17,-2,10],[2,-8,13],[0,-28,9],[6,12,9],[22,-14,10],[38,-20,8]])dome(x+dx,z+dz-up,s)}
  if(gius)for(const [dx,dz,s] of [[0,0,13],[-20,2,9],[20,-3,9],[0,-20,9],[2,18,9]])dome(mx+dx,mz+dz-up,s)
 })
 // nuvole tutto attorno: nascondono i bordi e gli angoli senza dati
 const X0=x0,Z0=z0;g.globalCompositeOperation='source-over';const puff=(x,z,r)=>{for(const [d,k] of [[r*.13,'rgba(150,190,235,.55)'],[0,'#ffffff']]){g.fillStyle=k;g.beginPath();g.arc(x,z+d,r,0,7);g.fill()}}
 const cl=[];for(let t=0;t<1;t+=.0042){const P=2*(w+h),d=t*P;let x,z;if(d<w){x=d;z=0}else if(d<w+h){x=w;z=d-w}else if(d<2*w+h){x=2*w+h-d;z=h}else{x=0;z=P-d}cl.push([x+X0+(rnd()-.5)*46,z+Z0+(rnd()-.5)*46,34+rnd()*34])}
 const has=new Set();for(const b of D.build){const [x,z]=b.p[0][0];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)has.add(((x-X0)/60+i|0)+','+((z-Z0)/60+j|0))}
 for(let i=0;i*60<w;i++)for(let j=0;j*60<h;j++)if(!has.has(i+','+j)&&(i*60<w*.25||i*60>w*.8)&&(j*60<h*.3||j*60>h*.8))for(let n=0;n<4;n++)cl.push([X0+i*60+rnd()*60,Z0+j*60+rnd()*60,38+rnd()*20])
 cl.sort((a,b)=>a[1]-b[1]);for(const q of cl)puff(...q);for(const [x,z,r] of cl){g.fillStyle='#fff';g.beginPath();g.arc(x,z-r*.1,r*.86,0,7);g.fill()}
 console.log('palazzi',D.build.length,'strade',D.road.length,'px',c.width,c.height)
 const k=1290/c.width,q=document.createElement('canvas');q.width=1290;q.height=Math.round(c.height*k);const g2=q.getContext('2d');g2.imageSmoothingQuality='high';g2.drawImage(c,0,0,q.width,q.height)
 return [c.toDataURL('image/webp',.8),q.toDataURL('image/webp',.74)] // la seconda e' per il telefono
},{D:out,x0:Math.round(x0),z0:Math.round(z0),w,h,PX,santo:[city.santo.cx,city.santo.cz],orto:city.orto.poly})
url.forEach((u,i)=>fs.writeFileSync(i?'public/cartina-s.webp':'public/cartina.webp',Buffer.from(u.split(',')[1],'base64')));await b.close();console.log('cartina.webp',Math.round(fs.statSync('public/cartina.webp').size/1024)+' KB',labels.map(l=>l.join(' ')).join(' | '),x0,z0,w,h)
