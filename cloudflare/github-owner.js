const GH_AUTHORIZE='https://github.com/login/oauth/authorize'
const GH_TOKEN='https://github.com/login/oauth/access_token'
const GH_USER='https://api.github.com/user'
// Compatible with Pages runtimes that do not support redirect:'error'.
// Never follow a redirect carrying client credentials or an Authorization header.
const githubRequest={redirect:'manual'}
const isRedirect=r=>r.status>=300&&r.status<400
const providerSignal=()=>{
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),10000)
 return {signal:controller.signal,stop:()=>clearTimeout(timer)}
}
const route='/admin/github'
const stateCookie='__Host-yb-oauth'
const sessionCookie='__Host-yb-owner'
const stateAge=600, sessionAge=3600
const text=new TextEncoder()
const base64url=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
const unbase64=value=>Uint8Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))
const random=()=>base64url(crypto.getRandomValues(new Uint8Array(32)))
function config(request,env){
 const origin=env.PUBLIC_ORIGIN, client=env.GITHUB_CLIENT_ID, secret=env.GITHUB_CLIENT_SECRET
 const id=String(env.GITHUB_OWNER_ID||'')
 const email=env.PROJECT_OWNER_EMAIL?.trim().toLowerCase()
 const key=env.GITHUB_SESSION_KEY
 if(!origin||!client||!secret||!/^[1-9]\d{0,19}$/.test(id)||!email||!/^[\w-]{43}$/.test(key||''))return null
 try{
  if(new URL(request.url).origin!==origin||new URL(origin).origin!==origin||!origin.startsWith('https://'))return null
  return {origin,client,secret,id,email,key:unbase64(key),callback:origin+route+'/callback'}
 }catch{return null}
}
function cookie(request,name){
 const values=(request.headers.get('Cookie')||'').split(';').map(value=>value.trim()).filter(value=>value.startsWith(name+'='))
 return values.length===1?values[0].slice(name.length+1):null
}
const setCookie=(name,val,age)=>name+'='+val+'; Path=/; Max-Age='+age+'; Secure; HttpOnly; SameSite=Lax'
async function hmac(c){
 return crypto.subtle.importKey('raw',c.key,{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])
}
async function sign(c,payload){
 const body=base64url(text.encode(JSON.stringify(payload)))
 const mac=new Uint8Array(await crypto.subtle.sign('HMAC',await hmac(c),text.encode(body)))
 return body+'.'+base64url(mac)
}
async function read(c,value,kind,time){
 if(!value||value.length>2048||!/^[\w-]+\.[\w-]{43}$/.test(value))return null
 try{
  const [body,mac]=value.split('.')
  if(!await crypto.subtle.verify('HMAC',await hmac(c),unbase64(mac),text.encode(body)))return null
  const o=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(unbase64(body)))
  const maxAge=kind==='state'?stateAge:sessionAge
  return o.t===kind&&o.origin===c.origin&&o.app===c.client&&Number.isInteger(o.exp)&&o.exp>time&&o.exp<=time+maxAge?o:null
 }catch{return null}
}
function response(status,body=null,location=null,cookies=[]){
 const headers=new Headers({'Cache-Control':'private, no-store','X-Robots-Tag':'noindex','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','Content-Type':'text/plain; charset=utf-8'})
 if(location)headers.set('Location',location)
 for(const value of cookies)headers.append('Set-Cookie',value)
 return new Response(body,{status,headers})
}
const identity=(c)=>({id:'github:'+c.id,email:c.email})
export async function githubOwner(request,env,{now=Date.now()}={}){
 const c=config(request,env)
 if(!c)return null
 const session=await read(c,cookie(request,sessionCookie),'session',Math.floor(now/1000))
 return session?.sub===c.id?identity(c):null
}
export async function githubLogin(request,env,{fetcher=fetch,now=Date.now()}={}){
 const url=new URL(request.url)
 const action=url.pathname===route?'start':url.pathname===route+'/callback'?'callback':url.pathname===route+'/logout'?'logout':null
 if(!action)return null
 const c=config(request,env), time=Math.floor(now/1000)
 if(!c)return response(403,'El acceso con GitHub no está configurado.')
 if(action==='logout'){
  if(request.method!=='POST'||request.headers.get('Origin')!==c.origin)return response(403,'No se pudo cerrar la sesión.')
  return response(303,null,'/?vista=rapida',[setCookie(sessionCookie,'',0),setCookie(stateCookie,'',0)])
 }
 if(request.method!=='GET')return response(405,'Método no permitido.')
 if(action==='start'){
  const state=random(), verifier=random()
  const challenge=base64url(new Uint8Array(await crypto.subtle.digest('SHA-256',text.encode(verifier))))
  const to=new URL(GH_AUTHORIZE)
  to.search=new URLSearchParams({client_id:c.client,redirect_uri:c.callback,scope:'',state,code_challenge:challenge,code_challenge_method:'S256',allow_signup:'false',prompt:'select_account'})
  const value=await sign(c,{t:'state',origin:c.origin,app:c.client,state,verifier,exp:time+stateAge})
  return response(302,null,to.toString(),[setCookie(stateCookie,value,stateAge)])
 }
 const clear=[setCookie(stateCookie,'',0)]
 // Only report fixed diagnostic codes: never expose callback parameters, tokens or account IDs.
 const reject=(code,message)=>response(403,'No se pudo verificar la cuenta de la propietaria. '+message+'\n\nCódigo: '+code+'.',null,clear)
 const state=url.searchParams.getAll('state'), code=url.searchParams.getAll('code')
 const saved=await read(c,cookie(request,stateCookie),'state',time)
 if(url.searchParams.has('error'))return reject('G1','GitHub no completó la autorización.')
 if(!saved||state.length!==1||state[0]!==saved.state|| !/^[\w-]{43}$/.test(saved.verifier||''))return reject('G2','No se pudo recuperar la sesión de inicio. Vuelve a abrir /admin en el mismo navegador.')
 if(code.length!==1||!(/^[a-zA-Z0-9_-]{1,280}$/).test(code[0]))return reject('G3','GitHub no devolvió una autorización válida.')
 let stage='G4a'
 const upstream=()=>reject(stage,'No se pudo completar la verificación con GitHub.')
 const deadline=providerSignal()
 try{
  const exchange=await fetcher(GH_TOKEN,{
   ...githubRequest,method:'POST',signal:deadline.signal,
   headers:{Accept:'application/json','Content-Type':'application/x-www-form-urlencoded','User-Agent':'Yarleidy-Portfolio-Owner-Login'},
   body:new URLSearchParams({client_id:c.client,client_secret:c.secret,code:code[0],redirect_uri:c.callback,code_verifier:saved.verifier}).toString()
  })
  if(isRedirect(exchange))return reject('G4r','GitHub devolvió una redirección inesperada al verificar el acceso.')
  stage='G4b'
  if(!exchange.headers.get('Content-Type')?.toLowerCase().includes('application/json'))return upstream()
  const data=await exchange.json()
  if(data?.error==='incorrect_client_credentials')return reject('G7','Hay un problema con la configuración del acceso. No necesitas cambiar tu contraseña.')
  if(data?.error==='redirect_uri_mismatch')return reject('G4u','La dirección de regreso no coincide con la configuración de GitHub.')
  if(data?.error==='bad_verification_code')return reject('G4c','GitHub rechazó la autorización de este intento.')
  if(!exchange.ok||data?.error)return upstream()
  // This dedicated app must not have granted scopes, including previously approved scopes.
  if(data.scope!==''||!(/^bearer$/i).test(data.token_type||'')||
     !(/^[\w.-]{12,500}$/).test(data.access_token||''))return reject('G5','La autorización recibida no cumple los requisitos del portafolio.')
  stage='G6'
  const who=await fetcher(GH_USER,{...githubRequest,signal:deadline.signal,
   headers:{Accept:'application/vnd.github+json','User-Agent':'Yarleidy-Portfolio-Owner-Login',Authorization:'Bearer '+data.access_token}})
  if(isRedirect(who)||!who.ok)return upstream()
  if(who.headers.get('X-OAuth-Scopes')?.trim())return reject('G5','La autorización recibida no cumple los requisitos del portafolio.')
  const user=await who.json()
  if(!Number.isSafeInteger(user.id)||String(user.id)!==c.id)return reject('G8','No se reconoció la cuenta autorizada para editar.')
  stage='G9'
  const value=await sign(c,{t:'session',origin:c.origin,app:c.client,sub:c.id,sid:random(),exp:time+sessionAge})
  // Persist only an application session, never a GitHub token/profile.
  return response(303,null,'/?vista=rapida',[...clear,setCookie(sessionCookie,value,sessionAge)])
 }catch{return upstream()}finally{deadline.stop()}
}
