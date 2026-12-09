# Publicación, dominio y alojamiento

- **Sitio público:** [portafolio-yarleidy-bravo.pages.dev](https://portafolio-yarleidy-bravo.pages.dev/).
- **Vista de lectura rápida:** [perfil y proyectos](https://portafolio-yarleidy-bravo.pages.dev/?vista=rapida).
- **Código y documentación:** [repositorio en GitHub](https://github.com/yarbravo5/portafolio-yarleidy-bravo).

### Cómo se separan las piezas

- **Cloudflare Pages** publica la interfaz y el adaptador que verifica la identidad de la propietaria a través de GitHub. El inicio está en `/admin` y no requiere hacer privado el sitio público. Para configurar otro entorno, usa la [guía del adaptador GitHub OAuth](../cloudflare/github-owner.md).
- **D1** conserva fichas editadas, revisiones y el contenido gestionado de Vista rápida; no se actualiza al clonar el repo ni al reinstalar la interfaz.
- **ChatGPT Sites** tiene un adaptador de identidad distinto. Un respaldo de código no restaura los datos de otro despliegue ni mueve las sesiones.

El enlace usa el subdominio de Cloudflare Pages, no un dominio comprado. La dirección pública, la rama principal y los datos persistentes son cosas distintas: publicar el código en GitHub no despliega una versión ni migra sus datos por sí solo.

## Verificación de una publicación

1. Ejecutar las pruebas y el build. Comprobar que el paquete público no incluye PDF privado, volcados de base de datos, secretos ni archivos locales.
2. Abrir la URL de Pages en una ventana sin sesión. Revisar el casillero, Vista rápida, enlaces, imágenes y navegación por teclado en escritorio y móvil. Cualquier función de edición debe verificarse por separado con la cuenta autorizada.
3. Confirmar que lecturas públicas no muestran información privada y que peticiones de escritura sin permiso se rechazan. No habilitar una opción de administración ni descargar un CV privado para completar esta comprobación.
4. Dejar constancia del commit y del resultado del despliegue. Si aparece una regresión, volver al último despliegue sano sin sobrescribir el historial de Git.

[Documentación de Cloudflare Pages](https://developers.cloudflare.com/pages/) · [Arquitectura y datos](datos-y-permisos.md).

## Opción portable con Cloudflare Workers

Cloudflare Workers ofrece un subdominio `workers.dev` como alternativa de alojamiento. Los pasos para un posible traslado están en la [documentación de Cloudflare del repositorio](../cloudflare/README.md). No implican que esa alternativa esté desplegada ni que se haya comprado un dominio.

## Antes de migrar

1. Usar la cuenta de la propietaria en Cloudflare. No conectar todos los repositorios, registrar un dominio de pago ni pasar a un plan de pago. Crear el Worker y una base D1 en el plan gratuito cuando la cuenta esté disponible.
2. Conservar el sitio actual como versión privada hasta verificar el reemplazo. Exportar las fichas, el historial y los datos publicados de la Vista rápida; no subir volcados a GitHub. [D1 Free y sus cuotas](https://developers.cloudflare.com/d1/platform/pricing/).
3. Separar la lectura pública del editor. Configurar identidad verificable para las rutas de administración (preferir [GitHub OAuth](../cloudflare/github-owner.md) si ya está configurado; o evaluar [Cloudflare Access](https://developers.cloudflare.com/workers/configuration/cloudflare-access/) si la cuenta lo permite) y limitarla a la propietaria. **No usar encabezados de identidad de Sites como autenticación en un Worker público fuera de Sites.** Si no hay identidad verificable, no habilitar escrituras en el nuevo alojamiento. Zero Trust Free puede requerir datos de pago en su alta; no se debe elegir un plan de pago para este proyecto.
4. Migrar y probar antes del cambio: carga sin iniciar sesión, experiencia móvil, navegación y enlaces, ausencia de controles de edición para visitantes, rechazo de escrituras anónimas, y edición persistente con la cuenta propietaria. Mantener el PDF original y los datos de contacto privados fuera de GitHub y de la publicación; revisar cualquier PDF público por separado.

Si se conserva una instancia privada anterior, no publicar su dirección ni sus archivos como parte de una migración. Consulta las condiciones y cuotas de alojamiento antes de activar servicios nuevos.
