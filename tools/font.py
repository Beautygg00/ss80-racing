# SS80 Kart: font originale, disegnato in codice (shapely -> TTF). uso: python font.py out.ttf
import sys,math
from shapely.geometry import Polygon,box,Point
from shapely.ops import unary_union as U
from shapely import affinity as A
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
def rr(x0,y0,x1,y1,r):  # r: numero o [bl,br,tr,tl]
    r=[r]*4 if not isinstance(r,(list,tuple)) else r;p=[]
    for (cx,cy,a),q in zip([(x0,y0,180),(x1,y0,270),(x1,y1,0),(x0,y1,90)],r):
        sx=1 if cx==x0 else -1;sy=1 if cy==y0 else -1
        n=max(1,int(q/22))
        for i in range(n+1):
            t=math.radians(a+90*i/n);p.append((cx+sx*q+q*math.cos(t),cy+sy*q+q*math.sin(t)))
    return Polygon(p)
P=lambda *p:Polygon(p)
G={}
R=205;K=88
O=rr(0,0,570,700,R)
G['O']=O-rr(190,165,380,535,92)
G['0']=rr(0,0,550,700,R)-rr(185,165,365,535,88)
G['C']=rr(0,0,550,700,R)-rr(190,165,375,535,90)-box(300,275,600,425)
G['G']=(rr(0,0,565,700,R)-rr(190,165,380,535,90)-box(300,395,600,480))|rr(300,235,565,395,20)
G['D']=rr(0,0,565,700,[30,R,R,30])-rr(190,165,375,535,[10,90,90,10])
G['Q']=G['O']|P((300,230),(430,260),(620,-40),(440,-70))
def slitR(x,y,w=95): return rr(x,y,900,y+w,[45,0,0,45])
def slitL(x,y,w=95): return rr(-300,y,x,y+w,[0,45,45,0])
G['S']=rr(0,0,540,700,185)-slitR(190,432)-slitL(350,173)
G['5']=rr(0,0,535,700,[185,185,20,20])-slitR(190,440)-slitL(345,165)
G['2']=rr(0,0,535,700,[20,20,190,190])-slitL(345,440)-slitR(200,165)
G['3']=rr(0,0,535,700,190)-slitL(345,440)-slitL(345,165)-box(-10,260,120,440)-P((590,440),(505,350),(590,260))
six=rr(0,0,545,700,R)-rr(185,155,365,315,75)-slitR(190,460)
G['6']=six;G['9']=A.rotate(six,180,origin=(272.5,350))
G['8']=rr(0,0,550,390,185)|rr(18,310,532,700,180)
G['8']=G['8']-rr(188,430,362,548,58)-rr(185,152,365,280,62)
G['4']=P((235,700),(480,700),(480,275),(565,275),(565,115),(480,115),(480,0),(290,0),(290,115),(0,115),(0,265))-P((290,275),(290,490),(170,275))
G['7']=P((0,700),(525,700),(525,560),(295,0),(80,0),(305,530),(0,530))
G['1']=P((120,700),(330,700),(330,0),(130,0),(130,465),(0,415),(0,590))
G['A']=P((190,700),(420,700),(610,0),(405,0),(376,130),(234,130),(205,0),(0,0))-P((305,525),(258,275),(352,275))
G['B']=rr(0,0,555,392,[25,180,180,25])|rr(0,308,530,700,[25,180,180,25])
G['B']=G['B']-rr(188,430,350,548,[8,58,58,8])-rr(188,152,365,280,[8,62,62,8])
G['E']=box(0,0,480,700)-slitR(190,440)-slitR(190,165)-box(445,250,600,450)
G['F']=box(0,0,480,700)-slitR(190,435)-box(445,250,600,450)-box(195,-10,600,265)
G['H']=box(0,0,570,700)-box(195,-10,375,265)-box(195,435,375,710)
G['I']=box(0,0,200,700)
G['J']=rr(0,0,470,700,[175,175,15,15])-rr(-40,165,275,900,[60,80,0,0])-box(-10,330,200,720)
G['J']=G['J']|rr(0,120,190,300,[60,5,15,15])-box(188,165,300,400)
G['K']=box(0,0,195,700)|P((190,270),(385,700),(605,700),(420,365),(615,0),(395,0),(290,215),(190,215))
G['L']=box(0,0,200,700)|box(0,0,465,170)
G['M']=P((0,0),(0,700),(215,700),(365,400),(515,700),(730,700),(730,0),(540,0),(540,385),(420,150),(310,150),(190,385),(190,0))
G['N']=P((0,0),(0,700),(200,700),(390,345),(390,700),(580,700),(580,0),(380,0),(190,355),(190,0))
bowl=rr(0,225,545,700,[20,185,185,20])-rr(190,385,360,545,[8,72,72,8])
G['P']=bowl|box(0,0,195,400)
G['R']=G['P']|P((210,300),(400,300),(565,0),(350,0),(210,250))
G['T']=box(0,530,540,700)|box(170,0,370,700)
G['U']=rr(0,0,565,700,[R,R,15,15])-rr(190,165,375,900,[88,88,0,0])
G['V']=P((0,700),(208,700),(305,230),(402,700),(610,700),(410,0),(200,0))
G['W']=P((0,700),(198,700),(258,290),(335,640),(535,640),(612,290),(672,700),(870,700),(715,0),(520,0),(435,335),(350,0),(155,0))
G['X']=P((0,700),(220,700),(305,510),(390,700),(610,700),(415,355),(615,0),(395,0),(305,200),(215,0),(-5,0),(195,355))
G['Y']=P((0,700),(212,700),(300,470),(388,700),(600,700),(400,270),(400,0),(200,0),(200,270))
G['Z']=P((0,700),(520,700),(520,540),(225,168),(520,168),(520,0),(0,0),(0,160),(295,532),(0,532))
dot=rr(0,0,185,180,55)
G['.']=dot;G[',']=dot|P((50,60),(185,60),(95,-120),(0,-120))
G[':']=dot|A.translate(dot,0,330)
G['!']=dot|P((-5,700),(190,700),(160,240),(25,240))
G['?']=(rr(0,250,500,700,[20,185,185,185])-slitL(315,440)-box(-10,200,155,440)-box(345,200,600,330))|A.translate(dot,155,0)
G["'"]=P((0,700),(180,700),(130,430),(30,430))
G['"']=G["'"]|A.translate(G["'"],220,0)
G['-']=box(0,265,320,425)
G['+']=box(0,265,480,425)|box(160,105,320,585)
G['/']=P((0,-40),(180,-40),(420,740),(240,740))
G['°']=Point(150,555).buffer(150,8)-Point(150,555).buffer(58,6)
G['•']=Point(110,350).buffer(110,8);G['·']=G['•']
G['(']=rr(0,-60,420,760,R)-rr(185,80,600,620,90)-box(270,-100,500,800)
G[')']=A.scale(G['('],-1,1,origin=(135,0))
G['%']=G['/']|A.translate(A.scale(G['°'],.9,.95,origin=(150,555)),-150,0)|A.translate(A.scale(G['°'],.9,.95,origin=(150,555)),280,-440)
G['&']=G['8']|P((330,330),(520,330),(690,0),(470,0))
G['#']=box(90,0,220,700)|box(330,0,460,700)|box(0,180,550,300)|box(0,410,550,530)
G['=']=box(0,170,440,300)|box(0,390,440,520)
G['×']=A.rotate(G['+'],45,origin=(240,345))
grave=P((0,900),(190,900),(260,760),(110,760))
for c,b,dx in [('À','A',150),('È','E',110),('Ì','I',-30),('Ò','O',140),('Ù','U',140)]: G[c]=G[b]|A.translate(grave,dx,0)
G['É']=G['E']|A.translate(A.scale(grave,-1,1,origin=(130,0)),110,0)
G['€']=None
del G['€']
T=math.tan(math.radians(9));SB=30
order=['.notdef','space'];cmap={32:'space',160:'space'};adv={'.notdef':(500,0),'space':(230,0)};gl={}
e=TTGlyphPen(None);gl['.notdef']=e.glyph();gl['space']=TTGlyphPen(None).glyph()
for ch,g in G.items():
    r=13
    g=g.buffer(-r,quad_segs=3).buffer(2*r,quad_segs=3).buffer(-r,quad_segs=3)
    x0,_,x1,_=g.bounds;g=A.translate(g,SB-x0,0);w=x1-x0+2*SB
    if ch in '1': g=A.translate(g,15,0);w+=30
    g=A.affine_transform(g,[1,T,0,1,-T*330,0]).simplify(1.1)
    n='u%04X'%ord(ch);pen=TTGlyphPen(None)
    for poly in (g.geoms if hasattr(g,'geoms') else [g]):
        for ring,cw in [(poly.exterior,True)]+[(i,False) for i in poly.interiors]:
            c=list(ring.coords)[:-1]
            if ring.is_ccw==cw:c=c[::-1]
            c=[(round(x),round(y)) for x,y in c]
            pen.moveTo(c[0]);[pen.lineTo(p) for p in c[1:]];pen.closePath()
    order.append(n);gl[n]=pen.glyph();adv[n]=(round(w),0);cmap[ord(ch)]=n
    if ch.isalpha():cmap[ord(ch.lower())]=n
cmap[0x2019]=cmap[ord("'")];cmap[0x2013]=cmap[0x2014]=cmap[ord('-')]
fb=FontBuilder(1000,isTTF=True);fb.setupGlyphOrder(order);fb.setupCharacterMap(cmap);fb.setupGlyf(gl)
m={n:(adv[n][0],gl[n].xMin if hasattr(gl[n],'xMin') else 0) for n in order}
fb.setupHorizontalMetrics(m);fb.setupHorizontalHeader(ascent=900,descent=-180)
fb.setupNameTable({'familyName':'SS80 Kart','styleName':'Regular'});fb.setupOS2(sTypoAscender=900,sTypoDescender=-180,usWinAscent=920,usWinDescent=180,sCapHeight=700,sxHeight=700);fb.setupPost(keepGlyphNames=False)
fb.save(sys.argv[1])
