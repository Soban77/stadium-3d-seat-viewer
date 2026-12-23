"""Build and export a lightweight +Z-forward, Y-up stadium seat prototype."""
import bpy
import math
import os
from mathutils import Vector
from mathutils import Matrix

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUTPUT = os.path.join(ROOT, "src", "assets", "models", "seat.glb")


def material(name, color, metallic, roughness):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1.0)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    return mat


def finish_mesh(obj, mat, bevel=0.0, segments=2):
    obj.data.materials.append(mat)
    if bevel:
        mod = obj.modifiers.new("Soft manufactured edges", "BEVEL")
        mod.width = bevel
        mod.segments = segments
        mod.limit_method = "ANGLE"
        mod = obj.modifiers.new("Weighted corner normals", "WEIGHTED_NORMAL")
        mod.keep_sharp = True
        mod.weight = 30
        bpy.context.view_layer.objects.active = obj
        obj.select_set(True)
        bpy.ops.object.modifier_apply(modifier="Soft manufactured edges")
        bpy.ops.object.modifier_apply(modifier="Weighted corner normals")
        obj.select_set(False)
    for poly in obj.data.polygons:
        poly.use_smooth = True


def cube(name, location, dimensions, mat, bevel):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    finish_mesh(obj, mat, bevel)
    return obj


def cylinder(name, location, radius1, radius2, depth, mat, vertices=12):
    bpy.ops.mesh.primitive_cone_add(vertices=vertices, radius1=radius1, radius2=radius2,
                                    depth=depth, location=location)
    obj = bpy.context.object
    obj.name = name
    finish_mesh(obj, mat, 0)
    return obj


def curved_back(name, mat):
    # A thin, gently curved ergonomic shell, with the top leaning rearward.
    rows, cols = 7, 12
    verts, faces = [], []
    for row in range(rows):
        t = row / (rows - 1)
        y = 0.34 + t * 0.39
        width = 0.39 - 0.035 * t
        center_z = -0.125 - 0.055 * t + 0.025 * math.sin(t * math.pi)
        for col in range(cols + 1):
            u = col / cols * 2.0 - 1.0
            z = center_z - 0.035 * (1.0 - u * u)
            verts.append((u * width * 0.5, y, z))
    for row in range(rows - 1):
        for col in range(cols):
            a = row * (cols + 1) + col
            faces.append((a, a + 1, a + cols + 2, a + cols + 1))
    mesh = bpy.data.meshes.new(name + " mesh")
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    solid = obj.modifiers.new("Molded shell thickness", "SOLIDIFY")
    solid.thickness = 0.018
    bevel = obj.modifiers.new("Soft rim", "BEVEL")
    bevel.width = 0.012
    bevel.segments = 2
    normal = obj.modifiers.new("Weighted shell normals", "WEIGHTED_NORMAL")
    normal.keep_sharp = True
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.ops.object.modifier_apply(modifier=solid.name)
    bpy.ops.object.modifier_apply(modifier=bevel.name)
    bpy.ops.object.modifier_apply(modifier=normal.name)
    obj.select_set(False)
    for poly in obj.data.polygons:
        poly.use_smooth = True
    return obj


def main():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for datablocks in (bpy.data.meshes, bpy.data.curves, bpy.data.materials):
        for block in list(datablocks):
            if block.users == 0:
                datablocks.remove(block)

    shell = material("Seat | matte graphite polymer", (0.19, 0.22, 0.26), 0.04, 0.52)
    cushion_mat = material("Cushion | satin molded polymer", (0.27, 0.30, 0.34), 0.02, 0.64)
    metal = material("Mount | brushed anodized steel", (0.23, 0.27, 0.31), 0.78, 0.31)

    # Ground contact is exactly Y=0. The runtime places this origin at each tread.
    floor_plate = cube("Mount | floor plate", (0, 0.012, -0.015), (0.22, 0.024, 0.25), metal, 0.012)
    pedestal = cylinder("Mount | pedestal foot", (0, 0.075, -0.015), 0.075, 0.055, 0.105, metal)
    stem = cylinder("Mount | central stem", (0, 0.155, -0.035), 0.036, 0.036, 0.115, metal, 10)
    rail = cube("Mount | seat rail", (0, 0.205, -0.015), (0.30, 0.035, 0.20), metal, 0.012)

    # Seat dimensions stay within the existing 0.46 x 0.38 world-unit envelope.
    cushion = cube("Seat | contoured cushion", (0, 0.235, 0.025), (0.445, 0.105, 0.365), cushion_mat, 0.052)
    back = curved_back("Seat | ergonomic curved back", shell)

    brackets, armrests = [], []
    for side in (-1, 1):
        x = side * 0.205
        brackets.append(cylinder("Arm | support bracket", (x, 0.265, -0.005), 0.012, 0.012, 0.12, metal, 8))
        armrests.append(cube("Arm | slim polymer rest", (x, 0.325, -0.015), (0.045, 0.042, 0.235), shell, 0.018))

    # Join pieces by material family to keep the exported GLB at three mesh parts.
    bpy.ops.object.select_all(action="DESELECT")
    groups = {
        "SeatShell": [back, *armrests],
        "SeatCushion": [cushion],
        "SeatMount": [floor_plate, pedestal, stem, rail, *brackets],
    }
    for object_name, names in groups.items():
        objects = names
        if len(objects) > 1:
            bpy.ops.object.select_all(action="DESELECT")
            for obj in objects:
                obj.select_set(True)
            bpy.context.view_layer.objects.active = objects[0]
            bpy.ops.object.join()
        objects[0].name = object_name
        objects[0].data.name = object_name + " mesh"

    bpy.ops.object.select_all(action="SELECT")
    # Model helpers above use the final glTF Y-up coordinates for readability.
    # Convert them to Blender's Z-up authoring basis before the exporter performs
    # its standard Z-up -> glTF Y-up conversion. This preserves local +Z forward.
    axis = Matrix.Rotation(math.radians(90.0), 4, "X")
    for obj in bpy.context.selected_objects:
        obj.matrix_world = axis @ obj.matrix_world
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    os.makedirs(os.path.dirname(OUTPUT), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=OUTPUT,
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_apply=True,
        export_materials="EXPORT",
        export_cameras=False,
        export_lights=False,
        export_draco_mesh_compression_enable=False,
    )

    triangles = 0
    print("SEAT_GLB_REPORT_BEGIN")
    for obj in sorted((o for o in bpy.context.selected_objects if o.type == "MESH"), key=lambda o: o.name):
        depsgraph = bpy.context.evaluated_depsgraph_get()
        evaluated = obj.evaluated_get(depsgraph)
        mesh = evaluated.to_mesh()
        mesh.calc_loop_triangles()
        count = len(mesh.loop_triangles)
        triangles += count
        print("PART", obj.name, "TRIANGLES", count, "MATERIALS", ",".join(m.name for m in obj.data.materials))
        evaluated.to_mesh_clear()
    print("TOTAL_TRIANGLES", triangles)
    print("OUTPUT", OUTPUT)
    print("SEAT_GLB_REPORT_END")


main()
