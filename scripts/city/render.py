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


def ground(scene, index):
    """One surface under the whole journey. Its colour changes slowly from place to place"""
    material, nodes, links = kit._new("ground")
    body = nodes["Principled BSDF"]
    body.inputs["Roughness"].default_value = 0.95
    body.inputs["Specular IOR Level"].default_value = 0.1
    paint = nodes.new("ShaderNodeVertexColor")
    paint.layer_name = "Color"
    place = nodes.new("ShaderNodeNewGeometry")
    last = paint.outputs["Color"]
    for size, detail, low, high in ((0.35, 2, 0.9, 1.08), (2.6, 6, 0.93, 1.06)):
        grain = nodes.new("ShaderNodeTexNoise")
        grain.inputs["Scale"].default_value = size
        grain.inputs["Detail"].default_value = detail
        links.new(place.outputs["Position"], grain.inputs["Vector"])
        ramp = nodes.new("ShaderNodeMapRange")
        ramp.inputs["From Min"].default_value, ramp.inputs["From Max"].default_value = 0.35, 0.65
        ramp.inputs["To Min"].default_value, ramp.inputs["To Max"].default_value = low, high
        links.new(grain.outputs["Fac"], ramp.inputs["Value"])
        mix = nodes.new("ShaderNodeVectorMath")
        mix.operation = "SCALE"
        links.new(last, mix.inputs[0])
        links.new(ramp.outputs["Result"], mix.inputs["Scale"])
        last = mix.outputs["Vector"]
    links.new(last, body.inputs["Base Color"])

    count = len(regions.JOURNEY)
    colors = [kit._linear(place.ground) for place in regions.JOURNEY]
    top, bottom = -(index - 1) * 2 * LENGTH, -(index + 2) * 2 * LENGTH
    rows, soft = 160, 0.05
    verts, faces, paints = [], [], []
    for i in range(rows + 1):
        y = top + (bottom - top) * i / rows
        far = -y / (2 * LENGTH)
        here = max(0, min(count - 1, math.floor(far)))
        inside = far - here
        other, blend = here, 0.0
        if inside < soft and here > 0:
            other, blend = here - 1, 0.5 - inside / soft / 2
        elif inside > 1 - soft and here < count - 1:
            other, blend = here + 1, 0.5 - (1 - inside) / soft / 2
        for x in (-40, 40):
            verts.append((x, y, 0))
            paints.append(tuple(a + (b - a) * blend for a, b in zip(colors[here], colors[other])))
        if i:
            faces.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
    mesh = bpy.data.meshes.new("ground")
    mesh.from_pydata(verts, [], faces)
    layer = mesh.color_attributes.new("Color", "FLOAT_COLOR", "POINT")
    for i, color in enumerate(paints):
        layer.data[i].color = color
    mesh.materials.append(material)
    scene.collection.objects.link(bpy.data.objects.new("ground", mesh))


def draw(unit, folder, share, samples, threads):
    """`unit` counts from 1, like in the course"""
    clear()
    scene = set_up(int(PIXELS * share), int(TALL * share), samples, threads=threads)
    light(scene)
    top = -(unit - 1) * LENGTH
    home = bpy.data.collections.new("world")
    scene.collection.children.link(home)
    for near in (unit - 1, unit, unit + 1):
        if 1 <= near <= 2 * len(regions.JOURNEY):
            kit.begin(home, Matrix.Translation((0, -(near - 1) * LENGTH, 0)))
            regions.build(near)
    bpy.context.view_layer.update()
    lean = 1 / math.tan(math.radians(TILT))
    for thing in list(home.objects):  # what is outside of the picture. Shadows fall away from the one who looks
        seen = [p.y + p.z * lean for p in (thing.matrix_world @ Vector(corner) for corner in thing.bound_box)]
        if max(seen) < top - LENGTH - 0.3 or min(seen) > top + 0.3:
            bpy.data.objects.remove(thing)
    ground(scene, (unit - 1) // 2)
    look(scene, 0, top - LENGTH / 2)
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
    options = options.parse_intermixed_args()
    for unit in options.units or range(1, 2 * len(regions.JOURNEY) + 1):
        draw(unit, os.path.abspath(options.folder), options.share, options.samples, options.threads)
