import math, sys
from kit import *
from mathutils import noise
from mathutils.kdtree import KDTree

out, font, res, samples = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
reset()

cloth = dict(bump=1.0, rough=(0.15, 0.85), detail=1.7, over=(4.0, 0.7))
yellow = real("lona", "rough_linen", "#C27C10", 0.75, **cloth)
light = real("lona_clara", "rough_linen", "#C98414", 0.75, **cloth)
cream = real("correa", "rough_linen", "#CDB88E", 1.1, **cloth)
green = real("verde", "rough_linen", "#143C33", 0.8, **cloth)
leather = mat("cuero", "#6E3318", 0.52, bump=(75, 0.4), coat=0.04)
tape = real("cinta", "denim_fabric_04", "#12352E", 4.0, bump=0.4)
thread = mat("hilo", "#E4D3AE", 0.75, sheen=0.2)
tone = mat("hilo_tono", "#8A560A", 0.8, sheen=0.2)  # hilo del color de la tela
webbing = real("cincha", "denim_fabric_04", "#A98F5E", 3.0, bump=0.9, detail=1.4)
plastic = mat("plastico", "#1A1A1C", 0.42, bump=(200, 0.08))
brass = mat("laton", "#C9A15A", 0.27, metal=1.0, bump=(90, 0.05))

H = 3.2
sgn = lambda v, e: math.copysign(abs(v) ** e, v)
def dims(z):
    t = min(max(z / H, 0), 1)
    q = 2 * t - 1
    s = (1 - abs(q) ** (3.8 if q > 0 else 7)) ** (1 / (3.8 if q > 0 else 7)) if abs(q) < 1 else 0
    return 1.20 * (1 - 0.10 * t) * s, 0.66 * (1 - 0.22 * t) * s
NX = 3.0
def front(x, z, off=0.0):
    w, d = dims(z)
    k = min(abs(x) / w, 0.9999) if w else 0
    v = soft(Vector((x, -d * (1 - k ** NX) ** (1 / NX), z)))
    v.y -= off
    return v

arch = [(-0.71, 1.80), (-0.73, 2.10), (-0.65, 2.43), (-0.41, 2.68), (0, 2.77), (0.41, 2.68), (0.65, 2.43), (0.73, 2.10), (0.71, 1.80)]
_path = smooth([(x, 0, z) for x, z in arch], 20)
_run = [0.0]
for _a, _b in zip(_path, _path[1:]):
    _run.append(_run[-1] + (_b - _a).length)
_kd = KDTree(len(_path))
for _i, _p in enumerate(_path):
    _kd.insert(_p, _i)
_kd.balance()

def soft(v):
    """Tela de verdad: panza, pliegues de tension y fruncidos junto a las costuras.

    La usan el cuerpo y todo lo cosido encima, para que nada quede flotando.
    """
    w, d = dims(v.z)
    if w < 1e-4:
        return v
    a, b, s = min(max(-v.y / d, 0), 1), min(abs(v.x) / w, 1), 1 if v.x > 0 else -1
    calm = max(0, min(1, (H - v.z) / 0.45, v.z / 0.3))
    n = lambda x, z, q=0.0: noise.noise(Vector((x, q, z)))
    crease = lambda x, z, q: (1 - min(1, abs(n(x, z, q)) * 3.2)) ** 2  # arruga con filo
    belly = math.exp(-((v.z - 0.95) / 0.55) ** 2)
    # Pliegues que bajan en diagonal desde los tirantes y otros tumbados sobre el bolsillo.
    u, t = abs(v.x) * 0.80 + v.z * 0.60, -abs(v.x) * 0.60 + v.z * 0.80
    drag = crease(u * 0.9 + s, t * 3.0, 11 + 4 * s) * min(1, abs(v.x) / 0.45)
    slump = crease(v.x * 0.8, v.z * 3.6, 21) * math.exp(-((v.z - 1.74) / 0.22) ** 2)
    # Fruncido: ondas cortas a lo largo de la cremallera y del vivo.
    _, i, far = _kd.find(Vector((v.x, 0, v.z)))
    zipf = math.exp(-((far - 0.09) / 0.07) ** 2) * n(_run[i] * 9, 0, 31)
    edge = math.exp(-((b - 0.86) / 0.07) ** 2) * n(v.z * 9, 0, 41 + s)
    y = v.y - a * (0.05 * belly + calm * (0.060 * n(v.x * 1.5, v.z * 1.5) + 0.030 * n(v.x * 2.4, v.z * 4.0, 5) - 0.030 * drag - 0.040 * slump + 0.022 * zipf + 0.010 * edge))
    side = crease(v.y * 1.6, v.z * 3.4, 51 + s)
    x = v.x + s * b ** 5 * (0.03 * belly + calm * (0.050 * n(v.y * 1.8, v.z * 1.8, 9 + s) - 0.018 * side))
    return Vector((x, y, v.z))

rows, seg = 300, 440
verts = []
for j in range(rows + 1):
    z = H * (0.5 - 0.5 * math.cos(math.pi * j / rows))
    w, d = dims(z)
    for i in range(seg):
        a = 2 * math.pi * i / seg
        verts.append(soft(Vector((w * sgn(math.cos(a), 2 / NX), d * sgn(math.sin(a), 2 / NX), z))))
faces = [(j * seg + i, j * seg + (i + 1) % seg, (j + 1) * seg + (i + 1) % seg, (j + 1) * seg + i) for j in range(rows) for i in range(seg)]
body = mesh("cuerpo", verts, faces, yellow)
body.data.materials.append(green)
for f in body.data.polygons:
    f.material_index = 1 if f.center.z < 0.50 else 0
def ring(z, off, rad_, m, half=False):
    w, d = dims(z)
    pts = [soft(Vector(((w + off) * sgn(math.cos(a), 2 / NX), (d + off) * sgn(math.sin(a), 2 / NX), z))) for a in (2 * math.pi * i / 200 for i in range(200))]
    tube("vivo", pts, rad_, m, closed=True)
ring(0.50, 0.008, 0.018, cream)
# Vivo que separa el frente del lateral, de un lado al otro por arriba.
def seam(z, s):
    w, d = dims(z); a = math.radians(25)
    return soft(Vector((s * (w + 0.006) * math.cos(a) ** (2 / NX), -(d + 0.006) * math.sin(a) ** (2 / NX), z + 0.004)))
zs = [0.50 + (H - 0.504) * math.sin(math.pi / 2 * i / 260) for i in range(261)]
tube("vivo_lateral", [p for p, _ in even([seam(z, -1) for z in zs] + [seam(z, 1) for z in reversed(zs)], 0.028)], 0.016, cream, across=(0, 1, 0))

# Bolsillo delantero.
PW, PH, PZ, PD = 0.90, 0.66, 0.98, 0.30
def pocket(x, z, off=0.0):
    r = min((abs(x / PW) ** 4 + abs((z - PZ) / PH) ** 4) ** 0.25, 1)
    v = front(x, z)
    ang = math.atan2(z - PZ, x)
    pucker = 0.016 * math.exp(-((r - 0.86) / 0.09) ** 2) * noise.noise(Vector((math.cos(ang) * 9, math.sin(ang) * 9, 3)))
    v.y -= PD * (1 - r ** 5) ** 0.45 * (1 + 0.10 * noise.noise(Vector((x * 2.4, 2, z * 2.4)))) + pucker + off
    return v
rr, sg = 40, 160
pv, pf = [pocket(0, PZ)], []
for j in range(1, rr + 1):
    r = 1 - (1 - j / rr) ** 1.7
    for i in range(sg):
        a = 2 * math.pi * i / sg
        pv.append(pocket(r * PW * sgn(math.cos(a), 0.5), PZ + r * PH * sgn(math.sin(a), 0.5)))
pf += [(0, 1 + (i + 1) % sg, 1 + i) for i in range(sg)]
pf += [(1 + (j - 1) * sg + i, 1 + (j - 1) * sg + (i + 1) % sg, 1 + j * sg + (i + 1) % sg, 1 + j * sg + i) for j in range(1, rr) for i in range(sg)]
# Cierra el bolsillo por detras, dentro del cuerpo.
nb = len(pv); pv += [v + Vector((0, 0.12, 0)) for v in pv[-sg:]]
pf += [(nb - sg + i, nb - sg + (i + 1) % sg, nb + (i + 1) % sg, nb + i) for i in range(sg)] + [tuple(range(nb, nb + sg))]
mesh("bolsillo", pv, pf, light)
edge = [front(PW * 1.012 * sgn(math.cos(a), 0.5), PZ + PH * 1.015 * sgn(math.sin(a), 0.5), 0.012) for a in (2 * math.pi * i / 240 for i in range(240))]
tube("vivo_bolsillo", edge, 0.018, cream, closed=True)
inner = [pocket(0.90 * PW * sgn(math.cos(a), 0.5), PZ + 0.90 * PH * sgn(math.sin(a), 0.5), 0.004) for a in (2 * math.pi * i / 240 for i in range(241))]
stitches("costura", inner, tone, 0.040, 0.022, 0.0050)
stitches("costura2", [pocket(0.95 * PW * sgn(math.cos(a), 0.5), PZ + 0.95 * PH * sgn(math.sin(a), 0.5), 0.004) for a in (2 * math.pi * i / 240 for i in range(241))], tone, 0.040, 0.022, 0.0050)
# Pespunte a cada lado de la cremallera y junto al vivo.
def around(off):
    pts = []
    for p, q in zip(_path, _path[1:]):
        k = p + (q - p).normalized().cross(Vector((0, -1, 0))).normalized() * off
        pts.append(front(k.x, k.z, 0.004))
    return pts
stitches("pespunte_z", around(0.165), tone, 0.040, 0.022, 0.0050)
for s in (-1, 1):
    stitches(f"pespunte_v{s}", [front(s * dims(z)[0] * 0.885, z, 0.004) for z in (0.56 + 2.2 * i / 120 for i in range(121))], tone, 0.040, 0.022, 0.0050)

teeth = mat("dientes", "#E8C680", 0.42, metal=1.0)
lining = mat("forro", "#000000", 0.95)  # interior negro
lining.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = 0.05

def cube(c, u, v, n):
    return [c + u * i + v * j + n * l for i in (-1, 1) for j in (-1, 1) for l in (-1, 1)], ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3))

def zipper(name, path, surface, opened=0.0):
    """Dos cintas con dientes. Detras del carro (opened = parte recorrida) se separan y se ve el interior.

    path: puntos (x, z). surface(x, z, fuera) los apoya en la mochila. Devuelve el punto del carro y su direccion.
    """
    P = [Vector((x, 0, z)) for x, z in path]
    dist = [0.0]
    for a, b in zip(P, P[1:]):
        dist.append(dist[-1] + (b - a).length)
    total = dist[-1]
    ease = lambda t: (lambda c: c * c * (3 - 2 * c))(min(max(t, 0), 1))
    here = opened * total
    gap = lambda s: 0.062 * ease((here - 0.03 - s) / 0.42) * ease(s / 0.30) if opened else 0.0
    up = Vector((0, -1, 0))
    dirs = [(P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized() for i in range(len(P))]
    def at(i, side, out=0.012):
        q = P[i] + dirs[i].cross(up).normalized() * side
        return surface(q.x, q.z, out)
    n = range(len(P))
    # Forro: placa que copia la curva de la tela a lo ancho, para que la tela nunca asome por dentro.
    m, vs, fs = 11, [], []
    for i in n:
        half = 0.055 + gap(dist[i])
        side = [half * (2 * q / (m - 1) - 1) for q in range(m)]
        vs += [at(i, q, 0.021) for q in side] + [at(i, q, -0.012) for q in reversed(side)]
    w = 2 * m
    fs = [(i * w + q, i * w + (q + 1) % w, (i + 1) * w + (q + 1) % w, (i + 1) * w + q) for i in range(len(P) - 1) for q in range(w)]
    fs += [tuple(range(w))[::-1], tuple(range((len(P) - 1) * w, len(P) * w))]
    mesh(name + "_fondo", vs, fs, lining)
    for s in (-1, 1):
        tube(f"{name}_cinta{s}", [at(i, s * (0.031 + gap(dist[i]))) for i in n], 0, tape, flat=(0.060, 0.045), normal=up)
    vs, fs = [], []
    k, step = 0, 0.021
    for i in range(len(P) - 1):
        while k * step < dist[i + 1]:
            s = k * step
            t = (s - dist[i]) / (dist[i + 1] - dist[i])
            side = (1 if k % 2 else -1) * (0.009 + gap(s))
            c = at(i, side).lerp(at(i + 1, side), t) + up * 0.030
            v, f = cube(c, dirs[i] * 0.0065, dirs[i].cross(up).normalized() * 0.019, up * 0.014)
            fs += [tuple(len(vs) + q for q in g) for g in f]
            vs += v
            k += 1
    mesh(name + "_dientes", vs, fs, teeth, smooth=False)
    i = min(n, key=lambda q: abs(dist[q] - here))
    i2 = min(i + 1, len(P) - 1) if dist[i] <= here else max(i - 1, 0)
    t = abs(here - dist[i]) / abs(dist[i2] - dist[i]) if i2 != i else 0
    return at(i, 0).lerp(at(i2, 0), t), dirs[i].lerp(dirs[i2], t).normalized()

def puller(name, p, along, swing=0.0):
    """Carro alineado con la cremallera y tirador que cuelga."""
    c = p + Vector((0, -0.064, 0))
    dn = Vector((math.sin(swing), 0, -math.cos(swing)))
    tube(name + "_carro", [c - along * 0.045, c + along * 0.045], 0.036, brass)
    r = c + Vector((0, -0.034, 0))
    tube(name + "_anilla", [r + Vector((0.026 * math.cos(a), -0.010, 0)) + dn * (0.04 + 0.04 * math.sin(a)) for a in (2 * math.pi * i / 24 for i in range(24))], 0.007, brass, closed=True)
    tube(name + "_tirador", [r + dn * 0.07 + Vector((0, -0.012, 0)), r + dn * 0.29 + Vector((0, -0.02, 0))], 0, leather, flat=(0.062, 0.022), normal=(0, -1, 0))

flat2 = lambda pts: [(p.x, p.z) for p in smooth([(x, 0, z) for x, z in pts], 20)]
START, END = 0.045, 0.955

def main_zip(k):
    """k = 0 cerrada, k = 1 abierta."""
    for ob in [o for o in bpy.context.scene.objects if o.name.startswith("principal")]:
        bpy.data.objects.remove(ob)
    p, d = zipper("principal", flat2(arch), front, START + (END - START) * k if k > 0 else START)
    puller("principal", p, d, -0.55 * math.sin(math.pi * k))

main_zip(0)
p, d = zipper("bolsillo_z", flat2([(-0.62, 1.27), (-0.32, 1.235), (0, 1.225), (0.32, 1.235), (0.62, 1.27)]), pocket, 0.03)
puller("bolsillo_z", p, d, 0.15)

# Etiqueta de cuero.
LW, LH, LZ = 0.46, 0.175, 2.16
out_ = [(LW * sgn(math.cos(a), 0.35), LZ + LH * sgn(math.sin(a), 0.35)) for a in (2 * math.pi * i / 240 for i in range(240))]
pad("etiqueta", out_, lambda x, z, d: front(x, z, d - 0.02), leather, 0.06)
stitches("costura_e", [front(x * 0.915, LZ + (z - LZ) * 0.80, 0.045) for x, z in out_ + out_[:1]], thread, 0.036, 0.024, 0.005)
text("mochilunga", font, 0.165, thread, lambda x, z, d: front(x, LZ + z, 0.0405 + d), 0.004, 1.02)

# Luna bordada.
deg = [math.radians(60 + 240 * i / 48) for i in range(49)]
k = [math.radians(90 + 180 * i / 48) for i in range(49)]
strip("luna", [(0.13 * math.cos(a), 0.70 + 0.13 * math.sin(a)) for a in deg], [(0.065 + 0.080 * math.cos(a), 0.70 + 0.13 * math.sin(math.radians(60)) * math.sin(a)) for a in k], lambda x, z, d: pocket(x, z, d), thread, 0.005)

# Asa, correas y presillas laterales.
tube("asa", smooth([(-0.34, 0.10, 2.98), (-0.35, 0.08, 3.22), (-0.20, 0.05, 3.38), (0.17, 0.05, 3.40), (0.34, 0.08, 3.23), (0.34, 0.10, 2.98)], 16), 0, webbing, flat=(0.20, 0.055), across=(0, 1, 0))
for s in (-1, 1):
    st = smooth([(s * 0.55, 0.30, 2.72), (s * 1.02, 0.46, 2.78), (s * 1.40, 0.50, 2.40), (s * 1.52, 0.48, 1.75), (s * 1.42, 0.46, 1.10), (s * 1.12, 0.42, 0.62), (s * 0.80, 0.34, 0.36)], 18)
    tube("correa", st[:58], 0, cream, flat=(0.34, 0.12), normal=(0, -1, 0))
    tube("remate", st[53:58], 0, leather, flat=(0.30, 0.142), normal=(0, -1, 0))
    tube("cincha", st[55:], 0, webbing, flat=(0.155, 0.030), normal=(0, -1, 0))
    tube("hebilla", st[60:64], 0, plastic, flat=(0.225, 0.070), normal=(0, -1, 0))
    tube("pasador", st[66:68], 0, plastic, flat=(0.215, 0.055), normal=(0, -1, 0))
    for off in (-0.135, 0.135):
        edge_ = []
        for p, q in zip(st, st[1:]):
            t = (q - p).normalized(); edge_.append(p + t.cross(Vector((0, -1, 0))).normalized() * off + Vector((0, -0.056, 0)))
        stitches("costura_c", edge_[14:51], tone, 0.045, 0.03, 0.005)

area((-4.5, -5.5, 5.5), (0, 0, 1.6), (2.2, 3), 420, "#FFF6EA")
area((4.5, 3.5, 4), (0, 0, 1.9), (1.2, 4), 170)
area((-4.5, 3, 3), (0, 0, 1.6), (1.0, 4), 70)
shoot(out, (0, 0, 1.70), 3.92, res, samples, yaw=-16, pitch=9, world=0.75, exposure=0.5, lens=75,
      frames=int(sys.argv[5]) if len(sys.argv) > 5 else 0, update=main_zip, border=(0.22, 0.85, 0.27, 0.89))
