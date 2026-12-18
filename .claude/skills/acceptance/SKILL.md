---
name: acceptance
description: Escribe las pruebas de aceptación de un ticket aprobado antes de implementarlo.
---
Recibe un número de issue. Escribe en tests/acceptance/ pruebas de Playwright que cubran cada criterio del ticket como lo vería un usuario.
Córrelas, muestra cuáles fallan hoy y por qué, abre un PR llamado "Aceptación #N" y detente: Felipe las revisa y hace merge antes de que empiece el builder.