### 4. Contacto (`contacto.html`)

#### **1. Sección Sobre Nosotros:**

- Texto introductorio (Lorem Ipsum temático) sobre el equipo "Uzumaki Origins".

#### **2. Formulario de Contacto (Temática: Solicitar una Misión Shinobi):**

- **Título:** "Solicita una Misión a la Aldea de la Hoja"
- **Subtítulo:** "Completa el pergamino con los detalles de tu encargo y enviaremos a nuestros mejores ninjas."
- **Campos del formulario (Inputs):**
  - **Nombre del cliente:** `<input type="text">` con placeholder "Ej. Tazuna".
  - **Correo de contacto:** `<input type="email">` (Validación HTML5 requerida para formato de email).
  - **Aldea de origen:** Un menú desplegable `<select>` con las siguientes opciones estrictas (`<option>`): Aldea Oculta de la Hoja (Konoha), Aldea Oculta de la Arena (Suna), Aldea Oculta de la Niebla (Kiri), Aldea Oculta de la Nube (Kumo), Aldea Oculta de la Roca (Iwa), Aldea Oculta del Sonido (Oto), Aldea Oculta de la Lluvia (Ame), y "Otra / Ninguna".
  - **Rango de la Misión:** Botones de selección `<input type="radio">` ordenados en línea:
    - Rango D (Búsqueda de mascotas / Tareas simples)
    - Rango C (Escolta / Protección básica)
    - Rango B (Misiones fuera del país con riesgo moderado)
    - Rango A (Riesgo alto / Combate ninja)
    - Rango S (Misión clasificada / Peligro extremo)
  - **Detalles del encargo:** `<textarea>` para que el usuario escriba el mensaje. Aplicar `resize: vertical` estricto en CSS, definiendo un `min-height: 150px` y un `max-height` prudencial.
- **Botón de envío:** `<button type="submit">` que diga "Enviar pergamino con ave mensajera". Al hacer hover, debe tener una ligera transición de color (ej. de verde estándar a verde chakra).

**Comportamiento del Formulario y Envío Seguro (EmailJS):**

- **Naturaleza Pública:** El formulario debe estar disponible y ser funcional para cualquier visitante, independientemente de su estado de autenticación.
- **Validaciones Estrictas (Frontend):**
  - Prevenir el comportamiento por defecto de recarga de página al enviar (`e.preventDefault()`).
  - _Nombre:_ Restringir mediante expresiones regulares (Regex) para aceptar únicamente letras y espacios, previniendo inyección de etiquetas HTML básicas o caracteres especiales maliciosos.
  - _Correo:_ Aplicar un Regex robusto para asegurar el estándar RFC 5322 (ej. `^[^\s@]+@[^\s@]+\.[^\s@]+$`).
  - _Textarea:_ Validar un límite máximo de 1000 caracteres para mitigar abusos de carga útil (payload).
  - Si la validación falla, aplicar `outline` rojo al campo infractor y disparar el Toast de error global.
- **Arquitectura de Envío (EmailJS):**
  - **Prohibición SMTP:** Queda estrictamente prohibido exponer credenciales SMTP, contraseñas o Webhooks directos en el código Vanilla JS.
  - El envío del payload se realizará utilizando la capa gratuita de **EmailJS**. El script conectará el formulario HTML directamente con el servicio mediante la clave pública (Public Key) del proyecto, enmascarando el proceso y enviando los datos a `contacto@uzumakiorigins.com`.
- **Manejo de Promesa (Interacción de UI):**
  - Al ejecutar la petición, el botón de envío entra en estado _Pending_ (deshabilitado con texto "Enviando ave mensajera...").
  - **Resolución (Success):**
    - Ejecutar `form.reset()` para limpiar inmediatamente todos los campos e inputs del DOM.
    - Mostrar el mensaje temporal: `toast.show('success', 'Misión Aceptada', '¡Misión recibida! Un ANBU se pondrá en contacto pronto.')`.
  - **Rechazo (Error de Red o EmailJS):** Restaurar el botón y disparar el mensaje temporal: `toast.show('error', 'Misión Fallida', 'El ave mensajera fue interceptada. Intenta nuevamente más tarde.')`.
