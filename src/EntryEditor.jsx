import React from 'react'
import {stack} from './data.js'
import RecordEditor from './RecordEditor.jsx'

const definitions={
 experiencia:{label:'Añadir experiencia',section:'Experiencia',fields:[['company','Empresa u organización',55],['role','Cargo o función',60],['period','Fechas',38],['note','Qué hiciste y qué aportaste',550,true,'note'],['logo','Logo de la organización',0,false,'image']]},
 estudios:{label:'Añadir estudio',section:'Estudios',fields:[['name','Estudio, curso o certificación',78],['institution','Institución',72],['period','Fecha o periodo',30]]},
 tecnologias:{label:'Añadir tecnología',section:'Tecnologías',fields:[['name','Tecnología o herramienta',46],['group','Área',60,true,'select']]},
 areas:{label:'Añadir área',section:'Áreas de Tecnologías',fields:[['name','Nombre del área',65],['tools','Herramientas iniciales, separadas por comas o líneas',800,false,'note'],['logo','Imagen del área',0,false,'image']]},
}

export default function EntryEditor({section,areaOptions=[],...props}){
 const def=definitions[section]
 const fields=section==='tecnologias'?def.fields.map(field=>field[0]==='group'?[...field,[...stack.map((g,i)=>[String(i),g.name]),...areaOptions.map(g=>[g.id,g.name])]]:field):def.fields
 return <RecordEditor {...def} {...props} fields={fields} endpoint={'/api/entries/'+section} resultKey="entry"/>
}
