import bpy, math, os
from mathutils import Matrix
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));OUT=os.path.join(ROOT,'src','assets','models','goals.glb')
def mat(n,c,m,r):
 x=bpy.data.materials.new(n);x.diffuse_color=(*c,1);b=x.node_tree.nodes.get('Principled BSDF');b.inputs['Base Color'].default_value=(*c,1);b.inputs['Metallic'].default_value=m;b.inputs['Roughness'].default_value=r;return x
def box(n,loc,dim,ma,bev=0):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=n;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(ma)
 if bev:
  q=o.modifiers.new('Rounded coated edges','BEVEL');q.width=bev;q.segments=2;bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=q.name)
 return o
def main():
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 white=mat('Goal frame | coated white aluminium',(.83,.87,.9),.42,.28);netmat=mat('Net | matte pale polymer',(.42,.52,.56),.02,.88)
 parts=[]
 # World unit footprint 2.56 wide, 1.30 high; ground bar lies on y=0.
 for x in (-1.22,1.22):parts.append(box('Goal | upright',(x,.65,0),(.07,1.3,.07),white,.025))
 parts.extend([box('Goal | crossbar',(0,1.265,0),(2.51,.07,.07),white,.025),box('Goal | rear ground bar',(0,.035,-.98),(2.44,.07,.07),white,.018)])
 for x in (-1.22,1.22):parts.append(box('Goal | rear stanchion',(x,.65,-.98),(.06,1.3,.06),white,.018))
 # Sparse taut net grid behind the goal: 9 vertical and 6 horizontal fine bars.
 for i in range(9):
  x=-1.18+i*2.36/8;parts.append(box('Net | vertical',(x,.65,-.96),(.012,1.22,.012),netmat))
 for i in range(7):
  y=.06+i*1.18/6;parts.append(box('Net | horizontal',(0,y,-.96),(2.38,.012,.012),netmat))
 bpy.ops.object.select_all(action='DESELECT')
 for o in parts:o.select_set(True)
 bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join();obj=parts[0];obj.name='GoalAssembly';obj.data.name='GoalAssembly mesh'
 axis=Matrix.Rotation(math.radians(90),4,'X');obj.matrix_world=axis@obj.matrix_world;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
 os.makedirs(os.path.dirname(OUT),exist_ok=True);bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',use_selection=True,export_yup=True,export_apply=True,export_materials='EXPORT',export_draco_mesh_compression_enable=False)
 obj.data.calc_loop_triangles();print('PART GoalAssembly MATERIALS',','.join(m.name for m in obj.data.materials),'TRIANGLES',len(obj.data.loop_triangles),'OUTPUT',OUT)
main()
