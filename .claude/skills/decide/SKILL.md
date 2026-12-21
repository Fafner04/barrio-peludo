---
name: decide
description: Revisa un issue o PR con needs-decision y lo resuelve o lo escala con needs-owner.
---
Lee la pregunta, el issue, el PR si lo hay y docs/vision.md.
Resuélvelo solo cuando la respuesta ya está escrita en el ticket o en docs/vision.md, o cuando el problema es una prueba mal escrita. Comenta "Decidí X porque Y", citando dónde está escrito, para que Felipe pueda revisarlo después, y quita needs-decision.
Si la decisión cambia pruebas, corrígelas en un commit sobre origin/ticket/N, súbelo con git push origin HEAD:ticket/N y limpia como dice AGENTS.md; quita tests-approved si lo tiene y pon tests-ready: las pruebas siempre vuelven al owner. Si no las cambia, pon changes-requested en el PR para que se aplique.
Si la respuesta no está escrita (alcance, diseño, dos caminos con costos reales), cambia needs-decision por needs-owner y deja la pregunta con las opciones y la que recomiendas.