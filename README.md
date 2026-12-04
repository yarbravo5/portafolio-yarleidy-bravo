# Portafolio de Yarleidy Bravo

Portafolio web de Ingeniería de Sistemas, desarrollo web, datos y soluciones TI. La navegación convierte un casillero escolar en una interfaz física: para leer se abren cuadernos, los proyectos viven en un portátil, las tecnologías se recorren en un tablero y los contactos salen de una billetera. **Vista rápida** ofrece, por separado, una lectura editorial con perfil, experiencia, estudios, certificaciones, habilidades y proyectos.

## Tecnologías

| Capa | Herramientas y uso |
|---|---|
| Interfaz | React 19, JavaScript con módulos ES y JSX, HTML semántico y CSS. Componentes para los objetos del casillero y sus acciones. |
| Diseño visual | Fotografía en WebP, ilustraciones, texturas y elementos vectoriales SVG; composición con CSS Grid y Flexbox. Animaciones CSS en perspectiva, sombras, filtros, recortes y variables CSS. Tipografías locales Nunito, Caveat y Pixelify Sans. |
| Interacción | Diálogos nativos de HTML para el portátil, los cuadernos y las herramientas privadas; Web Audio API para efectos activados por la persona; controles accesibles por teclado y alternativas con movimiento reducido. |
| Construcción | Vite 6 y npm; script Node para empaquetar el sitio y el Worker. |
| Servidor y datos | Cloudflare Workers con endpoints JSON y Cloudflare D1, una base administrada compatible con SQLite, para las fichas, revisiones y el texto de Vista rápida. El PDF reemplazable también se guarda en D1, fragmentado para respetar límites por valor; R2 es una alternativa opcional, no necesaria para el plan gratuito. La versión alojada en Sites usa su identidad de sesión; el servidor verifica quién puede editar. |
| Calidad y versiones | Node Test Runner, SQLite local para probar persistencia, Git y GitHub. Las pruebas locales no equivalen a una ejecución comprobada en GitHub Actions. |

Las tecnologías que aparecen en las fichas, como FastAPI o PostgreSQL en GPS Control, pertenecen al proyecto descrito: **no** son dependencias del portafolio.

## Desarrollo local

Requisitos: Node.js 22.13 o superior y npm. Esta versión de Node permite ejecutar las pruebas con SQLite sin omitirlas.

```sh
npm ci
npm run dev
npm test
npm run build
```

Abre la dirección que muestra Vite. La vista local de Vite no crea una base alojada ni otorga permisos de propietaria. Se puede revisar la interfaz pública sin una cuenta. Para probar cambios privados en local, usa los datos ficticios de las pruebas y una configuración separada: no copies datos, credenciales ni sesión de producción.

El build separa los recursos del navegador (`dist/client`) del Worker (`dist/server`). Si GitHub distribuye una copia sin recursos binarios, restaura los recursos desde el ZIP autorizado antes de evaluar fidelidad visual; no descargues ni subas archivos privados para completar el build.

## Organización

| Ruta | Contenido |
|---|---|
| `src/main.jsx` | Entrada, navegación, capas de diálogo y estado del casillero. |
| `src/ArchiveBoard.jsx`, `src/StudyJournal.jsx` | Cuadernos, pestañas y navegación por hojas. |
| `src/ProjectTerminal.jsx`, `src/ProjectWindow.jsx` | Escritorio del portátil, carpetas, ficha y vista web del proyecto. |
| `src/TechBoard.jsx`, `src/ContactWallet.jsx` | Tablero de áreas y billetera de contacto. |
| `src/RecruiterView.jsx`, `src/QuickCvEditor.jsx` y `src/QuickCvPdfUpload.jsx` | Vista editorial, edición del texto y reemplazo privado del PDF. |
| `src/RecordEditor.jsx`, `src/ProjectEditor.jsx`, `src/RevisionHistory.jsx` | Edición y recuperación de fichas del casillero. |
| `src/data.js`, `public/` | Contenido inicial versionado y recursos del diseño. |
| `worker/project-api.js`, `worker/*.test.js` | API, control de acceso y pruebas. |
| `scripts/build-worker.mjs` | Construcción del Worker y sus recursos. |

## Guías

- [Arquitectura visual y decisiones de componentes](docs/diseno-y-componentes.md)
- [Datos, permisos y privacidad](docs/datos-y-permisos.md)
- [Desarrollo, pruebas y Git](docs/mantenimiento-y-git.md)
- [Alojamiento, dominio y publicación](docs/alojamiento.md)
- [Registro de cambios](CHANGELOG.md)

## Separación entre código y contenido personal

GitHub versiona el código, los recursos redistribuibles y los documentos técnicos. La base con las ediciones hechas desde la página se respalda por separado. No se incluyen en el repositorio ni en ZIP compartibles el PDF original, el texto privado del CV, credenciales, secretos, datos internos de terceros ni exportaciones de la base. La lectura pública que se autorice no concede acceso para agregar, editar o eliminar contenido.

## Historial de esta copia

Este repositorio conserva sus commits de integración. Las versiones originales previas están en un respaldo privado no publicado; no se añadieron a `main`. El PDF original y los datos privados del alojamiento no forman parte de esta copia.
