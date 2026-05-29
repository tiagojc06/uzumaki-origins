### 1. Inicio (`index.html`)

#### Hero Section

La sección principal adoptará un diseño inspirado en fichas técnicas modernas (Steam e IMDb), segregando el contenido multimedia de la densidad de datos mediante CSS Grid (escritorio) y Flexbox (móvil).

**Estructura y Jerarquía Visual:**

- **Cabecera de Título (Top, 100% width):**
  - `<h1>` con el nombre de la serie: Naruto.
  - Subtítulo de metadatos base: Se implementará una doble denominación para honrar la naturaleza híbrida del sitio (Anime y Manga). El texto exacto a inyectar será: "Anime: 2002-2007 • 220 Episodios | Manga: 1999-2004 • 238 Capítulos".
- **Contenedor Principal (Grid de 2 Columnas en Escritorio >= 1024px, Columna apilada en Móviles):**
  - **Columna Izquierda (Media & Tráiler):**
    - **Portada de la serie:** Imagen principal estática (`loading="eager"`). **Archivo asignado:** `portada-[width]w.[formato]` (Formatos: avif/webp/jpg. Tamaños: 400w, 800w, 1200w. Ratio: 2:3).
    - **Tráiler (Patrón Facade):** Una imagen miniatura del tráiler con un icono superpuesto (`SVG de "play"` consumido desde el Sprite). Su propósito es simular un reproductor embebido (estilo IMDb) sin penalizar el rendimiento inicial. **Archivo asignado:** `trailer-backdrop-[width]w.[formato]` (Formatos: avif/webp/jpg. Tamaños: 800w, 1200w. Ratio: 16:9).
  - **Columna Derecha (Interactividad, Contexto y Datos):**
    - **Contenedor UI (Steam-Style Panel):** Tomando inspiración arquitectónica de la interfaz de Steam, todo el contenido interno de esta columna debe estar encapsulado en un bloque contenedor con un fuerte efecto _Glassmorphism_ (`background: rgba(18, 18, 18, 0.75); backdrop-filter: blur(16px); border-radius: 12px; padding: 2rem;`). Esto resuelve nativamente los problemas de contraste del texto contra la imagen de fondo de la Hero Section, manteniendo la espacialidad sin recurrir a filtros oscuros destructivos sobre la totalidad de la pantalla.
    - **Sistema de Calificación (Estrellas):** Ubicado en la parte superior de la columna para máxima visibilidad (ver reglas detalladas abajo).
    - **Etiquetas de Género (Tags):** Una lista semántica (`<ul class="tags-list">` con `display: flex; flex-wrap: wrap; gap: 0.5rem`) estilizada como cápsulas/pills: Anime, Shōnen, Acción, Artes marciales, Aventura, Comedia, Fantasía.
    - **Sinopsis:** Texto explicativo en formato `<p>`.
    - **Ficha Técnica (`<dl>` Grid):** Cuadrícula de metadatos en 2 columnas (Clave-Valor) para lectura rápida:
      - Autor: Masashi Kishimoto
      - Director: Hayato Date
      - Estudio de Animación: Pierrot
      - Cadena televisiva: TV Tokyo
      - Banda Sonora: Toshio Masuda
      - Editorial/Revista: Shūeisha / Weekly Shōnen Jump

**Lógica del Tráiler (Componente Modal Nativo):**

- **Implementación HTML (Facade):** Utilizar la etiqueta `<dialog>` para encapsular el reproductor de video. El HTML base instanciará un `iframe` estandarizado, pero **sin** el atributo `src` precargado para evitar el bloqueo del renderizado inicial y el consumo de red en segundo plano: `<iframe width="100%" height="100%" src="" title="Tráiler de Naruto" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`. (Nota técnica: El permiso nativo `allow="autoplay"` en la etiqueta HTML es obligatorio para que el navegador confíe en la acción posterior).
- **Estilos y Overlay:** Aprovechar el pseudo-elemento `dialog::backdrop` aplicando `background: rgba(0,0,0,0.85); backdrop-filter: blur(5px);` para oscurecer la interfaz sin requerir z-indexes complejos.
- **Comportamiento JS (Prevención de Doble Clic y Carga Diferida):** Por normativa estricta de UX, el video NO debe reproducirse al cargar la página. Sin embargo, como estamos utilizando el **Patrón Facade**, la interacción inicial del usuario sobre la imagen miniatura ya actúa como el "clic de confirmación" para reproducir contenido. Si no incluimos la variable de auto-reproducción, el usuario sufriría de una mala experiencia (tener que hacer clic en la imagen, esperar el modal, y volver a hacer clic en el botón nativo de YouTube). Por ende, al hacer clic en el Facade, el script JS inyectará la siguiente cadena exacta en el atributo `src`: `https://www.youtube.com/embed/GcgDuB6ShyY?autoplay=1&rel=0&modestbranding=1`.
- _Justificación de Query Params:_ `autoplay=1` absorbe la intención de reproducción ya ejecutada por el usuario en la UI; `rel=0` bloquea sugerencias aleatorias al finalizar el video (restringiéndolas al canal oficial), y `modestbranding=1` elimina el logo invasivo de YouTube de la barra de control inferior, manteniendo un ecosistema visual más limpio. Inmediatamente después de inyectar la URL, el script ejecutará `dialog.showModal()`. Debe incluir un botón de cierre superior ('X') y también debe poder cerrarse mediante tecla ESC o haciendo clic en el backdrop.
- **Limpieza de Audio (Crucial):** Al cerrar el modal, el script debe detener obligatoriamente la reproducción para evitar que el audio siga sonando invisible en segundo plano. Esto se logra limpiando el DOM con `iframe.src = ''` para cortar instantáneamente la transmisión de datos y el audio en lugar de utilizar comandos complejos de postMessage.

**Especificación del Componente de Calificación (Hero):**

Debe ser un contenedor interactivo que agrupe las siguientes 3 partes, ordenadas de izquierda a derecha:

1.  **Promedio de calificaciones:** Ej. 4.7.
    - **Lógica matemática de redondeo:** El cálculo del promedio global debe mostrarse siempre con exactamente un decimal utilizando `Number.prototype.toFixed(1)`.
    - **Restricción de perfección:** Para preservar la integridad visual, si el cálculo interno resulta en un número entre `4.91` y `4.99`, se debe truncar a `4.9` (o mostrar `4.9`). Está estrictamente prohibido que el redondeo eleve el promedio a `5.0` a menos que todas las reseñas en la base de datos sean unánimemente de 5 estrellas.
2.  **Cantidad de estrellas:** 5 iconos de estrellas indicando el promedio mediante su relleno.
    - 0 a 0.2: Estrella vacía
    - 0.3 a 0.7: Estrella rellena hasta la mitad
    - 0.8 a 1: Estrella completamente rellena
    - **Comportamiento interactivo del componente de estrellas:** El usuario debe poder seleccionar la calificación en mitades. Debe existir un efecto _hover_ sobre cada icono: si se hace hover en la mitad izquierda, se rellena media estrella; si se hace en la mitad derecha o al final, se rellena completa.
    - **Implementación técnica y A11y:** Para garantizar una accesibilidad total y un comportamiento nativo sin JS complejo, implementar la solución utilizando 10 inputs de tipo `radio` ocultos visualmente (`appearance: none` o clases `.sr-only`) mapeados a las medias estrellas (valores del 0.5 al 5.0). Cada radio tendrá asociado un `<label>` que represente visualmente la mitad de una estrella (`width: 50%`). Esto resuelve nativamente el problema del hover en el centro geométrico: el cursor interactuará exactamente con la mitad (label) sobre la que se encuentre. Los iconos deben tener un área de clic/toque (touch target) grande para facilitar la selección en móviles.
    - **Soporte de Teclado y Accesibilidad Visual (Foco):** Es obligatorio que la interfaz visual de las estrellas responda al enfoque por teclado. Cuando el usuario use la tecla `Tab` para enfocar los inputs ocultos y las flechas del teclado para cambiar la calificación, el CSS debe utilizar los selectores `:focus-visible` y `:checked` sobre el input para rellenar visualmente los SVG/iconos correspondientes de la misma manera que lo hace el `:hover`. Además, debido a que el `input` estará oculto visualmente mediante `appearance: none` o clases `.sr-only`, la regla CSS de `:focus-visible` aplicada al `input` debe utilizar el combinador de hermano adyacente (`+` o `~`) o la pseudo-clase `:has()` para renderizar obligatoriamente un anillo de enfoque (`outline` de alto contraste) directamente sobre el `<label>` asociado o el contenedor global del componente, garantizando que los usuarios con navegación asistida sepan exactamente dónde está posicionado el cursor.
3.  **Número de participantes:** Número de personas que dejaron su calificación entre paréntesis, ej. (1423).
    - Ejemplo visual (no usar caracteres Unicode de estrellas): 3.3 ★ ★ ★ ⯪ ☆ (2543)

**Interacción de Calificación (Hero -> Reseñas):**

- Las 5 estrellas mostradas en la Hero Section son interactivas y actúan como "anclas" dinámicas.
- Al hacer hover sobre las estrellas en el Hero, estas deben iluminarse para indicar interactividad (heredando el mismo comportamiento que las estrellas del formulario de reseñas).
- **Flujo al hacer clic (Scroll Suave Sincronizado):**
  1. El sistema captura la cantidad de estrellas cliqueadas/tocadas (ej. 4 estrellas).
  2. La página ejecuta un `scrollIntoView({ behavior: 'smooth' })` automático hacia la sección de "Reseñas de la Comunidad", sin importar si hay sesión iniciada o no.
  3. Al terminar el scroll, el panel se activa visualmente y las estrellas cliqueadas (ej. 4 estrellas) aparecen seleccionadas.
     - _Variante de estado (Usuario con reseña ya publicada):_ Al detectar que el usuario ya tenía una reseña, el scroll provocado por las estrellas del Hero activa el **auto-desbloqueo del formulario** (omitiendo el estado opaco/read-only). La calificación del panel hereda instantáneamente la nueva cantidad de estrellas que el usuario seleccionó desde el Hero, lista para ser actualizada.
  4. La autenticación o envío a base de datos solo se requerirá si el usuario decide hacer clic en el botón de acción final ("Publicar reseña" o "Actualizar reseña").

**Comportamiento Responsivo del Fondo (Arquitectura de la Atención):**

- **Estilos Base Móviles (Por defecto, < 768px):** Está estrictamente prohibido cargar o mostrar la imagen fotográfica de fondo. El contenedor del Hero tendrá como fondo un gradiente radial sutil o un color sólido profundo (`--color-bg-base`) para evitar distracciones, asegurar legibilidad del texto y optimizar drásticamente la carga inicial.
- **En Tablets y Escritorio (@media (min-width: 768px)):** El Hero tendrá una imagen estática de alta calidad que represente la esencia de la serie. **Archivo asignado:** `hero-bg-[width]w.[formato]` (Formatos: avif/webp/jpg. Tamaños: 1024w, 1920w. Ratio: 16:9). Debe servirse usando la etiqueta `<picture>` (Art Direction), y aplicarse un `overlay` oscuro (ej. `background-color: rgba(0,0,0,0.6)`) mediante CSS para garantizar que el texto (`<h1>`, sinopsis) y la Portada mantengan un contraste accesible.

---

#### Sección de Arcos

- Dedicar un bloque a cada arco argumental, cada bloque de arco se divide en dos columnas flexbox, la primera contiene el titulo del arco y debajo un texto con una breve sinopsis del mismo, y la segunda una imagen de un momento icónico o panel del manga correspondiente a ese arco, conservando su fondo original. La imagen funcionará visualmente como una viñeta, tarjeta o ventana premium dentro de la estructura de la página.
- **Orden Cronológico y Recursos Asignados (Tamaños: 400w, 800w, 1200w | Formatos: avif/webp/jpg | Ratio: 4:3):**
  1. **Inicios** (`index.html#arco-inicios`). Imagen: `arco1-naruto-hamaca-[width]w.[formato]`.
  2. **País de las Olas** (`index.html#arco-olas`). Imagen: `arco2-zabuza-haku-[width]w.[formato]`.
  3. **Exámenes Chūnin** (`index.html#arco-chunin`). Imagen: `arco3-rock-lee-pesos-[width]w.[formato]`.
  4. **Destrucción de Konoha** (`index.html#arco-destruccion`). Imagen: `arco4-hiruzen-vs-orochimachu-[width]w.[formato]`.
  5. **Búsqueda de Tsunade** (`index.html#arco-busqueda-tsunade`). Imagen: `arco5-itachi-uchiha-[width]w.[formato]`.
  6. **Misión de Recuperación de Sasuke** (`index.html#arco-recuperacion-sasuke`). Imagen: `arco6-equipo-de-recuperacion-de-sasuke-[width]w.[formato]`.
  7. **Partida** (`index.html#arco-partida`). Imagen: `arco7-naruto-partida-[width]w.[formato]`.
- Para el 1er arco, la columna del texto debe estar a la izquierda y la columna de la imagen a la derecha, para el 2do arco, la columna de la imagen a la izquierda y la columna del texto a la derecha, y así ir variando su posición sucesivamente.
- **Comportamiento Responsivo (Mobile-First):**
  - Por defecto, el diseño base usará `flex-direction: column`.
  - Usando la propiedad `order` de CSS, se forzará a que **siempre** la columna de texto (Título + Sinopsis) quede arriba (`order: 1`) y la columna de la imagen quede debajo (`order: 2`) para evitar la fatiga visual.
  - La imagen inferior debe centrarse para actuar como un ancla visual que cierre la descripción del arco.
  - Solo al superar el breakpoint `@media (min-width: 1024px)`, los contenedores asumirán el diseño en zig-zag horizontal.
- Al hacer hover sobre la imagen iconica de un arco aplicar efecto de transcisión para agrandarla gradualmente un poquito y achicarla gradualmente al dejar de hacer hover.
- **Efecto Visual "Viñeta de Galería" (CSS Box Model):**
  - Todas las imágenes de los arcos deben adoptar una estética de panel enmarcado o tarjeta.
  - **Implementación:**
    - Aplicar obligatoriamente la regla `aspect-ratio: 4 / 3` junto con `object-fit: cover;` en el CSS de la imagen para asegurar que se mantenga la proporción exacta sin distorsionar el panel original del manga.
    - Para suavizar la estructura e integrarla al diseño moderno, aplicar `border-radius: 12px` (o 16px).
    - En lugar de `filter`, utilizar la propiedad `box-shadow` nativa para generar profundidad de campo (ej. `box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2)`). Opcionalmente, añadir un borde extremadamente sutil (`border: 1px solid rgba(255, 255, 255, 0.1)`) para contener el marco visual de la imagen.
    - El efecto hover de agrandamiento previamente mencionado debe ejecutarse transicionando la propiedad `transform` (`translateY(-5px)` o un `scale` ligero) y aumentando el `box-shadow` (ej. `box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3)`) para dar la sensación de que la tarjeta se eleva al interactuar con ella.
- **Easter Egg (Kage Bunshin no Jutsu):**
  - Se debe incluir un pequeño guiño interactivo en la imagen correspondiente al primer arco (Inicios / Naruto en la hamaca).
  - Lógica: Si el usuario hace clic/toque rápido 3 veces seguidas (triple-click) sobre la imagen principal de ese arco, se dispara una pequeña animación CSS.
  - Efecto visual: La imagen original "tiembla" ligeramente (animación `shake`) y se generan 2 o 3 clones (duplicados de la imagen con opacidad al 50%) que aparecen a los costados de la imagen original y se desvanecen lentamente tras 2 segundos.

---

#### Sección de Personajes (Carrusel Interactivo Expandible)

**Estructura Principal (Slider de Personajes):**

- **Diseño Base:** Un carrusel horizontal estándar. Cada diapositiva mostrará la imagen de un personaje destacado.
- **Orden de Renderizado y Archivos:** El flujo debe respetar la jerarquía de la trama (Protagonistas > Mentores > Aliados > Antagonistas). Todos los recursos tienen tamaños de 400w y 800w, en formatos avif/webp/jpg y ratio vertical 3:4 (400:533).
  1. Naruto Uzumaki (`personaje-naruto-[width]w.[formato]`)
  2. Sasuke Uchiha (`personaje-sasuke-[width]w.[formato]`)
  3. Sakura Haruno (`personaje-sakura-[width]w.[formato]`)
  4. Kakashi Hatake (`personaje-kakashi-[width]w.[formato]`)
  5. Jiraiya (`personaje-jiraiya-[width]w.[formato]`)
  6. Tsunade (`personaje-tsunade-[width]w.[formato]`)
  7. Shikamaru Nara (`personaje-shikamaru-[width]w.[formato]`)
  8. Neji Hyūga (`personaje-neji-[width]w.[formato]`)
  9. Rock Lee (`personaje-rock-lee-[width]w.[formato]`)
  10. Gaara (`personaje-gaara-[width]w.[formato]`)
  11. Itachi Uchiha (`personaje-itachi-[width]w.[formato]`)
  12. Orochimaru (`personaje-orochimaru-[width]w.[formato]`)
- **Navegación:** Controles mediante flechas laterales ("Anterior/Siguiente") que implementen los iconos del Sprite (`#chevron-left` y `#chevron-right`), complementado estrictamente con soporte nativo de CSS Scroll Snap (`scroll-snap-type: x mandatory` y `overflow-x: auto`) para la navegación por gestos táctiles (_swipe_) en dispositivos móviles, erradicando el cálculo manual de coordenadas con JavaScript para garantizar 60 FPS en el desplazamiento.

**Interacción (Expansión y Detalles):**

- **Activación:** Al hacer clic/tocar la imagen de un personaje, esta se expandirá (`transform: scale()`) y se centrará en la pantalla suavemente mediante transiciones CSS.
- **Controles Ampliados:** Las flechas de navegación aumentarán de tamaño durante la vista expandida para facilitar la interacción.
- **Panel de Información (Reutilización UI):** Simultáneamente a la expansión, aparecerá en la parte inferior un bloque que contendrá el nombre y una breve descripción del personaje. Al cerrar la vista ampliada, este bloque desaparecerá.
  - **Clase CSS Compartida:** Este elemento debe utilizar estrictamente la clase utilitaria global `.glass-caption` (o similar) que define el efecto _Glassmorphism_ unificado del sitio (`background: rgba(18, 18, 18, 0.65); backdrop-filter: blur(12px); color: var(--color-text-primary); border-radius: 8px;`).

---

#### Teaser de Galería (Masonry Grid)

- **Estructura Base:** Un único bloque estático de tipo **Masonry Grid**.
- **Contenido y Archivos Asignados:** Selección exacta de 8 imágenes que alimentarán la cuadrícula (Formatos: avif/webp/jpg, Resoluciones: 400w y 800w):
  1. `galeria-arco2-naruto-aura-zorro-[width]w.[formato]` (Ratio: 3:4)
  2. `galeria-arco2-zabuza-haku-muerte-[width]w.[formato]` (Ratio: 16:9)
  3. `galeria-arco3-rock-lee-quitandose-pesos-[width]w.[formato]` (Ratio: 3:4)
  4. `galeria-arco4-naruto-cabezazo-gaara-[width]w.[formato]` (Ratio: 1:1)
  5. `galeria-arco5-itachi-agarrando-sasuke-[width]w.[formato]` (Ratio: 1:1)
  6. `galeria-arco5-triple-punto-muerto-[width]w.[formato]` (Ratio: 16:9)
  7. `galeria-arco6-rock-lee-borracho-[width]w.[formato]` (Ratio: 3:4)
  8. `galeria-arco6-chidori-vs-rasengan-valle-del-fin-[width]w.[formato]` (Ratio: 16:9)
- **Diseño:** Las imágenes deben organizarse dinámicamente aprovechando el espacio sin perder su proporción original. La mezcla deliberada de ratios generará la asimetría propia del patrón Masonry.
- **Interacción:** Al hacer clic, se dispara el Lightbox. La navegación interna se limita exclusivamente a estas imágenes.
- **Acceso a Galería:** Debajo del bloque, incluir un botón de ancho completo ("Explorar la Galería Completa") con un estilo llamativo que redirija a `galeria.html`.

---

#### Módulo de Reseñas de la Comunidad (Inicio)

> **⚠️ DIRECTIVA ESTRICTA PARA LA IA:** Para la fase actual de desarrollo, tu tarea consiste en generar ÚNICAMENTE la maquetación estática (HTML semántico y CSS) de este módulo. Queda estrictamente prohibido intentar conectar la interfaz con Supabase, escribir lógica de autenticación o procesar renderizado dinámico de JSON. Utiliza datos de prueba (Mock Data) fijos en el HTML para poblar las tarjetas de previsualización y estructurar el panel.

Este módulo se compone de dos elementos principales apilados verticalmente: el formulario de interacción y una previsualización del contenido de la comunidad.

**1. Panel Dinámico de Reseña (Creación y Edición):**

Este panel actuará tanto para crear una nueva reseña como para editar una existente, mutando su estado según la información del usuario en la base de datos.

- **Disposición Vertical:** El Título principal, el Párrafo descriptivo y el Contenedor Principal deben ubicarse apilados verticalmente, uno exactamente debajo del otro.
- **Título principal:**
  - Modo Creación: "Escribe una reseña sobre Naruto"
  - Modo Edición: "Edita tu reseña sobre Naruto"
- **Párrafo descriptivo:** "Describe lo que te ha gustado o no de esta serie y si se la recomendarías a otros."
- **Contenedor Principal (Grid/Flexbox):** Dividido en tres columnas ordenadas de izquierda a derecha:
  - **1ra Columna (Avatar):** Imagen de perfil del usuario (si está logueado) o un avatar anónimo por defecto (placeholder).
  - **2da Columna (Cuerpo de la reseña):** `Textarea` para redactar. Debe tener aplicada la regla CSS `resize: vertical` para evitar la ruptura del layout horizontal, con un `min-height: 120px` y un `max-height: 400px` para mantener proporciones lógicas.
    - _Estado Modo Edición (Protección de datos):_ Debe precargar automáticamente el texto y la calificación previamente guardada por el usuario, pero el `textarea` y las estrellas deben estar **bloqueados/inactivos por defecto** (estado _read-only_). Se debe indicar visualmente con colores más oscuros/opacos y deshabilitar los eventos de teclado/clic para evitar ediciones accidentales.
    - _Excepción de auto-desbloqueo:_ Si el usuario llega al panel específicamente porque hizo clic en el botón "Editar Reseña" del Header o porque interactuó con las estrellas de la Hero Section, el panel omitirá el estado de bloqueo y se abrirá directamente listo para editar.
    - _Validación de Interfaz:_ Totalmente delegada a las directivas globales y de seguridad establecidas en la sección "Reglas de Validación y Seguridad (Reseñas)".
  - **3ra Columna (Valoración y Acción):** Contenedor flexbox en columna con los siguientes elementos:
    - **Arriba (Estrellas interactivas):** Calificación basada en 5 estrellas. **Se debe reutilizar exactamente el mismo componente interactivo (lógica de mitades, tamaño grande para móviles y efectos de hover)** definido en la Hero Section.
      - _Estado inicial:_ Vacías por defecto. Si el usuario llega mediante _Scroll Suave Sincronizado_ desde el Hero, hereda esa cantidad. Si entra en _Modo Edición_, precarga las estrellas de su reseña guardada.
    - **Abajo (Acciones del Formulario):** Contenedor flexbox (alineado en fila con un `gap` prudencial) que gestiona la botonera de estado. Para optimizar el manejo de eventos, se implementarán botones independientes que se mostrarán/ocultarán mediante la clase `.is-hidden`, en lugar de mutar un único botón.
      - **Configuración de los 3 Botones Principales:**
        1. **Botón Publicar (`.btn--publish`):** Solo visible en _Modo Creación_. Atributo `type="submit"`. Estilo primario, texto "Publicar reseña" con icono `SVG de "send"`.
        2. **Botón Editar (`.btn--edit`):** Visible en _Modo Edición (Bloqueado)_. Atributo estrictamente `type="button"` (para no disparar el submit). Estilo primario, texto "Editar reseña" con icono `(SVG de "pencil")`. Al pulsarlo, transiciona la UI: se oculta a sí mismo, muestra los botones Actualizar y Cancelar simultáneamente, y desbloquea el formulario (textarea y estrellas).
        3. **Botón Actualizar (`.btn--update`):** Solo visible en _Modo Edición (Desbloqueado)_. Atributo `type="submit"`. Estilo primario, texto "Actualizar reseña" con icono `SVG de "refresh-cw"`.
        4. **Botón Cancelar (`.btn--cancel`):** Solo visible en _Modo Edición (Desbloqueado)_. Atributo estrictamente `type="button"`. Estilo secundario o _ghost_, texto "Cancelar" con icono `SVG de "x"`. Al pulsarlo, el script debe revertir los valores actuales del textarea y estrellas a los originales cacheados de la base de datos, volver a bloquear el panel (read-only), ocultar los botones Actualizar/Cancelar y restaurar el botón Editar.
      - **Botón de Eliminación Independiente:**
        - **Botón Eliminar (`.btn--delete`):** Visible en ambos estados del _Modo Edición_ (Bloqueado y Desbloqueado). Atributo estrictamente `type="button"`. Contendrá únicamente el icono de papelera `(SVG de "trash-2")` e incluirá el atributo `aria-label="Eliminar reseña"` para accesibilidad.
        - **Estética y UX:** Estilo visual _ghost_ (sin fondo, usando `--color-feedback-error` para el borde y el icono) para indicar claramente una acción destructiva secundaria de menor jerarquía inmediata, evitando que compita visualmente con los botones principales de edición o actualización.

**2. Feed de Reseñas Destacadas (Previsualización):**

- Inmediatamente debajo del panel de creación, se mostrará un feed vertical renderizando las **10 reseñas más relevantes**.
- **Cohesión Estructural:** Es obligatorio que estas tarjetas compartan exactamente la misma estructura HTML (metodología BEM) y estilos CSS definidos para las tarjetas en `comunidad.html`.
- **Cohesión Interactiva:** Los botones de votación ("Sí", "No", "Divertida") dentro de estas tarjetas en el Inicio deben ser completamente funcionales. Deben estar conectados a la misma lógica de Vanilla JS, eventos delegados y validaciones de sesión que operan en la página de Comunidad.
- **Algoritmo de Relevancia Híbrido (Inspirado en Steam):** Para evitar que el Inicio se estanque con reseñas "meme" o publicaciones antiguas altamente votadas, la consulta a la base de datos (o la función de filtrado local) debe seleccionar las 10 reseñas utilizando este criterio:
  1. **Filtro Anti-Spam:** Excluir automáticamente cualquier reseña que tenga menos de 15 palabras de longitud (mitigando chistes de una sola línea o spam).
  2. **Ponderación:** Ordenar mediante un cálculo que asigne un 70% de peso a la "Utilidad Neta" (Votos Sí - Votos No) y un 30% de peso a la "Frescura" (penalización progresiva por antigüedad, priorizando reseñas de los últimos 3 meses).
- Al final de esta lista, habrá un botón de ancho completo que diga "Ver todas las [número total] reseñas de la aldea". Al cliquear/tocar, redirigirá a `comunidad.html`.

---

#### Sección de Preguntas Frecuentes (Acordeón)

Dado que la navegación superior se mantendrá plana y directa para maximizar el descubrimiento de las secciones, se implementará un componente desplegable (Acordeón) en la página de Inicio para resolver consultas densas sin saturar la pantalla.

- **Diseño Base:** Lista vertical de preguntas ("¿Qué es el Chakra?", "¿Cuál es la diferencia entre un Genin y un Jonin?", "¿Qué son los Exámenes Chunin?").
- **Comportamiento (HTML Semántico):**
  - Implementación nativa y accesible mediante las etiquetas `<details>` (contenedor global) y `<summary>` (título cliqueable/pregunta).
  - Al cliquear el `<summary>`, el contenido interno (la respuesta) se revela.
  - Para asegurar una experiencia visual premium, usar CSS para ocultar la flecha por defecto (`::-webkit-details-marker { display: none; }`) y añadir el icono referenciado desde el Sprite (`<svg class="icon-svg" aria-hidden="true"><use href="assets/icons/sprite.svg#chevron-down"></use></svg>`). Este icono debe rotar fluidamente mediante transiciones CSS (`transform: rotate(180deg)`) cuando el atributo `[open]` esté presente en el `<details>`.
