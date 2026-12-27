"""Draws the world of the map. Sun, sky and lamps are kept apart, so that grade.py can make day and night out of one
drawing: python render.py <folder> [--share 0.4] [--samples 12] [unit ...]"""

import argparse
import math
import os
import sys
import time

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
import regions
import snow
from plan import LENGTH, PIXELS, TALL, TILT, WIDTH

SUN = (-0.42, -0.72, 0.86)  # where it stands
LIGHTS = ("sun", "sky", "lamps")


def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    kit._materials.clear()
    kit._meshes.clear()


def set_up(width, height, samples, transparent=False, threads=6):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    cycles = scene.cycles
    cycles.samples = samples
    cycles.use_adaptive_sampling = True
    cycles.adaptive_threshold = 0.03
    cycles.use_denoising = False
    cycles.max_bounces = 4
    cycles.diffuse_bounces = 3
    cycles.glossy_bounces = 2
    cycles.sample_clamp_indirect = 4
    cycles.caustics_reflective = cycles.caustics_refractive = False
    scene.render.resolution_x, scene.render.resolution_y = width, height
    scene.render.film_transparent = transparent
    scene.render.threads_mode = "FIXED"
    scene.render.threads = threads  # leaves something for everything else on this computer

    layer = bpy.context.view_layer
    layer.cycles.denoising_store_passes = True
    for name in LIGHTS:
        layer.lightgroups.add(name=name)
    scene.use_nodes = True
    nodes, links = scene.node_tree.nodes, scene.node_tree.links
    nodes.clear()
    source = nodes.new("CompositorNodeRLayers")
    out = nodes.new("CompositorNodeOutputFile")
    out.name = "out"
    out.format.file_format = "OPEN_EXR"
    out.format.color_mode = "RGBA" if transparent else "RGB"
    out.format.color_depth = "16"
    out.format.exr_codec = "DWAA"
    out.file_slots.clear()
    for name in LIGHTS:
        clean = nodes.new("CompositorNodeDenoise")
        links.new(source.outputs[f"Combined_{name}"], clean.inputs["Image"])
        links.new(source.outputs["Denoising Normal"], clean.inputs["Normal"])
        links.new(source.outputs["Denoising Albedo"], clean.inputs["Albedo"])
        out.file_slots.new(name + "-")
        image = clean.outputs["Image"]
        if transparent:
            alpha = nodes.new("CompositorNodeSetAlpha")
            alpha.mode = "REPLACE_ALPHA"
            links.new(image, alpha.inputs["Image"])
            links.new(source.outputs["Alpha"], alpha.inputs["Alpha"])
            image = alpha.outputs["Image"]
        links.new(image, out.inputs[name + "-"])
    return scene


def light(scene):
    world = bpy.data.worlds.new("sky")
    world.use_nodes = True
    back = world.node_tree.nodes["Background"]
    back.inputs[0].default_value = kit._linear("#dcebff")
    back.inputs[1].default_value = 1.0
    world.lightgroup = "sky"
    scene.world = world
    sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
    sun.data.energy = 3.0
    sun.data.angle = math.radians(5)
    sun.lightgroup = "sun"
    sun.rotation_euler = Vector(SUN).to_track_quat("Z", "Y").to_euler()
    scene.collection.objects.link(sun)


def look(scene, x, y, width=WIDTH, z=0.0):
    """The camera looks at the point (x, y), which gets into the middle of the picture"""
    camera = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
    camera.data.type = "ORTHO"
    camera.data.sensor_fit = "HORIZONTAL"
    camera.data.ortho_scale = width
    camera.data.clip_end = 400
    tilt = math.radians(TILT)
    far = 120
    camera.location = (x, y - math.cos(tilt) * far, z + math.sin(tilt) * far)
    camera.rotation_euler = (math.pi / 2 - tilt, 0, 0)
    scene.collection.objects.link(camera)
    scene.camera = camera
    return camera


def shoot(scene, folder):
    out = scene.node_tree.nodes["out"]
    out.base_path = folder
    os.makedirs(folder, exist_ok=True)
    bpy.ops.render.render()


def ground(scene, top, bottom, color_at, moved=None):
    """One surface under the picture. Its colour changes slowly from place to place, and `color_at` tells it for every y.
    The grain of the ground depends on the place. With `moved` it is another one from there on: (y, how far it moves),
    so that it fits to the picture that comes next"""
    material, nodes, links = kit._new("ground")
    body = nodes["Principled BSDF"]
    body.inputs["Roughness"].default_value = 0.95
    body.inputs["Specular IOR Level"].default_value = 0.1
    paint = nodes.new("ShaderNodeVertexColor")
    paint.layer_name = "Color"
    place = nodes.new("ShaderNodeNewGeometry")

    def grain_at(position, size, detail):
        grain = nodes.new("ShaderNodeTexNoise")
        grain.inputs["Scale"].default_value = size
        grain.inputs["Detail"].default_value = detail
        links.new(position, grain.inputs["Vector"])
        return grain.outputs["Fac"]

    if moved:
        away = nodes.new("ShaderNodeVectorMath")
        away.inputs[1].default_value = (0, moved[1], 0)
        links.new(place.outputs["Position"], away.inputs[0])
        split = nodes.new("ShaderNodeSeparateXYZ")
        links.new(place.outputs["Position"], split.inputs[0])
        share = nodes.new("ShaderNodeMapRange")
        share.inputs["From Min"].default_value, share.inputs["From Max"].default_value = moved[0] + 3, moved[0] - 3
        links.new(split.outputs["Y"], share.inputs["Value"])

    last = paint.outputs["Color"]
    for size, detail, low, high in ((0.35, 2, 0.9, 1.08), (2.6, 6, 0.93, 1.06)):
        value = grain_at(place.outputs["Position"], size, detail)
        if moved:
            both = nodes.new("ShaderNodeMix")
            links.new(share.outputs["Result"], both.inputs[0])
            links.new(value, both.inputs[2])
            links.new(grain_at(away.outputs["Vector"], size, detail), both.inputs[3])
            value = both.outputs[0]
        ramp = nodes.new("ShaderNodeMapRange")
        ramp.inputs["From Min"].default_value, ramp.inputs["From Max"].default_value = 0.35, 0.65
        ramp.inputs["To Min"].default_value, ramp.inputs["To Max"].default_value = low, high
        links.new(value, ramp.inputs["Value"])
        mix = nodes.new("ShaderNodeVectorMath")
        mix.operation = "SCALE"
        links.new(last, mix.inputs[0])
        links.new(ramp.outputs["Result"], mix.inputs["Scale"])
        last = mix.outputs["Vector"]
    links.new(last, body.inputs["Base Color"])

    rows = 160
    verts, faces, paints = [], [], []
    for i in range(rows + 1):
        y = top + (bottom - top) * i / rows
        for x in (-40, 40):
            verts.append((x, y, 0))
            paints.append(color_at(y))
        if i:
            faces.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
    mesh = bpy.data.meshes.new("ground")
    mesh.from_pydata(verts, [], faces)
    layer = mesh.color_attributes.new("Color", "FLOAT_COLOR", "POINT")
    for i, color in enumerate(paints):
        layer.data[i].color = color
    mesh.materials.append(material)
    scene.collection.objects.link(bpy.data.objects.new("ground", mesh))


#: How far from the border of two regions their colours are mixed, in units
SOFT = 0.1


def mixed(colors, index, share, other):
    """One of the colours, with some of the one beside it"""
    other = max(0, min(len(colors) - 1, other))
    return tuple(a + (b - a) * share for a, b in zip(kit._linear(colors[index]), kit._linear(colors[other])))


def ground_color(index, share, other):
    """The colour of a region of Uzbekistan, with some of the one beside it"""
    return mixed([place.ground for place in regions.JOURNEY], index, share, other)


def old_ground(index):
    """The first two units of every region, as if there were no third ones. They were drawn before those"""

    def color_at(y):
        far = -y / (2 * LENGTH)
        here = max(0, min(len(regions.JOURNEY) - 1, math.floor(far)))
        inside = (far - here) * 2
        if inside < SOFT:
            return ground_color(here, 0.5 - inside / SOFT / 2, here - 1)
        return ground_color(here, max(0, 0.5 - (2 - inside) / SOFT / 2), here + 1)

    return -(index - 1) * 2 * LENGTH, -(index + 2) * 2 * LENGTH, color_at


def new_ground(index, begin):
    """A third or fourth unit begins at `begin`. At both of its ends the next region already comes through, as it does there"""

    def color_at(y):
        v = (begin - y) / LENGTH
        if v > 1:
            return ground_color(min(index + 1, len(regions.JOURNEY) - 1), max(0, 0.5 - (v - 1) / SOFT / 2), index)
        return ground_color(index, max(0, 0.5 - abs(v) / SOFT / 2, 0.5 - (1 - v) / SOFT / 2), index + 1)

    return begin + LENGTH * 2, begin - LENGTH * 3, color_at


#: The same for the world beyond Uzbekistan, where some countries have a colour for each unit
SOFT_BEYOND = 0.16


def ground_beyond(number):
    """All of these units lie one after another. `number` counts them from 0"""
    colors = [color for place in regions.ABROAD for color in place.grounds]

    def color_at(y):
        far = -y / LENGTH
        here = max(0, min(len(colors) - 1, math.floor(far)))
        inside = far - here
        if inside < 0.5:
            return mixed(colors, here, max(0, 0.5 - inside / SOFT_BEYOND / 2), here - 1)
        return mixed(colors, here, max(0, 0.5 - (1 - inside) / SOFT_BEYOND / 2), here + 1)

    return -(number - 1) * LENGTH, -(number + 2) * LENGTH, color_at


def around(unit):
    """Where a unit begins, and its neighbours with their places: one that is above it, itself and one that is below it"""
    order = regions.order()
    i = order.index(unit)
    before, after = order[i - 1] if i else None, order[i + 1] if i + 1 < len(order) else None
    if unit >= regions.BEYOND:
        top = -(unit - regions.BEYOND) * LENGTH
        before = before if before and before >= regions.BEYOND else None
    elif unit >= regions.THIRD:
        index = (unit - regions.THIRD) % len(regions.JOURNEY)
        top = -(2 * index + 2) * LENGTH  # where the next region begins otherwise
        after = after if after < regions.BEYOND else None
    else:
        top = -(unit - 1) * LENGTH
    return top, [(near, y) for near, y in ((before, top + LENGTH), (unit, top), (after, top - LENGTH)) if near]


def draw(unit, folder, share, samples, threads, part=None, has_snow=False):
    """`unit` counts from 1, like in the course. `part` draws only a strip: from the first to the second share of the height"""
    clear()
    scene = set_up(int(PIXELS * share), int(TALL * share), samples, threads=threads)
    light(scene)
    home = bpy.data.collections.new("world")
    scene.collection.children.link(home)
    top, near_ones = around(unit)
    for near, y in near_ones:
        kit.begin(home, Matrix.Translation((0, y, 0)))
        regions.build(near)
    bpy.context.view_layer.update()
    lean = 1 / math.tan(math.radians(TILT))
    for thing in list(home.objects):  # what is outside of the picture. Shadows fall away from the one who looks
        seen = [p.y + p.z * lean for p in (thing.matrix_world @ Vector(corner) for corner in thing.bound_box)]
        beside = 5 if thing.lightgroup == "lamps" else 0.3  # lamps shine into it from outside
        if max(seen) < top - LENGTH - beside or min(seen) > top + beside:
            bpy.data.objects.remove(thing)
    if unit >= regions.BEYOND:
        ground(scene, *ground_beyond(unit - regions.BEYOND))
    elif unit >= regions.THIRD:
        ground(scene, *new_ground((unit - regions.THIRD) % len(regions.JOURNEY), top), moved=(top - LENGTH / 2, LENGTH))
    else:
        ground(scene, *old_ground((unit - 1) // 2))
    look(scene, 0, top - LENGTH / 2)
    if has_snow:
        snow.cover(scene, home, top)
    if part:
        scene.render.use_border, scene.render.use_crop_to_border = True, False
        scene.render.border_min_x, scene.render.border_max_x = 0, 1
        scene.render.border_min_y, scene.render.border_max_y = 1 - part[1], 1 - part[0]
    started = time.time()
    shoot(scene, os.path.join(folder, str(unit)))
    print(f"unit {unit}: {time.time() - started:.0f} s, {len(home.objects)} things", flush=True)


if __name__ == "__main__":
    options = argparse.ArgumentParser()
    options.add_argument("folder")
    options.add_argument("units", nargs="*", type=int)
    options.add_argument("--share", type=float, default=1)
    options.add_argument("--samples", type=int, default=48)
    options.add_argument("--threads", type=int, default=6)
    options.add_argument("--part", type=float, nargs=2, help="only a strip, for example 0 0.12 for the top")
    options.add_argument("--snow", action="store_true", help="for the New Year mode, see snow.py")
    options = options.parse_intermixed_args()
    for unit in options.units or regions.order():
        draw(unit, os.path.abspath(options.folder), options.share, options.samples, options.threads, options.part, options.snow)
