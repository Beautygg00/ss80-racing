// AVVERSARI: seguono una traiettoria calcolata, derapano davvero e usano la stessa fisica del giocatore.
import {angle,clamp,mix,TUNE as G} from './drive.js'
const {abs,sin,cos,atan2,sign,hypot,min,max}=Math
export function racingLine(track,gap=3){
 const n=Math.round(track.L/gap),st=track.L/n,P=[],d=new Float32Array(n)
 for(let i=0;i<n;i++)P.push(track.pose(i*st))
 const lim=i=>max(.4,P[i].w-1.75),X=i=>P[i].x+d[i]*cos(P[i].a),Z=i=>P[i].z+d[i]*sin(P[i].a)
 for(let k=0;k<900;k++)for(let i=k%2;i<n;i+=2){
  const a=(i+n-1)%n,b=(i+1)%n,mx=(X(a)+X(b))/2-P[i].x,mz=(Z(a)+Z(b))/2-P[i].z
  d[i]=clamp(mix(d[i],mx*cos(P[i].a)+mz*sin(P[i].a),.9),-lim(i),lim(i))
 }
 return s=>{const t=((s/st)%n+n)%n,i=Math.floor(t);return mix(d[i],d[(i+1)%n],t-i)}
}
// rango 0 = il rivale piu' forte della gara, 6 = il piu' lento. Il distacco e' vero: velocita', derapate, errori e umore sono diversi.
const PACE=[1.0,.985,.965,.945,.93,.915,.895],SKILL=[.97,.92,.84,.74,.64,.52,.4]
const MOOD=[['normale',1,0,.44],['spinge',1.035,0,.24],['distratto',.93,.9,.2],['sbaglia',.86,2.4,.12]] // nome, velocita', scarto dalla traiettoria, probabilita'
// DIFFICOLTA', solo contro il computer (online vale sempre l'ultima). pace: velocita' rispetto a DIFFICILE. wait/slow: quando e' davanti a te di tanti metri rallenta, fino a tanto. chase: quanto accelera se resta indietro. items: prontezza con oggetti e mosse
export const LEVELS=[
 {name:'FACILE',text:'PER VINCERE CON CALMA',pace:.86,wait:10,slow:.16,chase:.02,items:.4},
 {name:'NORMALE',text:'SE LA GIOCANO, MA SI BATTONO',pace:.94,wait:24,slow:.1,chase:.05,items:.7},
 {name:'DIFFICILE',text:'NON TI REGALANO NIENTE',pace:1,wait:38,slow:.07,chase:.1,items:1}]
export function makeBot(track,line,c,rank=3,rnd=Math.random,level=LEVELS[2]){
 const r=clamp(Math.round(rank),0,6),skill=SKILL[r],pace=PACE[r]+(rnd()-.5)*.014
 const b={lane:rnd()*2-1,drift:false,hold:0,wobble:rnd()*9,line,mood:MOOD[0],left:3+rnd()*5,side:1,v:pace,rank:r,wait:rnd()*(.05+r*.07)}
 const change=()=>{let q=rnd();const k=r<2?.45:1;b.mood=MOOD.find((m,i)=>(q-=i>1?m[3]*k:m[3])<0)||MOOD[0];b.left=b.mood[0]==='sbaglia'?1.1+rnd():3+rnd()*7;b.side=rnd()<.5?-1:1}
 return function think(h,karts,human,time){
  const look=clamp(4.5+c.v*.42,5,17)
  b.wobble+=h;if((b.left-=h)<0)change()
  // corsia: traiettoria ideale + gusto personale, scansa chi e' piu' lento davanti
  let aim=line(c.s+look)+b.lane*(1-skill)*3.4+sin(b.wobble*.31)*.5+b.mood[2]*b.side
  if(c.blind>0)aim+=sin(b.wobble*5.2)*2.6 // abbagliato: sbanda davvero
  for(const o of karts)if(o!==c){const ds=o.s-c.s;if(ds>.5&&ds<9&&abs(o.d-c.d)<1.7&&o.v<c.v+1.5)aim+=(c.d>=o.d?1:-1)*(1.9-ds*.12)}
  for(const [rs,rd] of track.pads){const ds=((rs-c.s)%track.L+track.L)%track.L;if(ds<26&&ds>2)aim=mix(aim,rd,.75*skill)}
  for(const [ps,pd,pr] of track.slicks||[]){const ds=((ps-c.s)%track.L+track.L)%track.L;if(ds<22&&abs(aim-pd)<pr+.9&&skill>.5)aim=pd+(aim>=pd?1:-1)*(pr+1)}
  if(track.tram)aim=track.tram.avoid(c,aim)
  const g0=track.pose(c.s+look),lim=max(.3,g0.w-1.35);aim=clamp(aim,-lim,lim)
  const g=track.pose(c.s+look,aim),dir=atan2(g.x-c.x,c.z-g.z),delta=angle(dir-c.a)
  const want=2*sin(delta)/look*max(6,c.v)*1.18
  // quanto gira la traiettoria nei prossimi metri
  const h1=heading(track,line,c.s+3),h2=heading(track,line,c.s+3+c.v*.85),bend=angle(h2-h1)
  if(!b.drift&&abs(bend)>.5+(1-skill)*.35&&c.v>14&&sign(bend)===sign(want)&&!c.spin&&!c.launch&&c.air<=0){b.drift=true;b.dir=sign(bend);b.hold=0}
  let steer
  if(b.drift){
   b.hold+=h
   if(c.drift.dir){const need=want*c.drift.dir/(c.stat.yaw*min(1,c.v/15)),x=need-G.driftBase;steer=c.drift.dir*clamp(x/(x>0?G.driftIn:G.driftOut),-1,1)
    if((abs(bend)<.2&&(c.drift.tier>(skill>.8?1:0)||b.hold>.9))||want*c.drift.dir<-.25||b.hold>3)b.drift=false
   }else{steer=b.dir;if(b.hold>.6)b.drift=false}
  }else steer=clamp(want/(G.yaw*c.stat.yaw*(1.42-.42*clamp(c.v/G.top,0,1.25))),-1,1)
  const over=abs(want)>2.15&&c.v>12
  // elastico leggero sul primo umano, mai scorretto
  // passo proprio che cambia nel tempo; l'elastico interviene solo quando la distanza dal giocatore diventa grande
  let goal=pace*level.pace*b.mood[1]*(c.blind>0?.8:1)
  if(human){const gap=c.s-human.s;goal*=1-clamp(gap>0?max(0,gap-level.wait)*.0016*level.slow/.07:min(0,gap+42)*.0016,-level.chase,level.slow)}
  b.v+=(goal-b.v)*min(1,h*1.6);c.limit=clamp(b.v,.72*level.pace,1.07)
  c.stuck=c.v<2.5&&time>2&&!c.spin&&!c.launch&&!c.stun?c.stuck+h:0
  const wrong=abs(delta)>2
  return {steer,gas:!over&&time>b.wait&&!(c.blind>2.2),brake:over&&c.v>16,drift:b.drift||(c.fromRamp&&c.air>.15&&c.air<.3&&skill>.6),reset:c.stuck>1.8||(wrong&&c.stuck>.8)}
 }
}
function heading(track,line,s){const p=track.pose(s-1.5,line(s-1.5)),q=track.pose(s+1.5,line(s+1.5));return atan2(q.x-p.x,p.z-q.z)}
