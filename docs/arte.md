# Arte de Barrio Peludo
- Estilo: voxel isométrico. 1 voxel = 1/16 de bloque; mascotas de hasta 16x16x16 y casas de hasta 32x32x32.
- Fuente: assets/voxels/<nombre>.json, con colores tomados de assets/voxels/palette.json para que todo combine.
- Exportación: blender -b --python tools/voxel_to_glb.py -- <json> public/models/<nombre>.glb. Los .glb son generados y no se editan a mano.
- Revisión visual: Blender MCP, con la captura desde la vista isométrica del juego.