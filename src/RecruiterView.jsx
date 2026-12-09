import React,{useEffect,useRef,useState} from 'react'
import ProjectEditor from './ProjectEditor.jsx'
import EntryEditor from './EntryEditor.jsx'
import {profile} from './data.js'
import QuickCvEditor from './QuickCvEditor.jsx'
import QuickCvPdfUpload from './QuickCvPdfUpload.jsx'
import './recruiter-view.css'

const featuredIds=['gps','tracker','avances']
const base=import.meta.env.BASE_URL
function CollagePicture(){
 return <div className="cv-collage">
  <div className="cv-vinyl" aria-hidden="true"/>
  <figure className="cv-polaroid">
   <img src={base+'retrato-web.webp'} alt="Retrato de Yarleidy Bravo" width="480" height="608"/>
   <figcaption aria-hidden="true"><span className="cv-barcode"/><span>YB / Bogotá</span></figcaption>
  </figure>
  <i className="cv-clip" aria-hidden="true"/>
  <i className="cv-sun" aria-hidden="true">✴︎</i>
  <i className="cv-star" aria-hidden="true">✷</i>
 </div>
}
function Cassette(){
 return <svg className="cv-cassette" viewBox="0 0 158 92" aria-hidden="true">
 <defs><linearGradient id="cv-cassette-metal" x2="1" y2="1"><stop stopColor="#eae9e6"/><stop offset="1" stopColor="#999892"/></linearGradient></defs>
 <rect x="4" y="4" width="150" height="84" rx="5" fill="#383836" stroke="#767572" strokeWidth="2"/>
 <path d="M10 11h138v58H10z" fill="url(#cv-cassette-metal)"/>
 <path d="M19 24h120v37H19z" fill="#282927" stroke="#888"/>
 <path d="M30 30h98v24H30z" rx="5" fill="#53544f"/>
 <circle cx="48" cy="42" r="11" fill="#dad9d0" stroke="#999" strokeWidth="2" strokeDasharray="2 3"/>
 <circle cx="110" cy="42" r="11" fill="#dad9d0" stroke="#999" strokeWidth="2" strokeDasharray="2 3"/>
 <circle cx="48" cy="42" r="4" fill="#272725"/><circle cx="110" cy="42" r="4" fill="#272725"/>
 <path d="M70 36h18v12H70zM35 86l10-16h67l10 16z" fill="#1d1d1d" stroke="#73736e"/>
 <path d="M12 15h132M14 18h55m4 0h39m4 0h26" stroke="#72716b" strokeWidth="1"/>
 <g fill="#aaa9a2"><circle cx="12" cy="80" r="2"/><circle cx="145" cy="80" r="2"/></g>
 </svg>
}
const skillShort=['JS / DEV','SQL','IA','BI','CLOUD','GIT','LINUX']
function Record({entry}){
 return <li className="cv-event">
  <h3>{entry.company}</h3>
  <p className="cv-role">{entry.role}</p>
  <p className="cv-meta">{[entry.city,entry.date].filter(Boolean).join(' · ')}</p>
  <ul className="cv-notes">{entry.items.map((item,index)=><li key={item+index}>{item}</li>)}</ul>
 </li>
}
export default function RecruiterView({projects=[],extraExperience=[],canManageProjects=false,customProjects=[],onProjectChange,editableEntries={},onEntryChange,onBack}){
 const title=useRef(null)
 const [record,setRecord]=useState(null)
 const cv=record?.profile
 const [cvState,setCvState]=useState('loading')
 useEffect(()=>{
  title.current?.focus({preventScroll:true})
  const controller=new AbortController()
  fetch('/api/vista-rapida/datos',{signal:controller.signal})
   .then(r=>{if(!r.ok)throw new Error();return r.json()})
   .then(data=>{setRecord(data);setCvState('ready')})
   .catch(()=>{if(!controller.signal.aborted)setCvState('unavailable')})
  return ()=>controller.abort()
 },[])
 const featured=featuredIds.map(id=>projects.find(project=>project.id===id)).filter(Boolean)
 const extras=extraExperience.map(job=>({company:job.company,role:job.role,date:job.period,items:[job.note]}))
 return <main className="recruiter-view" aria-labelledby="cv-title">
  <div className="cv-shell">
   <div className="cv-toolbar">{record?.canEdit&&<><QuickCvEditor record={record} onSaved={setRecord}/><QuickCvPdfUpload record={record} onChanged={result=>setRecord(previous=>({...previous,...result}))}/></>}<button type="button" className="cv-return" onClick={onBack}>Volver al casillero</button></div>
   {canManageProjects&&<section className="portfolio-admin-panel" aria-labelledby="private-management-title">
    <h2 id="private-management-title">Administración privada</h2>
    <p>Agrega, edita o elimina las fichas que creaste desde el portafolio.</p>
    <div className="portfolio-admin-actions">
     <ProjectEditor records={customProjects} onAdded={item=>onProjectChange('add',item)}
      onUpdated={item=>onProjectChange('edit',item)} onRemoved={id=>onProjectChange('remove',id)}/>
     {[['experiencia','Experiencia'],['estudios','Estudios'],['tecnologias','Tecnologías'],['areas','Áreas de tecnologías']].map(([section,label])=>
      <EntryEditor key={section} section={section} triggerLabel={label} initialMode="list"
       records={editableEntries[section]} areaOptions={editableEntries.areas}
       onAdded={item=>onEntryChange(section,'add',item)} onUpdated={item=>onEntryChange(section,'edit',item)}
       onRemoved={id=>onEntryChange(section,'remove',id)}/>)}
    </div>
   </section>}
   <header className="cv-masthead">
    <h1 id="cv-title" tabIndex={-1} ref={title}><em>Hoja</em> de vida</h1>
    <span>Vista rápida · Portafolio</span>
    <svg className="cv-swoop" viewBox="0 0 92 88" aria-hidden="true"><path d="M29 5q47 35 20 67m0 0-1-19m1 19 20-8"/></svg>
   </header>
   <div className="cv-sheet">
    <section className="cv-hero" aria-labelledby="cv-name">
     <CollagePicture/>
     <div className="cv-intro">
      <p className="cv-kicker">Sobre mí</p>
      <h2 id="cv-name">{cv?<>{cv.name}<em>{cv.surname}</em></>:profile.name}</h2>
      <p className="cv-headline">{cv?.headline||'Ingeniería de Sistemas | Desarrollo Web | Datos | Soluciones TI'}</p>
      {cv&&<address className="cv-contacts">{[cv.city,cv.phone,cv.email].filter(Boolean).map(value=><span key={value}>{value}</span>)}</address>}
      {record?.pdfAvailable&&<a className="cv-download" href="/api/vista-rapida/hoja-de-vida.pdf" download="CV_Yarleidy_Bravo.pdf">Descargar hoja de vida <span aria-hidden="true">↓</span></a>}
      {cv?.intro.map((paragraph,index)=><p key={paragraph+index}>{paragraph}</p>)}
      {cvState!=='ready'&&<p className="cv-meta" role="status">{cvState==='loading'?'Cargando la hoja de vida…':'No se pudo cargar el perfil. Intenta recargar la página.'}</p>}
     </div>
    </section>
    <div className="cv-columns">
     <section className="cv-main-column" aria-labelledby="cv-experience">
      <h2 id="cv-experience">Experiencia</h2>
      <ol className="cv-timeline">{[...(cv?.jobs||[]),...extras].map((entry,i)=><Record key={i} entry={entry}/>)}</ol>
     </section>
     <div className="cv-side-column">
      <Cassette/>
      {cv&&<>
      <section aria-labelledby="cv-study">
       <h2 id="cv-study">Educación</h2>
       <ol className="cv-timeline">{cv.education.map((e,index)=><li className="cv-event" key={e.title+index}>
        <h3>{e.title}</h3><p>{e.institution}</p><p className="cv-meta">{e.period}</p>{e.note&&<p className="cv-meta">{e.note}</p>}
       </li>)}</ol>
      </section>
      <section aria-labelledby="cv-skills">
       <h2 id="cv-skills">Habilidades</h2>
       <div className="cv-skill-badges" aria-hidden="true">{skillShort.map(label=><b key={label}>{label}</b>)}</div>
       <dl className="cv-skills">{cv.skills.map(({area,tools},index)=><div key={area+index}><dt>{area}</dt><dd>{tools.join(' · ')}</dd></div>)}</dl>
      </section>
      <section aria-labelledby="cv-certifications">
       <h2 id="cv-certifications">Certificaciones</h2>
       <ul className="cv-timeline">{cv.certifications.map((label,index)=><li className="cv-event" key={label+index}>{label}</li>)}</ul>
      </section></>}
      <section aria-labelledby="cv-portfolio">
       <h2 id="cv-portfolio">Portafolio</h2>
       {featured.map(project=><article className="cv-project" key={project.id}><h3>{project.name}</h3><p>{project.summary||project.outcome}</p></article>)}
       <button className="cv-download cv-project-button" type="button" onClick={onBack}>Explorar el casillero</button>
      </section>
     </div>
    </div>
    <div className="cv-bottom" aria-hidden="true"><span>Yarleidy Bravo / Bogotá</span><div className="cv-tv"><b>Ing. de<br/>Sistemas</b><i>●<br/>●<br/>⋮</i></div></div>
   </div>
  </div>
 </main>
}
