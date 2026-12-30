"""Terza pista: LE PIAZZE. Erbe, Volto della Corda, Frutta, via Breda, Santa Lucia, Boccalerie, San Clemente, Signori, Monte di Pieta', Duomo, Soncin, Squarcione.
Strade vere da osm_full.json. Una volta sola (si ferma se e' gia' fatto), poi: python3 geo/curve.py 3"""
import json,math
import numpy as np
from shapely import LineString,Polygon,STRtree,points
from scipy.ndimage import gaussian_filter1d,minimum_filter1d
P='public/padova.json';D=json.load(open(P))
if len(D['routes'])>3:raise SystemExit('gia\' fatto')
raw=json.load(open('geo/osm_full.json'))['elements'];n={a['id']:((a['lon']-11.876)*78300,(45.3985-a['lat'])*111135) for a in raw if a['type']=='node'}
# dopo, fra 138 e 206 m la strada e' stata spostata fino a 6 m (e allargata) verso il Salone, per farlo vedere da piazza della Frutta
# via a meta' di piazza delle Erbe, verso est col Salone a sinistra
giro=[(-70,-920.5),(-36,-911.5),(-20,-910),(-10,-917),(-9,-932),(-17,-950),(-17.5,-969),(-15.5,-984),(-17,-1001),(-32,-1016),(-44,-1034),(-43,-1047),(-33,-1084),(-30,-1104),(-31,-1120),(-41,-1127.5),(-64,-1125),(-79,-1124),(-94,-1121),(-105,-1112),(-99,-1069),(-96,-1042),(-101,-1028),(-115,-1024),(-138,-1027),(-152,-1029),(-198,-1038),(-226,-1043.5),(-240,-1041),(-246,-1029),(-248,-1014),(-251,-992),(-250,-962),(-253,-944),(-266,-932),(-281,-922),(-284,-909),(-274,-900),(-258,-903),(-232,-896),(-222,-889),(-208,-888),(-166,-878),(-141,-871),(-126,-869),(-117,-877),(-112,-900),(-108,-916),(-97,-925.5),(-84,-924)]
line=LineString(giro+giro[:1]);v=np.array([line.interpolate(i).coords[0] for i in np.arange(0,line.length,.5)]);v=gaussian_filter1d(v,8,axis=0,mode='wrap')[::2]
R=LineString(np.r_[v,v[:1]]);area=R.buffer(75);clear=R.buffer(5.7);have={b[0]:b for b in D['buildings']};add=[];polys=[]
KIND={29494033:'palazzo_ragione',155077980:'gran_guardia',366349755:'volto_corda'}
for a in raw:
    t=a.get('tags',{})
    if a['type']!='way' or 'building' not in t or t['building'] in('roof','no'):continue
    p=[n[i] for i in a['nodes'] if i in n]
    if len(p)<4:continue
    g=Polygon(p).buffer(0)
    if g.geom_type!='Polygon' or g.area<14 or not area.intersects(g):continue
    if a['id'] in have:g=Polygon(have[a['id']][2]).buffer(0)
    if a['id'] not in(366349755,):polys.append(g)
    if a['id'] in have:continue
    if a['id'] not in KIND:
        g=g.difference(clear)
        if g.geom_type=='MultiPolygon':g=max(g.geoms,key=lambda k:k.area)
    if g.is_empty or g.area<12:continue
    try:h=float(t.get('height',float(t.get('building:levels',3+a['id']%2))*3.45))
    except ValueError:h=12
    add.append([a['id'],round(max(9.5,min(19.5,h)),1),[[round(x,2),round(z,2)] for x,z in g.simplify(.35).exterior.coords],KIND.get(a['id'],'std'),a['id']%6])
_,d=STRtree(polys).query_nearest(points(v),all_matches=False,return_distance=True)
w=np.clip(gaussian_filter1d(minimum_filter1d(d,5,mode='wrap'),6,mode='wrap')-.9,4.2,6.4)
D['routes'].append([[round(float(a),3),round(float(b),3),round(float(c),3)] for (a,b),c in zip(v,w)]);D['buildings']+=add;D['casePiazze']=[b[0] for b in add]
print('lunga',round(R.length),'case nuove',len(add),'larghezza',w.min(),w.max(),'incroci',not R.is_simple)
json.dump(D,open(P,'w'),separators=(',',':'))
