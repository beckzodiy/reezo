"""The small pictures of the app, made of the same clay and glaze as the world of the map:
python icons.py <folder> [--size 384] [--samples 48] [name ...]"""

import argparse
import math
import os
import sys
import time

import bpy  # has to be the first one of Blender
import bmesh
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
import render
from kit import BOWL, arch, at, ball, box, cable, cyl, dome, fountain, jug, lamp, mat, minaret, mountain, portal, rect, ribbon, rock, slab, tree, turned, wall, water_material

TURQUOISE, COBALT, CREAM, GOLD, RED, LEAF = "#14a0a8", "#2257a5", "#fbf3e2", "#f2b134", "#d9473f", "#5fa34a"
kit.SHINY.update({TURQUOISE: 0.3, COBALT: 0.3, GOLD: 0.3, RED: 0.35, LEAF: 0.45, CREAM: 0.5})


def puff(points, thick=0.4, soft=0.14, m=GOLD, x=0.0, y=0.0, z=0.0, turn=0.0, holes=(), tilt=(0, 0)):
    """A flat shape, upright and thick like a cushion. Its middle is at y"""

    def make(b):
        curve = bpy.data.curves.new("puff", "CURVE")
        curve.dimensions, curve.fill_mode = "2D", "BOTH"
        curve.extrude, curve.bevel_depth, curve.bevel_resolution, curve.offset = max(0, thick / 2 - soft), soft, 5, -soft
        for line in (points, *holes):
            spline = curve.splines.new("POLY")
            spline.points.add(len(line) - 1)
            for point, (px, py) in zip(spline.points, line):
                point.co = (px, py, 0, 1)
            spline.use_cyclic_u = True
        thing = bpy.data.objects.new("puff", curve)
        bpy.context.scene.collection.objects.link(thing)
        bpy.context.view_layer.update()
        mesh = bpy.data.meshes.new_from_object(thing.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        for layer in list(mesh.uv_layers):
            mesh.uv_layers.remove(layer)
        b.from_mesh(mesh)
        bmesh.ops.remove_doubles(b, verts=b.verts, dist=0.0004)
        for v in b.verts:
            v.co = (v.co.x, -v.co.z, v.co.y)
        bmesh.ops.recalc_face_normals(b, faces=b.faces)
        bpy.data.objects.remove(thing)

    mesh = kit._mesh(("puff", tuple(points), thick, soft, tuple(map(tuple, holes))), make, True)
    return kit._put(mesh, m, x, y, z, turn, tilt=tilt)


def pillow(points, thick, m, x=0.0, y=0.0, z=0.0, middle=(0, 0), tilt=(0, 0), flat=0.0):
    """Blown up like a cushion, for shapes with sharp corners. `flat` is the share of the middle that stays even"""

    def make(b):
        rings, steps = [], 14
        for side in (-1, 1):
            for k in range(steps + 1) if side < 0 else range(steps - 1, -1, -1):
                t = k / steps * math.pi / 2  # from the edge to the middle
                size = flat + (1 - flat) * math.cos(t) if k else 1
                depth = side * thick / 2 * math.sin(t)
                rings.append([(middle[0] + (px - middle[0]) * size, depth, middle[1] + (pz - middle[1]) * size) for px, pz in points])
        # One ring at the edge, then the front to its middle, and the back
        front, back = rings[: steps + 1], rings[steps + 1 :][::-1]
        edge = [b.verts.new(v) for v in front[0]]
        for part in (front[1:], back[1:]):
            last = edge
            for ring_ in part[:-1] if not flat else part:
                now = [b.verts.new(v) for v in ring_]
                for i in range(len(now)):
                    j = (i + 1) % len(now)
                    b.faces.new((last[i], last[j], now[j], now[i]))
                last = now
            tip = b.verts.new((middle[0], part[-1][0][1], middle[1]))
            for i in range(len(last)):
                b.faces.new((last[i], last[(i + 1) % len(last)], tip))
        bmesh.ops.recalc_face_normals(b, faces=b.faces)

    return kit._put(kit._mesh(("pillow", tuple(points), thick, middle, flat), make, True), m, x, y, z, tilt=tilt)


def plate_line(w, h, r, x=0.0, z=0.0, n=6):
    """A rectangle with round corners. z is its lower edge"""
    r = min(r, w / 2, h / 2)
    line = []
    for cx, cz, start in ((x + w / 2 - r, z + r, -90), (x + w / 2 - r, z + h - r, 0), (x - w / 2 + r, z + h - r, 90), (x - w / 2 + r, z + r, 180)):
        line += [(cx + math.cos(math.radians(start + i * 90 / n)) * r, cz + math.sin(math.radians(start + i * 90 / n)) * r) for i in range(n + 1)]
    return line


def star(outer, inner, n=8, turn=90.0, round_=0):
    points = []
    for i in range(n * 2):
        a, r = math.radians(turn) + i * math.pi / n, outer if i % 2 == 0 else inner
        points.append((math.cos(a) * r, math.sin(a) * r))
    return smooth(points, round_) if round_ else points


def smooth(points, times=2):
    """Cuts the corners"""
    for _ in range(times):
        points = [
            (a[0] * k + b[0] * (1 - k), a[1] * k + b[1] * (1 - k)) for a, b in zip(points, points[1:] + points[:1]) for k in (0.78, 0.22)
        ]
    return points


def heart_shape(size=1.0, n=60):
    return [
        (size * 16 * math.sin(t) ** 3 / 17, size * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 17)
        for t in (i * math.tau / n for i in range(n))
    ]


FLAME = [(0.0, 1.32), (0.2, 1.0), (0.52, 0.66), (0.78, 0.2), (0.8, -0.28), (0.58, -0.72), (0.2, -0.95), (-0.2, -0.95), (-0.58, -0.72),
         (-0.8, -0.28), (-0.76, 0.12), (-0.56, 0.48), (-0.42, 0.24), (-0.28, 0.62), (-0.12, 1.0)]


def leaf_shape(length=1.0, wide=0.42, n=14):
    side = [(math.sin(math.pi * i / n) ** 0.8 * wide * (1 - 0.25 * i / n), length * i / n) for i in range(n + 1)]
    return side + [(-x, y) for x, y in side[-2:0:-1]]


def eight(size=1.0):
    """Rub al-hizb, two squares on each other: the tile of the app"""
    return star(size, size * 0.765)


# ─── Things that are used more than once ───


def stand(r=1.02):
    """The round tile on which things of the world stand"""
    cyl(r, 0.16, m="sand", n=64, soft=0.05)
    cyl(r * 0.94, 0.08, z=0.13, m="#93b765", n=64, soft=0.03)


def sheet(w, h, x=0.0, y=0.0, z=0.0, m=CREAM, turn=0.0, thick=0.12, tilt=(0, 0)):
    return puff(plate_line(w, h, 0.16), thick, 0.04, m, x, y, z, turn, tilt=tilt)


def tick(x, y, z, size=0.3, m=LEAF):
    cable((x - size * 0.5, y, z), (x - size * 0.12, y, z - size * 0.36), m, size * 0.14)
    cable((x - size * 0.12, y, z - size * 0.36), (x + size * 0.55, y, z + size * 0.42), m, size * 0.14)
    for px, pz in ((-0.5, 0), (-0.12, -0.36), (0.55, 0.42)):
        ball(size * 0.14, x + px * size, y, z + pz * size, m, detail=2)


def pencil(x, y, z, size=1.0, tilt=(0, 35), m=GOLD):
    way = Matrix.Rotation(math.radians(tilt[0]), 3, "X") @ Matrix.Rotation(math.radians(tilt[1]), 3, "Y")

    def part(r, h, up, color, top=None):
        p = way @ Vector((0, 0, up * size))
        cyl(r * size, h * size, x + p.x, y + p.y, z + p.z, color, None if top is None else top * size, 24 if top else 24, 0.0, tilt)

    part(0.012, 0.08, 0.0, "dark", 0.045)
    part(0.045, 0.2, 0.08, "#f3d3a2", 0.16)
    part(0.16, 1.15, 0.28, m)
    part(0.165, 0.14, 1.43, "steel")
    part(0.15, 0.2, 1.57, "#f08c96")


def medal(m, ribbon_, number):
    for s in (-1, 1):
        puff([(-0.24, 0), (0.24, 0), (0.24, 1.15), (-0.24, 1.15)], 0.1, 0.03, ribbon_, s * 0.3, 0.12, 0.98, tilt=(0, s * 22))
    puff(star(0.86, 0.74, 14, round_=2), 0.3, 0.1, m, z=0.88)
    cyl(0.6, 0.08, 0, -0.14, 0.88, CREAM, n=48, tilt=(90, 0))
    write(number, 0, -0.24, 0.6, 0.86, m)


def write(text, x, y, z, size, m, thick=0.05):
    curve = bpy.data.curves.new("text", "FONT")
    curve.body, curve.size, curve.align_x, curve.extrude, curve.bevel_depth = text, size, "CENTER", thick, 0.012
    font = os.environ.get("QOODUQ_FONT")
    if font:
        curve.font = bpy.data.fonts.load(font, check_existing=True)
    thing = bpy.data.objects.new("text", curve)
    curve.materials.append(mat(m))
    thing.matrix_world = kit._stack[-1] @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.pi / 2, 4, "X")
    kit._home.objects.link(thing)


def rose(x, y, z, r, m):
    ball(r, x, y, z, m, (1, 1, 0.9), 0.08, 2)
    for i in range(5):
        a = i * math.tau / 5
        ball(r * 0.62, x + math.cos(a) * r * 0.62, y + math.sin(a) * r * 0.62, z - r * 0.15, m, (1, 1, 0.95), 0.06, i)
    turned([(r * 0.34, 0), (r * 0.42, r * 0.22), (r * 0.3, r * 0.3), (r * 0.12, r * 0.16)], x, y, z + r * 0.72, m, 24)


# ─── The seven sections and the smaller ones ───


def missions():
    """A piece of the map"""
    stand(1.12)
    ribbon([(-0.95 + i * 0.1, -0.35 + 0.3 * math.sin(i * 0.42)) for i in range(20)], 0.3, 0.2, mat("paving", 1.0), 0.03)
    with at(-0.32, 0.42, 0.2, 14, 0.42):
        portal(1.9, 2.2, 1.0, "brick", "girih", "vines", "girih_light")
        dome(0.7, 0, 1.5, 1.4, "turquoise", drum=0.5, drum_m="bricks")
        for k in (-1, 1):
            minaret(2.6, 0.2, k * 1.25, 0.2, 0, "brick", ("bricks", "bricks"), "dome")
    tree(0.62, 0.48, 0.42, "poplar", 1, 0.2)
    tree(-0.85, 0.0, 0.34, "round", 2, 0.2)
    puff(eight(0.36), 0.16, 0.05, GOLD, 0.42, -0.36, 1.0)
    turned([(0.02, 0), (0.05, 0.3), (0.07, 0.5)], 0.42, -0.34, 0.22, RED, 16)


def reading():
    with at(0, 0, 0.55, -14):
        for s in (-1, 1):
            box(1.08, 1.42, 0.1, s * 0.53, 0, 0, TURQUOISE, soft=0.05, tilt=(38, -s * 11))
            for i in range(3):
                box(0.98 - i * 0.02, 1.28, 0.1, s * 0.51, -0.05 * i, 0.08 + i * 0.075, CREAM if i % 2 == 0 else "#efe2c6", soft=0.03, tilt=(38, -s * (11 + i * 2)))
        for s, rows in ((-1, 4), (1, 3)):
            for i in range(rows):
                box(0.66 - 0.16 * (i == rows - 1), 0.07, 0.03, s * 0.52, -0.52 + i * 0.24 + (0.3 if s > 0 else 0), 0.12 + i * 0.185 + (0.24 if s > 0 else 0), COBALT, soft=0.01, tilt=(38, -s * 15))
        box(0.13, 0.05, 0.62, 0.02, -0.74, -0.42, RED, soft=0.02)


def bow(r, first, last, wide, thick, m, high=1.0, z=0.0, n=44, k=20):
    """An arch with a round section, like the band of headphones, from one angle to another. Both ends are round"""

    def make(b):
        rings = []
        for i in range(n + 1):
            t = i / n
            a = math.radians(first + (last - first) * t)
            size = math.sqrt(max(0.0004, 1 - (1 - min(1, min(t, 1 - t) * 14)) ** 2))
            ring_ = []
            for q in range(k):
                c = 2 * math.pi * q / k
                out = r + math.cos(c) * thick / 2 * size
                ring_.append(b.verts.new((math.cos(a) * out, math.sin(c) * wide / 2 * size, math.sin(a) * out * high)))
            rings.append(ring_)
        for one, two in zip(rings, rings[1:]):
            for q in range(k):
                b.faces.new((one[q], one[(q + 1) % k], two[(q + 1) % k], two[q]))
        b.faces.new(rings[0][::-1])
        b.faces.new(rings[-1])
        bmesh.ops.recalc_face_normals(b, faces=b.faces)

    return kit._put(kit._mesh(("bow", r, first, last, wide, thick, high, n, k), make, True), m, z=z)


def bun(r, h, z, m, flat=0.0):
    """Round and soft like a bun, lying on z. `flat` is the share of the top that stays even"""
    steps = [math.radians(-90 + i * 180 / 18) for i in range(19)]
    turned([(max(0.001, r * (flat + (1 - flat) * math.cos(a))), h / 2 + math.sin(a) * h / 2) for a in steps], z=z, m=m, n=64)


def headphones():
    with at(0, 0, 0.75, -10, lean=-6):
        bow(0.95, 4, 176, 0.46, 0.2, COBALT, 1.14, 0.2)
        bow(0.84, 30, 150, 0.36, 0.17, CREAM, 1.14, 0.2)
        for s in (-1, 1):
            cyl(0.13, 0.5, s * 0.93, 0, -0.1, GOLD, n=32, soft=0.04)
            # The cups are turned to the front a little, so that both stars are seen
            with at(s * 0.84, -0.02, -0.22, -48 if s > 0 else 228, lean=90):
                bun(0.55, 0.4, -0.4, CREAM, 0.62)
                bun(0.64, 0.36, -0.12, TURQUOISE, 0.6)
                cyl(0.44, 0.06, 0, 0, 0.2, CREAM, n=64, soft=0.025)
                slab(star(0.36, 0.27), 0.09, 0.24, GOLD, soft=0.035)
        # What is heard
        for x, h in ((-0.27, 0.34), (0, 0.68), (0.27, 0.34)):
            puff(plate_line(0.17, h, 0.085, x, -h / 2), 0.17, 0.075, RED, z=0.4)


def speaking():
    with at(0.06, 0, 0, 0):
        cyl(0.24, 0.95, 0.34, 0, 0.1, COBALT, top=0.34, n=40, tilt=(0, -24))
        cyl(0.36, 0.14, -0.07, 0, 1.0, GOLD, n=40, tilt=(0, -24))
        ball(0.55, -0.24, 0, 1.45, CREAM, detail=4)
        for i in range(5):
            z = -0.36 + i * 0.18
            r = math.sqrt(max(0.01, 0.552**2 - z * z))
            turned([(r, -0.018), (r + 0.02, 0), (r, 0.018)], -0.24, 0, 1.45 + z, "#cdbd9c", 48)
        box(0.13, 0.05, 0.2, 0.13, -0.29, 0.62, GOLD, soft=0.02, tilt=(0, -24))
        for r in (0.42, 0.68):
            arc = [(math.cos(a) * r, math.sin(a) * r) for a in (math.radians(-38 + i * 76 / 12) for i in range(13))]
            back = [(math.cos(a) * (r - 0.11), math.sin(a) * (r - 0.11)) for a in (math.radians(38 - i * 76 / 12) for i in range(13))]
            puff(arc + back, 0.14, 0.045, TURQUOISE, 0.26, 0, 1.5)


def writing():
    with at(-0.05, 0.1, 0.1, 10):
        sheet(1.4, 1.75, 0, 0.1, 0, COBALT, thick=0.2)
        sheet(1.24, 1.6, 0.02, -0.03, 0.07, CREAM, thick=0.12)
        for i in range(4):
            box(0.86 - 0.3 * (i == 3), 0.03, 0.09, -0.07 - 0.15 * (i == 3), -0.1, 1.28 - i * 0.28, "#b9ccd8", soft=0.01)
        for i in range(5):
            cyl(0.045, 0.2, -0.62, 0.05, 0.3 + i * 0.29, GOLD, n=16, tilt=(90, 0))
    pencil(0.05, -0.42, 0.3, 0.92, (8, 38))


def exam():
    with at(0, 0, 0.05, -10):
        sheet(1.5, 1.9, 0, 0.08, 0, "wood", thick=0.16)
        sheet(1.26, 1.58, 0, -0.04, 0.1, CREAM, thick=0.08)
        puff(smooth([(-0.36, 0), (0.36, 0), (0.3, 0.26), (-0.3, 0.26)], 2), 0.24, 0.07, GOLD, 0, -0.06, 1.66)
        for i in range(3):
            tick(-0.36, -0.13, 1.33 - i * 0.4, 0.28, LEAF)
            box(0.56, 0.03, 0.1, 0.2, -0.1, 1.24 - i * 0.4, "#b9ccd8", soft=0.01)
        puff(eight(0.34), 0.16, 0.05, RED, 0.5, -0.2, 0.3)


def flashcards():
    for x, y, turn, tilt, m, pattern in ((-0.36, 0.2, 0, 15, COBALT, "girih"), (0.3, -0.1, 0, -10, TURQUOISE, None)):
        with at(x, y, 0.16):
            sheet(1.12, 1.55, 0, 0, 0, CREAM, thick=0.14, tilt=(0, -tilt))
            way = Matrix.Rotation(math.radians(-tilt), 3, "Y")
            if pattern:
                p = way @ Vector((0, -0.075, 0.1))
                puff(plate_line(0.92, 1.35, 0.1), 0.04, 0.01, mat(pattern, 0.92), p.x, p.y, p.z, tilt=(0, -tilt))
            else:
                p = way @ Vector((0, -0.12, 0.98))
                puff(eight(0.34), 0.14, 0.05, GOLD, p.x, p.y, p.z, tilt=(0, -tilt))
                for k, w in ((0, 0.66), (1, 0.42)):
                    p = way @ Vector((0, -0.09, 0.4 - k * 0.2))
                    box(w, 0.03, 0.1, p.x, p.y, p.z, TURQUOISE if k == 0 else "#b9ccd8", soft=0.01, tilt=(0, -tilt))


def film():
    with at(0, 0, 0.1, -12):
        sheet(1.85, 1.22, 0, 0, 0, "dark", thick=0.26)
        sheet(1.6, 0.94, 0, -0.1, 0.14, COBALT, thick=0.12)
        puff(smooth([(-0.24, -0.3), (0.34, 0), (-0.24, 0.3)], 2), 0.16, 0.05, CREAM, 0.02, -0.2, 0.62)
        for up, tilt in ((1.24, 0), (1.5, -15)):
            with at(-0.92, 0, up):
                way = Matrix.Rotation(math.radians(tilt), 3, "Y")
                for i in range(6):
                    p = way @ Vector((0.155 + i * 0.31, 0, 0))
                    line = [(-0.155, 0), (0.155, 0), (0.155, 0.23), (-0.155, 0.23)]
                    puff(line, 0.26, 0.015, CREAM if i % 2 else RED, p.x, p.y, p.z, tilt=(0, tilt))
        cyl(0.1, 0.32, -0.84, 0.16, 1.4, GOLD, n=24, tilt=(90, 0))


def video():
    with at(0, 0, 0.32, -10):
        sheet(1.95, 1.35, 0, 0, 0, TURQUOISE, thick=0.3)
        sheet(1.66, 1.06, 0, -0.12, 0.14, CREAM, thick=0.12)
        puff(smooth([(-0.28, -0.36), (0.42, 0), (-0.28, 0.36)], 2), 0.18, 0.06, RED, 0, -0.22, 0.67)
        for s in (-1, 1):
            cyl(0.06, 0.34, s * 0.5, 0, -0.3, "wood", top=0.09, n=16)


def mistakes():
    with at(0, 0.05, 0.1, 8):
        sheet(1.5, 1.7, -0.08, 0.1, 0, CREAM, thick=0.14)
        for a in (-45, 45):
            puff(plate_line(0.84, 0.17, 0.05, 0, -0.085), 0.1, 0.035, RED, -0.3, -0.02, 1.12, tilt=(0, a))
        tick(0.2, -0.04, 0.55, 0.62, LEAF)
    pencil(0.36, -0.36, 0.42, 0.78, (6, 24), TURQUOISE)


# ─── What is counted ───


def heart():
    pillow(heart_shape(1.02, 96), 0.95, RED, z=1.0, middle=(0, 0.12))
    ball(0.15, -0.5, -0.3, 1.42, "#ffcfc8", (1.25, 0.35, 0.8), detail=3)


def xp():
    """A glazed star tile: what the walls of the app's world are made of"""
    puff(eight(1.05), 0.34, 0.1, COBALT, z=1.0)
    puff(eight(0.82), 0.2, 0.06, GOLD, y=-0.14, z=1.0)
    puff(eight(0.5), 0.14, 0.045, CREAM, y=-0.24, z=1.0)
    puff(star(0.27, 0.13, 4, round_=1), 0.1, 0.035, TURQUOISE, y=-0.31, z=1.0)


def facets(b, r=1.0):
    n = 8
    rings = []
    for radius, height, shift in ((0.56, 0.52, 0.5), (0.86, 0.34, 0), (1.0, 0.06, 0.5), (1.0, 0.0, 0.5)):
        rings.append([b.verts.new((math.cos((i + shift) * math.tau / n) * radius * r, math.sin((i + shift) * math.tau / n) * radius * r, height * r)) for i in range(n)])
    tip = b.verts.new((0, 0, -0.98 * r))
    mid = [b.verts.new((math.cos(i * math.tau / n) * 0.56 * r, math.sin(i * math.tau / n) * 0.56 * r, -0.42 * r)) for i in range(n)]
    top, crown, girdle, low = rings
    b.faces.new(top)
    for i in range(n):
        j = (i + 1) % n
        b.faces.new((crown[j], top[j], top[i]))
        b.faces.new((top[i], crown[i], crown[j]))
        b.faces.new((crown[i], girdle[i], crown[j]))
        b.faces.new((crown[j], girdle[i], girdle[j]))
        b.faces.new((girdle[i], low[i], low[j], girdle[j]))
        b.faces.new((low[i], mid[i], mid[j]) if False else (low[i], mid[j], low[j]))
        b.faces.new((low[i], mid[i], mid[j]))
        b.faces.new((mid[i], tip, mid[j]))
    bmesh.ops.recalc_face_normals(b, faces=b.faces)


def stone(m="#35b6dd", x=0.0, y=0.0, z=1.05, r=1.0, tilt=(-7, 5)):
    """Cut like a diamond. Every facet has its own shade, because real glass gets lost at 24 pixels"""
    mesh = kit._mesh(("gem", r), lambda b: facets(b, r))
    colors = {"#35b6dd": ("#8fe3f4", "#4cc6e6", "#22a2d0", "#157fb2", "#c9f4fb")}.get(m, (m,) * 5)
    if len(mesh.materials) < 5:
        mesh.materials.clear()
        for face in mesh.polygons:
            face.use_smooth = False
        for color in colors:
            glass = mat(color).copy()
            glass.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.08
            glass.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = 0.7
            mesh.materials.append(glass)
        for face in mesh.polygons:
            n = face.normal
            face.material_index = 4 if n.z > 0.95 else (0 if n.x < -0.2 else 1 if n.x < 0.35 else 2) if n.z > 0 else (1 if n.x < -0.25 else 2 if n.x < 0.3 else 3)
    return kit._put(mesh, None, x, y, z, 11, tilt=tilt)


def gem():
    stone()
    for x, z, s in ((-0.92, 1.72, 0.16), (0.98, 1.5, 0.11)):
        puff(star(s * 1.5, s * 0.45, 4), 0.06, 0.02, "#ffffff", x, -0.2, z)


def flame():
    line = smooth(FLAME, 3)
    middle = (0.02, -0.3)
    pillow(line, 0.8, "#ee5a2a", z=1.0, middle=middle)
    pillow([(x * 0.64 + 0.02, y * 0.6 - 0.26) for x, y in line], 0.5, "#f9a12e", y=-0.24, z=1.0, middle=(0.03, -0.44))
    pillow([(x * 0.34 + 0.03, y * 0.34 - 0.48) for x, y in line], 0.3, "#ffe59a", y=-0.42, z=1.0, middle=(0.04, -0.58))


def shield():
    line = smooth([(-0.86, 0.72), (-0.4, 0.8), (0, 1.0), (0.4, 0.8), (0.86, 0.72), (0.84, 0.0), (0.56, -0.62), (0, -1.02), (-0.56, -0.62), (-0.84, 0.0)], 2)
    puff(line, 0.42, 0.13, "#6fc6df", z=1.0)
    puff([(x * 0.78, y * 0.78) for x, y in line], 0.2, 0.06, CREAM, y=-0.16, z=1.0)
    puff(star(0.5, 0.17, 6), 0.14, 0.045, "#3aa5cd", y=-0.27, z=1.0)


def lock():
    ring = [(math.cos(a) * 0.52, math.sin(a) * 0.52) for a in (math.radians(i * 180 / 20) for i in range(21))]
    inner = [(math.cos(a) * 0.33, math.sin(a) * 0.33) for a in (math.radians(180 - i * 180 / 20) for i in range(21))]
    puff([(0.52, -0.4), *ring, (-0.52, -0.4), (-0.33, -0.4), *inner, (0.33, -0.4)], 0.22, 0.08, "steel", z=1.32)
    puff(plate_line(1.6, 1.12, 0.24), 0.52, 0.12, GOLD, z=0.06)
    cyl(0.17, 0.06, 0, -0.25, 0.68, "dark", n=32, tilt=(90, 0))
    puff([(-0.07, 0), (0.07, 0), (0.05, 0.3), (-0.05, 0.3)], 0.06, 0.01, "dark", 0, -0.27, 0.36)


# ─── Rewards and gifts ───


def roses():
    for x, y, z, r, m in ((0, 0.1, 1.72, 0.34, RED), (-0.5, 0.05, 1.52, 0.3, "pink"), (0.5, 0.05, 1.52, 0.3, "#f6d267"),
                          (-0.24, -0.26, 1.34, 0.3, "#f6d267"), (0.27, -0.26, 1.34, 0.31, RED), (-0.68, 0.12, 1.2, 0.24, RED), (0.7, 0.12, 1.2, 0.24, "pink")):
        rose(x, y, z, r, m)
    for i, (x, z, a) in enumerate(((-0.72, 1.35, 40), (0.74, 1.35, -40), (-0.32, 1.8, 22), (0.34, 1.8, -22))):
        puff(leaf_shape(0.52, 0.17), 0.08, 0.03, LEAF, x, 0.2, z, tilt=(0, -a))
    turned([(0.1, 0), (0.24, 0.24), (0.5, 0.8), (0.82, 1.24), (0.72, 1.2), (0.3, 0.7)], z=0.02, m=mat("suzani", 0.9), n=48, ribs=12, depth=0.1)
    turned([(0.27, -0.09), (0.31, 0), (0.27, 0.09)], z=0.36, m=TURQUOISE, n=32)
    for s in (-1, 1):
        puff(smooth([(0, -0.03), (s * 0.4, -0.2), (s * 0.44, 0.2), (0, 0.03)][:: s], 2), 0.12, 0.04, TURQUOISE, 0, -0.34, 0.38)


def target():
    with at(0, 0, 1.0, -16):
        for i, (r, m) in enumerate(((0.98, RED), (0.76, CREAM), (0.54, RED), (0.32, CREAM), (0.15, GOLD))):
            cyl(r, 0.2, 0, -i * 0.05, 0, m, n=64, soft=0.05, tilt=(90, 0))
        cable((0, -0.3, 0), (1.0, -0.72, 0.86), "wood", 0.05)
        for a in (0, 90):
            puff([(-0.02, 0), (0.17, 0.12), (0.17, 0.5), (0, 0.36), (-0.17, 0.5), (-0.17, 0.12)], 0.04, 0.012, TURQUOISE, 0.76, -0.62, 0.65, a, tilt=(18, 49))
    for s in (-1, 1):
        cable((s * 0.42, 0.25, 0.4), (s * 0.62, 0.5, 0.0), "wood", 0.07)


def sprout():
    turned([(0.52, 0), (0.62, 0.06), (0.74, 0.62), (0.82, 0.64), (0.82, 0.8), (0.7, 0.8), (0.66, 0.66)], m=mat("girih", 0.95), n=48)
    cyl(0.7, 0.06, z=0.66, m="#7a4f33", n=48, soft=0.02)
    cyl(0.055, 0.62, z=0.68, m=LEAF, top=0.045, n=16, soft=0)
    for x, z, a, size, m in ((0.02, 1.2, -58, 0.95, LEAF), (-0.02, 1.12, 56, 0.85, "#86bf55"), (0, 1.26, -4, 0.78, "#74b24f")):
        puff(leaf_shape(size, size * 0.34), 0.13, 0.055, m, x, 0, z, tilt=(12, -a))


def flag():
    """The first summit"""
    mountain(0, 0.05, 1.12, 1.62, seed=3, snow=0.6, z=0)
    mountain(0.62, 0.3, 0.62, 0.86, seed=5, snow=0.5, z=0)
    cyl(0.04, 0.66, 0, 0.05, 1.5, "wood", n=12, soft=0)
    ball(0.07, 0, 0.05, 2.2, GOLD, detail=2)
    puff(smooth([(0, 0), (0.62, 0.06), (0.52, 0.22), (0.62, 0.4), (0, 0.42)], 1), 0.08, 0.025, RED, 0.03, 0.05, 1.72)


def compass():
    with at(0, 0, 0.98, -10):
        cyl(0.98, 0.26, 0, 0.12, 0, GOLD, n=64, soft=0.08, tilt=(90, 0))
        cyl(0.8, 0.06, 0, -0.12, 0, CREAM, n=64, soft=0.02, tilt=(90, 0))
        puff(star(0.72, 0.2, 4), 0.06, 0.02, "#d9c9a4", 0, -0.2, 0)
        for a, m in ((-32, RED), (148, COBALT)):
            puff([(-0.13, 0), (0, 0.62), (0.13, 0)], 0.09, 0.02, m, 0, -0.26, 0, tilt=(0, -a))
        ball(0.1, 0, -0.3, 0, GOLD, detail=3)
        turned([(0.1, 0), (0.12, 0.1), (0.06, 0.14)], 0, 0.02, 0.96, GOLD, 24)


def crown():
    n, r = 5, 0.86
    pattern = []
    for i in range(80):
        a = i * math.tau / 80
        wave = abs(((i / 80 * n) % 1) - 0.5) * 2
        pattern.append((a, 0.42 + 0.62 * wave**1.2))

    def make(b):
        for a, h in pattern:
            pass
        low = [b.verts.new((math.cos(a) * r * 0.9, math.sin(a) * r * 0.9, 0)) for a, _ in pattern]
        high = [b.verts.new((math.cos(a) * r * (1 + 0.12 * h), math.sin(a) * r * (1 + 0.12 * h), h)) for a, h in pattern]
        inner = [b.verts.new((math.cos(a) * (r * (1 + 0.12 * h) - 0.1), math.sin(a) * (r * (1 + 0.12 * h) - 0.1), h)) for a, h in pattern]
        floor = [b.verts.new((math.cos(a) * r * 0.8, math.sin(a) * r * 0.8, 0)) for a, _ in pattern]
        for i in range(len(pattern)):
            j = (i + 1) % len(pattern)
            for one, two in ((low, high), (high, inner), (inner, floor)):
                b.faces.new((one[i], one[j], two[j], two[i]))
        bmesh.ops.recalc_face_normals(b, faces=b.faces)

    with at(0, 0, 0.35, -18):
        kit._put(kit._mesh(("crown",), make, True), GOLD, tilt=(10, 0))
        turned([(r * 0.93, 0), (r * 0.98, 0.06), (r * 0.98, 0.18), (r * 0.93, 0.24)], m="#d98f1f", n=64)
        turned([(0.74, 0.1), (0.7, 0.5), (0.4, 0.78), (0.05, 0.86)], m=RED, n=48)
        for i in range(n):
            a = i * math.tau / n
            ball(0.12, math.cos(a) * r * 1.12, math.sin(a) * r * 1.12, 1.1 - math.sin(a) * 0.16, CREAM, detail=3)
            b = a + math.pi / n
            ball(0.1, math.cos(b) * r, math.sin(b) * r, 0.14 - math.sin(b) * 0.1, (TURQUOISE, COBALT)[i % 2], detail=3)


def harvest():
    turned([(0.62, 0), (0.7, 0.05), (0.92, 0.66), (0.98, 0.7), (0.94, 0.78), (0.84, 0.72)], z=0.02, m="#c98b4a", n=96, ribs=32, depth=0.025)
    for h in (0.18, 0.42):
        turned([(0.72 + h * 0.36, 0), (0.76 + h * 0.36, 0.05), (0.72 + h * 0.36, 0.1)], z=h, m="#a96a33", n=64)
    for i, (x, y, z, r, m) in enumerate(((-0.42, -0.2, 0.92, 0.32, RED), (0.28, -0.36, 0.92, 0.32, "#e2b93b"), (0.5, 0.2, 0.95, 0.3, RED), (-0.12, 0.3, 1.0, 0.32, LEAF),
                                        (0.02, -0.04, 1.26, 0.32, RED), (-0.6, 0.3, 0.86, 0.26, "#e2b93b"))):
        turned([(0.1, 0.07), (0.62, 0.16), (0.96, 0.62), (0.98, 1.04), (0.7, 1.46), (0.3, 1.54), (0.04, 1.4)], x, y, z - r * 0.8, m, 32, size=r)
        cyl(0.025, 0.14, x, y, z + r * 0.62, "wood_dark", n=8, soft=0)
        if i in (1, 4):
            puff(leaf_shape(0.3, 0.1), 0.05, 0.02, LEAF, x + 0.02, y - 0.02, z + r * 0.72, tilt=(0, 55))


def bag():
    puff(plate_line(1.56, 1.32, 0.12), 0.8, 0.12, TURQUOISE, z=0.05)
    puff(eight(0.42), 0.12, 0.04, CREAM, 0, -0.42, 0.68)
    puff(eight(0.24), 0.08, 0.025, GOLD, 0, -0.5, 0.68)
    for y in (-0.26, 0.26):
        ring = [(math.cos(a) * 0.4, math.sin(a) * 0.5) for a in (math.radians(i * 180 / 20) for i in range(21))]
        inner = [(math.cos(a) * 0.29, math.sin(a) * 0.39) for a in (math.radians(180 - i * 180 / 20) for i in range(21))]
        puff([(0.4, -0.12), *ring, (-0.4, -0.12), (-0.29, -0.12), *inner, (0.29, -0.12)], 0.1, 0.035, COBALT, 0, y, 1.4)


def diploma():
    with at(0, 0, 0.1, -8):
        sheet(1.95, 1.4, 0, 0, 0.16, "#e9cf97", thick=0.14)
        sheet(1.7, 1.16, 0, -0.07, 0.28, CREAM, thick=0.06)
        for w, z in ((1.0, 1.16), (0.72, 0.94), (0.5, 0.74)):
            box(w, 0.03, 0.09, -0.12, -0.12, z, COBALT if w == 1.0 else "#b9ccd8", soft=0.01)
        for s in (-1, 1):
            puff([(-0.11, -0.55), (0, -0.44), (0.11, -0.55), (0.11, 0), (-0.11, 0)], 0.06, 0.015, RED, 0.56 + s * 0.13, -0.16, 0.44, tilt=(0, s * 14))
        puff(star(0.34, 0.28, 12, round_=1), 0.16, 0.05, GOLD, 0.56, -0.2, 0.48)


def car():
    with at(0, 0, 0.12, -28):
        box(2.0, 0.92, 0.42, 0, 0, 0.2, RED, soft=0.14)
        box(1.1, 0.8, 0.44, -0.06, 0, 0.58, RED, soft=0.15)
        box(1.14, 0.62, 0.27, -0.06, 0, 0.66, "#bfe4ee", soft=0.06)
        box(0.86, 0.84, 0.27, -0.06, 0, 0.66, "#bfe4ee", soft=0.06)
        box(0.09, 0.86, 0.3, -0.06, 0, 0.64, RED, soft=0.02)
        for x in (-0.6, 0.6):
            for s in (-1, 1):
                cyl(0.25, 0.16, x, s * 0.4 + 0.08, 0.24, "dark", n=32, tilt=(90, 0))
                cyl(0.13, 0.18, x, s * 0.4 + 0.09, 0.24, CREAM, n=24, tilt=(90, 0))
        for y in (-0.3, 0.3):
            ball(0.09, 1.0, y, 0.46, "#ffe08a", (0.5, 1, 1), detail=2)
        box(0.06, 0.6, 0.1, 1.0, 0, 0.26, CREAM, soft=0.02)


def hose(points, r, m, thin=0.72):
    """A round handle along the points (x, z), which gets thinner towards its ends"""
    curve = bpy.data.curves.new("hose", "CURVE")
    curve.dimensions, curve.bevel_depth, curve.bevel_resolution = "3D", r, 6
    spline = curve.splines.new("NURBS")
    spline.points.add(len(points) - 1)
    for i, (point, (x, z)) in enumerate(zip(spline.points, points)):
        point.co, point.radius = (x, 0, z, 1), thin + (1 - thin) * math.sin(math.pi * i / (len(points) - 1))
    spline.use_endpoint_u, spline.order_u, spline.resolution_u = True, 4, 10
    thing = bpy.data.objects.new("hose", curve)
    bpy.context.scene.collection.objects.link(thing)
    bpy.context.view_layer.update()
    mesh = bpy.data.meshes.new_from_object(thing.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(thing)
    for face in mesh.polygons:
        face.use_smooth = True
    return kit._put(mesh, m)


def trophy():
    deep = "#e09a1f"
    box(1.16, 1.16, 0.36, m=mat("girih", 0.62), soft=0.08)
    # The foot and the stem
    turned(smooth_line([(0.44, 0), (0.45, 0.05), (0.4, 0.12), (0.22, 0.2), (0.12, 0.32), (0.1, 0.52)]), z=0.36, m=GOLD, n=64)
    ball(0.17, 0, 0, 0.93, deep, (1, 1, 0.62), detail=4)
    # The bowl, open at the top
    wall_ = smooth_line([(0.1, 0.96), (0.3, 1.0), (0.52, 1.14), (0.66, 1.36), (0.72, 1.62), (0.75, 1.92)])
    turned(wall_ + [(0.81, 1.97), (0.82, 2.02), (0.78, 2.06), (0.7, 2.03)] + smooth_line([(0.68, 1.9), (0.64, 1.62), (0.56, 1.36), (0.36, 1.18), (0.02, 1.1)]), m=GOLD, n=96)
    # Both ends of the handles are inside its wall
    for s in (-1, 1):
        hose([(s * x, z) for x, z in ((0.7, 1.84), (0.92, 1.9), (1.16, 1.86), (1.2, 1.58), (1.04, 1.3), (0.8, 1.2), (0.55, 1.22))], 0.085, deep)
    # The star stands before the wall and leans like it
    puff(star(0.38, 0.185, 5), 0.13, 0.022, CREAM, 0, -0.75, 1.55, tilt=(-9, 0))


def smooth_line(points, steps=5):
    """A soft line through all points"""
    line = []
    ends = [points[0], *points, points[-1]]
    for a, b, c, d in zip(ends, ends[1:], ends[2:], ends[3:]):
        for i in range(steps):
            t = i / steps
            line.append(tuple(0.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - w) * t * t + (3 * q - p - 3 * r + w) * t**3) for p, q, r, w in zip(a, b, c, d)))
    return line + [points[-1]]


def gift():
    box(1.5, 1.4, 1.0, 0, 0, 0.02, mat("ikat", 0.9), turn=-18, soft=0.08)
    box(1.66, 1.56, 0.34, 0, 0, 0.98, TURQUOISE, turn=-18, soft=0.08)
    with at(turn=-18):
        box(0.3, 1.44, 1.03, 0, 0, 0.02, GOLD, soft=0.05)
        box(0.32, 1.6, 0.36, 0, 0, 0.99, GOLD, soft=0.05)
        box(1.7, 0.32, 0.36, 0, 0, 0.99, GOLD, soft=0.05)
        for s in (-1, 1):
            loop = smooth([(0, -0.05), (s * 0.5, -0.12), (s * 0.68, 0.24), (s * 0.4, 0.48), (0, 0.06)][:: s], 2)
            puff(loop, 0.26, 0.09, GOLD, 0, 0, 1.42)
        ball(0.15, 0, 0, 1.46, "#dd971f", detail=3)


def cake():
    cyl(1.05, 0.1, m=CREAM, n=64)
    cyl(0.88, 0.62, z=0.1, m="#f3a6ae", n=64, soft=0.08)
    cyl(0.62, 0.5, z=0.72, m=CREAM, n=64, soft=0.08)
    for i in range(14):
        a = i * math.tau / 14
        ball(0.13, math.cos(a) * 0.82, math.sin(a) * 0.82, 0.74, CREAM, detail=2)
        ball(0.075, math.cos(a) * 0.89, math.sin(a) * 0.89, 0.34, RED if i % 2 else GOLD, detail=2)
    for i in range(3):
        a = math.radians(-90 + i * 120)
        x, y = math.cos(a) * 0.27, math.sin(a) * 0.27
        cyl(0.055, 0.42, x, y, 1.2, (TURQUOISE, COBALT, RED)[i], n=16, soft=0)
        ball(0.075, x, y, 1.74, "#f9a12e", (1, 1, 1.7), detail=2)


def ring():
    band = [(math.cos(a) * 0.74, math.sin(a) * 0.74) for a in (i * math.tau / 64 for i in range(64))]
    hole = [(math.cos(a) * 0.56, math.sin(a) * 0.56) for a in (i * math.tau / 64 for i in range(64))]
    with at(turn=-24):
        puff(band, 0.3, 0.085, GOLD, z=0.76, holes=[hole])
        turned([(0.12, 0), (0.3, 0.2), (0.34, 0.24)], z=1.42, m=GOLD, n=24)
        stone(z=1.9, r=0.42, tilt=(-4, 0))


def teddy():
    brown, light = "#b9783f", "#efd2a4"
    ball(0.62, 0, 0.05, 0.62, brown, (1, 0.85, 1), detail=4)
    ball(0.4, 0, -0.3, 0.6, light, (1, 0.6, 1.05), detail=4)
    ball(0.58, 0, -0.02, 1.52, brown, (1.08, 0.92, 0.95), detail=4)
    ball(0.25, 0, -0.5, 1.4, light, (1.1, 0.7, 0.85), detail=3)
    ball(0.085, 0, -0.7, 1.47, "dark", (1.3, 0.7, 0.9), detail=3)
    for s in (-1, 1):
        ball(0.22, s * 0.46, 0.02, 1.98, brown, detail=3)
        ball(0.13, s * 0.46, -0.13, 1.98, light, (1, 0.6, 1), detail=3)
        ball(0.062, s * 0.22, -0.52, 1.64, "dark", detail=3)
        ball(0.24, s * 0.62, -0.16, 0.9, brown, (0.85, 0.85, 1.35), detail=3)
        ball(0.29, s * 0.44, -0.5, 0.24, brown, detail=3)
        ball(0.17, s * 0.44, -0.72, 0.25, light, (1, 0.5, 1), detail=3)
        puff(smooth([(0, -0.02), (s * 0.3, -0.16), (s * 0.3, 0.16), (0, 0.02)][:: s], 2), 0.12, 0.04, RED, 0, -0.5, 1.03)
    ball(0.08, 0, -0.55, 1.03, "#a83029", detail=2)


def young():
    """The learning tree"""
    stand(1.0)
    with at(0, 0, 0.18):
        cyl(0.13, 0.75, m="wood", top=0.09, n=16, soft=0)
        for x, y, z, r, m in ((0, 0, 1.36, 0.58, "leaf"), (-0.42, -0.1, 1.05, 0.4, "leaf_light"), (0.44, -0.05, 1.08, 0.42, "leaf_dark"), (0.06, -0.3, 1.0, 0.38, "leaf")):
            ball(r, x, y, z, m, (1, 1, 0.92), 0.22, int(r * 50), 4)
        for x, y, z in ((-0.32, -0.46, 1.15), (0.22, -0.56, 1.32), (0.52, -0.38, 0.98)):
            ball(0.1, x, y, z, RED, detail=3)


def chest():
    with at(0, 0, 0.04, -20):
        box(1.7, 1.1, 0.72, m="wood", soft=0.07)
        half = [(math.cos(a) * 0.55, math.sin(a) * 0.5) for a in (math.radians(i * 180 / 24) for i in range(25))]
        puff(half, 1.7, 0.05, "wood", 0, 0, 0.76, 90)
        for x in (-0.62, 0.62):
            box(0.2, 1.16, 0.76, x, 0, 0, GOLD, soft=0.04)
            puff([(px * 1.06, pz * 1.07) for px, pz in half], 0.2, 0.04, GOLD, x, 0, 0.76, 90)
        box(1.74, 1.14, 0.1, 0, 0, 0.7, GOLD, soft=0.03)
        puff(eight(0.25), 0.12, 0.04, TURQUOISE, 0, -0.62, 0.72)


# ─── The places of the lessons on the map. They are seen like the map itself ───


def stop(m, edge, heart_, sign, on=CREAM):
    """A glazed tile that lies on the road"""
    line = [(round(x, 4), round(y, 4)) for x, y in eight(1.0)]
    slab(line, 0.2, 0, edge, soft=0.05)
    slab([(x * 0.97, y * 0.97) for x, y in line], 0.14, 0.17, m, soft=0.05)
    slab([(x * 0.7, y * 0.7) for x, y in line], 0.05, 0.29, heart_, soft=0.015)

    def flat(points, h=0.1):
        slab([(round(x, 4), round(y, 4)) for x, y in points], h, 0.33, on, soft=0.035)

    if sign == "done":
        flat([(-0.42, 0.0), (-0.28, 0.13), (-0.1, -0.06), (0.3, 0.34), (0.44, 0.2), (-0.1, -0.35)])
    elif sign == "next":
        flat(smooth([(-0.24, -0.4), (0.44, 0), (-0.24, 0.4)], 2))
    elif sign == "locked":
        flat(smooth([(-0.3, -0.34), (0.3, -0.34), (0.3, 0.1), (-0.3, 0.1)], 2))
        ring_ = [(math.cos(a) * 0.23, 0.12 + math.sin(a) * 0.26) for a in (math.radians(i * 180 / 16) for i in range(17))]
        flat([(0.23, 0.05), *ring_, (-0.23, 0.05), (-0.13, 0.05), *[(x * 0.56, 0.12 + (y - 0.12) * 0.6) for x, y in ring_[::-1]], (0.13, 0.05)], 0.08)
    else:
        flat(star(0.46, 0.21, 5))


STOPS_ = {
    "done": ("#12989f", "#0b6d74", "#0d7f88", "done", CREAM),
    "next": (GOLD, "#c07d15", "#e39a1c", "next", CREAM),
    # Left out, but it can be opened
    "open": ("#f7edd6", "#cdb98a", "#12989f", "next", CREAM),
    "locked": ("#e6d4ae", "#bfa677", "#d3bd90", "locked", "#8d7a55"),
    "review-done": ("#12989f", "#0b6d74", "#0d7f88", "star", GOLD),
    "review-next": (GOLD, "#c07d15", RED, "star", CREAM),
    "review-open": ("#f7edd6", "#cdb98a", "#12989f", "star", CREAM),
    "review-locked": ("#e6d4ae", "#bfa677", "#d3bd90", "star", "#8d7a55"),
}

ICONS = {f.__name__: f for f in (
    missions, reading, headphones, speaking, exam, flashcards, film, writing, video, mistakes, heart, xp, gem, flame, shield, lock, roses, target,
    sprout, flag, compass, crown, harvest, bag, diploma, car, trophy, gift, cake, ring, teddy, chest)}
ICONS["tree"] = young
for _name, _look in STOPS_.items():
    ICONS["stop-" + _name] = lambda look=_look: stop(*look)
ICONS["medal1"] = lambda: medal(GOLD, RED, "1")
ICONS["medal2"] = lambda: medal("#b9c6cf", TURQUOISE, "2")
ICONS["medal3"] = lambda: medal("#cf8a52", COBALT, "3")


def draw(name, folder, size, samples, threads):
    render.clear()
    scene = render.set_up(size, size, samples, True, threads)
    render.light(scene)
    home = bpy.data.collections.new("world")
    scene.collection.children.link(home)
    kit.begin(home)
    ICONS[name]()
    bpy.context.view_layer.update()

    # The camera looks a little from above, and the thing fills the picture
    tilt = math.radians(render.TILT if name.startswith("stop-") else 24)
    right, up = Vector((1, 0, 0)), Vector((0, math.sin(tilt), math.cos(tilt)))
    graph = bpy.context.evaluated_depsgraph_get()
    xs, ys = [], []
    for thing in home.objects:
        mesh = thing.evaluated_get(graph).to_mesh()
        for v in mesh.vertices:
            p = thing.matrix_world @ v.co
            xs.append(p.dot(right))
            ys.append(p.dot(up))
    cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
    camera = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
    camera.data.type = "ORTHO"
    camera.data.ortho_scale = max(max(xs) - min(xs), max(ys) - min(ys)) * 1.05
    camera.location = right * cx + up * cy + Vector((0, -math.cos(tilt), math.sin(tilt))) * 30
    camera.rotation_euler = (math.pi / 2 - tilt, 0, 0)
    scene.collection.objects.link(camera)
    scene.camera = camera
    started = time.time()
    render.shoot(scene, os.path.join(folder, name))
    print(f"{name}: {time.time() - started:.0f} s", flush=True)


if __name__ == "__main__":
    options = argparse.ArgumentParser()
    options.add_argument("folder")
    options.add_argument("names", nargs="*")
    options.add_argument("--size", type=int, default=384)
    options.add_argument("--samples", type=int, default=48)
    options.add_argument("--threads", type=int, default=6)
    options = options.parse_intermixed_args()
    for name in options.names or ICONS:
        draw(name, os.path.abspath(options.folder), options.size, options.samples, options.threads)
