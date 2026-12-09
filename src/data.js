export const profile = {
 name:'Yarleidy Bravo', location:'Bogotá D.C.',
 photo:import.meta.env.BASE_URL+'retrato-web.webp',
 github:'https://github.com/yarbravo5',
 linkedin:'https://www.linkedin.com/in/yarleidy-bravo-29712829a',
 email:'yarleidybra@gmail.com',phone:'+57 320 415 1980',
 target:'Busco un rol junior en desarrollo de software, datos, automatización o soluciones TI.',
}
const media=name=>import.meta.env.BASE_URL+name
export const projects=[
 {id:'gps',name:'GPS Control',type:'Plataforma web · Monitoreo de flota',
 summary:'Aplicación web de monitoreo de flotas que conecta información de Wialon con un mapa y herramientas de gestión.',
 problem:'El reto fue convertir los datos de Wialon en información fácil de consultar y decidir qué podía ver o hacer cada perfil.',
 audience:'Equipos de logística y transporte que necesitan seguir vehículos y reconstruir recorridos.',
 contribution:'Desarrollé la interfaz, la integré con la API e implementé el inicio de sesión y la búsqueda de vehículos.',
 outcome:'Consultar vehículos en el mapa, reproducir recorridos por fechas en hora de Bogotá y gestionar conductores y pasajeros según el rol.',
 techGroups:[
  ['Interfaz','React','React DOM','TypeScript','Tailwind CSS','React Router','TanStack Query','Axios','React Hook Form','Hook Form Resolvers','Zod'],
  ['Mapas y flota','Wialon API','OpenStreetMap','Leaflet','React Leaflet','React Leaflet Cluster'],
  ['API y datos','Python','FastAPI','Starlette','Uvicorn','SQLAlchemy','PostgreSQL','psycopg','Alembic','Pydantic','Pydantic Settings','HTTPX'],
  ['Autenticación','PyJWT','Argon2 (argon2-cffi)'],
  ['Entorno y despliegue','Node.js','npm','Vite','Docker','Docker Compose','GitHub Actions','Neon','Render','Vercel'],
  ['Pruebas y auditoría','Pytest','pytest-cov','pytest-mock','Coverage.py','Vitest','Testing Library (React, jest-dom y user-event)','jsdom','Playwright','axe','Lighthouse','npm audit','pip-audit'],
  ['Documentación de API','OpenAPI','Swagger UI','ReDoc'],
 ],
 process:[
  ['Normalizar posiciones','La API valida las coordenadas y transforma los estados y fechas de Wialon a un formato consistente.'],
  ['Aplicar permisos','La aplicación comprueba el rol de la cuenta antes de permitir operaciones o mostrar módulos protegidos.'],
  ['Dibujar recorridos','El historial organiza posiciones por fecha y recorre la ruta punto por punto sobre el mapa.'],
 ],
 stackSources:[
  ['Frontend y pruebas','https://github.com/yarbravo5/gps-control/blob/main/frontend/package.json'],
  ['Dependencias del servidor','https://github.com/yarbravo5/gps-control/blob/main/backend/requirements.txt'],
 ],
 url:'https://github.com/yarbravo5/gps-control',site:'https://gps-control-mu.vercel.app/'},
 {id:'tracker',name:'Gestión de Proyectos',type:'Caso de estudio · Aplicación interna',repoNote:'Repositorio no público. El caso de estudio muestra el trabajo con registros de prueba.',
 summary:'Aplicación interna para organizar proyectos, subproyectos y actividades en un solo lugar.',
 audience:'Equipos que necesitan saber quién es responsable de cada actividad, en qué estado está y cómo avanza el proyecto.',
 problem:'Los responsables, estados y avances estaban repartidos entre varias fuentes, lo que dificultaba el seguimiento.',
 contribution:'Construí la interfaz y el flujo de registro con React, HTML, CSS y Google Apps Script. Implementé filtros y validaciones, organicé el registro en Google Sheets e integré indicadores en Power BI.',
 outcome:'El equipo pudo registrar actividades y consultar responsables, estados y avances desde un solo lugar.',
 captures:[
  {id:'panel',title:'Panel de indicadores',src:media('proyectos/gestion-inicio.webp'),alt:'Vista de inicio con dos gráficas: estado de proyectos y actividades y carga por participante.'},
  {id:'tablero',title:'Tablero de proyectos',src:media('proyectos/gestion-tablero.webp'),alt:'Tablero de Gestión de Proyectos con filtros y columnas por estado; incluye tarjetas de prueba.'},
 ],
 techGroups:[
  ['Interfaz','React','HTML5','CSS3','JavaScript'],
  ['Automatización y registro','Google Apps Script','Google Sheets'],
  ['Análisis e indicadores','Microsoft Power BI'],
 ],
 process:[
  ['Registrar','La interfaz reúne proyectos, subproyectos y actividades. Las validaciones revisan los datos antes de guardarlos en Google Sheets.'],
  ['Dar seguimiento','El tablero reúne responsables, estados y avances. Los filtros permiten encontrar la actividad que se necesita revisar.'],
  ['Consultar indicadores','Power BI permite revisar los avances consolidados sin buscar cada actividad por separado.'],
 ]},
 {id:'avances',name:'Avances con memoria',type:'Proyecto personal · Sitio web editorial',
 summary:'Sitio editorial interactivo sobre los aportes de las mujeres a la ciencia, la música y la literatura.',
 audience:'Estudiantes, docentes y lectores que quieren explorar esos aportes y contrastar las fuentes.',
 url:'https://github.com/yarbravo5/avances-con-memoria',
 problem:'Visibilizar los aportes de las mujeres a la ciencia, la música y la literatura con información que se pueda verificar.',
 contribution:'Organicé la investigación, maqueté la revista adaptable y desarrollé la línea de tiempo y los filtros. Acredité los retratos y enlacé las fuentes de cada perfil.',
 outcome:'Explorar hitos históricos, conocer a sus protagonistas y consultar las fuentes de cada logro.',
 techGroups:[['Desarrollo','HTML5','CSS3','JavaScript'],['Publicación','GitHub Pages']],
 process:[
  ['Investigar','Seleccioné hitos y protagonistas, reuní fuentes de consulta y acredité las imágenes.'],
  ['Organizar','Estructuré el contenido en una línea de tiempo y fichas de protagonistas por disciplina.'],
  ['Navegar y verificar','Añadí filtros y enlaces a las fuentes para que cada persona pueda explorar el tema que le interesa y contrastar la información.'],
 ],
 image:media('avances-cartel.webp'),imageAlt:'Cartel editorial violeta de Avances con memoria',imageCaption:'Cartel editorial del sitio',site:'https://yarbravo5.github.io/avances-con-memoria/'},
]
export const experience=[
 {company:'Gestión de Seguridad Electrónica S.A. (GSE)',shortName:'GSE',id:'gse',date:'Bogotá D.C. · Mayo a julio de 2026',role:'Semillero TI',items:[
  ['Desarrollo web y móvil','Desarrollé, modifiqué y mantuve componentes frontend con HTML5, CSS3, JavaScript, Java, React y Angular. Ajusté código existente, organicé componentes y resolví errores con el equipo antes de integrar los cambios. También desarrollé y adapté funcionalidades web y móviles con Flutter, llevando a código los diseños de Figma.'],
  ['Arquitectura y bases de datos','Analicé cómo se relacionaban las carpetas, módulos, componentes y archivos para decidir dónde hacer cada cambio. Consulté y gestioné datos en PostgreSQL, MySQL y MongoDB, con ajustes según los requerimientos de cada aplicación.'],
  ['OpenCode y Claude','Usé OpenCode con Claude para generar, revisar y corregir código, explorar alternativas y resolver errores en proyectos web y móviles. Revisé las propuestas y las adapté a los requisitos de cada solución antes de integrarlas.'],
  ['Git, Azure DevOps y Linux','Cloné repositorios, creé y actualicé ramas, hice commits e integré cambios en el flujo del equipo con Git y Azure DevOps. También instalé y configuré entornos Linux, incluido Omarchy, y usé la terminal para prepararlos y realizar tareas del sistema.'],
 ]},
 {company:'Clínica Colsanitas',shortName:'Clínica Colsanitas',id:'colsanitas',date:'Bogotá D.C. · Octubre de 2025 a marzo de 2026',role:'Practicante de arquitectura y modelamiento de datos',team:'Gerencia de Gestión de la Información',items:[
  ['Gestión de Proyectos','Desarrollé una aplicación web para centralizar la creación, organización y seguimiento de proyectos, subproyectos y actividades. Implementé filtros, validaciones y gestión de tareas con Google Apps Script, React, HTML5 y CSS3. Integré Google Sheets para estructurar los datos y Power BI para seguir los indicadores. El equipo pudo consultar responsables, estados y avances en un solo lugar y seguir mejor los cambios.'],
  ['Gestor de Auditoría','Desarrollé y ajusté la lógica de negocio de la aplicación. La conecté con BigQuery para consultar los modelos de tarifas y calcular los valores automáticamente según la fecha de atención y los rangos configurados. Validé casos en los que coincidían varios rangos.'],
  ['Listas de Referencia','Construí y optimicé consultas en BigQuery: usé MERGE para actualizar estados y fechas y PIVOT para reorganizar las relaciones jerárquicas entre sucursales y entidades. Estructuré las fuentes y sus relaciones con criterios de modelamiento, normalización y calidad, usando Google Cloud Storage y Google Sheets. Así el equipo pudo consultar y analizar mejor esa información.'],
  ['Cirugía y urgencias','Apoyé la reingeniería de los procesos de información: documenté cómo funcionaban (AS IS), propuse el flujo futuro (TO BE) e identifiqué fuentes y oportunidades de mejora. Limpié, normalicé y validé CSV, Excel y otros archivos con reglas de negocio en Python antes de procesarlos en BigQuery. También estructuré información de procedimientos y ayudé a crear una taxonomía de urgencias con BigQuery y Google Cloud Storage.'],
  ['Seguimiento en Power BI','Actualicé, validé y publiqué el tablero diario de disponibilidad de citas en Power BI y apoyé el seguimiento de otros reportes del equipo.'],
 ]},
]
export const stack=[
 {name:'Desarrollo',values:['JavaScript','TypeScript','HTML5','CSS3','Java','C++','Python','Google Apps Script','React','Angular','Flutter']},
 {name:'Bases de datos y gestión de datos',values:['SQL','MySQL','PostgreSQL','MongoDB','Redis','BigQuery','Modelamiento de datos','Normalización','Calidad de datos']},
 {name:'Herramientas de IA',values:['OpenCode','Claude AI','GitHub Copilot','Codex','ChatGPT']},
 {name:'Analítica y BI',values:['Power BI','Análisis y validación de datos','Reporting']},
 {name:'Cloud y herramientas',values:['Google Cloud (Cloud Storage)','Google Sheets','Google Workspace','Microsoft Office','Figma','Obsidian']},
 {name:'Control de versiones',values:['Git','Azure DevOps']},
 {name:'Sistemas y redes',values:['Linux','Sistemas operativos','Hardware de computadores','Cisco Networking','Cisco Packet Tracer','Omarchy','PowerShell (comandos)','Bash/Shell (comandos)']},
]
export const training=[
 ['11 jun 2026','Introducción a Linux (LFS101)','The Linux Foundation'],
 ['2025','Fundamentos de sistemas operativos','Cisco Networking Academy'],
 ['2024 y 2025','Fundamentos de programación en C++ (CPA)','Cisco Networking Academy'],
 ['13 jul 2025','Introducción a la Ciencia de Datos','Universitaria de Colombia · Cisco Networking Academy'],
 ['2024','Dispositivos de red y configuración de Cisco','Cisco Networking Academy'],
 ['2024','Hardware de computadora','Cisco Networking Academy'],
 ['2024','Sistemas Operativos','Cisco Networking Academy'],
]
