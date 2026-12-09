import {readdirSync,readFileSync,mkdirSync,existsSync} from 'node:fs'
import {join,extname,resolve} from 'node:path'
import {buildSync} from 'esbuild'
const types={'.pdf':'application/pdf','.html':'text/html;charset=utf-8','.css':'text/css;charset=utf-8','.js':'application/javascript;charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.woff':'font/woff','.woff2':'font/woff2'}
const assets={}
function walk(dir,prefix=''){
 for(const e of readdirSync(dir,{withFileTypes:true})){
  const key=prefix+'/'+e.name,path=join(dir,e.name)
  if(e.isDirectory())walk(path,key)
  else assets[key]=[types[extname(path)]||'application/octet-stream',readFileSync(path).toString('base64')]
 }
}
walk('dist/client')
// Private source attachments intentionally never enter dist/client or the static asset namespace.
for(const [key,path,type] of [
 ['publicCvProfile','content/cv-publico.json','application/json;charset=utf-8'],
 ['privateCvPdf','private-cv/cv-yarleidy-bravo.pdf','application/pdf'],
 ['privateCvProfile','private-cv/perfil.json','application/json;charset=utf-8'],
]){
 if(existsSync(path))assets[key]=[type,readFileSync(path).toString('base64')]
}
mkdirSync('dist/server',{recursive:true})
buildSync({
 stdin:{
  contents:"import {handle} from './project-api.js';\nconst ASSETS="+JSON.stringify(assets)+";\nexport default {fetch:(request,env)=>handle(request,env,ASSETS)}\n",
  resolveDir:resolve('worker'),
 },
 outfile:'dist/server/index.js',bundle:true,format:'esm',platform:'browser',target:'es2022',
})
