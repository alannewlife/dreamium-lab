"""Bake the exhibition mesh/materials into a Blender-authored, interactive glTF asset."""
import bpy,sys
from pathlib import Path
argv=sys.argv[sys.argv.index('--')+1:]
src,target=map(lambda a: str(Path(a).resolve()),argv[:2])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
for m in bpy.data.materials:
 if not m.use_nodes:continue
 for n in m.node_tree.nodes:
  if n.type=='BSDF_PRINCIPLED':
   # Native material pass; leave the original colors and maps intact.
   x=n.inputs['Roughness']
   if not x.is_linked:x.default_value=min(1.0,.94*x.default_value+.04)
   n.inputs['IOR'].default_value=1.46
bpy.context.scene.render.engine='CYCLES'
bpy.context.scene.view_settings.view_transform='AgX'
bpy.ops.export_scene.gltf(filepath=target,export_format='GLB',export_animations=False,export_extras=False,export_normals=True)
