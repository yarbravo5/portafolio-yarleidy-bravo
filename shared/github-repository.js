/* Links to repository roots only. The owner is responsible for confirming
   that a repository is public and represents the project before saving it. */
export function publicRepositoryUrl(value) {
 if(typeof value!=='string')return null
 const match=value.trim().match(/^https:\/\/github\.com\/([a-z\d](?:[a-z\d-]{0,37}[a-z\d])?)\/([a-z\d_.-]{1,100})\/?$/i)
 if(!match||/^(\.|\.\.)$/.test(match[2]))return null
 const repo=match[2].replace(/\.git$/i,'')
 return repo&&repo!=='.'&&repo!=='..'?'https://github.com/'+match[1]+'/'+repo:null
}
