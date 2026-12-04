import React,{useId} from 'react'

export default function Artwork({id}) {
  const patternId=useId()
  if (id === 'gps') return <div className="art art-map" aria-hidden="true"><svg viewBox="0 0 480 260" preserveAspectRatio="xMidYMid slice"><defs><pattern id={patternId} width="53" height="38" patternUnits="userSpaceOnUse" patternTransform="rotate(-15)"><rect x="4" y="4" width="45" height="30" rx="3" fill="#243d35"/><path d="M14 10H39M14 16H31" stroke="#365346"/></pattern></defs><rect width="480" height="260" fill="#172b25"/><rect width="480" height="260" fill={`url(#${patternId})`}/><path d="M76 180h105l38-39h51l47-56h78" fill="none" stroke="#0e2420" strokeWidth="16" strokeLinejoin="round"/><path d="M76 180h105l38-39h51l47-56h78" fill="none" stroke="#e6f19a" strokeWidth="5" strokeLinejoin="round" strokeDasharray="9 5"/><circle cx="76" cy="180" r="9" fill="#e6f19a" stroke="#263924" strokeWidth="4"/><circle cx="395" cy="85" r="13" fill="#e6f19a" stroke="#263924" strokeWidth="5"/><path d="M395 85m-3 0 2 2 4-5" fill="none" stroke="#263924" strokeWidth="2"/></svg><span className="art-label">Mapa ilustrativo</span></div>
  if (id === 'tracker') return <div className="art art-tracker" aria-hidden="true"><div className="mock-board"><div><b>Por hacer</b><i/><i/></div><div><b>En curso</b><i/><i/></div><div><b>Hecho</b><i/><i/></div></div><span className="art-label">Tablero ilustrativo</span></div>
  return null
}
