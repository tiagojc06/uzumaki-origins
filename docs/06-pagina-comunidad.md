### 2. Comunidad y Reseñas (`comunidad.html`)

**Filtros de Ordenamiento:**

- En la parte superior de la página, habrá un panel de filtros en formato `<select>` o botones de pestaña (Tabs).
- Opciones de filtro: "Más Útiles (Siempre)" [Por defecto], "Más Útiles (Mes)", "Más Útiles (Seis Meses)", "Más Útiles (Año)", "Más Recientes", y "Más Divertidas".
- Al cambiar de filtro, el contenedor de reseñas se vacía y se vuelve a poblar con el nuevo orden utilizando transiciones suaves.

**Estructura de la Tarjeta de Reseña (Estilo Steam):**

- Contenedor principal con `display: flex`.
- **Columna 1 (Izquierda):** Contiene la foto de perfil (arriba a la izquierda) y el nombre de usuario alineado a la derecha de la foto.
- **Columna 2 (Derecha):** Contenedor flex en columna con la siguiente estructura descendente:

**1. Cabecera de Calificación:**

- Alineación: Arriba a la izquierda.
- Componentes: Cantidad de estrellas visuales y, a su derecha, una palabra descriptiva calculada dinámicamente según el puntaje:
  - 0.5 a 1.0: Mala
  - 1.5 a 2.0: Floja
  - 2.5 a 3.0: Regular
  - 3.5 a 4.0: Buena
  - 4.5: Sobresaliente
  - 5.0: Obra maestra

**2. Metadatos y Contenido:**

- **Fecha:** Formato `Publicada: [día] de [mes]`. Si el año de publicación es anterior al actual, añadir `de [año]` al final (Ej: Publicada: 30 de noviembre de 2025).
- **Cuerpo:** El texto de la reseña escrita por el usuario.

**3. Interacción (Feedback de la Reseña):**

- Separación: Ligeramente distanciado del bloque de texto anterior.
- Título: Pregunta explícita "¿Te ha sido útil esta reseña?".
- **Botones de Voto (Autoexcluyentes, ordenados de izq. a der.):**
  1. Sí: Icono `(SVG de "thumbs-up")` + texto "Sí".
  2. No: Icono `(SVG de "thumbs-down")` + texto "No".
  3. Divertida: Icono `(SVG de "smile")` + texto "Divertida".
- **Resultados de Votación (Renderizado condicional si count > 0):**
  - Like: "A [X] personas les pareció útil esta reseña"
  - Dislike: "A [X] personas no les pareció útil esta reseña"
  - Divertida: "[X] personas encontraron divertida esta reseña"

**4. Lógica de Negocio: Manejo de Sesión y Acción Diferida**

- Para evitar spam, votar requiere autenticación.
- Si un usuario **no autenticado** hace clic en cualquier botón de voto:
  1. Interceptar el evento (`e.preventDefault()`).
  2. Guardar temporalmente en el estado/memoria la acción (ID de reseña + tipo de voto).
  3. Disparar/Abrir el modal de "Iniciar sesión con Google".
  4. Tras un login exitoso, recuperar la acción, ejecutar la mutación/fetch en segundo plano y actualizar la UI de los botones automáticamente sin requerir un segundo clic del usuario.
- **Alcance Global del Módulo:** Esta lógica de autenticación diferida, el patrón de Interfaz Optimista (Optimistic UI) y la ejecución de la promesa de votación deben encapsularse en un módulo JS exportable, garantizando que los usuarios puedan votar fluidamente tanto en el Feed General (`comunidad.html`) como en el Feed Destacado del Inicio (`index.html`).

**Carga Dinámica y Paginación en Base de Datos (Infinite Scroll):**

- **Carga inicial y Estado Global:** Al entrar a la página o aplicar un filtro, se establece una variable de estado `currentOffset = 0` y un límite de `limit = 10`. Se solicitan y renderizan las primeras 10 reseñas utilizando el SDK de Supabase (ej. `.range(0, 9)`). Se debe definir también un flag booleano `isFetching = false` para evitar condiciones de carrera y llamadas duplicadas.
- **Intersection Observer:** Se debe implementar la API `IntersectionObserver` instanciando un Observer dedicado explícitamente a esta tarea (`paginationObserver`). Debe configurarse con un `rootMargin` amplio (ej. `0px 0px 400px 0px`) para gatillar la precarga silenciosa antes de que el usuario alcance el elemento invisible (ej. `<div id="scroll-trigger"></div>`) ubicado al final de la lista.
- **Paginación en Scroll (Lógica de Petición):**
  1. Cuando el trigger entra en el viewport, el Observer verifica si `isFetching` es `true`. Si lo es, ignora la intersección.
  2. Si es `false`, se establece `isFetching = true`, se actualiza el offset (`currentOffset += limit`) y se envía la consulta a Supabase pidiendo el siguiente rango de datos (`.range(currentOffset, currentOffset + limit - 1)`).
  3. Al resolverse la promesa, se renderizan las nuevas tarjetas, se añaden al DOM y se libera el candado (`isFetching = false`).
- **Indicador de carga (Skeleton Loaders):** Mientras se "descargan" las nuevas reseñas de la API, en lugar de un spinner básico, renderizar temporalmente 2 o 3 tarjetas de reseña "esqueleto". Estas deben ser bloques grises con una animación CSS de pulso (`animation: pulse 1.5s infinite`) que imiten la estructura de una tarjeta real (círculo para el avatar, líneas rectas para el texto). Al cargar los datos reales, los skeletons se eliminan del DOM y se reemplazan por el contenido.
- **Fin de contenido:** Cuando una petición a la base de datos devuelva un array vacío o de longitud menor al `limit`, significa que no quedan más reseñas. El sistema establecerá un estado de "fin de lista", se dejará de observar el `scroll-trigger` (`observer.disconnect()`), los skeletons se ocultan y se muestra un mensaje sutil y centrado: "Has llegado al final de los pergaminos. No hay más reseñas por mostrar."
