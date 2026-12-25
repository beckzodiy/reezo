"""What the world is built of: simple bodies, walls with arches, domes, minarets, houses, trees and water.

x is to the right on the screen, y away from the one who looks, and z up. One unit is about a twelfth of the width of a
phone. `at()` moves and turns everything that is made inside of it."""

import math
import os
import random
import tempfile
from contextlib import contextmanager

import bpy  # has to be the first one of Blender
import bmesh
from mathutils import Matrix, Vector, noise

import textures

FOLDER = os.path.join(tempfile.gettempdir(), "qooduq-city")

# ─── Colours ───

PLAIN = {
    "brick": "#dcb07b",
    "brick_dark": "#c4935c",
    "sand": "#ead3a4",
    "mudbrick": "#d6b083",
    "plaster": "#f7efdf",
    "white": "#fbf8f1",
    "wood": "#a8673a",
    "wood_dark": "#7a4627",
    "clay": "#c9764c",
    "roof": "#d98a5b",
    "turquoise": "#1ba7b5",
    "turquoise_light": "#58c7cf",
    "cobalt": "#1f58a8",
    "gold": "#eeb03f",
    "leaf": "#6fa04c",
    "leaf_dark": "#4b8048",
    "leaf_light": "#93b95b",
    "poplar": "#5f924c",
    "juniper": "#3f7356",
    "blossom": "#f6b9c4",
    "apricot": "#f4a04a",
    "red": "#d8483f",
    "pink": "#ef7f9a",
    "yellow": "#f7cf4d",
    "stone": "#cfc6b6",
    "stone_dark": "#a79f92",
    "rock": "#b59c86",
    "snow": "#fbfdff",
    "steel": "#dfe6ea",
    "rust": "#b4633d",
    "dark": "#3e4a50",
    "glass": "#6fb6d6",
    "cotton": "#fffdf7",
    "melon": "#f0c04a",
    "felt": "#f4ead6",
    "slate": "#8b8076",
    "mirror": "#c4e4f1",
    "camel": "#d9a566",
}
SHINY = {"turquoise": 0.38, "turquoise_light": 0.38, "cobalt": 0.38, "gold": 0.35, "glass": 0.2, "steel": 0.45, "snow": 0.6, "mirror": 0.06}
_materials = {}


def _linear(color):
    out = []
    for i in (1, 3, 5):
        c = int(color[i : i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (*out, 1.0)


def _new(name):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    return material, material.node_tree.nodes, material.node_tree.links


def mat(name, scale=1.0, tint=None):
    """A colour from the list, or a pattern. `scale` is how many units one repetition of the pattern has"""
    key = (name, scale, tint)
    if key in _materials:
        return _materials[key]
    material, nodes, links = _new(f"{name} {scale}")
    body = nodes["Principled BSDF"]
    body.inputs["Specular IOR Level"].default_value = 0.35
    if name in PLAIN or name.startswith("#"):
        body.inputs["Base Color"].default_value = _linear(PLAIN.get(name, name))
        body.inputs["Roughness"].default_value = SHINY.get(name, 0.85)
    else:
        picture = nodes.new("ShaderNodeTexImage")
        picture.image = textures.get(name, FOLDER)
        size = nodes.new("ShaderNodeVectorMath")
        size.operation = "SCALE"
        size.inputs["Scale"].default_value = 1 / scale
        place = nodes.new("ShaderNodeUVMap")
        links.new(place.outputs["UV"], size.inputs[0])
        links.new(size.outputs["Vector"], picture.inputs["Vector"])
        links.new(picture.outputs["Color"], body.inputs["Base Color"])
        body.inputs["Roughness"].default_value = 0.85 if name in ("mud", "paving", "ikat", "suzani") or name.startswith("atlas") else 0.5
    _materials[key] = material
    return material


def lamp(base="glass", power=6.0, color="#ffc56b"):
    """Looks like `base` by day and shines at night"""
    key = ("lamp", base, power, color)
    if key not in _materials:
        material, nodes, _ = _new("lamp")
        body = nodes["Principled BSDF"]
        body.inputs["Base Color"].default_value = _linear(PLAIN.get(base, base))
        body.inputs["Roughness"].default_value = SHINY.get(base, 0.85)
        body.inputs["Emission Color"].default_value = _linear(color)
        body.inputs["Emission Strength"].default_value = power
        _materials[key] = material
    return _materials[key]


# ─── Where things are made ───

_stack = [Matrix.Identity(4)]
_home = None  # the collection of the region that is being built


def begin(collection, matrix=None):
    global _home
    _home = collection
    _stack[:] = [matrix or Matrix.Identity(4)]


@contextmanager
def at(x=0.0, y=0.0, z=0.0, turn=0.0, size=1.0):
    _stack.append(_stack[-1] @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(turn), 4, "Z") @ Matrix.Scale(size, 4))
    yield
    _stack.pop()


_meshes = {}


def _put(mesh, material, x=0.0, y=0.0, z=0.0, turn=0.0, scale=(1, 1, 1), tilt=(0, 0)):
    thing = bpy.data.objects.new("thing", mesh)
    if material is not None:
        if not mesh.materials:
            mesh.materials.append(None)
        thing.material_slots[0].link = "OBJECT"
        thing.material_slots[0].material = mat(material) if isinstance(material, str) else material
        if thing.material_slots[0].material.name.startswith("lamp"):
            thing.lightgroup = "lamps"
    thing.matrix_world = (
        _stack[-1]
        @ Matrix.Translation((x, y, z))
        @ Matrix.Rotation(math.radians(turn), 4, "Z")
        @ Matrix.Rotation(math.radians(tilt[0]), 4, "X")
        @ Matrix.Rotation(math.radians(tilt[1]), 4, "Y")
        @ Matrix.Diagonal((*scale, 1))
    )
    _home.objects.link(thing)
    return thing


def _mesh(key, make, smooth=False, tube=None):
    """Makes a mesh only once. `tube` is a radius: the pattern then runs around it"""
    if key in _meshes:
        return _meshes[key]
    b = bmesh.new()
    make(b)
    if smooth:
        for face in b.faces:
            face.smooth = True
    layer = b.loops.layers.uv.new("UVMap")
    for face in b.faces:
        n = face.normal
        for loop in face.loops:
            p = loop.vert.co
            if tube and abs(n.z) < 0.9:
                angle = math.atan2(p.y, p.x)
                middle = face.calc_center_median()
                around = math.atan2(middle.y, middle.x)
                if angle - around > math.pi:
                    angle -= 2 * math.pi
                elif around - angle > math.pi:
                    angle += 2 * math.pi
                loop[layer].uv = (angle * tube, p.z)
            elif abs(n.z) > max(abs(n.x), abs(n.y)):
                loop[layer].uv = (p.x, p.y)
            elif abs(n.x) > abs(n.y):
                loop[layer].uv = (p.y, p.z)
            else:
                loop[layer].uv = (p.x, p.z)
    mesh = bpy.data.meshes.new("mesh")
    b.to_mesh(mesh)
    b.free()
    _meshes[key] = mesh
    return mesh


# ─── Simple bodies. They stand on z ───


def box(w, d, h, x=0.0, y=0.0, z=0.0, m="brick", turn=0.0, soft=0.05, tilt=(0, 0)):
    soft = min(soft, w / 3, d / 3, h / 3)

    def make(b):
        bmesh.ops.create_cube(b, size=1)
        for v in b.verts:
            v.co = (v.co.x * w, v.co.y * d, (v.co.z + 0.5) * h)
        if soft > 0.004:
            bmesh.ops.bevel(b, geom=b.edges[:], offset=soft, segments=2, affect="EDGES", profile=0.6)

    return _put(_mesh(("box", w, d, h, soft), make), m, x, y, z, turn, tilt=tilt)


def cyl(r, h, x=0.0, y=0.0, z=0.0, m="brick", top=None, n=28, soft=0.03, tilt=(0, 0), turn=0.0):
    top = r if top is None else top

    def make(b):
        bmesh.ops.create_cone(b, cap_ends=True, segments=n, radius1=r, radius2=max(top, 0.0001), depth=h)
        for v in b.verts:
            v.co.z += h / 2
        if soft and top > soft * 2:
            rim = [e for e in b.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-5]
            bmesh.ops.bevel(b, geom=rim, offset=min(soft, h / 3), segments=2, affect="EDGES", profile=0.6)

    return _put(_mesh(("cyl", r, top, h, n, soft), make, n > 12, (r + top) / 2), m, x, y, z, turn, tilt=tilt)


def turned(profile, x=0.0, y=0.0, z=0.0, m="turquoise", n=48, ribs=0, depth=0.06, size=1.0):
    """Turned like on a potter's wheel. `profile` has radius and height from the bottom up"""

    def make(b):
        rings = []
        for r, h in profile:
            ring = []
            for i in range(n):
                a = 2 * math.pi * i / n
                bulge = 1 - depth * (1 - abs(math.sin(a * ribs / 2))) if ribs else 1
                ring.append(b.verts.new((math.cos(a) * r * bulge, math.sin(a) * r * bulge, h)))
            rings.append(ring)
        for low, high in zip(rings, rings[1:]):
            for i in range(n):
                b.faces.new((low[i], low[(i + 1) % n], high[(i + 1) % n], high[i]))
        b.faces.new(rings[-1])
        b.faces.new(rings[0][::-1])
        b.normal_update()

    r = max(p[0] for p in profile)
    return _put(_mesh(("turned", tuple(profile), n, ribs, depth), make, True, r), m, x, y, z, scale=(size,) * 3)


def ball(r, x=0.0, y=0.0, z=0.0, m="white", scale=(1, 1, 1), rough=0.0, seed=0, detail=3):
    """A ball, or something lumpy like the crown of a tree. z is its middle"""

    def make(b):
        bmesh.ops.create_icosphere(b, subdivisions=detail, radius=r)
        if rough:
            for v in b.verts:
                n = noise.noise(v.co / r * 1.7 + Vector((seed * 7.3, seed * 3.1, 0)))
                n += 0.45 * noise.noise(v.co / r * 4.2 + Vector((seed, 0, seed * 2.0)))
                v.co *= 1 + rough * n

    return _put(_mesh(("ball", r, rough, seed, detail), make, True), m, x, y, z, scale=scale)


def slab(points, h, z=0.0, m="sand", holes=(), soft=0.0):
    """A flat shape seen from above, with a height"""

    def make(b):
        _fill(b, points, holes, h, soft)

    return _put(_mesh(("slab", tuple(points), tuple(map(tuple, holes)), h, soft), make), m, z=z)


def wall(points, thick, x=0.0, y=0.0, z=0.0, m="brick", holes=(), turn=0.0, soft=0.03):
    """A flat shape that stands upright, with holes. Its front is at y"""

    def make(b):
        _fill(b, points, holes, thick, soft)
        for v in b.verts:
            v.co = (v.co.x, thick - v.co.z, v.co.y)
        bmesh.ops.recalc_face_normals(b, faces=b.faces)

    return _put(_mesh(("wall", tuple(points), tuple(map(tuple, holes)), thick, soft), make), m, x, y, z, turn)


def _fill(b, outline, holes, h, soft):
    """Curves of Blender know how to leave out holes"""
    curve = bpy.data.curves.new("shape", "CURVE")
    curve.dimensions = "2D"
    curve.fill_mode = "BOTH"
    curve.extrude = h / 2 - soft
    curve.bevel_depth = soft
    curve.bevel_resolution = 1
    curve.offset = -soft
    for line in (outline, *holes):
        spline = curve.splines.new("POLY")
        spline.points.add(len(line) - 1)
        for point, (px, py) in zip(spline.points, line):
            point.co = (px, py, 0, 1)
        spline.use_cyclic_u = True
    thing = bpy.data.objects.new("shape", curve)
    bpy.context.scene.collection.objects.link(thing)
    bpy.context.view_layer.update()
    mesh = bpy.data.meshes.new_from_object(thing.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    mesh.uv_layers.clear() if hasattr(mesh.uv_layers, "clear") else [mesh.uv_layers.remove(layer) for layer in list(mesh.uv_layers)]
    b.from_mesh(mesh)
    bmesh.ops.remove_doubles(b, verts=b.verts, dist=0.0004)
    for v in b.verts:
        v.co.z += h / 2
    bpy.data.objects.remove(thing)
    bpy.data.curves.remove(curve)
    bpy.data.meshes.remove(mesh)


# ─── Architecture ───


def arch(w, h, x=0.0, z=0.0, n=9, rise=0.62):
    """The outline of a pointed arch, as they are built in Uzbekistan. `h` is its whole height"""
    r = w / 2
    top = min(h * 0.75, r * 2 * rise)
    side = h - top
    left = []
    for i in range(n + 1):
        t = i / n
        # A quarter of a circle first, and then nearly straight to the point
        px = -r * math.cos(t * math.pi / 2) ** 0.82
        pz = side + top * (0.82 * math.sin(t * math.pi / 2) + 0.18 * t * t)
        left.append((px, pz))
    points = [(-r, 0.0), *left, *[(-px, pz) for px, pz in left[-2::-1]], (r, 0.0)]
    return [(round(x + px, 4), round(z + pz, 4)) for px, pz in points]


def rect(w, h, x=0.0, z=0.0):
    return [(x - w / 2, z), (x + w / 2, z), (x + w / 2, z + h), (x - w / 2, z + h)]


def niche(w, h, x=0.0, y=0.0, z=0.0, m="girih", door=True, deep=0.5):
    """The back of an arch, with a door"""
    box(w * 1.04, 0.06, h * 1.02, x, y + deep, z, m, soft=0)
    if door:
        frame = arch(w * 0.42, h * 0.5)
        wall(frame, 0.05, x, y + deep - 0.05, z, lamp("wood_dark", 2.0), soft=0)


def portal(w, h, d=1.0, m="brick", face="girih", edge="vines", inside="lattice", open_w=0.6, open_h=0.74, scale=1.1, door=True):
    """A peshtoq: the tall gate with a deep arch. Its front is at y = 0 and it goes back to d"""
    hole = arch(w * open_w, h * open_h)
    wall(rect(w, h), 0.16, 0, 0, 0, m, [hole])
    # The coloured frame is a little in front of the wall
    rim = w * 0.075
    outer, inner = rect(w - rim * 0.8, h - rim * 0.4), rect(w * open_w + rim * 1.6, h * open_h + rim * 0.9)
    if edge:
        wall(outer, 0.05, 0, -0.035, 0, mat(edge, scale * 0.8), [inner], soft=0.01)
    if face:
        wall(inner, 0.03, 0, -0.02, 0, mat(face, scale), [hole], soft=0)
    side = (w - w * open_w) / 2
    for s in (-1, 1):
        box(side, d - 0.17, h * open_h, s * (w - side) / 2, 0.15 + (d - 0.16) / 2, 0, m, soft=0)
    box(w, d - 0.16, h * (1 - open_h) - 0.01, 0, 0.15 + (d - 0.16) / 2, h * open_h, m, soft=0.03)
    niche(w * open_w, h * open_h, 0, 0.1, 0, mat(inside, scale), door, deep=d * 0.72)


def arcade(w, h, count, d=0.7, m="brick", back="plaster", trim="vines", gap=0.76, deep=0.32, glow=True):
    """A wall with a row of arches"""
    step = w / count
    holes = [arch(step * gap, h * 0.72, -w / 2 + step * (i + 0.5), 0.0) for i in range(count)]
    wall(rect(w, h), deep, 0, 0, 0, m, holes)
    box(w, d - deep, h, 0, deep + (d - deep) / 2, 0, m, soft=0.03)
    box(w * 0.99, 0.04, h * 0.74, 0, deep - 0.01, 0, lamp(back, 0.7) if glow else back, soft=0)
    if trim:
        box(w, 0.05, h * 0.12, 0, -0.01, h * 0.83, mat(trim, 0.7), soft=0.01)
    box(w * 1.01, d * 1.03, h * 0.05, 0, d / 2, h, m, soft=0.02)


DOME = [(1.0, 0.0), (1.045, 0.16), (1.06, 0.34), (1.03, 0.54), (0.95, 0.75), (0.82, 0.95), (0.64, 1.13), (0.43, 1.28), (0.22, 1.39), (0.07, 1.46), (0.02, 1.5)]
LOW_DOME = [(1.0, 0.0), (0.99, 0.12), (0.94, 0.3), (0.84, 0.48), (0.68, 0.65), (0.48, 0.78), (0.25, 0.87), (0.06, 0.92), (0.02, 0.93)]


def dome(r, x=0.0, y=0.0, z=0.0, m="turquoise", ribs=0, drum=0.0, drum_m="girih", low=False, spike=True):
    """`drum` is the height of the round wall under it"""
    if drum:
        cyl(r * 0.96, drum, x, y, z, mat(drum_m, r) if drum_m not in PLAIN else drum_m, n=48)
        cyl(r * 1.03, drum * 0.12, x, y, z + drum * 0.94, "cobalt" if drum_m not in PLAIN else drum_m, n=48)
    shape = LOW_DOME if low else DOME
    turned(shape, x, y, z + drum, m, 96 if ribs else 48, ribs, 0.1, r)
    if spike:
        top = z + drum + shape[-1][1] * r
        cyl(r * 0.03, r * 0.34, x, y, top - 0.04, "gold", n=8, soft=0)
        ball(r * 0.075, x, y, top + r * 0.1, "gold", detail=2)


def minaret(h, r, x=0.0, y=0.0, z=0.0, m="brick", bands=("bricks", "lattice_brick", "bricks"), top="dome", cap="turquoise"):
    """Gets thinner towards the top. `bands` are the patterns around it"""
    thin = r * 0.68
    cyl(r * 1.18, h * 0.05, x, y, z, m, n=32)
    cyl(r, h, x, y, z, m, top=thin, n=32)
    for i, pattern in enumerate(bands):
        a = 0.16 + i * 0.72 / max(1, len(bands))
        low = r + (thin - r) * a
        high = r + (thin - r) * (a + 0.5 / len(bands))
        cyl(low * 1.025, h * 0.5 / len(bands), x, y, z + h * a, mat(pattern, 0.8), top=high * 1.025, n=32, soft=0.01)
    if top == "lantern":  # a gallery with arches and a flat cone
        turned([(thin, 0), (thin * 1.45, h * 0.05), (thin * 1.45, h * 0.06)], x, y, z + h, m, 32)
        cyl(thin * 0.8, h * 0.1, x, y, z + h * 1.06, lamp("wood_dark", 3.0), n=24)
        for i in range(10):
            a = i * math.pi / 5
            cyl(thin * 0.13, h * 0.1, x + math.cos(a) * thin * 1.15, y + math.sin(a) * thin * 1.15, z + h * 1.06, m, n=8, soft=0)
        turned([(thin * 1.4, 0), (thin * 1.45, h * 0.025), (thin * 0.7, h * 0.07), (thin * 0.12, h * 0.11), (0.01, h * 0.13)], x, y, z + h * 1.155, m, 32)
    elif top == "dome":
        turned([(thin, 0), (thin * 1.35, h * 0.035), (thin * 1.35, h * 0.05)], x, y, z + h, m, 32)
        cyl(thin * 0.75, h * 0.07, x, y, z + h * 1.05, lamp("wood_dark", 3.0), n=24)
        for i in range(8):
            a = i * math.pi / 4
            cyl(thin * 0.12, h * 0.07, x + math.cos(a) * thin, y + math.sin(a) * thin, z + h * 1.05, m, n=8, soft=0)
        cyl(thin * 1.2, h * 0.015, x, y, z + h * 1.12, m, n=32)
        dome(thin * 1.02, x, y, z + h * 1.135, cap)


def battlements(w, x=0.0, y=0.0, z=0.0, m="mudbrick", step=0.42, d=0.22, h=0.3):
    for i in range(int(w / step)):
        box(step * 0.58, d, h, x - w / 2 + step * (i + 0.5), y, z, m, soft=0.05)


def house(w=2.2, d=1.8, h=1.3, m="plaster", door="turquoise", ayvan=True, roof="brick", hipped=False):
    """A house of a mahalla, with a flat roof and a veranda on carved wooden columns"""
    box(w, d, h, 0, 0, 0, m, soft=0.06)
    box(w * 1.06, d * 1.06, 0.1, 0, 0, h, roof, soft=0.03)
    if hipped:  # the tin roofs of the newer houses
        _roof(w * 1.12, d * 1.16, h * 0.42, h + 0.08, roof)
    front = -d / 2
    shine = lamp()
    if ayvan:
        deep = d * 0.42
        box(w * 0.66, deep, 0.08, w * 0.17, front - deep / 2, h * 0.94, "wood", soft=0.02)
        box(w * 0.66, deep, 0.12, w * 0.17, front - deep / 2, 0, "brick_dark", soft=0.03)
        for i in range(3):
            px = w * 0.17 + (i - 1) * w * 0.28
            cyl(0.055, h * 0.84, px, front - deep * 0.88, 0.1, "wood_dark", top=0.035, n=10, soft=0)
            ball(0.09, px, front - deep * 0.88, 0.19, "wood_dark", detail=2)
        wall(arch(0.42, h * 0.7), 0.04, w * 0.17, front - 0.03, 0.1, door, soft=0.01)
        box(0.36, 0.05, 0.4, w * 0.42, front - 0.01, h * 0.42, shine, soft=0.02)
    else:
        wall(arch(0.46, h * 0.64), 0.05, 0, front - 0.03, 0, door, soft=0.01)
        for s in (-1, 1):
            box(0.36, 0.05, 0.4, s * w * 0.32, front - 0.01, h * 0.4, shine, soft=0.02)
    side = -w / 2
    box(0.05, 0.4, 0.4, side - 0.005, d * 0.12, h * 0.4, shine, soft=0.02)


def _roof(w, d, h, z, m):
    def make(b):
        low = [b.verts.new((x * w / 2, y * d / 2, 0)) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        left, right = b.verts.new((-w / 2 + d * 0.42, 0, h)), b.verts.new((w / 2 - d * 0.42, 0, h))
        for face in ((low[0], low[1], right, left), (low[1], low[2], right), (low[2], low[3], left, right), (low[3], low[0], left), low[::-1]):
            b.faces.new(face)

    _put(_mesh(("roof", w, d, h), make), m, z=z)


def yard(w=4.2, d=4.0, m="plaster", seed=0):
    """A house with its courtyard, a tree and a low table under the vine"""
    pick = random.Random(seed)
    with at(-w * 0.18, d * 0.24):
        style = seed % 4
        house(w * 0.6, d * 0.42, 1.25, m, pick.choice(["turquoise", "cobalt", "wood"]), roof=("brick", "#4f9aa0", "clay", "sand")[style], hipped=style in (1, 2))
    high = 0.55
    box(w, 0.14, high, 0, d / 2, 0, m, soft=0.03)
    box(0.14, d, high, w / 2, 0, 0, m, soft=0.03)
    box(0.14, d, high, -w / 2, 0, 0, m, soft=0.03)
    gap = 0.8
    part = (w - gap) / 2
    for s in (-1, 1):
        box(part, 0.14, high, s * (gap + part) / 2, -d / 2, 0, m, soft=0.03)
    tapchan(w * 0.24, -d * 0.18)
    tree(w * 0.32, d * 0.26, 0.85, kind=pick.choice(["apricot", "round", "blossom"]), seed=seed)


def tapchan(x=0.0, y=0.0, z=0.0, turn=0.0):
    """The low wooden table on which people sit and drink tea"""
    with at(x, y, z, turn):
        box(1.05, 0.85, 0.07, 0, 0, 0.2, "wood", soft=0.02)
        for sx in (-1, 1):
            for sy in (-1, 1):
                box(0.08, 0.08, 0.2, sx * 0.46, sy * 0.36, 0, "wood_dark", soft=0)
        box(0.98, 0.78, 0.05, 0, 0, 0.27, mat("ikat", 0.8), soft=0.02)
        box(1.05, 0.05, 0.22, 0, 0.42, 0.25, "wood", soft=0.01)
        box(0.36, 0.3, 0.08, 0, 0, 0.32, "white", soft=0.02)
        ball(0.06, 0, 0, 0.44, "cobalt", detail=2)


def stall(x=0.0, y=0.0, turn=0.0, cloth="stripes", goods="melon", seed=0):
    """A stall of a bazaar"""
    pick = random.Random(seed)
    with at(x, y, 0, turn):
        for sx in (-1, 1):
            for sy in (-1, 1):
                cyl(0.035, 1.05 if sy < 0 else 1.25, sx * 0.62, sy * 0.42, 0, "wood_dark", n=8, soft=0)
        box(1.5, 1.12, 0.05, 0, 0, 1.13, mat(cloth, 0.9), tilt=(11, 0), soft=0.01)
        box(1.3, 0.72, 0.42, 0, -0.05, 0, "wood", soft=0.03)
        colors = {"melon": ["melon", "#e6d36a", "#d9a63a"], "fruit": ["red", "apricot", "leaf"], "pots": ["cobalt", "turquoise", "white"]}[goods]
        for i in range(4):
            for j in range(2):
                r = 0.13 if goods == "melon" else 0.1
                spot = (-0.45 + i * 0.3, -0.24 + j * 0.3)
                ball(r, *spot, 0.42 + r * 0.8, pick.choice(colors), scale=(1.25, 1, 0.9) if goods == "melon" else (1, 1, 1), detail=2)


# ─── Plants ───


def tree(x=0.0, y=0.0, size=1.0, kind="round", seed=0, z=0.0):
    pick = random.Random(seed * 31 + 7)
    shape = seed % 4
    with at(x, y, z, pick.uniform(0, 360), size * pick.uniform(0.9, 1.12)):
        if kind == "poplar":
            cyl(0.07, 0.6, 0, 0, 0, "wood_dark", n=8, soft=0)
            ball(0.42, 0, 0, 1.75, "poplar", (0.82, 0.82, 3.1), 0.24, shape)
        elif kind == "juniper":
            cyl(0.09, 0.3, 0, 0, 0, "wood_dark", n=8, soft=0)
            for i, (r, h) in enumerate(((0.62, 0.55), (0.5, 1.0), (0.34, 1.42), (0.18, 1.78))):
                ball(r, 0, 0, h, "juniper", (1, 1, 0.82), 0.3, shape + i)
        elif kind == "plane":  # chinor, the old tree beside every pool
            cyl(0.2, 1.1, 0, 0, 0, "wood", top=0.14, n=10, soft=0)
            for i in range(6):
                a = i * math.pi / 3
                ball(0.72, math.cos(a) * 0.72, math.sin(a) * 0.72, 1.55 + 0.18 * (i % 2), "leaf_dark" if i % 2 else "leaf", (1, 1, 0.82), 0.28, shape + i)
            ball(0.85, 0, 0, 2.05, "leaf", (1, 1, 0.8), 0.28, shape)
        else:
            cyl(0.085, 0.55, 0, 0, 0, "wood_dark", top=0.06, n=8, soft=0)
            crown = {"round": "leaf", "dark": "leaf_dark", "light": "leaf_light", "blossom": "blossom", "apricot": "leaf"}[kind]
            ball(0.52, 0, 0, 0.98, crown, (1, 1, 0.92), 0.3, shape)
            ball(0.36, 0.32, 0.1, 0.84, crown, (1, 1, 0.92), 0.3, shape + 1)
            ball(0.33, -0.3, -0.1, 0.88, crown, (1, 1, 0.92), 0.3, shape + 2)
            if kind == "apricot":
                for i in range(9):
                    a, up = pick.uniform(3.4, 6.0), pick.uniform(-0.25, 0.4)
                    ball(0.065, math.cos(a) * 0.56, math.sin(a) * 0.56, 0.98 + up, "apricot", detail=2)


def bush(x, y, size=1.0, m="leaf", seed=0):
    ball(0.26 * size, x, y, 0.14 * size, m, (1.15, 1.15, 0.8), 0.3, seed % 5, 2)


def flowers(x, y, w, d, colors=("red", "yellow", "pink"), count=26, seed=0):
    """A flower bed"""
    pick = random.Random(seed)
    box(w, d, 0.19, x, y, 0, "leaf_dark", soft=0.04)
    for i in range(count):
        ball(0.075, x + pick.uniform(-0.45, 0.45) * w, y + pick.uniform(-0.42, 0.42) * d, 0.25, colors[i % len(colors)], detail=1)


# ─── Water, ground and mountains ───


def water_material():
    if "water" not in _materials:
        material, nodes, links = _new("water")
        body = nodes["Principled BSDF"]
        body.inputs["Base Color"].default_value = _linear("#35aac4")
        body.inputs["Roughness"].default_value = 0.12
        wave = nodes.new("ShaderNodeTexNoise")
        wave.inputs["Scale"].default_value = 2.2
        bump = nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = 0.12
        place = nodes.new("ShaderNodeNewGeometry")
        links.new(place.outputs["Position"], wave.inputs["Vector"])
        links.new(wave.outputs["Fac"], bump.inputs["Height"])
        links.new(bump.outputs["Normal"], body.inputs["Normal"])
        _materials["water"] = material
    return _materials["water"]


def pool(w, d, x=0.0, y=0.0, turn=0.0, round_=False):
    """A hovuz with stone steps around it"""
    with at(x, y, 0, turn):
        if round_:
            cyl(w / 2 + 0.28, 0.16, m="stone", n=40)
            cyl(w / 2, 0.02, z=0.16, m=water_material(), n=40, soft=0)
        else:
            box(w + 0.56, d + 0.56, 0.12, m="stone", soft=0.04)
            box(w + 0.28, d + 0.28, 0.08, z=0.12, m="white", soft=0.03)
            box(w, d, 0.02, z=0.2, m=water_material(), soft=0)


def fountain(x=0.0, y=0.0, size=1.0):
    with at(x, y, 0, 0, size):
        pool(2.0, 2.0, round_=True)
        cyl(0.14, 0.62, z=0.1, m="white", n=16)
        turned([(0.1, 0), (0.42, 0.12), (0.5, 0.2), (0.46, 0.2), (0.1, 0.16)], z=0.62, m="turquoise", n=32)
        spray = mat("#e6f7fb")
        turned([(0.035, 0), (0.05, 0.4), (0.12, 0.5), (0.02, 0.52)], z=0.78, m=spray, n=16)
        for i in range(10):
            a = i * math.pi / 5
            for k in range(4):
                t = k / 3
                ball(0.04, math.cos(a) * (0.5 + 0.38 * t), math.sin(a) * (0.5 + 0.38 * t), 0.86 + 0.3 * t - 0.9 * t * t, spray, detail=1)


def mountain(x, y, r, h, m="rock", snow=0.5, seed=0, z=-0.1):
    """`snow` is the share of the height that is white"""

    def make(b):
        n, rings = 56, 18
        rows = []
        for k in range(rings + 1):
            t = k / rings  # 0 at the foot
            row = []
            for i in range(n):
                a = 2 * math.pi * i / n
                ridge = 0.5 + 0.5 * math.cos(a * 5 + seed) * math.cos(a * 3 + seed * 2.3)
                far = r * (1 - t) ** (0.86 + 0.28 * ridge)
                p = Vector((math.cos(a) * far, math.sin(a) * far, h * t))
                rough = noise.noise(p * (2.4 / r) + Vector((seed * 5.1, 0, 0))) + 0.5 * noise.noise(p * (6 / r) + Vector((0, seed, 0)))
                push = r * 0.16 * rough * (1 - t) * min(1, t * 5 + 0.2)
                row.append(b.verts.new((p.x + math.cos(a) * push, p.y + math.sin(a) * push, p.z + h * 0.05 * rough * (1 - t))))
            rows.append(row)
        for low, high in zip(rows, rows[1:]):
            for i in range(n):
                b.faces.new((low[i], low[(i + 1) % n], high[(i + 1) % n], high[i]))
        bmesh.ops.remove_doubles(b, verts=b.verts, dist=0.001)
        bmesh.ops.recalc_face_normals(b, faces=b.faces)

    key = ("mountain", m, snow)
    if key not in _materials:
        material, nodes, links = _new("mountain")
        body = nodes["Principled BSDF"]
        body.inputs["Roughness"].default_value = 0.9
        body.inputs["Specular IOR Level"].default_value = 0.2
        spot = nodes.new("ShaderNodeTexCoord")
        parts = nodes.new("ShaderNodeSeparateXYZ")
        grain = nodes.new("ShaderNodeTexNoise")
        grain.inputs["Scale"].default_value = 3.0
        add = nodes.new("ShaderNodeMath")
        add.operation = "MULTIPLY_ADD"
        add.inputs[1].default_value = 0.28
        ramp = nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.interpolation = "EASE"
        stops = ramp.color_ramp.elements
        stops[0].position, stops[0].color = 0.12, _linear("#8fae62" if m == "rock" else PLAIN.get(m, m))
        stops[1].position, stops[1].color = 0.4, _linear(PLAIN.get(m, m))
        if snow:
            for where, color in ((1 - snow * 0.72 + 0.1, PLAIN.get(m, m)), (1 - snow * 0.72 + 0.17, "#fbfdff")):
                stop = stops.new(min(0.99, where))
                stop.color = _linear(color)
        links.new(spot.outputs["Generated"], parts.inputs[0])
        links.new(spot.outputs["Object"], grain.inputs["Vector"])
        links.new(grain.outputs["Fac"], add.inputs[0])
        links.new(parts.outputs["Z"], add.inputs[2])
        links.new(add.outputs[0], ramp.inputs[0])
        links.new(ramp.outputs[0], body.inputs["Base Color"])
        _materials[key] = material
    return _put(_mesh(("mountain", r, h, seed), make, True), _materials[key], x, y, z)


def hill(x, y, w, d, h, m="leaf", seed=0):
    return ball(1, x, y, -0.05, m, (w / 2, d / 2, h), 0.12, seed)


def rock(x, y, size=0.4, m="stone_dark", seed=0):
    return ball(size, x, y, size * 0.3, m, (1.2, 1, 0.8), 0.45, seed % 6, 2)


def ribbon(points, width, z, m, thick=0.05, shift=0.0, bump=0.0):
    """A road along the points. `shift` moves it to its side, `bump` lifts its middle like a bridge"""
    left, right = [], []
    last = len(points) - 1
    for i, (x, y) in enumerate(points):
        (ax, ay), (bx, by) = points[max(0, i - 1)], points[min(last, i + 1)]
        length = math.hypot(bx - ax, by - ay) or 1
        nx, ny = -(by - ay) / length, (bx - ax) / length
        up = bump * math.sin(math.pi * i / last) ** 0.8
        left.append((x + nx * (shift + width / 2), y + ny * (shift + width / 2), up))
        right.append((x + nx * (shift - width / 2), y + ny * (shift - width / 2), up))

    def make(b):
        rows = [
            [b.verts.new((l[0], l[1], l[2] + thick)), b.verts.new((r[0], r[1], r[2] + thick)), b.verts.new((r[0], r[1], 0)), b.verts.new((l[0], l[1], 0))]
            for l, r in zip(left, right)
        ]
        for one, two in zip(rows, rows[1:]):
            for i in range(4):
                b.faces.new((one[i], one[(i + 1) % 4], two[(i + 1) % 4], two[i]))
        for end in (rows[0], rows[-1]):  # closed, or one looks into a dark hollow where a bridge begins
            b.faces.new(end)
        bmesh.ops.recalc_face_normals(b, faces=b.faces)

    return _put(_mesh(("ribbon", tuple(points), width, thick, shift, bump), make), m, z=z)


def bridge(points, width=2.1, bump=0.42):
    """Lies on the road and leads over water"""
    ribbon(points, width, 0.03, "stone", 0.05, 0, bump)
    ribbon(points, width * 0.86, 0.035, mat("paving", 2.0), 0.06, 0, bump)
    for side in (-1, 1):
        ribbon(points, 0.16, 0.03, "white", 0.32, side * width / 2, bump)
        for i in range(0, len(points), max(1, (len(points) - 1) // 4)):
            (ax, ay), (bx, by) = points[max(0, i - 1)], points[min(len(points) - 1, i + 1)]
            length = math.hypot(bx - ax, by - ay) or 1
            x, y = points[i][0] - (by - ay) / length * side * width / 2, points[i][1] + (bx - ax) / length * side * width / 2
            up = bump * math.sin(math.pi * i / (len(points) - 1)) ** 0.8
            box(0.26, 0.26, up + 0.46, x, y, 0, "white", soft=0.04)
            ball(0.12, x, y, up + 0.56, "turquoise", detail=2)


def river(points, width, bank="sand"):
    """`points` run from the left to the right"""
    ribbon(points, width + 0.7, 0.0, bank, 0.012)
    ribbon(points, width, 0.0, water_material(), 0.022)


def street_lamp(x, y, z=0.0):
    cyl(0.035, 1.1, x, y, z, "dark", n=8, soft=0)
    ball(0.11, x, y, z + 1.16, lamp("white", 70.0), detail=2)


# ─── Small things ───


def plaza(w, d, x=0.0, y=0.0):
    box(w + 0.3, d + 0.3, 0.07, x, y, 0, "stone", soft=0.03)
    box(w, d, 0.1, x, y, 0, mat("paving", 2.4), soft=0.03)


def sheep(x, y, turn=0.0, size=1.0):
    with at(x, y, 0, turn, size):
        for sx in (-0.13, 0.13):
            for sy in (-0.07, 0.07):
                cyl(0.03, 0.16, sx, sy, 0, "dark", n=6, soft=0)
        ball(0.2, 0, 0, 0.27, "cotton", (1.3, 1, 0.95), 0.25, 1, 2)
        ball(0.09, 0.27, 0, 0.36, "dark", (1.25, 0.9, 1), detail=2)


def camel(x, y, turn=0.0, size=1.0, cloth="ikat"):
    """With two humps, as they walk in the Kyzylkum. It looks to the right"""
    with at(x, y, 0, turn, size):
        for sx in (-0.3, 0.24):
            for sy in (-0.12, 0.12):
                cyl(0.05, 0.52, sx, sy, 0, "camel", top=0.07, n=10, soft=0)
        ball(0.3, 0, 0, 0.68, "camel", (1.6, 0.86, 0.86), 0.05, 1)
        for sx in (-0.2, 0.2):
            ball(0.17, sx, 0, 0.93, "#c08a4c", (0.9, 0.85, 1.25), 0.08, 2)
        box(0.3, 0.6, 0.05, 0, 0, 0.9, mat(cloth, 0.5), soft=0.02)
        for sy in (-0.29, 0.29):
            box(0.3, 0.04, 0.3, 0, sy, 0.62, mat(cloth, 0.5), soft=0.01)
        cable((0.38, 0, 0.66), (0.72, 0, 0.92), "camel", 0.11)
        cable((0.7, 0, 0.86), (0.76, 0, 1.24), "camel", 0.085)
        ball(0.12, 0.84, 0, 1.28, "camel", (1.5, 0.85, 0.9), detail=2)
        ball(0.1, 0.72, 0, 1.36, "#c08a4c", (1, 0.9, 0.7), 0.1, 3, 2)
        cable((-0.46, 0, 0.72), (-0.56, 0, 0.42), "#c08a4c", 0.03)


def car(x, y, turn=0.0, m="white", size=1.0):
    """A small car. It drives to the right"""
    with at(x, y, 0, turn, size):
        box(1.0, 0.46, 0.2, 0, 0, 0.1, m, soft=0.07)
        box(0.56, 0.4, 0.2, -0.04, 0, 0.27, "glass", soft=0.08)
        box(0.42, 0.38, 0.05, -0.04, 0, 0.44, m, soft=0.02)
        for sx in (-0.3, 0.31):
            for sy in (-0.24, 0.17):
                cyl(0.105, 0.07, sx, sy + 0.07, 0.105, "dark", n=16, tilt=(90, 0), soft=0)
        for sy in (-0.15, 0.15):
            box(0.03, 0.1, 0.06, 0.49, sy, 0.19, lamp("white", 3.0), soft=0.01)


def ring(r, width, thick, x=0.0, y=0.0, z=0.0, m="brick", n=48):
    """A round wall"""
    return ribbon([(x + math.cos(i * 2 * math.pi / n) * r, y + math.sin(i * 2 * math.pi / n) * r) for i in range(n + 1)], width, z, m, thick)


def lake(points, bank="sand", wide=0.4):
    """Water with a shore. `points` go around it"""
    cx, cy = sum(p[0] for p in points) / len(points), sum(p[1] for p in points) / len(points)
    grow = lambda by: [(x + (x - cx) / math.hypot(x - cx, y - cy) * by, y + (y - cy) / math.hypot(x - cx, y - cy) * by) for x, y in points]
    slab(grow(wide), 0.014, 0, bank)
    slab(points, 0.024, 0, water_material())


def bay(w, d, x=0.0, y=0.0, seed=0, n=40):
    """The outline of a lake"""
    pick = random.Random(seed)
    waves = [(k, pick.uniform(0.03, 0.09), pick.uniform(0, 6.3)) for k in (2, 3, 5)]
    out = []
    for i in range(n):
        a = i * 2 * math.pi / n
        r = 1 + sum(high * math.sin(k * a + at_) for k, high, at_ in waves)
        out.append((round(x + math.cos(a) * w / 2 * r, 3), round(y + math.sin(a) * d / 2 * r, 3)))
    return out


def boat(x, y, turn=0.0, cloth="white", m="red"):
    with at(x, y, 0.03, turn):
        ball(0.5, 0, 0, 0.06, m, (1.15, 0.46, 0.36), detail=3)
        box(0.72, 0.3, 0.05, 0, 0, 0.17, "wood", soft=0.02)
        cyl(0.025, 1.25, 0.05, 0, 0.18, "wood_dark", n=6, soft=0)
        wall([(0, 0), (0.62, 0), (0, 0.95)], 0.03, 0.09, 0, 0.36, cloth, soft=0.005)


def parasol(x, y, cloth="stripes"):
    cyl(0.025, 0.72, x, y, 0, "white", n=6, soft=0)
    turned([(0.46, 0), (0.24, 0.13), (0.02, 0.2)], x, y, 0.62, mat(cloth, 0.7), 24)
    box(0.26, 0.6, 0.07, x + 0.36, y - 0.2, 0.05, "white", soft=0.02)


def yurt(x, y, size=1.0, turn=0.0):
    with at(x, y, 0, turn, size):
        cyl(0.95, 0.72, m="felt", n=40)
        cyl(0.965, 0.14, z=0.5, m=mat("suzani", 0.9), n=40, soft=0)
        turned([(1.02, 0), (0.86, 0.22), (0.55, 0.45), (0.24, 0.58), (0.2, 0.6)], z=0.7, m="felt", n=40)
        cyl(0.22, 0.07, z=1.28, m="wood", n=20)
        box(0.5, 0.1, 0.62, 0, -0.93, 0, mat("ikat", 0.7), soft=0.02)
        turned([(0.97, 0), (1.045, 0.01), (0.97, 0.13)], z=0.7, m=mat("ikat", 0.7), n=40)


JUG = [(0.2, 0), (0.24, 0.03), (0.42, 0.25), (0.47, 0.45), (0.4, 0.66), (0.2, 0.86), (0.15, 1.0), (0.2, 1.12), (0.19, 1.14)]
BOWL = [(0.16, 0), (0.18, 0.05), (0.36, 0.18), (0.5, 0.36), (0.47, 0.36), (0.32, 0.2), (0.1, 0.1)]


def jug(x, y, size=1.0, m="girih", z=0.0):
    turned(JUG, x, y, z, mat(m, 0.9), 32, size=size)


def plate(x, y, z, r=0.5, m="suzani", turn=0.0):
    """Stands upright and shows its face"""
    with at(x, y, z, turn):
        cyl(r, 0.06, 0, 0, r, "cobalt", n=40, tilt=(78, 0))
        cyl(r * 0.9, 0.03, 0, -0.045, r + 0.01, mat(m, r * 1.1), n=40, tilt=(78, 0), soft=0)
        ball(r * 0.17, 0, -0.06, r + 0.02, "gold", (1, 0.4, 1), detail=2)


def pylon(x, y, h):
    cyl(0.07, h, x, y, 0, "steel", top=0.05, n=10, soft=0)
    box(0.8, 0.09, 0.08, x, y, h, "steel", soft=0.02)


def cable(a, b, m="dark", r=0.018):
    (ax, ay, az), (bx, by, bz) = a, b
    way = Vector((bx - ax, by - ay, bz - az))

    def make(bm):
        bmesh.ops.create_cone(bm, cap_ends=False, segments=6, radius1=r, radius2=r, depth=way.length)
        turn = way.to_track_quat("Z", "Y").to_matrix()
        for v in bm.verts:
            v.co = turn @ v.co

    return _put(_mesh(("cable", a, b, r), make), m, (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2)


def gondola(x, y, z, m="red"):
    cyl(0.018, 0.3, x, y, z - 0.3, "dark", n=6, soft=0)
    box(0.42, 0.34, 0.4, x, y, z - 0.7, m, soft=0.09)
    box(0.44, 0.24, 0.17, x, y, z - 0.52, lamp("glass", 2.0), soft=0.03)
    box(0.3, 0.36, 0.17, x, y, z - 0.52, lamp("glass", 2.0), soft=0.03)


def tower(w, d, h, x=0.0, y=0.0, m="windows", turn=0.0, cap="white"):
    """A house of many floors"""
    key = f"glass {m}"
    if key not in _materials:
        material = mat(m, 1.3).copy()
        material.name = "lamp windows"
        nodes, links = material.node_tree.nodes, material.node_tree.links
        body = nodes["Principled BSDF"]
        body.inputs["Roughness"].default_value = 0.25
        # Only the glass shines, and not every window
        picture = next(n for n in nodes if n.type == "TEX_IMAGE")
        split = nodes.new("ShaderNodeSeparateColor")
        less = nodes.new("ShaderNodeMath")
        less.operation = "LESS_THAN"
        less.inputs[1].default_value = 0.45
        links.new(picture.outputs["Color"], split.inputs[0])
        links.new(split.outputs[0], less.inputs[0])
        body.inputs["Emission Color"].default_value = _linear("#ffcf7d")
        links.new(less.outputs[0], body.inputs["Emission Strength"])
        _materials[key] = material
    box(w, d, h, x, y, 0, _materials[key], turn, 0.06)
    box(w * 0.94, d * 0.94, 0.08, x, y, h, cap, turn, 0.02)


def flag_line(a, b, count=12):
    """Small coloured flags on a line"""
    cable(a, b, "white", 0.01)
    colors = ("red", "yellow", "turquoise", "pink")
    for i in range(count):
        t = (i + 0.5) / count
        x, y, z = (p + (q - p) * t for p, q in zip(a, b))
        turn = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))
        wall([(-0.09, 0), (0.09, 0), (0, -0.17)], 0.015, x, y, z, colors[i % 4], turn=turn, soft=0)
