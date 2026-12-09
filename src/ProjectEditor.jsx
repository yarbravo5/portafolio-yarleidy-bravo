import React from 'react'
import RecordEditor from './RecordEditor.jsx'

const fields=[
 ['name','Nombre del proyecto',100],['type','Tipo de proyecto',90],
 ['logo','Logo para la carpeta',0,false,'image'],
 ['summary','En qué consiste',400,false,'note'],['audience','Para quién es útil',350,false,'note'],
 ['problem','El reto',400,true,'note'],['contribution','Mi aporte',600,true,'note'],['outcome','Qué permite hacer',400,true,'note'],
 ['stack','Stack (separa las tecnologías con comas o saltos de línea)',800,false,'note'],
 ['url','Repositorio público del proyecto en GitHub',400,false,'url'],['site','Enlace al sitio o aplicación',400,false,'url'],
]
export default function ProjectEditor(props){
 return <RecordEditor {...props} label="Nueva ficha de proyecto" triggerLabel="Administrar proyectos" initialMode="list" section="Proyectos" fields={fields} endpoint="/api/projects" resultKey="project" triggerClass="archive-add-project project-manage-trigger"/>
}
