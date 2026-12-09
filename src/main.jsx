import React,{useEffect,useRef,useState} from 'react'
import {flushSync} from 'react-dom'
import {createRoot} from 'react-dom/client'
import ArchiveBoard from './ArchiveBoard.jsx'
import {projects} from './data.js'
import '@fontsource/pixelify-sans/latin-700.css'
import '@fontsource/caveat/latin-700.css'
import '@fontsource/nunito/latin-400.css'
import '@fontsource/nunito/latin-700.css'
import './style.css'
import './scrapbook.css'
import './project-folder.css'
import './photo-locker.css'
import './retro-cover.css'
import './key-lock.css'
import './cabinet-3d.css'
import './hall-camera.css'
import './dossier-board.css'
import './archive-layout.css'
import {LockerShelves,LockerDoorInside} from './LockerInterior.jsx'
import './editorial-interior.css'
import LockerPersonalities from './LockerPersonalities.jsx'
import './locker-rock.css'
import './cabinet-hardware.css'
import './journal-dossier.css'
import './portfolio-finishes.css'
import './experience-journal.css'
import './archive-binding.css'
import './study-journal.css'
import ProjectTerminal from './ProjectTerminal.jsx'
import './project-terminal.css'
import './project-workspaces.css'
import './locker-arrangement.css'
import './tech-board.css'
import './mobile-portafolio.css'
import RecruiterView from './RecruiterView.jsx'
import RevisionHistory from './RevisionHistory.jsx'
import {portfolioHref,readPortfolioLocation} from './portfolio-links.js'
import {playLockerSound} from './locker-audio.js'

const sections = [
 {id:'perfil',label:'Sobre mí',hue:'gold'},
 {id:'exp',label:'Experiencia',hue:'pink'},
 {id:'formacion',label:'Estudios',hue:'blue'},
 {id:'stack',label:'Tecnologías',hue:'violet'},
 {id:'contacto',label:'Contacto',hue:'tangerine'},
]
const coverLetters = [[["Y", "#292929", "#F2EFE6", -4], ["A", "#202020", "#EBD34D", 3], ["R", "#292929", "#F5F2EB", -2], ["L", "#355D99", "#F1EEE7", 4], ["E", "#D55A42", "#F4F1E9", -3], ["I", "#F2D54B", "#252525", 2], ["D", "#F5F2EB", "#62549B", -5], ["Y", "#272727", "#F4F1E9", 3]], [["B", "#D85B43", "#F1EEE7", -5], ["R", "#292929", "#F4F1E9", 2], ["A", "#F5F2EB", "#55966C", -3], ["V", "#272727", "#F4F1E9", 4], ["O", "#272727", "#E8D05A", -2]]]
function CoverTitle(){
 return <h1 className="cover-title" aria-label="Yarleidy Bravo">
  {coverLetters.map((line,row)=><span className="cover-line" aria-hidden="true" key={row}>
   {line.map(([letter,ink,paper,tilt],i)=><span key={i} className="letter-cut" style={{'--ink':ink,'--paper':paper,'--tilt':tilt+'deg'}}>{letter}</span>)}
  </span>)}
 </h1>
}
function KeyArt(){
 return <svg viewBox="0 0 106 50" className="lock-key" aria-hidden="true" focusable="false">
  <defs><linearGradient id="key-steel" x2=".25" y2="1" gradientUnits="objectBoundingBox">
   <stop stopColor="#fff0ca"/><stop offset=".3" stopColor="#d5b274"/><stop offset=".57" stopColor="#9d723c"/><stop offset=".78" stopColor="#efcd88"/><stop offset="1" stopColor="#795229"/>
  </linearGradient></defs>
  <path fill="url(#key-steel)" fillRule="evenodd" stroke="#553621" strokeWidth="2.2" strokeLinejoin="round"
   d="M4 24l7-6h50C65 8 73 3 84 3a21.5 21.5 0 0 1 0 43c-11 0-19-5-23-15h-9l-4 6h-7v-6h-7l-3 5h-8v-5H11z M84 15a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19z"/>
  <path d="M12 22h49m8-6c5-8 13-11 21-9" fill="none" stroke="#fff0c4" strokeOpacity=".82" strokeWidth="1.6" strokeLinecap="round"/>
 </svg>
}
const reducedMotion=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches
function Portfolio(){
 function respondToControl(e){
  if(e.target.closest?.('.pc-dialog'))return
  if(e.target.closest?.('.case-preview-button,.case-repo,.archive-more,.journal-details-button,.archive-project-pin,.archive-links a,.archive-social a,.training-envelope summary,.case-dialog button,.project-editor button'))playLockerSound(e.target.closest('.training-envelope summary,.case-preview-button')?'paper':'tap')
 }
 const [route]=useState(()=>readPortfolioLocation(window.location.href))
 const [open,setOpen]=useState(false)
 const [near,setNear]=useState(false)
 const approachRef=useRef(null)
 const [unlocking,setUnlocking]=useState(false)
 const unlockTimer=useRef(null)
 const [section,setSection]=useState('perfil')
 const [project,setProject]=useState('gps')
 const [projectFeed,setProjectFeed]=useState({canEdit:false,projects:[],entries:{}})
 useEffect(()=>{
  const controller=new AbortController()
  fetch('/api/projects',{signal:controller.signal}).then(r=>r.ok?r.json():null).then(data=>{if(data&&Array.isArray(data.projects))setProjectFeed({canEdit:data.canEdit===true,projects:data.projects,entries:data.entries||{}})}).catch(()=>{})
  return ()=>controller.abort()
 },[])
 const allProjects=[...projects,...projectFeed.projects]
 function changeRecords(list,op,item){
  if(op==='add')return [item,...list]
  if(op==='edit')return list.map(previous=>previous.id===item.id?item:previous)
  if(op==='restore')return list.some(previous=>previous.id===item.id)?list.map(previous=>previous.id===item.id?item:previous):[item,...list]
  return list.filter(previous=>previous.id!==item)
 }
 function changeProject(op,item){
  setProjectFeed(feed=>({...feed,projects:changeRecords(feed.projects,op,item)}))
  if(op==='remove'&&project===item)setProject('gps')
 }
 function changeEntry(area,op,item){
  setProjectFeed(feed=>({...feed,entries:{...feed.entries,[area]:changeRecords(feed.entries[area]||[],op,item)}}))
 }

 function applyHistory({area,recordId,item}){
  const op=item?'restore':'remove',value=item||recordId
  if(area==='proyectos')changeProject(op,value)
  else changeEntry(area,op,value)
 }

 const openRef=useRef(null), closeRef=useRef(null), sheet=useRef(null), opener=useRef(null)
 const dossierClose=useRef(null), closingJournal=useRef(false), walletReturn=useRef(null)
 const [terminalCycle,setTerminalCycle]=useState(0)
 const terminal=useRef(null),machine=useRef(null),pcExit=useRef(null),pcOpener=useRef(null),pcClosing=useRef(false)
 function alignTerminal(){
   const frame=machine.current,source=pcOpener.current
   if(!frame||!source)return
   const a=source.getBoundingClientRect(),b=frame.getBoundingClientRect()
   frame.style.setProperty('--pc-from-x',(a.x+a.width/2-b.x-b.width/2)+'px')
   frame.style.setProperty('--pc-from-y',(a.y+a.height/2-b.y-b.height/2)+'px')
   frame.style.setProperty('--pc-from-scale',Math.max(.08,Math.min(.38,a.width/b.width)))
 }
 function openTerminal(e){
   if(!terminal.current||terminal.current.open)return
   pcOpener.current=e.currentTarget
   flushSync(()=>setTerminalCycle(v=>v+1))
   terminal.current.showModal()
   alignTerminal()
   if(!reducedMotion())terminal.current.classList.add('pc-entering')
   playLockerSound('pc-on')
   pcExit.current?.focus({preventScroll:true})
 }
 function closeTerminal(){
   const dialog=terminal.current
   if(!dialog?.open||pcClosing.current)return
   playLockerSound('pc-off')
   const done=()=>{
    dialog.close();dialog.classList.remove('pc-entering','pc-leaving');pcClosing.current=false
    pcOpener.current?.focus({preventScroll:true})
   }
   if(reducedMotion()){done();return}
   dialog.classList.remove('pc-entering')
   alignTerminal()
   pcClosing.current=true
   dialog.classList.add('pc-leaving')
   window.setTimeout(done,460)
 }
 const tab=sections.find(s=>s.id===section)
 const current=allProjects.find(p=>p.id===project)||projects[0]
 function toggle(next){
   playLockerSound(next?'open':'close',{instant:reducedMotion()})
   setOpen(next)
   requestAnimationFrame(()=> (next ? closeRef.current : openRef.current)?.focus({preventScroll:true}))
 }
 function finishUnlock(){
   if(unlockTimer.current===null)return
   window.clearTimeout(unlockTimer.current)
   unlockTimer.current=null
   setUnlocking(false)
   toggle(true)
 }
 function activateLock(){
   if(unlockTimer.current!==null||open)return
   playLockerSound('key')
   if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){toggle(true);return}
   setUnlocking(true)
   unlockTimer.current=window.setTimeout(finishUnlock,1240)
 }
 function moveCamera(closer){
   if(open||unlockTimer.current!==null)return
   playLockerSound(closer?'approach':'retreat')
   setNear(closer)
   requestAnimationFrame(()=> (closer ? openRef.current : approachRef.current)?.focus({preventScroll:true}))
 }
 function placeArchiveFlight(dossier,shelf){
   const flight=dossier.querySelector('.shared-book-flight')
   if(!flight||!shelf||!shelf.width)return false
   const target=flight.getBoundingClientRect()
   if(!target.width)return false
   flight.style.setProperty('--cover-x',(shelf.left-target.left)+'px')
   flight.style.setProperty('--cover-y',(shelf.top-target.top)+'px')
   flight.style.setProperty('--cover-scale',shelf.width/target.width)
   return true
 }
 function openFolder(id,e){
   const dossier=sheet.current
   if(!dossier||dossier.open)return
   playLockerSound('paper')
   opener.current=e.currentTarget
   const cover=opener.current.querySelector('[data-archive-cover]')
   const start=cover?.getBoundingClientRect()
   if(cover)dossier.setAttribute('data-bound-book',id)
   else dossier.removeAttribute('data-bound-book')
   flushSync(()=>setSection(id))
   dossier.showModal()
   dossier.scrollTop=0
   if(!reducedMotion()&&placeArchiveFlight(dossier,start)){
    opener.current.classList.add('book-on-desk')
    dossier.classList.add('bound-book-opening')
   }
   dossierClose.current?.focus({preventScroll:true})
 }
 function closeFolder(){
   const dossier=sheet.current
   if(!dossier?.open||closingJournal.current)return
   playLockerSound('stow')
   function finish(){
    dossier.close()
    dossier.classList.remove('journal-closing','bound-book-opening','bound-book-closing')
    dossier.removeAttribute('data-bound-book')
    opener.current?.classList.remove('book-on-desk')
    closingJournal.current=false
    if(!opener.current?.closest('[inert]'))opener.current?.focus({preventScroll:true})
   }
   if(reducedMotion()){finish();return}
   closingJournal.current=true
   dossier.scrollTop=0
   dossier.classList.remove('bound-book-opening')
   const end=opener.current?.querySelector('[data-archive-cover]')?.getBoundingClientRect()
   const shared=placeArchiveFlight(dossier,end)
   dossier.classList.add(shared?'bound-book-closing':'journal-closing')
   window.setTimeout(finish,shared?680:640)
 }
 if(route.quick)return <RecruiterView projects={allProjects} extraExperience={projectFeed.entries.experiencia}
   canManageProjects={projectFeed.canEdit} customProjects={projectFeed.projects} onProjectChange={changeProject}
   editableEntries={projectFeed.entries} onEntryChange={changeEntry}
   onBack={()=>window.location.assign(portfolioHref())}/>
 return <main className={'photo-stage cabinet-stage'+(near?' camera-near':' camera-wide')+(open?' cabinet-is-open':'')} aria-label="Casillero de Yarleidy Bravo" onClick={respondToControl}>
   <div className="school-locker-wall" aria-hidden="true"/>
   <LockerPersonalities/>
   <a className="portfolio-quick-entry" href={portfolioHref({quick:true})}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h12l2 2v14H5zM8 9h8m-8 4h8m-8 4h6"/></svg><span>Vista rápida</span>
   </a>
   {near&&!open&&<button className="camera-back" type="button" onClick={()=>moveCamera(false)}>Volver al pasillo</button>}
   <div className="locker-frame">
    <div className={'locker-scene'+(open?' scene-open':'')}>
     <div className="open-contents cabinet-cavity" id="locker-contents" aria-hidden={!open} inert={!open}>
      <div className="cavity-header">
       <span className="cavity-tag"><i/><b>Archivo personal</b><i/></span>
       <div className="locker-header-controls">
       {projectFeed.canEdit&&<RevisionHistory onRestore={applyHistory} onBeforeOpen={()=>{setSection('perfil')}}/>}
       <button ref={closeRef} className="cabinet-latch" type="button" aria-label="Cerrar casillero" aria-controls="locker-contents" aria-expanded={open} onClick={()=>toggle(false)}>
        <span className="latch-hardware" aria-hidden="true">
         <svg viewBox="0 0 28 25" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4h10v17H11m0-17L4 7v11l7 3V4Z"/><path d="M14 12h11m-4-4 4 4-4 4"/></svg>
        </span><span>Cerrar</span>
       </button>
       </div>
      </div>
      <LockerShelves sections={sections} onOpen={openFolder} onOpenTerminal={openTerminal} techAreas={projectFeed.entries.areas}/>
     </div>
     <div className="hinged-door">
      <div className={'closed-cover'+(unlocking?' unlocking':'')} aria-hidden={open} inert={open}>
       <div className="retro-door">
        <img className="retro-art" src={import.meta.env.BASE_URL+'portada-spider-punk.webp'} alt="" width="1024" height="1536" fetchPriority="high"/>
        <div className="warm-reflection" aria-hidden="true"/>
        <CoverTitle/>
        <div className="cover-namecard" aria-hidden="true"><b>Mi portafolio</b></div>
        <figure className="cover-polaroid"><img src={import.meta.env.BASE_URL+'retrato-portada.webp'} alt="Retrato de Yarleidy Bravo" width="440" height="587"/><figcaption>Bogotá, Colombia</figcaption></figure>
        <button className="retro-lock" ref={openRef} type="button" aria-label="Abrir casillero" inert={!near} onClick={activateLock} aria-controls="locker-contents" aria-expanded={open} aria-disabled={unlocking}/>
        <div className="lock-key-motion" aria-hidden="true" onAnimationEnd={e=>{if(e.animationName==='key-unlock')finishUnlock()}}><KeyArt/></div>
       </div>
       {!near&&<button className="camera-approach" type="button" ref={approachRef} aria-label="Acercarse al casillero de Yarleidy Bravo" onClick={()=>moveCamera(true)}/>}
      </div>
      <LockerDoorInside/>
     </div>
    </div>
   </div>
   <dialog className="locker-dossier" ref={sheet} aria-label={tab.label}
     onCancel={e=>{if(e.target===e.currentTarget){e.preventDefault();if(!walletReturn.current?.())closeFolder()}}}
     onClick={e=>{if(e.target===e.currentTarget&&!walletReturn.current?.())closeFolder()}}>
    <article className="journal-modal">
     <ArchiveBoard key={section} section={section} onBack={closeFolder} backRef={dossierClose} walletReturn={walletReturn} canEdit={projectFeed.canEdit} entries={projectFeed.entries} onEntryChange={changeEntry} onBrowse={()=>playLockerSound('paper')}/>
    </article>
   </dialog>
   <ProjectTerminal cycle={terminalCycle} dialogRef={terminal} machineRef={machine} returnRef={pcExit} project={current} allProjects={allProjects}
    canEdit={projectFeed.canEdit} onRecordChange={changeProject} customProjects={projectFeed.projects} onProject={setProject} onExit={closeTerminal}/>
 </main>
}
createRoot(document.getElementById('root')).render(<Portfolio/>)
