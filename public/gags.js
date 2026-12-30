// GAG: fumetti sopra i kart e scenette quando un oggetto va a segno. Solo aspetto e battute, le regole stanno in items-logic.js.
// createGags({scene,karts,camera}) -> { use(c,kind), hit(victim,kind,by), update(dt), reset() }
import * as T from 'three'
const {min,max,sin,exp}=Math
// cosa dice chi lancia e chi subisce. Le risposte dei piloti sono IPOTESI da confermare con Gigi.
const SAY={
 soldi:{use:'TIENI IL RESTO!',hit:['MA È TUTTO FALSO?','RACCOLGO DOPO!','POSSO FATTURARLI?']},
 token:{use:'SWARM IT!',hit:['MI HANNO AUTOMATIZZATO','NON SONO UN ROBOT!','CHI PAGA I TOKEN?']},
 falce:{use:'RED RISE!',hit:['MI HANNO COLLETTIVIZZATO!','ERA PROPRIETÀ PRIVATA!','MA TU HAI LA PS5!']},
 crollo:{use:'TIME TO SELL!',hit:['I MIEI RISPARMI!','COMPRO IL DIP','-80%!!']},
 flash:{use:'SAY CHEESE!',hit:['NON VEDO NIENTE!','AVEVO GLI OCCHI CHIUSI','RIFALLA!']},
 mozzarella:{use:'THE LUNCH!',hit:['ERA DI BUFALA?','SONO PIENO DI LATTE!','STILL FRESH?!']},
 penny:{use:'GO PENNY!',hit:['CHI HA LIBERATO IL CANE?','NO, LA LINGUA NO!','BRAVA... CUCCIA!']},
 gocce:{use:'I HEAR COLORS!',hit:['NON HO STUDIATO!','MA PESA UN QUINTALE!','ERA LA LEZIONE SULLA GRAVITÀ?']},
 cimelio:{use:'JUST AN INTEREST!',hit:['MA È UN PEZZO RARO!','QUANTO VALE?','ME LA TENGO!']},
 sguardo:{use:'TUTTO BENE?',hit:['NON GUARDARMI COSÌ','MI SENTO PICCOLO','NO.']},
 nebbia:{use:'...',hit:['CHI È STATO?','ERA MIO!']},
 pizza:{use:'ANCORA CALDA!',hit:['TRAVOLTO DALLA PIZZA!','ERA CON L\'ANANAS?']},
 bacala:{use:'OCIO!',hit:['CHI HA LASCIATO QUA IL BACCALÀ?','MANCAVA LA POLENTA','SCIVOLOOO']},
 boccia:{use:'BOCCIO!',hit:['BOCCIATO!','NON ERO IL PALLINO!','AL BAR NON SI TIRA COSÌ!']},
 boccia3:{use:'UNA PER UNO!'},
 rossa:{use:'TI TROVA LEI!',hit:['MA MI SEGUIVA!','MIRA DA PENSIONATO!']},
 prosecco:{use:'CIN CIN!',hit:['SULLA CAMICIA BUONA!','ERA ANCHE DOCG!']},
 campana:{use:'DOOONG!',hit:['MI FISCHIANO LE ORECCHIE','È GIÀ ORA DI MESSA?']},
 nebbione:{use:'NO SE VEDE GNENTE!',hit:['DOV\'È LA STRADA?','ACCENDO I FENDINEBBIA']},
 acqua:{use:'FUORI GLI STIVALI!',hit:['MI SONO RISTRETTO!','LAVATO A 90 GRADI!']},
 piccione:{use:'VAI, BEPI!',hit:['MALEDETTI PICCIONI!','DICONO CHE PORTA FORTUNA']},
 tram:{use:'PERMESSO!',hit:['AVEVO IL BIGLIETTO!','E NON ERA IN RITARDO!']},
 spritz:{use:'CON OLIVA!'},spritz3:{use:'L\'ULTIMO E VADO!'}
}
const HIGH=new Set(['campana','nebbione','acqua','mozzarella','gocce','cimelio','flash']) // oggetti che compaiono sopra la testa: il fumetto sta piu' su
const MINE={gere:['LO SCRIVO SU LINKEDIN!','NE PARLO IN UN POST'],nick:['TE LO COMPRO, IL KART!','QUANTO VUOI?']}
export function createGags({scene,karts,camera}){
 const pool=[]
 for(let i=0;i<6;i++){
  const c=document.createElement('canvas');c.width=768;c.height=256
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
  const o=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false}))
  o.visible=false;o.renderOrder=60;scene.add(o);pool.push({o,c,t,life:0,age:0,kart:null})
 }
 function draw(b,text,color,bad){
  const a=b.c.getContext('2d'),W=b.c.width,H=b.c.height;a.clearRect(0,0,W,H);a.textAlign='center';a.textBaseline='middle'
  let px=74;do{a.font=`${px}px 'SS80 Kart',system-ui,sans-serif`;px-=4}while(a.measureText(text).width>W-130&&px>24)
  const w=min(W-24,a.measureText(text).width+90),x=(W-w)/2,y=26,h=140,r=52
  a.beginPath();a.roundRect(x,y,w,h,r);a.moveTo(W/2-34,y+h-2);a.lineTo(W/2+(bad?18:-18),y+h+58);a.lineTo(W/2+36,y+h-2);a.closePath()
  a.lineJoin='round';a.lineWidth=22;a.strokeStyle='#1b1030';a.stroke();a.fillStyle=bad?'#fff':color;a.fill()
  a.fillStyle=bad?'#1b1030':'#fff';if(!bad){a.lineWidth=12;a.strokeStyle='#1b1030';a.strokeText(text,W/2,y+h/2+4)}
  a.fillText(text,W/2,y+h/2+4);b.t.needsUpdate=true
 }
 function say(kart,text,color,bad,life=1.9){
  const b=pool.find(b=>b.kart===kart&&b.life>0)||pool.find(b=>b.life<=0)||pool.reduce((m,x)=>x.life<m.life?x:m)
  draw(b,text,color,bad);b.kart=kart;b.life=life;b.age=0;b.lift=0;return b
 }
 let n=0
 const one=l=>l[n++%l.length]
 return {
  use(c,kind){const s=SAY[kind];if(s?.use){const b=say(c,c.racer.item===kind?c.racer.line:s.use,c.racer.color,false,1.5);if(HIGH.has(kind))b.lift=1.25}},
  hit(c,kind){const s=SAY[kind];if(s?.hit)say(c,one(MINE[c.racer.id]&&n%2?MINE[c.racer.id]:s.hit),c.racer.color,true)},
  update(dt){for(const b of pool){
   if(b.life<=0){b.o.visible=false;continue}
   b.life-=dt;b.age+=dt;const c=b.kart,d=camera.position.distanceTo(b.o.position.set(c.x,(c.y||0)+2.15+b.lift+.05*sin(b.age*9),c.z))
   b.o.visible=d<70&&d>1.5;const pop=1-exp(-b.age*16)*Math.cos(b.age*24),k=pop*min(1,b.life*7)*max(1.5,d*.24)
   b.o.scale.set(k*1.5,k*.5,1);b.o.center.set(.5,.1)
  }},
  reset(){for(const b of pool)b.life=0}
 }
}
