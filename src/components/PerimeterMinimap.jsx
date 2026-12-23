import {GATES} from '../data/stadiumData';
export default function PerimeterMinimap({gate,setGate,mode,section}){
 const [cx,cy]=section.center,zoomed=mode!=='bowl';
 return <div className="hud absolute bottom-3 left-3 w-28 sm:w-36 p-1" onPointerDown={e=>e.stopPropagation()}>
  <svg viewBox="-60 -60 120 120" aria-label="Gate radar">
   {[50,34,18].map(r=><circle key={r} r={r} fill="none" stroke="#F59E0B" opacity=".25"/>)}
   <rect className="transition-all duration-700" x={zoomed?cx/9-12:-42} y={zoomed?cy/9-9:-32} width={zoomed?24:84} height={zoomed?18:64} fill="none" stroke="#FBBF24"/>
   {GATES.map(g=>{const x=47*Math.cos(g.a*Math.PI/180),y=47*Math.sin(g.a*Math.PI/180);return <g key={g.id} role="button" tabIndex={0} aria-label={`Gate ${g.id}, ${g.side}`} className="cursor-pointer"
    onClick={()=>setGate(gate===g.id?null:g.id)} onKeyDown={e=>e.key==='Enter'&&setGate(gate===g.id?null:g.id)}>
    <circle cx={x} cy={y} r="11" fill={gate===g.id?'#F59E0B':'#181C23'} stroke="#FBBF24"/><text x={x} y={y+3} textAnchor="middle" className="fill-white font-mono text-[8px]">{g.side}{g.id}</text></g>})}
  </svg></div>;
}
