// Access asserts identity only after verified RS256 signature and owner match.
const jwksByIssuer=new Map()
const MAX_TOKEN=16384
const JWKS_TTL=300000
const idHeader='oai-authenticated-user-id'
const emailHeader='oai-authenticated-user-email'
function config(env){
 const issuer=env.ACCESS_ISSUER
 const audience=env.ACCESS_AUDIENCE?.trim()
 const owner=env.PROJECT_OWNER_EMAIL?.trim().toLowerCase()
 const origin=env.PUBLIC_ORIGIN
 if(!/^https:\/\/[a-z0-9][a-z0-9-]{0,62}\.cloudflareaccess\.com$/.test(issuer||'')||
  !audience||!owner||!origin)return null
 try{if(new URL(origin).origin!==origin||!origin.startsWith('https://'))return null}catch{return null}
 return {issuer,audience,owner,origin}
}
function decode(value){
 if(!/^[A-Za-z0-9_-]+$/.test(value))throw new Error('invalid segment')
 return Uint8Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/')),x=>x.charCodeAt(0))
}
const parse=segment=>JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(decode(segment)))
function appToken(request){
 const header=request.headers.get('cf-access-jwt-assertion')
 if(header)return header.trim()
 // An Access application can protect only /admin. Its verified app cookie
 // is then sent to the unprotected public routes on the same hostname.
 const cookies=request.headers.get('cookie')?.split(';')||[]
 const matching=cookies.map(x=>x.trim()).filter(x=>x.startsWith('CF_Authorization='))
 return matching.length===1?matching[0].slice('CF_Authorization='.length):null
}
async function getKeys(issuer,fetcher,now){
 const found=jwksByIssuer.get(issuer)
 if(found&&now<found.until)return found.promise
 const promise=(async()=>{
  const response=await fetcher(issuer+'/cdn-cgi/access/certs',{redirect:'error',signal:AbortSignal.timeout(4500)})
  if(!response.ok)throw new Error('unavailable keys')
  const payload=await response.json()
  if(!Array.isArray(payload.keys)||payload.keys.length===0||payload.keys.length>32)throw new Error('invalid jwks')
  return payload.keys
 })()
 jwksByIssuer.set(issuer,{promise,until:now+JWKS_TTL})
 try{return await promise}catch(error){
  // Short backoff for outages, without keeping a rejected promise for five minutes.
  if(jwksByIssuer.get(issuer)?.promise===promise)jwksByIssuer.set(issuer,{promise,until:now+5000})
  throw error
 }
}
export async function ownerIdentity(request,env,{fetcher=fetch,now=Date.now()}={}){
 const settings=config(env)
 if(!settings||new URL(request.url).origin!==settings.origin)return null
 const token=appToken(request)
 if(!token||token.length>MAX_TOKEN)return null
 try{
  const parts=token.split('.')
  if(parts.length!==3)return null
  const [protectedHeader,payload,signature]=parts
  const header=parse(protectedHeader), claims=parse(payload), time=Math.floor(now/1000)
  if(header.alg!=='RS256'||header.crit!==undefined||!(/^[\w-]{1,150}$/).test(header.kid||''))return null
  const audiences=Array.isArray(claims.aud)?claims.aud:[claims.aud]
  if(claims.iss!==settings.issuer||!audiences.includes(settings.audience)||
    !Number.isInteger(claims.exp)||claims.exp<=time||
    (claims.nbf!==undefined&&(!Number.isInteger(claims.nbf)||claims.nbf>time+30))||
    (claims.iat!==undefined&&(!Number.isInteger(claims.iat)||claims.iat>time+30))||
    (claims.type!==undefined&&claims.type!=='app')||
    typeof claims.sub!=='string'||!claims.sub.trim()||claims.sub.length>150||
    typeof claims.email!=='string'||claims.email.trim().toLowerCase()!==settings.owner)return null
  const keys=await getKeys(settings.issuer,fetcher,now)
  const matching=keys.filter(key=>key.kid===header.kid&&key.kty==='RSA'&&(!key.alg||key.alg==='RS256')&&(!key.use||key.use==='sig'))
  if(matching.length!==1)return null
  const verifiedKey=await crypto.subtle.importKey('jwk',matching[0],{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify'])
  const good=await crypto.subtle.verify('RSASSA-PKCS1-v1_5',verifiedKey,decode(signature),new TextEncoder().encode(protectedHeader+'.'+payload))
  return good?{id:claims.sub,email:settings.owner}:null
 }catch{return null}
}
export function identityHeaders(request,verified){
 const headers=new Headers(request.headers)
 // Ignore externally supplied platform identity, even on valid Access requests.
 for(const name of [...headers.keys()]) if(name.startsWith('oai-authenticated-user-'))headers.delete(name)
 if(verified){headers.set(idHeader,verified.id);headers.set(emailHeader,verified.email)}
 return headers
}
