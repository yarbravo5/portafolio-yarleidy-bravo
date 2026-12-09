# Registro de cambios

## 8 de diciembre de 2026 · Escritorio y Mi moto al día

- Se incorporó el movimiento de las carpetas del portátil ([cambio de interacción](https://github.com/yarbravo5/portafolio-yarleidy-bravo/commit/9ae9dd3)).
- La ficha de **Mi moto al día** presenta una portada propia, un enlace para abrir la aplicación y una vista del visor oficial de Yamaha cuando está disponible ([integración del visor](https://github.com/yarbravo5/portafolio-yarleidy-bravo/commit/c4514b1), [portada de garaje](https://github.com/yarbravo5/portafolio-yarleidy-bravo/commit/62074fe)). El garaje y sus registros pertenecen a la aplicación externa, no al portafolio.


## 5 de diciembre de 2026 · Acceso de propietaria

- Se corrigió la compatibilidad del inicio de sesión con GitHub en Cloudflare Pages. El servidor no sigue redirecciones en las solicitudes que llevan credenciales y solo acepta la identidad configurada.
- Se añadieron códigos de diagnóstico sin revelar credenciales ni datos de cuenta. Las pruebas cubren el acceso válido y el rechazo de cuentas ajenas, redirecciones y sesiones caducadas.

## 5 de diciembre de 2026 · Revista y documentación

- La pantalla compacta del portátil abre la edición navegable de Avances con memoria directamente. La portada se adapta al alto útil de la pantalla, sin agrandar la carcasa.
- Se conservan las fichas, los controles del portátil y el modo de lectura ampliado. Se verificó el recorrido en dos anchos de teléfono y en escritorio.
- El README enlaza el sitio público y explica el frontend, el backend, la base de datos y dónde consultar el historial. Las guías detallan la verificación, el despliegue y la recuperación.

## 4 de diciembre de 2026 · Cuaderno y portátil móviles

- En pantallas estrechas la hoja gira desde el lomo al avanzar y retroceder; se respeta la preferencia de movimiento reducido.
- Botones Anterior y Siguiente con texto visible y mayor contraste.
- La carcasa del portátil conserva sus proporciones en móvil y el lector ampliado queda disponible con un control independiente.

## Iteración 72

- Reemplazo del PDF desde Vista rápida, con validación y permiso exclusivo de propietaria.
- El PDF se guarda de forma fragmentada en D1 junto con el texto editable, las fichas y las revisiones. R2 es una opción de despliegue. Se distingue entre descarga privada y descarga de visitantes.
- La documentación describe el backend, los controles de acceso y la preparación para alojamiento externo.

## Iteración 71

- Editor de Vista rápida exclusivo de la propietaria: perfil, experiencia, estudios, certificaciones y habilidades; los cambios guardados sobreviven a la recarga.
- Validación en servidor, permiso de escritura verificado, perfil público sin sus campos privados de contacto, y aviso si otra pestaña guardó una revisión anterior.
- Guías técnicas de diseño, datos, permisos, pruebas, Git y publicación. Se preserva el PDF original como descarga privada sin modificarlo.

## Iteración 70

- Vista rápida con diseño editorial de collage, perfil ampliado, experiencia, formación, certificaciones y habilidades.
- Descarga del PDF original sin modificar; tanto el PDF como el perfil completo están restringidos a la propietaria, fuera de los recursos estáticos.

## Iteración 69

- Pasillo en móvil: el casillero se apoya sobre el suelo de la foto.
- Portátil en móvil: marco, bisagra, teclado y base completos, sin recorte del equipo.
- Estudios y Experiencia en móvil: una hoja completa; en Experiencia el cambio de página queda dentro del cuaderno.
- Vista rápida visible en el pasillo y retiro de enlaces internos directos a proyectos. Se conservan los enlaces originales a los sitios y repositorios.
- Guía de alojamiento, dominio, base de datos y verificación antes de abrir el sitio.

## Iteración 68

- Historial privado para recuperar fichas y deshacer cambios sin perder versiones posteriores.
- Acceso opcional para reclutadores, CV resumido y enlaces directos desde las carpetas del portátil.
- Se eliminó el nombre repetido de la placa, sin tocar el nombre principal de la puerta.

## Iteración 67

- Logos opcionales para experiencia, proyectos y áreas nuevas; los archivos se reducen antes de guardarse.
- Nueva carpeta y ficha de proyecto con stack editable y vista integrada cuando el sitio de destino lo permite.
- Áreas añadibles al tablero, con herramientas iniciales y navegación con la misma lana.
- Se redujo el tamaño de la gorra en el lateral.

## Iteración 66

- Edición y eliminación de fichas añadidas desde la página, con confirmación al borrar.
- Formularios de papel con mejor contraste e interior lateral inspirado en la referencia biker.
- Utilería escolar y página de Experiencia sin cinta sobre el contador.

## Iteración 65

- Altas privadas de experiencia, estudios y tecnologías, más el editor existente de proyectos.
- Lana con fibras y ojal, cierre como etiqueta, calcas de aspecto fotográfico y utilería al fondo de la repisa.
- Rótulo de Contacto más legible y retiro de la antigua identificación de la interfaz.

Este resumen recoge hitos que ya existen en el historial de Git. No cambia ni reemplaza los commits anteriores.

## Apuntes escritos sobre el cuaderno

- La primera hoja de cada empresa es su presentación; las siguientes contienen solo los apuntes completos.
- La tinta se asienta sobre el papel original sin duplicar hojas. Las flechas iluminadas están en las esquinas y las pestañas de los logos son discretas.

## Experiencia en el cuaderno desgastado

- Se reutilizó el cuaderno de Sobre mí, con pestañas de logos más pequeñas y un cierre inspirado en un recorte de papel.
- Cada apunte tiene su propia hoja para conservar el texto y evitar desplazamiento en tamaños habituales. Se mantiene el giro de página y el soporte de movimiento reducido.

## Cuaderno de apuntes

- Los dos logos enviados por Yarleidy son las pestañas del cuaderno. Al cambiar de empresa se voltea la hoja, respetando la preferencia de movimiento reducido.
- Los apuntes conservan los cinco aportes de Clínica Colsanitas y los cuatro de GSE. Se leen en dos páginas en escritorio y en orden continuo en el celular.

## Experiencia por empresa

- El cuaderno tiene dos fichas con sus logotipos institucionales y los aportes del rol seleccionado en la misma página, sin panel de detalles separado.
- Se incorporaron los aportes en Gestión de Proyectos, auditoría, datos clínicos y Power BI, junto con el trabajo de desarrollo de GSE.
- Los rótulos del diario cambiaron de cursiva a una estética de fanzine. Véase [el origen de los logotipos](FUENTES-EXPERIENCIA.md).

## Portada rock, estantes y estudios

- Portada sin corazones, con una etiqueta inspirada en un pase de concierto. Casilleros vecinos con calcomanías de skate, flores pastel y baloncesto.
- Carpetas de cartón con profundidad fotográfica y etiquetas HTML; la misma imagen acompaña el movimiento al abrir y devolver la carpeta.
- Pestillo con icono de puerta para cerrar, accesible por teclado y toque. Se mantiene la animación de bisagra.
- Estudios reúne formación académica y sobres de certificaciones expandibles por año. Se eliminaron textos repetidos sin cambiar la información de las fichas ni el editor privado.

## Interior editorial del casillero

- Se añadieron accesorios fotorrealistas a los tres estantes, sin reemplazar las carpetas interactivas.
- Se rediseñaron las notas y las seis carpetas con estética de fanzine de rock, tipografía editorial y acentos distintos por sección. El retrato dentro de las carpetas quedó exclusivo de Sobre mí.
- Se mantuvieron el pasillo, la portada, la cerradura, los detalles de proyectos y el editor privado.
- Se añadió la prueba del editor al flujo de GitHub Actions existente.

## Trabajo reciente

- Se documentó la arquitectura, la ejecución local y la revisión antes de publicar.
- Se añadió una plantilla de pull request y una verificación de compilación para GitHub Actions.
- Se corrigió el seguimiento de dependencias locales en Git.

## Hitos anteriores

- Casillero rojo con pasillo escolar, cerradura y puerta animadas.
- Carpetas interactivas con un tablero estilo scrapbook y fichas de proyectos.
- Incorporación de Avances con memoria y actualización del enlace a su edición pública en GitHub Pages.

## antigua identificación del portafolio: collage sonoro

- Un solo fondo fotográfico del pasillo en escritorio y móvil; los recortes cambian, la escena no.
- Carpetas con papeles kraft, Polaroids, tiras de película y clips esmaltados con color propio.
- Calcomanías de vinilo y pequeñas piezas animadas; opción del sistema de movimiento reducido conservada.
- Sonidos sintetizados de cerradura, metal y papel, con preferencias persistentes de volumen y silencio. Sin reproducción al cargar.
- Captura real de GPS Control con datos de demostración, basada en `docs/screenshots/map-desktop.png` del repositorio original.
- No cambia el acceso privado ni los permisos de edición.

## antigua identificación del portafolio: interior de acero y carpetas de pie

- Revestimiento de acero rojo con paredes en perspectiva, reflejos, respiraderos y nuevos bordes de estante.
- Carpetas verticales con capas de cartón visibles; la misma carpeta se acerca y regresa mediante su animación.
- Fotos alineadas con imanes de estrella plateada, cámara de película, termo y estuche en los estantes.
- Efectos de papel, metal y movimiento al iniciar la interacción, sin medidor ni ajustes de sonido en pantalla.

## antigua identificación del portafolio: repisas ancladas y puerta esmaltada

- Las seis carpetas verticales se muestran con imágenes de cartón y papel, sin recortes estirados ni caras planas.
- Las tres composiciones fotorrealistas se apoyan en el fondo de cada repisa. La puerta y la vista se mueven; las pertenencias quedan en su sitio.
- La cara interior de la puerta tiene una textura esmaltada, bisagras, ventilaciones y espejo. Se conservan las Polaroids en fila, los imanes plateados y las calcomanías.
- Se conservan el pasillo, el audio fijo al interactuar, las fichas y el acceso privado.

## antigua identificación del portafolio: diario interactivo

- El casillero en móvil se apoya sobre un zócalo alineado con el piso y la parte superior tiene una traviesa de acero con placa atornillada y pestillo en relieve.
- Las seis carpetas abren el diario de referencia, con fondo desenfocado, Polaroids navegables, papel envejecido y apertura animada de la cubierta.
- Se mantienen las fichas completas, la captura de GPS Control, las certificaciones, los enlaces de contacto y el editor privado.

## antigua identificación del portafolio: «Sobre mí» y movimiento del cuaderno

- Las seis carpetas acercan el cuaderno cerrado antes de girar su cubierta; al volver al casillero se cierra la cubierta y el cuaderno retrocede. Se conserva la opción de movimiento reducido y los objetos permanecen en sus repisas.
- «Sobre mí» tiene cuatro fichas en primera persona con imágenes editoriales propias, sin repetir el retrato del casillero ni las fichas de Experiencia.
- Se reemplazó la letra manuscrita de «Sobre mí» por rótulos de fanzine y se actualizó su presentación y búsqueda profesional.

## antigua identificación del portafolio: retoque de «Sobre mí»

- Se recuperó el retrato en «Quién soy» y se añadió un paisaje editorial en «Fuera del código».
- Las fichas cuentan intereses personales, hábitos de aprendizaje y colaboración, y cuatro caminos profesionales con ejemplos concretos.
- Las cuatro fotos responden al puntero sin afectar el uso táctil ni la preferencia de movimiento reducido.

## antigua identificación del portafolio: lectura y cierre del cuaderno

- La sección «Sobre mí» reequilibra el texto y el diario, y coloca las cuatro áreas de interés en una cuadrícula compacta sin la Polaroid duplicada.
- Se añadió la tesis en curso y se ajustó el tono de las fichas personales y profesionales.
- El nuevo control «Cerrar cuaderno» tiene estilo de encuadernación y conserva la animación, el sonido y el foco al volver.

## antigua identificación del portafolio: anotaciones del cuaderno y del casillero

- «Sobre mí» tiene un índice de títulos con papeles, grapas decorativas y estrellas, fotos más grandes en las fichas y textos apoyados en experiencias concretas.
- La cavidad tiene un acabado de esmalte, sombras bajo las repisas y pliegues de metal; se conservan las carpetas, los objetos y sus controles.
- Los casilleros vecinos tienen calcas propias de skate, flores y baloncesto; se ajustó la tipografía de las etiquetas personales.

## antigua identificación del portafolio: fotos enmarcadas y carpetas horizontales

- Las tres fotografías de «Sobre mí» tienen un marco adaptado a sus proporciones. El cuaderno aprovecha más espacio sin cambiar el contenido de las fichas.
- Seis carpetas horizontales con sus rótulos abajo se mantienen sobre las repisas y se inclinan al pasar el puntero o enfocarlas con el teclado. El cuaderno conserva sus animaciones al abrir y cerrar.
