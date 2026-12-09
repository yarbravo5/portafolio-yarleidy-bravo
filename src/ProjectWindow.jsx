import React,{useId,useRef,useState} from 'react'
import {playLockerSound} from './locker-audio.js'
import {publicRepositoryUrl} from '../shared/github-repository.js'

const base=import.meta.env.BASE_URL
const avancesFrame=base+'proyectos/avances/index.html?vista=portatil'
const recordHue={gps:'coral',tracker:'lime',avances:'violet'}
const dossierViews=['Proyecto','Mi aporte']

function ExternalArrow(){
 return <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true" focusable="false"><path d="M4 12 12 4M6 4h6v6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>
}

function RealGpsEntry({project,choosePane}){
 return <div className="gps-route-cover">
  <section className="gps-route-card" aria-label="Acceso a GPS Control">
   <div className="gps-route-copy">
    <span className="gps-route-kicker">Proyecto destacado</span>
    <h4>GPS Control</h4>
    <p>Consulta tu flota, revisa recorridos y administra conductores y pasajeros en una plataforma.</p>
    <div className="gps-route-actions">
     <a href={project.site} target="_blank" rel="noopener noreferrer">Visitar GPS Control <ExternalArrow/></a>
     <button type="button" onClick={()=>choosePane('ficha')} data-pc-cue="pc-page">Ver ficha</button>
    </div>
    <small>El sitio abre en otra pestaña y tiene su propio inicio de sesión.</small>
   </div>
   <img className="gps-route-art" src={base+'proyectos/gps-mapa.svg'} width="400" height="340" alt="" decoding="async"/>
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
  <div className="moto-editorial">
   <header className="moto-editorial-header">
    <span>YB / Proyecto personal</span>
    <span>Garaje digital · Colombia</span>
   </header>
   <div className="moto-editorial-stage">
    <h4 className="moto-editorial-title" aria-label="Mi moto al día">MI MOTO AL DÍA</h4>
    <img className="moto-editorial-helmet" src={base+'proyectos/mi-moto-casco.webp'} width="632" height="650" decoding="async" alt=""/>
    <p className="moto-editorial-note"><span>01 / PUNTO DE PARTIDA</span>Mi Yamaha FZ 150 · 2018</p>
   </div>
   <footer className="moto-editorial-footer">
    <div className="moto-editorial-summary"><p>¿Qué necesita tu moto, cuándo le toca y cuánto puede costar?</p><small>Cuidados, repuestos y vencimientos en un solo lugar. Sin cuenta.</small></div>
    <div className="moto-editorial-actions">
     <a href={motoSite} target="_blank" rel="noopener noreferrer" aria-label="Visitar Mi moto al día (nueva pestaña)">Visitar la web <svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden="true" focusable="false"><path d="M4 12 12 4M6 4h6v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg></a>
     <button type="button" onClick={()=>choosePane('ficha')} data-pc-cue="pc-page">Ver ficha</button>
    </div>
   </footer>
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
 const moto=custom&&isMotoSite(safeProjectSite(site))
 const repo=publicRepositoryUrl(project.url)
 const repoNote=moto?'Repositorio privado. La aplicación sí está abierta al público.':project.repoNote||'No hay un repositorio público vinculado a esta ficha.'
 const summary=project.summary||(moto?'Guía y garaje digital para consultar los cuidados de una moto por versión y organizar su mantenimiento.':null)
 const audience=project.audience||(moto?'Personas en Colombia que quieren elegir una moto o llevar al día la que ya tienen.':null)
 const pages=[
  [['En qué consiste',summary],['El reto y qué resuelve',project.problem],['Para quién es útil',audience]],
  [['Qué permite hacer',project.outcome],['Mi aporte',project.contribution]],
 ]
 return <div className="pc-dossier" data-tone={recordHue[project.id]||'cyan'}>
  <nav className="pc-dossier-index" aria-label="Pantallas de la ficha">
   {dossierViews.map((label,i)=><button type="button" key={label} aria-pressed={part===i} data-pc-cue="pc-page" onClick={()=>setPart(i)}><span aria-hidden="true">0{i+1}</span>{label}</button>)}
  </nav>
  <section className="pc-dossier-sheet" key={part} aria-label={dossierViews[part]}>
   <div className="pc-dossier-eyebrow"><span>{project.type}</span><span aria-hidden="true">0{part+1} / 02</span></div>
   <h4>{part===0?project.name:'Mi aporte y resultado'}</h4>
   {part===0&&<section className="pc-dossier-resources" aria-label="Código y sitio del proyecto">
    <h5>Repositorio y sitio</h5>
    {!repo&&<p>{repoNote}</p>}
    <div className="pc-dossier-links">
     {repo&&<a className="pc-dossier-repo" href={repo} target="_blank" rel="noopener noreferrer">Ver repositorio en GitHub <ExternalArrow/></a>}
     {site&&<a className="pc-dossier-repo pc-dossier-site" href={site} target="_blank" rel="noopener noreferrer">Visitar sitio original <ExternalArrow/></a>}
    </div>
   </section>}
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
 const view={gps:'Portada',tracker:'Caso de estudio',avances:'Revista'}[project.id]||(isMotoSite(safeProjectSite(project.site))?'Portada':'Sitio web')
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
