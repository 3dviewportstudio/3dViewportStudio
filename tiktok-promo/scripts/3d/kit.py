"""Piezas comunes para modelar y fotografiar productos inventados con Blender (pip install bpy)."""
import math
import os
import bpy
import bmesh  # despues de bpy: lo aporta ese paquete
from mathutils import Vector
from mathutils.bvhtree import BVHTree


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def rgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c) + (1,)


def mat(name, color, rough=0.5, metal=0.0, coat=0.0, sheen=0.0, bump=None, emit=None, trans=0.0):
    """bump = (escala, fuerza) de una textura de ruido."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt, p = m.node_tree, m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = rgb(color)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    p.inputs["Coat Weight"].default_value = coat
    p.inputs["Coat Roughness"].default_value = 0.08
    p.inputs["Sheen Weight"].default_value = sheen
    p.inputs["Transmission Weight"].default_value = trans
    if emit:
        p.inputs["Emission Color"].default_value = rgb(emit[0])
        p.inputs["Emission Strength"].default_value = emit[1]
    if bump:
        tex, co, b = nt.nodes.new("ShaderNodeTexNoise"), nt.nodes.new("ShaderNodeTexCoord"), nt.nodes.new("ShaderNodeBump")
        tex.inputs["Scale"].default_value, b.inputs["Strength"].default_value = bump
        tex.inputs["Detail"].default_value = 4
        b.inputs["Distance"].default_value = 0.02
        nt.links.new(co.outputs["Object"], tex.inputs["Vector"])
        nt.links.new(tex.outputs["Fac"], b.inputs["Height"])
        nt.links.new(b.outputs["Normal"], p.inputs["Normal"])
    return m


TEX = os.environ.get("TEXTURAS", "texturas")


def real(name, asset, color, scale, bump=0.3, rough=(0.0, 1.0), detail=0.8, sheen=0.0, coat=0.0, over=None):
    """Material con textura fotografiada, teñida de `color`. scale = repeticiones por unidad.

    rough = (suma, factor) sobre la rugosidad de la foto. over = arrugas suaves (escala, fuerza).
    """
    m = mat(name, color, 0.7, sheen=sheen, coat=coat, bump=over)
    nt, p = m.node_tree, m.node_tree.nodes["Principled BSDF"]
    N, L = nt.nodes.new, nt.links.new
    co, mp = N("ShaderNodeTexCoord"), N("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (scale,) * 3
    L(co.outputs["Object"], mp.inputs[0])

    def photo(kind):
        t = N("ShaderNodeTexImage")
        t.image = bpy.data.images.load(os.path.join(TEX, f"{asset}-{kind}.jpg"), check_existing=True)
        t.image.colorspace_settings.name = "sRGB" if kind == "diff" else "Non-Color"
        t.projection, t.projection_blend = "BOX", 0.25
        L(mp.outputs[0], t.inputs[0])
        return t

    def op(kind, a, b):
        n = N("ShaderNodeMath")
        n.operation, n.inputs[1].default_value = kind, b
        L(a, n.inputs[0])
        return n.outputs[0]

    d = photo("diff")
    px = d.image.copy()
    px.scale(16, 16)
    v = list(px.pixels)
    mean = sum((0.2126 * v[i] + 0.7152 * v[i + 1] + 0.0722 * v[i + 2]) for i in range(0, len(v), 4)) / (len(v) / 4)
    mean = mean if mean <= 0.04 else ((mean + 0.055) / 1.055) ** 2.4
    bw = N("ShaderNodeRGBToBW")
    L(d.outputs[0], bw.inputs[0])
    shade = op("POWER", op("DIVIDE", bw.outputs[0], max(mean, 1e-3)), detail)
    mul = N("ShaderNodeVectorMath")
    mul.operation = "SCALE"
    mul.inputs[0].default_value = rgb(color)[:3]
    L(shade, mul.inputs["Scale"])
    # Zonas algo mas claras y mas oscuras, como en un tejido usado.
    big, span = N("ShaderNodeTexNoise"), N("ShaderNodeMapRange")
    big.inputs["Scale"].default_value, big.inputs["Detail"].default_value = 1.8, 6
    span.inputs["From Min"].default_value, span.inputs["From Max"].default_value = 0.3, 0.7
    span.inputs["To Min"].default_value, span.inputs["To Max"].default_value = 0.82, 1.14
    L(co.outputs["Object"], big.inputs["Vector"])
    L(big.outputs[0], span.inputs["Value"])
    worn = N("ShaderNodeVectorMath")
    worn.operation = "SCALE"
    L(mul.outputs[0], worn.inputs[0])
    L(span.outputs[0], worn.inputs["Scale"])
    L(worn.outputs[0], p.inputs["Base Color"])
    L(op("ADD", op("MULTIPLY", photo("rough").outputs[0], rough[1]), rough[0]), p.inputs["Roughness"])
    b = N("ShaderNodeBump")
    b.inputs["Strength"].default_value, b.inputs["Distance"].default_value = bump, 0.02
    L(photo("disp").outputs[0], b.inputs["Height"])
    if p.inputs["Normal"].is_linked:
        L(p.inputs["Normal"].links[0].from_socket, b.inputs["Normal"])
    L(b.outputs[0], p.inputs["Normal"])
    return m


def mesh(name, verts, faces, material, smooth=True, solid=0.0):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    me.materials.append(material)
    if smooth:
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    if solid:
        mod = ob.modifiers.new("s", "SOLIDIFY")
        mod.thickness = solid
        mod.offset = -1
    return ob


def fillet(profile, r=0.04, n=6):
    """Redondea las esquinas de un perfil (radio, z)."""
    out = [profile[0]]
    for a, b, c in zip(profile, profile[1:], profile[2:]):
        a, b, c = Vector(a), Vector(b), Vector(c)
        k = min(r, (a - b).length * 0.45, (c - b).length * 0.45)
        p, q = b + (a - b).normalized() * k, b + (c - b).normalized() * k
        out += [tuple(p.lerp(b, t).lerp(b.lerp(q, t), t)) for t in (i / n for i in range(n + 1))]
    return out + [profile[-1]]


def lathe(name, profile, material, seg=192, wave=None, r=0.04, solid=0.0):
    """Pieza torneada. wave(angulo, radio, z) devuelve el radio final."""
    pts = fillet(profile, r)
    verts, faces = [], []
    for rad, z in pts:
        for i in range(seg):
            a = 2 * math.pi * i / seg
            k = wave(a, rad, z) if wave else rad
            verts.append((k * math.cos(a), k * math.sin(a), z))
    for j in range(len(pts) - 1):
        for i in range(seg):
            n = (i + 1) % seg
            faces.append((j * seg + i, j * seg + n, (j + 1) * seg + n, (j + 1) * seg + i))
    return mesh(name, verts, faces, material, solid=solid)


def tube(name, points, radius, material, closed=False, flat=None, normal=None, across=None, widths=None):
    """Tubo o cinta (flat=(ancho, grosor)) sin torsiones y con puntas redondeadas.

    normal: hacia donde mira la cara ancha. across: direccion del ancho.
    widths: ancho en cada punto, si no es constante.
    """
    P = [Vector(p) for p in points]
    n = len(P)
    tan = [((P[(i + 1) % n] - P[i - 1]) if closed else (P[min(i + 1, n - 1)] - P[max(i - 1, 0)])).normalized() for i in range(n)]
    if normal is None and across is None:
        across = min((Vector(a) for a in ((1, 0, 0), (0, 1, 0), (0, 0, 1))), key=lambda a: max(abs(a.dot(t)) for t in tan))
    th = flat[1] if flat else 2 * radius
    e = (0.35, 0.6) if flat else (1, 1)
    seg = 40 if flat else 20
    se = lambda v, k: math.copysign(abs(v) ** k, v)
    sec = [(se(math.cos(a), e[0]), se(math.sin(a), e[1])) for a in (2 * math.pi * i / seg for i in range(seg))]
    rings = []
    def ring(c, t, shrink=0.0, i=0):
        w = widths[i] if widths else flat[0] if flat else 2 * radius
        if across is not None:
            b = (Vector(across) - t * t.dot(Vector(across))).normalized(); m = t.cross(b)
        else:
            m = (Vector(normal) - t * t.dot(Vector(normal))).normalized(); b = m.cross(t)
        rings.append([c + b * (w / 2 - shrink) * x + m * (th / 2 - shrink) * y for x, y in sec])
    cap = [] if closed else [math.pi / 2 * k / 6 for k in range(1, 6)]
    for a in reversed(cap):
        ring(P[0] - tan[0] * th / 2 * math.sin(a), tan[0], th / 2 * (1 - math.cos(a)), 0)
    for i, (c, t) in enumerate(zip(P, tan)):
        ring(c, t, 0.0, i)
    for a in cap:
        ring(P[-1] + tan[-1] * th / 2 * math.sin(a), tan[-1], th / 2 * (1 - math.cos(a)), -1)
    verts = [v for r in rings for v in r]
    m = len(rings)
    faces = [(j * seg + i, j * seg + (i + 1) % seg, (j + 1) % m * seg + (i + 1) % seg, (j + 1) % m * seg + i) for j in range(m if closed else m - 1) for i in range(seg)]
    if not closed:
        for j in (0, m - 1):
            verts.append(sum(rings[j], Vector()) / seg)
            faces += [(j * seg + i, j * seg + (i + 1) % seg, len(verts) - 1) for i in range(seg)]
    return mesh(name, verts, faces, material)


def smooth(points, n=24, closed=False):
    """Curva suave (Catmull-Rom) que pasa por los puntos."""
    P = [Vector(p) for p in points]
    P = [P[-1], *P, P[0], P[1]] if closed else [P[0] * 2 - P[1], *P, P[-1] * 2 - P[-2]]
    out = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]
        for k in range(n):
            t = k / n
            out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out if closed else out + [P[-2]]


def even(points, step):
    """Puntos repartidos cada `step` a lo largo de la curva, con su direccion."""
    out, left = [], 0.0
    for a, b in zip(points, points[1:]):
        d, L = b - a, (b - a).length
        while left < L:
            out.append((a + d * (left / L), d.normalized()))
            left += step
        left -= L
    return out


def stitches(name, points, material, length=0.06, gap=0.045, radius=0.009):
    for i, (p, d) in enumerate(even(points, length + gap)):
        tube(f"{name}_{i}", [p, p + d * length / 2, p + d * length], radius, material)


def pad(name, outline, place, material, thick, bevel=0.012):
    """Pieza plana acolchada (etiqueta, parche) que sigue una superficie."""
    n = len(outline)
    cx, cz = sum(p[0] for p in outline) / n, sum(p[1] for p in outline) / n
    layers = [(k, 0.0) for k in (0, 0.25, 0.5, 0.75, 1)] + [(1, thick - bevel), (1 - bevel * 0.6, thick - bevel * 0.3), (1 - bevel * 2, thick)] + [(k, thick) for k in (0.75, 0.5, 0.25, 0)]
    verts = [place(cx + (x - cx) * k, cz + (z - cz) * k, o) for k, o in layers for x, z in outline]
    faces = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(layers) - 1) for i in range(n)]
    return mesh(name, verts, faces, material)


def strip(name, left, right, place, material, thick):
    """Parche entre dos bordes con el mismo numero de puntos (la luna)."""
    n = len(left)
    verts = [place(x, z, o) for o in (0, thick) for side in (left, right) for x, z in side]
    a, b, c, d = 0, n, 2 * n, 3 * n
    faces = []
    for i in range(n - 1):
        faces += [(a + i, a + i + 1, b + i + 1, b + i), (c + i, d + i, d + i + 1, c + i + 1), (a + i, c + i, c + i + 1, a + i + 1), (b + i, b + i + 1, d + i + 1, d + i)]
    ob = mesh(name, verts, faces, material)
    ob.data.set_sharp_from_angle(angle=math.radians(40))
    return ob


def check():
    """Limpia todas las mallas y falla si alguna queda abierta, degenerada o se cruza consigo misma."""
    bad, total = [], 0
    for ob in [o for o in bpy.context.scene.objects if o.type == "MESH"]:
        bm = bmesh.new()
        bm.from_mesh(ob.data)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
        bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=1e-6)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        if bm.calc_volume(signed=True) < 0:
            bmesh.ops.reverse_faces(bm, faces=bm.faces)
        bm.to_mesh(ob.data)
        ob.data.update()
        opened = sum(not e.is_manifold for e in bm.edges)
        loose = sum(not v.link_faces for v in bm.verts)
        flat = sum(f.calc_area() < 1e-10 for f in bm.faces)
        bmesh.ops.triangulate(bm, faces=bm.faces)
        bm.faces.ensure_lookup_table()
        vs = [{v.index for v in f.verts} for f in bm.faces]
        tree = BVHTree.FromBMesh(bm, epsilon=0.0)
        cross = sum(1 for a, b in tree.overlap(tree) if a < b and not vs[a] & vs[b])
        total += len(bm.faces)
        if opened or loose or flat or cross:
            bad.append(f"{ob.name}: abiertas={opened} sueltos={loose} caras_nulas={flat} cruces={cross}")
        bm.free()
    print(f"MALLAS: {total} triangulos, {len(bad)} piezas con fallos")
    for b in bad:
        print("  FALLO", b)
    return not bad


def text(word, font, size, material, place, depth=0.02, spacing=1.0):
    """Texto en relieve pegado a una superficie: place(x, z, fuera) devuelve el punto.

    La fuente no debe tener contornos solapados, o el relleno sale con pinchos.
    """
    cu = bpy.data.curves.new(word, "FONT")
    cu.body, cu.size, cu.align_x, cu.align_y = word, size, "CENTER", "CENTER"
    cu.font = bpy.data.fonts.load(font)
    cu.extrude, cu.space_character, cu.resolution_u = depth / 2, spacing, 10
    ob = bpy.data.objects.new(word, cu)
    bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(ob)
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    # Mas puntos por dentro: asi las letras siguen la curva en vez de hundirse.
    for _ in range(5):
        bmesh.ops.triangulate(bm, faces=bm.faces)
        long_edges = [e for e in bm.edges if e.calc_length() > size * 0.12]
        if not long_edges:
            break
        bmesh.ops.subdivide_edges(bm, edges=long_edges, cuts=1)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    for v in bm.verts:
        v.co = place(v.co.x, v.co.y, v.co.z + depth / 2)
    bm.to_mesh(me)
    bm.free()
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me.set_sharp_from_angle(angle=math.radians(40))
    me.materials.clear()
    me.materials.append(material)
    ob = bpy.data.objects.new(word, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def area(loc, target, size, power, color="#ffffff", spread=None):
    li = bpy.data.lights.new("a", "AREA")
    li.shape, li.size, li.size_y = "RECTANGLE", *size
    li.energy, li.color = power, rgb(color)[:3]
    ob = bpy.data.objects.new("a", li)
    ob.location = loc
    ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    ob.visible_camera = False
    bpy.context.scene.collection.objects.link(ob)
    return ob


def shoot(out, center, height, res=1400, samples=160, yaw=0, pitch=9, world=0.5, exposure=0.0, lens=90, cam_z=None, frames=0, update=None, border=None):
    """Foto con fondo transparente. height = alto que entra en el cuadro."""
    ok = check()
    if not ok and samples > 60:
        raise SystemExit("Hay mallas con fallos: no se hace la foto final")
    sc = bpy.context.scene
    cam = bpy.data.cameras.new("c")
    cam.lens = lens
    ob = bpy.data.objects.new("c", cam)
    dist = height / 2 / math.tan(cam.angle / 2)
    y, p = math.radians(yaw), math.radians(pitch)
    c = Vector(center)
    ob.location = c + dist * Vector((math.sin(y) * math.cos(p), -math.cos(y) * math.cos(p), math.sin(p)))
    ob.rotation_euler = (c - ob.location).to_track_quat("-Z", "Y").to_euler()
    if cam_z is not None:  # camara nivelada: verticales rectas
        ob.location = c + dist * Vector((math.sin(y), -math.cos(y), 0))
        ob.location.z = cam_z
        ob.rotation_euler = (math.pi / 2, 0, y)
        cam.shift_y = (c.z - cam_z) / height
    sc.collection.objects.link(ob)
    sc.camera = ob
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    env = w.node_tree.nodes.new("ShaderNodeTexEnvironment")
    env.image = bpy.data.images.load(os.path.join(TEX, "studio.hdr"))
    w.node_tree.links.new(env.outputs[0], w.node_tree.nodes["Background"].inputs[0])
    w.node_tree.nodes["Background"].inputs[1].default_value = world
    sc.world = w
    sc.render.engine = "CYCLES"
    sc.cycles.sample_clamp_indirect = 6
    sc.cycles.samples, sc.cycles.use_denoising, sc.cycles.device = samples, True, "CPU"
    sc.render.film_transparent = True
    sc.render.resolution_x = sc.render.resolution_y = res
    sc.render.image_settings.file_format, sc.render.image_settings.color_mode = "PNG", "RGBA"
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"
    sc.view_settings.exposure = exposure
    sc.render.filepath = out
    bpy.ops.render.render(write_still=True)
    if not frames:
        return
    if border:  # solo se repite el trozo que se mueve: (x0, x1, y0, y1) de 0 a 1 desde abajo
        r = sc.render
        r.use_border, r.use_crop_to_border = True, False
        r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = border
    sc.cycles.samples = max(samples // 2, 16)
    sc.render.use_persistent_data = True
    # Secuencia: update(0..1) mueve las piezas y se revisan las mallas en cada foto.
    for i in range(frames):
        update(i / (frames - 1))
        if not check():
            raise SystemExit(f"Hay mallas con fallos en la foto {i}")
        sc.render.filepath = out.replace(".png", f"-{i:02d}.png")
        bpy.ops.render.render(write_still=True)
