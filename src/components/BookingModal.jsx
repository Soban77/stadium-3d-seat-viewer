import {useEffect} from 'react';
import {money} from '../data/stadiumData';
export default function BookingModal({booking:{event,picked,ref},close}){
 useEffect(()=>{const f=e=>e.key==='Escape'&&close();addEventListener('keydown',f);return()=>removeEventListener('keydown',f)},[close]);
 const total=Math.round(picked.reduce((t,s)=>t+s.price,0)*1.08);
 return <div role="dialog" aria-modal="true" className="fixed inset-0 z-30 bg-black/70 grid place-items-center p-4">
  <div className="hud row-in w-full max-w-sm max-h-full overflow-auto p-5 shadow-glow text-center">
   <h2 className="text-lg font-bold text-amber-soft">Seats reserved</h2><p className="text-sm">{event.name}<br/>{event.date}</p>
   <ul className="my-3 font-mono text-xs">{picked.map(s=><li key={s.key}>{s.sec} · {s.row}{s.num}</li>)}</ul>
   <svg viewBox="0 0 21 21" className="w-36 mx-auto bg-white p-2" aria-label="QR preview">{Array.from({length:441},(_,i)=>(i*7+(i%13)*ref.charCodeAt(i%ref.length))%5<2&&<rect key={i} x={i%21} y={i/21|0} width="1" height="1"/>)}</svg>
   <p className="font-mono text-sm mt-2">{ref} · {money(total)}</p><p className="text-xs text-slate-400">Demo pass. The code pattern is a preview and will not scan.</p>
   <button autoFocus onClick={close} className="btn on mt-3">Done</button></div></div>;
}
