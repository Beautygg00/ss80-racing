// CORPO dei piloti: busto seduto, braccia e guantoni che stringono il volante. Codice puro (niente three), come driver-base.js.
// Spazio: origine = seduta (bacino), fronte +Z, +X = sinistra del pilota. Si scolpisce solo il braccio SINISTRO: character.js lo specchia.
// Ogni pezzo ha bone: 'chest' | 'hips' | 'arm' (spalla->polso, piega al gomito) | 'hand' | 'tail'. smooth = niente ombra propria.
import * as S from './sculpt.js'
const {sphere,ellipsoid,cone,rbox,torus,rcyl,tube,union,smooth,cut,inter,grow,mirror,move,rotX,rotY,rotZ,rgb,lerp3,blob,plane,ripple,shellOf,bound}=S
const {min,max,abs,sin,cos,PI,hypot,sqrt,atan2,round,exp}=Math

// --- misure condivise con character.js -----------------------------------------
export const RIG=(()=>{
 const tilt=PI/6,R=.33,wheel=[0,.52,.70],grip=.26            // volante e angolo di presa (rad sopra le 9 e le 3)
 const toRoot=([x,y,z])=>[wheel[0]+x,wheel[1]+y*cos(tilt)-z*sin(tilt),wheel[2]+y*sin(tilt)+z*cos(tilt)]
 const roll=.34                                              // la mano ruota attorno alla corona: dorso verso l'esterno e in avanti
 // mano -> volante: gira di roll attorno alla corona (Y), poi di grip attorno al mozzo (Z), poi va sulla corona
 const handToWheel=([x,y,z])=>{const c=cos(roll),s=sin(roll),X=x*c-z*s,Z=x*s+z*c,g=cos(grip),h=sin(grip);return [X*g-y*h+R*g,X*h+y*g+R*h,Z]}
 const wrist=toRoot(handToWheel([.175,-.05,-.165]))
 return {tilt,R,wheel,grip,roll,shoulder:[.265,.575,-.02],elbow:[.515,.40,.27],wrist,head:[0,1.28,.02],headScale:1.15,chest:[0,.12,-.02],tail:[.10,.70,-.26],fist:toRoot(handToWheel([0,0,0])),toRoot,handToWheel}
})()
// porta una scultura dallo spazio mano allo spazio radice (inversa di toRoot(handToWheel(p)))
const inHand=f=>{const {tilt,wheel,R,grip,roll}=RIG,ct=cos(tilt),st=sin(tilt),g=cos(grip),h=sin(grip),c=cos(roll),s=sin(roll);return (x,y,z)=>{
 y-=wheel[1];z-=wheel[2];const v=y*ct+z*st,w=-y*st+z*ct;x-=R*g;const q=v-R*h,X=x*g+q*h,Y=-x*h+q*g
 return f(X*c+w*s,Y,-X*s+w*c)}}

// --- tavola dei vestiti -----------------------------------------------------------
const WHITE='#fbfaf6'
export const OUTFITS={
 gere:{top:'#1d2c55',sleeve:'tee',shirt:'#a9cdf0',stripe:'#4f86c9',collar:'shirt',pants:'#39507c',glove:WHITE,trim:'#1668e8'},
 nick:{top:'#d8211c',sleeve:'long',collar:'racer',accent:'#ffc21a',pants:'#23242c',glove:WHITE,trim:'#ffc21a',cuff:'#9d1015'},
 ale:{top:'#1d1d22',sleeve:'short',collar:'crew',skin:'#e9b48c',chain:1,pants:'#5b2430',glove:WHITE,trim:'#1fae62'},
 gabri:{top:'#1c7a4d',sleeve:'long',sleeveTint:'#cfd3da',collar:'turtle',collarTint:'#d9dce2',knit:'cable',pants:'#2b2d38',glove:WHITE,trim:'#6a35d9'},
 andre:{top:'#93a0dc',sleeve:'long',collar:'crew',knit:'wool',strap:1,pants:'#38455f',glove:WHITE,trim:'#ff7a1a'},
 pietro:{glove:WHITE,trim:'#2a4fb8'}, // corpo suo in driver-pietro.js
 matte:{glove:WHITE,trim:'#2fe0c4'}, // corpo suo in driver-matte.js
 tommi:{glove:WHITE,trim:'#e0b04a'}, // corpo suo in driver-tommi.js
 alle:{glove:WHITE,trim:'#12a5a0'}, // corpo suo in driver-alle.js
 tonino:{top:'#2f7d3c',sleeve:'long',collar:'cardigan',shirt:'#f3efe2',knit:'rib',belly:.06,pants:'#8b8f97',glove:'#c98a4b',trim:'#7c4a22'},
 misterioso:{top:'#383c58',sleeve:'long',collar:'hoodie',accent:'#b6ff3b',pants:'#1b1d28',glove:'#171922',trim:'#b6ff3b',line:'#b6ff3b'}
}
// striscia cucita: segue la superficie f, limitata dalla maschera m, con i bordi tondi (niente scalini)
export const patch=(f,m,t,r=t*.9)=>(x,y,z)=>{const a=abs(f(x,y,z))-t+r,b=m(x,y,z)+r;return min(max(a,b),0)+hypot(max(a,0),max(b,0))-r}
// anello inclinato attorno al proprio centro: il davanti scende
const ring=(y,z,R,q,t)=>move(rotX(torus(0,0,0,R,q),t),0,y,z)
const soft=(d,w=.012)=>max(0,min(1,.5-d/w))                   // 1 dentro, 0 fuori, bordo sfumato (niente scalini)
const TORSO=[-.62,-.3,-.5,.62,.98,.62]

export default function body(id){
 const o={pants:'#3a4660',glove:WHITE,trim:'#d8211c',collar:'crew',sleeve:'long',belly:0,...OUTFITS[id]}
 const P=[],top=rgb(o.top),B=o.belly
 const add=(name,bone,f,box,h,tint,more={})=>P.push({name,bone,mat:'cloth',f,box,h,tint,...more})
 // ---- busto: pancia morbida, spalle tonde, schiena appena curva
 const core=smooth(.16,
  ellipsoid(0,.07,-.02+B*.5,.335+B,.21,.275+B),
  ellipsoid(0,.35,-.005+B*.6,.325+B*.8,.30,.255+B*.7),
  mirror(ellipsoid(.235,.545,-.02,.135,.125,.135)),
  cone(0,.42,-.02,.22,0,.475,-.03,.20))
 const folds=(x,y,z)=>.0075*sin(13*y+2.6*sin(3.2*x+1)+(z>0?0:1.7))*exp(-(((y-.17)/.15)**2))
 const th=(x,z)=>atan2(x,z)*.33                             // coordinata "a metri" attorno al busto
 const cable=(x,y,z)=>{const u=th(x,z),n=round(u/.15),d=u-n*.15,p=y*2*PI/.17+n*1.3
  const a=max(0,1-((d-.026*sin(p))/.024)**2),b=max(0,1-((d+.026*sin(p))/.024)**2),r=max(0,1-((abs(d)-.066)/.010)**2)
  return -(.017*max(a*(.75+.25*cos(p)),b*(.75-.25*cos(p)))+.007*r)}
 const wool=(u,v)=>-.0055*abs(sin(u*PI/.036))*(.72+.28*sin((v+abs(((u/.036)%1+1)%1-.5)*.03)*2*PI/.034))
 const rib=u=>-.0045*abs(sin(u*PI/.03))
 const knit=o.knit==='cable'?cable:o.knit==='wool'?(x,y,z)=>wool(th(x,z),y):o.knit==='rib'?(x,y,z)=>rib(th(x,z)):folds
 let shirt=ripple(o.knit==='cable'?grow(core,.016):core,knit)
 shirt=inter(shirt,plane(0,-1,0,.03),.05)                    // orlo in basso
 const hem=inter(ripple(grow(core,.014),(x,y,z)=>o.knit?rib(th(x,z)):0),(x,y,z)=>abs(y-.005)-.035,.02)
 const hSh=o.knit?.0135:.021
 let front=null
 if(o.collar==='cardigan')front=(x,y,z)=>z<0?1:abs(x)-max(.018,(y-.30)*.42)          // scollo a V del cardigan
 if(o.collar==='racer')front=(x,y,z)=>z<0?1:abs(x)-max(0,(y-.50)*.75)
 const nr=/shirt|cardigan|racer/.test(o.collar)?.165:.200,neckHole=smooth(.05,cone(0,.66,-.03,nr,0,.95,-.03,nr),ellipsoid(0,.72,.10,.13,.12,.13))
 let topF=smooth(.012,shirt,hem)
 const neckBase=o.collar==='turtle'?rcyl(0,.52,-.03,.252,.27,.03):rcyl(0,.52,-.035,.206,.30,.03),dress=front?core:smooth(.09,core,neckBase)
 if(!front)topF=smooth(.09,topF,neckBase)
 if(front)topF=cut(topF,(x,y,z)=>max(front(x,y,z),-(core(x,y,z)+.02)),.015)
 const colorTop=o.knit==='wool'?(x,y,z)=>{const n=sin(x*61+sin(y*47)*2)*sin(z*53+y*71);return lerp3(top,n>0?[.55,.6,.9]:[.2,.24,.5],.16*abs(n))}:null
 add('torso','chest',topF,TORSO,hSh,o.top,colorTop?{color:colorTop}:{})
 // ---- colletti
 const ringAt=(y0,y1,r0,r1,t,zc=-.025,tiltF=.10)=>(x,y,z)=>{  // colletto a tronco di cono, piu' basso davanti
  const yy=y+tiltF*(z-zc),k=(yy-y0)/(y1-y0),r=r0+(r1-r0)*max(-.2,min(1.2,k)),d=abs(hypot(x,(z-zc)*1.04)-r)-t*.5
  const e=abs(yy-(y0+y1)/2)-(y1-y0)/2;return min(max(d,e),0)+hypot(max(d,0),max(e,0))-t*.5}
 const CB=[-.42,.35,-.42,.42,1,.46]
 if(o.collar==='crew')add('collar','chest',ring(.672,-.03,.214,.036,.12),CB,.0135,o.knit?'#7f8ccf':'#2b2b33')
 if(o.collar==='turtle'){
  const neck=ripple(smooth(.02,ringAt(.60,.80,.225,.215,.036),ring(.795,-.025,.218,.036,.10)),(x,y,z)=>1.3*rib(atan2(x,z)*.14))
  add('collar','chest',neck,CB,.0135,o.collarTint)
  add('vneck','chest',ring(.655,-.03,.245,.034,.10),CB,.013,'#166340')
 }
 if(o.collar==='shirt'||o.collar==='cardigan'){
  const c0=rgb(o.shirt),c1=rgb(o.stripe||o.shirt)
  const stand=ringAt(.62,.76,.222,.235,.022)
  const gap=(x,y,z)=>z<0?1:abs(x)-(.012+max(0,(y-.56))*.55)
  // vela ripiegata: scende dal bordo alto verso l'esterno, con le due punte davanti
  const leaf=(x,y,z)=>{const a=abs(x),zc=-.025,yy=y+.10*(z-zc),pt=.085*exp(-(((a-.15)/.075)**2))*(z>.05?1:0),k=(.775-yy)/.13
   const r=.238+.085*max(0,min(1.6,k)),d=abs(hypot(x,(z-zc)*1.04)-r)*.86-.010,e=max(yy-.772,((.672-pt)-yy)*.72);return min(max(d,e),0)+hypot(max(d,0),max(e,0))-.009}
  add('collar','chest',cut(smooth(.02,stand,leaf),gap,.012),CB,.0115,o.shirt,o.stripe?{color:(x,y,z)=>lerp3(c0,c1,.8*soft(abs(((atan2(x,z)*.27/.042)%1+1)%1-.5)*.042-.008,.009))}:{})
 }
 if(o.collar==='cardigan'){
  add('shirtfront','chest',cut(grow(core,-.012),neckHole,.02),[-.3,.0,.06,.3,.70,.5],.015,o.shirt)
  const edge=patch(core,(x,y,z)=>z<.02?1:abs(front(x,y,z)-.012)-.026,.018,.012)
  add('placket','chest',cut(inter(edge,plane(0,-1,0,.02),.01),neckHole,.01),[-.45,-.05,0,.45,.8,.5],.0125,'#246a31')
  for(const y of [.09,.19,.29])add('button','chest',rcyl(-.03,y,.292+B*1.35-(y-.2)**2*.6,.021,.022,.007,'z'),[-.08,y-.05,.2,.02,y+.05,.45],.008,'#6b3f1f',{mat:'plastic',lod:0})
 }
 if(o.collar==='racer'){
  const gap=(x,y,z)=>z<0?1:abs(x)-(.02+max(0,(y-.55))*.62)
  add('collar','chest',cut(ringAt(.60,.835,.232,.292,.034),gap,.02),CB,.0135,o.accent)
  add('undershirt','chest',cut(grow(core,-.01),neckHole,.02),[-.25,.3,.06,.25,.70,.4],.018,'#f4f1e8')
  add('zip','chest',patch(core,(x,y,z)=>z<0?1:max(abs(x)-.013,y-.505,-y+.03),.012),[-.06,0,.1,.06,.55,.4],.008,'#ffc21a')
  // due strisce chiare sulle spalle e la fascia sul petto/schiena, come la tuta dell'illustrazione
  add('stripes','chest',patch(core,(x,y,z)=>{const q=y-.40+.20*abs(x);return max(min(abs(q)-.034,abs(q-.070)-.013),z>0?-(abs(x)-.03):-1)},.010),TORSO,.012,'#fff3d0')
 }
 if(o.collar==='hoodie'){
  add('pocket','chest',inter(shellOf(core,.022),(x,y,z)=>z<0?1:max(abs(x)-.20+max(0,y-.13)*.55,abs(y-.14)-.085),.03),[-.35,0,0,.35,.35,.45],.013,'#2f334c')
  for(const s of [1,-1])add('cord','chest',smooth(.01,tube([[s*.075,.62,.25,.012],[s*.085,.53,.285,.012],[s*.08,.43,.275,.012]]),cone(s*.08,.43,.275,.017,s*.08,.395,.272,.017)),[-.14,.35,.1,.14,.68,.35],.007,'#e8ffd0',{lod:0})
  // sciarpa lime: due giri grossi + il nodo e la coda che sventola dietro (bone 'tail')
  const sf=(x,y,z)=>.006*sin(atan2(x,z)*9+y*40)
  add('scarf','chest',ripple(smooth(.03,ring(.70,-.02,.250,.070,.14),rotZ(ring(.780,-.02,.232,.058,.05),.05),ellipsoid(.10,.70,-.275,.075,.065,.055)),sf),CB,.016,o.accent)
  const tail=(ax,bx,k)=>{const pts=[[ax,.70,-.29],[ax+.05*k,.68,-.44],[ax+.09*k,.60,-.60],[bx,.58,-.80]]
   return (x,y,z)=>{const t=max(0,min(1,(-z-.27)/.53)),i=min(2,(t*3)|0),f=t*3-i,cx=pts[i][0]+(pts[i+1][0]-pts[i][0])*f,cy=pts[i][1]+(pts[i+1][1]-pts[i][1])*f+.012*sin(x*40)
    const w=.055+.035*t,dx=abs(x-cx)-w,dy=abs(y-cy)-.004,dz=max(-z-.80,z+.27);const a=max(dx,0),b=max(dy,0),c=max(dz,0);return (hypot(a,b,c)-.013)*.75}}
  add('tail','tail',union(tail(.10,.26,1),tail(.06,-.02,-.6)),[-.2,.45,-.86,.42,.78,-.22],.0135,o.accent)
 }
 // ---- accessori
 if(o.chain)add('chain','chest',ripple(patch(grow(dress,.022),(x,y,z)=>abs(y-.612+.36*(z+.2))*.94-.019,.012,.012),(x,y,z)=>-.0025*sin(atan2(x,z)*44)),[-.42,.36,-.42,.42,.78,.42],.0085,'#ffcf4a',{mat:'gold'})
 if(o.strap){
  const n=plane(.80,.60,0,.285),b=(x,y,z)=>abs(n(x,y,z))-.040
  add('strap','chest',patch(grow(dress,.016),b,.018,.012),TORSO,.012,'#17171c')
  add('buckle','chest',move(rotZ(cut(rbox(0,0,0,.115,.085,.03,.014),rbox(0,0,0,.065,.04,.08,.008)),.93),.165,.255,.268),[.02,.12,.15,.32,.40,.36],.009,'#d9dde4',{mat:'metal',lod:0})
 }
 if(o.steth){
  const r=.022,lay=(x,y)=>{let z=.6;for(let i=0;i<40;i++){const d=core(x,y,z);if(d<.012)break;z-=d*.8}return z}
  const L=[[.262,.69,-.03],[.235,.63,.12],[.17,.52,0],[.10,.40,0],[.03,.33,0]].map(([x,y,z],i)=>[x,y,i>1?lay(x,y)+.012:z,r])
  const M=[[-.262,.69,-.03],[-.235,.63,.12],[-.17,.52,0],[-.10,.41,0],[.03,.33,0]].map(([x,y,z],i)=>[x,y,i>1?lay(x,y)+.012:z,r])
  add('steth','chest',union(tube([[-.262,.69,-.03,r],[-.205,.712,-.215,r],[0,.725,-.295,r],[.205,.712,-.215,r],[.262,.69,-.03,r]],6),tube(L,6),tube(M,6),tube([[.03,.33,lay(.03,.33)+.012,r],[.05,.24,lay(.05,.24)+.012,r],[.10,.17,lay(.1,.17)+.014,r]],5)),[-.32,.1,-.36,.32,.82,.42],.010,'#3a4150')
  const z=lay(.12,.15)
  add('stethdisc','chest',rotX(smooth(.01,rcyl(.12,.15,0,.062,.030,.01,'z'),rcyl(.12,.15,.016,.042,.03,.01,'z')),0),[.02,.05,-.1,.22,.25,.1],.009,'#dfe5ec',{mat:'metal',shift:[0,0,z+.018]})
 }
 // ---- gambe: cosce e stinchi che spariscono nell'abitacolo
 add('legs','hips',smooth(.06,ellipsoid(0,-.02,.0,.32+B*.6,.17,.26),mirror(cone(.14,.0,.06,.15,.185,.05,.46,.125)),mirror(cone(.185,.05,.46,.12,.18,-.12,.70,.095))),[-.5,-.3,-.35,.5,.3,.85],.028,o.pants)

 // ---- braccio sinistro
 const Sx=RIG.shoulder,E=RIG.elbow,W=RIG.wrist,mixP=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 const ax=(a,b)=>{const d=b.map((v,i)=>v-a[i]),l=hypot(...d);return (x,y,z)=>((x-a[0])*d[0]+(y-a[1])*d[1]+(z-a[2])*d[2])/l}
 const up=ax(Sx,E),fo=ax(E,W),lu=hypot(...E.map((v,i)=>v-Sx[i])),lf=hypot(...W.map((v,i)=>v-E[i]))
 const along=(x,y,z)=>{const u=up(x,y,z);return u<lu*.98?u:lu+max(0,fo(x,y,z))}  // metri dalla spalla
 const AB=[.05,.05,-.3,.80,.80,.85]
 const armF=(r0,r1,r2,r3)=>smooth(.05,cone(...Sx,r0,...E,r1),cone(...E,r1*1.0,...mixP(E,W,.97),r3))
 const wr=(x,y,z)=>{const s=along(x,y,z);return .0075*sin(s*52+6*sin(z*9))*exp(-(((s-lu)/.085)**2))+.005*sin(s*60+4*x)*exp(-(((s-lu-lf*.75)/.07)**2))}
 const ang=(x,y,z)=>atan2(y-E[1]-(W[1]-E[1])*.5,x-E[0]-(W[0]-E[0])*.5)*.1
 const sl=o.sleeveTint||o.top
 if(o.sleeve==='long'){
  let f=armF(o.knit==='cable'?.116:.138,.112,0,.092)
  f=o.knit==='wool'?ripple(f,(x,y,z)=>wool(ang(x,y,z)+.02,along(x,y,z))+.6*wr(x,y,z)):o.knit==='rib'?ripple(f,(x,y,z)=>.8*rib(ang(x,y,z)*1.4)+.6*wr(x,y,z)):ripple(f,wr)
  add('sleeve','arm',f,AB,o.knit&&o.knit!=='cable'?.0145:.018,sl,colorTop?{color:colorTop}:{})
  if(o.knit==='cable')add('armhole','chest',mirror((x,y,z)=>{const u=up(x,y,z),t=u/lu,cx=x-Sx[0]-(E[0]-Sx[0])*t,cy=y-Sx[1]-(E[1]-Sx[1])*t,cz=z-Sx[2]-(E[2]-Sx[2])*t;return hypot(hypot(cx,cy,cz)-.124,(u-.030)*.8)-.030+.8*rib(atan2(cy,cz)*.076)}),[-.62,.25,-.35,.62,.85,.35],.0135,'#166340')
  if(o.collar==='racer')add('armstripe','arm',patch(armF(.138,.112,0,.092),(x,y,z)=>{const q=(y-E[1])*.55-(x-E[0])*.83+.02;const a=(x-Sx[0])*.72+(y-Sx[1])*.69;return max(min(abs(along(x,y,z)-.16)-.024,abs(along(x,y,z)-.218)-.012),along(x,y,z)-lu)},.010),AB,.012,'#fff3d0')
  if(o.collar==='hoodie')add('armstripe','arm',patch(armF(.138,.112,0,.092),(x,y,z)=>abs(along(x,y,z)-lu*.62)-.019,.010),AB,.012,o.accent)
 }else{
  if(o.sleeve==='short')add('forearm','arm',smooth(.04,cone(...Sx,.09,...E,.088),cone(...E,.088,...mixP(E,W,.4),.092),cone(...mixP(E,W,.4),.092,...W,.074)),AB,.018,o.skin,{mat:'skin'})
  if(o.sleeve==='tee'){const c0=rgb(o.shirt),c1=rgb(o.stripe)
   add('undersleeve','arm',ripple(armF(.10,.108,0,.09),wr),AB,.0135,o.shirt,{color:(x,y,z)=>lerp3(c0,c1,.8*soft(abs(((ang(x,y,z)/.034)%1+1)%1-.5)*.034-.0065,.009))})}
  // manica corta svasata, con lo spessore del tessuto
  const end=lu*.80,sleeve=(x,y,z)=>cone(...Sx,.140,...E,.142)(x,y,z)
  add('sleeve','arm',ripple(cut(inter(sleeve,(x,y,z)=>up(x,y,z)-end,.018),inter(grow(sleeve,-.030),(x,y,z)=>-(up(x,y,z)-end+.035),.02),.012),()=>0),AB,.0165,o.top)
 }
 // ---- guantone: palmo gonfio, quattro dita grosse attorno alla corona, pollice sopra, polsino arrotolato
 const HB=[.02,.12,.28,.82,.98,1.06]
 const fingers=[-.126,-.043,.041,.118].map((y,i)=>{const k=[.93,1.04,1.04,.94][i],b=(i-1.5)*.006
  return tube([[.135,y*.9,.045,.050*k],[.082,y,.112,.053*k],[-.012,y+b,.128,.052*k],[-.092,y+b,.066,.050*k],[-.098,y+b,-.022,.047*k]],4)})
 const palm=smooth(.06,ellipsoid(.128,-.004,-.015,.088,.168,.115),ellipsoid(.115,-.05,-.075,.085,.12,.085),ellipsoid(.10,.03,.05,.075,.14,.07))
 const thumb=tube([[.105,.03,-.085,.064],[.055,.105,-.108,.060],[-.012,.155,-.098,.055],[-.058,.180,-.072,.049]],4)
 const rim=torus(-RIG.R,0,0,RIG.R,.036,'z')                    // spazio lasciato alla corona
 const hand=cut(smooth(.024,smooth(.020,...fingers),smooth(.03,palm,thumb)),(x,y,z)=>hypot(x+.0,z)-.038,.01)
 const wl=[.175,-.05,-.165],dir=(()=>{ // direzione dell'avambraccio nello spazio mano
  const back=p=>{const {tilt,wheel,R,grip,roll}=RIG;let y=p[1]-wheel[1],z=p[2]-wheel[2];const v=y*cos(tilt)+z*sin(tilt),w=-y*sin(tilt)+z*cos(tilt),x=p[0]-R*cos(grip),q=v-R*sin(grip),X=x*cos(grip)+q*sin(grip),Y=-x*sin(grip)+q*cos(grip);return [X*cos(roll)+w*sin(roll),Y,-X*sin(roll)+w*cos(roll)]}
  const e=back(E),d=e.map((v,i)=>v-wl[i]),l=hypot(...d);return d.map(v=>v/l)})()
 const cu=(x,y,z)=>(x-wl[0])*dir[0]+(y-wl[1])*dir[1]+(z-wl[2])*dir[2]
 const cr=(x,y,z)=>{const t=cu(x,y,z);return hypot(x-wl[0]-dir[0]*t,y-wl[1]-dir[1]*t,z-wl[2]-dir[2]*t)}
 const cuffT=(t0,R,r)=>(x,y,z)=>hypot(cr(x,y,z)-R,cu(x,y,z)-t0)-r
 const bell=(x,y,z)=>{const t=cu(x,y,z),R=.092+.030*max(0,min(1,(t+.03)/.10));const a=cr(x,y,z)-R,b=abs(t-.0)-.045;return min(max(a,b),0)+hypot(max(a,0),max(b,0))-.012}
 const glove=smooth(.035,hand,cone(.135,-.025,-.07,.092,...wl,.088),bell)
 const gm=o.nitrile?'leather':'cloth'
 add('glove','hand',inHand(glove),HB,.0145,o.glove,{mat:gm})
 add('cuff','hand',inHand(cuffT(.052,.104,.027)),HB,.0125,o.nitrile?o.glove:o.glove===WHITE?o.glove:o.trim,{mat:gm})
 if(!o.nitrile)add('cuffband','hand',inHand(cuffT(.012,.108,.0125)),HB,.0095,o.trim,{lod:0})
 // riempie il pugno quando la mano lascia il volante (osso 'fist', invisibile durante la guida)
 add('fist','fist',inHand(smooth(.02,ellipsoid(-.004,.0,.0,.070,.150,.072),ellipsoid(-.05,.03,-.04,.05,.09,.05))),HB,.019,o.glove,{mat:gm})
 // le tre cuciture sul dorso
 const line=y0=>(x,y,z)=>{const t=(z+.10)/.17,yy=y0*(.72+.34*max(0,min(1,t)));return max(abs(y-yy)-.0085,-z-.085-abs(y0)*.25,z-.085,-(x-.05))}
 add('seams','hand',inHand(patch(glove,union(line(-.075),line(0),line(.075)),.0075)),HB,.0065,o.line||(o.glove===WHITE?'#454a58':o.trim),{lod:.01})
 return P
}
