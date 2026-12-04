import React,{useId,useRef,useState} from 'react'
import './portfolio-extras.css'

const sections={proyectos:'Proyectos',experiencia:'Experiencia',estudios:'Estudios',tecnologias:'Tecnologías',areas:'Áreas del tablero'}
const verbs={created:'Añadida',updated:'Editada',deleted:'Eliminada',restored:'Restaurada'}
const clock=new Intl.DateTimeFormat('es-CO',{dateStyle:'medium',timeStyle:'short',timeZone:'America/Bogota'})

export default function RevisionHistory({onRestore,onBeforeOpen}){
 const heading=useId(),modal=useRef(null),trigger=useRef(null),busy=useRef(false)
 const [log,setLog]=useState([]),[pending,setPending]=useState(false),[restoring,setRestoring]=useState(false),[chosen,setChosen]=useState(null)
 const [alert,setAlert]=useState(''),[notice,setNotice]=useState('')
 async function load(){
  setPending(true)
  try{
   const response=await fetch('/api/history')
   const payload=await response.json()
   if(!response.ok||!Array.isArray(payload.history))throw Error(payload.error||'No se pudo consultar el historial.')
   setLog(payload.history)
  }catch(e){setAlert(e.message||'No se pudo consultar el historial.')}
  finally{setPending(false)}
 }
 function open(){
  onBeforeOpen?.()
  setNotice('');setAlert('');setChosen(null);setLog([])
  modal.current?.showModal()
  load()
 }
 async function undo(){
  if(!chosen||busy.current)return
  busy.current=true;setRestoring(true);setAlert('');setNotice('')
  try{
   const response=await fetch('/api/history/'+encodeURIComponent(chosen.id)+'/undo',{method:'POST'})
   const result=await response.json()
   if(!response.ok)throw Error(result.error||'No se pudo deshacer el cambio.')
   onRestore(result);setNotice('Cambio deshecho: '+chosen.title);setChosen(null)
   await load()
  }catch(e){setAlert(e.message||'No se pudo deshacer el cambio.');setChosen(null);await load()}
  finally{busy.current=false;setRestoring(false)}
 }
 return <>
  <button ref={trigger} className="locker-history" type="button" onClick={open} aria-label="Historial de fichas" title="Historial de fichas">
   <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9a8 8 0 1 1 0 6M4 4v5h5m3-2v5l3 2"/></svg><span>Historial</span>
  </button>
  <dialog ref={modal} aria-labelledby={heading} className="project-editor archive-edit-dialog revision-diary"
   onClose={()=>trigger.current?.focus({preventScroll:true})}
   onCancel={event=>{event.stopPropagation();if(busy.current)event.preventDefault()}}>
   <header className="portfolio-editor-header">
    <div><p className="editor-tag">Edición privada</p><h2 id={heading}>Historial de fichas</h2></div>
    <button className="editor-close" type="button" aria-label="Cerrar historial" disabled={restoring} onClick={()=>modal.current?.close()}>×</button>
   </header>
   <p className="revision-guidance">Aquí están los cambios recientes a tus fichas. Puedes deshacer un cambio si no reemplaza una versión más nueva.</p>
   {pending&&<p role="status">Cargando historial…</p>}
   {notice&&<p role="status" className="revision-notice">{notice}</p>}
   {alert&&<p role="alert" className="editor-error">{alert}</p>}
   {!pending&&!alert&&!log.length&&<p>Aún no hay cambios registrados. El historial empieza con esta actualización.</p>}
   {!!log.length&&<ol className="revision-list" aria-label="Cambios recientes">
    {log.map(item=><li key={item.id}>
     <div><b>{item.title}</b><span>{verbs[item.action]} · {sections[item.area]} · {clock.format(item.at)}</span></div>
     {item.canUndo&&<button type="button" disabled={restoring} aria-label={(item.action==='deleted'?'Recuperar ':'Deshacer cambio en ')+item.title} onClick={()=>{setChosen(item);setAlert('');setNotice('')}}>{item.action==='deleted'?'Recuperar':'Deshacer'}</button>}
    </li>)}
   </ol>}
   {chosen&&<div className="editor-confirm revision-confirm">
    <p>{chosen.action==='deleted'?'¿Recuperar':'¿Deshacer el último cambio en'} «{chosen.title}»?</p>
    <button type="button" disabled={restoring} onClick={()=>setChosen(null)}>Cancelar</button>
    <button type="button" disabled={restoring} onClick={undo}>{restoring?'Aplicando…':'Confirmar'}</button>
   </div>}
  </dialog>
 </>
}
