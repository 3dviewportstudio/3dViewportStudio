"""Lampara torre: prisma rectangular de pie. Toda de cristal opal encendido, menos una placa mate con logo y boton."""
import math, sys
from kit import *

out, font, res, samples = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
reset()
W, D, TOP = 1.30, 1.10, 3.40  # ancho, fondo y alto
PW, PH, PZ = 1.10, 1.28, 1.36  # placa: ancho, alto y altura del centro
graphite = mat("grafito", "#303037", 0.46, metal=0.6, bump=(260, 0.08))
steel = mat("aluminio", "#C4C9D0", 0.26, metal=1.0, bump=(120, 0.03))
button = mat("boton", "#1C1C20", 0.35, metal=0.4)
print_ = mat("logo", "#F2EBDD", 0.5)
led = mat("led", "#FFFFFF", 0.4, emit=("#6FC8FF", 5))

# Cristal opal: luz azul, mas clara en el centro y mas intensa en las puntas.
opal = mat("opal", "#16407A", 0.24, coat=0.5, emit=("#FFCF8F", 1.0))
nt, p = opal.node_tree, opal.node_tree.nodes["Principled BSDF"]
co, mp, grad, ramp = (nt.nodes.new(k) for k in ("ShaderNodeTexCoord", "ShaderNodeMapping", "ShaderNodeTexGradient", "ShaderNodeValToRGB"))
mp.inputs["Location"].default_value = (0, 0, -1.85 / 2.1)
mp.inputs["Scale"].default_value = (1 / 1.9, 1 / 1.9, 1 / 2.1)
grad.gradient_type = "SPHERICAL"
nt.links.new(co.outputs["Object"], mp.inputs[0])
nt.links.new(mp.outputs[0], grad.inputs[0])
nt.links.new(grad.outputs[0], ramp.inputs[0])
e = ramp.color_ramp.elements
e[0].position, e[0].color = 0.0, rgb("#0B45D8")
e[1].position, e[1].color = 0.62, rgb("#5CC4FF")
ramp.color_ramp.elements.new(0.32).color = rgb("#1E7BFF")
nt.links.new(ramp.outputs[0], p.inputs["Emission Color"])
p.inputs["Emission Strength"].default_value = 1.15


def block(name, w, d, z0, z1, corner, edge, material, n=14):
    """Prisma rectangular cerrado, con esquinas y cantos redondeados."""
    def outline(k):
        r = max(corner - k, 0.002)
        x, y = w / 2 - k - r, d / 2 - k - r
        return [(sx * x + r * math.cos(a0 + math.pi / 2 * i / n), sy * y + r * math.sin(a0 + math.pi / 2 * i / n))
                for sx, sy, a0 in ((1, 1, 0), (-1, 1, math.pi / 2), (-1, -1, math.pi), (1, -1, 3 * math.pi / 2)) for i in range(n + 1)]
    arc = [math.pi / 2 * i / 8 for i in range(9)]
    layers = [(edge * (1 - math.sin(a)), z0 + edge * (1 - math.cos(a))) for a in arc] + [(edge * (1 - math.cos(a)), z1 - edge * (1 - math.sin(a))) for a in arc]
    verts, m = [], 4 * (n + 1)
    for k, z in layers:
        verts += [(x, y, z) for x, y in outline(k)]
    faces = [(j * m + i, j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m, (j + 1) * m + i) for j in range(len(layers) - 1) for i in range(m)]
    faces += [tuple(range(m))[::-1], tuple(range((len(layers) - 1) * m, len(layers) * m))]
    ob = mesh(name, verts, faces, material)
    ob.data.set_sharp_from_angle(angle=math.radians(35))
    return ob


block("pata", W - 0.12, D - 0.12, 0, 0.07, 0.06, 0.006, graphite)
block("base", W - 0.03, D - 0.03, 0.05, 0.10, 0.08, 0.008, steel)
block("opal", W, D, 0.09, TOP, 0.10, 0.04, opal)

face = lambda x, z, d: Vector((x, -D / 2 - d, z))
def plate(w, h, r, n=12):
    x, z = w / 2 - r, h / 2 - r
    return [(sx * x + r * math.cos(a0 + math.pi / 2 * i / n), sz * z + r * math.sin(a0 + math.pi / 2 * i / n))
            for sx, sz, a0 in ((1, 1, 0), (-1, 1, math.pi / 2), (-1, -1, math.pi), (1, -1, 3 * math.pi / 2)) for i in range(n + 1)]
mid = lambda x, z, d: face(x, PZ + z, d)
pad("marco", plate(PW + 0.03, PH + 0.03, 0.115), mid, steel, 0.014, 0.004)
pad("placa", plate(PW, PH, 0.10), mid, graphite, 0.024, 0.005)
text("lumbrika", font, 0.245, print_, lambda x, z, d: mid(x, 0.30 + z, 0.0235 + d), 0.003, 1.03)
disc = lambda r: [(r * math.cos(a), r * math.sin(a)) for a in (2 * math.pi * i / 96 for i in range(96))]
on = lambda x, z, d: mid(x, -0.20 + z, 0.0235 + d)
pad("aro", disc(0.165), on, steel, 0.014, 0.004)
pad("boton", disc(0.145), on, button, 0.026, 0.006)
pad("punto", disc(0.026), on, led, 0.030, 0.003)

area((-4.5, -4.0, 3.2), (0, 0, 1.3), (1.0, 4), 90, "#FFFFFF")
area((4.5, 2.0, 3), (0, 0, 1.5), (0.8, 4), 260, "#E9DFFF")
area((-3.5, 3.5, 2.5), (0, 0, 1.5), (0.8, 4), 160, "#CFE4FF")
shoot(out, (0, 0, 1.70), 3.95, res, samples, yaw=-32, world=0.55, lens=75, cam_z=2.0, exposure=0.1)
