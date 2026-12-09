import {publicRepositoryUrl} from '../shared/github-repository.js'

const specs=[['name',100,1],['type',90,1],['summary',400,0],['audience',350,0],['problem',400,1],['contribution',600,1],['outcome',400,1],['url',400,0],['site',400,0],['stack',800,0],['logo',55000,0]]
const entrySpecs={
 experiencia:[['company',55,1],['role',60,1],['period',38,1],['note',550,1],['logo',55000,0]],
 estudios:[['name',78,1],['institution',72,1],['period',30,1]],
 tecnologias:[['name',46,1],['group',60,1]],
 areas:[['name',65,1],['tools',800,0],['logo',55000,0]],
}
const emptyEntries=()=>({experiencia:[],estudios:[],tecnologias:[],areas:[]})
const json=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
function allowed(req,env){
 const id=req.headers.get('oai-authenticated-user-id')
 const email=req.headers.get('oai-authenticated-user-email')?.trim().toLowerCase()
 return Boolean(id&&email&&email===env.PROJECT_OWNER_EMAIL?.trim().toLowerCase())
}
async function form(req,fields=specs){
 const reader=req.body?.getReader()
 if(!reader)throw Error('Formulario vacío.')
 const decoder=new TextDecoder();let size=0,text=''
 while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>65000){await reader.cancel();throw Error('La ficha es demasiado larga.')}text+=decoder.decode(value,{stream:true})}
 const data=JSON.parse(text+decoder.decode()), result={}
 if(!data || typeof data!=='object' || Array.isArray(data))throw Error('Formulario inválido.')
 for(const [key,max,required] of fields){
  if(data[key]!=null&&typeof data[key]!=='string')throw Error('Formulario inválido.')
  const value=data[key]?.trim()||''
  if((required&&!value)||value.length>max)throw Error('Revisa los campos obligatorios y su longitud.')
  if(key==='url'&&value){
   const repo=publicRepositoryUrl(value)
   if(!repo)throw Error('Usa el enlace HTTPS a la raíz de un repositorio público de GitHub, sin secciones ni parámetros.')
   result[key]=repo;continue
  }
  if(value&&key==='site'){let u;try{u=new URL(value)}catch{throw Error('Usa enlaces HTTPS válidos.')}if(u.protocol!=='https:'||u.username||u.password)throw Error('Usa enlaces HTTPS válidos.')}
  if(key==='logo'&&value&&!raster(value))throw Error('Sube una imagen PNG, JPG o WebP válida.')
  if(value)result[key]=value
 }
 return result
}
function raster(value){
 const match=value.match(/^data:image\/(png|jpeg|webp);base64,([a-z0-9+/]+={0,2})$/i)
 if(!match||match[2].length%4!==0)return false
 try{
  const bytes=atob(match[2])
  return match[1]==='png'?bytes.startsWith('\x89PNG\r\n\x1a\n'):
   match[1]==='jpeg'?bytes.startsWith('\xff\xd8\xff'):
   bytes.startsWith('RIFF')&&bytes.slice(8,12)==='WEBP'
 }catch{return false}
}
const isCustomArea=id=>/^entry-areas-[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)
async function validGroup(item,env){
 if(/^[0-6]$/.test(item.group))return
 if(!isCustomArea(item.group)||!await env.DB.prepare('SELECT id FROM portfolio_projects WHERE id = ?').bind(item.group).first())
  throw Error('Selecciona un área válida.')
}
const uuidPattern='[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}'
const matchesId=(prefix,id)=>typeof id==='string'&&id.startsWith(prefix)&&new RegExp('^'+uuidPattern+'$','i').test(id.slice(prefix.length))
const recordPrefix=area=>area==='proyectos'?'custom-':'entry-'+area+'-'
const itemKey=area=>area==='proyectos'?'project':'entry'
const selectRow=(env,id)=>env.DB.prepare('SELECT id,payload,created_at,rowid AS revision FROM portfolio_projects WHERE id = ?').bind(id).first()
const titleOf=item=>item?.name||item?.company||'Ficha'
const originAllowed=(req,url,env)=>allowed(req,env)&&req.headers.get('origin')===url.origin
const isJson=req=>/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')||'')
const areaInUse="SELECT 1 FROM portfolio_projects WHERE substr(id,1,18)='entry-tecnologias-' AND json_extract(payload,'$.group') = ?"
const applicableUndo=`NOT EXISTS (
 SELECT 1 FROM portfolio_projects newer
 WHERE substr(newer.id,1,8)='history-' AND newer.rowid>?
 AND json_extract(newer.payload,'$.recordId')=?
 AND json_extract(newer.payload,'$.action')!='restored'
 AND NOT EXISTS (SELECT 1 FROM portfolio_projects undone WHERE substr(undone.id,1,8)='history-' AND json_extract(undone.payload,'$.undoOf')=newer.id)
) AND NOT EXISTS (
 SELECT 1 FROM portfolio_projects done WHERE substr(done.id,1,8)='history-' AND json_extract(done.payload,'$.undoOf')=?
)`
function addDependentGuard(guards,args,area,id,after){
 if(area==='areas'&&!after){guards.push('NOT EXISTS ('+areaInUse+')');args.push(id)}
 if(area==='tecnologias'&&after){
  const group=JSON.parse(after.payload).group
  if(!/^[0-6]$/.test(group)){guards.push('EXISTS (SELECT 1 FROM portfolio_projects WHERE id = ?)');args.push(group)}
 }
}
function snapshot(row){return row?{payload:row.payload,createdAt:row.created_at}:null}

// Insert a history row only if every precondition is still true, then mutate the
// record only when that row exists. D1 rolls both statements back on any failure.
async function journal(env,area,id,before,after,action,undo=null){
 const at=Date.now()
 const historyId='history-'+crypto.randomUUID()
 const title=titleOf(JSON.parse((after||before).payload))
 const event={id:historyId,title,area,recordId:id,action,at,before,after,...(undo?{undoOf:undo.id}:{})}
 const guards=[],args=[]
 if(before){
  guards.push('EXISTS (SELECT 1 FROM portfolio_projects WHERE id=? AND payload=? AND created_at=?)')
  args.push(id,before.payload,before.createdAt)
 }else{
  guards.push('NOT EXISTS (SELECT 1 FROM portfolio_projects WHERE id = ?)');args.push(id)
 }
 addDependentGuard(guards,args,area,id,after)
 if(undo){guards.push(applicableUndo);args.push(undo.revision,id,undo.id)}
 const log=env.DB.prepare('INSERT INTO portfolio_projects (id,payload,created_at) SELECT ?,?,? WHERE '+guards.join(' AND '))
  .bind(historyId,JSON.stringify(event),at,...args)
 const hasLog='EXISTS (SELECT 1 FROM portfolio_projects WHERE id = ?)'
 const change=!before?env.DB.prepare('INSERT INTO portfolio_projects (id,payload,created_at) SELECT ?,?,? WHERE '+hasLog).bind(id,after.payload,after.createdAt,historyId):
  after?env.DB.prepare('UPDATE portfolio_projects SET payload=?,created_at=? WHERE id=? AND '+hasLog).bind(after.payload,after.createdAt,id,historyId):
   env.DB.prepare('DELETE FROM portfolio_projects WHERE id=? AND '+hasLog).bind(id,historyId)
 const [,result]=await env.DB.batch([log,change])
 return Boolean(result.meta?.changes)
}
async function mutateRecord(req,url,env,area,id){
 if(!['PATCH','DELETE'].includes(req.method))return json({error:'Método no permitido.'},405)
 if(!originAllowed(req,url,env))return json({error:'Solo la propietaria puede modificar las fichas.'},403)
 if(!matchesId(recordPrefix(area),id))return json({error:'Solo se pueden cambiar las fichas que agregaste.'},404)
 let item,old
 try{old=await selectRow(env,id)}catch{return json({error:'No se pudo leer la ficha.'},503)}
 if(!old)return json({error:'La ficha ya no existe.'},404)
 if(req.method==='PATCH'){
  if(!isJson(req))return json({error:'Formato inválido.'},415)
  try{
   item={...await form(req,area==='proyectos'?specs:entrySpecs[area]),id}
   if(area==='tecnologias')await validGroup(item,env)
  }catch(e){return json({error:e instanceof SyntaxError?'Formulario inválido.':e.message},400)}
 }
 const before=snapshot(old)
 const after=item?{payload:JSON.stringify(item),createdAt:before.createdAt}:null
 if(after?.payload===before.payload)return json({[itemKey(area)]:item})
 try{
  if(!after&&area==='areas'&&await env.DB.prepare(areaInUse+' LIMIT 1').bind(id).first())
   return json({error:'Mueve o elimina las tecnologías añadidas por separado antes de borrar el área.'},409)
  if(!await journal(env,area,id,before,after,item?'updated':'deleted'))
   return json({error:'La ficha o sus dependencias cambiaron. Revisa e intenta de nuevo.'},409)
  return json(item?{[itemKey(area)]:item}:{id})
 }catch{return json({error:item?'No se pudo actualizar la ficha.':'No se pudo eliminar la ficha.'},503)}
}
async function createRecord(req,url,env,area){
 if(req.method!=='POST')return json({error:'Método no permitido.'},405)
 if(!originAllowed(req,url,env))return json({error:'Solo la dueña del casillero puede guardar fichas.'},403)
 if(!isJson(req))return json({error:'Formato inválido.'},415)
 let item
 try{
  item={...await form(req,area==='proyectos'?specs:entrySpecs[area]),id:recordPrefix(area)+crypto.randomUUID()}
  if(area==='tecnologias')await validGroup(item,env)
 }catch(e){return json({error:e instanceof SyntaxError?'Formulario inválido.':e.message},400)}
 try{
  if(!await journal(env,area,item.id,null,{payload:JSON.stringify(item),createdAt:Date.now()},'created'))
   return json({error:'La ficha o sus dependencias cambiaron. Revisa e intenta de nuevo.'},409)
  return json({[itemKey(area)]:item},201)
 }catch{return json({error:'No se pudo guardar la ficha.'},503)}
}
async function listHistory(req,env){
 if(req.method!=='GET')return json({error:'Método no permitido.'},405)
 if(!allowed(req,env))return json({error:'Solo la propietaria puede ver el historial.'},403)
 try{
  const {results}=await env.DB.prepare("SELECT payload FROM portfolio_projects WHERE substr(id,1,8)='history-' ORDER BY rowid DESC LIMIT 75").all()
  const undone=new Set(),latest=new Set()
  const history=results.map(({payload})=>{
   const {id,title,area,action,at,recordId,undoOf}=JSON.parse(payload)
   if(undoOf)undone.add(undoOf)
   const canUndo=action!=='restored'&&!undone.has(id)&&!latest.has(recordId)
   if(canUndo)latest.add(recordId)
   return {id,title,area,action,at,canUndo}
  })
  return json({history})
 }catch{return json({error:'No se pudo leer el historial.'},503)}
}
async function undoHistory(req,url,env,id){
 if(req.method!=='POST')return json({error:'Método no permitido.'},405)
 if(!originAllowed(req,url,env))return json({error:'Solo la propietaria puede deshacer cambios.'},403)
 if(!matchesId('history-',id))return json({error:'No se encontró este cambio.'},404)
 try{
  const row=await selectRow(env,id)
  if(!row)return json({error:'No se encontró este cambio.'},404)
  const event=JSON.parse(row.payload)
  const {area,recordId,before,after}=event
  if(event.action==='restored')return json({error:'Este cambio no se puede deshacer.'},409)
  if(!before&&area==='areas'&&await env.DB.prepare(areaInUse+' LIMIT 1').bind(recordId).first())
   return json({error:'Mueve o elimina las tecnologías vinculadas antes de deshacer la creación del área.'},409)
  if(before&&area==='tecnologias'){
   const tool=JSON.parse(before.payload)
   if(!/^[0-6]$/.test(tool.group)&&!await selectRow(env,tool.group))
    return json({error:'Recupera el área original antes de recuperar esta tecnología.'},409)
  }
  if(!await journal(env,area,recordId,after,before,'restored',{id,revision:row.revision}))
   return json({error:'Hay un cambio posterior o esta versión ya se recuperó. Actualiza el historial.'},409)
  return json({area,recordId,item:before?JSON.parse(before.payload):null})
 }catch{return json({error:'No se pudo deshacer el cambio.'},503)}
}
const cvKey='cv-profile-v1'
const assetBytes=asset=>Uint8Array.from(atob(asset[1]),char=>char.charCodeAt(0))
function validateCv(value){
 const invalid=()=>{throw new Error('Revisa los campos, conserva tu nombre y acorta los textos demasiado largos.')}
 const obj=x=>{if(!x||typeof x!=='object'||Array.isArray(x))invalid();return x}
 const str=(x,n,required=false)=>{
  if(typeof x!=='string'||x.length>n||(required&&!x.trim()))invalid()
  return x.trim()
 }
 const list=(x,n,clean)=>{
  if(!Array.isArray(x)||x.length>n)invalid()
  return x.map(clean)
 }
 const {name,surname,headline,city,phone,email,intro,jobs,education,certifications,skills}=obj(value)
 return {
  name:str(name,55,true),surname:str(surname,55),headline:str(headline,180),city:str(city,90),
  phone:str(phone??'',100),email:str(email??'',130),
  intro:list(intro,7,x=>str(x,2400,true)),
  jobs:list(jobs,16,j=>{
   obj(j);return {company:str(j.company,130,true),role:str(j.role,100),city:str(j.city,90),date:str(j.date,100),items:list(j.items,16,t=>str(t,2100,true))}
  }),
  education:list(education,24,e=>{
   obj(e);return {title:str(e.title,140,true),institution:str(e.institution,140),period:str(e.period,100),note:str(e.note??'',300)}
  }),
  certifications:list(certifications,50,c=>str(c,220,true)),
  skills:list(skills,20,g=>{obj(g);return {area:str(g.area,90,true),tools:list(g.tools,45,t=>str(t,130,true))}})
 }
}
async function currentCv(env,assets){
 const row=env.DB?await env.DB.prepare('SELECT payload FROM portfolio_projects WHERE id=?').bind(cvKey).first():null
 if(row)return JSON.parse(row.payload)
 const source=assets.privateCvProfile||assets.publicCvProfile
 return source?{revision:null,profile:JSON.parse(new TextDecoder().decode(assetBytes(source)))}:null
}
const cvFileKey='vista-rapida/hoja-de-vida.pdf'
const maxCvPdf=8*1024*1024
const flag=value=>value===true||value==='true'
const cvD1Prefix='cv-pdf:'
const cvD1Meta=cvD1Prefix+'meta'
function cvStorage(env){
 if(env.CV_FILES)return env.CV_FILES
 if(!env.DB||env.CV_D1_FILES==='false'||env.CV_D1_FILES===false)return null
 // D1 fallback: small chunks avoid the per-value limit. Only used when R2 isn't available.
 return {
  async head(){
   const meta=await env.DB.prepare('SELECT payload FROM portfolio_projects WHERE id=?').bind(cvD1Meta).first()
   return meta?{customMetadata:JSON.parse(meta.payload)}:null
  },
  async get(){
   const {results}=await env.DB.prepare("SELECT id,payload FROM portfolio_projects WHERE id LIKE 'cv-pdf:%' ORDER BY id").all()
   const meta=results.find(row=>row.id===cvD1Meta)
   if(!meta)return null
   const customMetadata=JSON.parse(meta.payload)
   const chunks=results.filter(row=>row.id!==cvD1Meta)
   if(chunks.length!==customMetadata.count)return null
   const body=new ReadableStream({start(controller){
    for(const chunk of chunks)controller.enqueue(assetBytes([null,chunk.payload]))
    controller.close()
   }})
   return {body,customMetadata}
  },
  async put(_key,bytes,{customMetadata}){
   const chunkSize=384*1024,count=Math.ceil(bytes.length/chunkSize)
   const timestamp=Date.now()
   const insert=env.DB.prepare('INSERT INTO portfolio_projects (id,payload,created_at) VALUES (?,?,?)')
   const statements=[env.DB.prepare("DELETE FROM portfolio_projects WHERE id LIKE 'cv-pdf:%'"),
    insert.bind(cvD1Meta,JSON.stringify({...customMetadata,count}),timestamp)]
   for(let i=0;i<count;i++){
    const chunk=bytes.subarray(i*chunkSize,(i+1)*chunkSize)
    let binary=''
    for(let k=0;k<chunk.length;k+=8192)binary+=String.fromCharCode(...chunk.subarray(k,k+8192))
    statements.push(insert.bind(cvD1Prefix+String(i).padStart(3,'0'),btoa(binary),timestamp))
   }
   await env.DB.batch(statements)
  },
 }
}
async function cvMetadata(env,storage=cvStorage(env)){return storage?await storage.head(cvFileKey):null}
function cvPdfInfo(file,owner,env,assets){
 const inStorage=Boolean(file)
 const visibility=inStorage?(file.customMetadata?.visibility==='public'?'public':'private'):(flag(env.CV_PUBLIC)&&assets.privateCvPdf?'public':'private')
 const available=Boolean(file||assets.privateCvPdf)
 return {pdfAvailable:available&&(owner||(flag(env.CV_PUBLIC)&&visibility==='public')),
  ...(owner&&available?{pdfVisibility:visibility}:{})}
}
async function presentCv(record,owner,env,assets){
 const {phone,email,...safe}=record.profile
 let pdf
 try{pdf=cvPdfInfo(await cvMetadata(env),owner,env,assets)}
 catch{pdf={pdfAvailable:false}}
 return {profile:owner?record.profile:safe,canEdit:owner,revision:owner?record.revision:null,...pdf}
}
const pdfHeaders={'Content-Type':'application/pdf','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex',
 'Content-Disposition':'attachment; filename="CV_Yarleidy_Bravo.pdf"'}
function validCvPdf(chunks,size){
 const bytes=new Uint8Array(size)
 let offset=0
 for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength}
 const decoder=new TextDecoder()
 const header=decoder.decode(bytes.subarray(0,8))
 const end=decoder.decode(bytes.subarray(Math.max(0,size-1024)))
 return /^%PDF-[12]\.\d/.test(header)&&/%%EOF[\t\r\n\f ]*$/.test(end)?bytes:null
}
async function updateCvPdf(req,url,env){
 if(!originAllowed(req,url,env))return json({error:'Solo la propietaria puede reemplazar el PDF.'},403)
 if(!/^application\/pdf(?:\s*;|$)/i.test(req.headers.get('content-type')||''))return json({error:'Sube un PDF válido.'},415)
 const storage=cvStorage(env)
 if(!storage)return json({error:'El almacenamiento de archivos no está disponible.'},503)
 const visibility=req.headers.get('x-cv-visibility')
 if(!['private','public'].includes(visibility))return json({error:'Elige quién puede descargar el PDF.'},400)
 if(Number(req.headers.get('content-length'))>maxCvPdf)return json({error:'El máximo es de 8 MB.'},413)
 try{
  const reader=req.body?.getReader();if(!reader)return json({error:'El archivo está vacío.'},400)
  const chunks=[];let size=0
  while(true){
   const {value,done}=await reader.read();if(done)break
   if((size+=value.byteLength)>maxCvPdf){await reader.cancel();return json({error:'El máximo es de 8 MB.'},413)}
   chunks.push(value)
  }
  const bytes=validCvPdf(chunks,size)
  if(!bytes)return json({error:'El archivo no parece un PDF válido.'},400)
  await storage.put(cvFileKey,bytes,{httpMetadata:{contentType:'application/pdf'},customMetadata:{visibility}})
  return json({pdfAvailable:true,pdfVisibility:visibility})
 }catch{return json({error:'No se pudo guardar el PDF. El archivo anterior no se reemplazó.'},503)}
}
async function cvPdf(req,url,env,assets){
 if(req.method==='PUT')return updateCvPdf(req,url,env)
 if(!['GET','HEAD'].includes(req.method))return new Response(null,{status:405,headers:{Allow:'GET, HEAD, PUT'}})
 const owner=allowed(req,env)
 if(!owner&&!flag(env.CV_PUBLIC))return json({error:'Acceso exclusivo de la propietaria.'},403)
 try{
  const storage=cvStorage(env),file=await cvMetadata(env,storage), info=cvPdfInfo(file,owner,env,assets)
  if(!info.pdfAvailable)return new Response(null,{status:404})
  if(req.method==='HEAD')return new Response(null,{headers:pdfHeaders})
  if(file){
   // Verify the metadata of the exact object fetched, in case the owner replaced it concurrently.
   const object=await storage.get(cvFileKey)
   if(!object||!cvPdfInfo(object,owner,env,{}).pdfAvailable){await object?.body?.cancel();return new Response(null,{status:404})}
   return new Response(object.body,{headers:pdfHeaders})
  }
  return new Response(assetBytes(assets.privateCvPdf),{headers:pdfHeaders})
 }catch{return json({error:'No se pudo leer el PDF.'},503)}
}
async function manageCv(req,url,env,assets){
 if(req.method==='GET'){
  try{
   const current=await currentCv(env,assets)
   return current?json(await presentCv(current,allowed(req,env),env,assets)):json({error:'Perfil no disponible.'},404)
  }catch{return json({error:'No se pudo leer la Vista rápida.'},503)}
 }
 if(req.method!=='PUT')return json({error:'Método no permitido.'},405)
 if(!originAllowed(req,url,env))return json({error:'Solo la propietaria puede editar la Vista rápida.'},403)
 if(!isJson(req))return json({error:'Formato inválido.'},415)
 if(!env.DB)return json({error:'No hay almacenamiento disponible.'},503)
 let value
 try{
  const reader=req.body?.getReader(); if(!reader)throw new Error()
  const decoder=new TextDecoder();let text='',bytes=0
  while(true){
   const {value:chunk,done}=await reader.read();if(done)break
   if((bytes+=chunk.byteLength)>60000){await reader.cancel();return json({error:'El perfil supera el tamaño máximo.'},413)}
   text+=decoder.decode(chunk,{stream:true})
  }
  const body=JSON.parse(text+decoder.decode())
  if(body.revision!==null&&!/^[a-f0-9-]{36}$/.test(body.revision||''))throw new Error()
  value={profile:validateCv(body.profile),revision:body.revision}
 }catch{return json({error:'Revisa los campos y la longitud de los textos.'},400)}
 try{
  const newRecord={profile:value.profile,revision:crypto.randomUUID()}
  const encoded=JSON.stringify(newRecord)
  const result=value.revision===null?
   await env.DB.prepare('INSERT OR IGNORE INTO portfolio_projects (id,payload,created_at) VALUES (?,?,?)').bind(cvKey,encoded,Date.now()).run():
   await env.DB.prepare("UPDATE portfolio_projects SET payload=? WHERE id=? AND json_extract(payload,'$.revision')=?")
    .bind(encoded,cvKey,value.revision).run()
  if(!result.meta?.changes)return json({error:'El perfil cambió en otra pestaña. Copia los cambios que quieras conservar y vuelve a abrir el editor.'},409)
  return json(await presentCv(newRecord,true,env,assets))
 }catch{return json({error:'No se pudo guardar la Vista rápida.'},503)}
}

export async function handle(req,env,assets={}){
 const url=new URL(req.url)
 if(url.pathname==='/api/vista-rapida/datos')return manageCv(req,url,env,assets)
 if(url.pathname==='/api/vista-rapida/hoja-de-vida.pdf')return cvPdf(req,url,env,assets)
 if(url.pathname==='/api/history')return listHistory(req,env)
 const undo=url.pathname.match(/^\/api\/history\/([^/]+)\/undo$/)
 if(undo)return undoHistory(req,url,env,undo[1])
 const projectRecord=url.pathname.match(/^\/api\/projects\/([^/]+)$/)
 const entryRecord=url.pathname.match(/^\/api\/entries\/(experiencia|estudios|tecnologias|areas)\/([^/]+)$/)
 if(projectRecord)return mutateRecord(req,url,env,'proyectos',projectRecord[1])
 if(entryRecord)return mutateRecord(req,url,env,entryRecord[1],entryRecord[2])
 const entrySection=url.pathname.match(/^\/api\/entries\/(experiencia|estudios|tecnologias|areas)$/)?.[1]
 if(entrySection)return createRecord(req,url,env,entrySection)
 if(url.pathname==='/api/projects'){
  if(req.method!=='GET')return createRecord(req,url,env,'proyectos')
  const canEdit=allowed(req,env)
  try{
   const {results}=await env.DB.prepare("SELECT payload FROM portfolio_projects WHERE substr(id,1,8)!='history-' AND id!='cv-profile-v1' AND id NOT LIKE 'cv-pdf:%' ORDER BY created_at DESC,id").all()
   const projects=[],entries=emptyEntries()
   for(const row of results){
    const item=JSON.parse(row.payload)
    const section=item.id?.match(/^entry-(experiencia|estudios|tecnologias|areas)-/)?.[1]
    if(section)entries[section].push(item)
    else if(item.id?.startsWith('custom-'))projects.push(item)
   }
   return json({canEdit,projects,entries})
  }catch{return json({canEdit:false,error:'No se pudieron leer las fichas.'},503)}
 }
 if(!['GET','HEAD'].includes(req.method))return new Response(null,{status:405})
 const item=assets[url.pathname==='/'?'/index.html':url.pathname]
 if(!Array.isArray(item))return new Response('Página no encontrada',{status:404})
 return new Response(req.method==='HEAD'?null:assetBytes(item),{headers:{'Content-Type':item[0],'Cache-Control':item[0].startsWith('text/html')?'private, no-cache':'private, max-age=3600','X-Content-Type-Options':'nosniff'}})
}
