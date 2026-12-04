import React,{useRef,useState} from 'react'

const route='/api/vista-rapida/hoja-de-vida.pdf'
const maximum=8*1024*1024
export default function QuickCvPdfUpload({record,onChanged}){
 const modal=useRef(null), trigger=useRef(null), picker=useRef(null)
 const [file,setFile]=useState(null),[publish,setPublish]=useState(false)
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState('')
 function open(){
  if(picker.current)picker.current.value=''
  setFile(null);setError('');setMessage('');setPublish(record.pdfVisibility==='public')
  modal.current.showModal()
 }
 function close(){if(!busy){modal.current.close();trigger.current?.focus()}}
 async function save(event){
  event.preventDefault()
  if(busy||!file)return
  if(!/\.pdf$/i.test(file.name)||(file.type&&file.type!=='application/pdf')||file.size>maximum){
   setError('Selecciona un archivo PDF de hasta 8 MB.');return
  }
  setBusy(true);setError('');setMessage('')
  try{
   const response=await fetch(route,{method:'PUT',body:file,headers:{'Content-Type':'application/pdf','X-CV-Visibility':publish?'public':'private'}})
   const result=await response.json().catch(()=>({}))
   if(!response.ok)throw new Error(result.error||'No se pudo guardar el PDF.')
   onChanged(result)
   modal.current.close()
   trigger.current?.focus()
   setMessage('PDF actualizado.')
  }catch(problem){setError(problem.message||'No se pudo guardar el PDF.')}
  finally{setBusy(false)}
 }
 return <>
  <button className="cv-return" type="button" ref={trigger} onClick={open}>{record.pdfAvailable?'Reemplazar PDF':'Subir PDF'}</button>
  {message&&<p className="cv-saved" role="status">{message}</p>}
  <dialog className="cv-editor cv-pdf-upload" ref={modal} aria-labelledby="cv-pdf-heading" onCancel={e=>{e.preventDefault();close()}}>
   <form onSubmit={save} key={message}>
    <header><div><p className="cv-editor-stamp">Solo para ti</p><h2 id="cv-pdf-heading">Cambiar hoja de vida</h2></div><button className="cv-editor-text" type="button" onClick={close} disabled={busy}>Cerrar</button></header>
    <p className="cv-editor-caption">El archivo nuevo reemplazará la descarga; no cambiará el texto de Vista rápida. Acepta PDF de hasta 8 MB.</p>
    <label>Selecciona el PDF <input ref={picker} type="file" accept="application/pdf,.pdf" required onChange={e=>{setFile(e.target.files?.[0]||null);setError('')}} disabled={busy}/></label>
    <label className="cv-pdf-publish"><input type="checkbox" checked={publish} onChange={e=>setPublish(e.target.checked)} disabled={busy}/>Permitir la descarga a visitantes cuando el portafolio sea público</label>
    <p className="cv-editor-caption">Antes de marcar la opción, revisa qué datos personales contiene el PDF.</p>
    {error&&<p className="cv-editor-error" role="alert">{error}</p>}
    <footer><button className="cv-editor-text" type="button" onClick={close} disabled={busy}>Cancelar</button><button className="cv-download" type="submit" disabled={busy||!file}>{busy?'Subiendo…':'Guardar PDF'}</button></footer>
   </form>
  </dialog>
 </>
}
