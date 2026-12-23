import math, sys
from kit import *

out, font, res, samples = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
reset()

def fabric(name, color):
    """Lona: grano fino mas arrugas suaves."""
    m = mat(name, color, 0.8, sheen=0.2, bump=(150, 0.35))
    nt = m.node_tree
    fine = next(n for n in nt.nodes if n.type == "BUMP")
    co, nz, soft = nt.nodes.new("ShaderNodeTexCoord"), nt.nodes.new("ShaderNodeTexNoise"), nt.nodes.new("ShaderNodeBump")
    nz.inputs["Scale"].default_value, nz.inputs["Detail"].default_value = 2.4, 3
    soft.inputs["Strength"].default_value, soft.inputs["Distance"].default_value = 0.5, 0.12
    nt.links.new(co.outputs["Object"], nz.inputs["Vector"])
    nt.links.new(nz.outputs["Fac"], soft.inputs["Height"])
    nt.links.new(soft.outputs[0], fine.inputs["Normal"])
    return m

yellow = fabric("lona", "#F2A922")
light = fabric("lona_clara", "#F9B93A")
cream = fabric("correa", "#F3E2BE")
green = fabric("verde", "#1F6A5B")
leather = mat("cuero", "#A8562B", 0.5, coat=0.12, bump=(70, 0.35))
thread = mat("hilo", "#FFF3D6", 0.7)
brass = mat("laton", "#E9BE6A", 0.25, metal=1.0)
tape = mat("cinta", "#17483F", 0.75)

H = 3.2
sgn = lambda v, e: math.copysign(abs(v) ** e, v)
def dims(z):
    t = min(max(z / H, 0), 1)
    q = 2 * t - 1
    s = (1 - abs(q) ** (3.2 if q > 0 else 7)) ** (1 / (3.2 if q > 0 else 7)) if abs(q) < 1 else 0
    return 1.20 * (1 - 0.10 * t) * s, 0.66 * (1 - 0.22 * t) * s
NX = 3.0
def front(x, z, off=0.0):
    w, d = dims(z)
    k = min(abs(x) / w, 0.9999) if w else 0
    return Vector((x, -d * (1 - k ** NX) ** (1 / NX) - off, z))

rows, seg = 120, 160
verts = []
for j in range(rows + 1):
    z = H * (0.5 - 0.5 * math.cos(math.pi * j / rows))
    w, d = dims(z)
    for i in range(seg):
        a = 2 * math.pi * i / seg
        verts.append((w * sgn(math.cos(a), 2 / NX), d * sgn(math.sin(a), 2 / NX), z))
faces = [(j * seg + i, j * seg + (i + 1) % seg, (j + 1) * seg + (i + 1) % seg, (j + 1) * seg + i) for j in range(rows) for i in range(seg)]
body = mesh("cuerpo", verts, faces, yellow)
body.data.materials.append(green)
for f in body.data.polygons:
    f.material_index = 1 if f.center.z < 0.50 else 0
def ring(z, off, rad_, m, half=False):
    w, d = dims(z)
    pts = [Vector(((w + off) * sgn(math.cos(a), 2 / NX), (d + off) * sgn(math.sin(a), 2 / NX), z)) for a in (2 * math.pi * i / 200 for i in range(200))]
    tube("vivo", pts, rad_, m, closed=True)
ring(0.50, 0.008, 0.026, cream)
# Vivo que separa el frente del lateral, de un lado al otro por arriba.
def seam(z, s):
    w, d = dims(z); a = math.radians(25)
    return Vector((s * (w + 0.006) * math.cos(a) ** (2 / NX), -(d + 0.006) * math.sin(a) ** (2 / NX), z + 0.004))
zs = [0.50 + (H - 0.504) * math.sin(math.pi / 2 * i / 90) for i in range(91)]
tube("vivo_lateral", [seam(z, -1) for z in zs] + [seam(z, 1) for z in reversed(zs)], 0.022, cream, across=(0, 1, 0))

# Bolsillo delantero.
PW, PH, PZ, PD = 0.90, 0.66, 0.98, 0.30
def pocket(x, z, off=0.0):
    r = min((abs(x / PW) ** 4 + abs((z - PZ) / PH) ** 4) ** 0.25, 1)
    v = front(x, z)
    v.y -= PD * (1 - r ** 5) ** 0.45 + off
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
tube("vivo_bolsillo", edge, 0.026, cream, closed=True)
inner = [pocket(0.90 * PW * sgn(math.cos(a), 0.5), PZ + 0.90 * PH * sgn(math.sin(a), 0.5), 0.004) for a in (2 * math.pi * i / 240 for i in range(241))]
stitches("costura", inner, thread)

lining = mat("interior", "#0B1F1B", 0.95)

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
    tube(name + "_fondo", [at(i, 0, 0.004) for i in n], 0, lining, flat=(0.15, 0.03), normal=up, widths=[0.15 + 2 * gap(s) for s in dist])
    for s in (-1, 1):
        tube(f"{name}_cinta{s}", [at(i, s * (0.041 + gap(dist[i]))) for i in n], 0, tape, flat=(0.080, 0.06), normal=up)
    vs, fs = [], []
    k, step = 0, 0.034
    for i in range(len(P) - 1):
        while k * step < dist[i + 1]:
            s = k * step
            t = (s - dist[i]) / (dist[i + 1] - dist[i])
            side = (1 if k % 2 else -1) * (0.011 + gap(s))
            c = at(i, side).lerp(at(i + 1, side), t) + up * 0.040
            v, f = cube(c, dirs[i] * 0.011, dirs[i].cross(up).normalized() * 0.026, up * 0.016)
            fs += [tuple(len(vs) + q for q in g) for g in f]
            vs += v
            k += 1
    mesh(name + "_dientes", vs, fs, brass, smooth=False)
    i = min(n, key=lambda q: abs(dist[q] - here))
    i2 = min(i + 1, len(P) - 1) if dist[i] <= here else max(i - 1, 0)
    t = abs(here - dist[i]) / abs(dist[i2] - dist[i]) if i2 != i else 0
    return at(i, 0).lerp(at(i2, 0), t), dirs[i].lerp(dirs[i2], t).normalized()

def puller(name, p, along, swing=0.0):
    """Carro alineado con la cremallera y tirador que cuelga."""
    c = p + Vector((0, -0.075, 0))
    dn = Vector((math.sin(swing), 0, -math.cos(swing)))
    tube(name + "_carro", [c - along * 0.05, c + along * 0.05], 0.050, brass)
    r = c + Vector((0, -0.045, 0))
    tube(name + "_anilla", [r + Vector((0.032 * math.cos(a), -0.012, 0)) + dn * (0.04 + 0.04 * math.sin(a)) for a in (2 * math.pi * i / 24 for i in range(24))], 0.010, brass, closed=True)
    tube(name + "_tirador", [r + dn * 0.07 + Vector((0, -0.012, 0)), r + dn * 0.29 + Vector((0, -0.02, 0))], 0, leather, flat=(0.085, 0.035), normal=(0, -1, 0))

arch = [(-0.93, 1.62), (-0.95, 2.05), (-0.86, 2.48), (-0.55, 2.80), (0, 2.90), (0.55, 2.80), (0.86, 2.48), (0.95, 2.05), (0.93, 1.62)]
flat2 = lambda pts: [(p.x, p.z) for p in smooth([(x, 0, z) for x, z in pts], 20)]
START, END = 0.045, 0.955

def main_zip(k):
    """k = 0 cerrada, k = 1 abierta."""
    for ob in [o for o in bpy.context.scene.objects if o.name.startswith("principal")]:
        bpy.data.objects.remove(ob)
    p, d = zipper("principal", flat2(arch), front, START + (END - START) * k if k > 0 else START)
    puller("principal", p, d, -0.55 * math.sin(math.pi * k))

main_zip(0)
p, d = zipper("bolsillo_z", flat2([(-0.57, 1.36), (-0.36, 1.17), (0, 1.10), (0.36, 1.17), (0.57, 1.36)]), pocket, 0.03)
puller("bolsillo_z", p, d, 0.15)

# Etiqueta de cuero.
LW, LH, LZ = 0.52, 0.20, 2.14
out_ = [(LW * sgn(math.cos(a), 0.35), LZ + LH * sgn(math.sin(a), 0.35)) for a in (2 * math.pi * i / 240 for i in range(240))]
pad("etiqueta", out_, lambda x, z, d: front(x, z, d - 0.02), leather, 0.06)
stitches("costura_e", [front(x * 0.915, LZ + (z - LZ) * 0.80, 0.045) for x, z in out_ + out_[:1]], thread, 0.045, 0.035, 0.007)
text("mochilunga", font, 0.185, thread, lambda x, z, d: front(x, LZ + z, 0.040 + d), 0.014, 1.02)

# Luna bordada.
deg = [math.radians(60 + 240 * i / 48) for i in range(49)]
k = [math.radians(90 + 180 * i / 48) for i in range(49)]
strip("luna", [(0.17 * math.cos(a), 0.74 + 0.17 * math.sin(a)) for a in deg], [(0.085 + 0.105 * math.cos(a), 0.74 + 0.17 * math.sin(math.radians(60)) * math.sin(a)) for a in k], lambda x, z, d: pocket(x, z, d), green, 0.018)

# Asa, correas y presillas laterales.
tube("asa", smooth([(-0.34, 0.10, 2.98), (-0.33, 0.10, 3.26), (-0.18, 0.10, 3.45), (0.18, 0.10, 3.45), (0.33, 0.10, 3.26), (0.34, 0.10, 2.98)], 16), 0, cream, flat=(0.22, 0.09), across=(0, 1, 0))
for s in (-1, 1):
    st = smooth([(s * 0.55, 0.30, 2.72), (s * 1.02, 0.46, 2.78), (s * 1.40, 0.50, 2.40), (s * 1.52, 0.48, 1.75), (s * 1.42, 0.46, 1.10), (s * 1.12, 0.42, 0.62), (s * 0.80, 0.34, 0.36)], 18)
    tube("correa", st, 0, cream, flat=(0.34, 0.11), normal=(0, -1, 0))
    tube("hebilla", st[60:67], 0, brass, flat=(0.42, 0.17), normal=(0, -1, 0))
    tube("trabilla", st[72:76], 0, leather, flat=(0.39, 0.15), normal=(0, -1, 0))
    for off in (-0.135, 0.135):
        edge_ = []
        for p, q in zip(st, st[1:]):
            t = (q - p).normalized(); edge_.append(p + t.cross(Vector((0, -1, 0))).normalized() * off + Vector((0, -0.050, 0)))
        stitches("costura_c", edge_[14:-10], leather, 0.06, 0.045, 0.007)

area((-5, -5.5, 6), (0, 0, 1.6), (3, 4), 520, "#FFF8EC")
area((5, -3, 2.5), (0, 0, 1.6), (1.4, 5), 220, "#FFFFFF")
area((3, 5, 5), (0, 0, 2.2), (3, 3), 420, "#E4DAFF")
area((-4.5, 3, 2.5), (0, 0, 1.6), (1.5, 4), 260, "#E4DAFF")
shoot(out, (0, 0, 1.70), 3.92, res, samples, yaw=-16, pitch=9, world=0.36, lens=75,
      frames=int(sys.argv[5]) if len(sys.argv) > 5 else 0, update=main_zip, border=(0.22, 0.85, 0.27, 0.89))
