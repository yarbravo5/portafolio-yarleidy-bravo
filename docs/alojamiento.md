# Publicación pública sin marca de la plataforma original

La opción propuesta es **Cloudflare Workers Free con un subdominio `workers.dev`**, un enlace web con HTTPS que no depende de una computadora encendida. El nombre definitivo depende de la cuenta y disponibilidad. Véase [la configuración portable y el inicio privado sin permisos del repositorio](../cloudflare/README.md). Es un subdominio gratuito, no una compra de un dominio propio ni una promesa de disponibilidad permanente. Consulta [precios y límites](https://developers.cloudflare.com/workers/platform/pricing/) y [subdominios](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/).

## Antes de migrar

1. Usar la cuenta de la propietaria en Cloudflare. No conectar todos los repositorios, registrar un dominio de pago ni pasar a un plan de pago. Crear el Worker y una base D1 en el plan gratuito cuando la cuenta esté disponible.
2. Conservar el sitio actual como versión privada hasta verificar el reemplazo. Exportar las fichas, el historial y los datos publicados de la Vista rápida; no subir volcados a GitHub. [D1 Free y sus cuotas](https://developers.cloudflare.com/d1/platform/pricing/).
3. Separar la lectura pública del editor. Configurar identidad verificable para las rutas de administración (por ejemplo, [Cloudflare Access](https://developers.cloudflare.com/workers/configuration/cloudflare-access/) si la cuenta lo permite) y limitarla a la propietaria. **No usar encabezados de identidad de Sites como autenticación en un Worker público fuera de Sites.** Si no hay identidad verificable, no habilitar escrituras en el nuevo alojamiento. Zero Trust Free puede requerir datos de pago en su alta; no se debe elegir un plan de pago para este proyecto.
4. Migrar y probar antes del cambio: carga sin iniciar sesión, experiencia móvil, navegación y enlaces, ausencia de controles de edición para visitantes, rechazo de escrituras anónimas, y edición persistente con la cuenta propietaria. Mantener el PDF original y los datos de contacto privados fuera de GitHub y de la publicación; revisar cualquier PDF público por separado.

El enlace actual de Sites es privado. Esta guía no implica que se haya comprado un dominio, creado una cuenta Cloudflare o activado ya un despliegue público.
