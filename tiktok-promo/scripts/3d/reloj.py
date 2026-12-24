"""Reloj de pulsera de agujas de la marca inventada Agujalia.

Uso: TEXTURAS=<carpeta> python scripts/3d/reloj.py salida.png fuente.ttf [resolucion] [muestras]
Fuente: Fredoka (OFL), peso 600, con los contornos unidos.
Diseño propio: las horas son rayos que crecen de la 1 a la 12, el centro es un sol y la corona va a las 2.
"""
import sys
from kit import *

out, font = sys.argv[1], sys.argv[2]
res = int(sys.argv[3]) if len(sys.argv) > 3 else 1400
samples = int(sys.argv[4]) if len(sys.argv) > 4 else 160
reset()

CORREAS = {"coral": "#E23A24", "lila": "#8E63E0", "sol": "#F59A00", "menta": "#1FA886"}
CZ = 1.75  # altura del centro de la esfera
acero = mat("acero", "#D9D3D6", 0.17, 1.0)
cepillado = mat("cepillado", "#CFC8CC", 0.34, 1.0)
esfera = mat("esfera", "#2C1144", 0.42, 0.25, coat=0.6)
aro_m = mat("aro_dentro", "#2A113F", 0.5, 0.1)
luz = mat("luz", "#FFF3DC", 0.45, emit=("#7CFFC8", 0.0))
sol = mat("sol", "#F58200", 0.4, coat=0.2, emit=("#FFC940", 0.0))
goma = mat("goma", CORREAS["coral"], 0.52, sheen=0.15, bump=(60, 0.05))
negro = mat("bajo", "#22102F", 0.6)

D = math.radians


def front(ob):
    """Pasa una pieza torneada (eje Z) a mirar hacia la cámara (-Y), centrada en la esfera."""
    for v in ob.data.vertices:
        x, y, z = v.co
        v.co = (x, -z, y + CZ)
    ob.data.update()
    return ob


# Caja: canto redondeado, sin bisel giratorio ni tornillos.
R = 1.16
front(lathe("caja", [(0, -0.30), (0.86, -0.30), (1.04, -0.20), (R, -0.02), (R, 0.10), (1.10, 0.22), (1.00, 0.25), (0.97, 0.12), (0, 0.12)], acero, seg=256, r=0.09))
front(lathe("esfera", [(0, 0.118), (0.965, 0.118), (0.965, 0.135), (0, 0.135)], esfera, seg=256, r=0.004))
# Rampa interior, inclinada hacia el centro.
ramp = [(0.972, 0.13), (0.985, 0.225), (0.965, 0.228), (0.895, 0.137)]
vs, fs, seg = [], [], 256
for i in range(seg):
    a = 2 * math.pi * i / seg
    vs += [(r * math.cos(a), r * math.sin(a), z) for r, z in ramp]
for i in range(seg):
    n = (i + 1) % seg
    fs += [(i * 4 + k, i * 4 + (k + 1) % 4, n * 4 + (k + 1) % 4, n * 4 + k) for k in range(4)]
rampa = front(mesh("rampa", vs, fs, aro_m))
rampa.data.set_sharp_from_angle(angle=D(35))


def face(a, r, d):
    """Punto de la esfera: ángulo de reloj en grados (0 = las 12), radio y altura."""
    return Vector((r * math.sin(D(a)), -d, CZ + r * math.cos(D(a))))


# Horas: rayos que crecen de la 1 a la 12.
for h in range(1, 13):
    a, L = h * 30, 0.085 + 0.0185 * h
    tube(f"hora{h}", [face(a, 0.85, 0.147), face(a, 0.85 - L / 2, 0.147), face(a, 0.85 - L, 0.147)], 0, luz, flat=(0.066, 0.028), normal=(0, -1, 0))
for m_ in range(60):
    if m_ % 5:
        tube(f"min{m_}", [face(m_ * 6, 0.853, 0.140), face(m_ * 6, 0.838, 0.140), face(m_ * 6, 0.823, 0.140)], 0, cepillado, flat=(0.012, 0.012), normal=(0, -1, 0))

text("agujalia", font, 0.165, luz, lambda x, z, d: Vector((x, -0.1355 - d, CZ - 0.34 + z)), 0.006, 1.03)

# Agujas: cada una cuelga de su propio eje para poder girarla.
ejes = {}


def aguja(nombre, d, piezas):
    e = bpy.data.objects.new("eje_" + nombre, None)
    e.location = (0, 0, CZ)
    bpy.context.scene.collection.objects.link(e)
    for k, (r0, r1, w, th, m) in enumerate(piezas):
        ob = tube(f"{nombre}{k}", [(0, -d - 0.004 * k, r0), (0, -d - 0.004 * k, (r0 + r1) / 2), (0, -d - 0.004 * k, r1)], 0, m, flat=(w, th), normal=(0, -1, 0))
        ob.parent = e
    ejes[nombre] = e
    return e


aguja("horas", 0.165, [(-0.10, 0.46, 0.115, 0.022, acero), (0.17, 0.43, 0.066, 0.022, luz)])
aguja("minutos", 0.193, [(-0.12, 0.76, 0.085, 0.020, acero), (0.17, 0.73, 0.044, 0.020, luz)])
# El segundero es un sol con un rayo largo.
seg_e = aguja("segundos", 0.222, [(0.0, 0.80, 0.020, 0.014, sol)])
n, sv, sf = 12 * 16, [], []
for z in (0.214, 0.238):
    for i in range(n):
        a = 2 * math.pi * i / n
        r = 0.112 + 0.022 * math.cos(12 * a)
        sv.append((r * math.sin(a), -z, r * math.cos(a)))
sv += [(0, -0.214, 0), (0, -0.244, 0)]
for i in range(n):
    j = (i + 1) % n
    sf += [(i, j, n + j, n + i), (j, i, 2 * n), (n + i, n + j, 2 * n + 1)]
ob = mesh("segundos_sol", sv, sf, sol)
ob.data.set_sharp_from_angle(angle=D(40))
ob.parent = seg_e


def hora(h, s=None):
    """Pone las agujas en la hora h (con decimales). s = segundos."""
    ejes["horas"].rotation_euler.y = D(h * 30)
    ejes["minutos"].rotation_euler.y = D(h * 360)
    ejes["segundos"].rotation_euler.y = D((s if s is not None else 17) * 6)


hora(10 + 9 / 60)

# Cristal casi plano: capa fina que solo deja brillos.
cristal = mat("cristal", "#FFFFFF", 0.02, trans=1.0)
p = cristal.node_tree.nodes["Principled BSDF"]
p.inputs["IOR"].default_value = 1.12
g = front(lathe("cristal", [(0, 0.262), (0.985, 0.255), (0.985, 0.272), (0.85, 0.292), (0, 0.300)], cristal, seg=256, r=0.01))
g.visible_shadow = False

# Corona a las 2, con estrías.
ca = 60
dirc = Vector((math.sin(D(ca)), 0, math.cos(D(ca))))
lat = Vector((math.cos(D(ca)), 0, -math.sin(D(ca))))
co = lathe("corona", [(0, 0), (0.115, 0), (0.115, 0.15), (0.09, 0.175), (0, 0.18)], cepillado, seg=360, r=0.02,
           wave=lambda a, r, z: r + (0.006 * math.cos(a * 24) if r > 0.10 and 0.02 < z < 0.15 else 0))
cu = lathe("corona_eje", [(0, -0.10), (0.06, -0.10), (0.06, 0.02), (0, 0.02)], acero, r=0.01)
for o_ in (co, cu):
    for v in o_.data.vertices:
        x, y, z = v.co
        v.co = Vector((0, -0.04, CZ)) + dirc * (R + 0.015 + z) + lat * x + Vector((0, 1, 0)) * y
    o_.data.update()

# Correa: dos mitades que salen de debajo de la caja y se cierran por detrás.
AN = 1.06
bucle = lambda t: Vector((0, 1.13 - 1.21 * math.cos(t), CZ + 1.92 * math.copysign(abs(math.sin(t)) ** 0.82, math.sin(t))))


def media(nombre, t0, t1, w0, w1, extra=0.0):
    n_ = 72
    pts = [bucle(t0 + (t1 - t0) * i / (n_ - 1)) for i in range(n_)]
    if extra:  # la punta pasa por fuera de la otra mitad
        c = Vector((0, 1.13, CZ))
        for i, q in enumerate(pts):
            k = min(max((i / (n_ - 1) - 0.80) / 0.12, 0), 1)
            pts[i] = q + (q - c).normalized() * extra * k * k * (3 - 2 * k)
    ws = [w0 + (w1 - w0) * min(i / (n_ * 0.75), 1) for i in range(n_)]
    return tube(nombre, pts, 0, goma, flat=(w0, 0.115), across=(1, 0, 0), widths=ws)


arriba = [media("correa_a", 0.42, 3.36, AN, 0.84, 0.13)]
abajo = [media("correa_b", -0.42, -2.86, AN, 0.84)]


def canal(nombre, t0, t1):
    """Nervio en relieve a lo largo de la correa."""
    c = Vector((0, 1.13, CZ))
    pts = [bucle(t0 + (t1 - t0) * i / 40) for i in range(41)]
    pts = [q + (q - c).normalized() * 0.064 for q in pts]
    return tube(nombre, pts, 0, goma, flat=(0.30, 0.022), across=(1, 0, 0))


arriba.append(canal("canal_a", 0.66, 2.35))
abajo.append(canal("canal_b", -0.66, -2.2))


def enganche(nombre, s):
    """Pieza de metal que une la correa con la caja; el botón es el del cambio rápido."""
    z = CZ + s * 1.085
    piezas = [tube(nombre, [(-AN / 2 + 0.05, 0.02, z), (0, 0.02, z), (AN / 2 - 0.05, 0.02, z)], 0, cepillado, flat=(0.24, 0.22), across=(0, 0, 1))]
    return piezas


tope_a, tope_b = enganche("enganche_a", 1), enganche("enganche_b", -1)

# Hebilla de lengüeta, por detrás.
bt = -2.72
bc, bn = bucle(bt), (bucle(bt) - Vector((0, 1.13, CZ))).normalized()
btan = (bucle(bt - 0.01) - bucle(bt + 0.01)).normalized()
loop = []
for i in range(64):
    a = 2 * math.pi * i / 64
    sx, sz = (math.copysign(abs(f(a)) ** 0.5, f(a)) for f in (math.cos, math.sin))
    loop.append(bc + Vector((0.53 * sx, 0, 0)) + btan * 0.17 * sz + bn * 0.17)
abajo.append(tube("hebilla", loop, 0.042, acero, closed=True))

FUERA = 0.95


def soltar(k):
    """k = 0 puesta, 1 suelta: cada mitad se aleja de la caja."""
    for o_ in arriba:
        o_.location = (0, 0.25 * k, FUERA * k)
    for o_ in abajo:
        o_.location = (0, 0.25 * k, -FUERA * k)


def color(nombre):
    goma.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = rgb(CORREAS[nombre])


focos = [area((-4.2, -4.5, 5.2), (0, 0, CZ), (1.8, 4.5), 330), area((4.6, -1.5, 3.4), (0, 0, CZ), (1.0, 5), 170), area((0, -5, -2.5), (0, 0, CZ), (4, 1.2), 60)]
shoot(out, (0, 0.2, CZ), 4.5, res, samples, yaw=0, pitch=5, world=0.75, exposure=0.35, lens=70)
