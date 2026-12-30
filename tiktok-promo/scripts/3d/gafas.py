"""Gafas de sol «gafurria»: cada cristal es un sol que asoma por el horizonte, con sus rayos en la montura.

Además de lo de kit.py necesita: pip install shapely scikit-image
"""
import math, sys
import numpy as np
import shapely
from shapely import affinity
from shapely.geometry import Point, Polygon, box
from skimage.measure import marching_cubes
from kit import *

out, font, res, samples = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
reset()
coral = mat("acetato", "#FF3D10", 0.2, coat=0.7)
lemon = mat("limon", "#FFC400", 0.24, coat=0.6, emit=("#FFC81A", 0.22))
steel = mat("acero", "#C9CCD0", 0.22, metal=1.0)

# Cristal degradado, algo transparente: arriba turquesa oscuro y abajo casi claro.
glass = mat("cristal", "#0E8E93", 0.04, coat=1.0)
nt, p = glass.node_tree, glass.node_tree.nodes["Principled BSDF"]
N, Lk = nt.nodes.new, nt.links.new
co, sep = N("ShaderNodeTexCoord"), N("ShaderNodeSeparateXYZ")
Lk(co.outputs["Object"], sep.inputs[0])
fade = N("ShaderNodeMapRange")
fade.inputs["From Min"].default_value, fade.inputs["From Max"].default_value = -0.25, 0.65
Lk(sep.outputs[2], fade.inputs["Value"])
ramp = N("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = rgb("#35D6C8"), rgb("#075E73")
Lk(fade.outputs[0], ramp.inputs[0])
Lk(ramp.outputs[0], p.inputs["Base Color"])
veil = N("ShaderNodeMapRange")
veil.inputs["To Min"].default_value, veil.inputs["To Max"].default_value = 0.62, 0.9
Lk(fade.outputs[0], veil.inputs["Value"])
Lk(veil.outputs[0], p.inputs["Alpha"])

CX, R, LOW, RAYS = 0.86, 0.60, -0.24, 7
WRAP = 0.085  # curva de la montura alrededor de la cara
soft = lambda g, r: g.buffer(r, 64).buffer(-2 * r, 64).buffer(r, 64)

hole = Point(0, 0).buffer(R, 128).intersection(box(-1, LOW, 1, 1)).union(box(-R, LOW, R, 0))
hole = hole.buffer(-0.13, 64).buffer(0.13, 64)
RAY = [math.radians(18 + 144 * i / (RAYS - 1)) for i in range(RAYS)]


def sun(a):
    """Radio del borde de fuera: una onda por cada rayo."""
    k = min(max((min(a, math.pi - a) + 0.42) / 0.5, 0), 1)
    return R + 0.05 + k * k * (3 - 2 * k) * (0.22 + 0.034 * math.cos((a - RAY[0]) / (RAY[1] - RAY[0]) * 2 * math.pi))


rim = Polygon([(sun(a) * math.cos(a), sun(a) * math.sin(a)) for a in (math.radians(-90 + 0.5 * i) for i in range(720))])
rim = rim.intersection(box(-2, LOW - 0.13, 2, 2)).union(hole.buffer(0.13, 64))
ray = Polygon([(0.055, -0.036), (0.205, -0.056), (0.205, 0.056), (0.055, 0.036)]).buffer(0.014, 16)
rays = [affinity.rotate(affinity.translate(ray, R, 0), a, origin=(0, 0), use_radians=True) for a in RAY]

right = lambda g: affinity.translate(g, CX, 0)
left = lambda g: affinity.scale(right(g), -1, 1, origin=(0, 0))
bridge = box(-0.3, 0.03, 0.3, 0.25)
tabs = [box(s * 1.62 - 0.12, -0.02, s * 1.62 + 0.12, 0.2) for s in (-1, 1)]
front = shapely.unary_union([right(rim), left(rim), bridge])
front = soft(shapely.unary_union([front, *tabs]).buffer(0.07, 64).buffer(-0.07, 64), 0.035)
front = front.difference(right(hole)).difference(left(hole))
bend = lambda x: WRAP * x * x


def slab(name, shape, y, thick, material, r, step=0.011):
    """Pieza recortada de una plancha con los cantos redondeados y curvada como la cara."""
    x0, z0, x1, z1 = shape.bounds
    m = step * 3
    X, Z = np.arange(x0 - m, x1 + m, step), np.arange(z0 - m, z1 + m, step)
    ny = max(int((thick / 2 + m) / step), 3)
    Y = np.arange(-ny, ny + 1) * step
    gx, gz = np.meshgrid(X, Z, indexing="ij")
    pts = shapely.points(gx.ravel(), gz.ravel())
    shapely.prepare(shape)
    d = shapely.distance(shape.boundary, pts) * np.where(shapely.contains(shape, pts), -1, 1)
    d = d.reshape(gx.shape)[:, None, :] + r
    e = (np.abs(Y) - thick / 2 + r)[None, :, None]
    f = np.minimum(np.maximum(d, e), 0) + np.hypot(np.maximum(d, 0), np.maximum(e, 0)) - r
    v, t, _, _ = marching_cubes(f, 0.0, spacing=(step,) * 3)
    v += (X[0], Y[0] + y, Z[0])
    v[:, 1] += bend(v[:, 0])
    ob = mesh(name, v.tolist(), t.tolist(), material)
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=step * 0.08)  # quita las astillas del recorte
    bm.to_mesh(ob.data)
    bm.free()
    ob.data.polygons.foreach_set("use_smooth", [True] * len(ob.data.polygons))
    return ob


slab("montura", front, 0, 0.17, coral, 0.05)
for s, side in enumerate((right, left)):
    slab(f"cristal{s}", side(hole.buffer(0.03)), 0.02, 0.035, glass, 0.012)
    for i, g in enumerate(rays):
        slab(f"rayo{s}{i}", side(g), -0.08, 0.03, lemon, 0.01, 0.006)

LEN = 2.55
for s in (-1, 1):
    y0 = bend(1.66) + 0.02
    path = smooth([(s * 1.655, y0, 0.09), (s * 1.70, y0 + 0.5, 0.09), (s * 1.69, 1.35, 0.09), (s * 1.64, 1.9, 0.07), (s * 1.58, 2.25, -0.06), (s * 1.53, LEN, -0.38)], 14)
    n = len(path)
    tube(f"patilla{s}", path, 0, coral, flat=(0.2, 0.09), normal=(s, 0, 0), widths=[0.2 - 0.05 * math.sin(math.pi * min(i / n * 1.3, 1)) + 0.05 * max(i / n - 0.75, 0) * 4 for i in range(n)])
    tube(f"punta{s}", path[int(n * 0.74):], 0, lemon, flat=(0.245, 0.115), normal=(s, 0, 0))
    tube(f"bisagra{s}", [(s * 1.585, y0 + 0.09, 0.0), (s * 1.585, y0 + 0.09, 0.18)], 0.035, steel)
    tube(f"nariz{s}", smooth([(s * 0.225, 0.07, 0.0), (s * 0.25, 0.14, -0.1), (s * 0.285, 0.13, -0.22)], 8), 0, coral, flat=(0.11, 0.07), normal=(s, -0.5, 0))

for s in (-1, 1):
    # El nombre va en las dos patillas y se lee desde fuera.
    text("gafurria", font, 0.17, lemon, lambda x, z, d, s=s: Vector((s * (1.742 + d), 0.98 + s * x, 0.098 + z)), 0.012, 1.02)

area((-4, -4.5, 4), (0, 0.6, 0), (1.6, 5), 260)
area((4.5, -1, 4), (0, 0.6, 0), (1.2, 5), 260)
area((0, 2, 5), (0, 0.8, 0), (4, 2), 120)
shoot(out, (0, 0.95, 0.08), 4.2, res, samples, yaw=-30, pitch=14, world=0.75, exposure=0.35, lens=70)
