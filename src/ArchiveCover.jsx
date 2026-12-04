import React from 'react'

const asset=name=>import.meta.env.BASE_URL+'locker-photographic/'+name+'.webp'
const covers={
 exp:{image:'experiencia-cuero',name:'Experiencia'},
 perfil:{image:'sobre-mi-cuero',name:'Sobre mí'},
 formacion:{image:'estudios-agenda',name:'Estudios'},
}
export default function ArchiveCover({section}){
 const cover=covers[section]
 return <span className={'archive-cover-art archive-cover-'+section} data-archive-cover aria-hidden="true">
  <img src={asset(cover.image)} alt="" width="560" height="560" draggable="false"/>
  <span className="archive-cover-stamp"><small>DIARIO</small><b>{cover.name}</b></span>
 </span>
}

export function ArchiveBinding({section}){
 return <>
  <div className="shared-book-flight" aria-hidden="true"><div className="shared-book-hinge"><ArchiveCover section={section}/></div></div>
  {section!=='exp'&&<span className={'shared-book-ribbon shared-book-ribbon-'+section} aria-hidden="true"/>}
 </>
}
