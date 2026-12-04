import {test} from 'node:test'
import assert from 'node:assert/strict'
import {githubLogin,githubOwner} from '../cloudflare/github-owner.js'
const origin='https://sample.example.workers.dev'
const env={PUBLIC_ORIGIN:origin,GITHUB_CLIENT_ID:'client-test',GITHUB_CLIENT_SECRET:'secret-test',GITHUB_OWNER_ID:'1234567',PROJECT_OWNER_EMAIL:'owner@example.test',GITHUB_SESSION_KEY:Buffer.alloc(32,91).toString('base64url')}
const now=1800000000000
const headers=opts=>opts.cookies?.map(c=>c.split(';')[0]).join('; ')
const req=(path,options={})=>new Request((options.origin||origin)+path,{method:options.method||'GET',headers:{...(options.cookies?{Cookie:headers(options)}:{}),...(options.headers||{})}})
async function start(){
 const r=await githubLogin(req('/admin/github?return=https://example.net'),env,{now})
 const cookies=r.headers.getSetCookie(), url=new URL(r.headers.get('Location'))
 assert.equal(r.status,302)
 assert.equal(url.origin,'https://github.com')
 assert.equal(url.searchParams.get('redirect_uri'),origin+'/admin/github/callback')
 assert.equal(url.searchParams.get('scope'),'')
 assert.equal(url.searchParams.get('code_challenge_method'),'S256')
 assert.match(url.searchParams.get('code_challenge'),/^[\w-]{43}$/)
 assert.match(cookies[0],/__Host-yb-oauth=.*; Path=\/; Max-Age=600; Secure; HttpOnly; SameSite=Lax/)
 return {url,cookies}
}
async function finish({state,url,cookies,id=1234567,scope='',apiScope='',when=now}={}){
 let calls=0
 const fetcher=async(urlTo,options)=>{
  calls++
  if(calls===1){
   assert.equal(urlTo,'https://github.com/login/oauth/access_token')
   assert.equal(options.method,'POST')
   assert.equal(options.body.get('redirect_uri'),origin+'/admin/github/callback')
   const challenge=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(options.body.get('code_verifier')))).toString('base64url')
   assert.equal(challenge,url.searchParams.get('code_challenge'))
   return Response.json({access_token:'test_mock_token',token_type:'bearer',scope})
  }
  assert.equal(urlTo,'https://api.github.com/user')
  assert.equal(options.headers.Authorization,'Bearer test_mock_token')
  return Response.json({id,login:'some-login-name'},{headers:{'X-OAuth-Scopes':apiScope}})
 }
 const r=await githubLogin(req('/admin/github/callback?code=mock-code&state='+encodeURIComponent(state??url.searchParams.get('state')),{cookies}),env,{now:when,fetcher})
 return {r,calls}
}
test('verifica OAuth, S256 e ID inmutable y emite una cookie de sesión de una hora',async()=>{
 const x=await start(),{r,calls}=await finish(x)
 assert.equal(calls,2)
 assert.equal(r.status,303)
 assert.equal(r.headers.get('Location'),'/?vista=rapida')
 const cookie=r.headers.getSetCookie().find(c=>c.startsWith('__Host-yb-owner='))
 assert.match(cookie,/; Path=\/; Max-Age=3600; Secure; HttpOnly; SameSite=Lax/)
 assert.equal(cookie.includes('test_mock_token'),false)
 assert.deepEqual(await githubOwner(req('/api/projects',{cookies:[cookie]}),env,{now}),{id:'github:1234567',email:'owner@example.test'})
 assert.equal(await githubOwner(req('/api/projects',{cookies:[cookie]}),env,{now:now+3600000}),null)
 assert.equal(await githubOwner(req('/api/projects',{cookies:[cookie],origin:'https://elsewhere.example'}),env,{now}),null)
 assert.equal(await githubOwner(req('/api/projects',{cookies:[cookie]}),{...env,GITHUB_OWNER_ID:'8'},{now}),null)
})
test('rechaza estado falso o caducado sin contactar GitHub',async()=>{
 const x=await start()
 assert.deepEqual(await finish({...x,state:'bad'}).then(({r,calls})=>[r.status,calls]),[403,0])
 assert.deepEqual(await finish({...x,when:now+600000}).then(({r,calls})=>[r.status,calls]),[403,0])
 assert.deepEqual(await finish({...x,cookies:[]}).then(({r,calls})=>[r.status,calls]),[403,0])
})
test('rechaza otras cuentas y scopes de OAuth antes de iniciar sesión',async()=>{
 const x=await start()
 assert.deepEqual(await finish({...x,scope:'repo'}).then(({r,calls})=>[r.status,calls]),[403,1])
 assert.deepEqual(await finish({...x,id:5555}).then(({r,calls})=>[r.status,calls]),[403,2])
 assert.deepEqual(await finish({...x,apiScope:'repo'}).then(({r,calls})=>[r.status,calls]),[403,2])
})
test('no inicia si falta configuración y el cierre de sesión requiere POST de mismo origen',async()=>{
 assert.equal((await githubLogin(req('/admin/github'),{...env,GITHUB_SESSION_KEY:''},{now})).status,403)
 assert.equal((await githubLogin(req('/admin/github/logout'),env,{now})).status,403)
 assert.equal((await githubLogin(req('/admin/github/logout',{method:'POST',headers:{Origin:'https://elsewhere.example'}}),env,{now})).status,403)
 const logout=await githubLogin(req('/admin/github/logout',{method:'POST',headers:{Origin:origin}}),env,{now})
 assert.equal(logout.status,303)
 assert.ok(logout.headers.getSetCookie().every(c=>c.includes('Max-Age=0')))
})
