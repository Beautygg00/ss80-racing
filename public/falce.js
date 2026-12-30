// FALCE E MARTELLO: profili condivisi da kart di Ale, oggetto lanciato e icona. Codice puro.
const {sin,cos,PI}=Math
// lama: mezzaluna attorno a (0,0), raggio ~.42; il manico parte in basso a sinistra. g = bordo in piu'
export function blade(g=0,n=20){const o=[],q=[]
 for(let i=0;i<=n;i++){const t=i/n,a=(-118+t*262)*PI/180,w=(.050+.085*sin(PI*t**.8))*(1-t**5)+g,r=.42;o.push([cos(a)*(r+w*.75),sin(a)*(r+w*.75)]);q.push([cos(a)*(r-w*.75),sin(a)*(r-w*.75)])}
 return [...o,...q.reverse()]}
export const GRIP=[[-.197,-.371],[-.40,-.66]]                    // manico della falce: da, a
const HEAD=[[-.27,-.125],[.17,-.125],[.27,-.03],[.27,.10],[-.27,.125]] // testa del martello, manico verso -Y
export const head=(g=0)=>HEAD.map(([x,y])=>[x+Math.sign(x)*g,y+Math.sign(y)*g])
// stemma piatto su canvas, centro x,y, mezza altezza R
export function emblem(a,x,y,R,col){a.save();a.translate(x,y);a.scale(R/.62,-R/.62);a.fillStyle=a.strokeStyle=col;a.lineCap='round'
 const poly=p=>{a.beginPath();p.forEach((q,i)=>i?a.lineTo(...q):a.moveTo(...q));a.closePath();a.fill()}
 poly(blade(0,28));a.lineWidth=.12;a.beginPath();a.moveTo(...GRIP[0]);a.lineTo(-.36,-.60);a.stroke()
 a.rotate(PI/4);a.lineWidth=.105;a.lineCap='butt';a.beginPath();a.moveTo(0,.2);a.lineTo(0,-.70);a.stroke();a.translate(0,.25);poly(head());a.restore()}
export function star(R,r=R*.42){return Array.from({length:10},(_,i)=>{const a=PI/2+i*PI/5,q=i%2?r:R;return [cos(a)*q,sin(a)*q]})}
