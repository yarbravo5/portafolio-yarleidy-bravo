import React,{useId,useRef,useState} from 'react'
import './project-editor.css'

async function prepareLogo(file){
 if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>8*1024*1024)throw Error('Usa un archivo PNG, JPG o WebP de hasta 8 MB.')
 const blob=URL.createObjectURL(file)
 try{
  const image=new Image()
  image.src=blob
  await image.decode()
  if(!image.naturalWidth||image.naturalWidth*image.naturalHeight>20000000)throw Error('La imagen tiene demasiados píxeles. Prueba con una más pequeña.')
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  for(const edge of [256,192,128,96]){
   const ratio=Math.min(1,edge/Math.max(image.naturalWidth,image.naturalHeight))
   canvas.width=Math.max(1,Math.round(image.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(image.naturalHeight*ratio))
   ctx.drawImage(image,0,0,canvas.width,canvas.height)
   const data=canvas.toDataURL('image/webp',.8)
   if(data.length<=55000&&data.startsWith('data:image/'))return data
  }
  throw Error('No logré reducir esta imagen; prueba con un logo más pequeño.')
 }finally{URL.revokeObjectURL(blob)}
}

export default function RecordEditor({label,section,fields,endpoint,resultKey,records=[],onAdded,onUpdated,onRemoved,triggerClass='portfolio-owner-add',triggerLabel=label,initialMode='new'}){
 const title=useId(),modal=useRef(null),trigger=useRef(null),first=useRef(null),busy=useRef(false)
 const [mode,setMode]=useState('new'),[selected,setSelected]=useState(null)
 const [saving,setSaving]=useState(false),[confirmDelete,setConfirmDelete]=useState(false),[error,setError]=useState('')
 const [notice,setNotice]=useState('')
 const [logo,setLogo]=useState(undefined),[processing,setProcessing]=useState(false)
 const readVersion=useRef(0)
 const visibleLogo=logo===undefined?selected?.logo:logo
 const titleOf=item=>item?.name||item?.company||'Ficha'
 const heading=mode==='list'?'Mis fichas':mode==='edit'?'Editar ficha':label
 function switchTo(next,item=null){
  readVersion.current++;setLogo(undefined);setProcessing(false)
  setMode(next);setSelected(item);setConfirmDelete(false);setError('')
  requestAnimationFrame(()=>first.current?.focus({preventScroll:true}))
 }
 function show(){
  setNotice('');switchTo(initialMode);modal.current?.showModal()
 }
 async function choosePhoto(event){
  const file=event.currentTarget.files?.[0]
  if(!file)return
  const input=event.currentTarget,v=++readVersion.current
  input.value=''
  setProcessing(true);setError('')
  try{const result=await prepareLogo(file);if(v===readVersion.current)setLogo(result)}
  catch(e){if(v===readVersion.current)setError(e.message||'No se pudo abrir la imagen.')}
  finally{if(v===readVersion.current)setProcessing(false)}
 }
 async function request(method,body){
  if(busy.current)return
  const id=selected?.id
  const recordMode=method!=='POST'
  if(recordMode&&!id)return
  busy.current=true;setSaving(true);setError('')
  try{
   const res=await fetch(endpoint+(recordMode?'/'+encodeURIComponent(id):''),{
    method,headers:{'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})
   })
   const payload=await res.json()
   if(!res.ok)throw Error(payload.error||'No se pudo completar el cambio.')
   if(method==='DELETE'){
    if(payload.id!==id)throw Error('No se pudo confirmar la eliminación.')
    onRemoved?.(id)
    setNotice('Ficha eliminada: '+titleOf(selected))
   }else{
    const item=payload[resultKey]
    if(!item?.id)throw Error('No se pudo confirmar el guardado.')
    ;(recordMode?onUpdated:onAdded)?.(item)
    setNotice((recordMode?'Ficha actualizada: ':'Ficha guardada: ')+titleOf(item))
   }
   modal.current?.close()
  }catch(e){setError(e.message||'No se pudo completar el cambio.')}
  finally{busy.current=false;setSaving(false)}
 }
 return <>
  <button ref={trigger} type="button" className={triggerClass} onClick={show}>{triggerLabel}</button>
  <span className="portfolio-editor-status" role="status">{notice}</span>
  <dialog ref={modal} className="project-editor archive-edit-dialog" aria-labelledby={title}
    onClick={e=>e.stopPropagation()} onCancel={e=>{e.stopPropagation();if(busy.current)e.preventDefault()}}
    onClose={()=>trigger.current?.focus({preventScroll:true})}>
   <header className="portfolio-editor-header">
    <div><p className="editor-tag">Edición privada · {section}</p><h3 id={title}>{heading}</h3></div>
    <button type="button" className="editor-close" aria-label="Cerrar editor" disabled={saving} onClick={()=>modal.current?.close()}>×</button>
   </header>
   <nav className="portfolio-editor-switch" aria-label="Gestionar fichas">
    <button type="button" aria-pressed={mode==='new'} disabled={saving} onClick={()=>switchTo('new')}>Nueva ficha</button>
    <button type="button" aria-pressed={mode!=='new'} disabled={saving} onClick={()=>switchTo('list')}>Editar o eliminar</button>
   </nav>
   {mode==='list'?<section className="portfolio-editor-records">
    <p>Solo aparecen las fichas que agregaste desde la página. El contenido original no cambia aquí.</p>
    {records.length===0?<p>Todavía no has añadido fichas en esta sección.</p>:<ul>
     {records.map(item=><li key={item.id}><span>{titleOf(item)}</span><button type="button" aria-label={'Editar '+titleOf(item)} onClick={()=>switchTo('edit',item)}>Editar</button></li>)}
    </ul>}
   </section>:<form className="portfolio-editor-form" key={selected?.id||mode} onSubmit={e=>{
    e.preventDefault()
    if(processing)return
    const data=Object.fromEntries(new FormData(e.currentTarget))
    if(fields.some(field=>field[4]==='image'))data.logo=visibleLogo||''
    request(mode==='edit'?'PATCH':'POST',data)
   }}>
    <p className="portfolio-edit-help">Los cambios se ven al guardar, sin recargar la página.</p>
    <div className="editor-fields">{fields.map(([name,text,max,required=true,kind,options],i)=><label key={name} className={['note','image'].includes(kind)?'editor-wide':undefined}>
     {text}{!required&&<small> (opcional)</small>}
     {kind==='image'?<span className="editor-logo-field">
      {visibleLogo&&<img src={visibleLogo} alt="Vista previa de la imagen"/>}
      <span><input name={name} type="file" accept="image/png,image/jpeg,image/webp" onChange={choosePhoto}/>
       <small>PNG, JPG o WebP · hasta 8 MB</small></span>
      {visibleLogo&&<button type="button" disabled={processing||saving} onClick={()=>setLogo(null)}>Quitar imagen</button>}
      {processing&&<small role="status">Preparando la imagen…</small>}
     </span>:
     kind==='select'?<select name={name} ref={i===0?first:undefined} defaultValue={selected?.[name]||''} required={required}><option disabled value="">Selecciona un área</option>{options.map(([v,t])=><option key={v} value={v}>{t}</option>)}</select>:
      kind==='note'?<textarea name={name} ref={i===0?first:undefined} rows={3} maxLength={max} required={required} defaultValue={selected?.[name]||''}/>:
      <input name={name} ref={i===0?first:undefined} type={kind==='url'?'url':'text'} maxLength={max} required={required} defaultValue={selected?.[name]||''}/>}
    </label>)}</div>
    {confirmDelete&&<div className="editor-confirm" role="alert">
     <p>¿Eliminar «{titleOf(selected)}»? No se puede deshacer.</p>
     <button type="button" disabled={saving} onClick={()=>setConfirmDelete(false)}>Conservar ficha</button>
     <button type="button" className="editor-delete" disabled={saving} onClick={()=>request('DELETE')}>{saving?'Eliminando…':'Confirmar eliminación'}</button>
    </div>}
    {error&&<p className="editor-error" role="alert">{error}</p>}
    {!confirmDelete&&<div className="editor-actions">
     {mode==='edit'&&<button type="button" className="editor-delete" disabled={saving} onClick={()=>setConfirmDelete(true)}>Eliminar ficha</button>}
     <button type="button" disabled={saving} onClick={()=>modal.current?.close()}>Cancelar</button>
     <button type="submit" disabled={saving||processing}>{saving?'Guardando…':'Guardar ficha'}</button>
    </div>}
   </form>}
  </dialog>
 </>
}
