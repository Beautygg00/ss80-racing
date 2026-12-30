import json, math, heapq
from shapely import LineString, Polygon, Point, STRtree, points
import numpy as np
from scipy.ndimage import gaussian_filter1d, minimum_filter1d

# Leggi il dataset originale (per routes[0] e routes[1] identiche) e quello esteso (per routes[2] Via Santa Sofia 80!)
def load_osm(path):
    raw = json.load(open(path))['elements']
    nds = {a['id']: (round((a['lon'] - 11.876) * 78300, 2), round((45.3985 - a['lat']) * 111135, 2))
           for a in raw if a['type'] == 'node'}
    wys = {a['id']: [a.get('tags', {}), [nds[i] for i in a['nodes'] if i in nds], a['nodes']]
           for a in raw if a['type'] == 'way'}
    return raw, nds, wys

data0, nodes0, ways0 = load_osm('geo/osm.json')
data, nodes, ways = load_osm('geo/osm_full.json')

def chain(ids, wys):
    out = []
    for i in ids:
        q = wys[abs(i)][1][::1 if i > 0 else -1]
        if i == -30001533:
            q = q[:5]
        if out and math.dist(q[0], out[-1]) > .1:
            print('gap', i, out[-1], q[0])
        out.extend(q)
    return out

west = [-17949757, -48064726, -563803321, -157386837]
east = [-578815374, -257135384, -257135375, -22635989, 22635991, 134875075, 228416340, 1246119238, -240246586, -558791290, -558791289, -1216332326]
centre = [-754405475, -29985102, -108152695, -30001533, -37720054, -586542642, -27198525, 1494319880, -586557130, -29495322, -865670614, 865670612, 586557129, 1313198072, 37719884]
path0 = chain(west + [-122641590] + east, ways0)
path1 = chain(west + centre + east, ways0)

# Costruzione percorso reale 3: SS80 GRAND PRIX (Piazza del Santo -> Via del Santo -> Via San Francesco -> Via Santa Sofia 80 -> Chiesa Santa Sofia -> Via Gabelli -> Via Ospedale Civile -> Via Cesarotti -> Piazza del Santo)
adj = {}
for wid, (t, pts, nids) in ways.items():
    hw = t.get('highway', '')
    if hw in ('residential', 'pedestrian', 'tertiary', 'secondary', 'unclassified', 'living_street', 'service'):
        if t.get('area') == 'yes':
            continue
        for i in range(len(nids) - 1):
            u, v = nids[i], nids[i + 1]
            if u in nodes and v in nodes:
                w = math.dist(nodes[u], nodes[v])
                adj.setdefault(u, []).append((v, w, wid))
                adj.setdefault(v, []).append((u, w, wid))

def shortest(s, g, forbid_w=set()):
    pq = [(0, s, [])]
    seen = {}
    while pq:
        cost, u, path = heapq.heappop(pq)
        if u == g:
            return cost, path
        if u in seen and seen[u] <= cost:
            continue
        seen[u] = cost
        for v, w, wid in adj.get(u, []):
            if wid in forbid_w:
                continue
            if v not in seen or cost + w < seen[v]:
                heapq.heappush(pq, (cost + w, v, path + [(v, wid)]))
    raise RuntimeError(f'No path {s} -> {g}')

n_santo = 242838424   # Piazza del Santo NW (davanti al Gattamelata & Il Santo!)
n_del = 298455070     # Via del Santo x Via San Francesco
n_sf = 298455052      # Via San Francesco x Via Santa Sofia
n_ss80 = 242838445    # Via Santa Sofia subito dopo il civico #80 (vicino Chiesa di Santa Sofia!)
_, p1 = shortest(n_santo, n_del)
_, p2 = shortest(n_del, n_sf)
_, p3 = shortest(n_sf, n_ss80)
used_w = set(wid for _, wid in p1 + p2 + p3)
_, p4 = shortest(n_ss80, n_santo, forbid_w=used_w)
seq2 = [n_santo] + [v for v, _ in p1 + p2 + p3 + p4[:-1]]
path2 = [nodes[n] for n in seq2]
print('path2 nodes:', len(path2), 'closed gap:', math.dist(path2[0], path2[-1]))

# Calcola distanze cumulative su path2 per etichette strade reali
def build_street_markers(leg_list):
    markers = [[0, 'PIAZZA DEL SANTO']]
    cur = 0.0
    prev_n = n_santo
    last_name = 'PIAZZA DEL SANTO'
    for v, wid in leg_list:
        cur += math.dist(nodes[prev_n], nodes[v])
        prev_n = v
        nm = ways[wid][0].get('name', '').upper()
        if not nm:
            continue
        if nm == 'VIA SANTA SOFIA':
            if math.dist(nodes[v], (569.1, -891.16)) < 45:
                nm = 'VIA SANTA SOFIA 80'
        if nm != last_name and (cur - markers[-1][0]) > 45:
            markers.append([int(round(cur)), nm])
            last_name = nm
    return markers

ss80_streets = build_street_markers(p1 + p2 + p3 + p4)
print('ss80 streets:', ss80_streets)

paths = [path0, path1, path2]
area01 = LineString(path1).buffer(92).union(LineString(path0).buffer(88))
area2 = LineString(path2).buffer(72)
area = area01.union(area2)

# Tutti i landmark reali di Padova nelle 3 piste!
LANDMARKS = {
    131798543: 'santa_giustina',
    131997736: 'loggia_amulea',
    248796657: 'palazzo_zacco',
    131990506: 'palazzo_angeli',
    131807113: 'foro_boario',
    131987864: 'san_daniele',
    131987785: 'emo_capodilista',
    131987309: 'villa_tron',
    # Nuovi landmark Track 3 (SS80 Grand Prix!)
    132001259: 'casa_ss80',            # Civico ESATTO 80 di Via Santa Sofia (dist 0.0m!)
    131997423: 'chiesa_santa_sofia',   # Chiesa romanica di Santa Sofia (1170 d.C.)
    27198535:  'il_santo',             # Basilica di Sant'Antonio (su Piazza del Santo!)
    131987808: 'chiesa_san_francesco', # Chiesa di San Francesco
    204950210: 'scoletta_santo',       # Scoletta del Santo
    131987777: 'palazzo_wollemborg',   # Palazzo Wollemborg
}

def pick_style(wid, cx, cz):
    h = int(abs(wid) * 2654435761 + int(cx * 3) * 73856093 + int(cz * 3) * 19349663)
    return h % 6

clear1 = LineString(path1).buffer(3.55)
clear2 = LineString(path2).buffer(4.15)
clear_union = clear1.union(clear2)

buildings = []
polys = []
for i, (t, p, _) in ways.items():
    if 'building' in t and t['building'] not in ['roof', 'no'] and len(p) > 3:
        poly = Polygon(p).buffer(0)
        if poly.geom_type != 'Polygon' or not area.intersects(poly) or poly.area < 12:
            continue
        # Non tagliare casa_ss80 o monumenti storici principali se lontani dal bordo, ma tieni la pista libera!
        if i not in ('nonexistent', 27198535, 131798543, 131997423):
            if poly.distance(clear1) == 0:
                poly = poly.difference(clear1)
            if poly.geom_type == 'Polygon' and poly.distance(clear2) == 0:
                poly = poly.difference(clear2)
            elif poly.geom_type == 'MultiPolygon':
                poly = max(poly.geoms, key=lambda g: g.area)
        if poly.geom_type != 'Polygon' or poly.area < 10:
            continue
        polys.append(poly)
        kind = LANDMARKS.get(i, 'std')
        try:
            raw_h = float(t.get('height', float(t.get('building:levels', 3 + i % 3)) * 3.45))
        except:
            raw_h = 12.0
        if kind == 'std':
            h = max(9.5, min(19.5, raw_h))
        elif kind == 'foro_boario':
            h = 16.5
        elif kind == 'loggia_amulea':
            h = 12.5
        elif kind == 'palazzo_zacco':
            h = 14.5
        elif kind == 'palazzo_angeli':
            h = 13.8
        elif kind == 'san_daniele':
            h = 14.0
        elif kind == 'santa_giustina':
            h = 24.0
        elif kind == 'casa_ss80':
            h = 15.2
        elif kind == 'chiesa_santa_sofia':
            h = 16.5
        elif kind == 'chiesa_san_francesco':
            h = 15.5
        elif kind == 'il_santo':
            h = 24.0
        else:
            h = max(10.0, min(18.0, raw_h))
        c = poly.centroid
        style = pick_style(i, c.x, c.y)
        coords = [[round(x, 2), round(z, 2)] for x, z in poly.simplify(.35).exterior.coords]
        buildings.append([i, round(h, 1), coords, kind, style])

tree = STRtree(polys)

def route(path, min_w=2.85, max_w=6.6, smooth_sigma=8):
    line = LineString(path).simplify(.25)
    print('route length:', round(line.length, 1))
    v = np.array([line.interpolate(i).coords[0] for i in np.arange(0, line.length, .5)])
    v = gaussian_filter1d(v, smooth_sigma, axis=0, mode='wrap')[::2]
    _, dist = tree.query_nearest(points(v), all_matches=False, return_distance=True)
    width = np.clip(gaussian_filter1d(minimum_filter1d(dist, 5, mode='wrap'), 4, mode='wrap') - .5, min_w, max_w)
    print('  min dist:', round(float(dist.min()), 2), 'min_w:', round(float(width.min()), 2), 'max_w:', round(float(width.max()), 2))
    return np.round(np.c_[v, width], 3).tolist()

def features(key, val):
    return [nodes[a['id']] for a in data if a['type'] == 'node' and a.get('tags', {}).get(key) == val and a['id'] in nodes and area.contains(Point(nodes[a['id']]))]

# Prato oval canal & island
water = ways0[781364522][1] + ways0[895823451][1]
island = ways0[56094307][1]
ic = Polygon(island).centroid
island_center = [round(ic.x, 2), round(ic.y, 2)]

# Canale Santa Chiara polygon ribbon for Centro Storico (Ponte della Morte & Riviera del Businello)
canal_raw = ways0[27198542][1]
canal_near = LineString([pt for pt in canal_raw if -50 <= pt[0] <= 340 and -420 <= pt[1] <= -140])
canal_poly = canal_near.buffer(6.8, cap_style=2, join_style=2)
canals = [[[round(x, 2), round(z, 2)] for x, z in canal_poly.simplify(0.4).exterior.coords]]
canal_line = [[round(x, 2), round(z, 2)] for x, z in canal_near.coords]

tram_pts = ways0[1303697084][1]
tram = [[round(x, 2), round(z, 2)] for x, z in tram_pts]

extra = [p for i, (t, p, _) in ways.items()
         if t.get('highway') in ('tertiary', 'residential', 'service', 'unclassified', 'secondary', 'pedestrian')
         and t.get('area') != 'yes' and len(p) >= 2 and area.intersects(LineString(p))]

bridge_ids = [781367141, 781367933, 781367934, 781367935]
bridges = [ways0[i][1] for i in bridge_ids]
bridge_meta = []
for bpts in bridges:
    bp = Polygon(bpts)
    bc = bp.centroid
    dx, dz = bc.x - ic.x, bc.y - ic.y
    dl = math.hypot(dx, dz) or 1.0
    ux, uz = dx / dl, dz / dl
    rad_vals = [(x - bc.x) * ux + (z - bc.y) * uz for x, z in bpts]
    tan_vals = [-(x - bc.x) * uz + (z - bc.y) * ux for x, z in bpts]
    bridge_meta.append({
        'cx': round(bc.x, 2), 'cz': round(bc.y, 2),
        'ux': round(ux, 4), 'uz': round(uz, 4),
        'len': round(max(rad_vals) - min(rad_vals), 2),
        'wid': round(max(tan_vals) - min(tan_vals), 2),
    })

santo_pts = ways[27198535][1]
santo_c = Polygon(santo_pts).centroid
santo = {'cx': round(santo_c.x, 2), 'cz': round(santo_c.y, 2),
         'poly': [[round(x, 2), round(z, 2)] for x, z in Polygon(santo_pts).simplify(0.8).exterior.coords]}

orto_pts = ways[30001347][1]
orto_c = Polygon(orto_pts).centroid
orto = {'cx': round(orto_c.x, 2), 'cz': round(orto_c.y, 2),
        'poly': [[round(x, 2), round(z, 2)] for x, z in Polygon(orto_pts).simplify(1.2).exterior.coords]}

routes_out = [
    route(path0, min_w=2.85, max_w=6.6, smooth_sigma=8),
    route(path1, min_w=2.85, max_w=6.6, smooth_sigma=8),
    route(path2, min_w=3.25, max_w=6.6, smooth_sigma=7),
]

r1_line = LineString([(x, z) for x, z, _ in routes_out[1]])
inter = r1_line.intersection(canal_near)
canal_crossings = []
if inter.geom_type == 'Point':
    canal_crossings.append([round(inter.x, 2), round(inter.y, 2)])
elif inter.geom_type == 'MultiPoint':
    for pt in inter.geoms:
        canal_crossings.append([round(pt.x, 2), round(pt.y, 2)])

out = dict(
    routes=routes_out,
    buildings=buildings,
    water=water,
    island=island,
    islandCenter=island_center,
    grass=[ways0[i][1] for i in range(781361999, 781362003)],
    bridges=bridges,
    bridgeMeta=bridge_meta,
    square=ways0[37719894][1],
    statues=features('artwork_type', 'statue'),
    trees=features('natural', 'tree'),
    roads=extra,
    canals=canals,
    canalLine=canal_line,
    canalCrossings=canal_crossings,
    tram=tram,
    santo=santo,
    orto=orto,
    gattamelata=[313.5, -340.71],
    ss80Pos=[569.1, -891.16],
    ss80Streets=ss80_streets,
)
print({k: len(v) if isinstance(v, list) else v.keys() for k, v in out.items()})
print('landmarks found:', sorted(set(b[3] for b in buildings if b[3] != 'std')))
json.dump(out, open('public/padova.json', 'w'), separators=(',', ':'))
