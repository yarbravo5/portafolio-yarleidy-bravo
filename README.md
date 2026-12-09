# Portafolio de Yarleidy Bravo

[**Abrir el portafolio**](https://portafolio-yarleidy-bravo.pages.dev/) · [**Vista rápida**](https://portafolio-yarleidy-bravo.pages.dev/?vista=rapida) · [Código fuente](https://github.com/yarbravo5/portafolio-yarleidy-bravo)

Portafolio web de Ingeniería de Sistemas, desarrollo web, datos y soluciones TI. La navegación convierte un casillero escolar en una interfaz física: para leer se abren cuadernos, los proyectos viven en un portátil, las tecnologías se recorren en un tablero y los contactos salen de una billetera. **Vista rápida** ofrece, por separado, una lectura editorial con perfil, experiencia, estudios, certificaciones, habilidades y proyectos.

## Tecnologías

| Capa | Herramientas y uso |
|---|---|
| Interfaz | React 19, JavaScript con módulos ES y JSX, HTML semántico y CSS. Componentes para los objetos del casillero y sus acciones. |
| Diseño visual | Fotografía en WebP, ilustraciones, texturas y elementos vectoriales SVG; composición con CSS Grid y Flexbox. Animaciones CSS en perspectiva, sombras, filtros, recortes y variables CSS. Tipografías locales Nunito, Caveat y Pixelify Sans. |
| Interacción | Diálogos nativos de HTML para el portátil, los cuadernos y las herramientas privadas; Web Audio API para efectos activados por la persona; controles accesibles por teclado y alternativas con movimiento reducido. |
| Construcción | Vite 6 y npm; script Node para empaquetar el sitio y el Worker. |
| Servidor y datos | Cloudflare Workers con endpoints JSON y Cloudflare D1, una base administrada compatible con SQLite, para las fichas, revisiones y el texto de Vista rápida. El PDF reemplazable también se guarda en D1, fragmentado para respetar límites por valor; R2 es una alternativa opcional, no necesaria para el plan gratuito. Cloudflare Pages verifica la cuenta de propietaria mediante OAuth de GitHub. La variante alojada en Sites verifica la sesión de esa plataforma. En ambos despliegues el permiso se aplica en el servidor. |
| Calidad y versiones | Node Test Runner, SQLite local para probar persistencia, Git y GitHub. Las pruebas locales no equivalen a una ejecución comprobada en GitHub Actions. |

Las tecnologías que aparecen en las fichas, como FastAPI o PostgreSQL en GPS Control, pertenecen al proyecto descrito: **no** son dependencias del portafolio.

## Cómo funciona

1. **Frontend:** React renderiza el pasillo y sus objetos interactivos, el portátil con las fichas y la Vista rápida. Vite prepara los archivos estáticos para el navegador.
2. **Backend:** el Worker de Cloudflare atiende las solicitudes de datos. D1 guarda los cambios cuando se configura la base; el build puede servir el contenido público inicial sin ella.
3. **Publicación:** la dirección pública usa Cloudflare Pages. En Pages, la ruta `/admin` ofrece un inicio de sesión de propietaria independiente de la lectura pública. El servidor aplica ese permiso también a la API. Los datos de producción no forman parte del código fuente.

El portafolio presenta proyectos propios; cuando una aplicación de terceros no admite mostrarse dentro del portátil, su ficha puede dirigir al sitio externo sin depender de integraciones privadas.

## Editar el portafolio

1. Abre la [entrada privada](https://portafolio-yarleidy-bravo.pages.dev/admin) del dominio publicado e inicia sesión con tu cuenta propietaria de GitHub.
2. En **Administración privada** elige Proyectos, Experiencia, Estudios, Tecnologías o Áreas de tecnologías. En Proyectos se abre **Editar o eliminar**, y al lado está **Nueva ficha**. Las fichas incorporadas al código no se borran desde este panel.
3. La **Vista rápida** tiene su propio botón de edición para el texto y el PDF. No hace falta volver al casillero ni publicar de nuevo el sitio por cada cambio de contenido.

Los visitantes no ven el panel y el servidor vuelve a comprobar el permiso antes de guardar. Usa registros de prueba en una base separada si vas a verificar creación, edición o borrado.

## Desarrollo local

Requisitos: Node.js 22.13 o superior y npm. Esta versión de Node permite ejecutar las pruebas con SQLite sin omitirlas.

```sh
npm ci
npm run dev
npm test
npm run build
```

Abre la dirección que muestra Vite. La vista local de Vite no crea una base alojada ni otorga permisos de propietaria. Se puede revisar la interfaz pública sin una cuenta. Para probar cambios privados en local, usa los datos ficticios de las pruebas y una configuración separada: no copies datos, credenciales ni sesión de producción.

El build separa los recursos del navegador (`dist/client`) del Worker (`dist/server`). Esta copia incluye los recursos visuales versionados. No descargues ni subas archivos privados para ejecutar el proyecto localmente.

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

## Versiones y contribuciones

Consulta el [registro de cambios](CHANGELOG.md) y el [historial de commits](https://github.com/yarbravo5/portafolio-yarleidy-bravo/commits/main/). El historial muestra lo que se integró en este repositorio; no equivale al historial de despliegues ni a un respaldo de la base. Las versiones originales previas quedan en un respaldo privado no publicado: no se agregaron a `main`. Para cambios propios, trabaja en una rama, prueba antes de integrar y describe qué cambió y cómo lo verificaste. Consulta la [guía de Git y mantenimiento](docs/mantenimiento-y-git.md).
