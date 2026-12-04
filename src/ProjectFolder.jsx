import React,{useRef} from 'react'
import Artwork from './Artwork.jsx'
import {projects} from './data.js'

function ProjectVisual({project}) {
 return project.image
  ? <img src={project.image} alt={'Captura de '+project.name} />
  : <Artwork id={project.id} />
}

export default function ProjectFolder({project,onProject}) {
 const dialog=useRef(null)
 const trigger=useRef(null)
 const caption=project.image?'Captura del proyecto':'Ilustración del concepto · no es una captura'
 return <div className="project-folder-content">
  <header className="project-folder-heading">
   <div><p className="eyebrow">MUESTRAS DEL PORTAFOLIO</p><h2>Proyectos</h2></div>
  </header>
  <div className="project-index" role="group" aria-label="Elige un proyecto">
   {projects.map(p=><button key={p.id} type="button" data-project={p.id} aria-pressed={project.id===p.id} onClick={()=>onProject(p.id)}><span className="project-pin-preview" aria-hidden="true"><ProjectVisual project={p}/></span><span className="project-pin-title">{p.name}</span></button>)}
  </div>
  <article key={project.id} className="project-dossier" data-project={project.id} aria-labelledby="project-case-title">
   <header className="case-heading">
    <p className="case-source">{project.type}</p>
    <h3 id="project-case-title">{project.name}</h3>
   </header>
   <div className="case-notes">
    <dl><dt>El reto</dt><dd>{project.problem}</dd><dt>Mi aporte</dt><dd>{project.contribution}</dd><dt>Qué permite hacer</dt><dd>{project.outcome}</dd></dl>
    <div className="case-paper-links">
     <button className="case-preview-button" ref={trigger} type="button" onClick={()=>dialog.current?.showModal()}>{project.image?'Ampliar captura':'Ampliar ilustración'}</button>
    {project.url&&<a href={project.url} className="case-repo">Ver código en GitHub</a>}
    </div>
   </div>
   <dialog ref={dialog} className="case-dialog" aria-labelledby="case-dialog-title" onClose={()=>trigger.current?.focus({preventScroll:true})} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}>
    <div className="case-dialog-frame">
     <header><h3 id="case-dialog-title">{project.name}</h3><button type="button" autoFocus onClick={()=>dialog.current?.close()}>Cerrar</button></header>
     <ProjectVisual project={project}/><p>{caption}</p>
    </div>
   </dialog>
  </article>
 </div>
}
