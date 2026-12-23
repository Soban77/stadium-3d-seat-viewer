import {Radio} from 'lucide-react';
import {EVENTS,TIERS} from '../data/stadiumData';
export default function TopTelemetryBar({event,changeEvent,mode,setMode,tier,setTier,stats}){
 return <header className="hud p-3 flex flex-wrap items-center justify-between gap-3">
  <div><h1 className="font-bold text-sm">Arena Core <span className="text-slate-400 font-normal">Stadium Bowl</span></h1>
   <div className="flex flex-wrap gap-2 items-center mt-1">
    <select aria-label="Match" value={event.id} onChange={e=>changeEvent(e.target.value)} className="bg-raised btn max-w-full">
     {EVENTS.map(e=><option key={e.id} value={e.id}>{e.name}, {e.date}</option>)}</select>
    <span className="flex items-center gap-1 text-xs text-emerald-400" title="Demo data"><Radio size={12} className="animate-pulse"/>Live inventory (demo)</span>
   </div></div>
  <nav className="space-y-1">
   <div className="flex flex-wrap gap-1">{[['bowl','Bowl Overview'],['zoom','Section Zoom'],['seats','Seat Grid']].map(([k,l])=><button key={k} onClick={()=>setMode(k)} className={`btn ${mode===k?'on':''}`}>{l}</button>)}</div>
   <div className="flex flex-wrap gap-1">{TIERS.map(t=><button key={t} onClick={()=>setTier(t)} className={`btn !py-0.5 ${tier===t?'!border-amber text-amber-soft':'text-slate-400'}`}>{t}</button>)}</div>
  </nav>
  <dl className="flex gap-2">{stats.map(([l,v])=><div key={l} className="border border-white/10 rounded-md px-3 py-1"><dt className="text-[10px] text-slate-400">{l}</dt><dd className="font-mono text-amber-soft">{v}</dd></div>)}</dl>
 </header>;
}
