import bpy, math, os
from mathutils import Matrix, Vector
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));OUT=os.path.join(ROOT,'src','assets','models','lights.glb')
def mat(n,c,m,r,em=0):
 x=bpy.data.materials.new(n);x.diffuse_color=(*c,1);b=x.node_tree.nodes.get('Principled BSDF');b.inputs['Base Color'].default_value=(*c,1);b.inputs['Metallic'].default_value=m;b.inputs['Roughness'].default_value=r;b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=em;return x
def box(n,loc,dim,ma,bev=0):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=n;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(ma)
 if bev:
  q=o.modifiers.new('Edge radius','BEVEL');q.width=bev;q.segments=2;bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=q.name)
 return o
def cyl(n,loc,r1,r2,depth,ma,verts=10):
 bpy.ops.mesh.primitive_cone_add(vertices=verts,radius1=r1,radius2=r2,depth=depth,location=loc);o=bpy.context.object;o.name=n;o.data.materials.append(ma);return o
def main():
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 steel=mat('Tower | galvanized structural steel',(.22,.27,.32),.78,.36);dark=mat('Luminaire | graphite housing',(.055,.075,.095),.64,.4);lens=mat('Lamp lens | warm emissive glass',(1,.72,.36),.18,.24,5.0)
 parts=[]
 # 20.5 unit mast, origin at ground contact; tapered square lattice tower.
 for y in (.12,5.1,10.1,15.1,20.1):
  width=.56-y*.012
  for x in (-width/2,width/2):
   for z in (-width/2,width/2):parts.append(cyl('Mast | tapered corner',(x,y,z),.045,.035,.25,steel,8))
 for y in (2.6,7.6,12.6,17.6):
  width=.56-y*.012
  for x in (-width/2,width/2):parts.append(box('Mast | cross brace',(x,y,0),(.045,.045,width),steel))
  for z in (-width/2,width/2):parts.append(box('Mast | cross brace',(0,y,z),(width,.045,.045),steel))
 # Diagonal truss braces between adjacent levels.
 for level in range(4):
  y0=level*5.0+.25;y1=y0+4.7;w0=.56-y0*.012;w1=.56-y1*.012
  for zsign in (-1,1):
   for xsign in (-1,1):
    a=Vector((xsign*w0/2,y0,zsign*w0/2));b=Vector((-xsign*w1/2,y1,zsign*w1/2));d=b-a
    o=box('Mast | diagonal truss',(0,0,0),(.035,d.length,.035),steel);o.location=(a+b)/2;o.rotation_mode='QUATERNION';o.rotation_quaternion=d.to_track_quat('Y','Z')
 # Yoke + forward/down angled lamp bank, local +Z faces the pitch after placement.
 parts.extend([box('Yoke | cross member',(0,20.4,.25),(.9,.12,.12),steel,.025),box('Luminaire | bank housing',(0,20.05,.62),(1.35,.48,.34),dark,.06)])
 for ix in range(5):
  for iz in range(2):parts.append(box('Luminaire | emissive lens',(-.5+ix*.25,20.06+iz*.19,.797),(.19,.13,.018),lens,.025))
 # Rotate the lamp face downward around X while retaining +Z forward.
 for o in parts:
  if o.name=='Luminaire | bank housing' or o.name=='Luminaire | emissive lens':o.rotation_euler.x=math.radians(-28)
 bpy.ops.object.select_all(action='DESELECT')
 for o in parts:o.select_set(True)
 bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join();obj=parts[0];obj.name='CornerFloodlight';obj.data.name='CornerFloodlight mesh'
 axis=Matrix.Rotation(math.radians(90),4,'X');obj.matrix_world=axis@obj.matrix_world;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
 os.makedirs(os.path.dirname(OUT),exist_ok=True);bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',use_selection=True,export_yup=True,export_apply=True,export_materials='EXPORT',export_draco_mesh_compression_enable=False)
 obj.data.calc_loop_triangles();print('PART CornerFloodlight MATERIALS',','.join(m.name for m in obj.data.materials),'TRIANGLES',len(obj.data.loop_triangles),'OUTPUT',OUT)
main()
