import React,{useId,useRef,useState} from 'react'
import ProjectEditor from './ProjectEditor.jsx'
import ProjectWindow,{safeProjectSite} from './ProjectWindow.jsx'
import {playLockerSound} from './locker-audio.js'

const gpsLogo=import.meta.env.BASE_URL+'proyectos/gps-logo.svg'
const hasWorkspace=p=>['gps','tracker','avances'].includes(p.id)||(p.id.startsWith('custom-')&&Boolean(safeProjectSite(p.site)))
const projectKinds={gps:'Monitoreo de flota',tracker:'Caso de estudio',avances:'Revista digital'}
const firstPane=p=>hasWorkspace(p)?'app':'ficha'
function SystemIcon({kind}) {
 return <svg className="pc-system-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
  {kind==='power'?<path d="M12 3v8m4-5.8a8 8 0 1 1-8 0" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>:
   <><circle cx="12" cy="12" r="10" fill="#112538" stroke="#8facbd"/><path d="M13 3 6.5 13h4.8L10 21l7.5-11h-5z" fill="#e8cf82"/></>}
 </svg>
}
function MetalFolder({id,logo}) {
 const raster=id.startsWith('custom-')&&typeof logo==='string'&&/^data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(logo)?logo:null
 const uid=useId()
 const tones={gps:'#6e8796',tracker:'#8c9f90',avances:'#a38aa2'}
 return <svg className="pc-folder-icon" viewBox="0 0 96 75" aria-hidden="true" focusable="false">
  <defs>
   <linearGradient id={uid+'back'} x1="0" y1="0" x2=".75" y2="1"><stop stopColor="#4f545e"/><stop offset=".45" stopColor="#1b2128"/><stop offset="1" stopColor="#444951"/></linearGradient>
   <linearGradient id={uid+'front'} x1="0" y1=".08" x2=".93" y2=".85"><stop stopColor="#eef0f4"/><stop offset=".28" stopColor="#a8b0ba"/><stop offset=".57" stopColor={tones[id]||'#9aa0a7'}/><stop offset="1" stopColor="#343943"/></linearGradient>
   <linearGradient id={uid+'sheet'} x2=".2" y2="1"><stop stopColor="#fffdf2"/><stop offset="1" stopColor="#c9d0d3"/></linearGradient>
  </defs>
  <path d="M5 18q0-7 7-7h25q5 0 9 5l2 2h34q9 0 9 8v34H5z" fill={'url(#'+uid+'back)'} stroke="#aab3bd" strokeWidth="1.3"/>
  <g fill={'url(#'+uid+'sheet)'} stroke="#c4c8cb" strokeWidth=".75"><rect x="38" y="24" width="43" height="35" rx="4" transform="rotate(12 60 40)"/><rect x="24" y="21" width="45" height="37" rx="3"/><rect x="12" y="21" width="47" height="35" rx="4" transform="rotate(-10 36 40)"/></g>
  <path d="M19 28l28-5m-26 12 18-3m25-4 10 2" stroke="#b6bfc5" strokeWidth="2" strokeLinecap="round"/>
  <path d="M7 34h33q5 0 10 5l6 6h31q7 0 6 7l-3 11q-1 6-8 6H13q-8 0-9-8L2 43q-1-9 5-9z" fill={'url(#'+uid+'front)'} stroke="#d6dde1" strokeWidth="1.3"/>
  <path d="M8 36h31q4 0 9 5l6 6h32M8 62q2 5 7 5h67" fill="none" stroke="#f4f7f4a6" strokeWidth="1"/>
  <path d="M17 56h19m-18 3h10m27-8h26m-31 3h29" stroke="#f0f1ed" strokeOpacity=".37" strokeWidth=".45"/>
  {raster?<><rect x="53" y="45" width="25" height="19" rx="2" fill="#fff6d8" stroke="#233344"/><image x="55" y="46" width="21" height="17" href={raster}/></>:<g transform="translate(66 56)">
   <rect x="-8" y="-6" width="17" height="12" rx="2" fill="#16212b" stroke="#e8edef" strokeOpacity=".61" strokeWidth=".7"/>
   {id==='gps'?<path d="M.5 4s-4-3.5-4-5.6a4 4 0 0 1 8 0C4.5.5.5 4 .5 4zm0-4.9a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4z" fill="#ffabb5"/>:id==='tracker'?<path d="M-4-3h2v6h-2zm4 0h2v4H0zm4 0h2v5H4z" fill="#d2e6a9"/>:<path d="M-4-3h4l1 1 1-1h4v6H2L1 4 0 3h-4z" fill="none" stroke="#ecd7f6" strokeWidth="1"/>}
  </g>}
 </svg>
}

export default function ProjectTerminal({dialogRef,machineRef,returnRef,cycle,project,allProjects,canEdit,onProject,onRecordChange,customProjects,onExit}){
 const [pane,setPane]=useState(()=>firstPane(project)),[part,setPart]=useState(0)
 const [desktop,setDesktop]=useState(true),[start,setStart]=useState(false),[running,setRunning]=useState(false),[reading,setReading]=useState(false)
 const [projectKey,setProjectKey]=useState(project.id),[lastCycle,setLastCycle]=useState(cycle)
 if(lastCycle!==cycle){setLastCycle(cycle);setDesktop(true);setStart(false);setRunning(false);setReading(false)}
 if(projectKey!==project.id){setProjectKey(project.id);setPane(firstPane(project));setPart(0)}
 const isGps=project.id==='gps'
 const deskFocus=useRef(null),appFocus=useRef(null),startButton=useRef(null),startMenu=useRef(null)
 function home(){setReading(false);setDesktop(true);setStart(false);requestAnimationFrame(()=>deskFocus.current?.focus({preventScroll:true}))}
 function launch(next){
  onProject(next.id);setPane(firstPane(next));setPart(0)
  setDesktop(false);setStart(false);setRunning(true)
  requestAnimationFrame(()=>appFocus.current?.focus({preventScroll:true}))
 }
 function toggleStart(){
  if(start){setStart(false);startButton.current?.focus({preventScroll:true});return}
  setStart(true);requestAnimationFrame(()=>startMenu.current?.querySelector('nav button')?.focus({preventScroll:true}))
 }
 function choosePane(next){if(next!==pane){setPane(next);setPart(0)}}
 return <dialog className={'pc-dialog'+(reading&&!desktop?' pc-reading':'')} ref={dialogRef} aria-label="Portátil de proyectos"
  onCancel={e=>{if(e.target===e.currentTarget){e.preventDefault();if(start||!desktop){playLockerSound('pc-click');if(start)toggleStart();else home()}else onExit()}}}
  onClickCapture={e=>{const target=e.target.closest?.('button:not(:disabled), a[href], summary, label, input:not(:disabled), select:not(:disabled)');if(target&&!target.matches('.pc-exit'))playLockerSound(target.dataset.pcCue||'pc-click')}}
  onClick={e=>{if(e.target===e.currentTarget)onExit()}}>
  <div className="pc-machine pc-photo-machine" ref={machineRef}>
   <div className="pc-physical-decals" aria-hidden="true">
    <img src={import.meta.env.BASE_URL+'proyectos/decal-voltaje.svg'} alt=""/>
    <img src={import.meta.env.BASE_URL+'proyectos/decal-afterhours.svg'} alt=""/>
   </div>
   <div className="pc-lid">
    <div className="pc-screen">
     <div className="pc-desktop">
      {desktop?<div className="pc-home">
       <h2 className="pc-home-title" ref={deskFocus} tabIndex={-1}>Proyectos</h2>
       <p className="pc-home-guide">Elige una carpeta para explorar.</p>
       <nav className="pc-folders" aria-label="Carpetas de proyectos">
        {allProjects.map(p=><button type="button" key={p.id} data-pc-cue="pc-open" onClick={()=>launch(p)}><MetalFolder id={p.id} logo={p.logo}/><span className={p.id.startsWith('custom-')?'pc-folder-custom-name':undefined}>{p.name}</span>{projectKinds[p.id]&&<small>{projectKinds[p.id]}</small>}</button>)}
       </nav>
      </div>:<ProjectWindow key={project.id} project={project} pane={pane} choosePane={choosePane} home={home} appFocus={appFocus} part={part} setPart={setPart} hasWorkspace={hasWorkspace(project)} reading={reading} onZoom={()=>setReading(v=>!v)} icon={isGps?<img src={gpsLogo} alt="" width="27" height="27"/>:<MetalFolder id={project.id} logo={project.logo}/>} />}
      {start&&<div className="pc-start-menu" id="pc-start-menu" ref={startMenu}>
       <strong className="pc-menu-heading">PORTAFOLIO</strong>
       <nav aria-label="Aplicaciones del menú Inicio">{allProjects.map(p=><button type="button" key={p.id} data-pc-cue="pc-open" onClick={()=>launch(p)}><MetalFolder id={p.id} logo={p.logo}/><span className={p.id.startsWith('custom-')?'pc-folder-custom-name':undefined}>{p.name}</span></button>)}</nav>
       {canEdit&&<div className="pc-owner"><ProjectEditor records={customProjects}
        onAdded={item=>{onRecordChange('add',item);launch(item)}}
        onUpdated={item=>{onRecordChange('edit',item);launch(item)}}
        onRemoved={id=>{onRecordChange('remove',id);if(project.id===id){setRunning(false);home()}}}/></div>}
      </div>}
     </div>
     <nav className="pc-taskbar" aria-label="Barra de aplicaciones">
      <button className="pc-start" type="button" ref={startButton} aria-expanded={start} aria-controls={start?'pc-start-menu':undefined} onClick={toggleStart}><SystemIcon kind="start"/> <span className="pc-task-label">Inicio</span></button>
      {running&&<button className="pc-active-app" type="button" aria-pressed={!desktop} onClick={()=>{if(!desktop){home();return}setDesktop(false);setStart(false);requestAnimationFrame(()=>appFocus.current?.focus({preventScroll:true}))}}>{isGps?<img className="pc-task-logo" src={gpsLogo} alt=""/>:<MetalFolder id={project.id} logo={project.logo}/>}<span>{project.name}</span></button>}
      <button className="pc-exit" type="button" ref={returnRef} onClick={onExit} aria-label="Apagar portátil y volver al casillero" title="Apagar portátil"><SystemIcon kind="power"/></button>
     </nav>
    </div>
   </div>
  </div>
 </dialog>
}
