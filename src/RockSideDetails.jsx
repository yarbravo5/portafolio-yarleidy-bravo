import React from 'react'
import './rock-side-details.css'

export function RockSideDecals({door}){
 if(door===40)return <div className="rock-side-details rock-side-skate" aria-hidden="true">
  <svg className="rs-metal-star" viewBox="0 0 70 70" focusable="false">
   <defs><linearGradient id="rsChrome" x1="0" x2=".92" y1="0" y2="1"><stop stopColor="#d3d3dc"/><stop offset=".18" stopColor="#fbf5e7"/><stop offset=".42" stopColor="#808189"/><stop offset=".6" stopColor="#585762"/><stop offset=".69" stopColor="#f4e6db"/><stop offset=".83" stopColor="#b6a7ad"/><stop offset="1" stopColor="#443e4b"/></linearGradient></defs>
   <path d="m35 5 9 21 23 3-17 15 4 23-19-11-20 12 4-24L2 29l24-3z" fill="url(#rsChrome)" stroke="#27252c" strokeWidth="2"/>
   <path d="m35 12 7 17 19 2-14 12 3 18-15-9-16 9 3-18-13-12 18-2z" fill="none" stroke="#fff6df" strokeOpacity=".68"/>
   <path d="M35 15v34m-18-15 35-1" stroke="#fcefe2" opacity=".24"/>
  </svg>
  <i className="rs-mini-star"/>
 </div>
 if(door===41)return <div className="rock-side-details rock-side-soft" aria-hidden="true">
  <div className="rs-foil-stars"><i/><i/><i/></div><span className="rs-zine-tape">RUIDO BONITO</span>
 </div>
 if(door===43)return <div className="rock-side-details rock-side-punk" aria-hidden="true">
  <svg className="rs-web-sticker" viewBox="0 0 114 101" focusable="false">
   <path d="M9 19 37 4l24 8L85 4l24 18-3 23 5 30-21 20-24-2L43 100 21 89 5 68l4-24z" fill="#e8ddc4"/>
   <path d="M8 32 37 9l29 5 21-5 17 14-6 47-21 24-22-5-14 6L12 77 10 62z" fill="#27242a"/>
   <path d="M28 50C25 32 36 22 54 23c20-2 32 10 30 29-1 14-11 29-28 35-14-7-25-23-28-37Z" fill="#bc3446" stroke="#141219" strokeWidth="3"/>
   <path d="m32 41 20 13-6 10-11-8zm48 0L61 54l5 10 11-9Z" fill="#e9e8df" stroke="#221c29" strokeWidth="2"/>
   <path d="m39 27-5-12 10 8 2-13 9 12 11-11-1 13 11-5-5 11M53 36v11m2 16 3 17M11 56l14-4m62 1 14 3" fill="#afb1b7" stroke="#1f1824" strokeWidth="2" strokeLinejoin="round"/>
   <path d="m20 66 6 8m53 9 9-6m-2-55 9 5" stroke="#e1d2ac" strokeDasharray="2 2"/>
  </svg>
  <i className="rs-mini-star"/><span className="rs-zine-tape">HAZ RUIDO A TU MANERA</span>
 </div>
 return null
}

export function LockerTrinkets({row}){
 if(row===0)return <div className="rock-trinket rock-cassette" aria-hidden="true">
  <svg viewBox="0 0 140 91" focusable="false">
   <path d="M10 22 26 9h105l6 9 1 59-13 12H12L4 80V31Z" fill="#25191f" stroke="#100d11" strokeWidth="2"/>
   <path d="M10 22 25 10h105l6 10-18 5Z" fill="#82756f" stroke="#20171e" strokeWidth="2"/>
   <path d="M118 22h12l6-6v61l-14 11-8-6Z" fill="#47353d"/>
   <rect x="5" y="23" width="119" height="64" rx="7" fill="#362a31" stroke="#151218" strokeWidth="2"/>
   <path d="M12 28h105v42H12Z" fill="#f0d3a6" stroke="#985645"/>
   <path d="M13 44h103v10H13Z" fill="#c36963"/>
   <rect x="32" y="46" width="71" height="18" rx="8" fill="#26212a" stroke="#ab7868"/>
   <path d="M48 55h38" stroke="#a97661" strokeWidth="4"/>
   <g className="rock-tape-wheel"><circle cx="44" cy="55" r="6" fill="#bda98f"/><path d="M40 55h8m-4-4v8" stroke="#503c43" strokeWidth="1.4"/></g>
   <g className="rock-tape-wheel"><circle cx="92" cy="55" r="6" fill="#bda98f"/><path d="M88 55h8m-4-4v8" stroke="#503c43" strokeWidth="1.4"/></g>
   <path d="M42 72h49l11 13H30Z" fill="#4b3940" stroke="#21181e"/>
   <path d="M11 77h3m102 0h3M11 31h3m102 0h3" stroke="#e6c9a7" strokeWidth="2"/>
   <text x="65" y="40" textAnchor="middle" fill="#52353a" fontFamily="monospace" fontWeight="bold" fontSize="9">LADO A / ENSAYO</text>
  </svg>
 </div>
 if(row===1)return <div className="rock-trinket rock-pick-tin" aria-hidden="true">
  <svg viewBox="0 0 114 70" focusable="false">
   <defs><linearGradient id="rockPickMetal" x2="0" y2="1"><stop stopColor="#e8c3a5"/><stop offset=".48" stopColor="#97848a"/><stop offset=".62" stopColor="#f2d6b7"/><stop offset="1" stopColor="#694e55"/></linearGradient></defs>
   <path d="M7 40c0-28 100-28 100 0v10c-1 25-101 25-101 0Z" fill="url(#rockPickMetal)" stroke="#35202e" strokeWidth="2.4"/>
   <ellipse cx="57" cy="36" rx="49" ry="16" fill="#9d4556" stroke="#efd1a3" strokeWidth="2"/>
   <ellipse cx="57" cy="37" rx="43" ry="12" fill="#793147" stroke="#572d43"/>
   <g className="rock-pick"><path d="M58 12c11 0 19 5 16 12-4 12-13 26-20 26-8-3-17-18-17-27-1-6 10-11 21-11Z" fill="#9cad8b" stroke="#304337" strokeWidth="2"/><path d="m50 34 9-14 1 8 7-1-10 13-1-8z" fill="#f3d877" stroke="#67513d"/></g>
   <path d="M19 56c21 9 56 9 78 0" stroke="#ead3bc" strokeOpacity=".7" fill="none"/>
  </svg>
 </div>
 if(row===2)return <div className="rock-trinket rock-chain" aria-hidden="true">
  <svg viewBox="0 0 96 77" focusable="false">
   <path d="M29 5c31-7 56 12 44 22-8 8-32 10-33 25" fill="none" stroke="#2f252e" strokeWidth="6" strokeLinecap="round"/>
   <path d="M29 5c31-7 56 12 44 22-8 8-32 10-33 25" fill="none" stroke="#d3b8ac" strokeWidth="4" strokeDasharray="2 2" strokeLinecap="round"/>
   <g className="rock-chain-star"><path d="m40 42 6 9 12 1-9 8 3 12-12-6-12 6 3-12-9-8 12-1z" fill="#ba9b8d" stroke="#372932" strokeWidth="2"/><path d="m40 47 5 8 7 1-6 5 2 6-8-4-8 4 2-6-5-5 7-1Z" fill="#e7c6a7" stroke="#f6dec2"/></g>
  </svg>
 </div>
 return null
}
