import {test} from 'node:test'
import assert from 'node:assert/strict'
import {handle} from './project-api.js'
const {DatabaseSync}=await import('node:sqlite').catch(()=>({}))
const sqlTest=(name,fn)=>test(name,{skip:!DatabaseSync&&'Las pruebas D1 requieren Node.js 22.13 o superior.'},fn)
function fixture(){
 const db=new DatabaseSync(':memory:')
 db.exec('CREATE TABLE portfolio_projects (id TEXT PRIMARY KEY,payload TEXT NOT NULL,created_at INTEGER NOT NULL)')
 const env={PROJECT_OWNER_EMAIL:'owner@example.com',DB:{
  prepare(sql){
   const prepared=db.prepare(sql)
   const bind=(...args)=>({
    async first(){return prepared.get(...args)||null},
    async all(){return {results:prepared.all(...args)}},
    async run(){return {meta:{changes:prepared.run(...args).changes}}},
   })
   return {...bind(),bind}
  },
  async batch(commands){
   db.exec('BEGIN')
   try{
    const results=[]
    for(const command of commands)results.push(await command.run())
    db.exec('COMMIT')
    return results
   }catch(error){db.exec('ROLLBACK');throw error}
  },
 }}
 return {env,db}
}
const root='https://portfolio.example'
const owner={'oai-authenticated-user-id':'owner-id','oai-authenticated-user-email':'owner@example.com'}
const draft={name:'Ejemplo',type:'Web',problem:'Reto',contribution:'Aporte',outcome:'Resultado'}
const make=(method,headers={},body=draft)=>new Request(root+'/api/projects',{method,headers:method==='GET'?headers:{Origin:root,'Content-Type':'application/json',...headers},body:method==='GET'?undefined:JSON.stringify(body)})
sqlTest('solo la dueña guarda; lectura y validación no dependen de la interfaz',async()=>{
 const {env}=fixture()
 assert.equal((await handle(make('POST'),env)).status,403)
 assert.equal((await handle(make('POST',{'oai-authenticated-user-email':'owner@example.com'}),env)).status,403)
 assert.equal((await handle(make('POST',{...owner,Origin:'https://other.example'}),env)).status,403)
 assert.equal((await handle(make('POST',owner,{...draft,site:'javascript:void(0)'}),env)).status,400)
 assert.equal((await handle(make('POST',owner,draft),env)).status,201)
 let r=await handle(make('GET'),env); assert.equal(r.headers.get('cache-control'),'private, no-store')
 assert.equal((await r.json()).projects[0].name,'Ejemplo')
 assert.equal((await (await handle(make('GET'),env)).json()).canEdit,false)
 assert.equal((await (await handle(make('GET',owner),env)).json()).canEdit,true)
 const page=await handle(new Request(root),env,{'/index.html':['text/html','SG9sYQ==']})
 assert.equal(await page.text(),'Hola')
})

sqlTest('las altas se guardan por sección y exigen la identidad de la propietaria',async()=>{
 const {env}=fixture()
 const post=(section,data,identity=owner,origin=root)=>handle(new Request(root+'/api/entries/'+section,{
  method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...identity},body:JSON.stringify(data),
 }),env)
 const fixtures={
  experiencia:{company:'Empresa de ejemplo',role:'Desarrolladora',period:'2027',note:'Aporte verificable.'},
  estudios:{name:'Curso de ejemplo',institution:'Institución de prueba',period:'2027'},
  tecnologias:{name:'Vitest',group:'0'},
 }
 for(const [section,data] of Object.entries(fixtures)){
  assert.equal((await post(section,data,{})).status,403)
  assert.equal((await post(section,data,{...owner,'oai-authenticated-user-email':'visitante@example.com'})).status,403)
  assert.equal((await post(section,data,owner,'https://externo.example')).status,403)
  const saved=await post(section,data)
  assert.equal(saved.status,201)
  assert.match((await saved.json()).entry.id,new RegExp('^entry-'+section+'-'))
 }
 assert.equal((await post('tecnologias',{name:'Otro',group:'7'})).status,400)
 assert.equal((await post('experiencia',{...fixtures.experiencia,role:''})).status,400)
 assert.equal((await handle(make('POST',owner,draft),env)).status,201)
 const feed=await (await handle(make('GET'),env)).json()
 assert.equal(feed.canEdit,false)
 assert.equal(feed.projects.length,1)
 assert.equal(feed.projects[0].name,'Ejemplo')
 for(const [section,data] of Object.entries(fixtures)){
  assert.equal(feed.entries[section].length,1)
  for(const [field,value] of Object.entries(data))assert.equal(feed.entries[section][0][field],value)
 }
})

sqlTest('solo la propietaria puede actualizar o eliminar fichas creadas desde la página',async()=>{
 const {env,db}=fixture()
 const call=(path,method,body,identity=owner,origin=root)=>handle(new Request(root+path,{
  method,headers:{Origin:origin,'Content-Type':'application/json',...identity},
  ...(body?{body:JSON.stringify(body)}:{}),
 }),env)
 const groups=[
  ['/api/projects','project',draft,'name'],
  ['/api/entries/experiencia','entry',{company:'Organización',role:'Cargo',period:'2027',note:'Aporte'},'company'],
  ['/api/entries/estudios','entry',{name:'Curso',institution:'Institución',period:'2027'},'name'],
  ['/api/entries/tecnologias','entry',{name:'Python',group:'0'},'name'],
 ]
 for(const [path,key,item,label] of groups){
  const created=await (await call(path,'POST',item)).json()
  const id=created[key].id,route=path+'/'+id
  const updated={...item,[label]:'Actualizado'}
  assert.equal((await call(route,'PATCH',updated,{})).status,403)
  assert.equal((await call(route,'DELETE',undefined,{...owner,'oai-authenticated-user-email':'visitor@example.com'})).status,403)
  assert.equal((await call(route,'PATCH',updated,owner,'https://external.example')).status,403)
  assert.equal((await call(route,'PATCH',{...item,[label]:''})).status,400)
  const patch=await call(route,'PATCH',updated)
  assert.equal(patch.status,200)
  assert.equal((await patch.json())[key][label],'Actualizado')
  assert.equal(JSON.parse(db.prepare('SELECT payload FROM portfolio_projects WHERE id=?').get(id).payload)[label],'Actualizado')
  const remove=await call(route,'DELETE')
  assert.equal(remove.status,200)
  assert.equal((await remove.json()).id,id)
  assert.equal(db.prepare('SELECT payload FROM portfolio_projects WHERE id=?').get(id),undefined)
  assert.equal((await call(route,'DELETE')).status,404)
 }
 assert.equal((await call('/api/projects/gps','DELETE')).status,404)
 assert.equal((await call('/api/entries/estudios/entry-tecnologias-12345678-1234-1234-1234-123456789abc','DELETE')).status,404)
})

sqlTest('logos raster y áreas nuevas quedan guardados sin admitir áreas inexistentes',async()=>{
 const {env}=fixture()
 const call=(path,method,body)=>handle(new Request(root+path,{
  method,headers:{Origin:root,'Content-Type':'application/json',...owner},
  ...(body?{body:JSON.stringify(body)}:{}),
 }),env)
 const png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jBN8AAAAASUVORK5CYII='
 const bad=await call('/api/projects','POST',{...draft,logo:'data:image/svg+xml;base64,PHN2Zy8+'})
 assert.equal(bad.status,400)
 const disguised=await call('/api/projects','POST',{...draft,logo:'data:image/png;base64,PHN2Zy8+'})
 assert.equal(disguised.status,400)
 const a=await call('/api/entries/areas','POST',{name:'Seguridad defensiva',tools:'OWASP, análisis de riesgos',logo:png})
 const area=(await a.json()).entry
 assert.equal(a.status,201);assert.equal(area.logo,png)
 assert.equal((await call('/api/projects','POST',{...draft,logo:png,stack:'React, Vite'})).status,201)
 assert.equal((await call('/api/entries/experiencia','POST',{company:'Prueba',role:'Cargo',period:'2027',note:'Aporte',logo:png})).status,201)
 assert.equal((await call('/api/entries/tecnologias','POST',{name:'Herramienta',group:'entry-areas-12345678-1234-1234-1234-123456789abc'})).status,400)
 assert.equal((await call('/api/entries/tecnologias','POST',{name:'Herramienta',group:area.id})).status,201)
 assert.equal((await call('/api/entries/areas/'+area.id,'DELETE')).status,409)
 const feed=await (await call('/api/projects','GET')).json()
 assert.equal(feed.entries.areas[0].name,'Seguridad defensiva')
 assert.equal(feed.entries.tecnologias[0].group,area.id)
 assert.equal(feed.entries.experiencia[0].logo,png)
 assert.equal(feed.projects[0].stack,'React, Vite')
})

test('historial requiere identidad propietaria y origen en escrituras, incluso sin D1',async()=>{
 const env={PROJECT_OWNER_EMAIL:'owner@example.com'}
 assert.equal((await handle(new Request(root+'/api/history'),env)).status,403)
 const h='history-12345678-1234-1234-1234-123456789abc'
 assert.equal((await handle(new Request(root+'/api/history/'+h+'/undo',{method:'POST',headers:{...owner,Origin:'https://ext.example'}}),env)).status,403)
})

const api=(env)=>(path,method='GET',body,identity=owner)=>handle(new Request(root+path,{
 method,headers:{Origin:root,'Content-Type':'application/json',...identity},
 ...(body?{body:JSON.stringify(body)}:{}),
}),env)
const getHistory=async call=>(await (await call('/api/history')).json()).history
const undo=(call,event)=>call('/api/history/'+event.id+'/undo','POST')

sqlTest('deshace edición, borrado y alta sin pisar cambios posteriores ni filtrar versiones a visitantes',async()=>{
 const {env,db}=fixture(),call=api(env)
 const create=await call('/api/projects','POST',draft)
 const {project}=await create.json()
 const createdOn=db.prepare('SELECT created_at FROM portfolio_projects WHERE id=?').get(project.id).created_at
 const path='/api/projects/'+project.id
 const [added]=await getHistory(call)
 assert.equal(added.action,'created')
 assert.equal(added.canUndo,true)
 assert.equal((await call(path,'PATCH',{...draft,name:'Actualizado',contribution:'Texto reservado del historial'})).status,200)
 const [edited,first]=await getHistory(call)
 assert.equal(edited.action,'updated')
 assert.equal(first.canUndo,false)
 assert.equal((await undo(call,added)).status,409)
 assert.equal((await call(path,'DELETE')).status,200)
 const historyResponse=await call('/api/history')
 assert.equal(historyResponse.headers.get('cache-control'),'private, no-store')
 const {history}=await historyResponse.json()
 const [deleted]=history
 assert.equal(deleted.action,'deleted')
 assert.equal(deleted.canUndo,true)
 assert.equal((await call('/api/history','GET',null,{})).status,403)
 assert.equal((await call('/api/history/'+deleted.id+'/undo','POST',null,{})).status,403)
 assert.equal(JSON.stringify(history).includes('Texto reservado del historial'),false)
 const anonymous=await (await call('/api/projects','GET',null,{})).json()
 assert.deepEqual(anonymous.projects,[])
 assert.equal(JSON.stringify(anonymous).includes('history-'),false)
 const restored=await undo(call,deleted)
 assert.equal(restored.status,200)
 assert.deepEqual(await restored.json(),{
  area:'proyectos',recordId:project.id,item:{...project,name:'Actualizado',contribution:'Texto reservado del historial'},
 })
 assert.equal(db.prepare('SELECT created_at FROM portfolio_projects WHERE id=?').get(project.id).created_at,createdOn)
 assert.equal((await undo(call,deleted)).status,409)
 assert.equal((await undo(call,edited)).status,200)
 assert.equal((await getHistory(call)).find(e=>e.id===added.id).canUndo,true)
 assert.equal((await (await undo(call,added)).json()).item,null)
 assert.deepEqual((await (await call('/api/projects')).json()).projects,[])
})

sqlTest('deshacer respeta las dependencias entre áreas y tecnologías y preserva altas antiguas',async()=>{
 const {env,db}=fixture(),call=api(env)
 const legacy={...draft,id:'custom-07ac6a4f-d48b-4a78-9ce5-850b103c4a19'}
 db.prepare('INSERT INTO portfolio_projects VALUES (?,?,?)').run(legacy.id,JSON.stringify(legacy),123)
 assert.equal((await getHistory(call)).length,0)
 const {entry:area}=await (await call('/api/entries/areas','POST',{name:'Área nueva'})).json()
 const [areaCreated]=await getHistory(call)
 const {entry:tool}=await (await call('/api/entries/tecnologias','POST',{name:'Herramienta',group:area.id})).json()
 assert.equal((await undo(call,areaCreated)).status,409)
 assert.equal((await call('/api/entries/tecnologias/'+tool.id,'DELETE')).status,200)
 const [toolDeleted]=await getHistory(call)
 assert.equal((await call('/api/entries/areas/'+area.id,'DELETE')).status,200)
 const [areaDeleted]=await getHistory(call)
 assert.equal((await undo(call,toolDeleted)).status,409)
 assert.equal((await undo(call,areaDeleted)).status,200)
 assert.equal((await undo(call,toolDeleted)).status,200)
 const entries=(await (await call('/api/projects')).json())
 assert.equal(entries.entries.tecnologias[0].id,tool.id)
 assert.equal(entries.projects[0].id,legacy.id)
})

sqlTest('una escritura fallida no deja una revisión huérfana',async()=>{
 const {env,db}=fixture(),call=api(env)
 const {project}=await (await call('/api/projects','POST',draft)).json()
 db.exec(`CREATE TRIGGER fail_write BEFORE UPDATE ON portfolio_projects BEGIN
  SELECT RAISE(ABORT,'fixture: write failed');
 END;`)
 const failed=await call('/api/projects/'+project.id,'PATCH',{...draft,name:'Escritura fallida'})
 assert.equal(failed.status,503)
 const history=await getHistory(call)
 assert.equal(history.length,1)
 assert.equal(history[0].action,'created')
 const {projects}=await (await call('/api/projects')).json()
 assert.equal(projects[0].name,draft.name)
})
test('el PDF original solo se sirve a la propietaria y los contactos no salen en la lectura pública',async()=>{
 const sample='%PDF-ejemplo intacto';
 const assets={privateCvPdf:['application/pdf',btoa(sample)],privateCvProfile:['application/json',btoa('{"name":"Ejemplo","phone":"solo propietaria","email":"privado@example.test"}')]};
 const env={PROJECT_OWNER_EMAIL:'owner@example.com'};
 const path='/api/vista-rapida/hoja-de-vida.pdf'
 assert.equal((await handle(new Request(root+path),env,assets)).status,403)
 assert.equal((await handle(new Request(root+path,{headers:{...owner,'oai-authenticated-user-email':'persona@example.com'}}),env,assets)).status,403)
 assert.equal((await handle(new Request(root+'/privateCvPdf',{headers:owner}),env,assets)).status,404)
 const reader=await (await handle(new Request(root+'/api/vista-rapida/datos'),env,assets)).json()
 assert.equal(reader.canEdit,false)
 assert.equal(reader.pdfAvailable,false)
 assert.deepEqual(reader.profile,{name:'Ejemplo'})
 const found=await handle(new Request(root+path,{headers:owner}),env,assets)
 assert.equal(found.headers.get('Content-Disposition'),'attachment; filename="CV_Yarleidy_Bravo.pdf"')
 assert.equal(found.headers.get('Cache-Control'),'private, no-store')
 assert.equal(await found.text(),sample)
 const editor=await (await handle(new Request(root+'/api/vista-rapida/datos',{headers:owner}),env,assets)).json()
 assert.equal(editor.canEdit,true)
 assert.equal(editor.profile.email,'privado@example.test')
})
sqlTest('Vista rápida permite altas, ediciones y bajas únicamente por la propietaria y persiste la última revisión',async()=>{
 const {env,db}=fixture()
 const base={name:'Ejemplo',surname:'Persona',headline:'Perfil',city:'Bogotá',email:'owner@example.com',phone:'privado',
  intro:['Perfil base'],jobs:[],education:[],certifications:['Linux'],skills:[]}
 const assets={publicCvProfile:['application/json',btoa(JSON.stringify({...base,city:'Bogota'}))]}
 const path=root+'/api/vista-rapida/datos'
 const put=(profile,revision,headers={})=>new Request(path,{method:'PUT',headers:{'Content-Type':'application/json',Origin:root,...headers},body:JSON.stringify({profile,revision})})
 assert.equal((await handle(put(base,null),env,assets)).status,403)
 assert.equal((await handle(put(base,null,{...owner,Origin:'https://other.example'}),env,assets)).status,403)
 assert.equal((await handle(put({...base,name:''},null,owner),env,assets)).status,400)
 const job={company:'Demo',role:'Desarrollo',date:'2026',city:'Bogotá',items:['Documenté el despliegue']}
 const add=await (await handle(put({...base,jobs:[job],certifications:['Linux','Accesibilidad']},null,owner),env,assets)).json()
 assert.equal(add.canEdit,true)
 assert.match(add.revision,/^[a-f0-9-]{36}$/)
 assert.equal(add.profile.jobs[0].company,'Demo')
 assert.equal((await handle(put(base,null,owner),env,assets)).status,409)
 const edit=await (await handle(put({...add.profile,jobs:[{...job,role:'Frontend'}],certifications:['Linux']},add.revision,owner),env,assets)).json()
 assert.notEqual(edit.revision,add.revision)
 assert.equal((await handle(put(base,add.revision,owner),env,assets)).status,409)
 assert.equal(edit.profile.jobs[0].role,'Frontend')
 assert.deepEqual(edit.profile.certifications,['Linux'])
 const remove=await handle(put({...edit.profile,jobs:[]},edit.revision,owner),env,assets)
 assert.equal(remove.status,200)
 const visitor=await (await handle(new Request(path),env,assets)).json()
 assert.deepEqual(visitor.profile.jobs,[])
 assert.equal(visitor.profile.email,undefined)
 assert.equal(visitor.profile.phone,undefined)
 assert.equal(visitor.canEdit,false)
 const publicEntries=await (await handle(make('GET'),env,assets)).json()
 assert.deepEqual(publicEntries.projects,[])
 assert.equal(db.prepare("SELECT COUNT(*) n FROM portfolio_projects WHERE id='cv-profile-v1'").get().n,1)
})
test('reemplazo de CV: permisos, formato, copia binaria intacta y consentimiento de publicación',async()=>{
 const sample='%PDF-1.7\nobj original\n%%EOF\n'
 const next='%PDF-1.7\nobj actualizado\n%%EOF\n'
 const visible='%PDF-2.0\nobj publicado\n%%EOF\n'
 const pdf=new URL('/api/vista-rapida/hoja-de-vida.pdf',root)
 const assets={privateCvPdf:['application/pdf',btoa(sample)],publicCvProfile:['application/json',btoa('{"name":"Ejemplo"}')]}
 let stored=null
 const env={PROJECT_OWNER_EMAIL:'owner@example.com',CV_FILES:{
  async head(){return stored?{customMetadata:stored.meta}:null},
  async put(key,bytes,options){assert.equal(key,'vista-rapida/hoja-de-vida.pdf');stored={bytes:new Uint8Array(bytes),meta:options.customMetadata}},
  async get(){return stored?{body:new Response(stored.bytes).body,customMetadata:stored.meta}:null},
 }}
 const upload=(body,visibility,headers=owner)=>new Request(pdf,{method:'PUT',headers:{Origin:root,'Content-Type':'application/pdf','X-CV-Visibility':visibility,...headers},body})
 const get=(headers={})=>new Request(pdf,{headers})
 assert.equal((await handle(upload(next,'public',{}),env,assets)).status,403)
 assert.equal((await handle(upload(next,'public',{...owner,Origin:'https://other.example'}),env,assets)).status,403)
 assert.equal((await handle(upload(next,'public',{...owner,'Content-Type':'text/html'}),env,assets)).status,415)
 assert.equal((await handle(upload(next,'public',{...owner,'Content-Length':String(9*1024*1024)}),env,assets)).status,413)
 assert.equal((await handle(upload('not a pdf','public'),env,assets)).status,400)
 assert.equal(stored,null)
 const protectedOriginal=await handle(get(owner),env,assets)
 assert.equal(await protectedOriginal.text(),sample)
 assert.equal((await handle(get(),env,assets)).status,403)
 const replaced=await handle(upload(next,'private'),env,assets)
 assert.deepEqual(await replaced.json(),{pdfAvailable:true,pdfVisibility:'private'})
 assert.equal(await (await handle(get(owner),env,assets)).text(),next)
 const publicEnv={...env,CV_PUBLIC:'true'}
 assert.equal((await handle(get(),publicEnv,assets)).status,404)
 const result=await handle(upload(visible,'public'),env,assets)
 assert.equal(result.status,200)
 assert.equal((await handle(get(),env,assets)).status,403)
 assert.equal(await (await handle(get(),publicEnv,assets)).text(),visible)
 const profile=await (await handle(new Request(root+'/api/vista-rapida/datos'),publicEnv,assets)).json()
 assert.equal(profile.pdfAvailable,true)
 assert.equal(profile.canEdit,false)
 assert.equal(profile.pdfVisibility,undefined)
})
sqlTest('la alternativa D1 guarda un PDF fragmentado sin incorporarlo al listado de fichas',async()=>{
 const {env,db}=fixture()
 env.CV_D1_FILES='true';env.CV_PUBLIC='true'
 const pdf=root+'/api/vista-rapida/hoja-de-vida.pdf'
 const upload=text=>new Request(pdf,{method:'PUT',headers:{...owner,Origin:root,'Content-Type':'application/pdf','X-CV-Visibility':'public'},body:text})
 const text='%PDF-1.4\n'+('ab\x00'.repeat(180000))+'\n%%EOF\n'
 assert.equal((await handle(upload(text),env)).status,200)
 assert.ok(db.prepare("SELECT COUNT(*) n FROM portfolio_projects WHERE id LIKE 'cv-pdf:%'").get().n>2)
 assert.deepEqual(await (await handle(make('GET'),env)).json(),{canEdit:false,projects:[],entries:{experiencia:[],estudios:[],tecnologias:[],areas:[]}})
 assert.equal(await (await handle(new Request(pdf),env)).text(),text)
 assert.equal((await handle(upload('%PDF-1.5\nnuevo\n%%EOF\n'),env)).status,200)
 assert.equal(db.prepare("SELECT COUNT(*) n FROM portfolio_projects WHERE id LIKE 'cv-pdf:%'").get().n,2)
})

sqlTest('las fichas aceptan textos editoriales y solo enlazan a la raíz de un repositorio de GitHub',async()=>{
 const {env}=fixture()
 for (const url of [
  'https://example.org/alguien/proyecto',
  'http://github.com/alguien/proyecto',
  'https://github.com/alguien/proyecto/issues',
  'https://github.com/alguien/proyecto?token=privado',
  'https://github.com/alguien',
  'https://github.com/alguien/..',
  'https://github.com@otro.example/alguien/proyecto',
 ]) assert.equal((await handle(make('POST',owner,{...draft,url}),env)).status,400,url)
 const data={...draft,summary:'Resumen de prueba',audience:'Público de prueba',url:'https://github.com/alguien/proyecto.git/'}
 const created=await handle(make('POST',owner,data),env)
 assert.equal(created.status,201)
 const {projects}=await (await handle(make('GET'),env)).json()
 assert.equal(projects[0].summary,data.summary)
 assert.equal(projects[0].audience,data.audience)
 assert.equal(projects[0].url,'https://github.com/alguien/proyecto')
})
