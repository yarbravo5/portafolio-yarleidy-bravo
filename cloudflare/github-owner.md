# Inicio de sesión privado con GitHub

Esta alternativa no usa Zero Trust ni requiere acceso al repositorio. Crear **una OAuth App nueva y exclusiva** en GitHub → Settings → Developer settings → OAuth Apps. Nunca reutilizar la app que sincroniza GitHub ni una app que haya solicitado permisos anteriormente. Si GitHub presenta permisos más allá de la identidad básica, no aprobar. La app no usa `repo`, `user:email` ni tokens personales.

Configurar Homepage URL con el origen público HTTPS exacto y Authorization callback URL con `<PUBLIC_ORIGIN>/admin/github/callback`. Establecer `GITHUB_CLIENT_ID` y `GITHUB_OWNER_ID` (identificador numérico e inmutable de la cuenta de la propietaria, no nombre de usuario). Como **secretos de Worker** definir `GITHUB_CLIENT_SECRET`, `GITHUB_SESSION_KEY` (32 bytes aleatorios en base64url sin relleno) y `PROJECT_OWNER_EMAIL` según la API actual. No guardar valores reales en Git, documentación o mensajes. Si se rota la clave de sesión, las sesiones anteriores se invalidan.

El Worker ya integra esta alternativa junto con Access. Sin las variables no autoriza escrituras. Nunca usar parámetros de redirección aportados por visitantes.

Abrir administración en el hosting externo por `/admin/github`; la ruta completa ID + PKCE + callback vuelve a `/?vista=rapida`. Cerrar sesión mediante un formulario POST de mismo origen a `/admin/github/logout`. El estado de autenticación se guarda durante diez minutos y la sesión administrativa dura una hora; ambas cookies están firmadas, solo se envían por HTTPS y no son accesibles a JavaScript. El servidor descarta el token de GitHub tras obtener el ID numérico. Cambiar un nombre de usuario no cambia el ID autorizado.

Un despliegue real debe verificar: visitante anónimo puede leer sin poder editar; la propietaria puede iniciar sesión, editar y recargar; cerrar sesión vuelve a bloquear; una cuenta distinta y cualquier autorización con scopes adicionales se rechazan. Las pruebas sintéticas no sustituyen estas comprobaciones.

Referencias de GitHub: [flujo OAuth y PKCE](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps), [scopes](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps), [autenticación REST con OAuth Apps](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authenticating-to-the-rest-api-with-an-oauth-app).
