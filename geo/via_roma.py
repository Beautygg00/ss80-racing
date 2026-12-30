"""Allunga il Centro Storico: via Umberto I fino in fondo, Ponte delle Torricelle, via Roma, Canton del Gallo,
via San Francesco, Riviera Tito Livio, Ruzante, Businello. Strade vere da osm_full.json. Una volta sola (si ferma se e' gia' fatto),
poi: python3 geo/curve.py"""
import json,math,heapq
import numpy as np
from shapely import LineString,Polygon,STRtree,points,Point
from scipy.ndimage import gaussian_filter1d,minimum_filter1d
P='public/padova.json';D=json.load(open(P));R=D['routes'][1]
if min(q[1] for q in R)<-600:raise SystemExit('via Roma c\'e\' gia\'')
raw=json.load(open('geo/osm_full.json'))['elements'];n={a['id']:((a['lon']-11.876)*78300,(45.3985-a['lat'])*111135) for a in raw if a['type']=='node'}
W={a['id']:a for a in raw if a['type']=='way'};adj={}
for w in W.values():
    t=w.get('tags',{})
    if t.get('highway') in('residential','pedestrian','tertiary','secondary','unclassified','living_street','service') and t.get('area')!='yes':
        for u,v in zip(w['nodes'],w['nodes'][1:]):
            if u in n and v in n:
                l=math.dist(n[u],n[v]);adj.setdefault(u,[]).append((v,l,w['id']));adj.setdefault(v,[]).append((u,l,w['id']))
near=lambda x,z:min(adj,key=lambda k:math.dist(n[k],(x,z)))
def sp(a,b,ban=()):
    q=[(0,a,[a])];seen=set()
    while q:
        c,u,p=heapq.heappop(q)
        if u==b:return [n[i] for i in p]
        if u in seen:continue
        seen.add(u)
        for v,l,w in adj[u]:
            if v not in seen and w not in ban:heapq.heappush(q,(c+l,v,p+[v]))
UP={30276069,30001412,157386843,30001533}
gallo=near(59,-881);su=sp(near(-13,-226),gallo);giu=sp(gallo,near(80,-293),UP)
i0=min(range(len(R)),key=lambda i:math.dist(R[i][:2],su[0]));i1=min(range(len(R)),key=lambda i:math.dist(R[i][:2],giu[-1]))
nuovo=[tuple(q[:2]) for q in R[i0-6:i0-3]]+su[1:]+giu[1:-1]+[tuple(q[:2]) for q in R[i1+3:i1+6]]
line=LineString(nuovo).simplify(.25);v=np.array([line.interpolate(i).coords[0] for i in np.arange(0,line.length,.5)])
v=gaussian_filter1d(v,9,axis=0,mode='nearest')[::2]
# case nuove lungo il percorso
have={b[0] for b in D['buildings']};area=LineString(v).buffer(62);clear=LineString(v).buffer(4.3);old=LineString([q[:2] for q in R]).buffer(3.6);add=[];polys=[Polygon(b[2]).buffer(0) for b in D['buildings']]
for w in W.values():
    t=w.get('tags',{})
    if 'building' not in t or t['building'] in('roof','no') or w['id'] in have:continue
    p=[n[i] for i in w['nodes'] if i in n]
    if len(p)<4:continue
    g=Polygon(p).buffer(0)
    if g.geom_type!='Polygon' or g.area<14 or not area.intersects(g):continue
    polys.append(g);g=g.difference(clear).difference(old)
    if g.geom_type=='MultiPolygon':g=max(g.geoms,key=lambda k:k.area)
    if g.is_empty or g.area<12:continue
    try:h=float(t.get('height',float(t.get('building:levels',3+w['id']%2))*3.45))
    except ValueError:h=12
    kind={131987848:'chiesa_servi'}.get(w['id'],'std');add.append([w['id'],round(max(9.5,min(19.5,h)),1),[[round(x,2),round(z,2)] for x,z in g.simplify(.35).exterior.coords],kind,w['id']%6])
# larghezza: quanto spazio lasciano davvero le case
_,d=STRtree(polys).query_nearest(points(v),all_matches=False,return_distance=True)
w=np.clip(gaussian_filter1d(minimum_filter1d(d,5),6)-.9,3.7,5.6)
seg=[[round(float(a),3),round(float(b),3),round(float(c),3)] for (a,b),c in zip(v,w)]
cum=lambda Q:sum(math.dist(a[:2],b[:2]) for a,b in zip(Q,Q[1:]))
sa,sb=cum(R[:i0-5]),cum(R[:i1+6]);new=R[:i0-6]+seg+R[i1+6:]
print('tagliato da s %.0f a s %.0f, inserito %.0f m; quello che segue slitta di %.0f'%(sa,sb,cum(seg),cum(seg)-(sb-sa)),'totale %.0f'%cum(new),'larghezza',round(w.min(),1),round(w.max(),1),'case nuove',len(add))
D['routes'][1]=new;D['buildings']+=add
s=0
for a,b in zip(new,new[1:]):
    s2=s+math.dist(a[:2],b[:2])
    if int(s2/100)>int(s/100):print(int(s2),(round(b[0]),round(b[1])),end=' ')
    s=s2
print();print('acqua vicino al ponte:',[(k['id'],k['tags'].get('waterway') or k['tags'].get('natural'),k['tags'].get('name'),k['tags'].get('tunnel'),[tuple(map(round,n[i])) for i in k['nodes'][::max(1,len(k['nodes'])//5)] if i in n]) for k in W.values() if ('waterway' in k.get('tags',{}) or k.get('tags',{}).get('natural')=='water') and any(i in n and math.dist(n[i],(-33,-524))<130 for i in k['nodes'])])
json.dump(D,open(P,'w'),separators=(',',':'))
