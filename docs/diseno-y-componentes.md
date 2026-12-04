# Arquitectura visual y decisiones de componentes

La composición no es una imagen con zonas invisibles. La fotografía da material y profundidad; cada acción importante es un botón o enlace con nombre accesible, estado y foco. Esto permite conservar el realismo sin depender del mouse ni duplicar la portada para cada tamaño.

| Componente | Decisión | Qué conservar |
|---|---|---|
| Pasillo y puerta | Capas de foto, banco de casilleros, puerta con perspectiva y controles HTML para acercar, abrir y volver. | Transición coherente desde el pasillo, cerradura accesible, luz cálida, calcas y posición del casillero sobre el piso. |
| Cuadernos | Portada física y página renderizada por separado. El libro abierto usa el mismo material de la portada; el texto se mantiene como HTML. | No recortar contenido para ajustar el tamaño. En móvil, una hoja completa y animación que permanece en el cuaderno. En escritorio, conservar el encuadre original. |
| Portátil de proyectos | Carcasa, pantalla y base con capas independientes. Las carpetas reutilizan la ventana de proyecto, alternando aplicación y ficha. | En móvil se reencuadran las piezas físicas sin cortar el teclado. El sitio original se abre aparte si bloquea la integración; no eludir restricciones del sitio externo. |
| Tablero de tecnologías | Panel con texturas, fotos, chinchetas y conexiones dibujadas con SVG; una selección ilumina la ruta correspondiente. | Señalar la selección también mediante estados y etiquetas, no solo mediante el color. |
| Billetera | Botones integrados en las tarjetas, apertura y recogida relacionadas con el objeto original. | Los enlaces de redes se distinguen de datos de contacto sin enlace. No duplicar el contenido en un recuadro adicional. |
| Vista rápida | Hoja editorial independiente: textura oscura, retrato monocromo, papel claro y cronologías punteadas. | No trasladar la apariencia del casillero a esta ruta. Usar dos columnas en escritorio y lectura natural de una columna en móvil; conservar el texto como contenido seleccionable. |

## Frontend

- **React y JSX** mantienen el estado de selección, proyecto, hoja y diálogo local; las fichas reutilizan estructura, estilos y acciones. No se necesita una biblioteca de gestión global para esta composición.
- **CSS** resuelve capas, variaciones según tamaño, iluminación, profundidad, movimiento y acabado. Hacer los ajustes en el ámbito del objeto afectado; evitar sobrescribir los estilos del pasillo para arreglar un cuaderno.
- **WebP** comprime fotografías y texturas; **SVG** sirve para iconos, trayectorias y objetos vectoriales. No hornear texto importante en una imagen: mantener textos alternativos pertinentes, proporciones explícitas y etiquetas HTML.
- **Web Audio** aporta sonidos de metal, papel y portátil a partir de acciones del usuario. No iniciar sonido automáticamente ni hacer que un sonido sea indispensable para entender una acción.
- **Accesibilidad:** conservar navegación por teclado, foco visible, nombre accesible, contraste, aviso de cambios y cierre por teclado. Usar el mecanismo de cierre del diálogo para devolver el foco al objeto que lo abrió. Respetar `prefers-reduced-motion` en animaciones nuevas.

### Prueba visual al editar

Revisar las mismas acciones a 320, 384 y 1280 px, además de en un teléfono real cuando sea posible. Verificar puerta, hojas, lectura de fichas, escritorio del portátil y regreso al casillero. Probar texto largo y un nombre de proyecto largo. Comprobar que ningún botón queda fuera del área táctil y que no aparece desplazamiento horizontal. En Vista rápida el desplazamiento vertical es normal: no comprimir el CV para hacerlo caber en una sola pantalla.
