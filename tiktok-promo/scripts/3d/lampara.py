import math, sys
from kit import *

out, font, res, samples = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
CALOR, FUERZA = "#FFE6B8", 30
reset()
red = mat("esmalte", "#8E2A20", 0.36, coat=0.25, bump=(120, 0.06))
brass = mat("laton", "#C9A15A", 0.25, metal=1.0, bump=(90, 0.05))
cream = mat("crema", "#EFE3CB", 0.5)
dark = mat("puerto", "#2A1512", 0.6)
bulb = mat("bombilla", "#FFE2A8", 0.5, emit=(CALOR, FUERZA))

# Pantalla plisada: deja pasar la luz.
shade = real("pantalla", "rough_linen", "#EFE0C2", 1.6, bump=0.35, detail=0.7)
nt, p = shade.node_tree, shade.node_tree.nodes["Principled BSDF"]
tr, mix, o = nt.nodes.new("ShaderNodeBsdfTranslucent"), nt.nodes.new("ShaderNodeMixShader"), nt.nodes["Material Output"]
tr.inputs[0].default_value = rgb("#FFDf9A")
mix.inputs[0].default_value = 0.42
nt.links.new(p.outputs[0], mix.inputs[1]); nt.links.new(tr.outputs[0], mix.inputs[2]); nt.links.new(mix.outputs[0], o.inputs[0])

lathe("base", [(0, 0), (0.80, 0), (0.86, 0.06), (0.86, 0.30), (0.78, 0.38), (0.30, 0.42), (0, 0.42)], red, r=0.06)
lathe("aro_base", [(0.80, 0.045), (0.885, 0.045), (0.885, 0.085), (0.80, 0.085), (0.80, 0.045)], brass, r=0.01)
prof = [(0.36 * (1 - t) ** 3.4 + 0.085 + 0.05 * t ** 6, 0.40 + 1.75 * t) for t in (i / 40 for i in range(41))]
lathe("pie", [(0, 0.40), *prof, (0, 2.15)], red, r=0.001)
lathe("collar", [(0, 2.10), (0.23, 2.10), (0.23, 2.20), (0, 2.20)], brass, r=0.03)
lathe("collar2", [(0, 0.44), (0.40, 0.44), (0.40, 0.50), (0, 0.50)], brass, r=0.02)

R, Z0, H = 1.50, 1.98, 1.12
def pleat(a, r, z):
    return r * (1 + 0.024 * min(1, r / 0.7) * math.cos(a * 48))
# Pantalla con grosor real: cara de fuera, borde y cara de dentro.
arcs = [math.pi / 2 * i / 60 * 0.955 for i in range(61)]
outer = [(R * math.cos(t) ** 0.92, Z0 + H * math.sin(t)) for t in arcs]
inside = [((R - 0.03) * math.cos(t) ** 0.92, Z0 + (H - 0.03) * math.sin(t)) for t in reversed(arcs)]
lathe("pantalla", outer + inside + outer[:1], shade, seg=1200, wave=pleat, r=0.001)
lathe("borde", [(R - 0.05, Z0 - 0.045), (R + 0.04, Z0 - 0.045), (R + 0.04, Z0 + 0.03), (R - 0.05, Z0 + 0.03), (R - 0.05, Z0 - 0.045)], brass, seg=256, r=0.02)
lathe("tapa", [(0, Z0 + H - 0.09), (0.17, Z0 + H - 0.09), (0.21, Z0 + H - 0.03), (0.18, Z0 + H + 0.05), (0.06, Z0 + H + 0.09), (0, Z0 + H + 0.09)], brass, r=0.03)
lathe("luz", [(0, 2.19), (0.16, 2.19), (0.30, 2.36), (0.30, 2.52), (0.16, 2.68), (0, 2.70)], bulb, r=0.12)

arc = [(0.27 * math.cos(a), 0, Z0 + H + 0.08 + 0.36 * math.sin(a)) for a in (math.pi * i / 40 for i in range(41))]
hinge = [Vector((s * 0.27, 0, Z0 + H + 0.02)) for s in (1, -1)]
tube("asa", [hinge[0], *map(Vector, arc), hinge[1]], 0.045, red)
for k, h in enumerate(hinge):
    tube(f"bisagra{k}", [h + Vector((-0.10, 0, 0)), h + Vector((0.10, 0, 0))], 0.05, brass)

def wrap(x, z, d):
    r = 0.858
    return Vector(((r + d) * math.sin(x / r), -(r + d) * math.cos(x / r), 0.20 + z))
text("lumbrika", font, 0.27, cream, wrap, 0.003, 1.02)
circle = lambda cx, rx, rz, e: [(cx + rx * math.copysign(abs(math.cos(a)) ** e, math.cos(a)), rz * math.copysign(abs(math.sin(a)) ** e, math.sin(a))) for a in (2 * math.pi * i / 64 for i in range(64))]
pad("boton", circle(0.80, 0.045, 0.045, 1), wrap, brass, 0.03)
area((-4.5, -4.5, 4), (0, 0, 1.4), (1.4, 4), 170, "#FFF6EA")
area((4.5, 3, 3), (0, 0, 1.5), (1.0, 4), 260)
shoot(out, (0, 0, 1.70), 3.95, res, samples, world=0.5, lens=55, cam_z=1.25, exposure=0.45)
