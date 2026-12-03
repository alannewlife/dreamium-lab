import bpy, math
from pathlib import Path
here=Path.cwd()
assets=Path(__file__).resolve().parents[1]/'assets'
sc=bpy.context.scene
sc.render.fps=24
sc.frame_start=1;sc.frame_end=184
sc.frame_set(1)
stages={
 'FanCover':(-3.64,21,101),
 'MotorFan':(-3.11,25,101),
 'Motor':(-2.38,25,101),
 'MotorEnd':(-1.58,31,101),
 'Coupling':(-.81,35,101),
 'Rotor':(2.03,1,76),
 'Seal':(3.27,9,84),
 'Cover':(4.43,1,78)
}
groups={}
for name in [*stages,'Base','Body']:
 o=bpy.data.objects.get(name)
 if not o:
  o=bpy.data.objects.new(name,None);sc.collection.objects.link(o)
 groups[name]=o
for old,new in [('Fan end cap','FanCover'),('Motor front cap','MotorEnd'),('Coupling hub','Coupling')]:
 ob=bpy.data.objects[old];ob.parent=groups[new]
def cylinder(name,x,r,depth,mat,n=48):
 bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=depth,location=(x,0,1.05),rotation=(0,math.pi/2,0))
 ob=bpy.context.object;ob.name=name;ob.parent=groups['MotorFan'];ob.data.materials.append(bpy.data.materials[mat])
 be=ob.modifiers.new('Rounded edge','BEVEL');be.width=.014;be.segments=2
 return ob
cylinder('Rear fan hub',-3.49,.19,.22,'steel')
cylinder('Rear fan rim',-3.5,.44,.044,'dark')
mat=bpy.data.materials['steel']
for i in range(7):
 a=i*2*math.pi/7
 bpy.ops.mesh.primitive_cube_add(size=1,location=(-3.54,.31*math.cos(a),1.05+.31*math.sin(a)))
 ob=bpy.context.object;ob.name='Rear fan blade';ob.parent=groups['MotorFan'];ob.rotation_euler.x=a-.15
 ob.scale=(.085,.29,.084);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 ob.data.materials.append(mat);be=ob.modifiers.new('Rounded blade','BEVEL');be.width=.028;be.segments=2
for name,o in groups.items():
 o.animation_data_clear()
 o.location.x=0
 if name not in stages:continue
 distance,begin,end=stages[name]
 for f,x in [(1,0),(begin,0),(end,distance),(127,distance),(184,0)]:
  o.location.x=x;o.keyframe_insert(data_path='location',index=0,frame=f,group='Assembly')
sc.frame_set(101)
sc.camera.data.ortho_scale=13.6
sc.render.resolution_x=1300;sc.render.resolution_y=725
sc.cycles.samples=36; sc.cycles.use_denoising=False
sc.render.image_settings.file_format='PNG'
sc.render.filepath='/tmp/pump-full-blender.png'
bpy.ops.render.render(write_still=True)
keep=set(groups.values())
for o in list(sc.objects):
 if o not in keep and o.parent not in keep:
  bpy.data.objects.remove(o,do_unlink=True)
for o in sc.objects:
 if o.type=='MESH' and len(o.modifiers):
  bpy.context.view_layer.objects.active=o
  for mod in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=mod.name)
sc.frame_set(1)
bpy.ops.export_scene.gltf(filepath=str(assets/'pump-motion.glb'),export_format='GLB',export_animation_mode='SCENE',export_frame_range=True,export_frame_step=1,export_force_sampling=True)
