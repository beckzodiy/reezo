"""Snow for the New Year mode: a real layer on everything that the sky can see, so that it gets the same light and shadow
as the rest. render.py --snow uses it.

The world is looked at from straight above on a fine grid. There are two layers: one on the ground, which also goes on under
the trees, and one on the things that stand on it. Where something breaks off or gets steep, the snow ends with a round
edge. Roads, squares, water and rails stay clear, so that the way is always easy to see and trains can drive."""

import bpy  # has to be the first one of Blender
import numpy as np
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree

import kit
from plan import LENGTH, WIDTH

#: The size of the grid, in units. Both ends of a unit lie on it, so that the pictures fit together there
CELL = 0.025
CELL_Y = LENGTH / round(LENGTH / CELL)
#: What lies lower belongs to the ground
LOW = 0.27
#: A step of this height between two points of the grid is an edge, on things and on the ground
STEP, STEP_LOW = 0.13, 0.35
#: How far from its edge the snow has its full height, in cells
ROUND = 9
#: Nothing stays on these materials: water, streets, the bed of rails, lamps and what is polished
CLEAR = ("water", "paving", "lamp", "steel", "mirror", "glass", "#e6f7fb", "#eef9fc", "#bfe6f1", "#2f9fc0", "#46bccb", "#72d3d3", "#2f8fc4", "#2f6f92",
         "#3a86ab", "#cfe6ee", "#aba69c", "#b9b3a7", "#7d8388", "#6d747a", "#8f949a", "#b9b0a0", "#8b8076")
FIRS = ("#3d6b4a", "#477a52")
SIDES = ((0, 1), (0, -1), (1, 1), (1, -1))


def _shape(key, name):
    """How deep the snow is on something, and how much of it stays on a slope: 1 is only what is flat"""
    kind = key[0] if key else ""
    if kind == "turned":  # domes. Their tiles have to be seen
        return (0.07, 0.3) if name.startswith(FIRS) else (0.11, 0.8)
    if kind == "ball":  # crowns of trees, bushes
        return 0.13, 0.5
    if kind == "mountain":
        return 0.1, 0.5
    if kind == "palm":
        return 0.05, 0.6
    return 0.14, 0.42


def _collect(home):
    """All faces of the world that look up: on the ground and above it"""
    keys = {mesh.name: key for key, mesh in kit._meshes.items()}
    parts = ([], [])
    for thing in home.objects:
        mesh = thing.data
        if not isinstance(mesh, bpy.types.Mesh) or not len(mesh.polygons):
            continue
        material = thing.material_slots[0].material if thing.material_slots else None
        name = material.name if material else ""
        key = keys.get(mesh.name)
        points = np.empty(len(mesh.vertices) * 3, dtype=np.float32)
        mesh.vertices.foreach_get("co", points)
        turn = np.array(thing.matrix_world, dtype=np.float64)
        points = points.reshape(-1, 3) @ turn[:3, :3].T + turn[:3, 3]
        mesh.calc_loop_triangles()
        corners = np.empty(len(mesh.loop_triangles) * 3, dtype=np.int32)
        mesh.loop_triangles.foreach_get("vertices", corners)
        corners = corners.reshape(-1, 3)
        a, b, c = points[corners[:, 0]], points[corners[:, 1]], points[corners[:, 2]]
        up = np.cross(b - a, c - a)[:, 2]
        seen = np.abs(up) > 1e-9 if key and key[0] == "palm" else up > 1e-9  # a leaf has no thickness
        if not seen.any():
            continue
        deep, lean = (0.0, 2.0) if name.startswith(CLEAR) or thing.get("clear") else _shape(key, name)
        parts[0 if points[:, 2].max() < LOW else 1].append((points, corners[seen], deep, lean))
    return parts


def _look(parts, xs, ys):
    """What is seen from above: its height, how flat it is there, how deep snow may lie and how much of it stays"""
    shape = (len(ys), len(xs))
    high, flat, deep, lean = np.full(shape, np.nan), np.zeros(shape), np.zeros(shape), np.zeros(shape)
    if not parts:
        return high, flat, deep, lean
    points, faces, owner, first = [], [], [], 0
    for i, (p, f, _, _) in enumerate(parts):
        points.append(p)
        faces.append(f + first)
        owner.append(np.full(len(f), i))
        first += len(p)
    owner = np.concatenate(owner)
    tree = BVHTree.FromPolygons(np.concatenate(points).tolist(), np.concatenate(faces).tolist(), all_triangles=True)
    down, cast = Vector((0, 0, -1)), tree.ray_cast
    for i, y in enumerate(ys):
        for j, x in enumerate(xs):
            spot, normal, face, _ = cast((x, y, 60.0), down)
            if face is not None:
                part = parts[owner[face]]
                high[i, j], flat[i, j], deep[i, j], lean[i, j] = spot.z, abs(normal.z), part[2], part[3]
    return high, flat, deep, lean


def _beside(grid, axis, step, empty):
    """For every cell what is in the one beside it, and `empty` outside"""
    out = np.roll(grid, step, axis)
    edge = [slice(None)] * 2
    edge[axis] = 0 if step > 0 else -1
    out[tuple(edge)] = empty
    return out


def _calm(lies, may, times):
    """Takes away crumbs and small holes, and makes ragged borders smooth"""
    for _ in range(times):
        full = np.pad(lies.astype(np.int32), 2, mode="edge")
        lies = (sum(np.roll(full, (i, j), (0, 1)) for i in range(-2, 3) for j in range(-2, 3))[2:-2, 2:-2] > 12) & may
    return lies


def _inside(lies, high, most, step):
    """How many cells it is to the edge of the snow: 1 at the edge itself"""
    heights = np.where(lies, high, np.nan)
    left = lies.copy()
    for side in SIDES:
        with np.errstate(invalid="ignore"):
            left &= np.abs(_beside(heights, *side, np.nan) - heights) < step
    far = lies.astype(np.int32)
    for _ in range(most):
        far += left
        left = left & np.logical_and.reduce([_beside(left, *side, False) for side in SIDES])
    return far


def _soft(grid, times, step):
    """Makes it smooth, but not across an edge"""
    for _ in range(times):
        total = grid.copy()
        for side in SIDES:
            near = _beside(grid, *side, np.nan)
            with np.errstate(invalid="ignore"):
                total += np.where(np.abs(near - grid) < step, near, grid)
        grid = total / 5
    return grid


def _drifts(xs, ys, top):
    """Low waves on the ground, from 0 to 1. At both ends of a unit they only depend on the way to that end, so that they fit
    to the picture beside it"""
    few_x, few_y = xs[::8], ys[::8]

    def waves(begin):
        return np.array([[noise.noise((x * 0.7, (y - begin) * 0.7, 3)) + 0.5 * noise.noise((x * 1.9, (y - begin) * 1.9, 9)) for x in few_x] for y in few_y])

    share = np.clip((top - few_y) / LENGTH * 2 - 0.5, 0, 1)[:, None]
    small = waves(top) * (1 - share) + waves(top - LENGTH) * share
    rows = np.array([np.interp(xs, few_x, row) for row in small])
    full = np.array([np.interp(-ys, -few_y, column) for column in rows.T]).T
    return np.clip(0.5 + full * 0.7, 0, 1)


def _lay(scene, name, xs, ys, high, depth, lies, material, step):
    """A surface over all cells with snow. At its edges it goes down to what is under it"""
    ground = np.where(lies, high, np.nan)
    over = np.maximum(_soft(ground + depth, 4, step), ground + 0.012)
    number = np.full(lies.shape, -1)
    number[lies] = np.arange(lies.sum())
    x, y = np.meshgrid(xs, ys)
    points = np.stack([x[lies], y[lies], over[lies]], -1)
    base = _soft(ground, 4, step)[lies] - 0.03

    square = lies[:-1, :-1] & lies[1:, :-1] & lies[:-1, 1:] & lies[1:, 1:]
    z = np.where(lies, high, 0)
    around = np.stack([z[:-1, :-1], z[1:, :-1], z[1:, 1:], z[:-1, 1:]])
    square &= around.max(0) - around.min(0) < step * 1.5
    # The rows go down on the screen, so this order turns the faces up
    corners = np.stack([number[:-1, :-1], number[1:, :-1], number[1:, 1:], number[:-1, 1:]], -1)[square]
    if not len(corners):
        return
    edges = np.concatenate([corners[:, [k, (k + 1) % 4]] for k in range(4)])
    _, first, count = np.unique(edges.min(1).astype(np.int64) * len(points) + edges.max(1), return_index=True, return_counts=True)
    rim = edges[first[count == 1]]
    on = np.unique(rim)

    # On a slanting edge the grid makes small steps
    for _ in range(6):
        total, times = np.zeros((len(points), 3)), np.zeros(len(points))
        for a, b in (rim.T, rim.T[::-1]):
            np.add.at(total, a, np.column_stack([points[b, :2], base[b]]))
            np.add.at(times, a, 1)
        middle = total[on] / times[on, None]
        points[on, :2] = (points[on, :2] + middle[:, :2]) / 2
        base[on] = np.maximum(base[on], (base[on] + middle[:, 2]) / 2)

    below = np.full(len(points), -1)
    below[on] = len(points) + np.arange(len(on))
    foot = np.column_stack([points[on, :2], np.minimum(base, points[:, 2] - 0.02)[on]])
    walls = np.stack([rim[:, 1], rim[:, 0], below[rim[:, 0]], below[rim[:, 1]]], -1)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(np.concatenate([points, foot]).tolist(), [], np.concatenate([corners, walls]).tolist())
    mesh.polygons.foreach_set("use_smooth", np.ones(len(mesh.polygons), dtype=bool))
    mesh.materials.append(material)
    scene.collection.objects.link(bpy.data.objects.new(name, mesh))


def cover(scene, home, top):
    """Puts snow on the unit that begins at `top`"""
    material, nodes, _ = kit._new("snow layer")
    body = nodes["Principled BSDF"]
    body.inputs["Base Color"].default_value = kit._linear("#e6eef6")
    body.inputs["Roughness"].default_value = 0.75
    body.inputs["Specular IOR Level"].default_value = 0.2

    xs = np.arange(-WIDTH / 2 - 0.3, WIDTH / 2 + 0.3, CELL)
    # Something high that stands below the picture is still seen in it
    ys = top + CELL_Y * np.arange(24, -round((LENGTH + 7) / CELL_Y), -1)
    low, tall = _collect(home)

    def edge(far):
        return np.sqrt(1 - (1 - np.clip(far / ROUND, 0, 1)) ** 2)

    high, _, deep, _ = _look(low, xs, ys)
    is_ground = np.isnan(high)
    high[is_ground] = 0
    may = is_ground | (deep > 0)
    lies = _calm(may, may, 1)
    far = _inside(lies, high, 26, STEP_LOW)
    bank = np.exp(-(((far - 9) / 5) ** 2)) * 0.06  # cleared off the road
    _lay(scene, "snow on the ground", xs, ys, high, (0.05 + 0.07 * _drifts(xs, ys, top)) * edge(far) + bank, lies, material, STEP_LOW)

    high, flat, deep, lean = _look(tall, xs, ys)
    may = ~np.isnan(high) & (deep > 0)
    lies = _calm(may & (flat > lean), may, 2)
    _lay(scene, "snow on things", xs, ys, high, deep * edge(_inside(lies, high, ROUND, STEP)), lies, material, STEP)
