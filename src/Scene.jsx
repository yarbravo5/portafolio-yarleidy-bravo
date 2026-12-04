import React from 'react'

export function Hall(){
 return <div className="hall" aria-hidden="true">
  <div className="hall-ceiling"><i/><i/><i/></div><div className="hall-wall"/><div className="hall-floor"/><div className="window-glow"/><div className="hall-dust"><i/><i/><i/><i/><i/></div>
  <div className="locker-bank bank-left">{[11,12,13,14,15,16].map(n=><div key={n} className="hall-locker"><span>{n}</span><i/><i/><b/></div>)}</div>
  <div className="locker-bank bank-right">{[18,19,20,21,22,23].map(n=><div key={n} className="hall-locker"><span>{n}</span><i/><i/><b/></div>)}</div>
  <div className="hall-sign"><span aria-hidden="true">✦</span> LABORATORIO DE DESARROLLO</div>
 </div>
}

export function Camera(){
 return <span className="camera-cutout" aria-hidden="true"><svg viewBox="0 0 106 79">
  <defs><pattern id="halftone" width="3.5" height="3.5" patternUnits="userSpaceOnUse"><circle cx="1.4" cy="1.4" r=".7" fill="#3e3b36"/></pattern></defs>
  <path d="M5 15H24L27 8H49L53 15H75V12H93V18H101V71H5Z" fill="#3c3935" stroke="#faf6e8" strokeWidth="7" strokeLinejoin="round"/>
  <path d="M5 16H25L28 8H48L52 16H74V12H93V18H101V70H5Z" fill="#86827a" stroke="#292722" strokeWidth="2"/>
  <path d="M8 21H98V37H8Z" fill="#c9c5ab"/><path d="M8 39H97V68H8Z" fill="url(#halftone)"/>
  <rect x="71" y="24" width="19" height="9" rx="2" fill="#423e37"/><circle cx="49" cy="48" r="20" fill="#ddd7c4" stroke="#282520" strokeWidth="3"/>
  <circle cx="49" cy="48" r="15" fill="#423d39"/><circle cx="49" cy="48" r="9" fill="#212426"/><ellipse cx="46" cy="44" rx="3" ry="2" fill="#b4c2c2"/>
 </svg></span>
}
