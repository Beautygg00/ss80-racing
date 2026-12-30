// IL MISTERIOSO: identita' nascosta. Cappuccio calato, buio pesto e due occhi lime. Dietro, ricamato, un punto di domanda.
import {patch} from './driver-body.js'
import {ellipsoid,sphere,cone,tube,union,smooth,cut,inter,grow,mirror,shellOf,ripple,plane,rotZ,move} from './sculpt.js'
const {min,max,abs,sin,cos,PI,hypot,atan2,sqrt}=Math
export const meta={iris:'#b6ff3b'}
export default function misterioso(){
 const P=[],BOX=[-.72,-.72,-.85,.72,.86,.72]
 // cappuccio: guscio morbido con la punta floscia che cade all'indietro
 const tip=tube([[0,.50,-.08,.20],[.01,.60,-.27,.15],[.045,.575,-.46,.10],[.085,.46,-.585,.062],[.10,.385,-.625,.045]],5)
 const body=smooth(.14,ellipsoid(0,.07,-.045,.545,.545,.53),ellipsoid(0,-.27,-.05,.44,.32,.41),tip)
 const wr=(x,y,z)=>{const a=atan2(x,-z-.1);return .010*sin(a*5+y*7)*max(0,min(1,(-y+.12)*2.2))+.006*sin(y*23+a*3)*max(0,1-abs(y+.30)*4)}
 const shell=ripple(body,wr)
 // apertura del viso: mandorla larga, bordo spesso arrotolato
 const open=(x,y,z)=>{const Y=y+.035,w=.335-.20*max(0,Y)**1.5-.30*max(0,-Y-.16);return max((hypot(x/max(.05,w),Y/.36)-1)*.27,-z+.06)}
 const inside=smooth(.12,ellipsoid(0,.06,-.03,.475,.47,.47),ellipsoid(0,-.2,.12,.31,.25,.40))
 const hood=cut(cut(shell,inside,.02),open,.045)
 const seam=(x,y,z)=>-.009*max(0,1-abs(abs(x)-.055)/.007)*(y>.15||z<-.3?1:0)*0
 P.push({name:'hood',mat:'cloth',tint:'#383c58',box:BOX,h:.0195,f:ripple(hood,seam)})
 P.push({name:'rim',mat:'cloth',tint:'#4a4f72',box:[-.5,-.55,0,.5,.5,.72],h:.0135,f:patch(shell,(x,y,z)=>max(abs(open(x,y,z)-.016)-.030,.03-z),.034,.026)})
 // cucitura lime sulla cresta: segue la punta
 const T=[[0,.50,.30],[0,.50,-.08],[.01,.60,-.27],[.045,.575,-.46],[.085,.46,-.585],[.10,.385,-.625]]
 const axis=z=>{let i=1;while(i<5&&z<T[i][2])i++;const a=T[i-1],b=T[i],t=max(0,min(1,(z-a[2])/(b[2]-a[2])));return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
 P.push({name:'crest',mat:'cloth',tint:'#b6ff3b',box:[-.12,.1,-.75,.22,.86,.6],h:.0095,f:patch(shell,(x,y,z)=>max(abs(abs(x-axis(z)[0])-.032)-.0095,z<-.1?axis(z)[1]-y+(z<-.6?1:0):.20-y,.055-open(x,y,z)),.0095)})
 // buio
 P.push({name:'dark',mat:'cloth',tint:'#07080d',box:[-.5,-.6,-.1,.5,.55,.55],h:.030,f:smooth(.10,ellipsoid(0,.03,-.02,.43,.42,.405),ellipsoid(0,-.27,.0,.28,.26,.33))})
 // occhi: ovali accesi con la palpebra diritta, uno un filo piu' sospettoso dell'altro
 const eye=(s,cut0,sl)=>{const e=ellipsoid(s*.142,.005,.375,.080,.112,.035);return inter(e,(x,y,z)=>(y-.005)-cut0-sl*(s*x-.142),.012)}
 P.push({name:'glow',eps:.35,mat:'glow',tint:'#b6ff3b',box:[-.3,-.15,.25,.3,.2,.5],h:.0115,f:union(eye(1,.052,.42),eye(-1,.030,.42))})
 P.push({name:'spark',mat:'glow',tint:'#f6ffd8',box:[-.3,-.15,.25,.3,.2,.5],h:.0085,f:union(ellipsoid(.150,-.012,.405,.030,.042,.014),ellipsoid(-.134,-.016,.405,.030,.040,.014))})
 // punto di domanda in rilievo sulla nuca
 const q=[];for(let i=0;i<=8;i++){const a=PI*.95-i/8*PI*1.42;q.push([-.085*cos(a),.13+.085*sin(a)])}
 q.push([.006,.028],[.0,-.035])
 const d2=(x,y)=>{let d=1;for(let i=1;i<q.length;i++){const [ax,ay]=q[i-1],[bx,by]=q[i],dx=bx-ax,dy=by-ay,t=max(0,min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));d=min(d,hypot(x-ax-dx*t,y-ay-dy*t))}return min(d-.024,hypot(x,y+.115)-.031)}
 P.push({name:'question',mat:'cloth',tint:'#b6ff3b',box:[-.2,-.28,-.75,.2,.2,-.3],h:.0095,f:patch(shell,(x,y,z)=>max(d2(x,y+.06),z+.2),.014,.010)})
 return P
}
