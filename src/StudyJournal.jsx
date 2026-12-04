import React,{useId,useRef,useState} from 'react'
import {ArchiveBinding} from './ArchiveCover.jsx'
import {training} from './data.js'
import EntryEditor from './EntryEditor.jsx'

const sections=[
 ['ingenieria','Ingeniería de Sistemas'],
 ['bachiller','Bachiller'],
 ['certificados','Certificaciones'],
]
const academic={
 ingenieria:{title:'Ingeniería de Sistemas',school:'Institución Universitaria de Colombia',period:'Desde marzo de 2023',note:'Actualmente estudio en modalidad virtual y estoy realizando mi tesis para graduarme.'},
 bachiller:{title:'Bachillerato comercial',school:'Liceo Latinoamericano del Sur',period:'Graduada en 2022'},
}
const perSheet=4

const studyImages={
 ingenieria:{file:'universidad',alt:'Fachada de la sede administrativa de la Universitaria de Colombia',credit:'Sede administrativa · Universitaria de Colombia',source:'https://universitariadecolombia.edu.co/'},
 bachiller:{file:'liceo',alt:'Bandera y escudo del Liceo Latinoamericano del Sur',credit:'Bandera y escudo del Liceo Latinoamericano del Sur',source:'https://lls.edu.co/S%C3%ADmbolos/'},
 certificados:{file:'cisco',alt:'Imagen oficial de la insignia del curso Introducción a la Ciencia de Datos',credit:'Insignia del curso · Cisco Networking Academy',source:'https://www.netacad.com/courses/introduction-data-science'},
}
function StudyImage({type,labelled=false}){
 const a=studyImages[type]
 return <img src={import.meta.env.BASE_URL+'estudios/'+a.file+'.webp'} alt={labelled?a.alt:''} decoding="async" draggable="false" />
}

function Qualification({type}){
 const item=academic[type]
 return <div className="study-qualification">
  <div className="study-copy">
   <p className="study-period">{item.period}</p>
   <h3>{item.title}</h3>
   <p className="study-school">{item.school}</p>
   {item.note&&<p className="study-note">{item.note}</p>}
  </div>
 </div>
}

function Certifications({sheet,turn,records,custom}){
 const totalSheets=Math.ceil(records.length/perSheet)
 const visible=records.slice(sheet*perSheet,(sheet+1)*perSheet)
 return <div className="study-certificates">
  <header><h3>{custom?'Certificaciones y formación':'Certificaciones'}</h3><p>{records.length} registros de formación</p></header>
  <ol className="study-certificate-list" start={sheet*perSheet+1} key={sheet} aria-label="Certificaciones de esta hoja">
   {visible.map(([period,title,issuer,id],i)=><li key={id||title+i}><h4>{title}</h4><p className="study-certificate-date">{period}</p><p className="study-certificate-issuer">{issuer}</p></li>)}
  </ol>
  <nav className="study-certificate-pages" aria-label="Hojas de certificaciones">
   <button type="button" aria-label="Certificaciones: hoja anterior" aria-disabled={!sheet} onClick={()=>sheet&&turn(sheet-1)}><span aria-hidden="true">‹</span></button>
   <output aria-live="polite">Hoja {sheet+1} de {totalSheets}</output>
   <button type="button" aria-label="Certificaciones: hoja siguiente" aria-disabled={sheet===totalSheets-1} onClick={()=>sheet<totalSheets-1&&turn(sheet+1)}><span aria-hidden="true">›</span></button>
  </nav>
 </div>
}

export default function StudyJournal({onBack,backRef,onBrowse,canEdit,entries={},onEntryChange}){
 const [active,setActive]=useState(0),[sheet,setSheet]=useState(0)
 const id=useId(),tabs=useRef([])
 const [type]=sections[active]
 const additional=entries.estudios||[]
 const records=[...additional.map(e=>[e.period,e.name,e.institution,e.id]),...training]
 function select(i,focus=false){
  if(i!==active){setActive(i);onBrowse()}
  if(focus)tabs.current[i]?.focus()
 }
 function keys(e){
  const choose={ArrowLeft:(active+2)%3,ArrowRight:(active+1)%3,Home:0,End:2}
  if(e.key in choose){e.preventDefault();select(choose[e.key],true)}
 }
 return <section className="study-journal journal-scene" aria-label="Cuaderno de estudios">
  <header className="study-header journal-summary">
   <div><p className="journal-file-number">Diario personal</p><h2>Estudios</h2><p className="journal-intro">Abre una ficha dentro del libro.</p></div>
   <figure className="journal-polaroid study-sidebar-print">
    <span className={'study-sidebar-art study-print-'+type}><StudyImage type={type} labelled/></span>
    <figcaption><a href={studyImages[type].source} target="_blank" rel="noopener noreferrer">{studyImages[type].credit}</a></figcaption>
   </figure>
   <nav className="journal-actions" aria-label="Navegar por el cuaderno">
    {canEdit&&<EntryEditor section="estudios" records={additional}
     onAdded={item=>{onEntryChange('estudios','add',item);setSheet(0);select(2)}}
     onUpdated={item=>{onEntryChange('estudios','edit',item);setSheet(Math.max(0,Math.floor(additional.findIndex(record=>record.id===item.id)/perSheet)));select(2)}}
     onRemoved={id=>{onEntryChange('estudios','remove',id);setSheet(0);select(2)}}/>}
    <button type="button" className="study-close journal-back" ref={backRef} onClick={onBack} aria-label="Cerrar cuaderno"><svg viewBox="0 0 26 24" aria-hidden="true"><path d="M4 5.5 19 3l3 2.5v15H6L4 19zm2 14 14-1.5m-9-6h7m-7-2.8L8 11.5l3 2.8" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"/></svg><span className="study-close-text">Cerrar cuaderno</span></button>
   </nav>
  </header>
  <div className="journal-perspective study-perspective"><div className="journal-book study-book">
   <ArchiveBinding section="formacion"/>
   <div className="journal-pages study-pages">
    <div className="study-index">
     <span className="journal-book-title" aria-hidden="true">Estudios</span>
     <div className="study-tabs" role="tablist" aria-label="Secciones de Estudios" onKeyDown={keys}>
      {sections.map(([key,title],i)=><button type="button" key={key} id={id+'-'+key} ref={node=>{tabs.current[i]=node}} className="journal-polaroid study-print" role="tab" aria-selected={active===i} aria-controls={id+'-pagina'} tabIndex={active===i?0:-1} onClick={()=>select(i)}>
       <span className={'study-print-art study-print-'+key}><StudyImage type={key}/></span>
       <span className="journal-caption">{title}</span>
      </button>)}
     </div>
    </div>
    <section className="study-panel" id={id+'-pagina'} aria-labelledby={id+'-'+type} role="tabpanel" data-section={type} tabIndex={0}>
     {type==='certificados'?<Certifications records={records} custom={additional.length>0} sheet={sheet} turn={i=>{setSheet(i);onBrowse()}}/>:<Qualification key={type} type={type}/>}
    </section>
   </div>
  </div></div>
 </section>
}
