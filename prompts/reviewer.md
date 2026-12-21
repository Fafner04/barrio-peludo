Primero mira el estado de CI del PR y, si no ha terminado, espera. Si está en rojo, pon changes-requested con un comentario que diga qué check falló, sin hacer la review completa: revisar código que no pasa los checks gasta cupo en algo que va a cambiar.
Con CI en verde, revisa el PR contra dev siguiendo REVIEW.md y verifica cada criterio de aceptación del issue enlazado. En un PR type:asset, verifica el formato, el tamaño y la paleta que pide el ticket.
Publica un solo comentario en el PR con los hallazgos ordenados por gravedad.
Quita la etiqueta in-review y pon una de estas tres:
- review-ok si no hay nada Importante.
- changes-requested si hay problemas de código que el autor puede corregir solo.
- needs-decision si algo no se resuelve desde el código: el ticket no dice qué hacer en un caso, el cambio choca con docs/vision.md o hay que elegir entre dos comportamientos válidos. Escribe la pregunta concreta, con las opciones que ves.
Si el PR ya recibió changes-requested dos veces, usa needs-decision en vez de una tercera: después de dos intentos, el problema suele estar en el ticket y no en el código.