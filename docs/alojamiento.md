# Hosting, dominio y datos

**Primera opción:** conservar el subdominio HTTPS que ya sirve el portafolio en ChatGPT Sites. No hace falta registrar un dominio para usarlo. Su alojamiento no depende de tener abierto el portátil. No equivale a una garantía de disponibilidad permanente ni a un dominio propio. El enlace actual está limitado a la propietaria; cualquier cambio de visibilidad debe decidirse aparte.

## Antes de abrir el sitio a visitantes

1. Revisar qué correo, teléfono, fotografías, CV e imágenes de terceros se quieren mostrar. Mantener el material interno de Colsanitas fuera de la publicación: solo usar capturas autorizadas y sin datos confidenciales. No publicar claves ni sesiones de GPS Control.
2. Comprobar en una sesión anónima que funciona la lectura, pero que no se puede abrir el editor, escribir en la API, ni consultar el historial. Probar también como propietaria que las ediciones sobreviven al recargar.
3. Mantener `private-cv/` fuera de GitHub y de exportaciones compartibles. Las rutas del perfil completo y del PDF requieren la identidad propietaria incluso si se cambia la audiencia. Antes de ofrecer un CV a visitantes, revisar privacidad y crear una versión y ruta pública aparte, si corresponde.
4. Guardar código y cambios de contenido por separado. Git y el ZIP restauran el código, pero no contienen los registros escritos desde la página.

## Si se requiere alojamiento independiente

- Evaluar Cloudflare Workers con un subdominio de `workers.dev` y su plan gratis sujeto a cuotas. Un dominio propio es opcional y normalmente se registra y renueva aparte.
- Mantener D1 para proyectos, tecnologías, estudios, experiencia e historial. El contenido inicial y los recursos gráficos viven en Git. Exportar y verificar los registros de D1 antes de migrar; usar una copia protegida y nunca incorporarla al repositorio.
- El editor de Sites usa identidad de su plataforma. En otro alojamiento no reutilizar los encabezados de identidad enviados por visitantes: adaptar el Worker para validar en servidor una identidad de propietaria verificada y vincularla a la autorización de escritura y lectura de historial. Mantener la lectura pública aparte. No almacenar claves en el código.
- Probar restauración de la base, propietario vs. visitante, HTTPS y navegación en ambos tamaños antes de cambiar el enlace recomendado. Mantener el sitio actual hasta completar la verificación.

Referencias: [subdominio de Workers](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/), [precios y cuotas](https://developers.cloudflare.com/workers/platform/pricing/), [dominios propios](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/).
