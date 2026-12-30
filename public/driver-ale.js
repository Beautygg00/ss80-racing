// ALE: chioma castana lunga e mossa che si gonfia sopra le orecchie, barba piena rossiccia, occhiali neri tondeggianti, sorriso placido.
// Vestito come nelle foto: maglietta nera, catenina d'oro, pantaloncini bordeaux, braccialetto di perline.
import {rimGeo,proFace,locksPart,locksGeo,lock,comma,hang,shell,taper,cloud,hairTint,drawEye,proArm,torsoF,gloves,legs,shade,patch,clamp,sst} from './driver-pro.js'
import {rand} from './driver-base.js'
import {ellipsoid,union,smooth,cut,inter,grow,mirror,ripple,torus,move,rotX,rgb,lerp3} from './sculpt.js'
const {min,max,abs,sin,cos,PI,hypot,atan2,exp,sign}=Math
const EYE={x:.180,y:.022,z:.262,rx:.150,ry:.140,rz:.136,hw:.126,up:.068,low:.078,slant:-.004,skew:.10}
export const meta={iris:'#6e3c1b',pro:{eye:EYE,lid:'#f0ab80'},gaze:.5}
export const eyes=(a,w,h,side)=>drawEye(a,w,h,side,{iris:meta.iris,r:.262,x:-.03,y:0})
const SKIN='#ffc096'
export default function ale(){
 const M={y:-.300,w:.190,curve:.066,tilt:.010}
 const F=proFace({skin:SKIN,blush:'#ec6c4c',wide:.92,eye:EYE,open:.115,
  nose:{y:-.142,z:.482,rx:.086,ry:.078,rz:.092,wing:.044,wy:-.154,bridge:.042,by:.07,bz:.400},
  jaw:{w:.322,y:-.255,h:.225,cw:.160,cy:-.425,cz:.220,ch:.100},cheek:{x:.232,y:-.130,z:.295,rx:.120,ry:.090,rz:.090},
  mouth:{...M,pow:2,lip:.6,crease:0},ear:{x:.468,y:-.085,s:.98},
  brow:{pts:[[.058,.158,.030],[.120,.182,.041],[.205,.206,.042],[.290,.196,.031],[.355,.146,.006]],raise:.024,lift:.024,flat:.62}})
 // --- chioma: tutto parte da una riga spostata a destra, la massa cade verso sinistra. Niente e' speculare ---
 const sh=shell([0,.12,-.06],[.490,.520,.495]),L=[],R=rand(41),rad=PI/180
 const dir=(az,el)=>[cos(el*rad)*sin(az*rad),sin(el*rad),cos(el*rad)*cos(az*rad)],nrm=v=>{const l=hypot(...v)||1;return v.map(q=>q/l)}
 const RIGA=dir(-52,66),spazio=(u,k)=>[u[0]*.490*k,.12+u[1]*.520*k,-.06+u[2]*.495*k]
 // onda: dalla riga fino a [az,el], serpeggia (d = verso) e chiude con la punta che scappa
 const onda=(az,el,w,K,d,o={})=>{const B=dir(az,el),N=nrm([RIGA[1]*B[2]-RIGA[2]*B[1],RIGA[2]*B[0]-RIGA[0]*B[2],RIGA[0]*B[1]-RIGA[1]*B[0]]),s0=o.da??.12,p=[]
  for(let i=0;i<=7;i++){const t=i/7,g=s0+(1-s0)*t,up=max(0,t-.72)/.28,j=d*(.085*sin(t*PI*2.2)+.17*up*up);p.push(spazio(nrm([0,1,2].map(q=>RIGA[q]*(1-g)+B[q]*g+N[q]*j)),.88+(K-.88)*min(1,t*2.3)**.7+.03*sin(t*PI*3)+(o.su??.08)*up))}
  L.push(lock(p,w,{flat:.74,prof:taper(.30,1.4),out:sh.c,sides:10,segs:15,...o}))}
 // strato lungo sotto, fino al lobo; piu' basso solo sulla nuca
 for(const [a,e,d] of [[78,-6,1],[97,-13,1],[117,-10,-1],[138,-20,1],[159,-16,1],[181,-24,-1],[203,-15,1],[224,-20,-1],[245,-9,-1],[266,-14,1],[284,-4,-1]])onda(a,e,.112,1.13+R()*.05,d,{da:.3})
 // strato sopra: piu' corto, piu' gonfio, lunghezze tutte diverse
 for(const [a,e,K,d] of [[63,12,1.30,1],[80,20,1.40,-1],[102,8,1.36,1],[127,19,1.35,1],[150,6,1.27,-1],[174,17,1.33,1],[199,5,1.26,-1],[223,20,1.30,-1],[248,9,1.21,1],[270,15,1.29,-1],[290,8,1.24,-1]])onda(a,e,.122,K,d)
 // cresta: tre ciocche alte che ricadono a sinistra
 for(const [a,e,K,d] of [[30,52,1.40,-1],[75,50,1.45,1],[120,52,1.42,-1],[185,52,1.36,1]])onda(a,e,.118,K,d,{da:-.10,su:.12})
 // frangia irregolare: lunga e bassa a sinistra, corta e aperta a destra
 for(const [a,e,w,K,d] of [[46,19,.098,1.20,1],[29,11,.094,1.15,-1],[13,20,.086,1.19,1],[-3,13,.080,1.14,-1],[-17,26,.078,1.18,-1],[-33,19,.074,1.13,1],[-52,24,.080,1.14,-1]])onda(a,e,w,K,d,{su:.05})
 // ricci: sfusi, grandezze diverse; ai lati si fermano al lobo
 for(const [a,e,r,z,d,q] of [[82,-12,20,1.25,1,.045],[70,4,210,.95,-1,.02],[103,-22,200,1.15,-1,.02],[95,4,40,1.35,1,.09],[122,-24,10,1.30,1,.03],[140,-8,220,1.40,-1,.07],
  [276,-9,160,1.05,-1,.02],[260,-20,-20,1.20,1,.02],[288,6,-10,.90,1,.0],[240,-10,170,1.35,-1,.05],[252,6,30,1.10,1,.05],
  [142,-37,190,1.25,1,.015],[162,-29,-15,1.42,-1,.04],[183,-37,30,1.40,1,.035],[205,-28,200,1.42,1,.04],[222,-36,-10,1.20,-1,.01],[174,-14,80,1.45,-1,.05],[196,-10,250,1.40,1,.05],[218,-8,20,1.30,-1,.05],
  [158,-47,10,1.10,-1,0],[180,-52,200,1.15,1,0],[201,-47,170,1.10,1,0]])L.push(comma(sh,[a,e,r,z,d,q]))
 // ciuffi ribelli: sottili, fuori dalla sagoma
 for(const [a,e,g,k,w] of [[52,58,-26,1.62,.040],[96,38,-20,1.66,.044],[140,62,22,1.60,.038],[-70,40,-24,1.46,.036],[108,6,18,1.56,.042],[250,28,24,1.50,.038],[4,72,30,1.66,.036],[205,44,-22,1.60,.040],[262,-14,-20,1.40,.036]])
  L.push(hang(sh,[[a,e,1.05],[a+g*.2,e+5,1.05+(k-1.05)*.45],[a+g*.6,e+7,1.05+(k-1.05)*.8],[a+g*1.1,e+3,k]],w,{flat:.8,prof:taper(.2,1.2),sides:7,segs:9}))
 // riempimento sotto le onde: chiude i buchi, soprattutto alla nuca
 for(let i=0;i<13;i++){const a=80+i*16.6;for(const e of [36,8,-16])L.push(comma(sh,[a+(e===8?8:0),e,R()*360,1.4,1,-.02],{sides:5,segs:6}))}
 for(const a of [140,160,180,200,220])L.push(comma(sh,[a,-34,R()*360,1.45,1,.0],{sides:7,segs:8}))
 for(const [a,e,r] of [[186,-22,60],[196,-24,240],[172,-24,150],[190,-6,10],[208,-20,300],[150,-22,90]])L.push(comma(sh,[a,e,r,1.5,1,.012],{sides:8,segs:9}))
 const hairF=cloud(L),scalp=ellipsoid(0,.11,-.06,.505,.565,.495)
 // --- barba piena e corta: guscio sulla mascella, bordo a ciuffi, baffi veri ---
 const my=x=>M.y+M.curve*(x/M.w)**2,lineTop=x=>-.226+2.6*max(0,abs(x)-.19)**1.6+.010*sin(x*52+.6)+.006*sin(x*97)
 const hole=(x,y)=>max(y-my(x)-.026,my(x)-.052*(1-(x/.21)**2)-y,abs(x)-.200)
 const area=(x,y,z)=>max(.150-hypot(abs(x)-.485,(y+.085)*.85,z+.03),y-lineTop(x),-.03-z-.35*max(0,y+.22),-.43-.30*z-y)
 const mass=cut(inter(grow(F.f,.030),area,.045),(x,y,z)=>max(hole(x,y),.25-z),.016)
 const T=[],on=(x,y,o)=>[x,y,F.zAt(x,y)+o]
 for(const s of [1,-1])T.push(lock([on(s*.010,-.226,.012),on(s*.062,-.232,.028),on(s*.120,-.244,.030),on(s*.178,-.256,.026),on(s*.222,-.262,.028)],.030,{flat:.75,prof:taper(.3,1.5),sides:8,segs:12,out:[0,-.24,0],tip:.5}))
 // ciuffi attorno al mento e alle guance, in raggi dal centro della testa
 const R2=rand(9),rag=(q,y)=>{let r=.62;for(let i=0;i<34;i++){const d=F.f(sin(q)*r,y,cos(q)*r);if(d<.001)break;r-=d*.85}return r}
 const tuft=(a,y,l,w,g,o=.030)=>{const p=[];for(let i=0;i<=4;i++){const t=i/4,q=(a+g*t*t)*PI/180,Y=y-l*t,r=rag(q,max(-.47,Y))+o*sin(PI*min(1,.18+t*.8))-.5*max(0,-.47-Y);p.push([sin(q)*r,Y,cos(q)*r])}T.push(lock(p,w,{flat:.55,prof:taper(.32,1.5),sides:7,segs:8,out:[0,-.2,0],tip:.7}))}
 for(const s of [1,-1]){for(const [a,y,l,w] of [[8,-.375,.205,.058],[25,-.365,.200,.060],[42,-.335,.195,.060],[59,-.285,.190,.058],[76,-.215,.185,.052]])tuft(s*a,y,l,w,-s*9,.030)
  for(const [a,y,l,w] of [[17,-.395,.215,.050],[34,-.375,.205,.050],[51,-.335,.195,.050],[68,-.270,.185,.046]])tuft(s*a,y,l,w,s*7,.022)}
 // guance: due file fitte a cavallo del bordo, mezze affondate, cosi' la riga non e' un taglio
 for(const s of [1,-1])for(const [a,y,l,w] of [[34,-.218,.100,.030],[42,-.196,.105,.032],[50,-.166,.110,.033],[58,-.128,.112,.033],[66,-.086,.112,.031],[38,-.275,.115,.034],[47,-.250,.120,.036],[56,-.212,.120,.036],[65,-.165,.120,.034],[73,-.115,.115,.032]])tuft(s*a+R2()*3,y+R2()*.014,l,w,-s*(5+R2()*8),.024)
 tuft(0,-.372,.085,.030,0,.036)
 F.skin((x,y,z)=>min(hairF(x,y,z),mass(x,y,z)+.012))
 const H=hairTint('#56301a',{light:1.95,deep:.52}),B=hairTint('#3c2012',{light:1.3,deep:.8}),RB=hairTint('#7e3d1e',{light:1.5,deep:.75}),rb=rgb('#74371b')
 F.parts.push(locksPart('hair',L,H,(x,y,z)=>min(hairF(x,y,z),scalp(x,y,z)),{k:1}))
 F.parts.push(locksPart('peli',F.brows,B,null,{mat:'cloth',dark:F.dark,k:.6,more:[[T,RB]]}))
 F.parts.push({name:'beard',mat:'cloth',eps:1.4,box:[-.56,-.66,-.06,.56,.06,.64],h:.0135,f:mass,color:(x,y,z)=>rb.map(v=>v*(.78+.30*sst(-.52,-.25,y)))})
 const sd=rgb('#34200f');F.parts.push({name:'scalp',mat:'cloth',eps:5,box:[-.56,-.62,-.6,.56,.72,.45],h:.034,f:inter(scalp,(x,y,z)=>max(.47-y-max(0,.16-z)*3.4,-.25-.6*max(0,-z)-y),.05),color:()=>sd})
 // bocche delle espressioni: portate davanti alla barba
 for(const p of F.parts)if(p.name.startsWith('mouth')){const g=p.geo;p.geo=l=>{const d=g(l);for(let i=2;i<d.position.length;i+=3)d.position[i]+=.040;return d}}
 // --- occhiali: montatura nera sottile, tonda ma un po' squadrata in alto ---
 const Z=x=>.520-.62*x*x,to=(X,Y,q)=>[X,Y,Z(X)+q],black=rgb('#17161c')
 const oval=(s,A,B)=>t=>{const c=cos(t),q=sin(t),p=2/2.35;return [s*.186+A*sign(c)*abs(c)**p*(1+.07*q),.012+B*sign(q)*abs(q)**p,s*.186,.012]}
 for(const s of [1,-1])F.parts.push({name:'rim'+s,mat:'plastic',geo:rimGeo(oval(s,.152,.136),to,{w:.0135,d:.017,n:36,m:8,col:black})})
 const G=[lock([[-.040,.050,Z(.04)],[0,.068,Z(0)+.006],[.040,.050,Z(.04)]],.013,{flat:1,prof:()=>1,sides:7,segs:6,out:[0,-.3,.4]})]
 for(const s of [1,-1])G.push(lock([[s*.336,.060,Z(.336)+.004],[s*.392,.062,.395],[s*.440,.058,.250],[s*.474,.045,.02],[s*.480,.020,-.08]],.0145,{flat:1.2,prof:()=>1,sides:7,segs:10,out:[0,.05,0]}))
 F.parts.push({name:'aste',mat:'plastic',geo:lod=>locksGeo(G,()=>black,()=>1,lod)})
 F.parts.push({name:'glass',mat:'glass',tint:'#dff1ff',opacity:.09,eps:2,box:[-.36,-.15,.36,.36,.17,.56],h:.018,f:mirror((x,y,z)=>max((hypot((x-.186)/.150,(y-.012)/.134)-1)*.13,abs(z-Z(x))-.010))})
 return F.parts
}
// ---------------------------------------------------------------- corpo
export function body(){
 const P=[],core=torsoF(.012),BX=[-.62,-.3,-.5,.62,.98,.62],add=(name,bone,f,box,h,tint,more={})=>P.push({name,bone,mat:'cloth',f,box,h,tint,...more}),TEE='#24242b'
 const folds=(x,y,z)=>.010*sin(14*y+2.6*sin(3.1*x+1)+(z>0?0:1.7))*exp(-(((y-.15)/.13)**2)),tee=ripple(grow(core,.008),folds),zc=-.028
 add('tee','chest',inter(tee,(x,y,z)=>max(-.03-y,y-.655+.16*max(0,z)),.02),BX,.017,TEE)
 add('collo','chest',inter(grow(core,-.004),(x,y,z)=>y-.80,.02),[-.32,.50,-.34,.32,.86,.32],.016,SKIN,{mat:'skin'})
 add('collar','chest',(x,y,z)=>{const yy=y-.660+.16*max(0,z)+.02*z;return hypot(hypot(x,(z-zc)*1.02)-.238,yy*.8)-.024},[-.32,.52,-.34,.32,.76,.32],.0125,'#1a1a20')
 // catenina: arco sul petto, appoggiata alla maglietta
 const arc=[];for(let i=-7;i<=7;i++){const t=i/7,x=.205*sin(t*1.45),y=.445+.215*abs(t)**2.3;let z=.6;for(let k=0;k<40;k++)z-=tee(x,y,z)*.8;arc.push([x,y,z+.010])}
 const gold=rgb('#f2b727'),C=lock(arc,.0125,{flat:1,prof:()=>1,sides:6,segs:40,out:[0,.4,-.1]})
 P.push({name:'chain',bone:'chest',mat:'plastic',geo:lod=>locksGeo([C],t=>gold.map(v=>v*(.72+.28*cos(t*250))),()=>1,lod)})
 // braccia nude, manica corta larga, braccialetto di perline bianche e nere
 const A=proArm(.122,.100,.086),S=proArm(.158,.150,.110)
 add('arm','arm',inter(A.f,(x,y,z)=>.10-A.along(x,y,z),.01),A.box,.0155,SKIN,{mat:'skin'})
 add('sleeve','arm',ripple(inter(S.f,(x,y,z)=>A.along(x,y,z)-A.l1*.74,.020),(x,y,z)=>.006*sin(A.along(x,y,z)*40+2*A.ang(x,y,z))),A.box,.0155,TEE)
 const bead=(x,y,z)=>A.ang(x,y,z)/(2*PI)*16
 add('beads','arm',(x,y,z)=>hypot(A.f(x,y,z)-.004,A.along(x,y,z)-(A.l1+A.l2*.66))-.0175-.005*cos(bead(x,y,z)*2*PI),A.box,.011,'#fff',{mat:'plastic',color:(x,y,z)=>rgb(((Math.round(bead(x,y,z))%3)+3)%3===0?'#f4ead2':'#1d1c22')})
 // pantaloncini al ginocchio, polpacci nudi, calzino bianco, scarpe
 const G=legs({pants:'#8e1f33',upper:'#f3efe4',sole:'#ffffff',accent:'#1fae62',lace:'#1fae62'}),leg=G.find(p=>p.name==='legs').f
 for(const p of G){if(p.name==='legs'){p.name='shorts';p.f=inter(grow(leg,.016),(x,y,z)=>z-.50,.018)}
  if(p.name==='hemline')p.tint='#ffffff'}
 add('shins','hips',inter(grow(leg,-.012),(x,y,z)=>.44-z,.01),[-.42,-.3,.38,.42,.32,.92],.018,SKIN,{mat:'skin'})
 P.push(...G,...gloves('ale'));shade(P,.7)
 return P
}
