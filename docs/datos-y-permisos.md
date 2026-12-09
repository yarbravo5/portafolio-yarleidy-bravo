# Datos, permisos y privacidad

## Qué se versiona y qué se guarda al editar

- **Git:** interfaz, recursos visuales redistribuibles, documentación y contenido inicial. Un commit no respalda lo escrito después desde la página.
- **Cloudflare D1:** ediciones hechas desde la interfaz de administración y su historial cuando corresponda. Es una base administrada con SQL compatible con SQLite. No corre en el navegador y no requiere el portátil de la propietaria encendido.
- **Archivos y datos privados:** no subir el PDF original del CV, texto privado de perfil, credenciales, tokens, copias de D1, sesiones ni archivos de trabajo a GitHub. Si se publica un PDF para reclutadores, usar una copia explícitamente aprobada para ese público. Los visitantes no deben poder acceder a datos privados simplemente porque conocen una URL.

El contenido mutable de las fichas se guarda con identificadores estables. Las revisiones guardan el estado necesario para deshacer sin reemplazar cambios posteriores y no forman parte de la respuesta pública. Una transacción de D1 vincula la mutación y su revisión. Las fichas base incluidas en código y el contenido editable de la Vista rápida tienen propósitos distintos; modificar una sección no debe cambiar otra por accidente.

## Matriz de acceso

| Acción | Visitante | Propietaria autorizada |
|---|---|---|
| Abrir el sitio y leer los datos expresamente publicados | Sí en el despliegue público | Sí |
| Leer el CV original o una copia de datos privados | No | Sí en la versión privada |
| Añadir, editar o eliminar desde el formulario de Vista rápida | No | Sí |
| Gestionar fichas del casillero y consultar su historial | No | Sí |
| Usar enlaces a fuentes externas ya públicas | Sí | Sí |

El servidor es quien aplica el permiso. Mostrar u ocultar botones en React no reemplaza la autenticación. Verificar identidad en el servidor, comparar con la única propietaria autorizada y rechazar escrituras sin ese permiso o de otro origen. Mantener las respuestas privadas sin caché y no registrar cuerpos de peticiones con datos personales.

En el **despliegue de Cloudflare Pages**, se entra por `/admin`. GitHub confirma la identidad con OAuth, sin permisos sobre los repositorios; el Worker compara el identificador numérico estable de esa cuenta con el valor configurado. Abrir GitHub por separado no habilita edición. El navegador recibe una sesión firmada y de duración limitada; las escrituras vuelven a verificar identidad y origen. Consulta la [configuración de esta opción](../cloudflare/github-owner.md); no guardes sus secretos en Git.

La variante en **ChatGPT Sites** usa la identidad verificada por esa plataforma. El adaptador de Cloudflare, por separado, descarta encabezados de identidad de Sites enviados desde Internet. Si se cambia de alojamiento, no se deben habilitar escrituras hasta configurar y probar un verificador de identidad en el servidor. No reutilizar credenciales del proyecto GPS Control.

## Copias y recuperación

1. Respaldar D1 fuera del repositorio y con acceso restringido. La copia de los datos de producción no se entrega como parte del código.
2. Verificar el respaldo en una base separada y comprobar que el despliegue privado sigue pudiendo editar.
3. Si el código falla, revertir al commit o despliegue anterior; los datos no se revierten solos. Para una ficha, recuperar desde el historial cuando esa función esté disponible o aplicar una corrección de contenido.
4. Ante un archivo o credencial que se hubiera subido por error, revocar o rotar primero cuando corresponda. Borrarlo en el último commit no lo elimina del historial de Git.


## PDF descargable

El botón **Reemplazar PDF** solo se muestra a la propietaria. El servidor verifica de nuevo su identidad y el origen de la petición; valida que el archivo tenga encabezado y fin de PDF, con un máximo de 8 MB. Un archivo inválido no reemplaza el anterior. Se conserva el PDF exacto, sin regenerarlo ni modificar el texto web. La configuración actual guarda el PDF en D1 como fragmentos, con metadatos de acceso. R2 puede configurarse como almacenamiento alternativo privado. En ambos casos, la descarga pasa por el Worker. Para que visitantes descarguen un PDF, la publicación del alojamiento y la preferencia de visibilidad del archivo deben permitirlo. El PDF privado, la configuración del alojamiento y las credenciales no forman parte de GitHub.
