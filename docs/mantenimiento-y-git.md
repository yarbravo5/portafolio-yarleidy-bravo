# Desarrollo, pruebas y Git

## Flujo para cambios pequeños

1. Partir de `main` actualizado y crear una rama de alcance claro, por ejemplo `fix/cuaderno-en-movil`.
2. Hacer el cambio de código y agregar una prueba que reproduzca la conducta, cuando corresponda. Revisar también el contraste, móvil y teclado en cambios de interfaz.
3. Ejecutar `npm ci`, `npm test`, `npm run build` y `git diff --check`. Revisar el diff, incluidos los archivos nuevos y binarios.
4. Crear commits descriptivos y pequeños. Actualizar `CHANGELOG.md` si cambia lo que ve la persona. En el pull request, describir el motivo, la decisión visual/técnica y las pruebas. Adjuntar capturas sin datos personales o usar datos de ejemplo.
5. No usar `git push --force` sobre `main`. Si una versión publicada causa un problema, usar `git revert` o reactivar el despliegue anterior y dejar constancia en el registro.

El [flujo de verificación de GitHub Actions](../.github/workflows/verify.yml) se activa en pull requests y en pushes a `main`; instala con lockfile, ejecuta las pruebas y compila con Node 22. No despliega ni contiene credenciales de despliegue. Verificar el resultado real del commit antes de afirmar que se ejecutó.

A partir de ahora, usar `tipo(ámbito): resumen` para cambios nuevos, por ejemplo `feat(portafolio): añade una portada de proyecto`, `fix(acceso): rechaza una sesión caducada`, `docs(alojamiento): explica la publicación`. Conservar intactos los mensajes anteriores. Enlazar el commit real o la publicación, sin hacer pasar las etapas previas por commits públicos.

## Archivos y prácticas

- Usar componentes React para estructura y comportamiento, y CSS acotado al objeto para su estilo. Revisar si un componente ya resuelve el caso antes de duplicarlo.
- Mantener dependencias de ejecución en `dependencies`, herramientas de build en `devDependencies` y actualizar el archivo de bloqueo cuando cambien.
- Validar toda entrada en el Worker antes de escribir. Usar consultas preparadas y mensajes de error que no reproduzcan datos privados.
- Incluir fuentes de fotografías, ilustraciones o logos cuando aplique. Conservar [las fuentes registradas de experiencia](../FUENTES-EXPERIENCIA.md).
- No subir `node_modules/`, compilados, archivos de editor, datos de pruebas privadas, configuración secreta ni información que solo sirva para el hosting anterior.

## Trazabilidad de versiones

- [Historial de la rama principal](https://github.com/yarbravo5/portafolio-yarleidy-bravo/commits/main/): cambios de fuente integrados en GitHub.
- [Registro de cambios](../CHANGELOG.md): descripción de cambios visibles y mejoras técnicas.
- [Sitio público](https://portafolio-yarleidy-bravo.pages.dev/): versión servida a visitantes. Para cotejarla con el código, anotar el commit al publicar y comprobar el resultado en el proveedor de alojamiento.

Para revertir un cambio de código, usar un commit de reversión; para un fallo de alojamiento, recuperar el último despliegue sano. Los cambios guardados por el editor y los respaldos de la base se manejan aparte de ambas operaciones.

## Qué demuestra cada tipo de transferencia

| Elemento | Qué conserva |
|---|---|
| Commit en `main` | Archivos y cambios realmente integrados en esa rama. |
| ZIP de fuente | Un estado de archivos con recursos; no conserva commits, historial, base de datos ni secretos. |
| Git bundle | Objetos y commits de las ramas incluidas. Es respaldo; no aparecen en GitHub hasta importar esos objetos y publicar una referencia. |
| Registro de cambios | Un resumen legible, no un sustituto de Git. |

Si se importa un respaldo histórico, verificar origen, integridad y que no tenga adjuntos privados ni secretos, importarlo a una rama separada y comparar los cambios antes de combinar historias. No reescribir el `main` existente para simular continuidad. Una actualización segura preserva el ancestro previo de GitHub. El PDF original y la información privada nueva se excluyen incluso de ramas históricas o adjuntos de releases.
