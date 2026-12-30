// AUDIO: tutto sintetizzato con WebAudio, nessun file. Musica originale SS80 (ska-funk con un ponte italo).
// createAudio() -> {resume,mute,engine,play,music}. Niente suona prima di resume(). createAudio({ctx}) accetta un OfflineAudioContext per le prove.
const {max,min,pow,random,PI,tanh,sin}=Math
const clamp=(a,b,c)=>min(c,max(b,a)),mtof=m=>440*pow(2,(m-69)/12)
const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11},midi=n=>{const m=/^([A-G])([#b]?)(\d)$/.exec(n);return 12*(+m[3]+1)+PC[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)}
const Q={'':[0,4,7],m:[0,3,7],7:[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11],9:[0,4,7,10,14],6:[0,4,7,9]}
const chord=s=>{const m=/^([A-G][#b]?)(.*)$/.exec(s),r=(PC[m[1][0]]+(m[1][1]==='#'?1:m[1][1]==='b'?-1:0)+12)%12;return {r,q:Q[m[2]],pcs:Q[m[2]].map(i=>(r+i)%12)}}
const voicing=(c,lo=55)=>c.pcs.map(p=>{let n=p;while(n<lo)n+=12;return n}).sort((a,b)=>a-b)

// ---- spartiti: 'nota:durata' in ottavi, 8 per battuta. "Gm|C7" = mezza battuta ciascuno ----
const A=[['F','C5:1 F5:1 r:1 F5:1 A5:1 G5:1 F5:1 D5:1'],['F','C5:2 r:1 A4:1 C5:3 r:1'],['Bb','D5:1 F5:1 r:1 F5:1 Bb5:1 A5:1 F5:1 D5:1'],['C7','E5:2 r:1 G5:1 E5:1 D5:1 C5:2'],
 ['F','C5:1 F5:1 r:1 F5:1 A5:1 G5:1 F5:1 A5:1'],['Dm','A5:2 r:1 F5:1 D5:2 F5:2'],['Gm|C7','Bb5:1 A5:1 G5:1 Bb5:1 r:1 G5:1 E5:1 G5:1'],['F','F5:3 r:1 C5:1 r:1 F5:1 r:1']]
const B=[['Dm','A5:3 F5:1 D5:2 F5:2'],['Am','E5:3 C5:1 A4:3 r:1'],['Bb','D5:1 F5:1 Bb5:2 A5:1 G5:1 F5:2'],['F','A5:2 C6:1 A5:1 F5:3 r:1'],
 ['Gm','G5:3 Bb5:1 D6:2 Bb5:2'],['A7','C#6:3 A5:1 E5:2 G5:2'],['Dm|G7','D6:1 A5:1 F5:2 G5:1 B5:1 D6:2'],['C7','C6:1 r:1 C6:1 r:1 Bb5:1 G5:1 E5:1 G5:1']]
const C=[['Bbmaj7','D5:4 F5:2 A5:2'],['C','G5:6 E5:2'],['Am7','E5:4 G5:2 E5:2'],['Dm7','F5:6 r:2'],['Bbmaj7','D5:2 F5:2 A5:2 D6:2'],['C','C6:4 G5:2 E5:2'],['F','A5:6 G5:1 F5:1'],['C7','G5:1 r:1 G5:1 r:1 Bb5:1 A5:1 G5:1 E5:1']]
const M=[['Fmaj7','A4:1 C5:1 E5:2 r:1 D5:1 C5:2'],['Dm7','A4:3 r:1 F4:1 A4:1 C5:2'],['Gm7','Bb4:1 D5:1 F5:2 r:1 D5:1 Bb4:2'],['C9','G4:3 r:1 Bb4:1 D5:1 E5:2'],
 ['Am7','G5:2 E5:1 C5:1 r:1 E5:1 G5:2'],['D7','F#5:3 r:1 D5:1 C5:1 A4:2'],['Gm7','Bb4:1 D5:1 G5:2 F5:1 D5:1 Bb4:2'],['C9','C5:2 r:2 G4:1 Bb4:1 D5:1 E5:1']]
const bars=(sec,list,o={})=>list.map(([ch,mel],i)=>{let at=0;const notes=[];for(const x of mel.split(' ')){const [n,d]=x.split(':');if(n!=='r')notes.push({n:midi(n),at,d:+d});at+=+d}
 if(at!==8)throw Error('battuta storta '+sec+i);return {sec,i,first:i===0,last:i===list.length-1,ch:ch.split('|').map(chord),notes,...o}})
const RACE=[{sec:'I',i:0,ch:[chord('F')],notes:[],last:true},...bars('A',A),...bars('A',A,{harm:1}),...bars('B',B),...bars('C',C)]
const MENU=[...bars('M',M),...bars('M',M,{harm:1})]
const FIN=[...bars('F',[['F','C5:1 F5:1 A5:1 C6:2 A5:1 C6:2'],['Bb|C','D6:1 r:1 D6:1 r:1 E6:1 r:1 E6:2'],['F','F6:6 r:2']],{harm:1})]
export const SONG={race:{bpm:150,bars:RACE,loop:1,tr:0},final:{bpm:172,bars:RACE,loop:1,tr:2,skip:1,wait:.95},menu:{bpm:104,bars:MENU,loop:0,tr:0},finish:{bpm:150,bars:FIN,next:'menu',tr:0}}

// Brani veri del menu, uno dopo l'altro. Midnight Cruiser: Zane Little (CC0). Funkorama: Kevin MacLeod (CC BY 4.0, va citato: vedi COME SI GUIDA e README).
const DISCHI=['musica-midnight.m4a','musica-funkorama.m4a']

export function createAudio({ctx=null,musicOn=true}={}){
 const offline=!!ctx;let ac=null,comp0,master,sfx,eng,mus,verb,noiseBuf,crackBuf,timer=0,muted=false,song=null,wantMusic=null,E=null,engAt=-1,lastPlay={}
 const now=()=>ac.currentTime,MUS=.38
 const G=(v,...to)=>{const g=ac.createGain();g.gain.value=v;for(const d of to)g.connect(d);return g}
 function build(){
  master=G(.9,ac.destination)
  const clip=ac.createWaveShaper(),cv=new Float32Array(2049);for(let i=0;i<2049;i++){const x=(i/1024-1)*1.6;cv[i]=tanh(x)*.98}clip.curve=cv;const pre=G(1/1.6,clip);clip.connect(master)
  const comp=ac.createDynamicsCompressor();comp.threshold.value=-13;comp.knee.value=9;comp.ratio.value=3.5;comp.attack.value=.004;comp.release.value=.16;comp.connect(pre)
  sfx=G(.95,comp);eng=G(.3,comp);mus=G(musicOn?MUS:0,comp);comp0=comp
  const n=ac.sampleRate*1.5|0,ir=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<n;i++){const k=i/n;lp+=(random()*2-1-lp)*(.55-.4*k);d[i]=lp*pow(1-k,3.2)*(i<400?i/400:1)}}
  verb=ac.createConvolver();verb.buffer=ir;verb.connect(G(.5,comp))
  noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);{const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=random()*2-1}
  crackBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);{const d=crackBuf.getChannelData(0);for(let k=0;k<70;k++){const p=random()*(d.length-900)|0,a=.3+random()*.7,l=60+random()*500;for(let i=0;i<l;i++)d[p+i]+=(random()*2-1)*a*pow(1-i/l,3)}}
  if(!offline){timer=setInterval(pump,60)
   document.addEventListener('visibilitychange',()=>{if(document.hidden){ac.suspend();disc?.pause()}else{ac.resume();if(wantMusic==='menu')music('menu')}})}
 }
 // ---- mattoni ----
 function env(t,a,d,g,dest,hold=0){const e=ac.createGain(),p=e.gain;p.setValueAtTime(0,t);p.linearRampToValueAtTime(g,t+a);if(hold)p.setValueAtTime(g,t+a+hold);p.exponentialRampToValueAtTime(max(1e-4,g*.001),t+a+hold+d);e.connect(dest);return e}
 function tone(dest,t,type,f0,f1,dur,g,o={}){const x=ac.createOscillator(),end=t+(o.a??.004)+(o.hold||0)+dur;if(type.length)x.type=type;x.frequency.setValueAtTime(f0,t);if(f1&&f1!==f0)x.frequency.exponentialRampToValueAtTime(f1,t+(o.slide||dur));if(o.det)x.detune.value=o.det
  if(o.vib){const l=ac.createOscillator(),lg=G(o.vib,x.detune);l.frequency.value=o.vr||6;l.connect(lg);l.start(t);l.stop(end)}
  let out=env(t,o.a??.004,dur,g,dest,o.hold);if(o.lp){const f=ac.createBiquadFilter();f.type='lowpass';f.Q.value=o.q||1;f.frequency.setValueAtTime(o.lp,t);if(o.lp1)f.frequency.exponentialRampToValueAtTime(o.lp1,t+(o.ls||dur));f.connect(out);out=f}
  x.connect(out);x.start(t);x.stop(end+.02);return x}
 function hiss(dest,t,dur,g,type,f0,f1,q=1,o={}){const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=o.buf||noiseBuf;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);if(f1&&f1!==f0)f.frequency.exponentialRampToValueAtTime(f1,t+(o.slide||dur));s.connect(f);f.connect(env(t,o.a??.002,dur,g,dest,o.hold));s.start(t,random()*1.4);s.stop(t+(o.a??.002)+(o.hold||0)+dur+.02)}
 const bell=(d,t,f,g,dur=.5)=>{tone(d,t,'sine',f,0,dur,g);tone(d,t,'sine',f*2.76,0,dur*.4,g*.35);tone(d,t,'sine',min(17000,f*5.4),0,dur*.15,g*.18)}
 const thump=(d,t,f,g,dur=.18)=>tone(d,t,'sine',f,f*.32,dur,g,{a:.002})

 // ---- strumenti ----
 function brass(d,t,f,dur,g){
  const f1=ac.createBiquadFilter();f1.type='lowpass';f1.Q.value=1.1;const p=f1.frequency;p.setValueAtTime(f*1.4,t);p.linearRampToValueAtTime(min(11000,f*9),t+.03);p.setTargetAtTime(min(8000,f*5),t+.05,.09)
  const e=ac.createGain(),a=e.gain,rel=.07;a.setValueAtTime(0,t);a.linearRampToValueAtTime(g,t+.018);a.setTargetAtTime(g*.72,t+.03,.08);a.setTargetAtTime(0,t+max(.05,dur-rel),.028);f1.connect(e);e.connect(d)
  let lfo=null;if(dur>.42){lfo=ac.createOscillator();lfo.frequency.value=5.6;lfo.start(t);lfo.stop(t+dur+.12)}
  for(const [ty,k,det,v] of [['sawtooth',1,-6,.5],['sawtooth',1,7,.5],['square',.5,0,.16]]){const x=ac.createOscillator();x.type=ty;x.frequency.setValueAtTime(f*k*.965,t);x.frequency.exponentialRampToValueAtTime(f*k,t+.035);x.detune.value=det
   if(lfo){const lg=ac.createGain();lg.gain.setValueAtTime(0,t+.2);lg.gain.linearRampToValueAtTime(15,t+.42);lfo.connect(lg);lg.connect(x.detune)}x.connect(G(v,f1));x.start(t);x.stop(t+dur+.12)}
 }
 function stab(d,t,ns,dur,g){const f=ac.createBiquadFilter();f.type='lowpass';f.Q.value=2;f.frequency.setValueAtTime(900,t);f.frequency.linearRampToValueAtTime(5600,t+.02);f.frequency.exponentialRampToValueAtTime(1100,t+dur+.05);f.connect(env(t,.006,dur,g*1.7,d));for(const n of ns)for(const det of [-8,8]){const x=ac.createOscillator();x.type='sawtooth';x.frequency.value=mtof(n);x.detune.value=det;x.connect(f);x.start(t);x.stop(t+dur+.1)}}
 function organ(d,t,ns,dur,g){const e=env(t,.004,.05,g*1.6,d,dur);for(const n of ns)for(const [k,v] of [[1,1],[2,.55],[3,.28]]){const x=ac.createOscillator();x.type=k===1?'triangle':'sine';x.frequency.value=mtof(n)*k;x.connect(G(v,e));x.start(t);x.stop(t+dur+.1)}}
 function keys(d,t,ns,dur,g){for(const n of ns){const f=mtof(n);tone(d,t,'sine',f,0,dur,g,{a:.006});tone(d,t,'triangle',f*2,0,dur*.6,g*.45);tone(d,t,'sine',f*7,0,.06,g*.12)}}
 function mallet(d,t,f,dur,g){tone(d,t,'sine',f,0,max(.25,dur),g,{a:.003});tone(d,t,'sine',f*3.95,0,.09,g*.35);tone(d,t,'triangle',f,0,.16,g*.45)}
 function bass(d,t,n,dur,g){const f=mtof(n);tone(d,t,'sawtooth',f,0,.05,g*.7,{hold:dur*.7,lp:1700,lp1:420,ls:.16,q:3});tone(d,t,'sine',f,0,.05,g*.36,{hold:dur*.75})}
 const kick=(d,t,g=1)=>{tone(d,t,'sine',165,47,.17,g*.52,{a:.001,slide:.07});hiss(d,t,.012,g*.28,'lowpass',3500)}
 const snare=(d,t,g=1)=>{hiss(d,t,.13,g*.42,'bandpass',2100,1500,.7);hiss(d,t,.05,g*.2,'highpass',5200);tone(d,t,'triangle',235,165,.09,g*.42,{a:.001})}
 const hat=(d,t,g=1,open)=>hiss(d,t,open?.17:.035,g*.27,'highpass',open?7200:8000)
 const crash=(d,t,g=1)=>{hiss(d,t,1.1,g*.2,'highpass',5200,3600);hiss(d,t,.35,g*.12,'bandpass',4200)}

 // ---- sequencer: programma una battuta alla volta, poco prima che serva ----
 function startSong(mode,t,from){const s=SONG[mode],g=G(1,mus),wet=G(mode==='menu'?.3:.16,verb);g.connect(wet);if(from)g.gain.value=1;song={mode,s,g,i:s.skip||0,t:t+(s.wait||.04)}}
 function stopSong(fade=.12){if(!song)return;const g=song.g;song=null;g.gain.cancelScheduledValues(now());g.gain.setTargetAtTime(0,now(),fade/3);if(!offline)setTimeout(()=>g.disconnect(),fade*1000+400)}
 function bar(o,b,t,s,mode){
  const e8=30/s.bpm,s16=e8/2,tr=s.tr,at=k=>t+k*s16+(k%2?s16*(mode==='menu'?.3:.14):0),ch=k=>b.ch[k*b.ch.length/16|0],next=s.bars[(song.i+1)%s.bars.length]?.ch[0]||b.ch[0]
  const root=c=>{let r=c.r+36;if(r>45)r-=12;return r+tr},V=(c,lo)=>voicing(c,lo).map(n=>n+tr),pan=(x,...d)=>{const p=ac.createStereoPanner();p.pan.value=x;p.connect(o);return p}
  const L=pan(-.38),R=pan(.38)
  if(mode==='menu'){
   for(const k of [0,7,10])bass(o,at(k),root(ch(k))+(k===7?7:k===10?12:0),e8*(k?1:2.4),.34)
   for(const k of b.i%2?[0,6,11]:[0,5,10])keys(k?R:L,at(k),V(ch(k),53),k?e8*2:e8*3.4,.085)
   kick(o,at(0),.62);kick(o,at(9),.5);if(b.i%2)kick(o,at(6),.36)
   for(const k of [4,12]){hiss(o,at(k),.03,.3,'bandpass',1900,0,4);tone(o,at(k),'triangle',820,0,.03,.12)}
   for(let k=0;k<16;k++)hat(R,at(k),k%4===2?.62:k%2?.24:.36)
   if(b.last)for(const k of [13,14,15])snare(o,at(k),.2+.1*(k-12))
   for(const n of b.notes){mallet(L,at(n.at*2),mtof(n.n+tr),n.d*e8,.34);if(b.harm)brass(R,at(n.at*2),mtof(n.n+tr),n.d*e8*.92,.1)}
   return
  }
  const sec=b.sec
  if(sec==='F'){
   if(b.i<2){for(const k of [0,4,8,12])kick(o,at(k),.8);for(const k of [4,12])snare(o,at(k),.7);for(let k=0;k<16;k+=2)hat(o,at(k),.7);if(!b.i)crash(o,t,.9);for(const k of [0,6,12])stab(L,at(k),V(ch(k)),.16,.075);for(const k of [0,4,8,12])bass(o,at(k),root(ch(k)),e8*1.6,.36)}
   if(b.i===2){kick(o,t,1);crash(o,t,1.1);stab(L,t,V(b.ch[0]),e8*6,.09);bass(o,t,root(b.ch[0]),e8*5,.4);for(let k=0;k<8;k++)snare(o,at(k),.12+.04*k)}
  }else if(sec==='I'){
   crash(o,t,.8);for(const k of [0,4,8])kick(o,at(k),.85);for(const k of [4,10,12,13,14,15])snare(o,at(k),k>9?.35+.09*(k-10):.6)
   for(const [k,n] of [[0,0],[3,0],[6,3],[8,5],[11,6],[14,7]]){bass(o,at(k),root(b.ch[0])+n,e8*.9,.38);if(k<9)stab(L,at(k),V(b.ch[0]),.09,.06)}
  }else{
   // batteria
   const K={A:[0,6,8,11],B:[0,3,8,10],C:[0,4,8,12]}[sec],fill=b.last
   for(const k of K)if(!(fill&&k>11))kick(o,at(k),k%8?.72:.92)
   for(const k of [4,12])snare(o,at(k),.82)
   if(sec==='A')for(const k of [7,15])snare(o,at(k),.14)
   if(fill){for(const [k,g] of [[10,.4],[13,.5],[14,.62],[15,.78]])snare(o,at(k),g)}
   for(let k=0;k<16;k++){if(sec==='C'){if(k%4===2)hat(R,at(k),.95,1);else if(k%2)hat(L,at(k),.3)}else if(k%2===0)hat(R,at(k),k%4===2?.95:.55,k===14);else hat(R,at(k),sec==='B'?.34:.16)}
   if(b.first)crash(o,t,.75)
   // basso
   const r=root(ch(0)),r2=root(ch(8)),third=ch(0).q[1],nx=root(next),lead=nx+(nx>r2?-1:1)
   if(sec==='C')for(let k=0;k<8;k++)bass(o,at(k*2),k===7?lead:(k<4?r:r2)+(k%2?12:0),e8*.8,.32)
   else if(sec==='B')for(const [k,n] of [[0,r],[4,r+third],[6,r+7],[8,r2+(b.ch[1]?0:12)],[12,r2+7],[14,lead]])bass(o,at(k),n,e8*(k===6||k===14?.85:1.5),.35)
   else for(const [k,n] of [[0,r],[3,r],[4,r+12],[7,r+7],[8,r2],[10,r2+(b.ch[1]?7:9)],[12,r2+7],[14,lead]])bass(o,at(k),n,e8*(k===0||k===8?1:.8),.35)
   // accordi: levare ska, colpi di fiati, arpeggio nel ponte
   if(sec!=='C')for(const k of [2,6,10,14])organ(L,at(k),V(ch(k),58),.055,.062)
   if(sec==='B')for(const k of b.i%2?[0,3,6]:[10,13])stab(R,at(k),V(ch(k),57),.1,.045)
   if(b.harm&&(b.i===1||b.i===3||b.i===7))for(const k of [11,14])stab(R,at(k),V(ch(k),60),.09,.055)
   if(sec==='C'){for(let k=0;k<16;k++){const v=V(ch(k),65),n=v[[0,1,2,1][k%4]%v.length]+(k%8>3?12:0);tone(k%2?L:R,at(k),'square',mtof(n),0,.1,.042,{lp:2600,lp1:900})}organ(o,t,V(b.ch[0],55),e8*7.4,.026)}
  }
  // melodia, con seconda voce presa dalle note dell'accordo
  for(const n of b.notes){const tt=at(n.at*2),d=n.d*e8*(n.d>1?.93:.8);brass(R,tt,mtof(n.n+tr),d,sec==='C'?.25:.29)
   if(sec==='C')mallet(L,tt,mtof(n.n+tr),d,.07)
   if(b.harm){const c=ch(n.at*2);let h=n.n-3;while(!c.pcs.includes(((h%12)+12)%12))h--;brass(L,tt+.006,mtof(h+tr),d,.15)}}
 }
 function advance(until){
  while(song&&song.t<until){const {s,mode}=song,b=s.bars[song.i];bar(song.g,b,song.t,s,mode);song.t+=240/s.bpm
   if(++song.i>=s.bars.length){if(s.next){const t=song.t;startSong(s.next,t-.04,1)}else song.i=s.loop}}
 }
 function pump(){
  if(!ac||ac.state!=='running')return
  if(song){if(song.t<now()-.3)song.t=now()+.05;advance(now()+.4)}
  if(E&&E.on&&now()-engAt>.3){E.on=false;E.out.gain.setTargetAtTime(0,now(),.12)}
 }

 // ---- effetti: (uscita, tempo) ----
 const chime=(d,t,ns,step,g,type='triangle',dur=.16)=>ns.forEach((n,i)=>{tone(d,t+i*step,type,mtof(n),0,dur,g,{lp:5200});tone(d,t+i*step,'sine',mtof(n+12),0,dur*.7,g*.4)})
 const charge=(d,t,k)=>{const f=[520,700,930][k];tone(d,t,'sawtooth',f,f*1.5,.16,.17,{lp:3600,slide:.09});tone(d,t+.05,'triangle',f*2,f*3,.2,.17,{slide:.08});hiss(d,t,.14+.05*k,.17+.03*k,'highpass',4200,7000)}
 const S={
  count(d,t){tone(d,t,'square',392,0,.14,.18,{hold:.1,lp:2600});tone(d,t,'sine',392,0,.2,.3,{hold:.1});tone(d,t,'triangle',784,0,.12,.13,{hold:.06});thump(d,t,150,.3,.12)},
  go(d,t){for(const n of [67,71,74,79]){tone(d,t,'sawtooth',mtof(n),0,.34,.09,{hold:.32,lp:4800,lp1:2200,vib:9});tone(d,t,'triangle',mtof(n),0,.34,.08,{hold:.3})}thump(d,t,190,.45,.22);crash(d,t,1)},
  tier1(d,t){charge(d,t,0)},tier2(d,t){charge(d,t,1)},tier3(d,t){charge(d,t,2);chime(d,t+.06,[86,93],.05,.1)},
  boost(d,t){hiss(d,t,.75,.5,'bandpass',380,2600,.9,{a:.03,slide:.22});tone(d,t,'sawtooth',95,310,.5,.2,{lp:700,lp1:2400,ls:.2,slide:.25});thump(d,t,130,.45,.25);hiss(d,t+.02,.5,.1,'highpass',5000)},
  hop(d,t){tone(d,t,'sine',250,520,.1,.3,{slide:.08});tone(d,t,'triangle',500,900,.05,.09,{slide:.05})},
  land(d,t){thump(d,t,150,.5,.16);hiss(d,t,.09,.24,'lowpass',900,300);hiss(d,t+.01,.12,.12,'bandpass',2600,1200,3)},
  coin(d,t){for(const [k,f,g] of [[0,1319,.17],[.065,1976,.2]]){tone(d,t+k,'triangle',f,0,k?.34:.09,g);tone(d,t+k,'sine',f*2.01,0,k?.2:.05,g*.4)}},
  box(d,t){for(let i=0;i<7;i++)bell(d,t+i*.022,1500+random()*2400,.07,.22);hiss(d,t,.16,.26,'highpass',3000,6500);thump(d,t,260,.22,.09);chime(d,t+.05,[72,79,84],.05,.1)},
  roulette(d,t){for(let i=0,x=0;i<20;i++){const n=[72,76,79,81,84][i%5];tone(d,t+x,'square',mtof(n),0,.045,.075,{lp:3000});tone(d,t+x,'sine',mtof(n),0,.05,.1);x+=.048+i*i*.00022}},
  item(d,t){chime(d,t,[76,81,88],.055,.2,'triangle',.24);bell(d,t+.12,mtof(93),.08,.4)},
  throw(d,t){hiss(d,t,.24,.42,'bandpass',700,2700,1.6,{a:.03,slide:.12});tone(d,t,'sine',300,720,.16,.17,{slide:.12})},
  hit(d,t){hiss(d,t,.22,.5,'lowpass',3200,320);thump(d,t,210,.62,.26);tone(d,t,'square',620,110,.24,.13,{lp:2400,slide:.2});bell(d,t+.03,980,.09,.3)},
  spin(d,t){for(let i=0;i<4;i++)tone(d,t+i*.16,'triangle',860-i*110,400-i*50,.15,.2,{slide:.14,vib:30,vr:18});hiss(d,t,.6,.2,'bandpass',1500,900,7)},
  bump(d,t){thump(d,t,170,.55,.13);hiss(d,t,.07,.34,'bandpass',900,400,1.2);tone(d,t,'triangle',340,190,.08,.16)},
  soldi(d,t){hiss(d,t,.05,.34,'bandpass',2400,0,2);thump(d,t,240,.24,.07);bell(d,t+.07,2093,.2,.7);bell(d,t+.075,2637,.14,.6);for(let i=0;i<9;i++)hiss(d,t+.16+i*.045,.04,.17,'bandpass',2600+random()*2600,0,1.4);for(let i=0;i<4;i++)bell(d,t+.24+i*.07,3000+random()*1300,.05,.16)},
  token(d,t){for(let i=0;i<9;i++)tone(d,t+i*.04,'square',mtof([60,67,72,63,70,75,79,84,91][i]),0,.05,.085,{lp:3600});tone(d,t+.05,'sawtooth',160,1300,.42,.1,{lp:2600,slide:.38,vib:40,vr:28});hiss(d,t+.1,.4,.12,'bandpass',1200,5200,4)},
  falce(d,t){for(const [k,f] of [[0,1],[.4,.72]]){hiss(d,t+k,.26,.3,'bandpass',900*f,3200*f);bell(d,t+k+.02,1500*f,.14,.5);bell(d,t+k+.03,2230*f,.07,.4)}},
  falce_hit(d,t){thump(d,t,150,.5,.14);bell(d,t,880,.22,.7);bell(d,t+.01,1330,.12,.6)},
  smash(d,t){for(let i=0;i<6;i++){const k=t+i*.07+random()*.02;tone(d,k,'sine',520+random()*380,230,.09,.24,{slide:.06});bell(d,k,2200+random()*900,.045,.1)}hiss(d,t,.3,.2,'lowpass',1400,500);tone(d,t+.06,'sine',300,900,.12,.12,{slide:.1})},
  crollo(d,t){for(let i=0;i<7;i++)tone(d,t+i*.085,'sawtooth',mtof(76-i*[0,2,2.2,2.6,2.8,3,3.2][i]),mtof(74-i*3),.1,.15,{lp:2200});tone(d,t+.6,'sawtooth',220,38,.75,.26,{lp:1500,lp1:200});thump(d,t+.62,120,.55,.5);hiss(d,t+.62,.6,.28,'lowpass',1800,160)},
  flash(d,t){hiss(d,t,.018,.6,'highpass',2500);hiss(d,t+.05,.022,.5,'bandpass',3200,0,1.5);thump(d,t,320,.2,.03);tone(d,t+.07,'sine',2600,6400,.6,.055,{slide:.55});hiss(d,t+.02,.45,.18,'highpass',5500);bell(d,t+.06,3136,.06,.5)},
  mozzarella(d,t){for(const [i,k] of [0,.17,.32].entries()){hiss(d,t+k,.07,.34,'bandpass',900-i*160,420,1.4);thump(d,t+k,150-i*20,.16,.10);tone(d,t+k+.03,'sine',340-i*40,190,.08,.16,{slide:.07})}chime(d,t+.48,[72,76,79,84],.06,.14)}, // gnam gnam gnam, poi la carica
  mozza_hit(d,t){hiss(d,t,.16,.45,'lowpass',1700,300);thump(d,t,130,.4,.14);tone(d,t+.02,'sine',420,120,.16,.24,{slide:.12});for(let i=0;i<4;i++)tone(d,t+.1+i*.05,'sine',500+random()*400,260,.05,.09,{slide:.04})},
  gocce(d,t){for(const [k,f] of [[0,1500],[.16,1900]]){tone(d,t+k,'sine',f*.5,f,.07,.3,{slide:.05});bell(d,t+k+.05,f*1.3,.06,.25)}[72,76,79,83,86,90,95].forEach((n,i)=>tone(d,t+.34+i*.055,'triangle',mtof(n),mtof(n+(i%2?.6:-.6)),.5,.09,{a:.02,vib:26,vr:7}));hiss(d,t+.34,.7,.14,'bandpass',700,5200,4,{a:.1})}, // plic, ploc, e si apre l'arcobaleno
  use_penny(d,t){for(const k of [0,.19]){tone(d,t+k,'sawtooth',620,330,.11,.22,{slide:.09});tone(d,t+k,'square',310,190,.10,.12,{slide:.09});hiss(d,t+k,.07,.18,'bandpass',1500,800,2)}}, // bau bau
  libro_hit(d,t){thump(d,t,120,.55,.16);hiss(d,t,.08,.5,'bandpass',900,400,1.1);for(let i=0;i<6;i++)hiss(d,t+.12+i*.05,.035,.16,'bandpass',2200+random()*1600,0,1.5)},
  cimelio(d,t){hiss(d,t,.22,.3,'lowpass',1300,300);thump(d,t+.3,190,.4,.10);bell(d,t+.3,620,.22,.7);bell(d,t+.305,1010,.12,.5);for(let i=0;i<3;i++)bell(d,t+.46+i*.20,2100+i*180,.10,.3)}, // cappotto, elmetto, tre medaglie
  clang(d,t){bell(d,t,560,.30,.8);bell(d,t+.004,905,.18,.6);bell(d,t+.008,1490,.09,.4);thump(d,t,200,.3,.08)},
  sguardo(d,t){for(const n of [38,44,50])tone(d,t,'sawtooth',mtof(n),0,.8,.13,{a:.05,hold:.3,lp:380,lp1:1500,ls:.5,vib:8});for(const k of [0,.09])tone(d,t+k,'triangle',mtof(k?80:81),0,.5,.12,{vib:22,vr:7});thump(d,t,85,.6,.55)},
  nebbia(d,t){hiss(d,t,.9,.42,'bandpass',480,1500,1.3,{a:.22});for(const [i,n] of [77,80,84,89].entries())tone(d,t+i*.09,'sine',mtof(n),mtof(n)*.97,.55,.1,{a:.05,vib:18,vr:4.5})},
  pizza(d,t){tone(d,t,'sine',180,560,.13,.32,{slide:.1});for(let i=0;i<5;i++)hiss(d,t+.1+i*.038,.03,.4,'bandpass',1700+random()*1800,0,1.6);chime(d,t+.16,[72,76,79],.06,.15)},
  spritz(d,t){bell(d,t,1760,.2,.55);bell(d,t+.012,2349,.13,.45);hiss(d,t+.06,.62,.17,'highpass',6200,8200,1,{a:.05});for(let i=0;i<8;i++){const f=700+random()*900;tone(d,t+.12+i*.06*random()*1.6,'sine',f,f*1.7,.05,.11,{slide:.04})}chime(d,t+.14,[79,84,88],.06,.11)},
  lap(d,t){chime(d,t,[72,77,81,84],.075,.2,'triangle',.22);thump(d,t,160,.2,.1)},
  finallap(d,t){[74,74,74,79].forEach((n,i)=>{const k=t+[0,.12,.24,.38][i];brass(d,k,mtof(n),i<3?.1:.46,.24);brass(d,k,mtof([67,67,67,74][i]),i<3?.1:.46,.17)});thump(d,t,180,.35,.15);crash(d,t+.38,.9)},
  finish(d,t){hiss(d,t,1.5,.24,'bandpass',1150,1500,.8,{a:.25,hold:.5});for(let i=0;i<14;i++){const f=420+random()*560;tone(d,t+.1+random()*1.1,'sawtooth',f,f*(1.2+random()*.3),.34,.02,{a:.06,lp:1900,vib:30})}for(let i=0;i<30;i++)hiss(d,t+.15+random()*1.7,.022,.17,'bandpass',1200+random()*1400,0,1.5);crash(d,t,1)},
  pos_up(d,t){chime(d,t,[79,84],.06,.15,'triangle',.14)},pos_down(d,t){chime(d,t,[72,67],.075,.13,'triangle',.15)},
  select(d,t){tone(d,t,'triangle',880,1175,.07,.24,{slide:.03});hiss(d,t,.015,.14,'highpass',4000)},
  confirm(d,t){chime(d,t,[76,83,88],.05,.2,'triangle',.2);thump(d,t,220,.26,.09)},
  boccia(d,t){thump(d,t,230,.5,.09);tone(d,t,'triangle',900,620,.07,.3,{slide:.05});hiss(d,t+.03,.5,.26,'lowpass',520,240);for(let i=0;i<5;i++)thump(d,t+.08+i*.07,120,.12,.05)},
  rossa(d,t){thump(d,t,260,.5,.09);tone(d,t,'triangle',1100,700,.07,.3,{slide:.05});for(let i=0;i<3;i++)tone(d,t+.1+i*.11,'square',1180,0,.055,.09,{lp:3200});hiss(d,t+.03,.5,.22,'lowpass',620,260)},
  bacala(d,t){for(const k of [0,.11]){hiss(d,t+k,.07,.42,'lowpass',1500,420);tone(d,t+k,'sine',330,120,.09,.32,{slide:.08})}tone(d,t+.2,'sine',260,760,.11,.16,{slide:.1})},
  prosecco(d,t){for(let i=0;i<7;i++)hiss(d,t+i*.05,.035,.3,'bandpass',1500+i*160,0,2);tone(d,t,'sine',300,900,.3,.12,{slide:.28,vib:30,vr:20})},
  pop(d,t){thump(d,t,420,.8,.08);tone(d,t,'sine',240,1300,.06,.4,{slide:.04});hiss(d,t+.03,.9,.42,'highpass',2600,6200);thump(d,t+.02,130,.5,.3);for(let i=0;i<9;i++)tone(d,t+.12+random()*.6,'sine',800+random()*1100,2200,.05,.08,{slide:.04})},
  campana(d,t){for(const [f,g,l] of [[196,.5,1.9],[392,.34,1.6],[470,.2,1.3],[588,.2,1.1],[784,.16,.9],[1180,.08,.5]])tone(d,t,'sine',f,0,l,g*.6,{a:.003});hiss(d,t,.04,.4,'bandpass',2600,0,2);tone(d,t+.34,'sine',392,0,1,.12)},
  nebbione(d,t){for(const [k,l] of [[0,.32],[.42,.75]])for(const n of [41,48])tone(d,t+k,'sawtooth',mtof(n),0,l,.2,{a:.05,hold:l*.6,lp:620});hiss(d,t,1.1,.2,'bandpass',500,900,1,{a:.2})},
  acqua(d,t){tone(d,t,'sawtooth',300,620,.75,.2,{a:.1,hold:.3,lp:1500,slide:.6})},
  splash(d,t){hiss(d,t,1,.6,'lowpass',3200,420);hiss(d,t+.05,.8,.24,'highpass',3000,6000);for(let i=0;i<8;i++)tone(d,t+.1+random()*.5,'sine',400+random()*500,1300,.06,.12,{slide:.05})},
  piccione(d,t){for(const k of [0,.2,.36])tone(d,t+k,'sine',k===.2?520:430,k===.2?600:380,.17,.32,{slide:.12,vib:38,vr:27});for(let i=0;i<6;i++)hiss(d,t+.12+i*.075,.05,.3,'bandpass',900,500,1)},
  tram(d,t){for(const k of [0,.17,.34,.51])bell(d,t+k,1568,.26,.45);hiss(d,t,1,.24,'bandpass',400,1600,1,{a:.2});tone(d,t+.1,'sawtooth',90,240,.9,.16,{lp:900,slide:.8})},
  special(d,t){chime(d,t,[69,74,78,81,86,90],.05,.2,'triangle',.3);hiss(d,t,.5,.16,'highpass',3500,8000);bell(d,t+.28,mtof(98),.12,.6)},
  star(d,t){chime(d,t,[72,76,79,84,88,91],.045,.13)}
 }
 // livelli misurati con studio-hud.html?s=audio: colpi grossi circa -15 dB RMS, suoni frequenti -20
 const TRIM={boccia:1.5,rossa:1.5,bacala:1.6,prosecco:1.5,pop:1.1,campana:1.1,nebbione:1.1,acqua:1.1,splash:1.2,piccione:1.5,tram:1.3,special:1.2,count:.66,lap:1.55,finallap:1.4,finish:2,tier1:1.8,tier2:1.95,tier3:2,boost:1.9,hop:1.8,land:1.4,coin:1.3,box:1.8,roulette:1.4,item:1.25,throw:2.8,hit:1.55,spin:1.8,bump:1.6,soldi:1.25,token:2.6,smash:1.5,crollo:.95,flash:2.5,mozzarella:1.3,mozza_hit:1.5,gocce:1.3,libro_hit:1.5,cimelio:1.3,clang:1.2,sguardo:.9,nebbia:1.35,pizza:2,spritz:1.5,pos_up:1.8,pos_down:2,select:2.9,confirm:1.4}
 const ALIAS={spritz3:'spritz',boccia3:'boccia',money:'soldi',crash:'hit',glare:'sguardo',swarm_hit:'hit',steal:'nebbia',monete:'coin',moneta:'coin',launch:'hit',shield:'bump',block:'bump',bad:'pos_down',splat:'smash',drop:'throw'}
 function play(name,{pan=0,gain=1}={}){
  const f=S[name]||S[ALIAS[name]];if(!ac||!f||(!offline&&ac.state!=='running')||!(gain>0))return
  const t=now()+.004;if(!offline&&t-(lastPlay[name]??-1)<.04)return;lastPlay[name]=t
  const g=G(min(1.4,gain)*(TRIM[name]||TRIM[ALIAS[name]]||1));if(pan){const p=ac.createStereoPanner();p.pan.value=clamp(pan,-1,1);g.connect(p);p.connect(sfx)}else g.connect(sfx);g.connect(G(.13,verb))
  f(g,t);if(!offline)setTimeout(()=>g.disconnect(),4200)
  if(name==='go'||name==='finallap'||name==='crollo'){const d=mus.gain;d.cancelScheduledValues(t);d.setTargetAtTime(MUS*.5,t,.03);d.setTargetAtTime(MUS,t+(name==='finallap'?.6:.8),.2)}
 }

 // ---- motore continuo ----
 function buildEngine(){
  const out=G(0,eng),lp=ac.createBiquadFilter();lp.type='lowpass';lp.Q.value=1.6;lp.connect(out)
  const N=20,re=new Float32Array(N),im=new Float32Array(N);for(let i=1;i<N;i++){im[i]=sin(PI*i*.22)/i*1.7;re[i]=(i%2?.25:.42)/i}
  const wave=ac.createPeriodicWave(re,im),o=(type,det,g,to=lp)=>{const x=ac.createOscillator();if(type)x.type=type;else x.setPeriodicWave(wave);x.detune.value=det;x.connect(G(g,to));x.start();return x}
  const loop=(buf,type,f,q,g)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),v=G(g,eng);s.buffer=buf;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;s.connect(b);b.connect(v);s.start();return {s,b,g:v.gain}}
  const p=o(null,0,.5),saw=o('sawtooth',9,.2),sub=o('sine',0,.5,out),putt=G(0,lp),am=o('square',0,.5,putt.gain),ns=ac.createBufferSource(),nb=ac.createBiquadFilter()
  ns.buffer=noiseBuf;ns.loop=true;nb.type='bandpass';nb.frequency.value=620;nb.Q.value=.8;ns.connect(nb);nb.connect(putt);ns.start()
  E={out,lp,p,saw,sub,am,wind:loop(noiseBuf,'bandpass',700,.6,0),sq1:loop(noiseBuf,'bandpass',930,24,0),sq2:loop(noiseBuf,'bandpass',1390,30,0),crack:loop(crackBuf,'highpass',2600,.7,0),gear:0,load:0,v:0,on:false,shift:0}
 }
 function engine(s,at){
  if(!ac||(!offline&&ac.state!=='running'))return;const t=at??now();if(!offline&&t-engAt<.028)return
  if(!E)buildEngine();const dt=engAt<0?.03:clamp(t-engAt,.001,.2);engAt=t;E.on=true
  const v=Math.abs(s.v||0),acc=(v-E.v)/dt;E.v=v;const load=clamp((s.gas??(acc>-1?.7:0))*(.62+acc*.03),0,1);E.load+=(load-E.load)*min(1,dt*9)
  // tre marce finte, con isteresi
  const edge=[0,8.5,17];let g=E.gear;if(g<2&&v>edge[g+1]+.6)g++;else if(g>0&&v<edge[g]-.8)g--;if(g>E.gear)E.shift=.12;E.gear=g;E.shift=max(0,E.shift-dt)
  const span=[8.5,9.5,11][g],r=clamp((v-edge[g])/span,0,1.35),wob=sin(t*23)*.8*(1-min(1,v/6))
  const f=(g?49+g*5:34)+r*(g?41:44)+(s.air?16:0)+(s.boost?20:0)+wob-(E.shift>0?9:0),T=(p,x,k=.045)=>p.setTargetAtTime(x,t,k)
  T(E.p.frequency,f*1.5);T(E.saw.frequency,f*3);T(E.sub.frequency,f*1.5);T(E.am.frequency,f*.75)
  T(E.lp.frequency,260+r*520+E.load*780+(s.boost?900:0));T(E.out.gain,(.2+.1*min(1,v/20)+E.load*.09)*(E.shift>0?.55:1),.03)
  T(E.wind.g,clamp(v/30,0,1)**2*.1+(s.boost?.2:0),s.boost?.05:.2);T(E.wind.b.frequency,500+v*26+(s.boost?700:0),.12)
  const d=s.drift&&!s.air&&v>4?1:0,tier=d?s.tier||0:0,j=sin(t*31)*22+sin(t*13.7)*30
  T(E.sq1.g,d*.62,d?.05:.07);T(E.sq2.g,d*(.26+tier*.06),d?.06:.07);T(E.sq1.b.frequency,900+tier*55+j,.03);T(E.sq2.b.frequency,1370+tier*85-j,.03)
  T(E.crack.g,[0,.32,.5,.72][tier],.05);E.crack.s.playbackRate.setTargetAtTime([1,.9,1.25,1.7][tier],t,.05);T(E.crack.b.frequency,[2600,2400,3200,4200][tier],.05)
 }

 // un solo lettore per tutti i brani: l'iPhone sblocca il singolo lettore al primo tocco. Si scarica solo quando deve suonare; se il file manca torna la musica sintetizzata.
 let disc=null,discG=null,track=0,noDisc=offline,discOff=0
 function playDisc(){
  if(!disc){disc=new Audio();disc.preload='none';disc.src=new URL(DISCHI[0],import.meta.url).href;discG=G(0,comp0);ac.createMediaElementSource(disc).connect(discG)
   disc.addEventListener('ended',()=>{track=(track+1)%DISCHI.length;disc.src=new URL(DISCHI[track],import.meta.url).href;if(wantMusic==='menu'&&musicOn)disc.play().catch(()=>{})})
   disc.addEventListener('error',()=>{noDisc=true;if(wantMusic==='menu')music('menu')})}
  clearTimeout(discOff);const g=discG.gain,t=now();g.cancelScheduledValues(t);g.setTargetAtTime(.62,t,.12);if(disc.paused&&!document.hidden)disc.play().catch(()=>{}) // rifiutato prima del primo tocco: ci riprova resume()
 }
 function stopDisc(){if(!disc||disc.paused)return;const g=discG.gain,t=now();g.cancelScheduledValues(t);g.setTargetAtTime(0,t,.28);clearTimeout(discOff);discOff=setTimeout(()=>disc.pause(),1400)}
 function music(mode,seconds){
  if(!SONG[mode])mode=null;wantMusic=mode;if(!ac)return
  if(mode==='menu'&&!noDisc){stopSong();if(musicOn)playDisc();return}
  stopDisc();if(!offline&&ac.state!=='running')return
  if(song?.mode===mode)return;stopSong();if(!mode)return
  startSong(mode,now());advance(offline?seconds||30:now()+.4)
 }
 return {
  resume(){
   if(!ac){if(offline)ac=ctx;else{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C({latencyHint:'interactive'})}build();if(muted)master.gain.value=0}
   if(offline)return
   if(wantMusic==='menu'&&!noDisc)music('menu')
   const go=()=>{if(wantMusic&&!song)music(wantMusic)};if(ac.state==='running')go();else ac.resume().then(go).catch(()=>{})
  },
  mute(b){muted=!!b;if(ac)master.gain.setTargetAtTime(muted?0:.9,now(),.03)},
  // toglie o rimette tutta la musica (menu e gara), gli effetti restano
  setMusic(b){musicOn=!!b;if(!ac)return;mus.gain.setTargetAtTime(b?MUS:0,now(),.05);if(!b)stopDisc();else if(wantMusic==='menu')music('menu')},
  engine,play,music,get disc(){return disc},get discGain(){return discG?.gain.value},get muted(){return muted},names:Object.keys(S)
 }
}
