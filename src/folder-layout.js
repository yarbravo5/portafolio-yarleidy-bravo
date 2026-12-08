const clamp=(n,min,max)=>Math.min(max,Math.max(min,n))
export const dragThreshold=5
export const folderLayoutKey='portfolio:desktop-folder-positions:1'

export function clampFolderPoint(point,bounds){
 return {x:clamp(point.x,0,bounds.x),y:clamp(point.y,0,bounds.y)}
}
export function toFolderRatio(point,bounds){
 const p=clampFolderPoint(point,bounds)
 return {x:bounds.x?p.x/bounds.x:0,y:bounds.y?p.y/bounds.y:0}
}
export function fromFolderRatio(ratio,bounds){
 return clampFolderPoint({x:ratio.x*bounds.x,y:ratio.y*bounds.y},bounds)
}
export function decodeFolderLayout(raw){
 try{
  const object=JSON.parse(raw)
  if(!object||typeof object!=='object'||Array.isArray(object))return new Map()
  return new Map(Object.entries(object).filter(([id,p])=>id.length<=100&&p&&Number.isFinite(p.x)&&Number.isFinite(p.y)).map(([id,p])=>[id,clampFolderPoint(p,{x:1,y:1})]))
 }catch{return new Map()}
}
export function nearestFolderPoint(point,bounds,size,obstacles){
 const p=clampFolderPoint(point,bounds)
 const xs=[p.x,0,bounds.x],ys=[p.y,0,bounds.y]
 for(const item of obstacles){
  xs.push(item.x-size.width-1,item.x+item.width+1)
  ys.push(item.y-size.height-1,item.y+item.height+1)
 }
 const free=(x,y)=>!obstacles.some(r=>x<r.x+r.width&&x+size.width>r.x&&y<r.y+r.height&&y+size.height>r.y)
 let best=null,distance=Infinity
 for(const x of xs)for(const y of ys){
  if(x<0||x>bounds.x||y<0||y>bounds.y||!free(x,y))continue
  const d=(x-p.x)**2+(y-p.y)**2
  if(d<distance){distance=d;best={x,y}}
 }
 return best
}
