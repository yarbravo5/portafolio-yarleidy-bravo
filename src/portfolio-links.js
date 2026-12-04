export function readPortfolioLocation(url){
 return {quick:new URL(url).searchParams.get('vista')==='rapida'}
}
export function portfolioHref({quick=false}={},base=window.location.href){
 const url=new URL(base)
 url.search='';url.hash=''
 if(quick)url.searchParams.set('vista','rapida')
 return url.href
}
