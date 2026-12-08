import React,{useId,useRef,useState} from 'react'
import {playLockerSound} from './locker-audio.js'

const base=import.meta.env.BASE_URL
const avancesFrame=base+'proyectos/avances/index.html?vista=portatil'
const gpsLogo=base+'proyectos/gps-logo.svg'
const recordHue={gps:'coral',tracker:'lime',avances:'violet'}
const dossierViews=['Proyecto','Mi aporte']

function RealGpsEntry({project,choosePane}){
 return <div className="gps-entry">
  <span className="gps-entry-pattern" aria-hidden="true"/>
  <section className="gps-entry-card" aria-label="Acceso a GPS Control">
   <img src={gpsLogo} width="47" height="47" alt=""/>
   <p className="gps-entry-label">APLICACIÓN ORIGINAL</p>
   <h4>GPS Control</h4>
   <p>Desarrollé la interfaz de monitoreo de flota y la conecté con la API para consultar vehículos y recorridos.</p>
   <div className="gps-entry-actions">
    <a href={project.site} target="_blank" rel="noopener noreferrer">Visitar GPS Control</a>
    <button type="button" onClick={()=>choosePane('ficha')} data-pc-cue="pc-page">Ver ficha técnica</button>
   </div>
   <small>Se abre en otra pestaña. La web incluye su propio inicio de sesión.</small>
  </section>
 </div>
}
function Workflow({stages}){
 const [stage,setStage]=useState(0),id=useId()
 return <div className="case-workflow">
  <div className="case-workflow-buttons" role="group" aria-label="Etapas del proceso">
   {stages.map(([label],i)=><button type="button" key={label} aria-pressed={i===stage} aria-controls={id} data-pc-cue="pc-page" onClick={()=>setStage(i)}>{label}</button>)}
  </div>
  <div className="case-workflow-detail" id={id} aria-live="polite"><strong>{stages[stage][0]}</strong><p>{stages[stage][1]}</p></div>
 </div>
}
function CaseCaptures({captures,captureRef}){
 const dialog=useRef(null),[active,setActive]=useState(null),id=useId()
 return <section className="case-captures" ref={captureRef} tabIndex={-1} aria-label="Capturas de la aplicación">
  <h5>Así se veía la aplicación</h5>
  <div className="case-capture-grid">{captures.map(c=><figure key={c.id}>
   <button type="button" aria-label={'Ampliar '+c.title.toLowerCase()} onClick={()=>{setActive(c);dialog.current?.showModal()}}>
    <img src={c.src} alt={c.alt} decoding="async"/><span>{c.title}<b aria-hidden="true">⤢</b></span>
   </button>
  </figure>)}</div>
  <dialog ref={dialog} className="case-capture-dialog" aria-labelledby={id} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}>
   <div className="case-capture-full">
    <header><h5 id={id}>{active?.title}</h5><button type="button" autoFocus onClick={()=>dialog.current?.close()}>Cerrar captura</button></header>
    {active&&<img src={active.src} alt={active.alt}/>}
   </div>
  </dialog>
 </section>
}
function CaseStudy({project}){
 const captures=useRef(null)
 return <section className="case-study" aria-labelledby="case-study-title">
  <header><p>CASO DE ESTUDIO · APLICACIÓN INTERNA</p><h4 id="case-study-title">Del registro al seguimiento</h4>
   <p>Construí la interfaz de registro, los filtros y el tablero para seguir actividades desde un solo lugar.</p>
   <button type="button" className="project-quick-action" onClick={()=>{captures.current?.scrollIntoView({block:'start',behavior:'instant'});captures.current?.focus({preventScroll:true})}}>Ver panel y tablero</button>
  </header>
  <CaseCaptures captures={project.captures} captureRef={captures}/>
  <Workflow stages={project.process}/>
  <footer>Capturas con registros de prueba. No incluyen acceso a la aplicación interna.</footer>
 </section>
}

export function safeProjectSite(candidate){
 if(typeof candidate!=='string'||!candidate.trim())return null
 try{
  const url=new URL(candidate)
  return url.protocol==='https:'&&!url.username&&!url.password?url:null
 }catch{return null}
}

const motoSite='https://mi-moto-al-dia.pages.dev/'
function isMotoSite(url){return url?.origin==='https://mi-moto-al-dia.pages.dev'&&url.pathname==='/'}
function MotoProjectCover({choosePane}){
 return <section className="moto-project-entry" aria-label="Acceso a Mi moto al día">
  <div className="moto-cover-grid">
   <figure className="moto-cover-showcase">
    <svg className="moto-cover-bike" viewBox="0 0 376 248" fill="none" aria-hidden="true" focusable="false">
     <defs><linearGradient id="bike-metal" x1="88" y1="178" x2="281" y2="71" gradientUnits="userSpaceOnUse"><stop stopColor="#2b2527"/><stop offset=".54" stopColor="#6f534c"/><stop offset="1" stopColor="#d29673"/></linearGradient></defs>
     <ellipse cx="187" cy="195" rx="157" ry="28" fill="#171b20" stroke="#be846755"/>
     <ellipse cx="187" cy="195" rx="142" ry="21" stroke="#c5896c" strokeOpacity=".55"/>
     <ellipse cx="187" cy="195" rx="123" ry="15" stroke="#dca485" strokeOpacity=".33" strokeDasharray="2 5"/>
     <path d="M47 197c52 25 228 27 281-1" stroke="#e0a581" strokeOpacity=".72" strokeWidth="2"/>
     <g fill="#181a20" stroke="#c59276" strokeWidth="2">
      <circle cx="91" cy="165" r="35"/><circle cx="281" cy="165" r="35"/>
      <circle cx="91" cy="165" r="25" fill="#25282d"/><circle cx="281" cy="165" r="25" fill="#25282d"/>
     </g>
     <path d="m91 141 1 47m-20-36 37 25m-38 1 40-26m170-11v48m-20-35 39 23m-40 1 41-25" stroke="#ac8880" strokeOpacity=".58" strokeWidth="2"/>
     <path d="m63 111 44-2 26 9 26-10 21-18 26-7 26 7 15 16-12 16-18 4-13 42-51 8-62-5-4-12 45-11-24-17-41-6-13-7 9-7Z" fill="url(#bike-metal)" stroke="#dca487" strokeWidth="2" strokeLinejoin="round"/>
     <path d="m71 112 39-3 29 10 27-12 10 7-30 14-32-6-42-3-12-4 11-3Z" fill="#221e24" stroke="#b78267"/>
     <path d="m162 126 47-4-15 38-36 6-17-14 21-26Z" fill="#262129" stroke="#bd8973" strokeWidth="1.5"/>
     <path d="m236 112 9-18 19 3 11 13-13 13-26-11Z" fill="#463942" stroke="#dda789" strokeWidth="2"/>
     <path d="m248 112 33 53m-22-49 28 46m-48-65 2-21-23-7m27 8 17-17 11 2" stroke="#c38c6f" strokeWidth="5" strokeLinecap="round"/>
     <path d="m262 60 8-8 10 1-2 8-15 2M250 139q30-17 51 3M74 173l37-3 23-9 17 1" stroke="#bd876b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
     <path d="m182 91 22-3 19 7m-89 45 28-13 49-8m-48 29 20-3m-22 12 24-3m62-51 14 3" stroke="#f9bd98" strokeOpacity=".82" strokeWidth="2" strokeLinecap="round"/>
     <circle cx="91" cy="165" r="5" fill="#bd8b73"/><circle cx="281" cy="165" r="5" fill="#bd8b73"/>
    </svg>
    <figcaption>INSPIRADA EN MI YAMAHA FZ 150 <span>· 2018</span></figcaption>
   </figure>
   <div className="moto-cover-copy">
    <p className="moto-cover-kicker">PROYECTO PERSONAL <span>·</span> GARAJE DIGITAL</p>
    <h4>Mi moto <em>al día</em></h4>
    <p>Qué necesita tu moto, cuándo le toca y cuánto puede costar. Una web que nació con mi Yamaha FZ 150 para no tener que buscar entre manuales, tiendas y mensajes.</p>
    <div className="moto-cover-actions">
     <a href={motoSite} target="_blank" rel="noopener noreferrer">Visitar Mi moto al día <svg viewBox="0 0 16 16" width="13" height="13" fill="none" aria-hidden="true" focusable="false"><path d="M4 12 12 4M6 4h6v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg></a>
     <button type="button" onClick={()=>choosePane('ficha')} data-pc-cue="pc-page">Ver ficha del proyecto</button>
    </div>
    <small>La web abre en otra pestaña. No necesitas cuenta.</small>
   </div>
  </div>
 </section>
}
function ExternalProjectPreview({project,choosePane}){
 const url=safeProjectSite(project.site)
 if(!url)return null
 if(isMotoSite(url))return <MotoProjectCover choosePane={choosePane}/>
 const embeddable=url.origin!==window.location.origin
 return <>
  <div className="pc-custom-app-bar">
   <div><p>VISTA DEL SITIO</p><small>{embeddable?'Si el sitio no aparece aquí, ábrelo en otra pestaña.':'Este enlace apunta al mismo portafolio y se abre aparte.'}</small></div>
   <a href={url.href} target="_blank" rel="noopener noreferrer">Abrir sitio</a>
  </div>
  {embeddable&&<iframe className="pc-app-frame pc-custom-app-frame" sandbox="allow-scripts allow-forms"
   title={project.name+' · sitio web'} referrerPolicy="no-referrer" src={url.href}/>}
 </>
}

function ProjectRecord({project,part,setPart}){
 const custom=project.id.startsWith('custom-')
 const stack=typeof project.stack==='string'?[...new Set(project.stack.split(/[,;\n]+/).map(t=>t.trim()).filter(Boolean))]:[]
 const site=custom?safeProjectSite(project.site)?.href:project.site
 const repo=custom?safeProjectSite(project.url)?.href:project.url
 const pages=[
  [['En qué consiste',project.summary],['El reto y qué resuelve',project.problem],['Para quién es útil',project.audience]],
  [['Lo que hice',project.contribution],['Qué permite hacer',project.outcome]],
 ]
 return <div className="pc-dossier" data-tone={recordHue[project.id]||'cyan'}>
  <nav className="pc-dossier-index" aria-label="Pantallas de la ficha">
   {dossierViews.map((label,i)=><button type="button" key={label} aria-pressed={part===i} data-pc-cue="pc-page" onClick={()=>setPart(i)}><span aria-hidden="true">0{i+1}</span>{label}</button>)}
  </nav>
  <section className="pc-dossier-sheet" key={part} aria-label={dossierViews[part]}>
   <div className="pc-dossier-eyebrow"><span>{project.type}</span><span aria-hidden="true">0{part+1} / 02</span></div>
   <h4>{part===0?'El proyecto':'Mi aporte y resultado'}</h4>
   <dl>{pages[part].filter(([,value])=>value).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
   {part===0&&custom&&stack.length>0&&<section className="pc-tech" aria-label="Tecnologías utilizadas"><h5>Stack tecnológico</h5>
    <div className="pc-tech-group pc-tech-group-flat"><ul aria-label="Stack tecnológico">{stack.map(item=><li key={item}>{item}</li>)}</ul></div>
   </section>}
   {part===0&&project.techGroups?.length>0&&<section className="pc-tech" aria-label="Tecnologías utilizadas"><h5>Tecnologías</h5>
    {project.techGroups.map(([label,...tech])=><div className="pc-tech-group" key={label}><strong>{label}</strong><ul aria-label={label}>{tech.map(item=><li key={item}>{item}</li>)}</ul></div>)}
    {project.stackSources&&<details className="pc-stack-sources"><summary>Manifiestos y dependencias de apoyo</summary>
     <p>Consulta las versiones y dependencias auxiliares en el repositorio:</p>
     <ul>{project.stackSources.map(([label,url])=><li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{label}</a></li>)}</ul>
    </details>}
   </section>}
   {part===1&&project.process?.length>0&&<section className="pc-process" aria-label="Proceso de trabajo"><h5>Proceso</h5>
    <ol>{project.process.map(([label,detail])=><li key={label}><details><summary>{label}</summary><p>{detail}</p></details></li>)}</ol>
   </section>}
   {part===1&&(repo||site)&&<div className="pc-dossier-links">
    {repo&&<a className="pc-dossier-repo" href={repo} target="_blank" rel="noopener noreferrer">{custom?'Ver repositorio':'Ver proyecto en GitHub'}</a>}
    {site&&<a className="pc-dossier-repo pc-dossier-site" href={site} target="_blank" rel="noopener noreferrer">Visitar sitio original</a>}
   </div>}
  </section>
 </div>
}
const wiredDocuments=new WeakSet()
function wireApplicationAudio(event){
 const doc=event.currentTarget.contentDocument
 if(!doc||wiredDocuments.has(doc))return
 wiredDocuments.add(doc)
 doc.addEventListener('click',e=>{
  if(e.target.closest?.('button:not(:disabled), a[href], summary, label, input:not(:disabled), select:not(:disabled)'))playLockerSound('pc-click')
 },true)
}

function EditorialPreview({project}){
 const frame=useRef(null),[opened,setOpened]=useState(false)
 return <>
  <div className="editorial-quick-intro">
   <p>Diseñé una revista digital con una línea de tiempo, filtros por disciplina y enlaces a las fuentes.</p>
   <button type="button" className="project-quick-action" onClick={()=>{setOpened(v=>!v);requestAnimationFrame(()=>frame.current?.focus({preventScroll:true}))}}>{opened?'Volver al inicio':'Explorar la revista'}</button>
  </div>
  <iframe className="pc-app-frame editorial-frame" ref={frame} src={opened?avancesFrame+'#mujeres':avancesFrame}
   onLoad={wireApplicationAudio} title={project.name+' · aplicación'} />
 </>
}

export default function ProjectWindow({project,pane,choosePane,home,appFocus,part,setPart,icon,hasWorkspace,reading,onZoom}){
 const body=useRef(null)
 const switchPart=i=>{setPart(i);if(body.current)body.current.scrollTop=0}
 const view={gps:'Sitio web',tracker:'Caso de estudio',avances:'Revista'}[project.id]||(isMotoSite(safeProjectSite(project.site))?'Portada':'Sitio web')
 return <section className={'pc-window pc-'+project.id} aria-labelledby="pc-project-title" ref={appFocus} tabIndex={-1}>
  <header className="pc-window-title"><h3 id="pc-project-title">{icon}{project.name}</h3><div className="pc-window-controls">
   <button type="button" className="pc-view-zoom" aria-label={reading?'Volver al portátil':'Ampliar pantalla'} title={reading?'Volver al portátil':'Ampliar pantalla'} onClick={onZoom}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={reading?'M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5':'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5'}/></svg>
   </button>
   <button type="button" aria-label="Cerrar carpeta" onClick={home}>×</button>
  </div></header>
  <nav className="pc-panes" aria-label="Vistas del proyecto">
   {hasWorkspace&&<button type="button" aria-pressed={pane==='app'} data-pc-cue="pc-open" onClick={()=>choosePane('app')}>{view}</button>}
   <button type="button" aria-pressed={pane==='ficha'} data-pc-cue="pc-page" onClick={()=>choosePane('ficha')}>Ficha</button>
  </nav>
  <div className={'pc-window-body'+(pane==='app'?' pc-app-body':'')} key={pane} ref={body}>
   {pane==='app'&&project.id==='gps'&&<RealGpsEntry project={project} choosePane={choosePane}/>}
   {pane==='app'&&project.id==='tracker'&&<CaseStudy project={project}/>}
   {pane==='app'&&project.id==='avances'&&<EditorialPreview project={project}/>}
   {pane==='app'&&project.id.startsWith('custom-')&&<ExternalProjectPreview project={project} choosePane={choosePane}/>}
   {pane==='ficha'&&<ProjectRecord project={project} part={part} setPart={switchPart}/>}
  </div>
 </section>
}
