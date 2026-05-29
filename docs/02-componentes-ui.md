## Componentes Universales

### Metadatos y SEO (Open Graph)

- **Etiquetas de Cabecera:** En el `<head>` de todas las páginas se deben incluir etiquetas meta de Open Graph (`og:title`, `og:image`, `og:description`, `og:url`, `theme-color`) y Twitter Cards.
- **Propósito:** Asegurar que al compartir el enlace de la página en redes sociales o aplicaciones de mensajería (Discord, WhatsApp, etc.), se genere automáticamente una tarjeta de previsualización rica ("Rich Card") con el logotipo o la portada de la serie y una descripción atractiva.

### Header Sticky y Off-canvas

**Estructura y Comportamiento en Escritorio (@media (min-width: 1024px)):**

- **Logotipo:** A la izquierda, el logo (`assets/icons/logo-uzumaki-origins.svg`). Al ser cliqueado, redirige a `index.html` (comportamiento estándar).
- **Barra de Navegación (Nav):** A la derecha, enlaces a las secciones y páginas del sitio.
  - **Links de texto (en orden):** Inicio, Arcos, Personajes, FAQ, Galería, Comunidad, Contacto.
  - **Submenú Desplegable (Dropdown) en "Arcos":**
  - Para mejorar la experiencia de usuario y añadir navegación profunda, el ítem "Arcos" funcionará como un dropdown interactivo.
  - **Enlaces Internos (Deep Anchors):** El dropdown contendrá accesos directos a los arcos principales en la página de inicio:
    1. Inicios (`index.html#arco-inicios`).
    2. País de las Olas (`index.html#arco-olas`).
    3. Exámenes Chūnin (`index.html#arco-chunin`).
    4. Destrucción de Konoha (`index.html#arco-destruccion`).
    5. Búsqueda de Tsunade (`index.html#arco-busqueda-tsunade`).
    6. Misión de Recuperación de Sasuke (`index.html#arco-recuperacion-sasuke`).
    7. Partida (`index.html#arco-partida`).
  - **Estructura HTML Semántica (BEM & A11y):**
    - El contenedor será un `<li class="nav__item nav__item--dropdown">`.
    - Dentro, el enlace principal `<a href="index.html#arcos" class="nav__link">Arcos</a>`.
    - Justo al lado, un botón semántico para accesibilidad: `<button class="nav__dropdown-toggle" aria-expanded="false" aria-label="Abrir submenú de arcos"><svg class="icon-svg" aria-hidden="true"><use href="assets/icons/sprite.svg#chevron-down"></use></svg></button>`.
    - Finalmente, el contenedor de la lista anidada adoptando una nomenclatura BEM estricta para evitar la fragmentación de bloques: `<ul class="nav__dropdown-menu">`.
  - **Comportamiento y CSS (Escritorio - @media (hover: hover)):**
    - El `.nav__dropdown-menu` estará oculto por defecto usando `opacity: 0; visibility: hidden; transform: translateY(10px); position: absolute;`.
    - Se revelará suavemente al hacer `:hover` o `:focus-within` en el `.nav__item--dropdown`. El icono de `chevron-down` debe rotar 180 grados al desplegarse.
  - **Comportamiento JS (Móviles - Menú Off-canvas):**
    - En el menú hamburguesa, el dropdown funcionará como un patrón Acordeón. El submenú no flotará, sino que empujará los demás enlaces hacia abajo.
    - Al hacer clic en el `.nav__dropdown-toggle`, el script debe alternar dinámicamente el atributo `aria-expanded` entre `true` y `false`, y hacer un toggle de una clase `.is-open` en el contenedor para que el CSS anime la altura (`max-height`) del submenú.
  - **Botón CTA (Call to Action) Dinámico:** A la derecha de los enlaces de texto, se ubicará un botón destacado visualmente (color de acento y hover suave). Su estado dependerá de la base de datos:
    - Si el usuario NO ha reseñado, dirá "Escribir Reseña" acompañado de un icono de pluma `(SVG de "pen-tool")`.
    - Si el usuario YA reseñó, dirá "Editar Reseña" con un icono de lápiz `(SVG de "pencil")`.
    - Apunta al ancla `index.html#panel-resena` (heredando el comportamiento de scroll suave definido en las reglas de enrutamiento). Adicionalmente, al interactuar con el botón en estado "Editar Reseña", pasará un parámetro o flag al script para que el Panel de Reseña se **auto-desbloquee** al instante, ahorrándole al usuario tener que volver a presionar "Editar reseña" dentro del panel.
  - **Botón Theme Switcher:** Ubicado a la derecha del CTA. Es un icono circular que alterna el modo claro/oscuro sin recargar la página.
    - **Iconografía (Lucide Icons o SVG):**
      - Estado Claro activo: Muestra icono de Luna `(SVG de "moon")` sugiriendo el cambio a oscuro.
      - Estado Oscuro activo: Muestra icono de Sol `(SVG de "sun")` sugiriendo el cambio a claro.
  - **Botón de Autenticación:** A la derecha del todo y junto al CTA y al Theme Switcher, un botón destacado de "Iniciar sesión con Google". Si el usuario ya está logueado, cambiará a "Cerrar sesión" y mostrará un pequeño avatar del usuario. Toda la lógica de autenticación debe manejarse vía JavaScript sin recargar la página ni redirigir a un HTML externo. Tras un inicio de sesión exitoso, el estado global se actualizará instantáneamente, transformando este botón y desbloqueando los permisos del usuario en toda la interfaz (permitiendo publicar reseñas o votar) sin interrumpir su navegación.
- **Enrutamiento y Scroll Suave:**
  - Los enlaces "Arcos", "Personajes", "FAQ" y el **Botón CTA Dinámico** apuntan a anclas de la página principal (`index.html#arcos`, `index.html#personajes`, `index.html#faq`, `index.html#panel-resena`).
  - "Galería", "Reseñas" y "Contacto" apuntan a sus páginas dedicadas (`galeria.html`, `comunidad.html`, `contacto.html`).
  - Para evitar que el Header Sticky (que flota sobre el contenido) cubra los títulos de las secciones al hacer clic en un ancla, se implementará la propiedad CSS `scroll-margin-top` en todos los contenedores principales (`<section>`).
  - Se definirá una variable global `--header-height: 80px;` (o el tamaño correspondiente) y se aplicará: `section[id] { scroll-margin-top: calc(var(--header-height) + 1.5rem); }`. Esto detendrá el anclaje del scroll exactamente antes del título.
  - El desplazamiento suave dentro de una misma página se controlará globalmente aplicando `html { scroll-behavior: smooth; }`.
  - **Manejo de rutas cruzadas (Cross-page routing):** Si un usuario navega hacia un ancla desde _otra_ página distinta (ej. clic en "Personajes" desde `contacto.html`), un script global interceptará el `window.location.hash` durante el evento DOMContentLoaded, y ejecutará un desplazamiento suave (`scrollIntoView({ behavior: 'smooth' })`) para asegurar que el offset se aplique correctamente al renderizar el nuevo DOM.

**Estructura y Comportamiento en Dispositivos Móviles y Tablets (Estilos Base, < 1024px):**

- **Disposición Superior:**
  - A la izquierda: Icono del menú hamburguesa.
  - Al centro/derecha (junto al icono): Logotipo de Uzumaki Origins.
  - A la derecha del todo: Botón/Icono de "Iniciar sesión con Google / Cerrar sesión".
- **Contenido del Menú Desplegable (Ordenado de arriba a abajo):**
  1. **Cabecera del Menú (Top Bar interna):**
     - Lado izquierdo: Botón Theme Switcher (icono de Sol/Luna) para alternar el modo claro/oscuro de forma rápida.
     - Lado derecho: Botón 'X' para cerrar el menú.
  2. Inicio
  3. Arcos
  4. Personajes
  5. FAQ
  6. Galería
  7. Comunidad
  8. Contacto
  9. **Separador visual** (ej. una línea sutil `<hr>`).
  10. **Botón CTA Dinámico:** "Escribir Reseña" `(SVG de "pen-tool")` o "Editar Reseña" `(SVG de "pencil")` según el estado del usuario en la base de datos. Renderizado con estética de botón primario para incentivar la interacción.
  11. Nombre de la organización: "Uzumaki Origins" (destacado visualmente).
  12. Contenido del Footer: Redes sociales y enlaces legales adaptados a un tamaño de letra pequeño.
- **Comportamiento del Menú Desplegable (Off-canvas Menu):**
  - Al interactuar con el icono de hamburguesa, el menú debe desplegarse suavemente de izquierda a derecha (`transform: translateX()`), ocupando un porcentaje de la pantalla (ej. 75vw) sin cubrirla por completo. El resto de la pantalla se oscurecerá con un _overlay_ translúcido.
  - **Cierre automático:** El menú debe cerrarse automáticamente si el usuario hace clic/toque en el _overlay_ oscuro o si selecciona cualquier enlace del menú.

---

### Pie de Página (Footer)

El footer utilizará un diseño estructurado en columnas (estilo "Fat Footer") para mejorar la navegación secundaria, inspirado en plataformas como Steam y Apple. Se dividirá en dos áreas principales: el contenedor superior (enlaces y redes) y la barra inferior (copyright y legal).

**1. Contenedor Principal (Grid/Flexbox en 3 columnas para Escritorio):**

- **Columna Izquierda (Marca y Comunidad):**
  - Logotipo de Uzumaki Origins.
  - Breve texto descriptivo: "El archivo definitivo para los fanáticos de la Aldea Oculta de la Hoja."
  - Iconos de Redes Sociales (Alineados horizontalmente con efecto hover): Instagram, X (Twitter), y YouTube.
- **Columna Central (Navegación Rápida):**
  - Título: "Explorar"
  - Enlaces verticales: Inicio, Arcos, Personajes, Galería, Comunidad.
- **Columna Derecha (Soporte y Creador):**
  - Título: "Contacto & Desarrollo"
  - Enlaces verticales: Solicitar Misión (lleva a `contacto.html`), Mail Oficial (contacto@uzumakiorigins.com).
  - Subtítulo: "Desarrollador"
  - Enlace al perfil de LinkedIn del creador: [Tiago Castelo](https://www.linkedin.com/in/tiago-castelo-9640a7324/).

**2. Barra Inferior (Bottom Bar):**

- Separada del contenedor principal por una línea sutil (`<hr>` o `border-top`).
- A la izquierda: Copyright "© 2026 Uzumaki Origins. Todos los derechos reservados."
- A la derecha: Enlaces legales en línea (Política de Privacidad, Términos de Uso).

**Comportamiento Responsive (Estilos Base Móviles y Tablets):** Por defecto, el contenedor principal utilizará `flex-direction: column`, apilando la Columna Izquierda, luego la Central y finalmente la Derecha, centrando todos los textos e iconos para facilitar el tap en pantallas pequeñas. Solo al alcanzar el breakpoint `@media (min-width: 1024px)` transicionará a su estado de Grid/Flexbox en 3 columnas horizontales.

---

### Sistema Global de Notificaciones (Toast UI)

- **Arquitectura:** Se creará un módulo `toast.js` independiente que gestione las notificaciones dinámicas en pantalla (esquina inferior derecha con `position: fixed`).
- **Diseño Temático y Accesibilidad (A11y):**
  - **Estética:** Las notificaciones emularán visualmente un pequeño pergamino ninja (esquinas ligeramente redondeadas, fondo texturizado sutil o color sólido oscuro `--color-bg-surface` con borde de acento).
  - **Paleta Semántica (Chakra):**
    - Éxito (Verde Médico / Ninjutsu Médico): Borde/Icono color `--color-feedback-success`.
    - Error (Rojo Kyuubi): Borde/Icono color `--color-feedback-error`.
    - Información (Azul Chakra estándar): Borde/Icono color `--color-brand-secondary`.
  - **Estructura HTML BEM y Roles:**
    ```html
    <div class="toast toast--success" role="status" aria-live="polite">
      <div class="toast__icon">
        <svg class="icon-svg" aria-hidden="true">
          <use href="assets/icons/sprite.svg#file-text"></use>
        </svg>
      </div>
      <div class="toast__message">
        <strong class="toast__title">¡Misión completada!</strong>
        <p class="toast__text">Tu reseña ha sido publicada con éxito.</p>
      </div>
      <button class="toast__close" aria-label="Cerrar notificación">
        <svg class="icon-svg" aria-hidden="true">
          <use href="assets/icons/sprite.svg#x"></use>
        </svg>
      </button>
    </div>
    ```

- **Uso Unificado y Firma de la API:** Este sistema reemplazará totalmente los `alert()` nativos. Para estandarizar su invocación desde cualquier otro módulo (como validaciones de reseñas, fallos de red o envíos de contacto), el script `toast.js` debe exportar una función principal con una firma estricta.
  - **Firma esperada:** `toast.show(type, title, message)`
  - **Ejemplo de invocación:** `toast.show('error', 'Error de Validación', 'El pergamino está vacío.')`
  - Esto garantiza que los módulos de lógica de negocio inyecten sus textos específicos sin conocer la estructura HTML interna del Toast.
- **Comportamiento y Animación:** Deben entrar con una animación suave (`transform: translateX(0)` desde la derecha), apilarse verticalmente usando flexbox o grid si se disparan varias al mismo tiempo, y auto-destruirse tras 4 segundos, incluyendo el botón `X` para cierre manual anticipado.
- **Persistencia y Enrutamiento (Cross-page Toasts):**
  - Si una acción requiere recargar o cambiar de página, el módulo debe guardar el Toast pendiente antes del redireccionamiento: `sessionStorage.setItem('pendingToast', JSON.stringify({ type: 'success', title: 'Bienvenido', text: 'Sesión iniciada correctamente' }))`.
  - El script `toast.js` debe escuchar el evento `DOMContentLoaded`. Al cargar cualquier página, verificará si existe un `pendingToast`. De ser así, disparará la notificación en el nuevo DOM e inmediatamente limpiará el almacenamiento (`sessionStorage.removeItem('pendingToast')`) para evitar que se repita en futuras recargas.

---

### Lightbox Interactivo (Componente Compartido)

**Arquitectura de Software:**

- **Modularidad:** Se debe crear un archivo `lightbox.js` independiente que gestione toda la lógica de apertura, navegación y cierre de la vista ampliada. Este módulo será importado tanto en `index.html` como en `galeria.html` para evitar la duplicación de código (DRY).

Este componente debe comportarse de la siguiente manera en cualquier página donde se implemente:

**Visual y Overlay:**

- **Fondo:** Overlay oscurecido con `rgba` (ej. `rgba(0, 0, 0, 0.9)`).
- **Apertura:** Animación suave de entrada para la imagen ampliada.

**Navegación Interna Restringida:**

- Las flechas de navegación visuales (que deben reutilizar estrictamente los iconos `SVG de "chevron-left"` y `SVG de "chevron-right"`) o el swipe táctil dentro del Lightbox **no deben recorrer toda la base de datos de imágenes**.
- Solo deben iterar por las imágenes que pertenecen al **bloque Masonry específico** desde el cual el usuario hizo clic.

**Caption (Pie de imagen):**

- **Ubicación:** Parte inferior superpuesta sobre la imagen ampliada.
- **Contenido:** Texto breve que describa la escena de la serie.
- **Clase CSS Compartida:** Este contenedor debe renderizarse utilizando exactamente la misma clase utilitaria `.glass-caption` implementada en el panel de la Sección de Personajes, asegurando cohesión visual en los fondos translúcidos y el desenfoque (`backdrop-filter`) en todo el proyecto.
