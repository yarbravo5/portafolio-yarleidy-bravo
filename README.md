# Portafolio de Yarleidy Bravo

Portafolio web en forma de casillero. La puerta, la llave y las carpetas animadas permiten explorar proyectos, experiencia y tecnologías. La navegación y el contenido inicial funcionan en local sin credenciales. En el sitio alojado, un Worker y D1 permiten a la propietaria agregar fichas en cuatro secciones.

**Estado:** en desarrollo. El sitio y su código se mantienen privados. Antes de abrirlos al público, revisar el retrato, los datos de contacto y el material de proyectos.

## Alcance de esta copia en GitHub

Esta rama privada contiene el código, los estilos, la documentación y los SVG de v70 en un solo commit posterior al README original. No incluye las imágenes WebP, fuentes binarias, ni el CV, perfil privado o configuración interna del alojamiento. Para reproducir el diseño con todos sus recursos, usa el ZIP v70 sin CV del [borrador privado de respaldo](https://github.com/yarbravo5/portafolio-yarleidy-bravo/releases/edit/untagged-e9474e82f43f98d23fdd). El bundle del mismo borrador conserva los 89 commits previos hasta v68; no se recrearon sus SHA en esta rama.

## Proyectos que aparecen en el sitio

- **GPS Control:** seguimiento de flota y recorridos. [Código y documentación](https://github.com/yarbravo5/gps-control).
- **Gestión de Proyectos:** aplicación para organizar y seguir proyectos, responsables y actividades. No se publica código ni información interna de la empresa.
- **Avances con memoria:** sitio editorial con línea de tiempo y perfiles con fuentes. [Demo](https://yarbravo5.github.io/avances-con-memoria/) · [Repositorio](https://github.com/yarbravo5/avances-con-memoria).

## Stack y estructura

React, JavaScript, Vite y CSS; las animaciones 3D se hacen con CSS.

| Ruta | Responsabilidad |
| --- | --- |
| `src/main.jsx` | Entrada y coordinación de la escena del casillero. |
| `src/Scene.jsx`, `src/LockerInterior.jsx` | Escenario e interior del casillero. |
| `src/ArchiveBoard.jsx`, `src/editorial-interior.css` | Carpetas con identidad visual por sección, fichas y controles de navegación. |
| `public/locker-props/`, `src/locker-still-life.css` | Utilería WebP transparente y composición de cada estante. |
| `src/ProjectEditor.jsx`, `worker/` | Formulario de fichas y validación de identidad en el servidor. |
| `src/data.js` | Contenido y enlaces de proyectos, experiencia y herramientas. |
| `public/` | Imágenes y recursos estáticos. |

## Ejecutar y compilar

Con Node.js 22.13 o superior, desde la carpeta de `package.json`:

```bash
npm ci
npm run dev
```

Abre la dirección que muestra Vite, normalmente <http://localhost:5173/>. Para comprobar la versión compilada:

```bash
npm test
npm run build
npm run preview
```

`dist/` es la salida generada; no se añade al historial. No se suben dependencias locales ni archivos de entorno.

## Flujo de trabajo

1. Abre una rama para cada cambio, por ejemplo `feat/ficha-proyecto`, `fix/animacion-puerta` o `docs/actualizar-readme`.
2. Separa cambios independientes y escribe mensajes descriptivos, por ejemplo `fix: mantener el foco al cerrar una carpeta`.
3. Ejecuta `npm test` y `npm run build`, y revisa en celular y escritorio: abrir y cerrar el casillero, navegar entre carpetas, usar el teclado y seguir los enlaces de proyectos.
4. En GitHub, usa un pull request que explique el cambio y las pruebas. Actualiza [el registro de cambios](CHANGELOG.md) al integrar una mejora visible.
5. Mantén esquemas internos, fotos personales y datos de contacto fuera de cualquier copia pública. Las ilustraciones de concepto no se presentan como capturas de sistemas reales.

El repositorio está preparado con una [plantilla de pull request](.github/pull_request_template.md) y una [verificación de pruebas y compilación](.github/workflows/verify.yml) para GitHub Actions. El flujo se ejecutará en GitHub al conectar el repositorio; no publica el sitio ni necesita secretos.

## Edición desde el portafolio

Entra con la cuenta propietaria. No necesitas abrir el código ni usar Git para agregar contenido.

| Sección | Dónde agregar | Datos |
| --- | --- | --- |
| Experiencia | Cuaderno → **Añadir experiencia** | Empresa, cargo, fechas, aporte y logo opcional en la pestaña del cuaderno. |
| Proyectos | Portátil → **Inicio** → **Nueva ficha** | Tipo, reto, aporte, resultado, logo, stack en la ficha y enlaces HTTPS opcionales. |
| Estudios | Cuaderno → **Añadir estudio** | Estudio, curso o certificación, institución y fecha. Se añade a «Certificaciones y formación». |
| Tecnologías | Tablero → **Añadir tecnología** | Nombre y un área del tablero. Usa Añadir área si quieres crear otra, con imagen y herramientas iniciales. |

Las fichas guardadas son visibles para quienes tengan acceso al portafolio. En Editar o eliminar puedes modificar tus fichas o borrarlas con confirmación. Los cambios aparecen al guardar sin recargar la página. Los datos originales permanecen en el código. D1 conserva las altas sin recompilar; el ZIP de código no es una copia de la base de datos.

## Arquitectura y despliegue

- **Interfaz:** React 19, JavaScript/JSX, Vite 6, CSS y SVG. El sonido se genera con Web Audio tras la interacción. La navegación no depende de las animaciones; también hay una opción de movimiento reducido según la preferencia del sistema.
- **Servidor:** Cloudflare Worker alojado mediante Sites. El script de compilación empaqueta el frontend y el manejador HTTP.
- **Datos:** contenido base en src/data.js; nuevas fichas en Cloudflare D1. La migración en drizzle/ crea la tabla portfolio_projects. El prefijo de la clave distingue las secciones sin cambiar los proyectos existentes.
- **Acceso:** el Worker valida la identidad que inyecta Sites, la cuenta de PROJECT_OWNER_EMAIL y el origen de las solicitudes de escritura. El valor vive en el alojamiento, no en Git. Fuera de Sites, configura autenticación verificada en el servidor y no confíes en encabezados de identidad que pueda enviar directamente el visitante.
- **Git:** las versiones actuales tienen historial en el repositorio privado asociado a Sites. El repositorio de destino es yarbravo5/portafolio-yarleidy-bravo; recibió el código y la documentación como un commit de importación. GitHub Actions verifica pruebas y compilación sin publicar el sitio.
- **Dominio:** el código y el dominio son independientes. Para moverlo a otro alojamiento, migra D1 y autenticación primero; después configura el dominio, los registros DNS y HTTPS. No cambies el dominio antes de comprobar escritura y lectura en el alojamiento final. Consulta la [guía de alojamiento y datos](docs/alojamiento.md).
- **ZIP:** contiene código fuente y recursos necesarios para compilar, sin dependencias instaladas, historial Git, compilados, base de datos ni secretos de despliegue. No lo publiques sin revisar los datos de contacto, fotos y material de terceros.

Los logos aceptan PNG, JPG y WebP. La imagen se reduce en el navegador; la pestaña muestra iniciales si no hay logo. La vista de un proyecto nuevo se abre en el portátil si el sitio admite estar integrado, y siempre ofrece un enlace para abrirlo por separado. Las fichas de proyectos existentes conservan su navegación.

## Accesos opcionales

- **Vista rápida:** el botón en la esquina superior derecha del pasillo abre el resumen en la misma dirección con `?vista=rapida`. Su diseño es una hoja editorial inspirada en la referencia de Yarleidy. Incluye perfil, experiencia, educación, certificaciones, habilidades y proyectos. La información completa y el PDF original se sirven mediante rutas privadas, no como recursos estáticos. No incorporar `private-cv/` a una exportación o al repositorio de GitHub. El PDF no cambia al editar fichas.
- **Historial:** solo la propietaria puede abrirlo desde el marco del casillero. Registra las altas, ediciones y eliminaciones a partir de esta versión. Conserva hasta 75 eventos recientes en pantalla y permite deshacer en orden por ficha, sin reemplazar cambios posteriores. No recupera fichas eliminadas antes de habilitarlo ni permite editar los contenidos base.
- **Persistencia:** la escritura de una ficha y su revisión se guardan juntas mediante un lote transaccional de D1. Las revisiones no son parte de la respuesta de lectura pública; únicamente la propietaria recibe su resumen. Las pruebas de historial se ejecutan en SQLite local con Node 22.13 o posterior.

### Verificación antes de publicar

1. Abrir el sitio sin parámetros y comprobar el recorrido, sonidos y controles existentes.
2. Abrir Vista rápida, comprobar el PDF y regresar al casillero. Los proyectos se abren desde el portátil y se pueden compartir con enlaces directos.
3. Crear, editar y eliminar una ficha de prueba como propietaria, y recuperar el cambio en Historial. Comprobar que otro usuario no puede consultar las revisiones ni guardar.
4. Ejecutar las pruebas y la compilación. Revisar el PDF y las dos entradas en un navegador estrecho.
