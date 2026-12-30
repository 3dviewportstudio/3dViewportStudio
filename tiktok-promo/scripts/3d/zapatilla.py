"""Zapatilla inventada Rebotunga. El eje x va del talón (-) a la punta (+)."""
import math, sys
from kit import *

out, font, res, samples = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
reset()

knit = real("punto", "rough_linen", "#D93A17", 1.0, bump=1.0, rough=(0.35, 0.95), detail=1.4, over=(4.0, 0.6))
panel = mat("goma_puntera", "#B92C0E", 0.55, bump=(140, 0.12))
cream = mat("espuma", "#EFE0C4", 0.62, bump=(160, 0.10))
trim = real("ribete", "rough_linen", "#E9D8B8", 1.2, bump=0.8, rough=(0.3, 0.95), detail=1.2)
teal = real("forro", "rough_linen", "#0A4A46", 1.4, bump=0.8, rough=(0.4, 1.0), detail=1.2)
rubber = mat("suela", "#0A5450", 0.5, bump=(150, 0.10))
lace = real("cordon", "denim_fabric_04", "#F3E6CC", 4.0, bump=0.6)
hole = mat("poro", "#4A1005", 0.8)

# --- Horma vista desde arriba -------------------------------------------------
FOOT = [(1.55, 0.05), (1.45, -0.28), (1.15, -0.50), (0.70, -0.58), (0.20, -0.52), (-0.30, -0.45), (-0.80, -0.44), (-1.20, -0.37),
        (-1.42, -0.20), (-1.49, 0.0), (-1.42, 0.20), (-1.20, 0.36), (-0.80, 0.41), (-0.30, 0.38), (0.20, 0.43), (0.70, 0.53), (1.15, 0.50), (1.45, 0.33)]
_curve = smooth([(x, y, 0) for x, y in FOOT], 60, True)
_curve.append(_curve[0])
PER = sum((b - a).length for a, b in zip(_curve, _curve[1:]))


def outline(n):
    pts = [p for p, _ in even(_curve, PER / n)][:n]
    return [(p, Vector(((pts[(i + 1) % n] - pts[i - 1]).y, -(pts[(i + 1) % n] - pts[i - 1]).x, 0)).normalized() * -1) for i, p in enumerate(pts)]


under = lambda x: (0.20 * ((x - 0.45) / 1.1) ** 2 if x > 0.45 else 0) + (0.09 * ((-0.9 - x) / 0.6) ** 2 if x < -0.9 else 0)  # punta y talón levantados
top = lambda x: 0.43 + 0.10 / (1 + math.exp((x + 0.55) * 5)) + 0.05 * max(0, (x - 0.9) / 0.65) ** 2


def rings(name, rows, n, material, shape):
    """Sólido cerrado: filas de n puntos, con un centro abajo y otro arriba."""
    verts = [v for k in range(rows) for v in shape(k)]
    faces = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(rows - 1) for i in range(n)]
    for k in (0, rows - 1):
        verts.append(sum(verts[k * n:k * n + n], Vector()) / n)
        faces += [(k * n + i, k * n + (i + 1) % n, len(verts) - 1) for i in range(n)]
    return mesh(name, verts, faces, material)


def slab(name, n, profile, z, material, dent=None):
    """Suela: el perfil (separación, altura de 0 a 1) recorre toda la horma."""
    edge = outline(n)
    caps = [0.06, 0.2, 0.4, 0.6, 0.8, 0.93]
    rows = [(k, None) for k in caps] + [(None, p) for p in profile] + [(k, 1) for k in reversed(caps)]
    def shape(r):
        k, p = rows[r]
        ring = []
        for i, (c, o) in enumerate(edge):
            if k is None:
                q = c + o * p[0]
                h = p[1]
                q.z = z(q.x, h)
                if dent:
                    q -= o * dent(i * PER / n, q.z, h)
            else:
                h = 0 if p is None else 1
                q = (c + o * profile[-1 if h else 0][0]) * k
                q.z = z(q.x, h)
            ring.append(q)
        return ring
    return rings(name, len(rows), n, material, shape)


# Entresuela de espuma llena de hoyuelos redondos, repartidos al tresbolillo.
STEP = PER / round(PER / 0.165)
def dimple(s, zz, h):
    d = 0.0
    for r in range(3):
        c = 0.185 + 0.112 * r
        u = (s / STEP + (0.5 if r % 2 else 0)) % 1.0
        q = math.hypot((min(u, 1 - u)) * STEP, zz - c - dimple.lift) / 0.052
        if q < 1:
            d = max(d, 0.034 * (1 - q * q) ** 0.6)
    return d * max(0, min(1, (0.96 - h) / 0.08, (h - 0.06) / 0.08))
dimple.lift = 0.0
prof = [(p.x, p.y) for p in smooth([(-0.05, 0.0, 0), (0.02, 0.035, 0), (0.06, 0.15, 0), (0.085, 0.38, 0), (0.085, 0.62, 0), (0.065, 0.86, 0), (0.03, 0.97, 0), (-0.04, 1.0, 0)], 9)]
base = lambda x, h: 0.05 + under(x) + h * (top(x) - 0.05 - under(x))
_d = dimple
def dent(s, zz, h):
    x = _curve[min(int(s / PER * (len(_curve) - 1)), len(_curve) - 1)].x
    _d.lift = 0.75 * under(x)
    return _d(s, zz, h)
slab("entresuela", 1300, prof, base, cream, dent)

# Suela de goma con tacos redondos.
low = [(p.x, p.y) for p in smooth([(-0.04, 0.0, 0), (0.035, 0.12, 0), (0.06, 0.5, 0), (0.05, 0.9, 0), (-0.02, 1.0, 0)], 6)]
slab("suela", 500, low, lambda x, h: under(x) - 0.005 + 0.085 * h, rubber)
inside = [(p.x, p.y) for p, _ in outline(160)]
def room(x, y):
    odd = False
    for (ax, ay), (bx, by) in zip(inside, inside[1:] + inside[:1]):
        if (ay > y) != (by > y) and x < (bx - ax) * (y - ay) / (by - ay) + ax:
            odd = not odd
    return min(math.hypot(x - a, y - b) for a, b in inside) if odd else -1
lug = 0
for i in range(-9, 10):
    for j in range(-4, 5):
        x, y = i * 0.172 + 0.02, j * 0.198 + (0.099 if i % 2 else 0)
        if room(x, y) > 0.045:
            z0 = under(x)
            big = 0.068
            m = cream if (i + 2 * j) % 5 == 0 else rubber
            ob = lathe(f"taco_{lug}", [(0, 0.03), (big, 0.03), (big * 0.9, -0.05), (big * 0.45, -0.05), (big * 0.32, -0.025), (0, -0.025)], m, seg=28, r=0.008)
            ob.location = (x, y, z0)
            ob.rotation_euler.y = -math.atan((under(x + 0.01) - under(x - 0.01)) / 0.02)
            lug += 1

# --- Corte: una sola superficie desde la suela hasta el cuello ------------------
N, M = 480, 64
edge = outline(N)
TOE = max(range(N), key=lambda i: edge[i][0].x)
HEEL = min(range(N), key=lambda i: edge[i][0].x)
def rail(i):
    c, o = edge[i % N]
    u = (c.x - edge[HEEL][0].x) / (edge[TOE][0].x - edge[HEEL][0].x)
    u = 2.89 * u / (1 + 1.89 * u)
    k = max(-1, min(1, 2 * u - 1))
    s = math.sqrt(max(0, 1 - k * k)) * (-1 if (i - TOE) % N < (HEEL - TOE) % N else 1)
    p0 = c - o * 0.035
    p0.z = top(c.x) - 0.05
    lip = Vector((-0.72 + 0.50 * k, 0.265 * s, 1.17 + (0.27 * k * k if k > 0 else 0.36 * abs(k) ** 1.6)))
    f = max(0, k) ** 2.2
    p1 = p0 + Vector((0, 0, 0.36 + 0.10 * (1 - f))) + o * (0.05 if k < 0 else 0.03)
    p2 = lip + Vector((k * (0.03 + 0.55 * f), s * 0.10, -0.32 - 0.20 * f))
    return p0, p1, p2, lip
RAIL = [rail(i) for i in range(N)]
def at(i, t):
    a, b, c, d = RAIL[int(i) % N]
    q = 1 - t
    return a * q ** 3 + b * 3 * q * q * t + c * 3 * q * t * t + d * t ** 3
def face(i, t, off=0.0):
    p = at(i, t)
    if not off:
        return p
    du = at(i + 1, t) - at(i - 1, t)
    dt = at(i, min(t + 0.01, 1)) - at(i, max(t - 0.01, 0))
    n = du.cross(dt)
    if n.length < 1e-12:
        return p
    n.normalize()
    if n.dot(p - Vector((min(max(p.x, -1.0), 0.6), 0, 0.6))) < 0:
        n = -n
    return p + n * off
body = [face(i, j / M) for j in range(M + 1) for i in range(N)] + [face(i, j / M, -0.035) for j in range(M, -1, -1) for i in range(N)]
R = 2 * M + 2
ob = mesh("corte", body, [(j * N + i, j * N + (i + 1) % N, (j + 1) % R * N + (i + 1) % N, (j + 1) % R * N + i) for j in range(R) for i in range(N)], knit)
ob.data.materials.append(teal)
for p in ob.data.polygons:
    p.material_index = 1 if p.index >= (M + 1) * N else 0
skin = BVHTree.FromPolygons([v[:] for v in body[:(M + 1) * N]], [(j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i) for j in range(M) for i in range(N)])
def above(x, y, o=0.0):
    p, n, *_ = skin.ray_cast(Vector((x, y, 5)), Vector((0, 0, -1)))
    return p + (n if n.z > 0 else -n) * o
def side(x, z, o=0.0):
    hit = lambda dx, dz: skin.ray_cast(Vector((x + dx, -5, z + dz)), Vector((0, 1, 0)))[0]
    n = (hit(0.03, 0) - hit(-0.03, 0)).cross(hit(0, 0.03) - hit(0, -0.03)).normalized()
    return hit(0, 0) + (n if n.y < 0 else -n) * o


def patch(name, nu, nv, place, thick, material, round_=0.04):
    """Refuerzo cosido con el borde redondeado. place(u, v, separación), u y v de 0 a 1."""
    lift = lambda u, v: thick * min(1, max(0.0, min(u, 1 - u, v, 1 - v)) / round_) ** 0.5
    g = [(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]
    up = [place(u, v, 0.004 + lift(u, v)) for u, v in g]
    down = [place(u, v, -0.012) for u, v in g]
    w, k = nu + 1, len(g)
    faces = [(j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i) for j in range(nv) for i in range(nu)]
    faces += [tuple(k + q for q in reversed(f)) for f in faces]
    rim = [i for i in range(w)] + [j * w + nu for j in range(1, nv + 1)] + [nv * w + i for i in range(nu - 1, -1, -1)] + [j * w for j in range(nv - 1, 0, -1)]
    faces += [(a, b, b + k, a + k) for a, b in zip(rim, rim[1:] + rim[:1])]
    return mesh(name, up + down, faces, material)


ease = lambda t: t * t * (3 - 2 * t)
bell = lambda u: math.sin(math.pi * min(max(u, 0), 1))
def fine(i, t, o):  # entre dos carriles, sin escalones
    a = math.floor(i)
    return face(a, t, o).lerp(face(a + 1, t, o), i - a)
patch("puntera", 150, 26, lambda u, v, o: fine(TOE - 78 + 156 * u, 0.02 + (0.10 + 0.17 * bell(u) ** 0.8) * v, o), 0.022, panel)
patch("talon", 130, 34, lambda u, v, o: fine(HEEL - 66 + 132 * u, 0.02 + (0.16 + 0.46 * bell(u) ** 1.5) * v, o), 0.026, trim)

# Ojeteros a los dos lados de la lengüeta.
for s in (-1, 1):
    def eye(u, v, o, s=s):
        x = 0.80 - 0.90 * u
        a, b = 0.105 + 0.045 * u, 0.235 + 0.075 * u
        return above(x, s * (a + (b - a) * v), o)
    patch(f"ojetera_{s}", 80, 14, eye, 0.026, trim, 0.06)
tongue = lambda u, v, o: Vector((0.02 - 0.20 * v - 0.05 * v * v + o, (u - 0.5) * (0.30 + 0.06 * bell(v)), 1.17 + 0.53 * v - 0.10 * (2 * u - 1) ** 2 - 0.0 * o))
def slabby(u, v, o):
    return tongue(u, v, o)
patch("lengueta", 30, 40, slabby, 0.05, knit, 0.12)
patch("lengueta_forro", 30, 40, lambda u, v, o: slabby(u, v, -0.012 - o), 0.04, teal, 0.12)

# Cuello acolchado y tirador del talón.
lipline = [RAIL[i][3] for i in range(N)]
loop_ = lipline + lipline[:1]
size = sum((b - a).length for a, b in zip(loop_, loop_[1:]))
collar = [p for p, _ in even(loop_, size / 150)][:150]
tube("cuello", collar, 0.052, teal, closed=True)
hx = RAIL[HEEL][3]
tube("tirador", smooth([hx + Vector(v) for v in ((-0.045, 0, -0.26), (-0.085, 0, -0.10), (-0.13, 0, 0.06), (-0.11, 0, 0.19), (-0.035, 0, 0.19), (-0.01, 0, 0.10), (-0.005, 0, 0.0))], 12), 0, trim, flat=(0.15, 0.028), across=(0, 1, 0))

# Respiraderos: puntitos en el empeine, más pequeños hacia los lados.
def dots(k, x, y, r, side_=False):
    c, n, *_ = skin.ray_cast(Vector((x, y, 5)), Vector((0, 0, -1)))
    n = n if n.z > 0 else -n
    ob = lathe(f"poro_{k}", [(0, 0.004), (r, 0.004), (r, -0.02), (0, -0.02)], hole, seg=20, r=0.002)
    ob.location = c
    ob.rotation_euler = n.to_track_quat("Z", "Y").to_euler()
k = 0
for i in range(8):
    for j in range(-3, 4):
        x, y = 1.20 - 0.075 * i, j * 0.085 + (0.0425 if i % 2 else 0)
        if abs(y) < 0.29 and (x > 0.86 or abs(y) > 0.31):
            dots(k, x, y, 0.017 - 0.02 * abs(y)); k += 1

# Cordones cruzados, ojales y lazo.
ROW = [0.70 - 0.155 * i for i in range(5)]
wide = lambda x: 0.17 + 0.055 * (0.80 - x) / 0.9
eyelet = lambda x, s: above(x, s * wide(x), 0.03)
for i, x in enumerate(ROW):
    for s in (-1, 1):
        c, n, *_ = skin.ray_cast(Vector((x, s * wide(x), 5)), Vector((0, 0, -1)))
        n = n if n.z > 0 else -n
        a = n.orthogonal().normalized(); b = n.cross(a)
        tube(f"ojal_{i}_{s}", [c + n * 0.032 + (a * math.cos(t) + b * math.sin(t)) * 0.036 for t in (2 * math.pi * q / 28 for q in range(28))], 0.012, rubber, closed=True)
def over(p, q, h, name):
    pts = []
    for t in (j / 24 for j in range(25)):
        m = p.lerp(q, t)
        g = above(m.x, m.y, 0.0)
        pts.append(Vector((m.x, m.y, g.z + 0.02 + h * bell(t) ** 0.5)))
    tube(name, pts, 0, lace, flat=(0.066, 0.026), normal=(0.45, 0, 1))
flatpt = lambda x, s: Vector((x, s * wide(x), 0))
over(flatpt(ROW[0], -1), flatpt(ROW[0], 1), 0.045, "cordon_0")
for i in range(4):
    over(flatpt(ROW[i], -1), flatpt(ROW[i + 1], 1), 0.050, f"cordon_a{i}")
    over(flatpt(ROW[i], 1), flatpt(ROW[i + 1], -1), 0.085, f"cordon_b{i}")
kx = ROW[4] + 0.02
K = above(kx, 0.0, 0.115)
for s in (-1, 1):
    over(flatpt(ROW[4], s), Vector((kx, 0.0, 0)), 0.03, f"cordon_c{s}")
    bow = [(0, 0.01, 0.02), (-0.02, 0.12, 0.10), (0.00, 0.27, 0.13), (0.06, 0.38, 0.05), (0.13, 0.40, -0.06), (0.17, 0.33, -0.09), (0.14, 0.20, -0.02), (0.05, 0.03, -0.02)]
    tube(f"lazo_{s}", smooth([K + Vector((x, s * y, z)) for x, y, z in bow], 12), 0, lace, flat=(0.066, 0.024), normal=(0.5, 0, 1))
    tail = [(0.01, 0.01, 0.02), (0.10, 0.09, 0.06), (0.24, 0.17, 0.0), (0.36, 0.24, -0.13), (0.42, 0.29, -0.24)]
    pts = smooth([K + Vector((x, s * y, z)) for x, y, z in tail], 12)
    tube(f"cabo_{s}", pts, 0, lace, flat=(0.060, 0.024), normal=(0.6, 0, 1))
    tube(f"herrete_{s}", pts[-12:], 0.026, rubber)
tube("nudo", smooth([K + Vector(v) for v in ((-0.035, 0, -0.03), (-0.02, 0, 0.03), (0.03, 0, 0.045), (0.07, 0, 0.0))], 8), 0, lace, flat=(0.085, 0.04), across=(0, 1, 0))

text("Rebotunga", font, 0.19, cream, lambda x, z, o: side(-0.35 + x, 0.70 + z, o + 0.004), depth=0.014)

area((-3.2, -4.5, 4.6), (0, 0, 0.7), (2.4, 2.8), 260, "#FFF3E2")
area((3.6, 2.6, 3.4), (0, 0, 0.8), (1.4, 3), 190)

shoot(out, (0.03, 0, 0.83), 3.75, res, samples, yaw=26, pitch=14, world=0.75, exposure=0.35, lens=70)
