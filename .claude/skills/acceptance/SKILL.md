---
name: acceptance
description: Escribe las pruebas de aceptación de un ticket aprobado antes de implementarlo.
---
Recibe un número de issue. Si es type:asset, no hagas nada: ese lo resuelve el artista.
Escribe en tests/acceptance/ pruebas de Playwright que cubran cada criterio del ticket como lo vería un usuario; si es un bug, una prueba que lo reproduzca. Usa un archivo por funcionalidad (casa.spec.ts, visitas.spec.ts), para que un cambio futuro toque un solo archivo.
Si el ticket cambia algo que ya cubre otra prueba, modifícala o bórrala en la misma rama.
Las pruebas van en un commit sobre la rama remota ticket/N, porque fallan hasta que exista el código y no pueden entrar solas a dev. Parte de origin/ticket/N si ya existe; si no, de origin/dev. Sube con git push origin HEAD:ticket/N, sin abrir PR ni crear otras ramas remotas, y al terminar limpia como dice AGENTS.md.
Comenta en el issue qué cubre cada prueba nueva y cuáles fallan hoy. En una lista aparte, las pruebas existentes que cambiaste o borraste y por qué: una prueba borrada deja de fallar sin que el código esté bien, así que el DEV tiene que verlo claro. Quita la etiqueta approved y agrega tests-ready.
Si un criterio es ambiguo, no adivines: como ya eres el primer filtro de needs-decision, pon directamente needs-owner con la pregunta.