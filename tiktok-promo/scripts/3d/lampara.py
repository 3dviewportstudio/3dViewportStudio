"""Lampara moderna sin cable y rectangular: base de grafito, pie fino y bloque de cristal opal encendido."""
import math, sys
from kit import *

out, font, res, samples = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
reset()
graphite = mat("grafito", "#26262B", 0.42, metal=0.85, bump=(260, 0.05))
steel = mat("aluminio", "#B9A98F", 0.26, metal=1.0, bump=(120, 0.03))
print_ = mat("logo", "#F2EBDD", 0.5)
led = mat("led", "#FFFFFF", 0.4, emit=("#FFD08A", 5))

Z0, Z1 = 2.12, 2.80          # bloque de luz
HW, HD = 2.70, 0.70          # ancho y fondo de la cabeza
BW, BD, BH = 1.70, 0.86, 0.26  # base

# Cristal opal: mas luz en el centro, donde estan los led, y brillo de cristal por fuera.
opal = mat("opal", "#A8916C", 0.2, coat=0.6, emit=("#FFCF8F", 1.0))
nt, p = opal.node_tree, opal.node_tree.nodes["Principled BSDF"]
co, mp, grad, ramp = (nt.nodes.new(k) for k in ("ShaderNodeTexCoord", "ShaderNodeMapping", "ShaderNodeTexGradient", "ShaderNodeValToRGB"))
mp.inputs["Location"].default_value = (0, 0, -(Z0 + Z1) / 2 / 0.8)
mp.inputs["Scale"].default_value = (1 / 1.9, 0, 1 / 0.8)
grad.gradient_type = "SPHERICAL"
nt.links.new(co.outputs["Object"], mp.inputs[0])
nt.links.new(mp.outputs[0], grad.inputs[0])
nt.links.new(grad.outputs[0], ramp.inputs[0])
e = ramp.color_ramp.elements
e[0].position, e[0].color = 0.0, rgb("#E07A22")
e[1].position, e[1].color = 1.0, rgb("#FFD27A")
ramp.color_ramp.elements.new(0.45).color = rgb("#FFA94A")
nt.links.new(ramp.outputs[0], p.inputs["Emission Color"])
p.inputs["Emission Strength"].default_value = 1.35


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


block("base", BW, BD, 0, BH, 0.13, 0.022, graphite)
block("filo", BW - 0.10, BD - 0.10, BH - 0.01, BH + 0.012, 0.09, 0.005, steel)
block("tapa_base", BW - 0.14, BD - 0.14, BH - 0.01, BH + 0.016, 0.07, 0.005, graphite)
block("pie", 0.12, 0.08, BH, Z0 - 0.04, 0.02, 0.006, graphite)
block("casquillo", 0.22, 0.18, BH, BH + 0.09, 0.03, 0.012, steel)
block("bandeja", HW - 0.10, HD - 0.10, Z0 - 0.055, Z0 + 0.03, 0.10, 0.012, steel)
block("opal", HW, HD, Z0, Z1, 0.14, 0.06, opal)

face = lambda x, z, d: Vector((x, -BD / 2 - d, BH / 2 + z))
text("lumbrika", font, 0.20, print_, lambda x, z, d: face(x - 0.28, z + 0.005, d), 0.003, 1.04)
disc = lambda cx, r: [(cx + r * math.cos(a), r * math.sin(a)) for a in (2 * math.pi * i / 48 for i in range(48))]
for k in range(3):  # tres niveles de luz
    pad(f"nivel{k}", disc(0.52 + 0.065 * k, 0.014), face, led, 0.006, 0.003)

area((0, 0, Z0 - 0.07), (0, 0, 0), (2.0, 0.6), 24, "#FFCB88")
area((-4.5, -4.5, 3.5), (0, 0, 1.2), (1.0, 4), 120, "#FFFFFF")
area((4.5, 2.5, 3), (0, 0, 1.3), (0.8, 4), 240, "#E9DFFF")
shoot(out, (0, 0, 1.40), 3.35, res, samples, yaw=-24, world=0.45, lens=85, cam_z=1.35, exposure=0.2)
