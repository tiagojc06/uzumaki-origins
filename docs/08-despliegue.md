## Despliegue y Entorno de Producción

El proyecto requiere una infraestructura de Edge Network robusta pero orientada a archivos estáticos que permita integraciones Serverless fluidas.

- **Plataforma de Hosting (Vercel):** El despliegue a producción se realizará utilizando la capa gratuita de Vercel. Se conectará directamente al repositorio remoto (ej. GitHub), permitiendo Integración y Despliegue Continuo (CI/CD). Cada _push_ a la rama `main` disparará automáticamente una nueva compilación en vivo.
- **Gestión de Recursos Estáticos (Assets) y Repositorio:**
  - **Alojamiento Local (In-Repo):** Queda prohibido el uso de servicios externos de alojamiento multimedia (como Cloudinary o AWS S3) para los recursos estáticos estructurales. Todas las imágenes de diseño, tipografías locales (`.woff2`) e iconos SVG deben residir físicamente dentro de la carpeta `/assets` del proyecto.
  - **Control de Versiones (GitHub):** Todos estos archivos estáticos deben ser registrados (`git add`) y sincronizados (`git push`) en el repositorio remoto. Al estar fuertemente optimizados y limitados por las reglas de "Performance Budget" dictadas en este documento, el peso total del repositorio no excederá los límites óptimos ni penalizará la descarga del repositorio.
  - **Distribución CDN Automática:** Al desplegar desde GitHub, la plataforma (Vercel o GitHub Pages) empaquetará los archivos de la carpeta `/assets` y los distribuirá automáticamente a través de su red global de Edge Nodes (CDN). Esto garantiza tiempos de respuesta y caché de grado empresarial sin configuraciones de infraestructura externa.
- **Gestión de Variables de Entorno y Seguridad (BaaS):**
  - Los parámetros de conexión (`SUPABASE_URL` y `SUPABASE_ANON_KEY`) necesarios para inicializar el SDK del cliente se inyectarán a través de las variables de entorno nativas de Vercel.
  - **Aclaración Arquitectónica de Seguridad:** Dado que el stack es Vanilla JS puro, la clave pública (`ANON_KEY`) inevitablemente quedará expuesta en el código compilado del navegador. Esto es intencional y seguro bajo la arquitectura Supabase, _si y solo si_ las políticas de seguridad de base de datos (Row Level Security - RLS) detalladas en este documento están estrictamente activadas en el servidor. La clave solo sirve como identificador de proyecto; las reglas RLS son el verdadero cortafuegos.
