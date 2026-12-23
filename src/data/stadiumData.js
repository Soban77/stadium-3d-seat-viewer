export const EVENTS=[
 {id:'final',name:'Championship Final',date:'Sat 16 Jan 2027, 20:00',mult:1.3,seed:3},
 {id:'derby',name:'City Derby',date:'Sun 31 Jan 2027, 18:30',mult:1,seed:7},
 {id:'cup',name:'Cup Semi-final',date:'Wed 10 Feb 2027, 19:45',mult:.85,seed:11}];
export const WINDOWS=[
 {name:'Early Bird',mult:.8,tiers:['Lower Bowl','Upper Tier']},
 {name:'Standard Release',mult:1,tiers:['Lower Bowl','Upper Tier','Club Level']},
 {name:'Matchday Surge',mult:1.45,tiers:['Lower Bowl','Upper Tier','Club Level','VIP Pitchside']},
 {name:'VIP Hospitality',mult:1.7,tiers:['VIP Pitchside','Club Level']}];
export const TIERS=['All Tiers','VIP Pitchside','Lower Bowl','Club Level','Upper Tier'];
export const GATES=[{id:1,side:'N',a:270},{id:2,side:'E',a:0},{id:3,side:'S',a:90},{id:4,side:'W',a:180}];
export const ROWS='ABCDEFGH'.split('');
const pt=(r,a)=>[r*Math.cos(a*Math.PI/180),r*.72*Math.sin(a*Math.PI/180)];
const wedge=(r1,r2,a,b)=>`M${pt(r2,a)}A${r2} ${r2*.72} 0 0 1 ${pt(r2,b)}L${pt(r1,b)}A${r1} ${r1*.72} 0 0 0 ${pt(r1,a)}Z`;
const gateFor=a=>[2,3,4,1][Math.round(((a%360)+360)%360/90)%4];
const make=(id,tier,mid,span,r1,r2,price,sight)=>({id,tier,price,sight,gate:gateFor(mid),angle:mid,span,r1,r2,
 d:wedge(r1,r2,mid-span/2+1,mid+span/2-1),center:pt((r1+r2)/2,mid)});
export const SECTIONS=[
 make('VIP-A','VIP Pitchside',180,70,150,195,420,99),make('VIP-B','VIP Pitchside',0,70,150,195,390,97),
 ...['S-C1','W-C2','N-C3','E-C4'].map((id,i)=>make(id,'Club Level',90+i*90,90,200,245,210,93)),
 ...['E-101','S-102','S-103','W-104','W-105','N-106','N-107','E-108'].map((id,i)=>make(id,'Lower Bowl',22.5+i*45,45,250,320,120,i%2?91:86)),
 ...['S-201','W-202','N-203','E-204'].map((id,i)=>make(id,'Upper Tier',90+i*90,90,325,385,65,i%2?74:81))];
// Deterministic: the same event and section always give the same reserved seats.
export const isReserved=(seed,sec,r,n)=>{let h=seed;for(const c of `${sec}${r}${n}`)h=(h*31+c.charCodeAt(0))%9973;return h%100<32};
export const openSeats=(seed,sec)=>ROWS.reduce((t,r)=>t+Array.from({length:16},(_,i)=>!isReserved(seed,sec,r,i+1)).filter(Boolean).length,0);
export const priceOf=(sec,row,ev,win)=>Math.round(sec.price*(1.14-ROWS.indexOf(row)*.03)*ev.mult*win.mult);
export const money=n=>'$'+n.toLocaleString('en-US');

// 3D layout: 1 world unit = 10 plan units. Height rises with each tier.
const HEIGHT={'VIP Pitchside':[.4,1.8],'Club Level':[2.2,4],'Lower Bowl':[4.4,8],'Upper Tier':[8.8,13]};
export const world=(r,a,y)=>[r/10*Math.cos(a*Math.PI/180),y,r*.072*Math.sin(a*Math.PI/180)];
export const rowStep=(s,i)=>{const [y0,y1]=HEIGHT[s.tier];return {r:s.r1+(s.r2-s.r1)*i/8,y:y0+(y1-y0)*i/8}};
export const focusOf=s=>world((s.r1+s.r2)/2,s.angle,rowStep(s,4).y);
export const SEATS=SECTIONS.flatMap(s=>ROWS.flatMap((row,ri)=>Array.from({length:16},(_,i)=>{
 const a=s.angle-s.span/2+2+(i+.5)/16*(s.span-4),{r,y}=rowStep(s,ri+.5),step=rowStep(s,ri);
 const [x,,z]=world(r,a,0);
 return {sec:s.id,row,n:i+1,key:`${s.id}|${row}|${i+1}`,pos:[x,step.y+.22,z],rot:Math.atan2(x,z)}})));
