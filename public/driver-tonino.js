// TONINO: il vecchio di casa. Pelata lucida, corona di capelli bianchi, baffoni, occhiali quadrati enormi e sguardo che sospetta di tutti.
import {face,hang,strand,hairColor,HEAD} from './driver-base.js'
import {ellipsoid,sphere,cone,tube,union,smooth,cut,inter,grow,mirror,rbox,shellOf,rgb,lerp3,blob} from './sculpt.js'
const {min,max,abs,sin,cos,PI,hypot}=Math
export const meta={iris:'#5b7f94'}
export default function tonino(){
 const F=face({hair:'#eceae4',skin:'#e8a47c',blush:'#d9684c',wide:1.0,h:.0215,ridge:1.0,box:[-.72,-.72,-.6,.72,.62,.85],
  nose:{w:.122,h:.108,l:.205,y:-.115,bridge:.064,top:.06,topZ:.42},jaw:{w:.30,chin:.14,chinY:-.42,chinZ:.23},mouth:{w:.10,curve:-.02,y:-.335},
  eye:{lid:.60,slant:.10,x:.165,y:.03,z:.355,rx:.102,ry:.125,low:.34,lash:.007},brow:{t:.001,y:.2,z:.1}})
 F.parts=F.parts.filter(p=>p.name!=='brows')
 // --- orecchie grandi, rughe in fronte, guance cadenti ---
 const skin=F.parts.find(p=>p.name==='skin'),col=skin.color
 const ear=mirror(smooth(.03,cut(ellipsoid(.525,-.01,-.03,.062,.180,.125),ellipsoid(.590,.012,.005,.045,.115,.072),.035),ellipsoid(.52,-.150,.0,.052,.068,.055),ellipsoid(.545,.0,-.0,.018,.05,.03)))
 const jowl=mirror(ellipsoid(.245,-.315,.165,.12,.12,.14))
 let f=smooth(.05,skin.f,ear,jowl)
 for(const [y,w,k] of [[.330,.20,.012],[.385,.17,.011],[.436,.12,.009]]){const p=[];for(let i=-4;i<=4;i++){const x=i/4*w,yy=y+.012*cos(i*1.1)-.12*x*x;p.push([x,yy,F.zAt(x,yy)+.004,k*(1-.5*(i/4)**2)])}f=cut(f,tube(p,3),.022)}
 skin.f=f;skin.color=(x,y,z)=>{let c=col(x,y,z);c=lerp3(c,rgb('#d8694c'),.45*blob(abs(x),y,z,.55,-.05,0,.05,.16,.12));for(const [a,b,d,r] of [[.22,.44,.18,.035],[-.15,.50,.02,.03],[-.29,.38,.16,.022],[.08,.53,-.12,.026]])c=lerp3(c,rgb('#b87350'),.5*blob(x,y,z,a,b,d,r,r,r*1.6));return c}
 // --- corona di capelli bianchi, vaporosa ---
 const L=[],white={r0:.45,r1:.62,lit:.10,deep:.62}
 for(const [a,w,t,b] of [[180,.13,14,-46],[156,.13,15,-46],[204,.13,15,-46],[132,.125,17,-40],[228,.125,17,-40],[110,.115,19,-28],[250,.115,19,-28]])L.push(hang([[a,t,.93,w*.6],[a+3,t-10,1.14,w*1.02],[a-2,b*.45,1.18,w],[a+3,b*.85,1.13,w*.72],[a+9,b-7,1.20,.014]],{flat:.62,ridges:2,depth:.14}))
 for(const [a,w,b] of [[168,.10,-30],[192,.10,-30],[144,.10,-27],[216,.10,-27],[121,.095,-22],[239,.095,-22]])L.push(hang([[a,20,.96,w*.6],[a-3,7,1.20,w],[a+4,b*.5,1.27,w*.9],[a-6,b,1.27,.016]],{flat:.6,ridges:2,depth:.14}))
 for(const s of [1,-1]){
  L.push(hang([[s*94,30,.95,.055],[s*92,20,1.16,.105],[s*83,8,1.17,.085],[s*70,-1,1.10,.016]],{flat:.6,ridges:2,depth:.14}))      // ciuffi sopra le orecchie
  L.push(hang([[s*100,34,.97,.05],[s*104,28,1.17,.085],[s*112,24,1.34,.055],[s*116,28,1.48,.012]],{flat:.6,ridges:2,depth:.14}))
  L.push(hang([[s*77,12,1.0,.04],[s*76,-6,1.07,.050],[s*75,-24,1.06,.046],[s*72,-40,1.03,.016]],{flat:.55,ridges:2}))
 }
 F.parts.push({name:'hair',mat:'hair',box:[-.8,-.62,-.8,.8,.5,.5],h:.0185,f:smooth(.018,...L),color:hairColor('#e4e4e2',white)})
 // --- sopracciglia cespugliose e baffoni ---
 const on=(x,y,o)=>[x,y,F.zAt(x,y)+o]
 const br=[];for(const [x,y,ex,ey,w] of [[.055,.168,.115,.235,.040],[.10,.180,.185,.262,.046],[.155,.196,.255,.268,.046],[.21,.200,.325,.245,.038]])br.push(strand([[...on(x,y,.015),w*.6],[...on((x+ex)/2,(y+ey)/2,.038),w],[...on(ex,ey,.050),.012]],{flat:.7,ridges:2,depth:.14}))
 F.parts.push({name:'brows',eps:.6,mat:'hair',box:[-.45,.06,.2,.45,.36,.68],h:.0115,f:mirror(smooth(.014,...br)),color:hairColor('#f0efea',{r0:.4,r1:.55,lit:.06,deep:.7})})
 const mz=.505,mu=[]
 for(const [p] of [[[[.018,-.215,mz+.02,.052],[.085,-.245,mz+.045,.072],[.175,-.300,mz-.005,.064],[.245,-.375,mz-.085,.034],[.285,-.40,mz-.125,.010]]],[[[.022,-.235,mz+.015,.05],[.075,-.290,mz+.045,.062],[.140,-.350,mz+.0,.050],[.185,-.425,mz-.055,.012]]],[[[.012,-.245,mz+.015,.04],[.034,-.305,mz+.045,.046],[.060,-.360,mz+.015,.034],[.080,-.41,mz-.01,.010]]]])mu.push(strand(p,{n:14,flat:.75,ridges:2,depth:.11,center:[0,-.2,.2]}))
 F.parts.push({name:'moustache',eps:.45,mat:'hair',box:[-.36,-.5,.25,.36,-.12,.68],h:.0125,f:mirror(smooth(.012,...mu)),color:(x,y,z)=>lerp3(rgb('#bfc0c2'),rgb('#fbfaf6'),(z-.40+.25*abs(x))*7)})
 // --- occhiali quadrati ---
 const gz=.500,cx=.190,cy=.030,W=.142,H=.122,bend=x=>gz-.42*x*x
 const sq=(x,y,g)=>{const a=abs(abs(x)-cx)-W-g+.05,b=abs(y-cy)-H-g+.05;return hypot(max(a,0),max(b,0))+min(max(a,b),0)-.05}
 const frame=(x,y,z)=>{const q=abs(sq(x,y,.012))-.010,w=abs(z-bend(x))-.012;return (min(max(q,w),0)+hypot(max(q,0),max(w,0))-.0135)*.92}
 const bridge=tube([[-.05,.055,gz-.0,.0165],[0,.075,gz+.010,.0165],[.05,.055,gz,.0165]],4)
 const temple=mirror(tube([[.352,.075,bend(.352),.017],[.43,.075,.36,.017],[.50,.072,.16,.016],[.520,.075,-.02,.016],[.51,.02,-.13,.014]],5))
 F.parts.push({name:'glasses',mat:'plastic',tint:'#2a1a16',box:[-.62,-.16,-.2,.62,.24,.56],h:.0115,f:smooth(.012,frame,bridge,temple)})
 F.parts.push({name:'glass',eps:.3,mat:'glass',tint:'#cfe6ff',opacity:.16,box:[-.40,-.14,.35,.40,.20,.56],h:.019,f:(x,y,z)=>max(sq(x,y,.010),abs(z-bend(x))-.007)*.9})
 return F.parts
}
