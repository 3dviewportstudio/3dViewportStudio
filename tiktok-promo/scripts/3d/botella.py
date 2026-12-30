import math, sys
from kit import *

out, font, res, samples = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
reset()
steel = mat("acero", "#C9CCD0", 0.22, metal=1.0, bump=(60, 0.03))
steel.node_tree.nodes["Principled BSDF"].inputs["Anisotropic"].default_value = 0.7
teal = mat("pintura", "#0A6A70", 0.42, coat=0.12, bump=(105, 0.5))  # pintura en polvo
coral = mat("tapon", "#FF5A36", 0.36, coat=0.2, bump=(260, 0.04))
mint = mat("correa", "#A9EBDD", 0.55, bump=(260, 0.05))
etched = mat("grabado", "#E4E6E8", 0.36, metal=0.85, bump=(200, 0.12))
rubber = mat("junta", "#17282B", 0.6)

# Cuerpo: abajo, cuatro ondas de acero visto para agarrarla; arriba, pintura lisa para el nombre.
BASE, ONDAS, HOMBRO, CUELLO = 0.16, 1.62, 3.02, 3.62
def rad(z):
    if z <= ONDAS:
        t = (z - BASE) / (ONDAS - BASE)
        return 0.90 - 0.055 * (0.5 - 0.5 * math.cos(2 * math.pi * 4 * t)) * min(1, 6 * (1 - t) + 0.35)
    if z <= HOMBRO: return 0.90
    t = (z - HOMBRO) / (CUELLO - HOMBRO)
    return 0.50 + 0.40 * math.cos(t * math.pi / 2) ** 0.8
n = 150
pts = [(rad(BASE + (CUELLO - 0.04 - BASE) * i / n), BASE + (CUELLO - 0.04 - BASE) * i / n) for i in range(n + 1)]
UNION = 1.66  # donde acaba el acero visto y empieza la pintura
lathe("ondas", [(0, BASE), (0.86, BASE)] + [p for p in pts[1:] if p[1] < UNION] + [(0.90, UNION), (0, UNION)], steel, seg=256)
lathe("cuerpo", [(0, UNION - 0.02), (0.898, UNION - 0.02), (0.908, UNION)] + [(r + 0.008, z) for r, z in pts if z > UNION + 0.02] + [(0.47, CUELLO - 0.04), (0.47, CUELLO - 1.6), (0, CUELLO - 1.6)], teal, seg=256)
lathe("base", [(0, 0), (0.74, 0), (0.84, 0.05), (0.875, 0.12), (0.875, BASE + 0.02), (0, BASE + 0.02)], coral, seg=256, r=0.02)
# Boca abierta con rosca: solo se ve cuando el tapon sube.
lathe("cuello", [(0, CUELLO - 1.58), (0.46, CUELLO - 1.58), (0.46, CUELLO - 0.10), (0.535, CUELLO - 0.10), (0.535, CUELLO + 0.12), (0.45, CUELLO + 0.12), (0.45, CUELLO + 0.50), (0.39, CUELLO + 0.50), (0.39, CUELLO - 1.50), (0, CUELLO - 1.50)], steel, seg=256, r=0.012)
tube("rosca", [(0.452 * math.cos(a), 0.452 * math.sin(a), CUELLO + 0.20 + 0.10 * a / (2 * math.pi)) for a in (2 * math.pi * i / 72 for i in range(160))], 0.026, steel)
lathe("junta", [(0, CUELLO + 0.12), (0.525, CUELLO + 0.12), (0.525, CUELLO + 0.15), (0, CUELLO + 0.15)], rubber, seg=256, r=0.006)
# Tapon redondo, con estrias en la falda para enroscarlo.
grip = lambda a, r, z: r + (0.016 * math.cos(a * 28) if r > 0.55 and CUELLO + 0.17 < z < CUELLO + 0.36 else 0)
Z = CUELLO + 0.145
ball = [(0.60 * math.cos(a), Z + 0.42 + 0.50 * math.sin(a)) for a in (math.radians(-12 + 102 * i / 40) for i in range(40))]
lathe("tapon", [(0, Z), (0.56, Z), (0.59, Z + 0.05), (0.595, Z + 0.24)] + ball + [(0, Z + 0.92)], coral, seg=896, wave=grip)
# Correa de silicona: nace en el collar y cae por un lado.
tube("collar", [(0.557 * math.cos(a), 0.557 * math.sin(a), CUELLO + 0.03) for a in (2 * math.pi * i / 128 for i in range(128))], 0, mint, closed=True, flat=(0.11, 0.05), across=(0, 0, 1))
# Es un aro ovalado que sale del collar, por encima del hombro.
h = [(1.03 - 0.47 * math.cos(a) + 0.12 * math.sin(a), 0, CUELLO - 0.23 + 0.27 * math.cos(a) + 0.21 * math.sin(a)) for a in (2 * math.pi * i / 96 for i in range(96))]
tube("correa", h, 0, mint, closed=True, flat=(0.17, 0.06), across=(0, 1, 0))

def place(x, z, d):
    zz = 2.30 + z; a = x / 0.90; r = 0.908 + d
    return Vector((r * math.sin(a), -r * math.cos(a), zz))
text("sorbalia", font, 0.47, etched, place, 0.002, 1.02)

area((-4.5, -4, 5.0), (0, 0, 2.2), (1.4, 5.5), 330)
area((4.5, 3, 4.5), (0, 0, 2.3), (1.0, 5.5), 360)
shoot(out, (0.12, 0, 2.32), 5.1, res, samples, yaw=-12, pitch=9, world=0.8, exposure=0.35, lens=75)
