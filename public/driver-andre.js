// ANDRE: capelli castani lisci e spettinati, frangia di lato, sopracciglia dritte e folte, nasone, occhi grigio-verdi, sorriso gentile.
// La faccia e' quella di prima del rifacimento del 29/12, rimessa su richiesta di Gigi. Il corpo e' quello della scheda: felpa nera, pile grigio,
// jeans, scarpe panna coi lacci rossi, macchina fotografica al collo, marsupio sulla schiena.
import {face,hang,shingles,hairColor} from './driver-base.js'
import {locksGeo,lock,proArm,torsoF,gloves,legs,shade,patch,sst} from './driver-pro.js'
import {ellipsoid,rbox,rcyl,union,smooth,cut,inter,grow,ripple,move,rotX,rotZ,rgb,lerp3} from './sculpt.js'
const {min,max,abs,sin,cos,PI,hypot,atan2,exp}=Math
export const meta={iris:'#7f9070'}
export default function andre(){
 const hair='#5b4030'
 const F=face({hair:'#3a271c',skin:'#f6bd96',wide:.96,h:.015,ridge:.5,nose:{w:.1,h:.088,l:.135,y:-.13,bridge:.056,top:.09,topZ:.42},
  jaw:{w:.29,chin:.15,chinY:-.44},mouth:{w:.13,curve:.034,open:.066,teeth:.5,tilt:.008,y:-.3},
  eye:{lid:.28,slant:-.04,x:.155,y:.035,z:.362,ry:.128,lash:.007},brow:{t:.036,slant:-.004,arch:.012,y:.2,x:.175,w:.112,z:.432}})
 const L=[],o={flat:.46,ridges:1,depth:.22,curl:false},add=(...p)=>L.push(hang(p,o))
 L.push(...shingles({a0:106,a1:254,n:6,w:.145,from:50,to:-34,r0:1,r1:1.02,flick:4,jit:6,seed:4,dir:1,out:.035,...o}),
  ...shingles({a0:94,a1:266,n:6,w:.155,from:66,to:-8,r0:1.05,r1:1.1,flick:5,jit:10,seed:9,dir:1,out:.035,...o}),
  ...shingles({a0:100,a1:290,n:5,w:.165,from:80,to:22,r0:1.18,r1:1.2,flick:6,jit:12,seed:21,dir:1,out:.035,...o}))
 // riga a destra (sua): il ciuffo grande attraversa la fronte e cade verso la sua sinistra, punte irregolari
 add([-36,68,1.12,.1],[-52,54,1.26,.13],[-66,32,1.2,.115],[-73,12,1.11,.075],[-67,-5,1.1,.017])
 add([-32,56,1.08,.08],[-43,46,1.2,.1],[-50,30,1.16,.078],[-45,16,1.13,.017])
 add([-34,48,1.06,.07],[-27,43,1.18,.095],[-15,31,1.17,.075],[-4,21,1.14,.017])
 add([10,76,1.15,.1],[52,60,1.33,.15],[74,36,1.25,.13],[80,13,1.13,.085],[71,-7,1.12,.017])
 add([-30,56,1.1,.09],[-13,51,1.29,.13],[9,38,1.26,.115],[24,27,1.18,.075],[32,18,1.15,.017])
 add([-34,68,1.14,.1],[-6,63,1.36,.15],[25,47,1.34,.14],[47,27,1.21,.09],[60,11,1.16,.017])
 const scalp=inter(ellipsoid(0,.09,-.035,.475,.475,.455),(x,y,z)=>max(z-.1-2.2*max(0,y-.24),-.17-y),.05)
 F.parts.push({name:'hair',mat:'hair',box:[-.8,-.6,-.85,.8,.8,.75],h:.0145,f:smooth(.035,scalp,...L),color:hairColor(hair,{lit:.45})})
 return F.parts
}
// ---------------------------------------------------------------- corpo
export function body(){
 const P=[],core=torsoF(.006),BX=[-.62,-.3,-.52,.62,.98,.62],add=(name,bone,f,box,h,tint,more={})=>P.push({name,bone,mat:'cloth',f,box,h,tint,...more}),zc=-.028,NERO='#262730',BORDO='#1b1c23'
 const folds=(x,y,z)=>.010*sin(14*y+2.8*sin(3.2*x+1)+(z>0?0:1.7))*exp(-(((y-.16)/.13)**2)),felpa=ripple(grow(core,.012),folds)
 add('felpa','chest',inter(felpa,(x,y,z)=>max(-.035-y,y-.68),.03),BX,.018,NERO)
 add('hem','chest',ripple(patch(grow(core,.014),(x,y,z)=>abs(y-.002)-.042,.022,.016),(x,y,z)=>-.006*abs(sin(atan2(x,z)*26))),BX,.0145,BORDO)
 // cappuccio abbassato: rotolo attorno al collo, sacca morbida dietro
 const roll=(x,y,z)=>{const a=atan2(x,z-zc),b=.5-.5*cos(a),Y=.655-.030*b+.03*(1-b),q=hypot(x,(z-zc)*.96)-(.262+.030*b);return hypot(q,(y-Y)*.82)-(.044+.030*b)}
 const sacca=ellipsoid(0,.575,-.295,.225,.155,.095),bocca=(x,y,z)=>hypot(x/.20,(y-.70)/.075,(z+.27)/.10)*.09-.075
 add('cappuccio','chest',cut(smooth(.05,roll,sacca),bocca,.03),[-.42,.36,-.46,.42,.80,.36],.0145,'#2d2e39')
 for(const s of [1,-1]){const p=[[s*.085,.640,.245],[s*.098,.560,.285],[s*.092,.470,.300],[s*.102,.395,.300]].map(([x,y,z])=>{let q=.6;for(let i=0;i<40;i++)q-=felpa(x,y,q)*.8;return [x,y,max(q+.014,y>.60?z:0),.0105]}),k=lock(p,0,{flat:1,sides:6,segs:12,out:[0,.4,-.1]}),col=rgb('#d9d6cf')
  P.push({name:'laccio'+s,bone:'chest',mat:'cloth',geo:lod=>locksGeo([k],()=>col,()=>1,lod)})}
 // collo di pile grigio con la zip
 const collo=(x,y,z)=>{const yy=y+.10*(z-zc),d=abs(hypot(x,(z-zc)*1.04)-(.232+.05*max(0,yy-.66)))-.020,e=abs(yy-.735)-.080;return min(max(d,e),0)+hypot(max(d,0),max(e,0))-.012}
 const g0=rgb('#8d8f97'),g1=rgb('#b9bbc2')
 add('pile','chest',cut(collo,(x,y,z)=>z<0?1:abs(x)-(.006+max(0,y-.70)*.42),.014),[-.38,.55,-.36,.38,.92,.36],.0125,'#a3a5ad',{color:(x,y,z)=>lerp3(g0,g1,.5+.5*sin(x*90+2*sin(y*70))*sin(y*95+z*80))})
 add('zip','chest',union(rbox(0,.655,.232,.022,.055,.016,.006),rbox(0,.612,.246,.028,.036,.016,.007)),[-.05,.56,.19,.05,.71,.28],.0085,'#cfd4dc',{mat:'plastic'})
 // marsupio a tracolla portato sulla schiena: e' quello che si vede in gara
 const fascia=(x,y)=>(x*.60+(y-.335)*.80),cinta=patch(grow(core,.022),(x,y,z)=>max(abs(fascia(x,y))-.030,abs(y-.33)-.30),.014,.012)
 add('cinta','chest',cinta,BX,.0135,'#5a62d8')
 const G=(f,z=0)=>move(rotX(rotZ(f,-.62),.10),0,.300,-.315+z)
 add('marsupio','chest',G(ripple(rbox(0,0,0,.37,.185,.135,.062),(x,y,z)=>-.005*cos(x*26)*sst(0,-.05,z))),[-.32,.05,-.46,.32,.55,-.16],.0135,'#5a62d8',{color:(x,y,z)=>lerp3(rgb('#5a62d8'),rgb('#2b3063'),sst(-.008,.012,.02-(y-.300)*.81-x*.58-.045))})
 const cord=[];for(let i=0;i<=6;i++){const t=i/6*2-1,u=t*.135,v=(i%2?1:-1)*.040+.018;cord.push([u*cos(.62)+v*sin(.62),.300-u*sin(.62)+v*cos(.62),-.392])}
 const CR=rgb('#ff4a3d'),ck=[];for(let i=0;i<6;i++)ck.push(lock([cord[i],[0,1,2].map(q=>(cord[i][q]+cord[i+1][q])/2-(q===2?.004:0)),cord[i+1]],.0085,{flat:1,prof:()=>1,sides:5,segs:3,out:[0,.3,0]}))
 P.push({name:'corde',bone:'chest',mat:'cloth',geo:lod=>locksGeo(ck,()=>CR,()=>1,lod)})
 // macchina fotografica al collo
 const Q=f=>move(rotX(f,-.12),0,.285,.350)
 add('macchina','chest',Q(rbox(0,-.012,0,.250,.110,.082,.024)),[-.18,.15,.24,.18,.45,.50],.0105,'#2b2c34',{mat:'plastic'})
 add('calotta','chest',Q(union(rbox(0,.052,0,.250,.040,.080,.016),rbox(0,.082,0,.085,.045,.066,.014),rcyl(-.088,.080,0,.020,.022,.007))),[-.18,.24,.24,.18,.45,.50],.0095,'#d5d8de',{mat:'plastic'})
 const cil=(R0,z0,z1)=>(x,y,z)=>{const d=hypot(x,y+.010)-R0,e=abs(z-(z0+z1)/2)-(z1-z0)/2;return min(max(d,e),0)+hypot(max(d,0),max(e,0))-.006}
 add('obiettivo','chest',Q(union(cil(.056,.03,.074),cil(.049,.06,.104))),[-.10,.18,.33,.10,.38,.50],.0095,'#3a3c46',{mat:'plastic'})
 add('vetro','chest',Q(ellipsoid(0,-.010,.104,.040,.040,.014)),[-.08,.20,.42,.08,.36,.50],.0085,'#5fb4ff',{mat:'plastic',color:(x,y)=>lerp3(rgb('#2d5fb0'),rgb('#c9ecff'),sst(-.02,.035,(y-.28)*.8-x*.6))})
 add('bollino','chest',Q(ellipsoid(.088,.082,.006,.017,.010,.017)),[.04,.33,.30,.14,.42,.42],.0075,'#ff4a3d',{mat:'plastic',lod:0})
 const TR=rgb('#f3e2b8');for(const s of [1,-1]){const p=[[s*.128,.325],[s*.150,.41],[s*.185,.51],[s*.205,.60],[s*.200,.665]].map(([x,y],i)=>{let q=.6;for(let k=0;k<40;k++)q-=felpa(x,y,q)*.8;return [x,y,i?q+.012+(i>2?.030:0):.350,.020]}),k=lock(p,0,{flat:.32,sides:7,segs:12,out:[0,.35,-.1]});P.push({name:'tracolla'+s,bone:'chest',mat:'cloth',geo:lod=>locksGeo([k],()=>TR,()=>1,lod)})}
 // maniche
 const A=proArm(.134,.116,.098)
 add('sleeve','arm',ripple(A.f,A.wr),A.box,.0165,NERO)
 add('cufflet','arm',ripple(inter(grow(A.f,.013),(x,y,z)=>abs(A.along(x,y,z)-(A.l1+A.l2*.75))-.040,.014),(x,y,z)=>-.006*abs(sin(A.ang(x,y,z)*9))),A.box,.0135,'#8d8f97')
 P.push(...legs({pants:'#3f6aa6',upper:'#efe5cf',sole:'#24252c',accent:'#ff3b30',lace:'#ff3b30'}),...gloves('andre'))
 return shade(P)
}
