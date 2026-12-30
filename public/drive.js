// GUIDA: pista e fisica arcade. Nessuna dipendenza, gira anche in Node (vedi track-test.mjs).
// Modello: il kart viaggia lungo `a`; la carrozzeria in derapata e' ruotata di `yaw` in piu' (solo estetica).
const {abs,min,max,hypot,sin,cos,atan2,sign,sqrt,exp,PI}=Math
export const clamp=(a,b,c)=>min(c,max(b,a)),angle=a=>atan2(sin(a),cos(a)),mix=(a,b,t)=>a+(b-a)*t
export const TUNE={
 top:26,accel:15,brake:34,reverse:7,coast:3.2,gravity:25,
 yaw:1.12,driftBase:.96,driftIn:.86,driftOut:.74,slide:2.5,hop:2.7,
 tiers:[.55,1.25,2.25],tierBoost:[.65,1.25,2.1],tierPower:[.8,.92,1.05],
 boostGain:.36,wall:.8,radius:.86,edge:.9
}
const G=TUNE
export function circuit(points,{ramps=[],hills=[],bumps=[],slicks=[],streets=[],aperto=[],pedonale=[],giri=3}={}){
 const N=points.length,at=i=>points[((i%N)+N)%N]
 let L=0
 const segments=points.map(([x,z,w],i)=>{
  const [u,v,w2]=at(i+1),len=hypot(u-x,v-z),s=L;L+=len
  return {x,z,w,w2,dx:(u-x)/len,dz:(v-z)/len,s,len,a:atan2(u-x,z-v)}
 })
 const seg=i=>segments[((i%N)+N)%N]
 function pose(s,d=0){
  s=((s%L)+L)%L
  let i=Math.floor(s/L*N)
  while(i<N-1&&segments[i+1].s<=s)i++
  while(i>0&&segments[i].s>s)i--
  const p=seg(i),t=s-p.s,a=p.a+angle(seg(i+1).a-p.a)*t/p.len
  return {x:p.x+t*p.dx+d*cos(a),z:p.z+t*p.dz+d*sin(a),a,w:mix(p.w,p.w2,t/p.len),i}
 }
 // proietta (x,z) sulla mezzeria vicino a c.i e aggiorna s,d,road,width
 function project(c,span=5){
  let best=Infinity;const idx=c.i
  for(let j=idx-span;j<=idx+span;j++){
   const p=seg(j),x=c.x-p.x,z=c.z-p.z,t=clamp(x*p.dx+z*p.dz,0,p.len),r=(x-t*p.dx)**2+(z-t*p.dz)**2
   if(r<best){best=r;c.i=(j+N)%N;c.d=z*p.dx-x*p.dz;c.road=p.a;c.width=mix(p.w,p.w2,t/p.len)
    c.s=p.s+t+Math.round((c.s-p.s-t)/L)*L}
  }
 }
 const curve=(s,span=6)=>angle(pose(s+span).a-pose(s-span).a)/(2*span)
 const pads=[.128,.36,.61,.85].map((t,i)=>[t*L,(i%2?1:-1)*min(2,pose(t*L).w-1.6)])
 // altezza della strada: punti [s,h] uniti da curve morbide, piu' i dossi [s,lunghezza,h]
 const alt=(hills.length?hills:[[0,0]]).slice().sort((p,q)=>p[0]-q[0])
 const slopes=alt.map((p,i)=>{const a=alt[(i+alt.length-1)%alt.length],b=alt[(i+1)%alt.length];if((p[1]-a[1])*(b[1]-p[1])<=0)return 0;const da=(((p[0]-a[0])%L)+L)%L||L,db=(((b[0]-p[0])%L)+L)%L||L,u=(p[1]-a[1])/da,v=(b[1]-p[1])/db;return 2*u*v/(u+v)})
 function baseHeightAt(s){
  s=((s%L)+L)%L
  let i=alt.length-1;while(i>0&&alt[i][0]>s)i--
  if(alt[i][0]>s)i=alt.length-1
  const p=alt[i],j=(i+1)%alt.length,q=alt[j],len=(((q[0]-p[0])%L)+L)%L||L,t=((((s-p[0])%L)+L)%L)/len,t2=t*t,t3=t2*t
  let h=(2*t3-3*t2+1)*p[1]+(t3-2*t2+t)*len*slopes[i]+(3*t2-2*t3)*q[1]+(t3-t2)*len*slopes[j]
  for(const [s0,l,k] of bumps){const u=(s-s0)/l;if(u>0&&u<1)h+=k*sin(u*PI)**2}
  return h
 }
 const slopeAt=s=>(baseHeightAt(s+1)-baseHeightAt(s-1))/2
 function rampAt(s,d){
  s=((s%L)+L)%L
  for(const [rs,rd,w,len,h] of ramps)if(s>=rs&&s<rs+len&&abs(d-rd)<w/2)return h*((s-rs)/len)**1.35
  return 0
 }
 // rampe: [s,d,larghezza,lunghezza,altezza]; salgono sopra la carreggiata base e poi si salta
 function heightAt(s,d){
  return baseHeightAt(s)+rampAt(s,d)
 }
 return {pose,L,segments,pads,ramps,hills,bumps,slicks,streets,aperto,pedonale,giri,baseHeightAt,slopeAt,rampAt,heightAt,project,curve}
}
const STAT=r=>({speed:3,accel:3,handling:3,weight:3,...r?.stats})
export function makeKart(slot,racer,bot){
 const k=STAT(racer)
 return {slot,racer,bot,stat:{top:1+(k.speed-3)*.012,acc:1+(k.accel-3)*.09,yaw:1+(k.handling-3)*.035,charge:1+(k.handling-3)*.05,mass:1+(k.weight-3)*.14},
  x:0,z:0,y:0,s:0,d:0,i:0,a:0,v:0,drift:{dir:0,charge:0,tier:0},events:[]}
}
export function spawn(track,c,s,d=0){
 const p=track.pose(s,d)
 Object.assign(c,{x:p.x,z:p.z,i:p.i,a:p.a,s,d,road:p.a,width:p.w,y:0,vy:0,air:0,v:0,lat:0,px:0,pz:0,vx:0,vz:0,
  turn:0,yaw:0,yawV:0,rate:0,hop:0,wantDrift:0,boost:0,boostPower:0,spin:0,launch:0,squash:0,star:0,ghost:0,blind:0,shrink:0,stun:0,safe:0,draft:0,drafting:0,
  trick:0,tricked:false,throwT:0,hit:0,landed:0,stuck:0,slope:0,wet:0,gas:0,braking:0,coins:c.coins||0,limit:1,real:null,prev:null})
 c.drift.dir=c.drift.charge=c.drift.tier=0
}
const emit=(c,name,v)=>{if(c.events.length<24)c.events.push([name,v])}
export function giveBoost(c,t,power=1){
 if(c.spin||c.launch)return
 c.boost=max(c.boost,t);c.boostPower=max(c.boost>t?c.boostPower:0,power);emit(c,'boost',power)
}
export function hurt(c,kind='spin'){
 if(c.star>0||c.ghost>0||c.safe>0)return false
 if(c.armor>0&&kind!=='squash'){c.v*=.8;c.safe=.7;emit(c,'bump',1);return false} // cappotto ed elmetto di Tommi
 c.drift.dir=c.drift.charge=c.drift.tier=0;c.boost=0;c.wantDrift=0
 if(kind==='launch'){c.launch=1.35;c.vy=9.5;c.air=max(c.air,.01);c.v*=.25;c.safe=2.9}
 else if(kind==='squash'){c.squash=1;c.stun=.6;c.v*=.4;c.safe=2}
 else{c.spin=1.05;c.v*=.62;c.safe=2.4}
 emit(c,'hurt',kind);return true
}
function endDrift(c,pay){
 if(pay&&c.drift.tier){const t=c.drift.tier;giveBoost(c,G.tierBoost[t-1],G.tierPower[t-1]);emit(c,'mt',t)}
 c.drift.dir=c.drift.charge=c.drift.tier=0
}
const T0=['wet','boost','spin','launch','squash','star','ghost','blind','shrink','stun','safe','hit','throwT','hop','trick']
// input={steer:-1..1,gas,brake,drift} ; un passo fisso di h secondi
export function step(track,c,h,input){
 const {gas=false,brake=false,drift=false}=input
 let steer=clamp(input.steer||0,-1,1)
 for(const k of T0)if(c[k]>0)c[k]=max(0,c[k]-h)
 const lost=c.spin>0||c.launch>0||c.stun>0,grounded=c.air<=0
 const pressed=drift&&!c.driftHeld;c.driftHeld=drift
 c.gas=gas;c.braking=brake
 // sterzo: rapido ad arrivare, ancora piu' rapido a tornare o cambiare lato
 const back=steer===0||steer*c.turn<0
 c.turn+=clamp(steer-c.turn,-h*(back?8.5:5.2),h*(back?8.5:5.2))
 const top=G.top*c.stat.top*(1+.005*min(10,c.coins))*(c.star>0?1.16:1)*(c.shrink>0?.76:1)*c.limit
 // --- salto, trick, derapata
 if(pressed&&!lost){
  if(!grounded&&!c.tricked&&c.y>.3&&c.fromRamp){c.tricked=true;c.trick=.62;emit(c,'trick')}
  else if(grounded&&c.v>3){c.vy=G.hop;c.air=.001;c.hop=.24;c.fromRamp=false;c.wantDrift=1;emit(c,'hop')}
 }
 if(!drift)c.wantDrift=0
 if(c.wantDrift&&!c.drift.dir&&grounded&&c.v>8.5&&abs(steer)>.2&&!lost){c.drift.dir=sign(steer);c.drift.charge=0;c.drift.tier=0;c.wantDrift=0;emit(c,'drift')}
 const D=c.drift
 if(D.dir){
  if(!drift)endDrift(c,!lost)
  else if(c.v<7||lost)endDrift(c,false)
 }
 // --- velocita'
 let f=0
 const rev=c.v<.2
 if(lost)f=-c.v*(c.launch>0?.6:1.9)
 else{
  if(c.boost>0){
   const goal=top*(1+G.boostGain*c.boostPower)
   f=c.v<goal?62:-(c.v-goal)*3
  }else if(gas&&!brake){
   f=c.v<top?G.accel*c.stat.acc*(1-(max(0,c.v)/top)**2.2)+1.2*(c.v<top*.98):-(c.v-top)*1.5
  }else f=-sign(c.v)*min(abs(c.v)/h,G.coast+.12*abs(c.v))
  if(brake&&!(gas&&c.boost>0))f=rev?(c.v>-G.reverse?-9:0):-G.brake
  const load=D.dir?.35:abs(c.turn)**2
  f-=load*max(0,c.v)*.075
  if(grounded){f-=c.slope*G.gravity*.42*Math.cos(c.a-c.road);if(c.boost<=0&&track.slicks.some(([s,d,r])=>hypot(((c.s-s)%track.L+track.L+track.L/2)%track.L-track.L/2,c.d-d)<r)){f-=max(0,c.v-9)*2.6;if(!c.wet)emit(c,'slick');c.wet=.35}}
 }
 c.v+=f*h
 // --- imbardata
 const pace=clamp(c.v/7,-1,1),fast=clamp(c.v/G.top,0,1.25)
 let rate
 if(D.dir){
  const into=c.turn*D.dir
  rate=D.dir*(G.driftBase+(into>0?G.driftIn:G.driftOut)*into)*c.stat.yaw*min(1,c.v/15)
  D.charge+=h*(.72+.42*clamp(into,-.6,1))*c.stat.charge
  const tier=D.charge>=G.tiers[2]?3:D.charge>=G.tiers[1]?2:D.charge>=G.tiers[0]?1:0
  if(tier>D.tier){D.tier=tier;emit(c,'tier',tier)}
 }else rate=c.turn*G.yaw*c.stat.yaw*(1.42-.42*fast)*pace
 if(lost)rate=0
 if(!grounded)rate*=.55
 c.rate+=(rate-c.rate)*min(1,h*(D.dir?13:16))
 c.a=angle(c.a+c.rate*h)
 // angolo della carrozzeria: molla con un filo di rimbalzo
 const yawGoal=D.dir?D.dir*(.46+.16*c.turn*D.dir):c.turn*.1*fast
 c.yawV+=((yawGoal-c.yaw)*150-c.yawV*19)*h;c.yaw+=c.yawV*h
 // scivolata verso l'esterno della curva
 c.lat+=((D.dir?-D.dir*G.slide*fast:0)-c.lat)*min(1,h*(D.dir?5:8))
 const sn=sin(c.a),cs=cos(c.a),fade=exp(-h*4.5);c.px*=fade;c.pz*=fade
 c.vx=sn*c.v+cs*c.lat+c.px;c.vz=-cs*c.v+sn*c.lat+c.pz
 c.x+=c.vx*h;c.z+=c.vz*h
 track.project(c)
 walls(c,h,lost)
 // --- altezza
 const ground=track.heightAt(c.s,c.d),ramp=track.rampAt(c.s,c.d);c.slope=track.slopeAt(c.s)
 if(c.air>0||c.y>ground+.35){
  if(c.air<=0){c.air=.001}
  c.air+=h;c.vy-=G.gravity*h;c.y+=c.vy*h
  if(c.y<=ground&&c.vy<=0){
   c.landed=min(1,-c.vy/9);if(c.air>.3)emit(c,'land',c.landed)
   c.y=ground;c.vy=0;c.air=0
   if(c.tricked&&!lost){giveBoost(c,.95,.95);emit(c,'trickland')}
   c.tricked=c.fromRamp=false
  }
 }else{
  // in cima a un dosso il kart continua a salire: si stacca da terra solo se la strada scende piu' in fretta di lui
  const vy=clamp((ground-c.y)/h,-9,9)
  if(!ramp&&c.vy>1.7&&vy<c.vy-G.gravity*h*1.05&&c.v>13&&!lost){c.air=.001;c.vy=min(c.vy*1.12,5.5);c.fromRamp=true;emit(c,'ramp')}
  else{c.vy=vy;c.y=ground}
  if(ramp>0&&c.air<=0){const nextR=track.rampAt(c.s+c.v*h*1.5,c.d);if(nextR<ramp-.15){c.air=.001;c.vy=max(4.6,min(8.2,c.v*.27));c.fromRamp=true;emit(c,'ramp')}}
 }
 c.landed=max(0,c.landed-h*4)
 for(const [s,d] of track.pads)if(c.air<=0&&abs(((c.s%track.L)+track.L)%track.L-s)<2.3&&abs(c.d-d)<1.7&&c.boost<.8){giveBoost(c,1.05,1);emit(c,'pad')}
}
function walls(c,h,lost){
 const over=abs(c.d)-(c.width-G.edge)
 if(over<=0){return}
 const k=sign(c.d),nx=cos(c.road)*k,nz=sin(c.road)*k,vn=max(0,c.vx*nx+c.vz*nz)
 c.x-=nx*over;c.z-=nz*over;c.d-=k*over
 const speed=max(1,abs(c.v)),hard=vn/speed
 if(vn>.4){
  c.px-=nx*vn*.75;c.pz-=nz*vn*.75
  c.v*=exp(-h*hard*3)
  if(vn>4.2&&!c.hit){c.hit=.3;c.v*=1-min(.32,hard*hard*.75);emit(c,'wall',min(1,vn/14))}
  if(vn>9.5)endDrift(c,false)
 }
 c.v*=exp(-h*(lost?0:.55))
 // il muro accompagna: raddrizza il muso lungo la strada senza inchiodare
 const along=abs(angle(c.a-c.road))<PI/2?c.road:c.road+PI,off=angle(along-c.a)
 if(off*k<0)c.a=angle(c.a+off*min(1,h*(3+5*hard)))
}
// contatti e scia fra tutti i kart. owns(c)=false -> kart remoto, non lo spostiamo
export function interact(karts,h,owns=()=>true){
 for(let i=0;i<karts.length;i++)for(let j=i+1;j<karts.length;j++){
  const a=karts[i],b=karts[j],dx=a.x-b.x,dz=a.z-b.z,r=hypot(dx,dz),R=G.radius*2
  if(r>R||r<.001||abs(a.y-b.y)>1||a.ghost>0||b.ghost>0)continue
  const x=dx/r,z=dz/r
  if(a.star>0&&!b.star&&owns(b)&&hurt(b,'spin'))emit(a,'ram',b.slot)
  if(b.star>0&&!a.star&&owns(a)&&hurt(a,'spin'))emit(b,'ram',a.slot)
  const ma=a.stat.mass*(a.shrink?.4:1)*(a.star?4:1),mb=b.stat.mass*(b.shrink?.4:1)*(b.star?4:1),wa=mb/(ma+mb),wb=1-wa
  const close=max(0,-((a.vx-b.vx)*x+(a.vz-b.vz)*z)),kick=close*.95+1.6
  if(owns(a)){a.x+=x*(R-r)*wa;a.z+=z*(R-r)*wa;a.px+=x*kick*wa*1.5;a.pz+=z*kick*wa*1.5}
  if(owns(b)){b.x-=x*(R-r)*wb;b.z-=z*(R-r)*wb;b.px-=x*kick*wb*1.5;b.pz-=z*kick*wb*1.5}
  if(close>1.5&&!a.hit&&!b.hit){a.hit=b.hit=.22;emit(a,'bump',min(1,close/8));emit(b,'bump',min(1,close/8))}
 }
 for(const c of karts){
  let on=false
  if(c.v>17&&!c.boost&&!c.drift.dir)for(const o of karts){
   if(o===c||o.ghost)continue
   const x=o.x-c.x,z=o.z-c.z,f=x*sin(c.a)-z*cos(c.a),l=abs(x*cos(c.a)+z*sin(c.a))
   if(f>2&&f<15&&l<1.15&&o.v>14){on=true;break}
  }
  c.drafting=on
  c.draft=on?c.draft+h:max(0,c.draft-h*1.4)
  if(c.draft>1.35){c.draft=0;giveBoost(c,1,.75);emit(c,'slip')}
 }
}
// partenza a razzo: `held` = secondi di gas tenuto prima del VIA
export function rocketStart(c,held){
 if(held>2.35){c.stun=.85;emit(c,'stall');return 'stall'}
 if(held>=1.35){giveBoost(c,1.5,1.05);return 'perfect'}
 if(held>=.45){giveBoost(c,.75,.8);return 'good'}
 return ''
}
