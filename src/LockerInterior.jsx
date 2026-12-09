import React from 'react'
import ArchiveCover from './ArchiveCover.jsx'
import {WalletObject} from './ContactWallet.jsx'
import {TechBoardObject} from './TechBoard.jsx'
import './locker-interior.css'
import './locker-depth.css'

const rows = [
 {label:'Perfil', ids:['perfil','exp']},
 {label:'Estudios y contacto', ids:['formacion','contacto']},
]

const photoAsset=name=>import.meta.env.BASE_URL+'locker-photographic/'+name+'.webp'

function LaptopShelf({onOpenTerminal}){
 return <div className="fixed-shelf-props pc-shelf-props">
  <div className="pc-shelf-art">
   <img src={photoAsset('repisas-1')} alt="" draggable="false"/>
   <button className="pc-hotspot" type="button" aria-label="Abrir el portátil de proyectos" aria-haspopup="dialog" onClick={onOpenTerminal}><span>Proyectos<span aria-hidden="true"> ›</span></span></button>
  </div>
 </div>
}

export function LockerShelves({sections,onOpen,onOpenTerminal,techAreas}){
 return <nav aria-label="Carpetas del portafolio" className="shelf-nav shelves interior-shelves depth-shelves">
  {rows.map(({label,ids},row)=><div className="shelf-row" data-row={row} key={label}>
   {row===0&&<div className="shelf-warm-light" aria-hidden="true"><i/></div>}
   <div className="shelf-name" aria-hidden="true">{label}</div>
   {row===1&&<button type="button" className="tech-trigger" aria-label="Tecnologías que uso" aria-haspopup="dialog" onClick={e=>onOpen('stack',e)}><TechBoardObject areas={techAreas}/></button>}
   {row===1&&<div className="low-shelf-still-life" aria-hidden="true">
    <img className="shelf-mini-headphones" src={photoAsset('utileria-audifonos')} alt="" draggable="false"/>
    <img className="shelf-school-kit" src={photoAsset('utileria-escolar')} alt="" draggable="false"/>
    <img className="shelf-mini-pencils" src={photoAsset('utileria-lapices')} alt="" draggable="false"/>
   </div>}
   <div className="shelf-folders">
    {ids.map(id=>{
     const section=sections.find(item=>item.id===id)
     if(id==='contacto')return <button key={id} type="button" className="object-folder wallet-shelf-button" aria-label={section.label} aria-haspopup="dialog" onClick={e=>onOpen(id,e)}><WalletObject/></button>
     if(id==='exp'||id==='perfil'||id==='formacion')return <button key={id} type="button" className={'object-folder bound-archive-folder bound-archive-'+id} aria-label={section.label} aria-haspopup="dialog" onClick={e=>onOpen(id,e)}>
      <ArchiveCover section={id}/>
     </button>
     return <button key={id} type="button" className={'object-folder '+section.hue} onClick={e=>onOpen(id,e)}>
      <span className="folder-object real-folder standing-folder landscape-folder">
       <img className="folder-photo" src={photoAsset(`horizontal-${section.hue}`)} alt="" draggable="false"/>
       <span className="object-caption">{section.label}</span>
      </span>
     </button>
    })}
    {row===0&&<LaptopShelf onOpenTerminal={onOpenTerminal}/>}
   </div>
  </div>)}
 </nav>
}

export function LockerDoorInside(){
 return <div className="inner-door interior-door organizer-door" aria-hidden="true">
  <img className="interior-door-photo" src={photoAsset('lateral-biker')} alt="" draggable="false"/>
  <span className="door-stop-shadow">
   <img className="door-stop-decal" src={photoAsset('calca-stop')} alt="" draggable="false"/>
  </span>
 </div>
}
