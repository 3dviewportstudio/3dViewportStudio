"""Secuencias 3D para la plantilla MotionPromo: giros, vaivén y planos de detalle de los productos de scripts/3d.

No cambia los modelos: ejecuta su script y sustituye la foto final por una cámara animada.
Uso: TEXTURAS=<carpeta> python scripts/motion/giro.py <lampara|taza|mochila|gafas> <fuente.ttf> <carpeta de salida> [secuencia...]
Fuente: Fredoka (OFL), peso 500 para lampara y mochila y 600 para taza y gafas, con los contornos unidos.
Salta las imágenes ya hechas. Después, scripts/motion/empaquetar.py las pasa a public/motion/.
"""
import math
import os
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "3d"))
sys.dont_write_bytecode = True
import kit  # noqa: E402
from kit import bpy, Vector, rgb  # noqa: E402

name, font, out = sys.argv[1], sys.argv[2], Path(sys.argv[3]).resolve()
wanted = sys.argv[4:]
RES, SAMPLES = int(os.environ.get("RES", 900)), int(os.environ.get("MUESTRAS", 16))
photo = {}
kit.shoot = lambda out, center, height, res=0, samples=0, **k: photo.update(center=center, height=height, **k)

sys.argv = [name + ".py", "", font, str(RES), str(SAMPLES)]
ns = {"__name__": "producto"}
exec(compile((HERE.parent / "3d" / f"{name}.py").read_text(), name, "exec"), ns)

sc = bpy.context.scene
smooth = lambda t: t * t * (3 - 2 * t)
clamp = lambda t: min(max(t, 0), 1)

# Todo el producto cuelga de un punto que gira; cámara y luces no se mueven.
pivot = bpy.data.objects.new("giro", None)
pivot.location = (photo["center"][0], photo["center"][1], 0)
sc.collection.objects.link(pivot)
bpy.context.view_layer.update()


def hang():
    for ob in sc.objects:
        if ob.type == "MESH" and ob.parent is None:
            ob.parent = pivot
            ob.matrix_parent_inverse = pivot.matrix_world.inverted() if not pivot.rotation_euler.z else ob.matrix_parent_inverse


hang()
cam = bpy.data.cameras.new("c")
cam.lens = photo.get("lens", 90)
cob = bpy.data.objects.new("c", cam)
sc.collection.objects.link(cob)
sc.camera = cob
w = bpy.data.worlds.new("w")
w.use_nodes = True
env = w.node_tree.nodes.new("ShaderNodeTexEnvironment")
env.image = bpy.data.images.load(os.path.join(kit.TEX, "studio.hdr"))
w.node_tree.links.new(env.outputs[0], w.node_tree.nodes["Background"].inputs[0])
w.node_tree.nodes["Background"].inputs[1].default_value = photo.get("world", 0.5)
sc.world = w
r = sc.render
r.engine = "CYCLES"
cy = sc.cycles
cy.sample_clamp_indirect, cy.samples, cy.use_denoising, cy.device = 6, SAMPLES, True, "CPU"
cy.use_adaptive_sampling, cy.adaptive_threshold = True, 0.05
r.film_transparent, r.use_persistent_data = True, True
r.resolution_x = r.resolution_y = RES
r.image_settings.file_format, r.image_settings.color_mode = "PNG", "RGBA"
r.motion_blur_shutter = 0.5
sc.view_settings.view_transform = "AgX"
sc.view_settings.look = "AgX - Medium High Contrast"
sc.view_settings.exposure = photo.get("exposure", 0)


def aim(center=None, height=None, pitch=None):
    """La misma cámara que la foto, con centro, alto y altura de mirada a elegir."""
    c, h = Vector(center or photo["center"]), height or photo["height"]
    dist, y = h / 2 / math.tan(cam.angle / 2), math.radians(photo.get("yaw", 0))
    cam_z = photo.get("cam_z")
    if cam_z is not None and pitch is None:
        cob.location = c + dist * Vector((math.sin(y), -math.cos(y), 0))
        cob.location.z = cam_z
        cob.rotation_euler = (math.pi / 2, 0, y)
        cam.shift_y = (c.z - cam_z) / h
        return
    p = math.radians(photo.get("pitch", 9) if pitch is None else pitch)
    cob.location = c + dist * Vector((math.sin(y) * math.cos(p), -math.cos(y) * math.cos(p), math.sin(p)))
    cob.rotation_euler = (c - cob.location).to_track_quat("-Z", "Y").to_euler()


def shot(seq, i, turn=lambda t: 0.0, blur=False):
    """turn(i) = grados de giro en el fotograma i."""
    target = out / name / f"{seq}-{i:03d}.png"
    if target.exists():
        return
    pivot.animation_data_clear()
    if blur:
        for k in (-1, 0, 1):
            pivot.rotation_euler.z = math.radians(turn(i + k))
            pivot.keyframe_insert("rotation_euler", index=2, frame=10 + k)
        for layer in pivot.animation_data.action.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    for curve in bag.fcurves:
                        for key in curve.keyframe_points:
                            key.interpolation = "LINEAR"
    else:
        pivot.rotation_euler.z = math.radians(turn(i))
    r.use_motion_blur = blur
    sc.frame_set(10)
    r.filepath = str(target)
    bpy.ops.render.render(write_still=True)
    print("HECHO", target.name, flush=True)


def spin(seq, n, curve, turns=360):
    aim()
    f = lambda i: -turns * (1 - curve(clamp(i / (n - 1))))
    for i in range(n):
        shot(seq, i, f, True)


def vaiven():
    """Medio ciclo de un vaivén de 90 fotogramas (la otra mitad es la misma al revés). El 22 o 23 es casi la foto."""
    aim()
    for i in range(46):
        shot("vaiven", i, lambda k: -24 * math.cos(2 * math.pi * k / 90))


SEQ = {"vaiven": vaiven}
if name == "lampara":
    opal = ns["opal"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
    led = ns["led"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]

    def luces():
        aim()
        full, dot = opal.default_value, led.default_value
        for i, (a, b) in enumerate(((0, 0), (0.22, 1), (0.52, 1), (1, 1))):
            opal.default_value, led.default_value = full * a, dot * b
            shot("luces", i)
        opal.default_value, led.default_value = full, dot

    SEQ["luces"] = luces
    SEQ["giro"] = lambda: spin("giro", 46, lambda t: smooth(t))
if name == "taza":
    knob = [o for o in sc.objects if o.name.startswith(("pestana", "estria"))]
    base = [o.location.y for o in knob]

    def slide(k):
        for o, y in zip(knob, base):
            o.location.y = y + 0.24 * k

    def tapa():
        def cam_at(k):
            k = smooth(clamp(k))
            aim((0.30 - 0.24 * k, 0, 1.62 + 1.12 * k), 3.85 - 1.15 * k, 13 + 33 * k)
        for i in range(15):  # sube
            cam_at(i / 14); slide(smooth(clamp(i / 10))); shot("tapa", i)
        for i in range(15, 20):  # cierra
            slide(1 - (i - 14) / 5); shot("tapa", i)
        for i in range(20, 30):  # baja
            slide(0); cam_at(1 - (i - 19) / 10); shot("tapa", i)

    SEQ["tapa"] = tapa
    SEQ["giro"] = lambda: spin("giro", 40, lambda t: 1 - (1 - t) ** 3)
if name == "mochila":
    def bolsillo():
        path = ns["flat2"]([(-0.62, 1.27), (-0.32, 1.235), (0, 1.225), (0.32, 1.235), (0.62, 1.27)])
        for i in range(28):
            if (out / name / f"bolsillo-{i:03d}.png").exists():
                continue
            k, o = smooth(clamp(i / 13)), smooth(clamp((i - 9) / 16))
            aim((0, 0, 1.70 - 0.52 * k), 3.92 - 1.42 * k, 9 + 7 * k)
            for ob in [ob for ob in sc.objects if ob.name.startswith("bolsillo_z")]:
                bpy.data.objects.remove(ob)
            p, d = ns["zipper"]("bolsillo_z", path, ns["pocket"], 0.03 + 0.92 * o)
            ns["puller"]("bolsillo_z", p, d, 0.15 - 0.5 * math.sin(math.pi * o))
            pivot.animation_data_clear()
            pivot.rotation_euler.z = 0
            bpy.context.view_layer.update()
            hang()
            shot("bolsillo", i)

    SEQ["bolsillo"] = bolsillo
    SEQ["giro"] = lambda: spin("giro", 40, lambda t: 1 - (1 - t) ** 3)

if name == "gafas":
    # De lado asoman las patillas: todo el giro va en un cuadro más ancho que la foto (AIR en Gafurria.tsx).
    photo["height"] = 5.25

    def frente():
        """De frente y sin cristales ni patillas: por los huecos se ve el otro mundo."""
        hidden = [o for o in sc.objects if o.type == "MESH" and not o.name.startswith(("montura", "rayo"))]
        for o in hidden:
            o.hide_render = True
        yaw, lens, size = photo["yaw"], cam.lens, r.resolution_x
        photo["yaw"], cam.lens, cam.clip_end = 0, 400, 1000
        r.resolution_x = r.resolution_y = size * 2
        aim((0, 0, 0.1), 3.7, 0)
        shot("frente", 0)
        photo["yaw"], cam.lens = yaw, lens
        r.resolution_x = r.resolution_y = size
        for o in hidden:
            o.hide_render = False

    def tuerce():
        """La montura se retuerce como un trapo: de -1 a 1 en 17 imágenes (la 8 está recta)."""
        import numpy as np
        yaw = photo["yaw"]
        photo["yaw"] = -16
        aim((0, 0.6, 0.08), 4.9, 16)
        obs = [o for o in sc.objects if o.type == "MESH"]
        rest = []
        for o in obs:
            v = np.empty(len(o.data.vertices) * 3)
            o.data.vertices.foreach_get("co", v)
            rest.append(v.reshape(-1, 3))
        for i in range(17):
            for o, v in zip(obs, rest):
                a = math.radians(27) * (i - 8) / 8 * v[:, 0]
                y, z = v[:, 1], v[:, 2] - 0.08
                q = np.stack([v[:, 0] * (1 - 0.04 * a * a), y * np.cos(a) - z * np.sin(a), y * np.sin(a) + z * np.cos(a) + 0.08], 1)
                o.data.vertices.foreach_set("co", q.ravel())
                o.data.update()
            shot("tuerce", i)
        for o, v in zip(obs, rest):
            o.data.vertices.foreach_set("co", v.ravel())
            o.data.update()
        photo["yaw"] = yaw

    def flota():
        """Medio balanceo sobre el agua, vistas desde arriba."""
        aim(None, None, 34)
        for i in range(24):
            shot("flota", i, lambda k: 24 - 13 * math.cos(math.pi * k / 23))

    SEQ.update(frente=frente, tuerce=tuerce, flota=flota)
    SEQ["giro"] = lambda: spin("giro", 40, lambda t: 1 - (1 - t) ** 3)

if "prueba" in wanted:  # una imagen suelta de cada secuencia, para mirar antes de lanzar todo
    real_shot, keep = shot, {"giro": 8, "vaiven": 45, "tapa": 19, "bolsillo": 27, "luces": 0, "frente": 0, "tuerce": 16, "flota": 0}
    globals()["shot"] = lambda seq, i, *a: real_shot(seq, i, *a) if i == keep[seq] else None
    wanted = list(SEQ)
for seq in wanted or SEQ:
    SEQ[seq]()
