import bpy, math, os
from mathutils import Matrix
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));OUT=os.path.join(ROOT,'src','assets','models','boards.glb')
def mat(n,c,m,r,em=0):
 x=bpy.data.materials.new(n);x.diffuse_color=(*c,1);b=x.node_tree.nodes.get('Principled BSDF');b.inputs['Base Color'].default_value=(*c,1);b.inputs['Metallic'].default_value=m;b.inputs['Roughness'].default_value=r;b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=em;return x
def box(n,loc,dim,ma,uv=False):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=n;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(ma)
 if uv:
  layer=o.data.uv_layers.active
  for p in o.data.polygons:
   for li in p.loop_indices:layer.data[li].uv=(o.data.vertices[o.data.loops[li].vertex_index].co.x+.5,o.data.vertices[o.data.loops[li].vertex_index].co.y+.5)
 return o
def main():
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 housing=mat('LED housing | dark anodized alloy',(.045,.06,.075),.72,.34);display=mat('LED face | emissive pitch black',(.11,.16,.19),.28,.32,.65)
 # Straight four-sided perimeter, world extents 20 x 12; support feet touch y=0.
 parts=[]
 parts.extend([box('Perimeter board | north',(0,.35,-6.14),(20,.7,.2),housing),box('Perimeter board | south',(0,.35,6.14),(20,.7,.2),housing),box('Perimeter board | west',(-10.05,.35,0),(.2,.7,12.1),housing),box('Perimeter board | east',(10.05,.35,0),(.2,.7,12.1),housing)])
 parts.extend([box('Display face | north',(0,.38,-6.035),(19.72,.48,.018),display,True),box('Display face | south',(0,.38,6.035),(19.72,.48,.018),display,True),box('Display face | west',(-9.945,.38,0),(.018,.48,11.72),display,True),box('Display face | east',(9.945,.38,0),(.018,.48,11.72),display,True)])
 for x in (-8,-4,0,4,8):
  for z in (-5.8,5.8):parts.append(box('Rear support leg',(x,.18,z),(.09,.36,.1),housing))
 for z in (-4,0,4):
  for x in (-9.9,9.9):parts.append(box('Rear support leg',(x,.18,z),(.1,.36,.09),housing))
 bpy.ops.object.select_all(action='DESELECT')
 for o in parts:o.select_set(True)
 bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join();obj=parts[0];obj.name='PerimeterBoardAssembly';obj.data.name='PerimeterBoardAssembly mesh'
 axis=Matrix.Rotation(math.radians(90),4,'X');obj.matrix_world=axis@obj.matrix_world;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
 os.makedirs(os.path.dirname(OUT),exist_ok=True);bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',use_selection=True,export_yup=True,export_apply=True,export_materials='EXPORT',export_draco_mesh_compression_enable=False)
 obj.data.calc_loop_triangles();print('PART PerimeterBoardAssembly MATERIALS',','.join(m.name for m in obj.data.materials),'TRIANGLES',len(obj.data.loop_triangles),'OUTPUT',OUT)
main()
