"""Allarga le curve troppo strette delle piste (raggio minimo) e restringe la strada dove serve,
cosi' cordoli e muretti interni non si accavallano sulla carreggiata. Uso: python3 geo/curve.py 3  (numero della pista; ogni giro liscia un poco le larghezze, quindi non rilanciarlo su piste finite)"""
import json,math,sys
PISTE=[int(a) for a in sys.argv[1:]] or sys.exit('quale pista?')
P='public/padova.json';D=json.load(open(P));RMIN=11.5
def radius(p,i,k):
    n=len(p);a,b,c=p[(i-k)%n],p[i],p[(i+k)%n]
    A,B,C=math.dist(b[:2],c[:2]),math.dist(a[:2],c[:2]),math.dist(a[:2],b[:2])
    area=abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/2
    return 1e6 if area<1e-6 else A*B*C/(4*area)
for r in PISTE:
    old=[tuple(q) for q in D['routes'][r]];p=[list(q) for q in old];n=len(p)
    step=sum(math.dist(p[i][:2],p[(i+1)%n][:2]) for i in range(n))/n;k=max(1,round(3/step))
    for it in range(4000):
        bad=[i for i in range(n) if radius(p,i,k)<RMIN]
        if not bad:break
        m=set((i+j)%n for i in bad for j in range(-3*k,3*k+1));q=[x[:] for x in p]
        for i in m:
            for c in (0,1):q[i][c]=p[i][c]*.5+(p[(i-1)%n][c]+p[(i+1)%n][c])*.25
        p=q
    R=[radius(p,i,k) for i in range(n)]
    w=[min(p[i][2],max(3.3,min(R[(i+j)%n] for j in range(-2*k,2*k+1))-5.2)) for i in range(n)]
    for _ in range(6*k):w=[(w[i-1]+2*w[i]+w[(i+1)%n])/4 for i in range(n)]
    for i in range(n):p[i]=[round(p[i][0],3),round(p[i][1],3),round(min(p[i][2],w[i]),3)]
    print('pista',r,'punti',n,'passo %.2f'%step,'giri',it,'spostamento max %.1f m'%max(math.dist(a[:2],b[:2]) for a,b in zip(old,p)),'raggio min %.1f'%min(R),'larghezza min %.1f'%min(q[2] for q in p))
    D['routes'][r]=p
# i muri che entrano nella carreggiata si accostano al bordo, a pezzi di 3.5 m
MARG=1.5
def clear(x,z,side,p):
    for _ in range(12):
        i=min(range(len(p)),key=lambda i:(p[i][0]-x)**2+(p[i][1]-z)**2);a,b=p[i-1],p[(i+1)%len(p)]
        l=math.dist(a[:2],b[:2]);nx,nz=-(b[1]-a[1])/l,(b[0]-a[0])/l;d=(x-p[i][0])*nx+(z-p[i][1])*nz;q=p[i][2]+MARG
        if math.dist(p[i][:2],(x,z))>25 or d*side>=q-.02:return x,z
        x+=nx*(side*q-d);z+=nz*(side*q-d)
    return x,z
for b in D['buildings']:
    v=b[2]
    if len(v)<4:continue
    cx=sum(q[0] for q in v)/len(v);cz=sum(q[1] for q in v)/len(v)
    for r in PISTE:
        p=D['routes'][r]
        if min((q[0]-cx)**2+(q[1]-cz)**2 for q in p)>120**2:continue
        pts=[]
        for a,c in zip(v,v[1:]):
            n=max(1,round(math.dist(a,c)/3.5));pts+=[[a[0]+(c[0]-a[0])*k/n,a[1]+(c[1]-a[1])*k/n] for k in range(n)]
        near=[]
        for x,z in pts:
            i=min(range(len(p)),key=lambda i:(p[i][0]-x)**2+(p[i][1]-z)**2);near.append((math.dist(p[i][:2],(x,z))-p[i][2]-MARG,i))
        if min(near)[0]>-.05:continue
        i=min(near)[1];a,c=p[i-1],p[(i+1)%len(p)];side=1 if (cz-p[i][1])*(c[0]-a[0])-(cx-p[i][0])*(c[1]-a[1])>0 else -1
        if len(b)>3 and b[3]!='std': # monumenti: si sposta tutto il palazzo, la facciata resta intera
            for _ in range(8):
                g,k=min((math.dist(p[i][:2],q)-p[i][2]-3.2,i) for q in pts for i in [min(range(len(p)),key=lambda i:math.dist(p[i][:2],q))])
                if g>-.05:break
                u,w=p[k-1],p[(k+1)%len(p)];l=math.dist(u[:2],w[:2]);nx,nz=-(w[1]-u[1])/l*side,(w[0]-u[0])/l*side
                pts=[[q[0]-g*nx,q[1]-g*nz] for q in pts];v=[[round(q[0]-g*nx,2),round(q[1]-g*nz,2)] for q in v]
            print('   spostato',b[3],'pista',r);continue
        new=[list(map(lambda t:round(t,2),clear(x,z,side,p))) for x,z in pts]
        out=[]
        for k,q in enumerate(new):
            a,c=new[k-1],new[(k+1)%len(new)];area=abs((q[0]-a[0])*(c[1]-a[1])-(q[1]-a[1])*(c[0]-a[0]))
            if area>.25 and (not out or math.dist(out[-1],q)>.3):out.append(q)
        if len(out)>2:v=out+[out[0]]
        print('   accostato',b[0],b[3] if len(b)>3 else '','%.1f m'%-min(near)[0],'pista',r)
    b[2]=v
json.dump(D,open(P,'w'),separators=(',',':'))
