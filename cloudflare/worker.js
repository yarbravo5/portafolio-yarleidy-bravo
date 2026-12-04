import {handle} from '../worker/project-api.js'
import profile from '../content/cv-publico.json' with {type:'json'}
import {ownerIdentity,identityHeaders} from './access.js'
import {githubLogin,githubOwner} from './github-owner.js'
const authenticate=async(request,env)=>await ownerIdentity(request,env)??await githubOwner(request,env)
const publicCvProfile=['application/json;charset=utf-8',btoa(Array.from(new TextEncoder().encode(JSON.stringify(profile)),byte=>String.fromCharCode(byte)).join(''))]
export default {
 async fetch(request,env){
  const path=new URL(request.url).pathname
  if(path.startsWith('/admin/github')){const result=await githubLogin(request,env);if(result)return result}
  if(path==='/admin'||path==='/admin/'){
   const headers={'Cache-Control':'private, no-store','X-Robots-Tag':'noindex'}
   if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers:{...headers,Allow:'GET, HEAD'}})
   if(!await authenticate(request,env)){
    if(env.GITHUB_CLIENT_ID)return new Response(null,{status:303,headers:{...headers,Location:'/admin/github'}})
    return new Response(request.method==='HEAD'?null:'El acceso de administración no está disponible o no está autorizado.',{status:403,headers})
   }
   return new Response(null,{status:303,headers:{...headers,Location:'/?vista=rapida'}})
  }
  if(path==='/api'||path.startsWith('/api/')){
   const owner=await authenticate(request,env)
   return handle(new Request(request,{headers:identityHeaders(request,owner)}),env,{publicCvProfile})
  }
  // Never expose private files from project source or deployment server artifacts.
  if(/^\/(?:private-cv|\.openai|worker|cloudflare)(?:\/|$)/.test(path))return new Response(null,{status:404})
  return env.ASSETS.fetch(request)
 },
}
