### 3. Galería (`galeria.html`)

**Estructura Principal (Carrusel de Mosaicos - Masonry Slider):**

- **Arquitectura DOM:**
  - Un contenedor `overflow: hidden` (Track principal).
  - Dentro, un contenedor flexible (`display: flex; transition: transform 0.4s ease`) que actuará como la "cinta" del slider.
  - Cada hijo de esta cinta será un "Slide" (Diapositiva) de `width: 100%; flex-shrink: 0`.
  - **Dentro de cada Slide**, se instanciará el bloque **Masonry Gallery**.
- **Reglas del Grid, Contenido y Arcos Argumentales:**
  - Estricto límite de **6 a 8 imágenes como máximo por Slide**.
  - Cada bloque Masonry (Slide) estará agrupado y ordenado cronológicamente según los 6 arcos principales de la primera serie de Naruto. Los archivos actuales asignados (en 400w y 800w) son:
    1. **Slide 0: El Equipo 7 y la Aldea (Inicios, pruebas de cascabeles).**
       - _(Pendiente: Cargar imágenes para este arco en el repositorio)._
    2. **Slide 1: El País de las Olas (Enfrentamiento contra Zabuza y Haku).**
       - `galeria-arco2-naruto-aura-zorro-[width]w.[formato]`
       - `galeria-arco2-zabuza-haku-muerte-[width]w.[formato]`
    3. **Slide 2: Los Exámenes Chūnin (El bosque de la muerte, combates preliminares).**
       - `galeria-arco3-rock-lee-quitandose-pesos-[width]w.[formato]`
    4. **Slide 3: La Destrucción de Konoha (Orochimaru, Gaara desatado).**
       - `galeria-arco4-naruto-cabezazo-gaara-[width]w.[formato]`
    5. **Slide 4: La Búsqueda de Tsunade (Aparición de Itachi y Akatsuki, entrenamiento del Rasengan).**
       - `galeria-arco5-itachi-agarrando-sasuke-[width]w.[formato]`
       - `galeria-arco5-triple-punto-muerto-[width]w.[formato]`
    6. **Slide 5: La Misión de Recuperación de Sasuke (Combates en el valle del fin, los 4 del sonido).**
       - `galeria-arco6-rock-lee-borracho-[width]w.[formato]`
       - `galeria-arco6-chidori-vs-rasengan-valle-del-fin-[width]w.[formato]`
  - Cada bloque Masonry tendrá un `height` máximo delimitado (ej. `max-height: 800px`) para garantizar uniformidad visual al transicionar en el carrusel.
- **Mecanismo de Navegación (JS Vanilla):**
  - **Flechas Laterales:** Botones que contengan los iconos del Sprite (`#chevron-left` y `#chevron-right`). Al hacer clic, calculan el ancho del viewport actual y aplican `transform: translateX(-100%)` (o -200%, etc.) a la cinta del slider para avanzar o retroceder bloques enteros temáticos, no imágenes individuales.
  - **Puntos Inferiores (Dots):** Se generarán dinámicamente según la cantidad de Slides (grupos temáticos). Cada punto tendrá un `data-index`. Al hacer clic, desplazará el slider al índice exacto. El dot activo recibirá una clase `.is-active` con un color de acento.
  - **Soporte Táctil (CSS Scroll Snap):** Queda estrictamente prohibido utilizar eventos JavaScript (`touchstart`, `touchmove`, `touchend`) para calcular desplazamientos horizontales (swipe) debido a su impacto directo en el hilo principal (Main Thread) y su rendimiento subóptimo. El soporte táctil en dispositivos móviles debe implementarse nativamente a través de CSS utilizando `scroll-snap-type: x mandatory` en el Track principal y `scroll-snap-align: start` en cada Slide (diapositiva). El JavaScript delegará la física del deslizamiento al motor nativo del navegador e intervendrá exclusivamente mediante un `IntersectionObserver` para detectar qué diapositiva está visible en el viewport y actualizar el estado activo de los Puntos Inferiores (Dots) y el Indicador Temático Dinámico.
- **Indicador Temático Dinámico (UI):**
  - **Estructura y Posicionamiento:** Justo por encima del `overflow: hidden` del Slider (o flotando sutilmente sobre él en la esquina superior izquierda con `position: absolute; z-index: 10;`), se implementará una cápsula visual (ej. clase `.theme-badge`) utilizando la clase unificada `.glass-caption`.
  - **Comportamiento Dinámico (JS):**
    - El texto interior comenzará por defecto en "El Equipo 7 y la Aldea".
    - Cada vez que el usuario dispare un evento de navegación (flechas, dots, o _swipe_), el script capturará el `data-index` de la nueva diapositiva activa.
    - El JS cruzará este índice con un array predefinido de títulos de arcos (los 6 mencionados anteriormente) y actualizará el `textContent` de la cápsula.
    - Para evitar saltos abruptos, el cambio de texto debe ir acompañado de una pequeña animación CSS (ej. un `fadeOut` ultrarrápido, cambio de texto, y `fadeIn`).
