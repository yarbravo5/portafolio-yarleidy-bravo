import React,{useRef,useState} from 'react'
import {stack} from './data.js'
import EntryEditor from './EntryEditor.jsx'

const asset=n=>import.meta.env.BASE_URL+n
// The same length of yarn runs from tack to tack in reading order.
const basePins=[
 {label:'Desarrollo',x:16.5,y:28,twist:-4,photo:'desarrollo',mark:'01'},
 {label:'Bases de datos',x:38.8,y:25,twist:2,photo:'datos',mark:'02'},
 {label:'Herramientas de IA',x:61.1,y:28,twist:-2.5,photo:'ia',mark:'03'},
 {label:'Analítica y BI',x:83.5,y:25,twist:3,photo:'analitica',mark:'04'},
 {label:'Cloud',x:81.5,y:64,twist:-4,photo:'cloud',mark:'05'},
 {label:'Control de versiones',x:50,y:61,twist:2.5,photo:'versiones',mark:'06'},
 {label:'Sistemas y redes',x:18.5,y:64,twist:-3,photo:'sistemas',mark:'07'},
]
// Each slack curve follows string tension. The right-hand turn is wound around an eyelet.
const point=(pins,i)=>[pins[i].x,pins[i].y]
const baseTether=[
 [[[21,24],[26,29],[31,23]],[[34,19],[37,21],point(basePins,1)]],
 [[[44,20],[49,31],[54,23]],[[56,20],[60,22],point(basePins,2)]],
 [[[66,25],[68,19],[73,22]],[[78,27],[79,20],point(basePins,3)]],
 [[[91,20],[96,32],[94.5,43]],[[95,46],[95,49],[92.7,49]],[[90.3,49],[91.4,45.1],[94.1,47.2]],[[98,51],[92,63],point(basePins,4)]],
 [[[75,68],[70,53],[62,59]],[[58,62],[53,62],point(basePins,5)]],
 [[[44,66],[39,55],[33,58]],[[28,60],[23,61],point(basePins,6)]],
]
const cardsPerBoard=8
const standard=stack.map((g,i)=>({...g,...basePins[i],id:String(i)}))
const splitTools=text=>(text||'').split(/[,;\n]+/).map(v=>v.trim()).filter(Boolean)
const catalog=areas=>[...standard,...areas.map(g=>({id:g.id,name:g.name,label:g.name,logo:g.logo,photo:'nueva-area',values:splitTools(g.tools)}))]
function boardCards(groups,sheet){
 const visible=groups.slice(sheet*cardsPerBoard,(sheet+1)*cardsPerBoard)
 if(sheet===0&&visible.length===7)return visible
 const top=Math.min(4,visible.length),bottom=visible.length-top
 return visible.map((g,i)=>{
  const upper=i<top, count=upper?top:bottom,n=upper?i:count-1-(i-top)
  return {...g,x:50+(n-(count-1)/2)*22.2,y:(upper?29:64)+((i%3)-1)*1.7,
   twist:[-3.4,2.2,-2.4,3.3][i%4],mark:String(sheet*cardsPerBoard+i+1).padStart(2,'0')}
 })
}
function threadFor(pins,i){
 const [x,y]=point(pins,i),[toX,toY]=point(pins,i+1)
 if(y<45&&toY>48){
  const edge=Math.min(96,Math.max(x,toX)+13)
  return [[[edge,Math.max(22,y-4)],[edge+2,toY+3],[toX,toY]]]
 }
 const mid=(x+toX)/2
 return [[[x+(mid-x)*.3,y-4],[mid-(toX-mid)*.35,toY-8],[mid,(y+toY)/2-4]],[[mid+(toX-mid)*.5,toY-3],[toX-(toX-mid)*.38,toY+2],[toX,toY]]]
}
function yarnBetween(pins,from,to,classic){
 const direction=Math.sign(to-from)
 let path='M'+point(pins,from).join(' ')
 for(let i=from;i!==to;i+=direction){
  const j=Math.min(i,i+direction),stitches=classic?baseTether[j]:threadFor(pins,j)
  const segments=direction>0?stitches:stitches.map(([a,b],k)=>[b,a,k===0?point(pins,j):stitches[k-1][2]]).reverse()
  for(const segment of segments)path+=' C'+segment.map(p=>p.join(' ')).join(',')
 }
 return path
}
function BoardFace({select,active,trail,areaRefs,pins,sheet=0}){
 const classic=sheet===0&&pins.length===7
 const allYarn=yarnBetween(pins,0,pins.length-1,classic)
 return <span className={'tech-face'+(classic?'':' tech-reflow')} aria-hidden={select?undefined:true}>
  <span className="tech-board-label"><b>Tecnologías</b><small>QUE USO</small></span>
  <svg className="tech-yarn" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
   <path className="tech-yarn-shadow" d={allYarn} vectorEffect="non-scaling-stroke"/>
   <path className="tech-yarn-thread" d={allYarn} vectorEffect="non-scaling-stroke"/>
   <path className="tech-yarn-fiber" d={allYarn} vectorEffect="non-scaling-stroke"/>
   <path className="tech-yarn-lint" d={allYarn} vectorEffect="non-scaling-stroke"/>
   {classic&&<ellipse cx="93.35" cy="46.9" rx=".59" ry=".92" className="tech-eyelet"/>}
   {trail&&<g className="tech-yarn-motion" key={trail.serial}>
    <path className="tech-yarn-glow" d={trail.d} pathLength="1" vectorEffect="non-scaling-stroke"/>
    <circle className="tech-traveler" r="1"><animateMotion dur="1s" path={trail.d} fill="freeze"/></circle>
   </g>}
  </svg>
  {pins.map((pin,i)=>{
   const css={'--x':pin.x+'%','--y':pin.y+'%','--angle':pin.twist+'deg'}
   const content=<><span className="tech-photo-lip"><img draggable="false" alt="" src={pin.logo||asset('tecnologias/'+pin.photo+'.webp')} className={pin.logo?'tech-area-logo':undefined}/></span><span className="tech-caption">{pin.label}</span><i className="tech-pin" aria-hidden="true"/></>
   return select?<button key={pin.id} ref={el=>{areaRefs.current[pin.id]=el}} type="button" style={css} className="tech-polaroid" data-area={pin.mark} onClick={()=>select(pin.id)}
    aria-label={pin.name} aria-pressed={active===pin.id} aria-controls="tech-notes">{content}</button>:
    <span key={pin.id} className="tech-polaroid" data-area={pin.mark} style={css}>{content}</span>
  })}
 </span>
}

export function TechBoardObject({areas=[]}){
 return <span data-archive-cover className="tech-object" aria-hidden="true"><BoardFace pins={boardCards(catalog(areas),0)}/></span>
}

export default function TechBoard({onBack,backRef,onBrowse,canEdit,entries={},onEntryChange}){
 const [activeKey,setActive]=useState('0')
 const [toolPage,setToolPage]=useState(0)
 const [trail,setTrail]=useState(null)
 const nonce=useRef(0),areaRefs=useRef({})
 const areas=entries.areas||[],groups=catalog(areas)
 const active=Math.max(0,groups.findIndex(g=>g.id===activeKey))
 const group=groups[active],sheet=Math.floor(active/cardsPerBoard),pins=boardCards(groups,sheet)
 const additions=entries.tecnologias||[]
 function select(key,focus=false){
  const index=groups.findIndex(g=>g.id===key)
  if(index<0||index===active)return
  if(Math.floor(index/cardsPerBoard)===sheet)setTrail({serial:++nonce.current,d:yarnBetween(pins,active%cardsPerBoard,index%cardsPerBoard,sheet===0&&pins.length===7)})
  else setTrail(null)
  setActive(key);setToolPage(0);onBrowse()
  if(focus)requestAnimationFrame(()=>areaRefs.current[key]?.focus({preventScroll:true}))
 }
 const toolsFor=(g,items)=>[...new Map([...g.values,...items.filter(item=>item.group===g.id).map(item=>item.name)].map(name=>[name.toLocaleLowerCase('es'),name])).values()]
 const values=toolsFor(group,additions)
 const pageSize=10
 const pages=Math.max(1,Math.ceil(values.length/pageSize))
 const visiblePage=Math.min(toolPage,pages-1)
 function showEdited(item,op){
  const target=groups.find(g=>g.id===item.group)
  const next=op==='add'?[item,...additions]:additions.map(previous=>previous.id===item.id?item:previous)
  onEntryChange('tecnologias',op,item)
  if(!target)return
  select(target.id)
  setToolPage(Math.max(0,Math.floor(toolsFor(target,next).findIndex(name=>name.toLocaleLowerCase('es')===item.name.toLocaleLowerCase('es'))/pageSize)))
 }
 function showArea(item,op){
  onEntryChange('areas',op,item)
  setActive(item.id);setToolPage(0);setTrail(null);onBrowse()
 }
 return <section className="tech-view">
  <div className="tech-view-grid" aria-label="Tecnologías que uso">
   <div className="tech-physical">
    <div className="tech-flight shared-book-flight" aria-hidden="true"><TechBoardObject areas={areas}/></div>
    <div className="tech-interactive" aria-label="Áreas en el tablero" role="group" onKeyDown={e=>{
     const n={ArrowRight:active+1,ArrowDown:active+1,ArrowLeft:active-1,ArrowUp:active-1,Home:0,End:groups.length-1}[e.key]
     if(n===undefined)return
     e.preventDefault();if(groups[n])select(groups[n].id,true)
    }}><BoardFace select={select} active={group.id} trail={trail} areaRefs={areaRefs} pins={pins} sheet={sheet}/></div>
    <button className="tech-close" type="button" aria-label="Cerrar tablero" ref={backRef} onClick={onBack}>
     <span className="tech-close-badge" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="m5 5 10 10M15 5 5 15"/></svg></span>
    </button>
   </div>
   <aside className="tech-ledger">
    <div id="tech-notes" className="tech-notes" aria-live="polite">
     <div className="tech-note-zoom" key={active}><p className="tech-index">ÁREA {String(active+1).padStart(2,'0')} / {String(groups.length).padStart(2,'0')}</p>
     <h2>{group.name}</h2>
     {values.length===0&&<p className="tech-unfilled">Aún no hay herramientas en esta área.</p>}
     <ul className="tech-tool-list">{values.slice(visiblePage*pageSize,(visiblePage+1)*pageSize).map(tool=><li key={tool}>{tool}</li>)}</ul></div>
    </div>
    {pages>1&&<nav className="tech-steps tech-tool-pages" aria-label="Páginas de esta área"><button type="button" disabled={!visiblePage} onClick={()=>setToolPage(visiblePage-1)}>‹</button><output aria-live="polite">{visiblePage+1} / {pages}</output><button type="button" disabled={visiblePage+1===pages} onClick={()=>setToolPage(visiblePage+1)}>›</button></nav>}
    <nav className="tech-steps" aria-label="Recorrer el hilo rojo">
     <button type="button" aria-disabled={active===0} onClick={()=>groups[active-1]&&select(groups[active-1].id)}>Anterior</button>
     <button type="button" aria-disabled={active===groups.length-1} onClick={()=>groups[active+1]&&select(groups[active+1].id)}>Siguiente área</button>
    </nav>
    {canEdit&&<div className="tech-owner-tools"><EntryEditor section="tecnologias" records={additions} areaOptions={areas}
     onAdded={item=>showEdited(item,'add')} onUpdated={item=>showEdited(item,'edit')}
     onRemoved={id=>onEntryChange('tecnologias','remove',id)}/>
     <EntryEditor section="areas" records={areas} onAdded={item=>showArea(item,'add')} onUpdated={item=>showArea(item,'edit')}
      onRemoved={id=>{onEntryChange('areas','remove',id);if(activeKey===id){setActive('0');setTrail(null);setToolPage(0)}}}/></div>}
   </aside>
  </div>
 </section>
}
