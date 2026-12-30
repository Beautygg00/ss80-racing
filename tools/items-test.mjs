// node tools/items-test.mjs : regole oggetti senza grafica, anche a due computer con ritardo
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {hurt,giveBoost,interact} from '../public/drive.js'
import {createLogic,weights,pick,layout,KINDS,POOL,SPECIALS} from '../public/items-logic.js'
const {sin,cos,PI}=Math
// pista finta: rettilineo-curva-rettilineo-curva (stadio)
const S=160,C=PI*30,LL=2*S+2*C
const pose=(s,d=0)=>{s=((s%LL)+LL)%LL;let x,z,a
 if(s<S){x=0;z=-s;a=0}else if(s<S+C){const t=(s-S)/30;x=30-30*cos(t);z=-S-30*sin(t);a=t}
 else if(s<2*S+C){x=60;z=-S+(s-S-C);a=PI}else{const t=(s-2*S-C)/30;x=30+30*cos(t);z=30*sin(t);a=PI+t}
 return {x:x+d*cos(a),z:z+d*sin(a),a,w:5}}
const track={L:LL,pose,pads:[[60,1],[240,-1]],ramps:[[120,0,3,4,1]],heightAt:()=>0}
const items=['token','soldi','falce','crollo','flash','mozzarella','sguardo','nebbia','gocce','cimelio']
const kart=(slot,s,d=0)=>({slot,racer:{item:items[slot]},s,d,v:20,y:0,coins:5,star:0,ghost:0,blind:0,shrink:0,spin:0,launch:0,stun:0,boost:0,safe:0,events:[],drift:{},item:null,...pose(s,d)})
const act={hurt,giveBoost}
function world(n=8,own=()=>true,wire=()=>{},seed=7){
 const karts=Array.from({length:n},(_,i)=>kart(i,200-i*6,(i%3-1)*1.5)),log=[],hits=[]
 let r=seed;const rand=()=>(r=r*16807%2147483647)/2147483647
 const hooks={owns:own,send:e=>{const j=JSON.stringify(e);assert(j.length<400,'messaggio troppo lungo');wire(JSON.parse(j))},onHit:(v,k)=>hits.push([v.slot,k]),rank:c=>1+karts.filter(o=>o.s>c.s).length}
 const g=createLogic({track,karts,hooks,act,emit:(n,d)=>log.push([n,d]),rand})
 const step=(t,move=true)=>{for(let q=0;q<t;q+=1/60){for(const c of karts){for(const k of ['star','ghost','blind','shrink','spin','launch','boost','safe'])c[k]=Math.max(0,c[k]-1/60)
  if(move&&hooks.owns(c)){c.s+=c.v/60*(c.spin>0||c.launch>0?.2:1);const p=pose(c.s,c.d);c.x=p.x;c.z=p.z;c.a=p.a}}g.update(1/60)}}
 return {karts,g,log,hits,step,hooks}
}
let n=0;const test=(name,f)=>{f();n++;console.log('ok',name)}
test('probabilita',()=>{
 const first=weights(1,8),last=weights(8,8);assert(first.rossa===0&&first.tram===0&&last.monete===0&&last.pizza>first.pizza&&last.tram>0)
 for(let p=1;p<=8;p++){const w=weights(p,8,{early:true});assert(w.tram===0&&w.acqua===0);assert(SPECIALS.every(k=>!(k in w)),'gag personale nei cubi');assert(Object.values(w).some(v=>v>0))}
 assert(POOL.includes(pick(first,.999999)))
})
test('posizioni',()=>{const l=layout(track);assert.equal(l.rows.length,4)
 for(const s of l.rows)for(const [p] of track.pads)assert(Math.abs(s-p)>=17,'cubi su turbo')
 for(const b of [...l.boxes,...l.coins])assert(Math.abs(b.d)<4.5);assert(l.coins.length>=24)})
test('cubo -> roulette -> oggetto',()=>{const w=world(1);const c=w.karts[0],b=w.g.boxes[0];c.s=b.s;c.d=b.d;c.v=0;w.step(.1)
 assert(c.item&&c.item.rolling>2.5&&b.off>0);c.s+=20;w.step(3.1);assert.equal(c.item.rolling,0);assert(b.off<=0)})
test('monete: massimo 10',()=>{const w=world(1),c=w.karts[0];c.coins=9;c.s=w.g.coins[0].s;c.d=w.g.coins[0].d;c.v=0;w.step(.1);assert.equal(c.coins,10);w.g.give(c,'monete');w.g.use(c);assert.equal(c.coins,10)})
test('soldi: colpo, -3 monete, pieta',()=>{const w=world(2),[a,b]=w.karts;a.s=215;b.s=200;a.d=b.d=0;a.v=b.v=15;w.g.give(b,'soldi');assert(w.g.use(b));w.step(1.5)
 assert.deepEqual(w.hits,[[0,'soldi']]);assert.equal(a.coins,2);assert(a.safe>0)
 w.g.give(b,'soldi');w.g.use(b);w.step(.5);assert.equal(w.hits.length,1)})
test('scudo dietro',()=>{const w=world(2),[a,b]=w.karts;a.d=b.d=0;w.g.give(a,'bacala');w.g.hold(a,true);w.g.give(b,'token');w.g.use(b);w.step(3);assert.equal(w.hits.length,0);assert.equal(a.item,null)})
test('token insegue in curva',()=>{const w=world(2),[a,b]=w.karts;a.s=300;b.s=255;a.d=3;b.d=-3;w.g.give(b,'token');w.g.use(b);w.step(7);assert.deepEqual(w.hits,[[0,'token']])})
test('falce e poi martello',()=>{const w=world(3),[a,b,c]=w.karts;a.s=260;b.s=235;c.s=205;a.d=b.d=c.d=0;for(const k of [a,b,c])k.v=15;w.g.give(c,'falce');w.g.use(c);const [f,m]=w.g.ents;assert(f.tool===0&&m.tool===1&&m.age<0);w.step(5);assert.deepEqual(w.hits.map(h=>h[0]).sort(),[0,1]);assert.equal(w.g.ents.length,0)})
test('crollo: tre fulmini su chi sta davanti, mai due mosse insieme',()=>{const w=world(3),[a,b,c]=w.karts;w.g.give(c,'crollo');w.g.use(c);assert.equal(w.g.ents.length,3);w.g.give(b,'crollo');assert.equal(w.g.use(b),false);w.step(3);const h=w.hits.map(h=>h[0]);assert(h.includes(0)&&h.includes(1)&&!h.includes(2),h)})
test('crollo segue bene il bersaglio',()=>{const w=world(2),[a,b]=w.karts;a.v=26;b.v=10;w.g.give(b,'crollo');w.g.use(b);w.step(1.53);assert.equal(w.hits.length,1);assert(a.launch>0,'solo di striscio')})
test('mozzarella: turbo, due tiri e carica doppia per 10 s',()=>{const w=world(3),[a,b,c]=w.karts;a.s=250;b.s=232;c.s=205;a.d=b.d=c.d=0;for(const k of [a,b,c])k.v=15;w.g.give(c,'mozzarella');assert(w.g.use(c));assert(c.boost>2&&c.lunch===10);assert.equal(w.g.ents.length,2)
 c.sp=0;w.g.charge(c,.1);assert(Math.abs(c.sp-.2)<1e-9);w.step(5);assert.deepEqual(w.hits.map(h=>h[0]).sort(),[0,1]);w.step(5.2);assert.equal(c.lunch,0);c.sp=0;w.g.charge(c,.1);assert(Math.abs(c.sp-.1)<1e-9)})
test('gocce: 5,5 s di stella, il libro colpisce, chi viene toccato si gira',()=>{const w=world(3),[a,b,c]=w.karts;a.s=250;b.s=230;c.s=205;a.d=b.d=c.d=0;for(const k of [a,b,c])k.v=15;w.g.give(c,'gocce');assert(w.g.use(c));assert(c.star>5&&c.trip===5.5);w.step(3);assert.deepEqual(w.hits,[[1,'gocce']])
 b.safe=b.spin=0;b.s=c.s;b.d=c.d;Object.assign(b,pose(b.s,b.d));w.step(.05);assert.equal(w.hits.length,2);w.step(3);assert.equal(c.trip,0);assert(!(c.star>0))})
test('cimelio: tre medaglie, e con l\'elmetto i colpi rallentano soltanto',()=>{const w=world(3),[a,b,c]=w.karts;a.s=250;b.s=232;c.s=205;a.d=b.d=c.d=0;for(const k of [a,b,c])k.v=15;w.g.give(b,'cimelio');w.g.use(b);assert.equal(w.g.ents.length,3);assert.equal(b.armor,7);w.g.give(c,'token');w.g.use(c);w.step(4)
 assert(!(b.spin>0)&&b.v<15&&b.v>9,'velocita '+b.v);assert(w.hits.some(h=>h[0]===0&&h[1]==='cimelio'));w.hits.length=0;w.step(3.2);assert.equal(b.armor,0);b.safe=b.spin=0;c.s=b.s-20;c.d=b.d;c.spin=c.launch=0;c.v=b.v=15;a.s=b.s+90;w.g.give(c,'token');w.g.use(c);w.step(3);assert(w.hits.some(h=>h[0]===1))})
test('flash e sguardo solo a chi sta davanti',()=>{const w=world(4),k=w.karts;k[0].item={kind:'soldi',count:1,rolling:0};w.g.give(k[2],'flash');w.g.use(k[2]);w.step(.5);assert(k[0].blind>0&&k[1].blind>0&&!k[3].blind);assert(k[1].stun>0&&!k[0].stun,'stordito solo il piu vicino')
 w.g.give(k[2],'sguardo');w.g.use(k[2]);w.step(1.5);assert(k[0].shrink>0&&k[0].item===null&&!k[3].shrink)})
test('stella e fantasma immuni, stella travolge',()=>{const w=world(3),[a,b,c]=w.karts;w.g.give(b,'pizza');w.g.use(b);w.g.give(c,'flash');w.g.use(c);w.step(.4);assert(!b.blind&&a.blind>0)
 a.s=b.s;a.d=b.d;w.step(.05);assert(w.hits.some(h=>h[0]===0&&h[1]==='pizza'))})
test('nebbia ruba',()=>{const w=world(2),[a,b]=w.karts;w.g.give(a,'pizza');b.racer={item:'nebbia'};b.sp=1;assert(w.g.special(b));assert.equal(b.sp,0);assert(b.ghost>4&&b.item.kind==='pizza'&&a.item===null)})
const sp=(c,k)=>{c.racer={item:k};c.sp=1}
test('mossa speciale: serve la carica, non tocca l\'oggetto',()=>{const w=world(4),[a,b,c]=w.karts;w.g.give(c,'spritz');c.sp=.9;assert(!w.g.special(c));sp(c,'token');assert(w.g.special(c));assert.equal(c.item.kind,'spritz');assert.equal(w.g.ents.length,2);assert.equal(c.sp,0)
 sp(b,'soldi');w.g.special(b);assert.equal(w.g.ents.filter(e=>e.kind==='soldi').length,3);sp(a,'falce');w.g.special(a);assert.equal(w.g.ents.filter(e=>e.kind==='falce').length,2)
 const z=world(2);sp(z.karts[0],'flash');z.g.special(z.karts[0]);z.step(.4);assert(z.karts[1].blind>0,'chi e\' primo colpisce chi sta dietro')})
test('carica: circa una volta e mezza solo guidando',()=>{const w=world(1),c=w.karts[0];c.sp=0;c.v=25;let n=0;const s0=c.s;while(c.s<s0+3*LL){w.step(.5);for(const b of w.g.coins)b.off=9;if(c.sp>=1){n++;c.sp=0}}assert.equal(n,1);assert(c.sp>.4&&c.sp<.6,'resto '+c.sp)})
test('baccala',()=>{const w=world(2),[a,b]=w.karts;a.d=b.d=0;w.g.give(a,'bacala');w.g.use(a);w.step(1);assert.deepEqual(w.hits,[[1,'bacala']]);assert.equal(b.coins,2);assert.equal(w.g.ents.length,0)})
test('boccia dritta, rimbalza sui muri e resta in pista',()=>{const w=world(2),[a,b]=w.karts;a.s=214;b.s=200;a.d=b.d=0;a.s=100;b.s=88;Object.assign(b,pose(88));w.g.give(b,'boccia');w.g.use(b);w.step(1);assert.deepEqual(w.hits,[[0,'boccia']])
 const z=world(1),c=z.karts[0];c.s=150;c.d=0;Object.assign(c,pose(150));z.g.give(c,'boccia');z.g.use(c);c.s=20;c.v=0;for(let i=0;i<200;i++){z.step(.03,false);for(const e of z.g.ents)assert(Math.abs(e.d)<=4.5)}assert(z.log.some(l=>l[0]==='bounce'))})
test('rossa insegue, tre bocce fanno da scudo',()=>{const w=world(2),[a,b]=w.karts;a.s=300;b.s=255;a.d=3;b.d=-3;w.g.give(b,'rossa');w.g.use(b);w.step(6);assert.deepEqual(w.hits,[[0,'rossa']])
 const z=world(2),[c,d]=z.karts;c.s=240;d.s=215;z.g.give(c,'boccia3');z.g.give(d,'rossa');z.g.use(d);z.step(5);assert.equal(z.hits.length,0);assert.equal(c.item.count,2)})
test('prosecco: scoppia vicino',()=>{const w=world(2),[a,b]=w.karts;a.s=222;b.s=200;a.d=b.d=0;w.g.give(b,'prosecco');w.g.use(b);w.step(3);assert(w.hits.some(h=>h[1]==='prosecco'));assert.equal(w.g.ents.length,0)})
test('campana spezza il piccione',()=>{const w=world(3),[a,b,c]=w.karts;a.s=300;w.g.give(c,'piccione');w.g.use(c);let k=0;while(!(w.g.ents[0]?.fall&&w.g.ents[0].age>w.g.ents[0].fall-.6)&&k++<900)w.step(.017);w.g.give(a,'campana');assert(w.g.use(a));w.step(1.2);assert(!w.hits.some(h=>h[0]===0));assert.equal(w.g.ents.length,0)})
test('piccione prende il primo',()=>{const w=world(4),[a,b,c]=w.karts;a.s=340;w.g.give(c,'piccione');w.g.use(c);w.step(8);assert.deepEqual(w.hits,[[0,'piccione']])})
test('acqua alta su tutti, nebbia solo davanti',()=>{const w=world(4),k=w.karts;w.g.give(k[2],'acqua');w.g.use(k[2]);w.step(.8);assert(k[0].shrink>0&&k[3].shrink>0&&!k[2].shrink);w.g.give(k[1],'nebbione');w.g.use(k[1]);w.step(.6);assert(k[0].blind>0&&!k[3].blind)})
test('tram: rimonta da solo e travolge',()=>{const w=world(3),[a,b,c]=w.karts;w.g.give(c,'tram');assert(w.g.use(c));const g=a.s-c.s;let t=0;while(c.tram>0&&t<8){for(let i=0;i<2;i++)w.g.ride(c,1/120);const v=c.v;c.v=0;w.step(1/60);c.v=v;t+=1/60}assert(t<5);assert(a.s-c.s<g);assert(w.hits.some(h=>h[1]==='tram'));assert.equal(c.star,0)})
test('due computer, 60 ms di ritardo, 90 s di bot',()=>{
 const lag=[],W=[];let now=0
 const mk=i=>world(8,c=>(c.slot===1)===(i===1),e=>lag.push([now+.06,1-i,e]),11+i)
 W[0]=mk(0);W[1]=mk(1)
 const uses=[0,0]
 for(;now<90;now+=1/60){
  for(const w of W){for(const c of w.karts)if(w.hooks.owns(c)){w.g.botThink(c,1/60);if(c.tram>0)w.g.ride(c,1/60)}
   const lead=Math.max(...w.karts.map(c=>c.s));for(const c of w.karts)c.v=18+(lead-c.s)*.08+(c.slot%3);w.step(1/61)}
  for(let i=0;i<8;i++){const o=W[i===1?1:0].karts[i],r=W[i===1?0:1].karts[i];for(const k of ['s','d','x','z','a','v','spin','launch','safe'])r[k]=o[k]}
  for(let i=lag.length;i--;)if(lag[i][0]<=now)W[lag[i][1]].g.apply(lag.splice(i,1)[0][2])
  if(Math.floor(now*60)%400===0)for(const w of W)for(const c of w.karts)if(w.hooks.owns(c)&&!c.item)w.g.give(c,POOL[(c.slot+Math.floor(now))%POOL.length])
 }
 const cnt=w=>w.log.filter(l=>l[0]==='hit').length,u=w=>w.log.filter(l=>l[0]==='use').length
 console.log('   colpi',W.map(cnt),'usi',W.map(u),'entita vive',W.map(w=>w.g.ents.map(e=>e.eid+e.kind).join(' ')))
 assert(cnt(W[0])>10);assert(Math.abs(cnt(W[0])-cnt(W[1]))<=2);assert(Math.abs(u(W[0])-u(W[1]))<=2)
})
console.log(n,'prove superate')
