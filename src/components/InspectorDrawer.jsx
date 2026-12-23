import {Eye,EyeOff,X} from 'lucide-react';
import {SECTIONS,money} from '../data/stadiumData';
export default function InspectorDrawer({section,hover,picked,toggle,confirm,viewSeat,viewSeatKey,setViewSeatKey,setMode,bookedSeats=[],clearDemoBookings}){
 const s=SECTIONS.find(x=>x.id===hover?.id)||section;
 const sub=picked.reduce((t,x)=>t+x.price,0),fee=Math.round(sub*.08);
 const spread=s.tier==='Upper Tier'?70:s.tier==='VIP Pitchside'?40:55;
 return <aside id="bag" className="flex flex-col gap-2 min-h-0 lg:overflow-y-auto animate-panel-in">
  <section className="hud p-3"><div className="flex justify-between"><h2 className="font-bold">Section {s.id}</h2><span className="text-xs text-amber-soft border border-amber/40 rounded px-2">{s.tier}</span></div>
   <p className="text-xs mt-1"><b className="font-mono">{s.sight}%</b> pitch visibility · Enter at Gate {s.gate}</p>
   <svg viewBox="0 0 200 90" className="w-full h-24" aria-label="Approximate field of view">
    <rect x="50" y="8" width="100" height="36" fill="#123524" stroke="#FBBF24"/><path d={`M100 86L${100-spread} 20L${100+spread} 20Z`} fill="#F59E0B" opacity=".22"/><circle cx="100" cy="86" r="4" fill="#FBBF24"/></svg></section>
  <section className="hud p-3 flex-1 transition-colors duration-200"><div className="mb-2 flex items-center justify-between"><h2 className="font-bold text-sm">Selected seats <span className="font-mono text-amber-soft tabular-nums">{picked.length}/8</span></h2>
   {!!bookedSeats.length&&<button className="btn !px-2 !py-1 text-[10px]" onClick={clearDemoBookings}>Clear demo bookings</button>}</div>
   {!picked.length&&<p className="text-xs text-slate-400">Choose a section, then select up to 8 seats.</p>}
   {viewSeat&&<div className="mb-2 flex items-center justify-between rounded border border-amber/40 bg-amber/10 px-2 py-1.5 text-[11px] text-amber-soft">
    <span>Seat view active: {viewSeat.sec} / {viewSeat.row}{viewSeat.n}</span><button className="btn !px-2 !py-1" onClick={()=>{setViewSeatKey(null);setMode('seats')}}><EyeOff size={13}/> Exit</button></div>}
   <ul className="space-y-1">{picked.map(x=><li key={x.key} className="row-in flex items-center gap-2 text-xs border border-white/10 rounded p-2">
    <span className="flex-1">{x.sec} · Row {x.row} · Seat {x.num}</span><span className="font-mono">{money(x.price)}</span>
    <button className={`rounded p-1 ${viewSeatKey===x.key?'text-amber-soft':'text-slate-400 hover:text-amber-soft'}`} aria-label={`View from ${x.sec}, row ${x.row}, seat ${x.num}`} title="View from seat" onClick={()=>setViewSeatKey(x.key)}><Eye size={14}/></button>
    <button aria-label="Remove seat" onClick={()=>toggle(x.key)}><X size={14}/></button></li>)}</ul></section>
  <section className="hud p-3 text-sm font-mono tabular-nums" aria-live="polite">
   {[['Subtotal',sub],['Service fee (8%)',fee],['Total',sub+fee]].map(([l,v])=><p key={l} className="flex justify-between"><span>{l}</span><span>{money(v)}</span></p>)}
   <button disabled={!picked.length} onClick={confirm} className="btn on w-full mt-2 !py-2 font-sans disabled:opacity-40">Confirm Seat Reservation</button></section>
 </aside>;
}
