import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ownerIdentity,identityHeaders} from '../cloudflare/access.js'
const jwtKey=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify'])
const publicJwk={...await crypto.subtle.exportKey('jwk',jwtKey.publicKey),kid:'testing-key',use:'sig'}
const origin='https://portafolio.test.workers.dev'
const issuer='https://test-team.cloudflareaccess.com'
const env={PUBLIC_ORIGIN:origin,ACCESS_ISSUER:issuer,ACCESS_AUDIENCE:'owner-app',PROJECT_OWNER_EMAIL:'owner@example.test'}
const now=1800000000000
const current=Math.floor(now/1000)
const claims={iss:issuer,aud:['owner-app'],sub:'owner-subject',email:'owner@example.test',type:'app',exp:current+120}
const base64=value=>Buffer.from(value).toString('base64url')
async function token(payload=claims,header={alg:'RS256',kid:'testing-key'}){
 const body=base64(JSON.stringify(header))+'.'+base64(JSON.stringify(payload))
 const sig=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',jwtKey.privateKey,new TextEncoder().encode(body))
 return body+'.'+base64(sig)
}
const fetcher=async url=>{assert.equal(url,issuer+'/cdn-cgi/access/certs');return Response.json({keys:[publicJwk]})}
const opts={now,fetcher}
const req=(headers={},url=origin+'/api/projects')=>new Request(url,{headers})
test('anonimato y encabezados simulados no conceden permisos',async()=>{
 const r=req({'oai-authenticated-user-id':'untrusted','oai-authenticated-user-email':'owner@example.test'})
 assert.equal(await ownerIdentity(r,env,opts),null)
 assert.equal(identityHeaders(r,null).has('oai-authenticated-user-email'),false)
})
test('Access valida tanto el encabezado de /admin como la cookie de la app',async()=>{
 const signed=await token()
 const owner={id:'owner-subject',email:'owner@example.test'}
 assert.deepEqual(await ownerIdentity(req({'Cf-Access-Jwt-Assertion':signed},origin+'/admin'),env,opts),owner)
 const request=req({cookie:'theme=dark; CF_Authorization='+signed,'oai-authenticated-user-id':'replacement'})
 assert.deepEqual(await ownerIdentity(request,env,opts),owner)
 assert.equal(identityHeaders(request,owner).get('oai-authenticated-user-id'),owner.id)
})
test('rechaza otro origen, otro correo, otra audiencia y JWT vencidos',async()=>{
 for(const edit of [{email:'someone@example.test'},{aud:['unknown']},{exp:current-1},{iss:'https://another.cloudflareaccess.com'},{nbf:current+31},{type:'org'}]){
  assert.equal(await ownerIdentity(req({'Cf-Access-Jwt-Assertion':await token({...claims,...edit})}),env,opts),null)
 }
 const signed=await token()
 assert.equal(await ownerIdentity(req({'Cf-Access-Jwt-Assertion':signed},'https://another.workers.dev/api/projects'),env,opts),null)
 assert.equal(await ownerIdentity(req({'Cf-Access-Jwt-Assertion':signed}),{...env,ACCESS_AUDIENCE:''},opts),null)
})
test('rechaza una firma alterada, un algoritmo inesperado y cookies ambiguas',async()=>{
 const signed=await token()
 const swapped=signed.split('.');swapped[2]=(swapped[2][0]==='A'?'B':'A')+swapped[2].slice(1)
 assert.equal(await ownerIdentity(req({'Cf-Access-Jwt-Assertion':swapped.join('.')}),env,opts),null)
 const invalidAlg=await token(claims,{alg:'HS256',kid:'testing-key'})
 assert.equal(await ownerIdentity(req({'Cf-Access-Jwt-Assertion':invalidAlg}),env,opts),null)
 assert.equal(await ownerIdentity(req({cookie:'CF_Authorization='+signed+'; CF_Authorization='+signed}),env,opts),null)
})
