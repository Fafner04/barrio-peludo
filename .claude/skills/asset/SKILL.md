---
name: asset
description: Crea o ajusta un asset de arte a partir de un ticket type:asset, o corrige su PR cuando recibe changes-requested.
---
El estilo, el formato fuente, la herramienta y la forma de exportar de este proyecto están en docs/arte.md.
Al empezar, asígnate el issue y agrega la etiqueta in-progress, para que otro agente no lo tome.
Siempre que el formato lo permita, la fuente del asset es un archivo de texto en el repo y el archivo final se genera con el script de exportación, para que se pueda revisar y regenerar.
Trabaja sobre la rama remota ticket/N: parte de origin/ticket/N si ya existe o, si no, de origin/dev, porque los assets no tienen pruebas. Sube con git push origin HEAD:ticket/N, sin crear otras ramas remotas, y al terminar tu turno limpia como dice AGENTS.md.
Adjunta al PR una captura del resultado tal como se verá en el producto, para que el Lider lo revise sin abrir otras herramientas. El PR es ticket/N → dev, lleva Closes #N y las etiquetas in-review y type:asset; si ya hay uno abierto desde ticket/N, reutilízalo.
Con changes-requested, corrige en ticket/N siguiendo el último comentario del Reviewer y, si la hay, la decisión de Lider. Después cambia changes-requested por in-review.