import math, sys
from kit import *

out, font, res, samples = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
reset()


def glass(name, color, ior, trapped=(0.62, 0.55, 0.53)):
    m = mat(name, color, 0.0, trans=1.0)
    nt, N = m.node_tree, m.node_tree.nodes.new
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["IOR"].default_value = ior
    # La luz que se queda rebotando dentro del cristal saldria negra: tras 4 rebotes toma un tono claro.
    out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    path, deep, glow, both = N("ShaderNodeLightPath"), N("ShaderNodeMath"), N("ShaderNodeEmission"), N("ShaderNodeMixShader")
    deep.operation, deep.inputs[1].default_value, glow.inputs[0].default_value = "GREATER_THAN", 4, (*trapped, 1)
    nt.links.new(path.outputs["Ray Depth"], deep.inputs[0])
    for a, b in ((deep.outputs[0], both.inputs[0]), (bsdf.outputs[0], both.inputs[1]), (glow.outputs[0], both.inputs[2]), (both.outputs[0], out.inputs[0])):
        nt.links.new(a, b)
    return m


# Indices relativos: el hueco y el liquido van dentro de un bloque macizo de cristal.
crystal = glass("cristal", "#FFF4F1", 1.48)
hollow = glass("hueco", "#FFFFFF", 1 / 1.48)
juice = glass("perfume", "#FA5F74", 1.36 / 1.48, (0.45, 0.03, 0.05))
gold = mat("oro", "#E3B071", 0.2, metal=1.0, bump=(60, 0.02))
letters = mat("letras", "#FFF6EC", 0.35, coat=0.3)  # esmalte claro
dark = mat("sombra", "#2A0B20", 0.5)

# Tapon: una luna creciente que cambia de fase al girar.
moon = mat("luna", "#FFE7D6", 0.3, coat=0.5)
nt, p = moon.node_tree, moon.node_tree.nodes["Principled BSDF"]
N, Lk = nt.nodes.new, nt.links.new
co, mix, lit = N("ShaderNodeTexCoord"), N("ShaderNodeMix"), N("ShaderNodeMath")
mix.data_type, lit.operation = "RGBA", "SUBTRACT"
for i, (way, edge) in enumerate((((-0.24, -0.93, 0.27), 0.42), ((0.10, -0.93, 0.40), 0.47))):  # disco claro menos disco oscuro
    dot, more = N("ShaderNodeVectorMath"), N("ShaderNodeMath")
    dot.operation, more.operation, more.inputs[1].default_value = "DOT_PRODUCT", "GREATER_THAN", edge
    dot.inputs[1].default_value = Vector(way).normalized()
    Lk(co.outputs["Object"], dot.inputs[0]); Lk(dot.outputs["Value"], more.inputs[0]); Lk(more.outputs[0], lit.inputs[i])
lit.use_clamp = True
Lk(lit.outputs[0], mix.inputs[0])
mix.inputs[7].default_value, mix.inputs[6].default_value = rgb("#FFE3CF"), rgb("#5A1240")
Lk(mix.outputs[2], p.inputs["Base Color"])

# Tres cantos rodados de cristal, uno encima de otro: (altura del centro, medio alto, radio).
STONES = [(0.56, 0.56, 1.16), (1.42, 0.46, 1.00), (2.14, 0.38, 0.80)]
TOP = 2.52


def rad(z):
    """Radio del frasco: la piedra que mas sobresale a esa altura, con las juntas suavizadas."""
    k, s = 26.0, 0.0
    for c, h, r in STONES:
        t = min(abs(z - c) / h, 1.0)
        s += math.exp(k * r * (1 - t ** 2.6) ** (1 / 2.6))
    return math.log(s) / k


def pebble(a, r, z):
    """Cada canto es un poco ovalado y mira hacia otro lado."""
    turn = 0.35 + 1.5 * z
    return r * (1 + 0.022 * math.cos(2 * a + turn))


def stone_profile(z0, z1, inset, n=90):
    return [(max(rad(z) - inset, 0.05), z) for z in (z0 + (z1 - z0) * i / n for i in range(n + 1))]


outer = stone_profile(0.045, TOP - 0.03, 0.0)
lathe("frasco", [(0, 0.0), (0.62, 0.0)] + outer + [(0.44, TOP + 0.02), (0.40, TOP + 0.17), (0, TOP + 0.17)], crystal, seg=256, wave=pebble, r=0.02)

LOW, HIGH = 0.36, 2.44  # suelo grueso: el cristal pesa


def fill(level):
    """Perfume hasta `level` (0 a 1) y aire encima."""
    for ob in [o for o in bpy.context.scene.objects if o.name.startswith(("liquido", "aire"))]:
        bpy.data.objects.remove(ob)
    z = LOW + (HIGH - LOW) * level
    inner = lambda a, b: stone_profile(a, b, 0.17, 70)
    # El borde sube un poco por la pared, como un liquido de verdad.
    low, high = inner(LOW, z), inner(z + 0.012, HIGH)
    lathe("liquido", [(0, LOW)] + low + [(0, z)], juice, seg=192, wave=pebble, r=0.03)
    lathe("aire", [(0, z + 0.012)] + high + [(0, HIGH)], hollow, seg=192, wave=pebble, r=0.03)


fill(0.80)

# Cuello, pulverizador y tapon.
lathe("cuello", [(0, TOP + 0.10), (0.46, TOP + 0.10), (0.46, TOP + 0.26), (0, TOP + 0.26)], gold, r=0.02)
lathe("boca", [(0, TOP + 0.262), (0.27, TOP + 0.262), (0.27, TOP + 0.268), (0, TOP + 0.268)], dark, r=0.002)
P0 = TOP + 0.272
lathe("bomba_base", [(0, P0), (0.37, P0), (0.37, P0 + 0.12), (0.17, P0 + 0.16), (0.17, P0 + 0.30), (0, P0 + 0.30)], gold, r=0.025)
lathe("pulsador", [(0, P0 + 0.29), (0.115, P0 + 0.29), (0.115, P0 + 0.38), (0.25, P0 + 0.385), (0.25, P0 + 0.70), (0, P0 + 0.70)], gold, r=0.035)
tube("pulsador_boquilla", [(-0.225, -0.06, P0 + 0.56), (-0.29, -0.077, P0 + 0.56)], 0.05, dark)
tube("bomba_tubo", [(0, 0, 0.50), (0, 0, P0 - 0.02)], 0.035, gold)
CAP_R, CAP_Z = 0.70, P0 + 0.66
ball = [(CAP_R * math.sin(t), CAP_R * -math.cos(t)) for t in (math.radians(38 + (180 - 38) * i / 60) for i in range(61))]
lathe("tapon", [(0, ball[0][1])] + ball[:-1] + [(0, CAP_R)], moon, seg=256, r=0.02)
bpy.data.objects["tapon"].location.z = CAP_Z
lathe("tapon_aro", [(0, P0 + 0.04), (0.475, P0 + 0.04), (0.475, P0 + 0.13), (0, P0 + 0.13)], gold, r=0.02)


def place(x, z, d):
    zz = 0.72 + z
    a = x / 1.16 + math.radians(photo_yaw)
    ang = a - math.pi / 2
    r = pebble(ang, rad(zz), zz) + d
    return Vector((r * math.cos(ang), r * math.sin(ang), zz))


photo_yaw = -8
text("perfumbra", font, 0.43, letters, place, 0.014, 1.02)

area((-4.5, -4, 4.5), (0, 0, 1.6), (1.6, 5), 330)
area((4.5, 3, 4), (0, 0, 1.8), (1.0, 5), 420, "#FFE0D0")
shoot(out, (0, 0, 1.96), 4.75, res, samples, yaw=-8, pitch=9, world=0.9, exposure=0.4, lens=70)
