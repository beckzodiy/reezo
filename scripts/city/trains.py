"""Trains that drive over the finished map: python trains.py <folder> [--sheets] [--ways [unit ...]] [--samples 32]

The pictures of the map have empty rails. This script draws every wagon once from all sides (a sheet for each kind of train, by
day and by night), and for each unit with rails a mask of where a train is seen, because it goes behind cliffs, towers and
through tunnels. The app puts them together, see src/components/tg/map/Train.tsx."""

import argparse
import json
import math
import os

import bpy
import numpy as np
from mathutils import Matrix, Vector
from PIL import Image

import grade
import kit
import regions
import render
from plan import LENGTH, PER_UNIT, PIXELS, TALL, TILT

HERE = os.path.dirname(os.path.abspath(__file__))
MAP = os.path.join(HERE, "../../public/map")
DATA = os.path.join(HERE, "../../src/components/tg/map/trains.json")
FLAT, HIGH = math.sin(math.radians(TILT)), math.cos(math.radians(TILT))  # how long the ground and a height look
EVERY = 5  # degrees between two pictures of a wagon. The app turns them by the rest
STEP = 0.15  # how far apart the points of a way are

#: Each kind: how large it is drawn, how large a cell is and how far down in it the wheels are, the wagons, and which of them
#: make a train. A wagon: how it is built, its first angle, how many angles, and after how many degrees it looks the same.
#: `long`, `wide` and `high` are for the shadow and the mask, `gap` is from one middle to the next one
KINDS = {
    "fast": {
        "size": 0.78, "cell": (188, 156), "down": 98, "long": 1.72, "wide": 0.5, "high": 0.62, "gap": 1.6, "speed": 1.25, "both": True,
        "wagons": {"nose": (lambda: kit.wagon(0, 0, 0, nose=1), 0, 72, 360), "middle": (lambda: kit.wagon(0, 0, 0), 0, 36, 180)},
        "train": [("nose", 0), ("middle", 0), ("middle", 0), ("nose", 180)],
    },
    "steam": {
        "size": 0.8 * 0.92, "cell": (116, 108), "down": 72, "long": 1.1, "wide": 0.44, "high": 0.55, "gap": 1.13, "speed": 0.8, "both": False,
        "wagons": {"engine": (kit.steam_engine, -30, 14, 360), "carriage": (kit.old_carriage, -30, 14, 360), "smoke": (None, 0, 1, 1)},
        "train": [("engine", 0), ("carriage", 0), ("carriage", 0), ("carriage", 0)],
        "smoke": [0.44, 0.74],  # where the chimney is: how far before the middle, and how high
    },
    "tram": {
        "size": 0.88 * 1.05, "cell": (156, 156), "down": 104, "long": 1.5, "wide": 0.54, "high": 0.85, "gap": 1.9, "speed": 0.8, "both": True,
        "wagons": {"tram": (kit.tram, 0, 36, 180)},
        "train": [("tram", 0)],
    },
}
ACROSS = 12  # cells in a row of a sheet


def smoke():
    kit.ball(0.36, 0, 0, 0.36, "cotton", (1.1, 1, 0.9), 0.3, 3, 2)


def cells_of(kind):
    """All pictures of a sheet: how to build it, and its angle"""
    return [(build or smoke, first + i * EVERY) for build, first, count, _ in kind["wagons"].values() for i in range(count)]


def draw_sheet(name, folder, samples):
    kind = KINDS[name]
    (w, h), cells = kind["cell"], cells_of(kind)
    rows = math.ceil(len(cells) / ACROSS)
    render.clear()
    scene = render.set_up(ACROSS * w, rows * h, samples, transparent=True, threads=5)
    render.light(scene)
    home = bpy.data.collections.new("world")
    scene.collection.children.link(home)
    place = lambda i: ((i % ACROSS * w + w / 2) / PER_UNIT, -(i // ACROSS * h + kind["down"]) / PER_UNIT / FLAT)
    for i, (build, angle) in enumerate(cells):
        kit.begin(home, Matrix.Translation((*place(i), 0)))
        with kit.at(0, 0, 0, angle, kind["size"]):
            build()
    # Nobody sees the ground, but its colour shines on the wagons
    kit.begin(home)
    ground = kit.box(400, 400, 0.02, 0, 0, -0.05, "#a5b97c", soft=0)
    ground = ground or home.objects[-1]
    ground.visible_camera = False
    render.look(scene, ACROSS * w / PER_UNIT / 2, -rows * h / PER_UNIT / FLAT / 2, ACROSS * w / PER_UNIT)
    render.shoot(scene, os.path.join(folder, name))


def save_sheet(name, folder):
    for look, end in ((grade.DAY, ""), (grade.NIGHT, "-night")):
        path = os.path.join(MAP, f"train-{name}{end}.webp")
        grade.picture(os.path.join(folder, name), look, True).save(path, quality=74, alpha_quality=80, method=6)
        print(path, os.path.getsize(path) // 1024, "KB")


def even(points, step):
    """Points along the same way that are equally far apart"""
    far = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(points, axis=0), axis=1))])
    at = np.linspace(0, far[-1], max(2, round(far[-1] / step) + 1))
    return np.stack([np.interp(at, far, points[:, k]) for k in range(points.shape[1])], -1), at


def longer(points, more):
    """The way goes on straight at both ends, so that a whole train finds a place there"""
    first, last = points[0] - points[1], points[-1] - points[-2]
    return np.concatenate([[points[0] + first / np.linalg.norm(first) * more], points, [points[-1] + last / np.linalg.norm(last) * more]])


def swept(points, at, half, low, high, seen, name):
    """What a train takes up on its whole way, a little larger. Its colour tells where it comes out of a tunnel"""
    import bmesh

    form = bmesh.new()
    color = form.loops.layers.color.new("seen")
    rings, shares = [], []
    for i, (x, y, z) in enumerate(points):
        before, after = points[max(0, i - 1)], points[min(len(points) - 1, i + 1)]
        side = np.array([before[1] - after[1], after[0] - before[0]])
        side = side / np.linalg.norm(side) * half
        rings.append([form.verts.new((x + s * side[0], y + s * side[1], z + up)) for s, up in ((-1, low), (1, low), (1, high), (-1, high))])
        ends = [1.0 if end is None else min(1, max(0, turn * (at[i] - end) / 0.25)) for end, turn in zip(seen, (1, -1))]
        shares.append(min(ends))
    for i in range(len(rings) - 1):
        for k in range(4):
            face = form.faces.new([rings[i][k], rings[i][(k + 1) % 4], rings[i + 1][(k + 1) % 4], rings[i + 1][k]])
            for loop, share in zip(face.loops, (shares[i], shares[i], shares[i + 1], shares[i + 1])):
                loop[color] = (share, share, share, 1)
    mesh = bpy.data.meshes.new(name)
    form.to_mesh(mesh)
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    nodes, links = material.node_tree.nodes, material.node_tree.links
    nodes.clear()
    paint, shine, out = nodes.new("ShaderNodeVertexColor"), nodes.new("ShaderNodeEmission"), nodes.new("ShaderNodeOutputMaterial")
    paint.layer_name = "seen"
    links.new(paint.outputs["Color"], shine.inputs["Color"])
    links.new(shine.outputs["Emission"], out.inputs["Surface"])
    mesh.materials.append(material)
    thing = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(thing)
    return thing


def draw_way(unit, folder):
    """The way of the trains of one unit, and the mask of where they are seen"""
    render.clear()
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples, scene.cycles.use_denoising, scene.cycles.max_bounces = 24, False, 0
    scene.render.resolution_x, scene.render.resolution_y = PIXELS, TALL
    scene.render.film_transparent = True
    scene.render.threads_mode, scene.render.threads = "FIXED", 4
    scene.view_settings.view_transform = "Raw"
    home = bpy.data.collections.new("world")
    scene.collection.children.link(home)
    top, near_ones = render.around(unit)
    for near, y in near_ones:
        kit.begin(home, Matrix.Translation((0, y, 0)))
        kit.tracks.clear()
        regions.build(near)
        if near == unit:
            (track,) = kit.tracks
    bpy.context.view_layer.update()
    kind = KINDS[track["kind"]]
    size, share = kind["size"], track["size"] / kind["size"]
    if track["kind"] != "fast":
        share = 1
    size *= share
    more = len(kind["train"]) * kind["gap"] * size
    points, at = even(np.array([tuple(p) for p in track["points"]]), STEP)
    for thing in home.objects:
        thing.is_holdout = True
    kit.begin(scene.collection)
    ground = kit.box(60, 60, 0.02, 0, top - LENGTH / 2, -0.03, "stone", soft=0)
    (ground or scene.collection.objects[-1]).is_holdout = True
    # The train itself, and its shadow on the ground
    swept(points, at, kind["wide"] * size * 0.62, 0.0, kind["high"] * size + 0.14, track["seen"], "train")
    swept(points, at, kind["wide"] * size / 2 + (0.05 if track["kind"] == "steam" else 0.5 * size), -0.03, 0.012, track["seen"], "shadow")
    render.look(scene, 0, top - LENGTH / 2)

    # The table for the app begins and ends so far outside that a whole train is hidden there
    points, at = even(longer(points, more), STEP)
    middle = top - LENGTH / 2
    flat = np.stack([PIXELS / 2 + points[:, 0] * PER_UNIT, TALL / 2 - ((points[:, 1] - middle) * FLAT + points[:, 2] * HIGH) * PER_UNIT], -1)
    turns = np.unwrap(np.arctan2(np.gradient(points[:, 1]), np.gradient(points[:, 0])))
    turns = np.degrees(turns)
    inside = [i for i in range(len(flat)) if more - 0.01 <= at[i] <= at[-1] - more + 0.01]
    room = 70 * share
    x0, x1 = max(0, flat[inside, 0].min() - room), min(PIXELS, flat[inside, 0].max() + room)
    y0, y1 = max(0, flat[inside, 1].min() - (130 if "smoke" in kind else room)), min(TALL, flat[inside, 1].max() + room)
    box = [int(x0) // 4 * 4, int(y0) // 4 * 4, math.ceil(x1 / 4) * 4, math.ceil(y1 / 4) * 4]
    scene.render.use_border, scene.render.use_crop_to_border = True, True
    scene.render.border_min_x, scene.render.border_max_x = box[0] / PIXELS, box[2] / PIXELS
    scene.render.border_min_y, scene.render.border_max_y = 1 - box[3] / TALL, 1 - box[1] / TALL
    path = os.path.join(folder, f"way-{unit}.png")
    scene.render.image_settings.file_format, scene.render.image_settings.color_mode = "PNG", "RGBA"
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    drawn = np.asarray(Image.open(path).convert("RGBA")).astype(np.float32) / 255
    seen = drawn[..., 0] * drawn[..., 3]
    # Half as large is enough
    mask = Image.fromarray((np.clip(seen, 0, 1) * 255).astype(np.uint8)).resize(((box[2] - box[0]) // 2, (box[3] - box[1]) // 2), Image.BOX)
    clear = Image.new("RGBA", mask.size, (0, 0, 0, 0))
    clear.putalpha(mask)
    clear.save(os.path.join(MAP, f"train-way-{unit}.webp"), lossless=True, method=6)

    # From where to where on the way something of a train is seen
    half = kind["high"] * size * HIGH * PER_UNIT / 2
    cells = [(int(x - box[0]), int(y - box[1] - half)) for x, y in flat]
    open_ = [i for i, (x, y) in enumerate(cells) if 0 <= x < seen.shape[1] and 0 <= y < seen.shape[0] and seen[y, x] > 0.2]
    visible = [at[open_[0]], at[open_[-1]]]
    line = {
        "kind": track["kind"], "size": round(share, 3), "box": [box[0], box[1], box[2] - box[0], box[3] - box[1]], "step": round(at[1], 4),
        "seen": [round(float(v), 2) for v in visible],
        "way": [[round(float(x - box[0]), 1), round(float(y - box[1]), 1), round(float(a), 1)] for (x, y), a in zip(flat, turns)],
    }
    if track["stop"]:
        line["stop"] = round(more + track["stop"], 2)
    if track["count"]:
        line["count"] = track["count"]
    print(unit, line["box"], len(line["way"]), "points", os.path.getsize(os.path.join(MAP, f"train-way-{unit}.webp")) // 1024, "KB")
    return line


def shadow_of(kind):
    """How far the shadow of its roof falls, in pixels on the ground"""
    x, y, z = render.SUN
    return [round(-x / z * kind["high"] * kind["size"] * PER_UNIT, 1), round(y / z * kind["high"] * kind["size"] * PER_UNIT * FLAT, 1)]


def tell(name):
    kind, first, wagons = KINDS[name], 0, {}
    for key, (_, begin, count, same) in kind["wagons"].items():
        wagons[key] = {"first": first, "from": begin, "count": count, "same": same}
        first += count
    size = kind["size"]
    said = {
        "cell": kind["cell"], "down": kind["down"], "across": ACROSS, "wagons": wagons, "train": kind["train"],
        "long": round(kind["long"] * size, 3), "wide": round(kind["wide"] * size, 3), "gap": round(kind["gap"] * size, 3),
        "shadow": shadow_of(kind), "speed": kind["speed"], "both": kind["both"],
    }
    if "smoke" in kind:
        said["smoke"] = [round(kind["smoke"][0] * size, 3), round(kind["smoke"][1] * size * HIGH * PER_UNIT, 1)]
    return said


if __name__ == "__main__":
    options = argparse.ArgumentParser()
    options.add_argument("folder")
    options.add_argument("--sheets", nargs="*", help="the kinds to draw, or none for all")
    options.add_argument("--ways", nargs="*", type=int, help="the units with rails")
    options.add_argument("--samples", type=int, default=32)
    options = options.parse_args()
    folder = os.path.abspath(options.folder)
    os.makedirs(folder, exist_ok=True)
    if options.sheets is not None:
        for name in options.sheets or KINDS:
            draw_sheet(name, folder, options.samples)
            save_sheet(name, folder)
    data = json.load(open(DATA)) if os.path.exists(DATA) else {"lines": {}}
    data = {"unit": PER_UNIT, "flat": round(FLAT, 4), "every": EVERY, "kinds": {name: tell(name) for name in KINDS}, "lines": data["lines"]}
    for unit in options.ways if options.ways else ([48, 52, 68, 81] if options.ways is not None else []):
        data["lines"][str(unit)] = draw_way(unit, folder)
    data["lines"] = dict(sorted(data["lines"].items(), key=lambda e: int(e[0])))
    with open(DATA, "w") as file:
        json.dump(data, file, separators=(",", ":"))
        file.write("\n")
