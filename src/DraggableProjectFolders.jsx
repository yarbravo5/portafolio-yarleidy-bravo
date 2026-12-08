import React,{useLayoutEffect,useRef} from 'react'
import {clampFolderPoint,decodeFolderLayout,dragThreshold,folderLayoutKey,fromFolderRatio,nearestFolderPoint,toFolderRatio} from './folder-layout.js'

export default function DraggableProjectFolders({projects,renderFolder,onOpen}){
 const nav=useRef(null),drag=useRef(null),suppress=useRef(null),positions=useRef(null)
 if(positions.current===null){
  try{positions.current=decodeFolderLayout(window.localStorage.getItem(folderLayoutKey))}
  catch{positions.current=new Map()}
 }
 const canMove=()=>window.matchMedia('(min-width: 621px) and (any-pointer: fine)').matches
 function measure(button){
  const area=nav.current,slot=button.parentElement
  const rect=area.getBoundingClientRect()
  const scaleX=rect.width/area.clientWidth||1,scaleY=rect.height/area.clientHeight||1
  return {rect,scaleX,scaleY,slot,
   bounds:{x:Math.max(0,area.clientWidth-button.offsetWidth),y:Math.max(0,area.clientHeight-button.offsetHeight)}}
 }
 function move(button,point,slot){
  button.style.setProperty('--folder-x',`${point.x-slot.offsetLeft}px`)
  button.style.setProperty('--folder-y',`${point.y-slot.offsetTop}px`)
 }
 function refresh(){
  if(!nav.current)return
  for(const b of nav.current.querySelectorAll('[data-folder]')){
   const pos=positions.current.get(b.dataset.folder)
   if(canMove()&&pos){
    const {bounds,slot}=measure(b)
    move(b,fromFolderRatio(pos,bounds),slot)
   }else{
    b.style.removeProperty('--folder-x')
    b.style.removeProperty('--folder-y')
   }
  }
 }
 useLayoutEffect(()=>{
  const ro=new ResizeObserver(refresh),area=nav.current
  ro.observe(area)
  for(const slot of area.children)ro.observe(slot)
  const mq=window.matchMedia('(min-width: 621px) and (any-pointer: fine)')
  mq.addEventListener('change',refresh)
  refresh()
  return ()=>{mq.removeEventListener('change',refresh);ro.disconnect()}
 },[projects])
 function save(button,point,m){
  const obstacles=[...nav.current.querySelectorAll('[data-folder]')].filter(b=>b!==button).map(b=>{
   const r=b.getBoundingClientRect()
   return {x:(r.left-m.rect.left)/m.scaleX,y:(r.top-m.rect.top)/m.scaleY,width:b.offsetWidth,height:b.offsetHeight}
  })
  const end=nearestFolderPoint(point,m.bounds,{width:button.offsetWidth,height:button.offsetHeight},obstacles)
  if(!end){refresh();return}
  positions.current.set(button.dataset.folder,toFolderRatio(end,m.bounds))
  move(button,end,m.slot)
  try{window.localStorage.setItem(folderLayoutKey,JSON.stringify(Object.fromEntries(positions.current)))}catch{}
 }
 function down(e){
  if(e.button!==0||e.pointerType!=='mouse')return
  suppress.current=null
  if(!canMove())return
  const b=e.currentTarget,m=measure(b),r=b.getBoundingClientRect()
  b.setPointerCapture(e.pointerId)
  drag.current={id:e.pointerId,button:b,x:e.clientX,y:e.clientY,
   origin:{x:(r.left-m.rect.left)/m.scaleX,y:(r.top-m.rect.top)/m.scaleY},m,moved:false}
 }
 function onMove(e){
  const d=drag.current
  if(!d||d.id!==e.pointerId||d.button!==e.currentTarget)return
  if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<dragThreshold)return
  if(!d.moved){
   d.moved=true
   d.button.dataset.dragging=''
  }
  d.point=clampFolderPoint({x:d.origin.x+(e.clientX-d.x)/d.m.scaleX,y:d.origin.y+(e.clientY-d.y)/d.m.scaleY},d.m.bounds)
  move(d.button,d.point,d.m.slot)
 }
 function finish(e,cancelled=false){
  const d=drag.current
  if(!d||d.id!==e.pointerId||d.button!==e.currentTarget)return
  drag.current=null
  if(!d.moved)return
  delete d.button.dataset.dragging
  suppress.current=d.button.dataset.folder
  if(cancelled){refresh();return}
  save(d.button,d.point,d.m)
 }
 function keyDown(e){
  if(!canMove()||!e.shiftKey||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  const b=e.currentTarget,m=measure(b),r=b.getBoundingClientRect()
  const x=(r.left-m.rect.left)/m.scaleX,y=(r.top-m.rect.top)/m.scaleY
  save(b,{x:x+({'ArrowLeft':-16,'ArrowRight':16}[e.key]||0),y:y+({'ArrowUp':-16,'ArrowDown':16}[e.key]||0)},m)
 }
 return <nav ref={nav} className="pc-folders pc-folders-movable" aria-label="Carpetas de proyectos">
  {projects.map(p=><div className="pc-folder-slot" key={p.id}><button type="button" data-folder={p.id} aria-keyshortcuts="Shift+ArrowUp Shift+ArrowDown Shift+ArrowLeft Shift+ArrowRight" data-pc-cue="pc-open" onPointerDown={down} onPointerMove={onMove}
   onPointerUp={finishPointer} onPointerCancel={e=>finish(e,true)} onLostPointerCapture={e=>finish(e,true)}
   onKeyDown={keyDown} onClick={e=>{
    if(e.detail!==0&&suppress.current===p.id){suppress.current=null;return}
    onOpen(p)
   }}>{renderFolder(p)}</button></div>)}
 </nav>
 function finishPointer(e){finish(e)}
}
