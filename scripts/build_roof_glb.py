import bpy, math, os
from mathutils import Matrix
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));OUT=os.path.join(ROOT,'src','assets','models','roof.glb')
def mat(n,c,m,r,alpha=1):
 x=bpy.data.materials.new(n);x.diffuse_color=(*c,alpha);b=x.node_tree.nodes.get('Principled BSDF');b.inputs['Base Color'].default_value=(*c,alpha);b.inputs['Metallic'].default_value=m;b.inputs['Roughness'].default_value=r
 if alpha<1:x.surface_render_method='DITHERED'
 return x
def main():
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 steel=mat('Roof | cool galvanized steel',(.28,.34,.4),.78,.34);soffit=mat('Soffit | perforated translucent composite',(.22,.31,.37),.32,.48,.72);parts=[]
 # Bowl is elliptical: stadium plan radius uses x=39.5 and z=28.4.
 rx,rz=39.5,28.44
 bpy.ops.mesh.primitive_torus_add(major_radius=1,minor_radius=.6,major_segments=128,minor_segments=10,location=(0,15.4,0));ring=bpy.context.object;ring.name='Oculus | compression ring';ring.scale=(rx,.24,rz);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);ring.data.materials.append(steel);parts.append(ring)
 # radial ribs between outer ring and opening at Y=16.2.
 for i in range(32):
  a=2*math.pi*i/32;outer=Vector((rx*math.cos(a),14.65,rz*math.sin(a)));inner=Vector((24.5*math.cos(a),16.1,17.64*math.sin(a)));d=inner-outer
  bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=.12,depth=d.length,location=(outer+inner)/2);rib=bpy.context.object;rib.name='Roof | radial steel rib';rib.rotation_mode='QUATERNION';rib.rotation_quaternion=d.to_track_quat('Z','Y');rib.data.materials.append(steel);parts.append(rib)
 # Thin elliptical inner soffit panels: translucent, separated into 24 light roof bays.
 for i in range(24):
  a0=2*math.pi*i/24+.012;a1=2*math.pi*(i+1)/24-.012;verts=[];faces=[]
  for radius_x,radius_z in ((24.1,17.35),(39.0,28.08)):
   for j in range(5):
    a=a0+(a1-a0)*j/4;verts.append((radius_x*math.cos(a),15.75,radius_z*math.sin(a)))
  for j in range(4):faces.append((j,j+1,j+6,j+5))
  mesh=bpy.data.meshes.new('Soffit bay mesh');mesh.from_pydata(verts,[],faces);mesh.update();obj=bpy.data.objects.new('Oculus | soffit bay',mesh);bpy.context.collection.objects.link(obj);obj.data.materials.append(soffit);parts.append(obj)
 bpy.ops.object.select_all(action='DESELECT')
 for o in parts:o.select_set(True)
 bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join();obj=parts[0];obj.name='RoofOculusAssembly';obj.data.name='RoofOculusAssembly mesh'
 axis=Matrix.Rotation(math.radians(90),4,'X');obj.matrix_world=axis@obj.matrix_world;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
 os.makedirs(os.path.dirname(OUT),exist_ok=True);bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',use_selection=True,export_yup=True,export_apply=True,export_materials='EXPORT',export_draco_mesh_compression_enable=False)
 obj.data.calc_loop_triangles();print('PART RoofOculusAssembly MATERIALS',','.join(m.name for m in obj.data.materials),'TRIANGLES',len(obj.data.loop_triangles),'OUTPUT',OUT)
from mathutils import Vector
main()
