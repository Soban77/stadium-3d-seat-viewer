# Optional stadium GLB assets

Place Blender exports in this folder; Vite discovers and bundles only files that exist. Supported optional names are `seat.glb`, `roof.glb`, `goals.glb`, `boards.glb`, and `bowl-detail.glb`. Missing or failed assets keep the procedural scene visible.

Use ordinary, uncompressed GLB with embedded textures. DRACO and KTX2 are intentionally not enabled by default because their decoder/transcoder binaries are not shipped by this project. If enabled later, keep those decoder assets local and configure the loader before loading the model.

For `seat.glb`, use Y-up, put the seat mount base at the model origin, and face the seat forward along local +Z. The runtime applies stadium placement and yaw per seat through `InstancedMesh`, preserving the availability colors, hover/selection events, and Seat View coordinates. Keep the seat prototype to a small number of mesh parts and modest texture sizes.

Venue prop GLBs should use the stadium world-unit scale and origin. Keep them static; interactive seat/section state remains owned by React and the existing instanced seat layer.
