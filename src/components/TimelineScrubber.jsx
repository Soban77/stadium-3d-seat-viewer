import {WINDOWS} from '../data/stadiumData';
export default function TimelineScrubber({win,setWin}){
 return <footer className="hud px-3 py-2">
  <div className="h-5 opacity-60 bg-[repeating-linear-gradient(90deg,#D97706_0_1px,transparent_1px_8px)]"/>
  <input type="range" min="0" max="3" value={win} onChange={e=>setWin(+e.target.value)} aria-label="Pricing window" className="w-full accent-amber"/>
  <div className="grid grid-cols-4 gap-1">{WINDOWS.map((w,i)=><button key={w.name} onClick={()=>setWin(i)} className={`btn !px-1 ${i===win?'on':''}`}>{w.name}<span className="block font-mono">×{w.mult}</span></button>)}</div>
 </footer>;
}
