import math, sys
from kit import *

out, font, res, samples = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
reset()
steel = mat("acero", "#C9CCD0", 0.24, metal=1.0, bump=(60, 0.03))
steel.node_tree.nodes["Principled BSDF"].inputs["Anisotropic"].default_value = 0.7
cream = mat("tapa", "#E6DCC6", 0.42, bump=(260, 0.05))
POLVO = (105, 0.55)  # grano fino de la pintura en polvo
blue = mat("azul_liso", "#16357F", 0.47, coat=0.08, bump=POLVO)
amarillo = mat("amarillo", "#E0A126", 0.4, bump=(260, 0.05))
etched = mat("grabado", "#E4E6E8", 0.38, metal=0.85, bump=(200, 0.12))  # logo grabado a laser: se ve el acero
rubber = mat("junta", "#202226", 0.6)
cork = real("corcho", "cork", "#B9824C", 0.8, bump=0.6, rough=(0.1, 0.9))

# Pintura en dos tonos con la union en forma de ola.
paint = mat("pintura", "#16357F", 0.47, coat=0.08, bump=POLVO)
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
c = layer(0.0, rgb("#16357F"), "#E6DCC6")
c = layer(-0.045, c, "#7FA3C4")
Lk(c, p.inputs["Base Color"])

rad = lambda z: 0.86 + 0.20 * (z / 2.75)
body = [(0, 0.32), (rad(0.32), 0.32)] + [(rad(z), z) for z in (0.32 + 2.43 * i / 20 for i in range(1, 21))] + [(rad(2.75) - 0.05, 2.80), (0, 2.80)]
lathe("cuerpo", body, paint, r=0.03)
lathe("corcho", [(0, 0), (rad(0) - 0.05, 0), (rad(0) - 0.01, 0.05), (rad(0.3) - 0.005, 0.30), (0, 0.33)], cork, r=0.05)
lathe("aro", [(0, 2.70), (1.046, 2.70), (1.062, 2.87), (0, 2.87)], steel, seg=256, r=0.012)
lathe("junta", [(0, 2.868), (1.045, 2.868), (1.045, 2.90), (0, 2.90)], rubber, seg=256, r=0.006)
grip = lambda a, r, z: r + (0.007 * math.cos(a * 96) if r > 1.07 and 2.95 < z < 3.07 else 0)
lathe("tapa", [(0, 2.898), (1.065, 2.898), (1.088, 2.92), (1.092, 3.09), (1.05, 3.135), (0.985, 3.14), (0.965, 3.09), (0, 3.085)], cream, seg=960, wave=grip, r=0.018)

def slab(name, x, y, z, sx, sy, sz, m, bev):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z))
    ob = bpy.context.object; ob.name = name; ob.scale = (sx, sy, sz)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = ob.modifiers.new("b", "BEVEL"); b.width, b.segments = bev, 8
    ob.data.materials.append(m); ob.data.polygons.foreach_set("use_smooth", [True] * len(ob.data.polygons))
# Pieza deslizante con su carril y estrias para el dedo.
slab("puente", 0, -0.28, 3.10, 0.56, 1.02, 0.09, cream, 0.035)
slab("carril", 0, -0.28, 3.145, 0.36, 0.86, 0.016, rubber, 0.006)
slab("pestana", 0, -0.34, 3.175, 0.33, 0.44, 0.065, amarillo, 0.024)
for k in range(4):
    slab(f"estria{k}", 0, -0.44 + 0.055 * k, 3.21, 0.22, 0.020, 0.018, amarillo, 0.007)

# Asa en forma de D, de una pieza.
h = smooth([(0.88, 0, 2.36), (1.22, 0, 2.42), (1.62, 0, 2.30), (1.76, 0, 1.90), (1.70, 0, 1.38), (1.44, 0, 0.98), (1.12, 0, 0.88), (0.84, 0, 0.92)], 16)
tube("asa", h, 0, blue, flat=(0.27, 0.15), across=(0, 1, 0), widths=[0.25 + 0.16 * math.exp(-min(i, len(h) - 1 - i) / 7) for i in range(len(h))])

def place(x, z, d):
    zz = 1.92 + z; r = rad(zz) + d
    a = x / rad(1.92) - math.radians(12)
    return Vector((r * math.sin(a), -r * math.cos(a), zz))
text("tazuro", font, 0.46, etched, place, 0.002, 1.02)

area((-4.5, -4, 4.5), (0, 0, 1.6), (1.6, 5), 330)
area((4.5, 3, 4), (0, 0, 1.8), (1.0, 5), 330)
shoot(out, (0.30, 0, 1.62), 3.85, res, samples, yaw=-14, pitch=13, world=0.8, exposure=0.4, lens=70)
