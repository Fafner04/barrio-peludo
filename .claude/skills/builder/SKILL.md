---
name: build
description: Implementa un issue con pruebas de aceptación aprobadas y abre su PR, o corrige ese PR cuando recibe changes-requested.
---
El objetivo es un PR que cumpla el issue y sus pruebas de aceptación, con scripts/check.sh en verde.
El trabajo parte de origin/ticket/N, que ya trae las pruebas aprobadas. No las modifiques: CI las compara con el tag acceptance-N. Sube tus commits con git push origin HEAD:ticket/N, sin crear otras ramas remotas, y al terminar tu turno limpia como dice AGENTS.md.
Al empezar, asígnate el issue y agrega la etiqueta in-progress, para que otro agente no lo tome.
Antes de abrir el PR corre bash scripts/check.sh completo, porque el hook solo revisa lo rápido. El PR es ticket/N → dev, lleva Closes #N y las etiquetas in-review y la del tipo del issue. Si ya hay un PR abierto desde ticket/N, por ejemplo porque las pruebas cambiaron después de una decisión, reutilízalo en vez de abrir otro.
Con changes-requested, corrige en ticket/N siguiendo el último comentario del Reviewer y, si la hay, la decisión del planner o de Felipe. Después cambia changes-requested por in-review para que lo revise otra vez.