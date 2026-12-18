# Barrio Peludo — Visión del MVP

> Un barrio isométrico de casitas voxel donde cada casa es el hogar de una mascota real. Eliges una mascota de cubitos parecida a la tuya, le pones su foto en la pared de su casa y se muda al barrio. Decoras tu casa y visitas las de tus vecinos, en tiempo real.

- **Plataforma:** web responsive, diseñada primero para el celular. Se juega desde el navegador, sin instalar nada.
- **Estado:** idea. El proyecto arranca desde cero con el flujo multiagente.
- **Meta del MVP:** barrio multijugador persistente con interiores decorables y visitas en vivo.

---

## 1. Por qué existe

| Lo que hay | Qué le falta |
|---|---|
| Juegos tipo Pet Society | La mascota es inventada, no la tuya |
| Redes de mascotas | Son un feed de fotos, no un mundo |

**Barrio Peludo junta las dos:** tu mascota, con su foto y sus colores, viviendo en un barrio que otros visitan.

**El riesgo real no es construirlo: es que la gente vuelva.** Todo el MVP se mide contra eso.

---

## 2. Pilares

1. **Se parece a TU mascota.** Eliges la plantilla, el juego toma los colores de su foto y la foto queda enmarcada en la casa. Tiene que dar ganas de compartirla.
2. **Tu casa dice quién eres.** Decorar es la expresión personal y la razón para volver.
3. **El barrio está vivo.** Ves a otros caminando, entras a sus casas y te dejan huellitas.
4. **Se comparte con un link.** "Mira la casa de mi perro" abre en un segundo, sin instalar nada y sin crear cuenta.
5. **No sabemos nada de ti.** Solo guardamos la mascota y su foto. Ni correo, ni nombre, ni teléfono.

---

## 3. El recorrido del jugador

```
Link compartido / TikTok
   → Ve el barrio sin cuenta (modo visita)
   → "Muda a tu mascota": elige plantilla, sube la foto, el juego le pone sus colores
   → Recibe un lote: la casa aparece con animación y la foto en la pared
   → El juego le da su código de mudanza (para recuperar la casa en otro dispositivo)
   → Entra a su casa → coloca sus primeros muebles (regalo de bienvenida)
   → Sale al barrio → ve a otros conectados → entra a una casa vecina → deja una huellita
   → Comparte el link de su casa
   → Vuelve mañana: regalo diario, "Luna te visitó", monedas para muebles nuevos
```

**Regla de oro:** nunca se pide nada antes del momento mágico. No hay formulario de registro: la cuenta se crea sola al mudar a la mascota.

---

## 4. Datos: qué guardamos y qué no

Esta sección es una regla del producto. Ningún ticket puede pedir datos que no estén en la columna "Sí".

| Sí | No |
|---|---|
| Nombre de la mascota (público, filtrado) | Correo, nombre, teléfono o edad de la persona |
| Plantilla y colores de la mascota | Ubicación, contactos o datos del dispositivo |
| Foto de la mascota, procesada (ver abajo) | La foto original |
| Casa, muebles, monedas, huellitas | Contraseñas |
| Eventos de uso anónimos, ligados a un id aleatorio | Datos que identifiquen a la persona |

- **Cuenta:** anónima. Supabase crea la sesión al mudar a la mascota. Si se borran los datos del navegador, la casa se recupera con el **código de mudanza** (una frase de palabras al azar que el jugador guarda). Sin código no hay recuperación; eso se avisa claramente.
- **Foto:** se procesa en el navegador antes de subirla: recorte cuadrado, tamaño máximo de 512 px, formato WebP y **sin metadatos** (las fotos de celular traen la ubicación GPS de donde se tomaron). Solo se guarda ese resultado. Si la mascota se borra, la foto se borra.
- **Moderación:** las fotos y los nombres son públicos, así que cada casa tiene un botón de "Reportar". Los nombres pasan por un filtro de palabras antes de usarse en el link.
- **Links:** `barriopeludo.com/c/alfie-7k2`. El sufijo evita choques entre mascotas con el mismo nombre.
- **Aviso de privacidad:** una página corta que diga exactamente esta tabla.

---

## 5. Alcance del MVP

### Sí entra
- Crear la mascota: plantilla voxel (perro, gato, conejo y alguna más), colores sugeridos desde la foto y ajustables, nombre y foto.
- Barrios de 12 a 16 lotes. Cuando uno se llena, se abre otro. Con un link de invitación caes en el barrio de tu amigo si hay cupo.
- Exterior de la casa con 4 o 5 estilos y colores a elegir.
- **Interior decorable:** cuadrícula isométrica de 8×8, piso y paredes personalizables, catálogo inicial de 25 a 30 muebles voxel. Colocar, mover, rotar y quitar.
- **Visitar:** entrar a cualquier casa del barrio en modo solo lectura.
- **Huellitas:** libro de visitas (qué mascota vino y cuándo) y una reacción (corazón, hueso, pescado…).
- **Presencia en tiempo real:** ves a las mascotas de quienes están conectados caminando por el barrio y dentro de las casas.
- **Emotes y frases predefinidas** ("¡Qué linda casa!", "¡Hola!"). Sin chat libre.
- Monedas: se ganan con el regalo diario, al recibir visitas y al visitar. Se gastan en muebles.
- Link público por casa, con vista previa al compartir por WhatsApp.
- Aviso dentro del juego al volver: "Luna te visitó".

### No entra (todavía)
- Convertir la foto en un modelo 3D de la mascota.
- Chat libre (requiere moderación).
- Correo, inicio de sesión con Google o cualquier dato de la persona.
- Pagos reales y tienda premium.
- Minijuegos, mascotas que comen o se enferman.
- Varias mascotas por jugador.
- Editor voxel para los jugadores.
- App instalable (PWA o tiendas de apps) y notificaciones push.

---

## 6. Etapas

Cada etapa termina en algo jugable y tiene un criterio verificable. Se llaman "etapas" para no confundirlas con las fases del plan de agentes.

### Etapa 1: Barrio y mascota
- Escena isométrica del barrio con lotes.
- Crear la mascota (plantilla, colores desde la foto, nombre, foto procesada) y mudarla a un lote.
- Cuenta anónima y código de mudanza.
- Link público por casa, aviso de privacidad y botón de reportar.
- Eventos de uso anónimos: mascota creada, casa visitada, regreso al día siguiente.
- **Lista cuando:** creo mi mascota, cierro el navegador, vuelvo y sigue ahí; en otro dispositivo la recupero con el código; otro jugador la ve en el mismo barrio; la foto guardada no tiene metadatos.

### Etapa 2: Interiores y decoración
- Escena interior isométrica, con transición al entrar por la puerta.
- Catálogo de muebles e inventario. Colocar, rotar, mover y quitar, con validación de la cuadrícula.
- Piso y paredes, y la foto de la mascota en un marco.
- **Lista cuando:** decoro mi casa, recargo y está igual; otro jugador entra y la ve igual, sin poder editar.

### Etapa 3: Social asíncrono
- Huellitas y libro de visitas.
- Monedas y regalo diario.
- Vista previa del link al compartir.
- Aviso de visitas al volver al juego.
- **Lista cuando:** alguien visita mi casa por link, deja una huellita y yo la veo al volver.

### Etapa 4: Multijugador en tiempo real
- Presencia por barrio y por casa.
- Movimiento sincronizado (clic para caminar, posición interpolada).
- Emotes y frases predefinidas con burbuja sobre la mascota.
- **Lista cuando:** dos jugadores en dispositivos distintos se ven caminar en el mismo barrio, entran juntos a una casa y se mandan emotes, con menos de 200 ms entre que uno envía un emote y el otro lo ve (medido en una prueba con dos navegadores).

---

## 7. Cómo funciona por dentro

### Mascotas y assets
- Cada modelo voxel (mascotas, casas, muebles) vive en el repo como un JSON de voxeles con paleta, y se exporta a `.glb` con Blender por línea de comandos. El estilo, la escala y la paleta están en `docs/arte.md`.
- Las plantillas de mascota marcan qué voxeles son "pelaje principal", "secundario" y "detalle". Los colores del jugador se aplican a esas zonas al cargar el modelo, sin generar un modelo nuevo.
- **Colores desde la foto:** el navegador saca los 2 o 3 colores dominantes de la foto y los propone para cada zona. El jugador puede cambiarlos.

### Mundo
- **Barrio:** un conjunto de lotes con posiciones fijas, guardado en la base de datos.
- **Render:** React Three Fiber con cámara ortográfica (la que da el look isométrico, sin perspectiva).

### Tiempo real
- Cada barrio y cada casa es un canal. Al entrar te suscribes y transmites tu posición unas 10 veces por segundo; los demás la suavizan entre actualizaciones.
- **Lo que cambia rápido** (posición, emotes) va por el canal en vivo y no se guarda.
- **Lo que debe quedar** (muebles, huellitas) va a la base de datos.

---

## 8. Stack

| Capa | Opción | Por qué |
|---|---|---|
| Frontend | Vite + React + TypeScript + React Three Fiber | Escena 3D y menús de decoración en el mismo modelo de componentes |
| Base de datos, cuentas y fotos | Supabase (Postgres, Auth anónimo, Storage) | Todo en uno, con plan gratis para arrancar |
| Tiempo real | Supabase Realtime (Presence y Broadcast) | Ya viene incluido; alcanza para presencia y emotes. Si crece, Colyseus |
| Pruebas | Vitest y Playwright | Las pruebas de aceptación de cada etapa se escriben con Playwright |
| Hosting | Vercel | Gratis y con despliegue automático |

**Costos para arrancar:** 0 COP con los planes gratis. Al crecer, Supabase Pro cuesta 25 USD al mes, unos 78.000 COP antes de impuestos según la tasa del día.