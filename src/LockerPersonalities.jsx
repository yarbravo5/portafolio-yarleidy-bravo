import React from 'react'

const looks=[
 {door:40,kind:'skater',badge:'ASFALTO',caption:'La calle es pista'},
 {door:41,kind:'soft',badge:'HERBARIO',caption:'Flores del recreo'},
 {door:43,kind:'basket',badge:'CANCHA 23',caption:'Hasta el último cuarto'},
]

function Skate(){
 return <svg className="decal-art" viewBox="0 0 100 78" aria-hidden="true">
  <path d="m12 11 15 1 8-5 18 6 9-4 22 8 7 19-9 13 2 11-15 11-19-3-15 4-16-10-13-6 4-14-7-17z" fill="#e9e2b8" stroke="#acbe7c" strokeWidth="2"/>
  <path d="m17 19 24-3 38 8 6 14-14 20-28 7-22-10-6-18z" fill="#232924"/>
  <path d="m21 25 7 2-2 7 7 2-1 7 7 2-2 7-7-2 2-7-7-2 1-7-6-2m43-13 6 2-2 6 7 2-2 7 7 2-2 7-7-2 2-7-7-2 2-7-7-2" fill="#b6cc74"/>
  <path d="M21 51q6-6 11-3l28-21q3-7 10-5 6 4-2 12L34 60q-11 5-13-9z" fill="#ea714f" stroke="#171e1b" strokeWidth="3"/>
  <circle cx="38" cy="60" r="5" fill="#f3e4bc" stroke="#171e1b" strokeWidth="2"/><circle cx="65" cy="40" r="5" fill="#f3e4bc" stroke="#171e1b" strokeWidth="2"/>
 </svg>
}
function Flowers(){
 return <svg className="decal-art" viewBox="0 0 100 84" aria-hidden="true">
  <path d="M17 38Q6 22 28 15q10-18 29-7 20-5 24 13 17 8 9 27-1 16-21 18-13 16-27 8-20 7-27-12-9-7 2-24z" fill="#fff0df" stroke="#d49eaf" strokeWidth="2"/>
  <path d="M48 64Q56 44 50 28m-2 33Q44 47 31 44m20 15q8-13 20-13" fill="none" stroke="#527148" strokeWidth="2.5" strokeLinecap="round"/>
  <path d="M50 52q-15 2-13-10 10-2 13 10m3 0q4-12 13-9-2 9-13 9m-9 6q-9-13-18-7 4 7 18 7" fill="#7d985f"/>
  <g fill="#d68eb2" stroke="#88456a" strokeWidth="1.4">
   <path d="M50 29q-17-9-7-17 7-4 9 6 5-11 12-3 6 7-5 12 11 1 6 8-7 8-13-3-4 10-12 4-6-6 10-7z"/>
   <path d="M30 42q-14 4-13-6 2-7 10-2-2-10 6-8 7 3 1 11 12-2 10 5-2 6-14 0z"/>
   <path d="M72 45q-11-1-8-8 3-5 8 1 2-9 8-6 6 4-3 10 8 1 5 6-4 5-10-3z"/>
  </g>
  <circle cx="52" cy="26" r="3" fill="#f4c967"/><path d="m43 59 17 6-2 5-17-6z" fill="#b4798b"/>
 </svg>
}
function Basketball(){
 return <svg className="decal-art" viewBox="0 0 100 84" aria-hidden="true">
  <path d="m17 16 17-8 16 3 16-3 17 8-3 41-10 12-20 10-20-10-10-12z" fill="#f4d9aa" stroke="#ffb770" strokeWidth="2"/>
  <path d="m23 20 14-7 13 3 13-3 14 7-4 36-9 10-14 8-14-8-9-10z" fill="#503139" stroke="#7e4351"/>
  <path d="M33 23h34v31H33m0-24h10v17H33m34-17H57v17h10M50 23v31" fill="none" stroke="#ffc47c" opacity=".55"/>
  <circle cx="50" cy="39" r="14" fill="#e89048" stroke="#2f1a28" strokeWidth="2"/>
  <path d="M36 39h28m-14-14v28M41 29q12 10 0 20m18-20q-12 10 0 20" stroke="#422635" fill="none" strokeWidth="1.7"/>
  <path d="m39 59 11 5 11-5" stroke="#eeb675" strokeWidth="2" fill="none"/>
 </svg>
}

export default function LockerPersonalities(){
 const art={skater:Skate,soft:Flowers,basket:Basketball}
 return <div className="hall-rack" aria-hidden="true">
  {looks.map(({door,kind,badge,caption})=>{
   const Art=art[kind]
   return <div key={door} className={'hall-neighbor neighbor-'+door+' decal-'+kind+' themed-locker'}>
    <div className="locker-decal"><Art/><b>{badge}</b></div>
    <i className="themed-mini-decal"/>
    <div className="locker-decal-tape">{caption}</div>
   </div>
  })}
  <i className="hall-slot"/>
 </div>
}
