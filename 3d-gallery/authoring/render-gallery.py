"""Render a neutral GLB pose with Blender, matching Three.js orthographic camera coordinates.

Example:
  blender -b -t 5 --python-exit-code 9 --python render-gallery.py -- pose.glb render.png camera.json building
"""
import argparse
import json
import math
import os
from pathlib import Path
import sys

import bpy
from mathutils import Vector

arguments = argparse.ArgumentParser(description=__doc__)
arguments.add_argument("glb", type=Path)
arguments.add_argument("output", type=Path)
arguments.add_argument("camera", type=Path)
arguments.add_argument("case", choices=("building", "phone", "pump"), nargs="?", default="pump")
arguments.add_argument("--samples", type=int, default=int(os.environ.get("GALLERY_CYCLES_SAMPLES", "20")))
arguments.add_argument("--width", type=int, default=int(os.environ.get("GALLERY_RENDER_WIDTH", "850")))
args = arguments.parse_args(sys.argv[sys.argv.index("--") + 1:])

def to_blender(v):
    """Y-up glTF and Three.js -> Z-up Blender."""
    return Vector((v[0], -v[2], v[1]))

def aim(obj, p):
    obj.rotation_euler = (Vector(p) - obj.location).to_track_quat("-Z", "Y").to_euler()

def diffuse(name, color, roughness=0.8):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    shader = material.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Roughness"].default_value = roughness
    return material

def area(name, p, target, power, width, color):
    data = bpy.data.lights.new(name, "AREA")
    data.energy = power
    data.shape = "DISK"
    data.size = width
    data.color = color
    obj = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = p
    aim(obj, target)
    return obj

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=str(args.glb.resolve()))
mesh_count = sum(o.type == "MESH" for o in sc.objects)
if not mesh_count:
    raise RuntimeError("GLB produced no mesh objects.")
camera_cfg = json.loads(args.camera.read_text())
focus = to_blender(camera_cfg["target"])
position = to_blender(camera_cfg["position"])
width = float(camera_cfg["width"])
if not math.isfinite(width) or width <= 0:
    raise ValueError("Camera width must be positive.")
data = bpy.data.cameras.new("Shared Orthographic Lens")
obj = bpy.data.objects.new("Shared Orthographic Lens", data)
sc.collection.objects.link(obj)
sc.camera = obj
obj.location = position
aim(obj, focus)
data.type = "ORTHO"
data.ortho_scale = width
data.clip_end = 600

gain = min(3.0, max(0.55, width / 11.8))
scale = width / 10.5
z = -0.14
bpy.ops.mesh.primitive_plane_add(size=500, location=(0, 0, z))
base = bpy.context.object
base.name = "Neutral Studio Surface"
base.data.materials.append(diffuse("Neutral Studio Surface", (0.255, 0.315, 0.354), 0.89))

sc.world = bpy.data.worlds.new("Neutral Studio World")
sc.world.use_nodes = True
world_shader = sc.world.node_tree.nodes.get("Background")
world_shader.inputs["Color"].default_value = (0.57, 0.67, 0.80, 1)
world_shader.inputs["Strength"].default_value = 0.36 if args.case == "building" else 0.31

front = focus + Vector((0, -5.6 * scale, 5.8 * scale))
side = focus + Vector((-4.4 * scale, 3.8 * scale, 5.3 * scale))
fill = focus + Vector((5.4 * scale, 2.0 * scale, 3.5 * scale))
area("Large key", front, focus, 1450 * scale * scale, 4.5 * scale, (1, .95, .89))
area("Side softbox", side, focus, 1570 * scale * scale, 4.1 * scale, (.78, .89, 1))
area("Front fill", fill, focus, 790 * scale * scale, 3.7 * scale, (.92, .97, 1))
if args.case == "building":
    left = focus + Vector((-6.9 * scale, -3.5 * scale, 3.5 * scale))
    area("Facade bounce", left, focus, 450 * gain * gain, 5.3 * scale, (.97, .99, 1))

sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.samples = args.samples
sc.cycles.use_adaptive_sampling = True
sc.cycles.adaptive_threshold = 0.065
sc.cycles.use_denoising = False
sc.cycles.max_bounces = 6
sc.cycles.diffuse_bounces = 3
sc.cycles.glossy_bounces = 3
sc.cycles.transmission_bounces = 3
sc.view_settings.view_transform = "AgX"
sc.render.resolution_x = args.width
sc.render.resolution_y = round(args.width * 9 / 16)
sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = "PNG"
sc.render.image_settings.color_mode = "RGB"
sc.render.image_settings.color_depth = "8"
sc.render.image_settings.compression = 38
args.output = args.output.resolve()
args.output.parent.mkdir(parents=True, exist_ok=True)
sc.render.filepath = str(args.output)
print(f"GALLERY_RENDER {args.case} {mesh_count} meshes {sc.render.resolution_x}x{sc.render.resolution_y} width={width:.2f}")
bpy.ops.render.render(write_still=True)
assert args.output.exists() and args.output.stat().st_size > 10000
print("GALLERY_SAVED", args.output)
