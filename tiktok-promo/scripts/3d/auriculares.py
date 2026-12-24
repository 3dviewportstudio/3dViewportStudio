"""Auriculares de diadema inventados: concha en forma de guijarro, cresta de gajos acolchados y brazo que atraviesa un aro.

Cada lado (concha, almohadilla y brazo) cuelga de una bisagra: fold(0..1) lo pliega hacia dentro del arco.
"""
import math, sys
from kit import *

out, font, res, samples = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
reset()
coral = mat("coral", "#F2553D", 0.42, coat=0.25, bump=(220, 0.05))
plum = mat("ciruela", "#3B1546", 0.5, bump=(240, 0.06))
cream = mat("crema", "#FFF6EC", 0.4, coat=0.15, bump=(200, 0.03), emit=("#FFF1E4", 0.10))
lilac = real("lila", "rough_linen", "#B07CF2", 2.2, bump=0.75, rough=(0.35, 0.65), detail=0.9, sheen=0.4)
black = mat("rejilla", "#1B0D22", 0.85, bump=(140, 0.5))
brass = mat("laton", "#E8B07A", 0.24, metal=1.0, bump=(140, 0.03))
led = mat("led", "#FFFFFF", 0.4, emit=("#FFE1C4", 4))

R, TOP = 1.42, 1.30           # medio ancho del arco y altura sobre las bisagras
HZ = 1.80                      # altura de las bisagras
POW = 2.35                     # arco algo cuadrado: se distingue de una diadema redonda


def arch(t, k=0.0):
    """Punto del arco (t de 0 a pi), separado k hacia fuera."""
    c, s = math.cos(t), math.sin(t)
    q = lambda v: math.copysign(abs(v) ** (2 / POW), v)
    return Vector(((R + k) * q(c), 0, HZ + (TOP + k) * q(s)))


N = 160
line = lambda a, b, k: [arch(a + (b - a) * i / N, k) for i in range(N + 1)]
tube("diadema", line(0.03, math.pi - 0.03, 0.0), 0, plum, flat=(0.40, 0.10), across=(0, 1, 0))
tube("vivo", line(0.30, math.pi - 0.30, 0.045), 0, coral, flat=(0.31, 0.05), across=(0, 1, 0))


def pillow(name, a, b, k, wide, high, material, sign):
    """Gajo acolchado sobre el arco, entre los ángulos a y b. sign = 1 por fuera, -1 por dentro."""
    nu, nv = 40, 40
    verts, faces = [], []
    for side in (1, -0.12):
        for i in range(nu + 1):
            for j in range(nv + 1):
                u, v = -1 + 2 * i / nu, -1 + 2 * j / nv
                # cuadrado redondeado: la malla llega al borde sin picos
                x, y = u * math.sqrt(1 - v * v / 2.6), v * math.sqrt(1 - u * u / 2.6)
                puff = max(1 - abs(u) ** 3.2, 0) ** 0.55 * max(1 - abs(v) ** 3.2, 0) ** 0.55
                t = (a + b) / 2 + (b - a) / 2 * x
                p, q = arch(t, 0), arch(t + 1e-3, 0) - arch(t - 1e-3, 0)
                n = Vector((q.z, 0, -q.x)).normalized()
                n = n if n.dot(p - Vector((0, 0, HZ - 0.4))) > 0 else -n
                verts.append(p + n * sign * (k + side * high * puff) + Vector((0, wide / 2 * y, 0)))
    m = (nu + 1) * (nv + 1)
    at = lambda s, i, j: s * m + i * (nv + 1) + j
    for i in range(nu):
        for j in range(nv):
            faces.append((at(0, i, j), at(0, i + 1, j), at(0, i + 1, j + 1), at(0, i, j + 1)))
            faces.append((at(1, i, j), at(1, i, j + 1), at(1, i + 1, j + 1), at(1, i + 1, j)))
    ob = mesh(name, verts, faces, material)
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()
    return ob


# Cresta: siete gajos, mayores en el centro.
GAJOS = 7
A0, A1 = 0.52, math.pi - 0.52
for g in range(GAJOS):
    a, b = A0 + (A1 - A0) * g / GAJOS, A0 + (A1 - A0) * (g + 1) / GAJOS
    mid = 1 - abs(g - 3) / 3
    pillow(f"gajo{g}", a + 0.012, b - 0.012, 0.055, 0.40 + 0.06 * mid, 0.10 + 0.055 * mid, lilac, 1)
for g in range(3):
    a, b = 0.75 + (math.pi - 1.5) * g / 3, 0.75 + (math.pi - 1.5) * (g + 1) / 3
    pillow(f"forro{g}", a + 0.01, b - 0.01, 0.04, 0.34, 0.075, lilac, -1)

# --- Lados. Se modelan en su sitio y se cuelgan de la bisagra. ---
CZ, TILT = 1.00, math.radians(9)


def pebble(a, s=1.0):
    """Contorno de la concha: guijarro más ancho por abajo y algo ladeado."""
    r = 0.625 * s * (1 + 0.075 * math.cos(2 * a + 0.5) - 0.075 * math.sin(a) + 0.02 * math.cos(3 * a))
    return r * math.cos(a) * 0.93, r * math.sin(a) * 1.04


def cup(name, side, layers, material, seg=160, ring=False):
    """Pieza por capas (escala, profundidad hacia fuera). ring = anillo cerrado, si no con tapas."""
    pts = layers
    verts = []
    for s, d in pts:
        for i in range(seg):
            y, z = pebble(2 * math.pi * i / seg, s)
            verts.append(place(side, y, z, d))
    m, faces = len(pts), []
    for j in range(m if ring else m - 1):
        for i in range(seg):
            k = (j + 1) % m
            faces.append((j * seg + i, j * seg + (i + 1) % seg, k * seg + (i + 1) % seg, k * seg + i))
    if not ring:
        for j in (0, m - 1):
            verts.append(place(side, 0, 0, pts[j][1]))
            faces += [(j * seg + i, j * seg + (i + 1) % seg, len(verts) - 1) for i in range(seg)]
    ob = mesh(name, verts, faces, material)
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()
    return ob


X0 = 1.37  # plano medio de la concha


def place(side, y, z, d):
    """y, z en la cara; d hacia fuera de la cabeza. La concha cae un poco hacia dentro por abajo."""
    c, s = math.cos(TILT), math.sin(TILT)
    return Vector((side * (X0 + d * c + z * s), y, CZ + z * c - d * s))


arc = lambda n: [math.pi / 2 * i / n for i in range(n + 1)]
sides = {}
for side in (1, -1):
    before = set(bpy.context.scene.objects)
    tag = "d" if side > 0 else "i"
    # Concha: cuenco coral con canto redondo y cara algo abombada.
    shell = [(0.90, -0.10)] + [(0.90 + 0.10 * math.sin(a), -0.02 - 0.08 * math.cos(a)) for a in arc(6)]
    shell += [(0.80 + 0.20 * math.cos(a), 0.10 + 0.17 * math.sin(a)) for a in arc(12)]
    shell += [(k, 0.27 + 0.035 * (1 - (k / 0.80) ** 2)) for k in (0.7, 0.55, 0.4, 0.2, 0.05)]
    cup("concha" + tag, side, shell, coral)
    # Aro de latón y cuello ciruela entre concha y almohadilla.
    o = [(1.012 + 0.018 * math.cos(2 * math.pi * i / 16), 0.045 + 0.022 * math.sin(2 * math.pi * i / 16)) for i in range(16)]
    cup("aro" + tag, side, o, brass, ring=True)
    cup("cuello" + tag, side, [(0.86, -0.20), (0.88, -0.19), (0.88, -0.05), (0.86, -0.04)], plum)
    # Almohadilla: rosco mullido.
    o = []
    for i in range(36):
        a = 2 * math.pi * i / 36
        c, s = math.cos(a), math.sin(a)
        o.append((0.72 + 0.27 * math.copysign(abs(c) ** 0.75, c), -0.31 + 0.145 * math.copysign(abs(s) ** 0.75, s)))
    cup("almohadilla" + tag, side, o, lilac, ring=True)
    cup("tela" + tag, side, [(0.60, -0.26), (0.60, -0.17)], black)
    # Disco crema con la marca en la cara y una fila de luces.
    disc = [(0.60, 0.26)] + [(0.60 + 0.02 * math.cos(a) - 0.0, 0.315 + 0.02 * math.sin(a)) for a in arc(6)]
    disc += [(k, 0.335 + 0.012 * (1 - (k / 0.60) ** 2)) for k in (0.5, 0.35, 0.2, 0.05)]
    cup("cara" + tag, side, disc, cream)
    flip = 1 if side > 0 else -1
    text("sondrilo", font, 0.215, plum, lambda x, z, d: place(side, x * flip, z + 0.02, 0.340 + d), 0.012, 1.02)
    for j in range(3):
        pt = [place(side, (j - 1) * 0.075 * flip, -0.20, 0.330 + e) for e in (0, 0.014)]
        tube(f"luz{j}{tag}", pt, 0.017, led)
    # Brazo: cinta que nace en la bisagra, sale hacia fuera y se hunde en la concha.
    p = [Vector((side * R, 0, HZ + 0.02)), Vector((side * (R + 0.06), 0, HZ - 0.08)), place(side, 0, 0.56, 0.135), place(side, 0, 0.40, 0.10)]
    tube("brazo" + tag, smooth(p, 20), 0, plum, flat=(0.24, 0.085), across=(0, 1, 0))
    sides[side] = [ob for ob in bpy.context.scene.objects if ob not in before]
    # Bisagra: cilindro de latón con tapas ciruela (queda fija en el arco).
    c = Vector((side * R, 0, HZ))
    tube("eje" + tag, [c + Vector((0, y, 0)) for y in (-0.21, 0, 0.21)], 0.085, brass)
    tube("tapa" + tag, [c + Vector((0, y, 0)) for y in (-0.15, 0, 0.15)], 0.115, plum)

hinges = {}
for side, obs in sides.items():
    h = bpy.data.objects.new(f"bisagra{side}", None)
    h.location = (side * R, 0, HZ)
    bpy.context.scene.collection.objects.link(h)
    bpy.context.view_layer.update()
    for ob in obs:
        ob.parent = h
        ob.matrix_parent_inverse = h.matrix_world.inverted()
    hinges[side] = h


def fold(k, late=0.0):
    """0 = abiertos, 1 = plegados. Un lado va algo por detrás del otro."""
    for side, h in hinges.items():
        t = k if side > 0 else min(max((k - late) / (1 - late), 0), 1)
        h.rotation_euler.y = side * math.radians(84) * t


area((-4.5, -4.0, 3.6), (0, 0, 1.4), (1.2, 3.5), 120, "#FFFFFF")
area((3.6, -4.2, 2.4), (1.4, 0, 1.0), (1.6, 1.6), 130, "#FFF4EA")
area((4.5, 2.0, 3), (0, 0, 1.6), (0.8, 4), 220, "#FFD9CC")
area((-3.5, 3.5, 2.5), (0, 0, 1.6), (0.8, 4), 170, "#DCCBFF")
if __name__ == "__main__" and "plegado" in sys.argv:
    fold(1)
shoot(out, (0, 0, 1.72), 3.72, res, samples, yaw=float(sys.argv[5]) if len(sys.argv) > 5 else 53, pitch=9, world=0.6, exposure=0.1)
