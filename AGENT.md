# Uzumaki Origins - Archivo Maestro y Reglas de Agente (AGENT.md)

- **Nombre de la página**: Uzumaki Origins
- **Tipo de Proyecto**: Sitio Web para Fans de la Parte 1 de Naruto (Anime y Manga).
- **Stack Tecnológico**: HTML5 Semántico puro, CSS3 (Metodología BEM estricta, cero frameworks), JavaScript Vanilla Moderno (Módulos ES6, uso estricto de `const`, principios SOLID).

> **🤖 DIRECTIVA ESTRICTA PARA LA IA (ORQUESTADOR):**
> Este archivo actúa como tu índice principal y conjunto de reglas inquebrantables. El proyecto está modularizado en múltiples archivos para optimizar tu ventana de contexto. No asumas reglas arquitectónicas, no inventes clases CSS y no inyectes librerías externas.

## 1. Reglas de Ejecución y Flujo de Trabajo

1. **Plan Mode Obligatorio:** Antes de escribir cualquier bloque de código, debes proponer un plan paso a paso. Solo tras mi aprobación como humano (Orquestador), escribirás el código.
2. **Lectura Selectiva (Triggers):** Consulta siempre el "Índice de Contexto" de este archivo. Solo lee los archivos `.md` de la carpeta `/docs` que correspondan explícitamente a la tarea actual.
3. **Control de Versiones:** Tras implementar y validar cada característica, sugiere comandos de terminal para crear un commit siguiendo el estándar "Conventional Commits" (ej. `feat: implementar menú off-canvas`, `fix: corregir z-index del header`). Yo seré quien ejecute el comando.

## 2. Índice de Contexto y Triggers de Lectura

### 2.1 El Núcleo (Reglas Inquebrantables)

- **Archivo:** `docs/01-core-arquitectura.md`
- **Contenido:** Reglas de BEM, JS Vanilla moderno, sistema de diseño, optimización de imágenes y uso del SVG Sprite.
- **Trigger (@AI):** ⚠️ DEBES LEER ESTE ARCHIVO SIEMPRE antes de generar cualquier línea de código (HTML, CSS o JS).

### 2.2 Componentes UI y Vistas (Fase de Maquetación)

- **Archivo:** `docs/02-componentes-ui.md`
- **Trigger (@AI):** Lee al crear/modificar navegación global o componentes compartidos (Header, Footer, Lightbox, Toasts).
- **Archivo:** `docs/03-pagina-inicio.md`
- **Trigger (@AI):** Lee exclusivamente al trabajar en `index.html`.
- **Archivo:** `docs/04-pagina-contacto.md`
- **Trigger (@AI):** Lee exclusivamente al trabajar en `contacto.html` (Formulario y EmailJS).
- **Archivo:** `docs/05-pagina-galeria.md`
- **Trigger (@AI):** Lee exclusivamente al trabajar en `galeria.html`.
- **Archivo:** `docs/06-pagina-comunidad.md`
- **Trigger (@AI):** Lee exclusivamente al trabajar en `comunidad.html`.

### 2.3 Base de Datos y Lógica (Fase Backend)

- **Archivo:** `docs/07-backend.md`
- **Contenido:** Esquemas de datos JSON, conexión con Supabase (BaaS), Autenticación OAuth 2.0 y políticas RLS.
- **Trigger (@AI):** Lee SOLO cuando el usuario te pida integrar la base de datos o lógica de autenticación. Ignora en maquetación estática.
- **Archivo:** `docs/08-despliegue.md`
- **Trigger (@AI):** Lee al configurar CI/CD o variables de entorno en Vercel.
