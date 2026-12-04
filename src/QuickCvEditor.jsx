import React,{useRef,useState} from 'react'

const areas=[
 ['profile','Perfil'],
 ['jobs','Experiencia'],
 ['education','Estudios'],
 ['certifications','Certificaciones'],
 ['skills','Habilidades'],
]
const fieldNames={
 name:'Nombres',surname:'Apellidos',headline:'Enfoque profesional',city:'Ciudad',phone:'Teléfono (solo tú)',email:'Correo (solo tú)',
 company:'Empresa',role:'Cargo',date:'Periodo',items:'Aportes',title:'Título',institution:'Institución',period:'Periodo',
 note:'Nota',area:'Área',tools:'Tecnologías',
}
const definitions={
 jobs:{company:'',role:'',date:'',city:'',items:[]},
 education:{title:'',institution:'',period:'',note:''},
 skills:{area:'',tools:[]},
}
const items={
 jobs:['experiencia','experiencias'],education:['estudio','estudios'],certifications:['certificación','certificaciones'],skills:['área','áreas']
}
const limits={jobs:16,education:24,certifications:50,skills:20}
const cvApi='/api/vista-rapida/datos'
const lines=s=>s.split('\n').map(line=>line.trim()).filter(Boolean)
const paragraphs=s=>s.split(/\n\s*\n/).map(line=>line.trim()).filter(Boolean)
function Field({name,value,onChange}){
 const label=fieldNames[name], long=Array.isArray(value)
 const required=['name','company','title','area'].includes(name)
 if(long)return <label>{label}<textarea rows={name==='items'?5:4} defaultValue={value.join('\n')} onChange={e=>onChange(lines(e.target.value))}/><small>Uno por línea.</small></label>
 return <label>{label}<input type={name==='email'?'email':name==='phone'?'tel':'text'} required={required} value={value??''} onChange={e=>onChange(e.target.value)}/></label>
}
export default function QuickCvEditor({record,onSaved}){
 const cvDialog=useRef(null),openButton=useRef(null)
 const [tab,setTab]=useState('profile')
 const [draft,setDraft]=useState(null)
 const [busy,setBusy]=useState(false)
 const [issue,setIssue]=useState('')
 const [saved,setSaved]=useState(false)
 const [dirty,setDirty]=useState(false)
 const [cancelPrompt,setCancelPrompt]=useState(false)
 const [remove,setRemove]=useState(null)
 function open(){
  setDraft(structuredClone(record.profile));setTab('profile');setIssue('');setDirty(false);setCancelPrompt(false);setRemove(null);setSaved(false)
  cvDialog.current.showModal()
 }
 function leave(){
  setRemove(null);setCancelPrompt(false)
  cvDialog.current.close()
  openButton.current?.focus()
 }
 function requestClose(){if(busy)return;if(dirty)setCancelPrompt(true);else leave()}
 function change(updater){setDraft(updater);setDirty(true);setIssue('')}
 function at(id,next){change(old=>({...old,[tab]:old[tab].map((i,n)=>n===id?next:i)}))}
 function push(){change(old=>({...old,[tab]:[...old[tab],definitions[tab]?structuredClone(definitions[tab]):'']}))}
 function drop(section,id){change(old=>({...old,[section]:old[section].filter((_,i)=>i!==id)}));setRemove(null)}
 async function save(e){
  e.preventDefault()
  if(busy)return
  const isBlank=val=>typeof val!=='string'||!val.trim()
  const missing=[['profile',isBlank(draft.name)],['jobs',draft.jobs.some(j=>isBlank(j.company))],['education',draft.education.some(v=>isBlank(v.title))],['certifications',draft.certifications.some(isBlank)],['skills',draft.skills.some(v=>isBlank(v.area))]].find(([,exists])=>exists)
  if(missing){setTab(missing[0]);setIssue('Completa el nombre o título del elemento, o retíralo antes de guardar.');return}
  setBusy(true);setIssue('');setRemove(null);setCancelPrompt(false)
  try{
   const response=await fetch(cvApi,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision:record.revision,profile:draft})})
   const data=await response.json().catch(()=>({}))
   if(!response.ok)throw new Error(data.error||'No se pudieron guardar tus cambios.')
   onSaved(data);leave();setSaved(true)
  }catch(error){setIssue(error.message||'No se pudieron guardar tus cambios.')}
  finally{setBusy(false)}
 }
 return <>
  <button className="cv-return" type="button" ref={openButton} onClick={open}>Editar Vista rápida</button>
  {saved&&<p className="cv-saved" role="status">Vista rápida actualizada.</p>}
  <dialog className="cv-editor" ref={cvDialog} aria-labelledby="cv-editor-title" onCancel={e=>{e.preventDefault();requestClose()}}>
   {draft&&<form onSubmit={save}>
    <header>
     <div><p className="cv-editor-stamp">Solo para ti</p><h2 id="cv-editor-title">Editar Vista rápida</h2></div>
     <button className="cv-editor-text" type="button" onClick={requestClose} disabled={busy}>Cerrar</button>
    </header>
    <p className="cv-editor-caption">Los cambios guardados actualizan la versión web. Tu PDF original no se modifica.</p>
    <nav className="cv-editor-tabs" aria-label="Secciones del perfil">
     {areas.map(([id,label])=><button key={id} type="button" aria-pressed={tab===id} onClick={()=>{setTab(id);setRemove(null)}}>{label}</button>)}
    </nav>
    <div className="cv-editor-body" key={tab}>
     {tab==='profile'?<>
      <div className="cv-editor-grid">
       {['name','surname','headline','city','phone','email'].map(key=><Field key={key} name={key} value={draft[key]} onChange={val=>change(old=>({...old,[key]:val}))}/>)}
      </div>
      <label>Sobre mí<textarea rows="7" defaultValue={draft.intro.join('\n\n')} onChange={e=>change(old=>({...old,intro:paragraphs(e.target.value)}))}/><small>Deja una línea en blanco entre párrafos.</small></label>
     </>:<>
      {draft[tab].length===0&&<p>No hay {items[tab][1]}.</p>}
      {draft[tab].map((record,index)=><fieldset key={tab+'-'+index+'-'+draft[tab].length}>
       <legend>{items[tab][0]} {index+1}</legend>
       {tab==='certifications'?<label>Nombre y fecha<input required value={record} onChange={e=>at(index,e.target.value)}/></label>:
        <div className="cv-editor-grid">{Object.keys(definitions[tab]).map(key=><Field key={key} name={key} value={record[key]} onChange={val=>at(index,{...record,[key]:val})}/>)}</div>}
       <button className="cv-editor-text" type="button" onClick={()=>setRemove({tab,index})}>Quitar {items[tab][0]}</button>
       {remove?.tab===tab&&remove.index===index&&<div className="cv-editor-confirm"><span>¿Quitar este elemento?</span><button type="button" onClick={()=>drop(tab,index)}>Sí, quitar</button><button type="button" onClick={()=>setRemove(null)}>Conservar</button></div>}
      </fieldset>)}
      <button className="cv-editor-add" type="button" disabled={draft[tab].length >= limits[tab]} onClick={push}>Añadir {items[tab][0]}</button>
     </>}
    </div>
    {issue&&<p className="cv-editor-error" role="alert">{issue}</p>}
    {cancelPrompt&&<div className="cv-editor-confirm" role="status"><span>¿Salir sin guardar los cambios?</span><button type="button" onClick={leave}>Descartar cambios</button><button type="button" onClick={()=>setCancelPrompt(false)}>Seguir editando</button></div>}
    <footer><button className="cv-editor-text" type="button" onClick={requestClose} disabled={busy}>Cancelar</button><button className="cv-download" type="submit" disabled={busy||!dirty}>{busy?'Guardando…':'Guardar cambios'}</button></footer>
   </form>}
  </dialog>
 </>
}
