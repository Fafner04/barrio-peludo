---
name: build
description: Implementa un issue con pruebas de aceptación aprobadas y abre su PR, o corrige ese PR cuando recibe changes-requested.
---
El objetivo es un PR que cumpla el issue y sus pruebas de aceptación, con scripts/check.sh en verde.
El trabajo parte de la rama ticket/N, que ya trae las pruebas aprobadas. No las modifiques: CI las compara con el tag acceptance-N. Si el issue ya tiene un PR abierto, porque las pruebas cambiaron después de una decisión, sigue en esa misma rama.
Al empezar, asígnate el issue y agrega la etiqueta in-progress, para que otro agente no lo tome.
Antes de abrir el PR corre bash scripts/check.sh completo, porque el hook solo revisa lo rápido. El PR va contra dev, lleva Closes #N y las etiquetas in-review y la del tipo del issue.
Con changes-requested, corrige en la misma rama siguiendo el último comentario del Reviewer y, si la hay, la decisión del planner o de Felipe. Después cambia changes-requested por in-review para que lo revise otra vez.