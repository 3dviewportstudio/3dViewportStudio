import math, sys
from kit import *

out, font, res, samples = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
reset()
steel = mat("acero", "#D9DEE4", 0.2, metal=1.0)
cream = mat("tapa", "#FFF2DC", 0.38, coat=0.25)
blue = mat("azul_liso", "#2456E0", 0.36, coat=0.4, bump=(220, 0.10))
amarillo = mat("amarillo", "#FFC02E", 0.35, coat=0.4)
white = mat("blanco", "#FFFFFF", 0.4)
cork = mat("corcho", "#C99762", 0.85, bump=(38, 0.8))

# Pintura en dos tonos con la union en forma de ola.
paint = mat("pintura", "#2456E0", 0.36, coat=0.4, bump=(220, 0.10))
nt, p = paint.node_tree, paint.node_tree.nodes["Principled BSDF"]
N, Lk = nt.nodes.new, nt.links.new
co, sep = N("ShaderNodeTexCoord"), N("ShaderNodeSeparateXYZ"); Lk(co.outputs["Object"], sep.inputs[0])
def op(kind, a, b=None):
    n = N("ShaderNodeMath"); n.operation = kind
    for i, v in enumerate((a, b)):
        if v is None: continue
        if isinstance(v, (int, float)): n.inputs[i].default_value = v
        else: Lk(v, n.inputs[i])
    return n.outputs[0]
ang = op("ARCTAN2", sep.outputs[1], sep.outputs[0])
wave = op("ADD", op("MULTIPLY", op("SINE", op("ADD", op("MULTIPLY", ang, 3), 0.9)), 0.14), 1.12)
def layer(offset, below, color):
    m = N("ShaderNodeMix"); m.data_type = "RGBA"
    Lk(op("LESS_THAN", sep.outputs[2], op("ADD", wave, offset)), m.inputs[0])
    if isinstance(below, tuple): m.inputs[6].default_value = below
    else: Lk(below, m.inputs[6])
    m.inputs[7].default_value = rgb(color)
    return m.outputs[2]
c = layer(0.0, rgb("#2456E0"), "#FFF2DC")
c = layer(-0.10, c, "#6FB1FF")
Lk(c, p.inputs["Base Color"])

rad = lambda z: 0.86 + 0.20 * (z / 2.75)
body = [(0, 0.32), (rad(0.32), 0.32)] + [(rad(z), z) for z in (0.32 + 2.43 * i / 20 for i in range(1, 21))] + [(rad(2.75) - 0.05, 2.80), (0, 2.80)]
lathe("cuerpo", body, paint, r=0.03)
lathe("corcho", [(0, 0), (rad(0) - 0.05, 0), (rad(0) - 0.01, 0.05), (rad(0.3) - 0.005, 0.30), (0, 0.33)], cork, r=0.05)
lathe("aro", [(0, 2.77), (1.055, 2.77), (1.065, 2.88), (0, 2.88)], steel, r=0.015)
grip = lambda a, r, z: r + (0.012 * math.cos(a * 60) if r > 1.05 and 2.96 < z < 3.16 else 0)
lathe("tapa", [(0, 2.885), (1.09, 2.885), (1.115, 2.93), (1.115, 3.19), (1.06, 3.26), (0.93, 3.27), (0.90, 3.22), (0, 3.22)], cream, seg=720, wave=grip, r=0.035)

# Pestaña deslizante y boquilla.
def slab(name, x, y, z, sx, sy, sz, m, bev):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z))
    ob = bpy.context.object; ob.name = name; ob.scale = (sx, sy, sz)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = ob.modifiers.new("b", "BEVEL"); b.width, b.segments = bev, 8
    ob.data.materials.append(m); ob.data.polygons.foreach_set("use_smooth", [True] * len(ob.data.polygons))
slab("carril", 0, -0.18, 3.235, 0.62, 1.25, 0.05, steel, 0.02)
slab("pestana", 0, -0.30, 3.31, 0.50, 0.62, 0.13, amarillo, 0.055)
slab("pestana2", 0, -0.42, 3.40, 0.40, 0.12, 0.09, amarillo, 0.035)

# Asa en forma de D, de una pieza.
h = smooth([(0.88, 0, 2.36), (1.22, 0, 2.42), (1.62, 0, 2.30), (1.76, 0, 1.90), (1.70, 0, 1.38), (1.44, 0, 0.98), (1.12, 0, 0.88), (0.84, 0, 0.92)], 16)
tube("asa", h, 0, blue, flat=(0.34, 0.20), across=(0, 1, 0))

def place(x, z, d):
    zz = 1.92 + z; r = rad(zz) + d
    a = x / rad(1.92) - math.radians(12)
    return Vector((r * math.sin(a), -r * math.cos(a), zz))
text("tazuro", font, 0.50, white, place, 0.014, 1.02)

area((-5, -4.5, 5), (0, 0, 1.6), (2.6, 5), 420, "#FFFFFF")
area((5, -3, 3), (0, 0, 1.6), (0.8, 5), 260, "#FFFFFF")
area((3, 4.5, 4), (0, 0, 1.8), (2, 4), 330, "#FFD9C9")
shoot(out, (0.30, 0, 1.70), 4.0, res, samples, yaw=-14, pitch=13, world=0.45, lens=70)
