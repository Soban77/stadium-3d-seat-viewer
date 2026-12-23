import {lazy,Suspense,useEffect,useState} from 'react';
import {EVENTS,WINDOWS,SECTIONS,SEATS,priceOf,openSeats,money} from './data/stadiumData';
import TopTelemetryBar from './components/TopTelemetryBar';
const StadiumViewport=lazy(()=>import('./components/StadiumViewport'));
import InspectorDrawer from './components/InspectorDrawer';
import PerimeterMinimap from './components/PerimeterMinimap';
import TimelineScrubber from './components/TimelineScrubber';
import BookingModal from './components/BookingModal';

const BOOKINGS_KEY='complex3d:bookings:v1';
const DRAFTS_KEY='complex3d:seat-drafts:v1';
function readObject(key){try{const value=JSON.parse(localStorage.getItem(key)||'{}');return value&&typeof value==='object'&&!Array.isArray(value)?value:{}}catch{return {}}}
function readDrafts(){const raw=readObject(DRAFTS_KEY);return Object.fromEntries(Object.entries(raw).map(([id,seats])=>[id,Array.isArray(seats)?seats.filter(k=>typeof k==='string'):[]]))}
function readBookings(){const raw=readObject(BOOKINGS_KEY);return Object.fromEntries(Object.entries(raw).map(([id,records])=>[id,Array.isArray(records)?records.filter(r=>r&&typeof r==='object'&&Array.isArray(r.seats)).map(r=>({...r,seats:r.seats.filter(k=>typeof k==='string'),picked:Array.isArray(r.picked)?r.picked:[]})):[]]))}
function writeObject(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}

export default function App(){
 const [eventId,setEventId]=useState('final'),[tier,setTier]=useState('All Tiers'),[mode,setMode]=useState('bowl');
 const [sectionId,setSectionId]=useState('E-101'),[hover,setHover]=useState(null),[bookedByEvent,setBookedByEvent]=useState(readBookings),[drafts,setDrafts]=useState(readDrafts),[seats,setSeats]=useState(()=>readDrafts().final||[]),[viewSeatKey,setViewSeatKey]=useState(null);
 const [win,setWin]=useState(1),[gate,setGate]=useState(null),[booking,setBooking]=useState(null);
 const event=EVENTS.find(e=>e.id===eventId),window_=WINDOWS[win];
 const section=SECTIONS.find(s=>s.id===sectionId);
 const viewSeat=SEATS.find(s=>s.key===viewSeatKey)||null;
 const bookedSeats=(bookedByEvent[eventId]||[]).flatMap(b=>Array.isArray(b.seats)?b.seats:[]);
 const enabled=s=>window_.tiers.includes(s.tier)&&(tier==='All Tiers'||tier===s.tier);
 const picked=seats.map(k=>{const [sec,row,num]=k.split('|');const s=SECTIONS.find(x=>x.id===sec);
  return {key:k,sec,row,num,price:priceOf(s,row,event,window_)}});
 const toggle=k=>{if(bookedSeats.includes(k))return;setSeats(v=>v.includes(k)?v.filter(x=>x!==k):v.length<8?[...v,k]:v)};
 const changeTier=value=>{setTier(value);setSeats(v=>v.filter(k=>{const s=SECTIONS.find(x=>x.id===k.split('|')[0]);return s&&window_.tiers.includes(s.tier)&&(value==='All Tiers'||value===s.tier)}));
  const v=SEATS.find(x=>x.key===viewSeatKey),s=v&&SECTIONS.find(x=>x.id===v.sec);if(!s||!window_.tiers.includes(s.tier)||(value!=='All Tiers'&&value!==s.tier))setViewSeatKey(null)};
 const open=SECTIONS.filter(enabled);
 const available=open.reduce((t,s)=>t+openSeats(event.seed,s.id),0)-seats.filter(k=>open.some(s=>s.id===k.split('|')[0])).length;
 const avg=open.length?Math.round(open.reduce((t,s)=>t+s.price,0)/open.length*event.mult*window_.mult):0;
 const capacity=Math.round(100-SECTIONS.reduce((t,s)=>t+openSeats(event.seed,s.id),0)/(SECTIONS.length*128)*100);
 const stats=[['Available seats',available.toLocaleString()],['Avg. price',money(avg)],['Bowl capacity',capacity+'%']];
 const stepViewSeat=delta=>{if(!viewSeat)return;const next=SEATS.find(s=>s.sec===viewSeat.sec&&s.row===viewSeat.row&&s.n===viewSeat.n+delta);if(next)setViewSeatKey(next.key)};
 const viewSeatPrice=viewSeat?priceOf(SECTIONS.find(s=>s.id===viewSeat.sec),viewSeat.row,event,window_):0;
 const changeMode=value=>{setViewSeatKey(null);setMode(value)};
 const shared={event,win:window_,section,enabled,seats,bookedSeats,toggle,hover,setHover,mode,setMode:changeMode,gate,viewSeat,viewSeatPrice,setViewSeatKey,stepViewSeat};
 const pick=id=>{setViewSeatKey(null);setSectionId(id);setMode('seats')};
 // Seats from another event or a closed tier are dropped so the bag stays bookable.
 const changeEvent=id=>{setEventId(id);setSeats(drafts[id]||[]);setViewSeatKey(null)};
 const changeWindow=i=>{setWin(i);setSeats(v=>v.filter(k=>WINDOWS[i].tiers.includes(SECTIONS.find(s=>s.id===k.split('|')[0]).tier)));
  if(viewSeat&&!WINDOWS[i].tiers.includes(SECTIONS.find(s=>s.id===viewSeat.sec).tier))setViewSeatKey(null)};
 useEffect(()=>{const next={...drafts,[eventId]:seats.filter(k=>!bookedSeats.includes(k))};setDrafts(next);writeObject(DRAFTS_KEY,next)},[eventId,seats,bookedSeats.join('|')]);
 const confirmBooking=()=>{if(!picked.length)return;const ref='AC-'+Date.now().toString(36).toUpperCase(),record={ref,seats:picked.map(s=>s.key),picked,createdAt:new Date().toISOString()};
  const next={...bookedByEvent,[eventId]:[...(bookedByEvent[eventId]||[]),record]};setBookedByEvent(next);writeObject(BOOKINGS_KEY,next);setBooking({event,picked,ref});setSeats([])};
 const clearCurrentBookings=()=>{const next={...bookedByEvent};delete next[eventId];setBookedByEvent(next);writeObject(BOOKINGS_KEY,next)};
 return <div className="min-h-screen lg:h-screen flex flex-col gap-2 p-2 pb-20 lg:pb-2 overflow-x-hidden">
  <TopTelemetryBar {...{event,changeEvent,mode,setMode,tier,setTier:changeTier,stats}}/>
  <main className="flex-1 min-h-0 grid gap-2 lg:grid-cols-[minmax(0,1fr)_340px]">
   <div className="relative hud overflow-hidden h-[62vh] min-h-[380px] lg:h-auto lg:min-h-0">
    <Suspense fallback={<div className="absolute inset-0 grid place-items-center bg-[#090b0e] text-xs font-mono text-slate-400"><div className="flex items-center gap-2"><span className="h-2 w-2 animate-pulse rounded-full bg-amber"/>Loading stadium viewport</div></div>}>
     <StadiumViewport {...shared} pick={pick}/>
    </Suspense>
    <PerimeterMinimap {...{gate,mode,section,setGate:g=>{setGate(g);setViewSeatKey(null);setMode('bowl')}}}/>
   </div>
   <InspectorDrawer {...shared} picked={picked} clearDemoBookings={clearCurrentBookings} confirm={confirmBooking}/>
  </main>
  <TimelineScrubber win={win} setWin={changeWindow}/>
  <a href="#bag" className="lg:hidden fixed bottom-3 inset-x-3 z-20 on rounded-lg p-3 text-center text-sm border">View selection ({seats.length}/8) · {money(picked.reduce((t,s)=>t+s.price,0))}</a>
  {booking&&<BookingModal booking={booking} close={()=>{setBooking(null);setViewSeatKey(null)}}/>}
 </div>;
}
