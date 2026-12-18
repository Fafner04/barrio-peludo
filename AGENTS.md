# Barrio Peludo
 
Juego web de mascotas en un barrio voxel. Lo que entra y lo que no en el MVP está en docs/vision.md; si un ticket choca con ese documento, coméntalo en el issue en vez de implementarlo.
 
- Verificación: `bash scripts/check.sh`. Un cambio está listo cuando pasa completo, porque es lo mismo que corre CI.
- Un ticket, una rama, un PR. El PR lleva `Closes #N` para que el issue se cierre solo al hacer merge.
- El merge a main lo hace el Developer. Los agentes abren el PR y se detienen ahí.
- Las pruebas de `tests/acceptance/` definen cuándo un ticket está terminado. Si una parece mal, coméntalo en el PR en vez de cambiarla: CI rechaza los PR que las modifican, salvo los de "Aceptación #N".
- El juego no guarda datos de las personas. La sección 4 de docs/vision.md lista lo único que se puede guardar, y cualquier campo nuevo en la base de datos tiene que estar en esa lista.
- Las fotos de mascotas se procesan en el navegador antes de subirlas (recorte, 512 px, WebP, sin metadatos), porque las fotos de celular traen la ubicación GPS de donde se tomaron.
- Los modelos voxel viven como JSON en `assets/voxels/` y se exportan con `tools/voxel_to_glb.py`. Los `.glb` de `public/models/` son generados: un cambio hecho a mano se pierde en la siguiente exportación. El estilo y la escala están en docs/arte.md.
- Etiquetas de los issues: `proposed` (sin aprobar), `approved` (listo para construir), `in-progress`, `in-review`, `review-ok` o `changes-requested`, y `bug`. Un agente solo toma issues con `approved`.
- Se prohibe añadir cualquier comentario en código, el código debe ser claro para cualquier colaborador.