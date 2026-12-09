import React,{useImperativeHandle,useLayoutEffect,useRef,useState} from 'react'
import {profile} from './data.js'
import './contact-wallet.css'

const cards=[
 {id:'linkedin',name:'LinkedIn',mark:'in',first:'Linked',second:'In',spec:'Credencial profesional',field:'Nombre',value:profile.name,note:'Ingeniería de Sistemas',code:'YB–LI',href:profile.linkedin,action:'Ver perfil en LinkedIn',photo:profile.photo},
 {id:'github',name:'GitHub',mark:'GH',first:'Git',second:'Hub',spec:'Registro de código',field:'Usuario',value:'@yarbravo5',note:'Repositorios y proyectos',code:'YB–GH',href:profile.github,action:'Ver perfil en GitHub'},
 {id:'correo',name:'Correo',mark:'@',first:'Correo',second:'Directo',spec:'Ficha de correspondencia',field:'Dirección',value:profile.email,note:'Correo de contacto',code:'YB–CO'},
 {id:'telefono',name:'Teléfono',mark:'☎',first:'Línea',second:'Directa',spec:'Ficha telefónica',field:'Número',value:profile.phone,note:'Bogotá, Colombia',code:'YB–TE'},
]

function CardArtwork({id}){
 return <svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
  {id==='github'?<>
   <circle cx="26" cy="22" r="6"/><circle cx="26" cy="78" r="6"/><circle cx="74" cy="32" r="6"/>
   <path d="M26 28v44m0-12c0-24 48-6 48-22M46 29l-9 10 9 8m13 12 9 9-9 10"/>
  </>:id==='correo'?<>
   <rect x="16" y="26" width="68" height="48" rx="2"/><path d="m18 29 32 24 32-24M18 71l23-20m41 20L59 51m-26 33h34m-21 6h8"/>
  </>:<>
   <circle cx="50" cy="50" r="37"/><circle cx="50" cy="50" r="29" strokeDasharray="3 5"/>
   <path fill="currentColor" stroke="none" d="M35 28c-4 0-10 7-10 12 0 15 20 35 35 35 5 0 12-6 12-10l-11-9-7 6c-8-4-13-9-17-17l6-7z"/>
  </>}
 </svg>
}

function ContactCard({card,detail}){
 const [copyStatus,setCopyStatus]=useState('')
 const emailText=useRef(null),copyButton=useRef(null)
 async function copyEmail(){
  try{
   await navigator.clipboard.writeText(card.value)
   setCopyStatus('Correo copiado.')
   return
  }catch{
   // Clipboard permission can be unavailable in an embedded browser.
   const selection=window.getSelection()
   if(selection&&emailText.current){
    const range=document.createRange()
    range.selectNodeContents(emailText.current)
    selection.removeAllRanges()
    selection.addRange(range)
    let copied=false
    try{copied=document.execCommand('copy')}catch{}
    if(copied){
     selection.removeAllRanges()
     copyButton.current?.focus({preventScroll:true})
     setCopyStatus('Correo copiado.')
     return
    }
   }
   setCopyStatus('Selecciona y copia la dirección.')
  }
 }
 return <article className="wallet-card id-card" data-card={card.id} ref={detail} aria-labelledby="contact-card-title">
  <div className={'id-side'+(card.photo?' has-photo':'')}>
   <span className="id-minimark" aria-hidden="true">YB / {card.mark}</span>
   <div className="id-vignette">{card.photo?
    <img src={card.photo} alt={'Retrato de '+profile.name} width="440" height="587"/>:
    <CardArtwork id={card.id}/>}</div>
   <span className="id-banner">YARLEIDY BRAVO</span>
   <span className="id-barcode" aria-hidden="true"/>
  </div>
  <div className="id-main">
   <header className="id-heading"><h3 id="contact-card-title" aria-label={card.name}><span>{card.first}</span> <em>{card.second}</em></h3><p>{card.spec}</p></header>
   <div className="id-field"><span>{card.field}</span><p ref={emailText} className="wallet-value">{card.value}</p></div>
   <div className="id-bottom">{card.id==='correo'?<>
    <button type="button" className="id-copy-email" ref={copyButton} onClick={copyEmail}>
     <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="7" y="7" width="9" height="9" rx="1.5"/><path d="M13 7V5.5A1.5 1.5 0 0 0 11.5 4h-6A1.5 1.5 0 0 0 4 5.5v6A1.5 1.5 0 0 0 5.5 13H7"/></svg>
     Copiar correo
    </button>
    <p className="id-copy-status" role="status">{copyStatus}</p>
   </>:<><p>{card.note}</p>{card.href&&<a href={card.href} target="_blank" rel="noopener noreferrer">{card.action}</a>}</>}</div>
   <div className="id-microprint"><span>{card.code}</span><span>BOGOTÁ · CO</span></div>
  </div>
  <span className="id-watermark" aria-hidden="true">Yarleidy B.</span>
  <span className="id-stamp" aria-hidden="true">CONTACTO<br/><b>YB</b></span>
  <span className="id-foil" aria-hidden="true">YB</span>
 </article>
}
const reduceMotion=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches

function WalletShell({onSelect,active=null}){
 return <span className="wallet-shell">
  {cards.map((card,i)=>{
   const contents=<><i aria-hidden="true">{card.mark}</i><strong>{card.name}</strong></>
   return onSelect?
    <button type="button" className="wallet-insert" data-card={card.id} data-lifted={active===i} key={card.id}
     aria-label={'Sacar tarjeta de '+card.name} onClick={e=>onSelect(i,e.currentTarget)}>
     {contents}
    </button>:
    <span className="wallet-insert" data-card={card.id} key={card.id}>{contents}</span>
  })}
  <span aria-hidden="true" className="wallet-pocket wallet-pocket-upper"/>
  <span aria-hidden="true" className="wallet-pocket wallet-pocket-lower"><span>Contacto</span></span>
 </span>
}

export function WalletObject(){
 return <span data-archive-cover className="wallet-object" aria-hidden="true"><WalletShell/></span>
}

function pocketTransform(slot,detail){
 const a=slot.getBoundingClientRect(), b=detail.getBoundingClientRect()
 return 'translate('+(a.x-b.x)+'px,'+(a.y-b.y)+'px) scale('+(a.width/b.width)+','+(a.height/b.height)+')'
}

export default function ContactWallet({onBack,backRef,onBrowse,walletReturn}){
 const [selected,setSelected]=useState(null)
 const source=useRef(null),detail=useRef(null),keepCard=useRef(null)
 const flying=useRef(null),stowing=useRef(false)
 const card=selected===null?null:cards[selected]
 function select(i,slot){
  if(selected!==null)return
  source.current=slot;setSelected(i);onBrowse()
 }
 useLayoutEffect(()=>{
  if(selected===null)return
  if(!reduceMotion()){
   const item=detail.current
   const a=pocketTransform(source.current,item)
   flying.current=item.animate([
    {transform:a,opacity:.85},
    {transform:a+' translateY(-38%)',offset:.30,opacity:1},
    {transform:'none',opacity:1}
   ],{duration:450,easing:'cubic-bezier(.23,.76,.26,1)'})
  }
  keepCard.current?.focus({preventScroll:true})
  return ()=>{flying.current?.cancel();flying.current=null}
 },[selected])
 function returnCard(){
  if(selected===null)return false
  if(stowing.current)return true
  stowing.current=true;onBrowse()
  function finish(){
   stowing.current=false;setSelected(null)
   requestAnimationFrame(()=>source.current?.focus({preventScroll:true}))
  }
  if(reduceMotion()){finish();return true}
  flying.current?.cancel()
  const item=detail.current
  const a=pocketTransform(source.current,item)
  const animation=item.animate([
   {transform:'none',opacity:1},
   {transform:a+' translateY(-38%)',offset:.65,opacity:1},
   {transform:a,opacity:.78}
  ],{duration:380,easing:'cubic-bezier(.5,0,.55,1)',fill:'forwards'})
  flying.current=animation
  animation.onfinish=finish
  return true
 }
 useImperativeHandle(walletReturn,()=>returnCard)
 return <section className="contact-wallet" data-reading={!!card}>
  <header className="wallet-heading">
   <button type="button" className="wallet-close" ref={backRef} onClick={onBack} disabled={!!card}>Guardar billetera</button>
  </header>
  <div className="wallet-figure">
   <div className="wallet-flight shared-book-flight" aria-hidden="true"><WalletObject/></div>
   <div className="wallet-settled" inert={!!card}><WalletShell active={selected} onSelect={select}/></div>
  </div>
  <p className="wallet-hint" aria-hidden={!!card}>Elige una tarjeta en la billetera.</p>
  {card&&<div className="wallet-inspect">
   <ContactCard card={card} detail={detail}/>
   <button type="button" className="wallet-return" ref={keepCard} onClick={returnCard}>Guardar tarjeta</button>
  </div>}
 </section>
}
