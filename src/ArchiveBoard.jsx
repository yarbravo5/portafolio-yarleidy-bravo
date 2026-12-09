import {ArchiveBinding} from './ArchiveCover.jsx'
import React,{useRef,useState} from 'react'
import Artwork from './Artwork.jsx'
import {profile,experience,stack} from './data.js'
import StudyJournal from './StudyJournal.jsx'
import ContactWallet from './ContactWallet.jsx'
import TechBoard from './TechBoard.jsx'
import EntryEditor from './EntryEditor.jsx'

const asset=name=>import.meta.env.BASE_URL+name
const briefs={
 perfil:['Sobre mí','Un poco de mí, dentro y fuera del código.'],
 exp:['Experiencia','Aplicaciones internas, interfaces y datos en equipos reales.'],
 proyectos:['Proyectos','Del papel a la pantalla: software, datos y contenido digital.'],
 stack:['Tecnologías que uso','Las herramientas que elijo según el problema.'],
}
const colors=['#a3b0a5','#647584','#b2a277','#6f6c8d','#819279','#9f7971']
function journalEntries(section){
 switch(section){
  case 'perfil':return [
   {title:'Quién soy',image:profile.photo,portrait:true,framing:'portrait',body:'Soy Yarleidy Bravo, tengo 21 años y vivo en Bogotá. Estoy terminando Ingeniería de Sistemas y trabajando en mi tesis. He trabajado en desarrollo web, análisis de datos, automatización y soporte a aplicaciones. Lo que más disfruto es escuchar a quien usa una herramienta y convertir lo que necesita en algo que le facilite el trabajo.'},
   {title:'Fuera del código',image:asset('sobre-mi/una-escapada.webp'),framing:'landscape',body:'Me gusta salir, escuchar música y tomar fotos de lo que me llama la atención. Disfruto conocer lugares nuevos en mi moto, una FZ 150, y me da curiosidad ver cómo la gente usa la tecnología en su día a día y qué se le podría hacer más fácil. Armé este casillero para mostrarte cómo pienso y qué hago, sin que se sienta como leer otra hoja de vida.'},
   {title:'Cómo trabajo',image:asset('sobre-mi/como-aprendo.webp'),framing:'desk',body:'Soy responsable con lo que entrego y cuidadosa con los detalles. En Colsanitas eso se veía en algo concreto: validaba los datos antes de publicar el tablero de citas. Aprendo rápido probando ejemplos pequeños. Cuando algo no está claro, pregunto, escucho otras ideas y comparto lo que encontré para que el equipo pueda decidir cómo seguir.'},
   {title:'Qué busco',textOnly:true,body:'Busco un rol junior donde pueda entender lo que necesita un equipo, probar los cambios y convertirlos en mejoras concretas. Quiero seguir creciendo en desarrollo, datos, automatización o soporte de aplicaciones.',
    areas:[
     ['Desarrollo web full stack','En GPS Control conecté React con una API para consultar vehículos y recorridos.'],
     ['Datos y BI','He validado datos con SQL y actualizado tableros Power BI.'],
     ['Automatización','Validé archivos con Python antes de cargarlos a BigQuery y centralicé tareas con Apps Script.'],
     ['Soporte de aplicaciones','En GSE investigué errores en componentes existentes y los ajusté según los requerimientos.'],
    ]},
  ]
  case 'stack':return stack.map((x,i)=>({title:x.name,mark:['JS','SQL','BI','Git','IA'][i],body:x.values.join(' · ')}))
  default:return []
 }
}

const printNames={'</>':'codigo',SQL:'registros','✦':'estudio',GSE:'codigo','✚':'registros',UI:'codigo',BI:'graficas',SIS:'estudio','2022':'estudio','✓':'registros','C++':'codigo','▤':'graficas','>_':'redes',JS:'codigo',Git:'redes',IA:'estudio','@':'contacto',in:'contacto','☎':'contacto',42:'estudio'}
function EntryArt({entry,index}){
 const decor=printNames[entry.mark]
 return <span className={'journal-print'+(entry.portrait?' journal-portrait':'')} aria-hidden="true" style={{'--print-tone':colors[index%colors.length]}}>
  {entry.image?<img src={entry.image} alt="" draggable="false"/>:
   entry.project&&!entry.project.id.startsWith('custom-')?<Artwork id={entry.project.id}/>:
   <>{decor&&<img src={asset(`diario-vistas/${decor}.webp`)} alt="" draggable="false"/>}<span className="journal-print-ink">{entry.mark}</span></>}
 </span>
}
const compactExperience='(max-width: 425px) and (max-height: 700px), (max-height: 620px), (min-width: 641px) and (max-width: 800px)'
const narrowExperience='(max-width: 640px)'
function experienceSheets(job,compact,narrow){
 return job.items.flatMap(([label,note],index)=>{
  const limit=compact?182:narrow&&index===0?345:440
  if(note.length<=limit)return [[label,note]]
  const segments=[]
  let remaining=note
  while(remaining.length>limit){
   const ideal=Math.ceil(remaining.length/Math.ceil(remaining.length/(limit-5)))
   const breaks=[...remaining.slice(0,limit).matchAll(/[.!?] +/g)].map(m=>m.index+1).filter(i=>Math.abs(i-ideal)<27)
   const cut=breaks.sort((a,b)=>Math.abs(a-ideal)-Math.abs(b-ideal))[0]??Math.max(remaining.lastIndexOf(' ',ideal),1)
   segments.push(remaining.slice(0,cut).trim())
   remaining=remaining.slice(cut).trim()
  }
  segments.push(remaining)
  return segments.map((segment,i)=>[label+(i?' (continuación)':''),segment])
 })
}

function ExperiencePaper({entry,side,face=''}) {
 const {job,page,sheet:[label,note]}=entry
 return <div className={`experience-paper paper-${side} ${face}`}>
  <article className="experience-notes">
   {side!=='right'&&(page===0?<header className="experience-company">
    <small className="experience-kicker">Trayectoria</small>
    <h3>{job.company}</h3>
    <p className="experience-role">{job.role}</p>
    {job.team&&<p>{job.team}</p>}
    <p className="experience-date">{job.date}</p>
   </header>:<header className="experience-note-heading">
    <small className="experience-kicker">Apuntes</small><h3>{label}</h3>
   </header>)}
   {side!=='left'&&<div className="experience-note">
    {page===0&&<h4>{label}</h4>}
    <p>{note}</p>
   </div>}
  </article>
 </div>
}

function ExperienceSpread({entry,outgoing,reverse,narrow,turn,onFinish}){
 const front=reverse?'left':'right'
 const back=reverse?'right':'left'
 return <div className="experience-spread">
  {narrow?<ExperiencePaper entry={outgoing&&reverse?outgoing:entry} side="single"/>:<>
   {/* Mientras gira la hoja, las dos hojas fijas muestran el lado que les corresponde. */}
   <ExperiencePaper entry={outgoing&&!reverse?outgoing:entry} side="left"/>
   <ExperiencePaper entry={outgoing&&reverse?outgoing:entry} side="right"/>
  </>}
  {outgoing&&<div aria-hidden="true" key={turn} className={`experience-leaf leaf-${front}${narrow?' leaf-single':''}`} onAnimationEnd={e=>{
   if(e.target===e.currentTarget)onFinish()
  }}>
   <ExperiencePaper entry={narrow&&reverse?entry:outgoing} side={narrow?'single':front} face="face-front"/>
   {!narrow&&<ExperiencePaper entry={entry} side={back} face="face-back"/>}
  </div>}
 </div>
}

function ExperienceJournal({onBack,backRef,onBrowse,canEdit,entries={},onEntryChange}){
 const [view,setView]=useState({company:0,page:0,turn:0,reverse:false,from:null})
 const [compact,setCompact]=useState(()=>window.matchMedia(compactExperience).matches)
 const [narrow,setNarrow]=useState(()=>window.matchMedia(narrowExperience).matches)
 React.useEffect(()=>{
  const compactMedia=window.matchMedia(compactExperience)
  const narrowMedia=window.matchMedia(narrowExperience)
  const reduceMedia=window.matchMedia('(prefers-reduced-motion: reduce)')
  function resize(){setCompact(compactMedia.matches);setNarrow(narrowMedia.matches);setView(v=>({...v,page:0,from:null}))}
  function cancelTurn(){setView(v=>({...v,from:null}))}
  compactMedia.addEventListener('change',resize)
  narrowMedia.addEventListener('change',resize)
  reduceMedia.addEventListener('change',cancelTurn)
  return ()=>{
   compactMedia.removeEventListener('change',resize)
   narrowMedia.removeEventListener('change',resize)
   reduceMedia.removeEventListener('change',cancelTurn)
  }
 },[])
 const extra=(entries.experiencia||[]).map(e=>({id:e.id,company:e.company,shortName:e.company,role:e.role,date:e.period,logo:e.logo,items:[['Mi aporte',e.note]]}))
 const companies=[...experience,...extra]
 const selected=companies[view.company]
 const sheets=experienceSheets(selected,compact,narrow)
 const total=sheets.length
 React.useEffect(()=>{
  if(!view.from)return
  // A browser may cancel a composited animation when its viewport changes.
  const timer=window.setTimeout(()=>setView(v=>v.turn===view.turn?{...v,from:null}:v),850)
  return ()=>window.clearTimeout(timer)
 },[view.from,view.turn])
 const outgoing=view.from
 const entry={job:selected,page:view.page,sheet:sheets[view.page]}
 function turnTo(company,page){
  if(company===view.company&&page===view.page)return
  const reverse=company===view.company?page<view.page:company<view.company
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches
  setView({company,page,turn:view.turn+1,reverse,from:reduce?null:{job:selected,page:view.page,sheet:sheets[view.page]}})
  onBrowse()
 }
 return <div className="experience-journal">
  <header className="experience-header journal-summary">
   <div><p className="experience-header-mark">Trayectoria laboral</p><h2>Archivo de experiencia</h2></div>
   <nav className="journal-actions" aria-label="Navegar por el diario">{canEdit&&<EntryEditor section="experiencia" records={entries.experiencia}
    onAdded={item=>{onEntryChange('experiencia','add',item);setView(v=>({...v,company:experience.length,page:0,from:null}))}}
    onUpdated={item=>{onEntryChange('experiencia','edit',item);setView(v=>({...v,company:companies.findIndex(record=>record.id===item.id),page:0,from:null}))}}
    onRemoved={id=>{onEntryChange('experiencia','remove',id);setView(v=>({...v,company:0,page:0,from:null}))}}/>}<CloseJournal onBack={onBack} backRef={backRef}/></nav>
  </header>
  <div className="journal-perspective experience-perspective">
   <div className="journal-book">
    <ArchiveBinding section="exp"/>
    <div className="journal-pages experience-pages">
     <div className="experience-index" role="group" aria-label="Empresas">
      {experience.map((job,i)=><button type="button" key={job.id} className={'experience-tab brand-'+job.id} aria-label={job.shortName} aria-pressed={view.company===i} aria-controls="experience-current" onClick={()=>turnTo(i,0)}>
       <img src={asset('empresas/'+job.id+'-pestana.webp')} alt="" draggable="false"/>
      </button>)}
      {extra.map((job,i)=><button type="button" key={job.id} className="experience-tab experience-custom-tab"
       aria-label={job.company} title={job.company} aria-pressed={view.company===experience.length+i} aria-controls="experience-current" onClick={()=>turnTo(experience.length+i,0)}>
       {job.logo?<img src={job.logo} alt="" draggable="false"/>:<span>{job.company.split(/\s+/).map(word=>word[0]).join('').slice(0,4).toUpperCase()}</span>}
      </button>)}
     </div>
     <section id="experience-current" aria-label={selected.company} aria-live="polite" aria-busy={!!outgoing}>
      <ExperienceSpread entry={entry} outgoing={outgoing} reverse={view.reverse} narrow={narrow} turn={view.turn} onFinish={()=>{
       setView(v=>v.turn===view.turn?{...v,from:null}:v)
      }}/>
     </section>
     <nav className="experience-pager" aria-label="Pasar hoja">
      <button type="button" className="experience-prev" aria-label="Hoja anterior" aria-disabled={view.page===0} onClick={()=>{if(view.page>0)turnTo(view.company,view.page-1)}}><span className="pager-arrow" aria-hidden="true">‹</span><span className="pager-label" aria-hidden="true">Anterior</span></button>
      <span aria-live="polite">Hoja {view.page+1} de {total}</span>
      <button type="button" className="experience-next" aria-label="Hoja siguiente" aria-disabled={view.page===total-1} onClick={()=>{if(view.page<total-1)turnTo(view.company,view.page+1)}}><span className="pager-label" aria-hidden="true">Siguiente</span><span className="pager-arrow" aria-hidden="true">›</span></button>
     </nav>
    </div>
   </div>
  </div>
 </div>
}

function CloseJournal({onBack,backRef}){
 return <button className="journal-back" ref={backRef} type="button" onClick={onBack} aria-label="Cerrar cuaderno"><svg className="journal-back-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5.5 10 4H4v14.5h6.5l1.5 1.6 1.5-1.6H20V4h-6zM12 6v12M6.7 8h2.5m-2.5 3h2.5m5.6-3h2.5m-2.5 3h2.5"/></svg> <span className="journal-close-label-text">Cerrar cuaderno</span></button>
}

export default function ArchiveBoard(props){
 if(props.section==='stack')return <TechBoard {...props}/>
 if(props.section==='contacto')return <ContactWallet {...props}/>
 if(props.section==='exp')return <ExperienceJournal {...props}/>
 if(props.section==='formacion')return <StudyJournal {...props}/>
 return <GeneralArchive {...props}/>
}

function GeneralArchive({section,onBack,backRef,onBrowse}){
 const [title,intro]=briefs[section]
 const entries=journalEntries(section)
 const [index,setIndex]=useState(0)
 const [expanded,setExpanded]=useState(false)
 const detail=useRef(null),trigger=useRef(null)
 const current=index
 const entry=entries[current]
 const page=Math.floor(current/6)
 function select(i){
  const next=(i+entries.length)%entries.length
  if(next===current)return
  setIndex(next)
  onBrowse()
 }
 function toggleDetail(){
  setExpanded(!expanded)
  if(!expanded)requestAnimationFrame(()=>{detail.current?.focus({preventScroll:true});detail.current?.scrollIntoView({block:'start',behavior:'instant'})})
  else trigger.current?.focus({preventScroll:true})
 }
 const hasDetails=section!=='perfil'
 return <>
  <div className={'journal-scene'+(section==='perfil'?' journal-profile':'')}>
   <section className="journal-summary">
    <p className="journal-file-number">Diario personal</p>
    <h2>{title}</h2><p className="journal-intro">{intro}</p>
    <div className={'journal-selected'+(section==='perfil'&&!entry.textOnly?' journal-photo-story':'')} aria-live="polite" aria-atomic="true" key={current}>
     {entry.textOnly?<h3 className="journal-text-title">{entry.title}</h3>:<figure className={'journal-polaroid journal-preview'+(entry.framing?' journal-frame-'+entry.framing:'')}>
      <EntryArt entry={entry} index={current}/>
      <figcaption>{entry.title}</figcaption>
     </figure>}
     <p>{entry.body}</p>
     {entry.areas&&<dl className="journal-directions" aria-label="Áreas de interés">
      {entry.areas.map(([area,note])=><div key={area}><dt>{area}</dt><dd>{note}</dd></div>)}
     </dl>}
     {entry.sub&&<p>{entry.sub}</p>}
     {entry.href&&<a className="case-repo" href={entry.href}>Abrir {entry.title}</a>}
    </div>
    <nav className="journal-actions" aria-label="Navegar por el diario">
     <button type="button" aria-label="Anterior" onClick={()=>select(current-1)}>‹</button>
     <button type="button" aria-label="Siguiente" onClick={()=>select(current+1)}>›</button>
     <CloseJournal onBack={onBack} backRef={backRef}/>
    </nav>
    {hasDetails&&<button type="button" className="journal-details-button" ref={trigger} aria-controls="archive-details" aria-expanded={expanded} onClick={toggleDetail}>{expanded?'Ocultar detalles':'Ver detalles'}</button>}
   </section>
   <div className="journal-perspective">
    <button type="button" className="journal-edge left" aria-label="Anterior" onClick={()=>select(current-1)}>‹</button>
    <button type="button" className="journal-edge right" aria-label="Siguiente" onClick={()=>select(current+1)}>›</button>
    <div className="journal-book">
     {section==='perfil'?<ArchiveBinding section="perfil"/>:<div className="journal-cover" aria-hidden="true"><span><small>Diario personal</small>{title}</span></div>}
     <div className="journal-pages">
      <span className="journal-book-title" aria-hidden="true">{title}</span>
      <div className={'journal-prints total-'+Math.min(6,entries.length)} aria-label={'Fichas: '+title} onKeyDown={e=>{
       if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select(current+(e.key==='ArrowLeft'?-1:1))}
      }}>
       {entries.slice(page*6,page*6+6).map((card,i)=><button className={'journal-polaroid journal-pinned'+(section==='perfil'?' journal-note journal-note-'+i:card.textOnly?' journal-type-card':'')} key={card.project?.id??card.title} type="button" aria-label={card.title} aria-pressed={page*6+i===current} onClick={()=>select(page*6+i)}>
        {section!=='perfil'&&!card.textOnly&&<EntryArt entry={card} index={page*6+i}/>}<span className="journal-caption">{card.title}</span>
       </button>)}
      </div>
      <span className="journal-counter" aria-hidden="true">{String(current+1).padStart(2,'0')} / {String(entries.length).padStart(2,'0')}</span>
     </div>
    </div>
   </div>
  </div>
  {hasDetails&&<section className="archive-full journal-full" id="archive-details" hidden={!expanded} ref={detail} tabIndex="-1" aria-label={'Detalle de '+title}>
   {section==='stack'&&<div className="stack-grid">{stack.map(x=><article key={x.name}><h3>{x.name}</h3><ul className="chips">{x.values.map(t=><li key={t}>{t}</li>)}</ul></article>)}</div>}
   <button type="button" className="archive-more archive-hide" onClick={toggleDetail}>Volver al diario</button>
  </section>}
 </>
}
