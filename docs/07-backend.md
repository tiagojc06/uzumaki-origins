## Arquitectura Backend y Autenticación

El proyecto operará bajo una arquitectura "Serverless" utilizando **Supabase** como plataforma Backend-as-a-Service (BaaS), interactuando directamente desde el cliente web mediante su SDK oficial de JavaScript.

### Infraestructura y Viabilidad (Free Tier)

- **Base de Datos:** Se utilizará PostgreSQL provisto por Supabase, permitiendo el uso de tablas relacionales estables para los Usuarios, Reseñas y Votos.
- **Región de Servidor:** Para garantizar tiempos de respuesta ultrarrápidos y reducir la latencia de red, el clúster de la base de datos debe aprovisionarse en la región de Sudamérica (`sa-east-1` - São Paulo).
- **Costos Operativos ($0):** El proyecto se mantendrá estrictamente dentro de los límites de la capa gratuita (Free Tier) de Supabase (50.000 MAU, 500MB DB). Esta arquitectura exime al proyecto universitario de requerir tarjetas de crédito o presupuesto de mantenimiento.
- **Gestión de Inactividad (Auto-Pause Supabase):** Es imperativo considerar que la capa gratuita de Supabase pausa automáticamente el clúster de la base de datos de PostgreSQL tras 7 días de inactividad de red. Se debe implementar un manejo de errores robusto en el Frontend (dentro de los bloques `catch`) que intercepte los tiempos de espera prolongados (timeouts) o errores 503 derivados de esta hibernación, informando al usuario mediante el Toast UI que los servidores de la aldea están "despertando" y que el proceso puede demorar hasta 2 minutos.

### Autenticación Delegada (OAuth 2.0)

- **Proveedor Único:** El sitio implementará exclusivamente el "Inicio de sesión con Google" a través de Supabase Auth.
- **Delegación de Seguridad:** Queda terminantemente prohibido implementar un sistema propio de registro con correo y contraseña. Toda la lógica de encriptación, validación de credenciales, y recuperación de cuentas se delega al proveedor de identidad (Google), operando bajo el protocolo estándar OAuth 2.0.
- **Flujo de Sesión:** Tras la autenticación exitosa, el SDK de Supabase gestionará automáticamente la persistencia del token (JWT) en el `localStorage` o `sessionStorage`, manteniendo la sesión activa sin fricción.

### Arquitectura de Estado Global y Datos (JSON Schema)

- **Arquitectura de Estado Global (Store Pattern):** Dado que es Vanilla JS, queda estrictamente prohibido el uso de variables globales mutables y públicas (ej. `let appState = {}`). Se debe implementar un patrón Store centralizado utilizando el objeto Proxy de JavaScript o cierres (closures) con getters y setters (ej. `store.setUser(data)`). Esta capa de abstracción será la ÚNICA autorizada para mutar el estado y, al detectar un cambio, despachará automáticamente eventos personalizados (`CustomEvent`) a través de `document.dispatchEvent`. Los componentes de UI solo podrán suscribirse a estos eventos para reaccionar de forma reactiva y unidireccional.
- **Estructuras de Datos y Contratos (JSON Schemas):** El flujo de datos entre el Frontend (Store) y el BaaS (Supabase) debe respetar estrictamente la nomenclatura `snake_case` de la base de datos y la naturaleza anidada de sus relaciones (Joins). Se definen los siguientes contratos para la gestión del estado:

  **1. Esquema de Sesión de Usuario (Perfil Activo):**
  Almacenado en el estado global al iniciar sesión. Mapea la tabla `profiles`.

  ```json
  {
    "id": "string (UUID - Clave foránea de auth.users)",
    "username": "string",
    "avatar_url": "string (URL de la imagen de Google)"
  }
  ```

  **2. Esquema de Reseña Extendida (Payload de Consumo UI):**
  Representa el objeto iterado para renderizar las tarjetas en `comunidad.html` y el feed de Inicio. Refleja la tabla `reviews` con un _join_ anidado hacia `profiles` y la agregación de `votes`.

  ```json
  {
    "id": "string (UUID)",
    "user_id": "string (UUID)",
    "rating": "number (0.5 - 5.0)",
    "content": "string (Sanitizado)",
    "created_at": "string (ISO 8601)",
    "updated_at": "string (ISO 8601)",
    "profiles": {
      "username": "string",
      "avatar_url": "string"
    },
    "votes_summary": {
      "yes": "number",
      "no": "number",
      "funny": "number"
    },
    "user_vote": "string ('yes' | 'no' | 'funny' | null)" // Indica si el usuario actual ya votó esta reseña
  }
  ```

  **3. Esquema de Mutación (Insert/Update):**
  El payload exacto que el cliente enviará a Supabase al crear o editar una reseña (excluyendo datos calculados).

  ```json
  {
    "user_id": "string (UUID)",
    "rating": "number",
    "content": "string"
  }
  ```

### Modelado de Datos y Relaciones (PostgreSQL)

La estructura de la base de datos en Supabase constará de las siguientes entidades relacionales, vinculadas mediante el identificador único (UUID) provisto por el sistema de autenticación de Google.

- **Colección `profiles` (Usuarios):**
  - Almacenará la información pública del usuario mapeada desde Google.
  - Columnas: `id` (UUID, Primary Key, Foreign Key -> `auth.users`), `username` (Text), `avatar_url` (Text).
- **Colección `reviews` (Reseñas):**
  - Almacenará el contenido principal de la comunidad.
  - Columnas: `id` (UUID, Primary Key), `user_id` (UUID, Foreign Key -> `profiles.id`), `rating` (Numeric), `content` (Text), `created_at` (Timestamptz), `updated_at` (Timestamptz).
- **Colección `votes` (Votaciones):**
  - Registrará las interacciones de utilidad de forma independiente para evitar condiciones de carrera al actualizar contadores.
  - Columnas: `id` (UUID, Primary Key), `review_id` (UUID, Foreign Key -> `reviews.id`), `user_id` (UUID, Foreign Key -> `profiles.id`), `vote_type` (Text: 'yes', 'no', 'funny').
- **Flujo de Lectura (Read):** Al cargar la página, el cliente realizará un `SELECT` a la tabla `reviews`. Para optimizar la consulta, Supabase permite hacer un _join_ implícito que traiga anidadas la información del `profile` del autor y el conteo total de `votes` agrupados por `vote_type`.
- **Flujo de Escritura (Write):** Las mutaciones (inserts/updates) se enviarán directamente a la tabla correspondiente mediante el cliente JS, tras pasar las validaciones del frontend.

### Seguridad de Datos (Row Level Security - RLS)

Dado que las peticiones se realizan desde el cliente (Frontend), la integridad de la base de datos recae estrictamente en las políticas RLS de PostgreSQL provistas por Supabase. Se deben habilitar y configurar las siguientes políticas inquebrantables:

1. **Permisos de Lectura Universales:** `SELECT` estará habilitado para la política pública (`anon` y `authenticated`). Cualquier visitante puede leer reseñas y conteos de votos.
2. **Propiedad de Autoría (Reseñas):** Para operaciones `INSERT`, `UPDATE` o `DELETE` en la tabla `reviews`, la política exigirá que el UUID de la sesión actual coincida con la columna `user_id` del registro (`auth.uid() = user_id`). Un usuario jamás podrá alterar la reseña de otro.
3. **Integridad de Votaciones (Unique Constraint):**
   - En la tabla `votes`, se creará un **Índice Único Compuesto (Unique Constraint)** combinando las columnas `user_id` y `review_id`. Esto hace matemáticamente imposible que un mismo usuario tenga más de un registro de voto por reseña en la base de datos.
   - Las operaciones `INSERT`, `UPDATE` y `DELETE` en `votes` estarán restringidas a `auth.uid() = user_id`.

---

## Lógica de Negocio y Autenticación

El propósito del inicio de sesión es exclusivamente poder publicar, editar y votar la utilidad de las publicaciones en la sección de Reseñas de la Comunidad.

### Reglas de Validación y Seguridad (Reseñas)

- Cada usuario puede dejar solo una reseña y esta debe poder editarse.
- **Validaciones obligatorias en el Frontend:**
  - **Calificación (Estrellas):** Es obligatorio seleccionar al menos 0.5 estrellas. Si el valor capturado de los radio buttons ocultos es 0 o indefinido al hacer submit, se debe detener el envío, resaltar el contenedor de las estrellas (ej. animación de temblor `shake` o outline rojo) y disparar un Toast de Error: "Falta tu valoración: Selecciona cuántas estrellas le das a la serie."
  - **Contenido del Textarea:** El envío requiere redactar al menos una palabra. El `textarea` tiene un límite mínimo de 1 carácter válido (ignorando espacios en blanco puros con `.trim()`).
  - **Feedback visual de errores:** Si el textarea está vacío o es inválido, prevenir el envío, aplicar un borde rojo (`--color-feedback-error`) al campo y disparar un Toast de Error: "El pergamino está vacío: Escribe al menos una palabra para [publicar/actualizar] tu reseña."
- **Seguridad y Prevención XSS:** Al renderizar las reseñas dinámicamente desde Supabase hacia el DOM (ej. al instanciar las tarjetas de UI), es obligatorio sanitizar los datos. Se debe utilizar estrictamente `textContent` o `innerText` (o `document.createTextNode`) para inyectar el cuerpo de la reseña. Queda **totalmente prohibido** el uso de `innerHTML` para renderizar el contenido redactado por los usuarios, previniendo así vulnerabilidades de Cross-Site Scripting (XSS).
- **Flujo de Eliminación de Reseña (Protocolo de Destrucción):**
  - **Confirmación Temática:** Queda estrictamente prohibido el uso del `confirm()` nativo. Al hacer clic en el botón de eliminar, se debe invocar un componente modal nativo (`<dialog>`) diseñado con la estética de la página (ej. un pergamino de advertencia).
  - **Interfaz del Modal:** Presentará un mensaje claro: _"¿Estás seguro de que deseas destruir este pergamino? Esta acción es permanente."_, acompañado de dos opciones: "Mantener Pergamino" (cancelar) y "Confirmar Destrucción" (botón rojo de advertencia).
  - **Procesamiento Asíncrono y Ejecución:**
    1. **Estado de Carga (Pending):** Al confirmar, el botón "Confirmar Destrucción" dentro del modal debe entrar en estado de carga (clase `.is-loading` o reemplazar icono por el `SVG de "loader"` aplicándole una clase animada CSS `.is-spinning`). Simultáneamente, la botonera del formulario subyacente debe deshabilitarse temporalmente para prevenir condiciones de carrera.
    2. **Ejecución:** Se enviará la petición `DELETE` a la base de datos (Supabase).
    3. **Resolución (Success):** Al resolverse la promesa, se cerrará el modal y se disparará un Toast de éxito: `toast.show('success', 'Pergamino Destruido', 'Tu reseña ha sido eliminada de los registros de la aldea.')`.
    4. **Reinicio de Estado (Reset):** Inmediatamente después del éxito, el panel debe resetearse al _Modo Creación_: limpiar el `textarea` (ej. ejecutando `form.reset()`), resetear visualmente el componente de estrellas a cero y actualizar la visibilidad de la botonera principal (mostrando únicamente el botón "Publicar reseña").
    5. **Reversión (Reject):** Si la petición falla, remover el estado de carga del modal (o cerrarlo), reactivar los botones del panel y notificar el fallo de red mediante el Toast de error global.

### Flujo de Autenticación sin Fricción

- El panel de reseña debe renderizarse completamente visible y funcional para todos los usuarios (logueados o no), permitiéndoles interactuar con las estrellas y escribir en el `textarea` libremente.
- **Intercepción de JS Vanilla y Preservación de Estado (OAuth Redirect):** Al hacer clic en 'Publicar reseña' / 'Actualizar reseña', se debe interceptar el evento `submit`.
  1. Si NO hay sesión iniciada: Dado que el flujo estándar de Supabase OAuth (`signInWithOAuth` con Google) requiere una redirección completa del navegador hacia el proveedor, **es obligatorio guardar temporalmente el estado del formulario** (la calificación en estrellas y el texto escrito) en el `sessionStorage` antes de iniciar el flujo de autenticación. Tras el redireccionamiento y regreso exitoso a la página, un script global debe interceptar el evento de carga, recuperar los datos del `sessionStorage`, auto-poblar el panel de reseñas sin recargar la página visualmente y proseguir con el envío automáticamente (o dejar el panel desbloqueado listo para interactuar), limpiando posteriormente la caché temporal.
  2. Si HAY sesión iniciada: Se ejecuta la validación del texto y se envía el payload a la base de datos, actualizando el estado de la UI (notificación de éxito) sin recargas abruptas.

### Resiliencia de UI y Estados Asíncronos (Manejo de Red)

Toda interacción que requiera comunicación con un Backend/BaaS debe manejar explícitamente estados de carga, resolución y rechazo (try/catch o .then/.catch) para mantener la integridad de la UI y prevenir envíos múltiples.

- **Manejo Universal de Fallos (Catch):** Cualquier promesa rechazada o error HTTP (ej. 500 Server Error, timeout de red) disparará automáticamente un Toast de Error: `toast.show('error', 'Error de Conexión', 'Alteración en el flujo de chakra: Hubo un problema de red. Inténtalo nuevamente.')`.
- **Comportamiento por Componente durante Promesas:**
  1. **Botones de Envío (Panel de Reseñas y Formulario de Contacto):**
     - _Estado Pending:_ Al hacer submit, el botón debe deshabilitarse inmediatamente (`disabled="true"`), aplicar una clase CSS `.is-loading` (opacidad reducida, cursor de espera) y cambiar su texto a "Enviando..." o reemplazar el icono por un spinner (ej. `SVG de "loader"` con clase animada CSS `.is-spinning`).
     - _Estado Resolve:_ Ejecutar lógica de éxito, notificar (Toast success), limpiar form (si aplica) y restaurar el botón.
     - _Estado Reject:_ Remover el estado loading, reactivar el botón y disparar el Toast de error, permitiendo al usuario reintentar sin perder su texto.
  2. **Interacción de Autenticación (Botón "Iniciar sesión con Google"):**
     - _Estado Pending:_ Reemplazar el icono de Google por un spinner. El botón se bloquea.
     - _Estado Reject:_ Si el usuario cierra el pop-up nativo prematuramente o falla la red, restaurar silenciosamente el icono original. Si el fallo es de servidor, añadir un Toast de error.
  3. **Sistema de Votos en Reseñas (Optimistic UI y Mutaciones):**
     - Dado que la votación requiere alta inmediatez, se aplicará el patrón de "Interfaz Optimista". La UI se actualizará instantáneamente antes de que el servidor responda.
     - _Lógica de Mutación (Toggle, Swap, New):_
       - **Retiro de voto (Toggle Off):** Si el usuario cliquea un botón que ya está activo, la UI le resta inmediatamente -1 al contador y quita la clase `.is-active`. En segundo plano, envía un `DELETE` a la tabla `votes`.
       - **Cambio de voto (Swap):** Si el usuario tiene activo "Sí" y hace clic en "Divertida", la UI resta -1 a "Sí", le quita el `.is-active`, suma +1 a "Divertida" y le asigna `.is-active`. En segundo plano, envía un `UPDATE` cambiando el `vote_type`.
       - **Nuevo voto:** Si no había voto, se suma +1, se activa visualmente y se envía un `INSERT`.
     - _Rollback por fallo (Reject):_ Si la promesa de Supabase es rechazada (ej. caída de red o timeout), la UI revertirá silenciosamente los contadores y clases CSS a su estado anterior, y se disparará un Toast de error notificando que el voto no pudo ser registrado.
