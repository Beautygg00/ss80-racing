// MATTE, "The Enlightened" (scheda 6.8): il gemello partito. Laurea magistrale in fisica, un Paese diverso ogni volta.
// Stesso viso e stesso corpo di Pietro (viso() in driver-pietro.js), vestito diverso. SOMIGLIANZA IPOTIZZATA: non ci sono foto.
// Capelli lunghi raccolti in una crocchia, fascia intrecciata sulla fronte, barba un po' piu' lunga.
// Vestito: maglietta tinta a spirale, gilet di lino, collana di perle di legno.
import {locksPart,locksGeo,lock,swoosh,comma,hang,shell,taper,cloud,hairTint,drawEye,proArm,torsoF,gloves,legs,shade,patch,sst,clamp} from './driver-pro.js'
import {viso,meta as gemello} from './driver-pietro.js'
import {rand} from './driver-base.js'
import {ellipsoid,cut,inter,grow,ripple,rgb,lerp3} from './sculpt.js'
const {min,max,abs,sin,cos,PI,hypot,atan2,exp,acos,floor}=Math
export const meta=gemello
export const eyes=(a,w,h,side)=>drawEye(a,w,h,side,{iris:meta.iris,r:.262,x:-.02,y:0})
const FASCIA=['#f0419c','#ffd23f','#2fe0c4','#6b3fd0'].map(rgb),PANNA=rgb('#fff4dc')
export default function matte(){
 const F=viso({stubble:{color:'#8a5c3c',k:.62}})
 const c=[0,.10,-.055],r=[.412,.478,.448],sh=shell(c,r),L=[],R=rand(37),rad=PI/180
 const dir=(a,e)=>[cos(e*rad)*sin(a*rad),sin(e*rad),cos(e*rad)*cos(a*rad)],NODO=dir(180,56)
 // tirata: dall'attaccatura fino alla crocchia, aderente, con un filo di gonfiore
 const tira=(a0,e0,w,K,o={})=>{const A=dir(a0,e0),B=NODO,W=acos(clamp(A[0]*B[0]+A[1]*B[1]+A[2]*B[2],-1,1)),p=[]
  for(let i=0;i<=6;i++){const t=i/6*(o.fin??.97),s0=sin((1-t)*W)/sin(W),s1=sin(t*W)/sin(W),k=.92+(K-.92)*sin(PI*min(1,t*.9+.07))**.7+.05*t**3,b=(o.bend??0)*sin(PI*t);p.push([0,1,2].map(q=>c[q]+(A[q]*s0+B[q]*s1+(q?0:b))*r[q]*k))}
  L.push(lock(p,w,{flat:.62,prof:taper(.24,3.2),out:c,sides:9,segs:14}))}
 for(let i=0;i<15;i++){const a=-62+i*124/14;tira(a+(R()-.5)*4,33-abs(a)*.12+(R()-.5)*3,.070,1.15+R()*.07,{bend:(R()-.5)*.05})}
 for(const s of [1,-1])for(const [a,e] of [[66,26],[74,14],[86,16],[97,10],[108,-2],[120,-12],[133,-20],[147,-26],[161,-29],[174,-30],[80,34],[104,28],[128,12],[150,0],[168,-6]])tira(s*a+(R()-.5)*5,e+(R()-.5)*4,.066,1.09+R()*.05,{bend:s*(R()-.5)*.03})
 // crocchia: gomitolo di ciocche che girano attorno al nodo
 const N=c.map((v,q)=>v+NODO[q]*r[q]*1.27),bun=shell(N,[.165,.155,.150])
 for(let j=0;j<3;j++)for(let i=0;i<6;i++){const a=i*60+j*22,p=[];for(let k=0;k<=5;k++){const t=k/5;p.push(bun.at(a+150*t,-46+j*38+44*t,.80+.26*sin(PI*t)))}L.push(lock(p,.062,{flat:.8,prof:taper(.3,1.8),out:N,sides:10,segs:12}))}
 for(const [a,b,w] of [[30,75,.030],[-70,60,.028],[150,30,.030],[215,40,.026]]){L.push(lock([bun.at(a,b,.8),bun.at(a+8,b+4,1.25),bun.at(a+24,b,1.62),bun.at(a+44,b-14,1.80)],w,{flat:.8,prof:taper(.2,1.2),out:N,sides:7,segs:8}))}
 // ciocche scappate: due lunghe davanti alle orecchie, qualcuna sulla nuca
 for(const [a,e,l,w] of [[63,18,.52,.040],[70,10,.40,.030],[-61,20,.58,.042],[-69,8,.36,.028]])L.push(swoosh(sh,a,e,a>0?-88:-92,l,w,a>0?26:-26,{base:1.0,puff:.10,rise:.10,flat:.6,sides:8,segs:12,sharp:1.4}))
 for(const a of [158,172,187,203])L.push(swoosh(sh,a,-27,-90+(R()-.5)*30,.20,.030,(R()-.5)*50,{base:.98,puff:.05,rise:.10,flat:.6,sides:7,segs:8,sharp:1.2}))
 const hairF=cloud(L),scalp=ellipsoid(0,.10,-.055,.416,.486,.450)
 // fascia: segue la testa, piu' bassa dietro; disegno a rombi
 const g0=ellipsoid(0,.10,-.110,.468,.525,.512),piano=(x,y,z)=>y-.302-.30*(z-.25),fascia=(x,y,z)=>{const d=abs(g0(x,y,z))-.013,e=abs(piano(x,y,z))-.040;return (min(max(d,e),0)+hypot(max(d,0),max(e,0))-.008)*.85}
 F.skin((x,y,z)=>min(hairF(x,y,z),fascia(x,y,z)))
 const H=hairTint('#7d5230',{light:1.8,deep:.42}),B=hairTint('#5b3a20',{light:1.3,deep:.8})
 F.parts.push(locksPart('hair',L,H,(x,y,z)=>min(hairF(x,y,z),scalp(x,y,z)),{k:.95}),locksPart('peli',F.brows,B,null,{mat:'cloth',dark:F.dark,k:.6}))
 F.parts.push({name:'fascia',mat:'cloth',eps:.45,box:[-.56,-.12,-.62,.56,.52,.56],h:.0125,f:fascia,color:(x,y,z)=>{const u=atan2(x,z+.055)*21/(2*PI),v=piano(x,y,z)/.040;if(abs(v)>.74)return FASCIA[3];return abs(u-floor(u)-.5)*2<.66?FASCIA[((floor(u)%3)+3)%3]:PANNA}})
 // nodo della fascia dietro, con le due code che scendono
 const code=[];for(const s of [1,-1])code.push(lock([[s*.02,.10,-.545],[s*.07,.03,-.60],[s*.10,-.10,-.605],[s*.15,-.26,-.58]],.042,{flat:.30,prof:t=>t<.1?t*8+.2:.85,out:[0,0,0],sides:8,segs:10}))
 F.parts.push({name:'code',mat:'cloth',geo:lod=>locksGeo(code,t=>FASCIA[floor(t*7)%4],()=>1,lod)})
 const sd=rgb('#5f3d20');F.parts.push({name:'scalp',mat:'cloth',eps:4,box:[-.52,-.50,-.58,.52,.66,.46],h:.032,f:inter(scalp,(x,y,z)=>max(.40-y-max(0,.20-z)*2.6,-.115-.07*max(0,-z)-y),.04),color:()=>sd})
 return F.parts
}
// ---------------------------------------------------------------- corpo
export function body(){
 const P=[],core=torsoF(.012),BX=[-.62,-.3,-.52,.62,.98,.62],add=(name,bone,f,box,h,tint,more={})=>P.push({name,bone,mat:'cloth',f,box,h,tint,...more}),zc=-.028
 const LINO='#ecdcb6',LINO2='#d9c08a'
 const folds=(x,y,z)=>.009*sin(13*y+2.6*sin(3.2*x+1)+(z>0?0:1.7))*exp(-(((y-.15)/.12)**2)),tee=ripple(grow(core,.006),folds)
 // tinta a spirale: braccia di colore che girano attorno al centro del petto
 const TIE=['#ff3f98','#ff8a2a','#ffe04a','#35d8a8','#3f8cf0','#8a48e0'].map(rgb)
 const giro=(u,v,k)=>{const d=hypot(u,v),a=atan2(v,u)/(2*PI)+d*1.55+k+.018*sin(d*70+u*31),q=((a*2%1)+1)%1*6,i=floor(q),f=sst(.55,1,q-i);return lerp3(lerp3(TIE[i%6],TIE[(i+1)%6],f),PANNA,.42*max(0,sin(d*46+a*9))**4)}
 add('tee','chest',inter(tee,(x,y,z)=>max(-.04-y,y-.655+.16*max(0,z)),.02),BX,.0145,'#fff',{eps:.5,color:(x,y,z)=>giro(x,y-.36,z<0?.3:0)})
 add('collo','chest',inter(grow(core,-.004),(x,y,z)=>y-.80,.02),[-.32,.50,-.34,.32,.86,.32],.016,'#ffc199',{mat:'skin'})
 add('collar','chest',(x,y,z)=>{const yy=y-.660+.16*max(0,z)+.02*z;return hypot(hypot(x,(z-zc)*1.02)-.238,yy*.8)-.022},[-.32,.52,-.34,.32,.76,.32],.0125,'#8a48e0')
 // gilet aperto con bordo cucito
 const V=(x,y,z)=>z<0?1:abs(x)-.150-.05*sst(.10,.60,y),gil=grow(core,.026)
 add('gilet','chest',cut(inter(ripple(gil,folds),(x,y,z)=>max(-.08-y,y-.625),.03),(x,y,z)=>max(V(x,y,z),-(core(x,y,z)+.06)),.014),BX,.018,LINO)
 add('bordo','chest',patch(grow(core,.034),(x,y,z)=>z<0?1:max(abs(V(x,y,z)-.024)-.019,-.08-y,y-.62),.013,.011),BX,.0125,LINO2)
 // collana: perle di legno e un ciondolo a spirale
 const arc=[],PR=[rgb('#8a4f28'),rgb('#c98a4b'),rgb('#2fe0c4')];for(let i=-10;i<=10;i++){const t=i/10,x=.200*sin(t*1.45),y=.385+.275*abs(t)**2.2;let z=.6;for(let k=0;k<40;k++)z-=(core(x,y,z)-.012)*.8;arc.push([x,y,z+.016])}
 const palla=(p,q)=>ellipsoid(...p,q,q,q),AR=arc.map((p,i)=>palla(p,i%4===2?.030:.024)),bx=[-.26,.32,.02,.26,.74,.46]
 add('perle','chest',(x,y,z)=>{let d=9;for(const f of AR)d=min(d,f(x,y,z));return d},bx,.0095,'#fff',{mat:'plastic',eps:.8,color:(x,y,z)=>{let b=9,n=0;arc.forEach((p,i)=>{const d=hypot(x-p[0],y-p[1],z-p[2]);if(d<b){b=d;n=i}});return PR[n%4===2?2:n%2]}})
 {const [x,y,z]=arc[10];add('ciondolo','chest',ellipsoid(x,y-.062,z+.004,.046,.046,.018),[x-.07,y-.13,z-.05,x+.07,y,z+.05],.008,'#ffce3a',{mat:'gold'})}
 // braccia nude, manica corta, bracciali di corda
 const A=proArm(.122,.100,.086),M=proArm(.158,.150,.110)
 add('arm','arm',inter(A.f,(x,y,z)=>.10-A.along(x,y,z),.01),A.box,.0155,'#ffc199',{mat:'skin'})
 add('sleeve','arm',ripple(inter(M.f,(x,y,z)=>A.along(x,y,z)-A.l1*.74,.020),(x,y,z)=>.006*sin(A.along(x,y,z)*40+2*A.ang(x,y,z))),A.box,.0145,'#fff',{eps:.5,color:(x,y,z)=>TIE[floor(((A.along(x,y,z)*13+A.ang(x,y,z)*.5)%6+6)%6)]})
 for(const [k,t] of [[.60,'#2fe0c4'],[.69,'#ffd23f'],[.77,'#f0419c']])add('corda','arm',(x,y,z)=>hypot(A.f(x,y,z)-.003,A.along(x,y,z)-(A.l1+A.l2*k))-.0145-.003*sin(A.ang(x,y,z)*14),A.box,.0115,t,{lod:k===.69?undefined:0})
 P.push(...legs({pants:'#3f6fa8',upper:'#b9854e',sole:'#5a3a22',accent:'#2fe0c4',lace:'#fff4dc'}),...gloves('matte'))
 return shade(P)
}
