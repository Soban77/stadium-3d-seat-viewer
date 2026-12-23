import {useEffect,useMemo,useRef,useState} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {OrbitControls,Html,Line,useCursor} from '@react-three/drei';
import {BufferGeometry,Float32BufferAttribute,Vector3,Euler,Quaternion,DoubleSide,BackSide,ACESFilmicToneMapping,SRGBColorSpace,PCFSoftShadowMap,FogExp2} from 'three';
import {ArrowLeft,ChevronLeft,ChevronRight,Eye,RotateCcw} from 'lucide-react';
import {SECTIONS,GATES,ROWS,world,rowStep,focusOf,openSeats,priceOf,money} from '../data/stadiumData';
import SeatLayer from './SeatGridOverlay';
import SceneBoundary from './SceneBoundary';
import {useSurfaceMaps,useOptionalSurfaceMaps,StadiumEnvironment,textured,makePitchTexture} from './SurfaceMaps';
import OptionalGLB from './OptionalGLB';
import {MODEL_ASSETS} from '../data/modelAssets';
const SHOW_ROOF=false;

function standGeometry(s){
 const v=[],uv=[],quad=(a,b,c,d)=>{v.push(...a,...b,...c,...a,...c,...d);[a,b,c,a,c,d].forEach(p=>uv.push(p[0]*.28,p[2]*.28))};
 const from=s.angle-s.span/2+1,step=(s.span-2)/12;
 for(let j=0;j<12;j++){const a=from+j*step,b=a+step;
  for(let i=0;i<8;i++){const p=rowStep(s,i),q=rowStep(s,i+1);
   quad(world(p.r,a,p.y),world(q.r,a,p.y),world(q.r,b,p.y),world(p.r,b,p.y));
   quad(world(q.r,a,p.y),world(q.r,a,q.y),world(q.r,b,q.y),world(q.r,b,p.y))}
  const f=rowStep(s,0);quad(world(s.r1,a,0),world(s.r1,a,f.y),world(s.r1,b,f.y),world(s.r1,b,0))}
 const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(v,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
}
function Stand({s,on,lit,pick,setHover,maps}){
 const geo=useMemo(()=>standGeometry(s),[s]);const [over,setOver]=useState(false);
 useCursor(over&&on);
 return <mesh geometry={geo} receiveShadow castShadow
   onPointerMove={e=>{e.stopPropagation();setOver(true);setHover({id:s.id})}} onPointerOut={()=>{setOver(false);setHover(null)}}
   onClick={e=>{e.stopPropagation();if(on&&e.delta<=6)pick(s.id)}}>
  <meshStandardMaterial {...textured(maps.concrete,{color:on?'#d3c9b3':'#c3c8cf',side:DoubleSide,roughness:.86,metalness:.04,bumpScale:.04})} emissive="#F59E0B" emissiveIntensity={on&&(over||lit)?.2:0}/></mesh>;
}
const L=({pts})=><Line points={pts.map(([x,z])=>[x,.12,z])} color="#FDE68A" lineWidth={1.5}/>;
const box=(x1,x2,z)=>[[x1,-z],[x2,-z],[x2,z],[x1,z],[x1,-z]];
function Atmosphere(){return <mesh scale={150} frustumCulled={false}>
 <sphereGeometry args={[1,32,24]}/><shaderMaterial side={BackSide} depthWrite={false} toneMapped={false}
  vertexShader={`varying float h; void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`}
  fragmentShader={`varying float h;void main(){vec3 horizon=vec3(.105,.085,.075);vec3 zenith=vec3(.018,.027,.043);float t=smoothstep(-.2,.72,h);gl_FragColor=vec4(mix(horizon,zenith,t),1.0);}`}/>
 </mesh>}
function RoofGeometry({maps}){
 return <>
  {[24.8,32.2,38.7,41.5].map((r,i)=><mesh key={r} position-y={[4.1,8.3,13.1,14.1][i]} rotation-x={Math.PI/2} scale={[1,.72,1]}>
   <torusGeometry args={[r,i===3?.42:.22,8,144]}/><meshStandardMaterial {...textured(maps.steel,{color:i===3?'#d69c43':'#afb4bb',metalness:.72,roughness:.42,envMapIntensity:.65})} emissive={i===3?'#f59e0b':'#000000'} emissiveIntensity={i===3?.24:0}/></mesh>)}
  {Array.from({length:16},(_,i)=>{const [x,,z]=world(365,i*22.5,0);return <group key={i} position={[x,13.9,z]} rotation-y={-i*Math.PI/8}>
   <mesh castShadow><boxGeometry args={[13,.12,.16]}/><meshStandardMaterial {...textured(maps.steel,{color:'#b7bdc5',metalness:.78,roughness:.38,envMapIntensity:.7})}/></mesh>
   <mesh position-y={-.32}><boxGeometry args={[12,.06,.12]}/><meshStandardMaterial color="#b87819" emissive="#a45b08" emissiveIntensity={.2} metalness={.65} roughness={.42}/></mesh></group>})}
  {Array.from({length:8},(_,i)=>{const [x,,z]=world(385,i*45,0);return <mesh key={i} position={[x,7.2,z]} rotation-y={-i*Math.PI/4} castShadow>
   <boxGeometry args={[.38,13,.5]}/><meshStandardMaterial {...textured(maps.steel,{color:'#aab1bb',metalness:.62,roughness:.48,envMapIntensity:.5})}/></mesh>})}
 </>;
}
function GoalGeometry(){return <>{[-1,1].map(side=><group key={side} position={[side*9.72,.65,0]}>
 <mesh position={[0,0,-1.22]} castShadow><boxGeometry args={[.12,1.3,.12]}/><meshStandardMaterial color="#dce2e6" metalness={.28}/></mesh>
 <mesh position={[0,0,1.22]} castShadow><boxGeometry args={[.12,1.3,.12]}/><meshStandardMaterial color="#dce2e6" metalness={.28}/></mesh>
 <mesh castShadow><boxGeometry args={[.12,.12,2.56]}/><meshStandardMaterial color="#dce2e6" metalness={.28}/></mesh>
 <mesh position={[side*.55,-.1,0]}><boxGeometry args={[1.1,1.05,2.5]}/><meshStandardMaterial color="#1c4932" transparent opacity={.28} roughness={.8}/></mesh>
 </group>)}</>}
function BoardGeometry(){return <group>
 <mesh position={[0,.22,-6.25]}><boxGeometry args={[20,.44,.24]}/><meshStandardMaterial color="#27313a" metalness={.25} roughness={.52} emissive="#c47b16" emissiveIntensity={.08}/></mesh>
 <mesh position={[0,.22,6.25]}><boxGeometry args={[20,.44,.24]}/><meshStandardMaterial color="#27313a" metalness={.25} roughness={.52} emissive="#c47b16" emissiveIntensity={.08}/></mesh>
 <mesh position={[-10.12,.22,0]}><boxGeometry args={[.24,.44,12.5]}/><meshStandardMaterial color="#27313a" metalness={.25} roughness={.52} emissive="#c47b16" emissiveIntensity={.08}/></mesh>
 <mesh position={[10.12,.22,0]}><boxGeometry args={[.24,.44,12.5]}/><meshStandardMaterial color="#27313a" metalness={.25} roughness={.52} emissive="#c47b16" emissiveIntensity={.08}/></mesh>
 </group>}
function Venue({maps}){
 const pitchMap=useMemo(()=>makePitchTexture(),[]);
 return <>
  <Atmosphere/>
  <mesh position={[0,-.36,0]} receiveShadow><cylinderGeometry args={[46,46,.16,96]}/><meshStandardMaterial {...textured(maps.apron,{color:'#727b85',roughness:.92,metalness:.03,bumpScale:.055})}/></mesh>
  <mesh position={[0,-.255,0]} receiveShadow><cylinderGeometry args={[43.5,43.5,.06,96]}/><meshStandardMaterial {...textured(maps.apron,{color:'#56616c',roughness:.82,metalness:.08,bumpScale:.025})}/></mesh>
  <mesh position-y={-.14} receiveShadow><boxGeometry args={[20,.12,12]}/><meshStandardMaterial map={pitchMap} color="#ffffff" roughness={.9} metalness={0}/></mesh>
  <L pts={box(-9.6,9.6,5.6)}/><L pts={[[0,-5.6],[0,5.6]]}/><L pts={box(-9.6,-6.6,3)}/><L pts={box(6.6,9.6,3)}/>
  <L pts={[[-9.6,-3],[-7.2,-3],[-7.2,3],[-9.6,3],[-9.6,-3]]}/><L pts={[[9.6,-3],[7.2,-3],[7.2,3],[9.6,3],[9.6,-3]]}/>
  <L pts={[[-9.6,-1.6],[-8.4,-1.6],[-8.4,1.6],[-9.6,1.6],[-9.6,-1.6]]}/><L pts={[[9.6,-1.6],[8.4,-1.6],[8.4,1.6],[9.6,1.6],[9.6,-1.6]]}/>
  <L pts={Array.from({length:49},(_,i)=>[1.8*Math.cos(i*Math.PI/24),1.8*Math.sin(i*Math.PI/24)])}/>
  {[-1,1].map(side=><group key={`goal-${side}`} position={[side*9.6,-.08,0]} rotation-y={side===1?-Math.PI/2:Math.PI/2}>
   <OptionalGLB url={MODEL_ASSETS.goals} fallback={<GoalGeometry/>}/></group>)}
  <OptionalGLB url={MODEL_ASSETS.boards} fallback={<BoardGeometry/>}/>
  <mesh position-y={6.5} scale={[1,1,.72]}><cylinderGeometry args={[39.5,39.5,13,96,1,true]}/><meshStandardMaterial {...textured(maps.concrete,{color:'#7b828b',side:BackSide,roughness:.9,metalness:.05,bumpScale:.035})}/></mesh>
  {[24.8,32.2].map((r,i)=><mesh key={`ribbon-${r}`} position-y={i?8.35:4.15} rotation-x={Math.PI/2} scale={[1,.72,1]}>
   <torusGeometry args={[r,.045,5,128]}/><meshBasicMaterial color={i?'#e2a53b':'#9cb8d4'} toneMapped={false}/></mesh>)}
  {GATES.map(g=>{const [x,,z]=world(400,g.a,0),yaw=Math.atan2(-x,-z);return <group key={`portal-${g.id}`} position={[x,0,z]} rotation-y={yaw}>
   <mesh position={[-.72,2.7,0]}><boxGeometry args={[.12,3.2,.22]}/><meshStandardMaterial color="#394653" emissive="#c88726" emissiveIntensity={.42}/></mesh>
   <mesh position={[.72,2.7,0]}><boxGeometry args={[.12,3.2,.22]}/><meshStandardMaterial color="#394653" emissive="#c88726" emissiveIntensity={.42}/></mesh>
   <mesh position={[0,4.28,0]}><boxGeometry args={[1.55,.12,.22]}/><meshStandardMaterial color="#394653" emissive="#c88726" emissiveIntensity={.5}/></mesh>
  </group>})}
  {SHOW_ROOF&&<OptionalGLB url={MODEL_ASSETS.roof} fallback={<RoofGeometry maps={maps}/>}/>}
  {[45,135,225,315].map(a=>{const [x,,z]=world(430,a,0),yaw=Math.atan2(-x,-z);return <group key={a} position={[x,0,z]} rotation-y={yaw}>
   {MODEL_ASSETS.lights&&<OptionalGLB url={MODEL_ASSETS.lights} fallback={null}/>}
   <mesh position-y={10}><cylinderGeometry args={[.25,.45,20]}/><meshStandardMaterial {...textured(maps.steel,{color:'#9da6b1',metalness:.6,roughness:.48})}/></mesh>
   <mesh position-y={20.5} rotation-y={Math.atan2(x,z)}><boxGeometry args={[4,1.6,.4]}/><meshBasicMaterial color="#FFE7B0"/></mesh>
   <spotLight position={[0,19,0]} intensity={7} angle={.72} penumbra={.8} distance={95} decay={2} color="#fff0d2"/></group>})}
  <OptionalGLB url={MODEL_ASSETS['bowl-detail']} fallback={null}/>
 </>;
}
const SEAT_HEADINGS={Pitch:0,Back:Math.PI,Left:-Math.PI/2,Right:Math.PI/2};
function SeatLook({seat,orientation}){
 const {camera,gl}=useThree(),look=useRef({yaw:0,pitch:0,baseYaw:0,basePitch:0}),eye=useRef(null);
 useEffect(()=>{
  const [x,y,z]=seat.pos,r=Math.hypot(x,z)||1,position=new Vector3(x-x/r*.48,y+.48,z-z/r*.48);
  const direction=new Vector3(-position.x,-.04-position.y,-position.z).normalize();
  // A Three.js camera looks along local -Z: forward is (-sin(yaw), -cos(yaw)).
  const yaw=Math.atan2(-direction.x,-direction.z),pitch=Math.asin(direction.y);
  const heading=yaw+(SEAT_HEADINGS[orientation]||0);
  look.current={yaw:heading,pitch,baseYaw:yaw,basePitch:pitch,heading};eye.current=position;
  const el=gl.domElement;let pointer=null,lastX=0,lastY=0;const oldTouchAction=el.style.touchAction;
  const down=e=>{if(e.button!==0)return;pointer=e.pointerId;lastX=e.clientX;lastY=e.clientY;el.setPointerCapture?.(pointer);e.preventDefault()};
  const move=e=>{if(pointer!==e.pointerId)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;
   look.current.yaw=Math.max(look.current.heading-.82,Math.min(look.current.heading+.82,look.current.yaw-dx*.004));
   look.current.pitch=Math.max(-.62,Math.min(.48,look.current.pitch-dy*.004));e.preventDefault()};
  const up=e=>{if(pointer===e.pointerId){pointer=null;if(el.hasPointerCapture?.(e.pointerId))el.releasePointerCapture(e.pointerId)}};
  el.style.touchAction='none';el.addEventListener('pointerdown',down);el.addEventListener('pointermove',move);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  return ()=>{el.style.touchAction=oldTouchAction;el.removeEventListener('pointerdown',down);el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up)}
 },[seat.key,gl,orientation]);
 useFrame((_,dt)=>{if(!eye.current)return;const k=1-Math.exp(-3.2*Math.min(dt,.1));camera.position.lerp(eye.current,k);
  const target=new Quaternion().setFromEuler(new Euler(look.current.pitch,look.current.yaw,0,'YXZ'));camera.quaternion.slerp(target,k);camera.updateMatrixWorld()});
 return null;
}
function Rig({mode,section,gate,nonce,viewSeat,viewOrientation}){
 const {camera,size}=useThree(),controls=useRef(),goal=useRef();
 useEffect(()=>{const aspect=size.width/size.height;
  camera.fov=aspect<1.4?2*Math.atan(Math.tan(20*Math.PI/180)*1.4/aspect)*180/Math.PI:40;camera.updateProjectionMatrix()},[size]);
 useEffect(()=>{
  if(viewSeat){goal.current=null;return}
  let pos=[0,48,58],target=[0,2,0];
  if(mode!=='bowl'){const [x,y,z]=focusOf(section),a=section.angle*Math.PI/180,d=mode==='seats'?12:22;
   target=[x,y,z];pos=[x-Math.cos(a)*d,y+d*.85,z-Math.sin(a)*d]}
  else if(gate){const a=GATES.find(g=>g.id===gate).a*Math.PI/180;target=[Math.cos(a)*14,3,Math.sin(a)*10];pos=[-Math.cos(a)*40,40,-Math.sin(a)*40]}
  goal.current={pos:new Vector3(...pos),target:new Vector3(...target)}},[mode,section.id,gate,nonce,viewSeat?.key]);
 useFrame((_,dt)=>{const c=controls.current;if(!c||viewSeat)return;const g=goal.current;
  if(g){const k=1-Math.exp(-3.5*Math.min(dt,.1));camera.position.lerp(g.pos,k);c.target.lerp(g.target,k);if(camera.position.distanceTo(g.pos)<.05)goal.current=null}
  const horizontal=Math.hypot(c.target.x,c.target.z);if(horizontal>42){c.target.x*=42/horizontal;c.target.z*=42/horizontal}
  c.target.y=Math.max(.4,Math.min(15,c.target.y));camera.position.y=Math.max(.65,camera.position.y);c.update();
 });
 return viewSeat?<SeatLook seat={viewSeat} orientation={viewOrientation}/>:<OrbitControls ref={controls} makeDefault enablePan screenSpacePanning enableDamping dampingFactor={.08} minDistance={8} maxDistance={96} minPolarAngle={.18} maxPolarAngle={1.42} onStart={()=>goal.current=null}/>;
}
const Tag=({at,children})=><Html position={at} center zIndexRange={[10,0]} style={{pointerEvents:'none'}}><div className="hud px-2 py-0.5 text-[10px] font-mono whitespace-nowrap text-amber-soft">{children}</div></Html>;

export default function StadiumViewport(p){
 const {mode,setMode,section,enabled,pick,hover,setHover,gate,event,win,viewSeat,viewSeatPrice,setViewSeatKey,stepViewSeat}=p;
 const [nonce,setNonce]=useState(0);
 const [viewOrientation,setViewOrientation]=useState('Pitch');
 const fallbackMaps=useSurfaceMaps();
 const maps=useOptionalSurfaceMaps(fallbackMaps);
 const tip=hover&&SECTIONS.find(s=>s.id===hover.id);
 const tags=SECTIONS.filter(s=>mode==='bowl'?s.id.startsWith('VIP'):s.id===section.id);
 return <div className="absolute inset-0">
  <SceneBoundary><Canvas shadows dpr={[1,1.5]} camera={{position:[0,70,90],fov:40}} gl={{antialias:true,alpha:false}} onCreated={({gl})=>{gl.toneMapping=ACESFilmicToneMapping;gl.toneMappingExposure=1.1;gl.outputColorSpace=SRGBColorSpace;gl.shadowMap.type=PCFSoftShadowMap}}>
   <color attach="background" args={['#101722']}/><fogExp2 attach="fog" args={['#18212b',.0065]}/>
   <StadiumEnvironment/>
   <hemisphereLight args={['#dce6f2','#191b20',1.08]}/>
   <directionalLight position={[25,45,20]} intensity={1.7} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-45} shadow-camera-right={45} shadow-camera-top={45} shadow-camera-bottom={-45} shadow-bias={-.0005} shadow-normalBias={.035}/>
   <pointLight position={[0,9,0]} color="#FBBF24" intensity={.32} decay={1.2} distance={65}/>
   <pointLight position={[0,16,0]} color="#9eafc4" intensity={.42} decay={1.5} distance={55}/>
   {mode!=='bowl'&&<pointLight position={focusOf(section).map((v,i)=>i===1?v+5:v)} color="#F59E0B" intensity={1.2} decay={0} distance={14}/>}
   <Venue maps={maps}/>
   {SECTIONS.map(s=><Stand key={s.id} s={s} maps={maps} on={enabled(s)} pick={pick} setHover={setHover} lit={gate===s.gate&&mode==='bowl'||mode==='zoom'&&section.id===s.id}/>)}
   <SeatLayer {...p} maps={maps} seatViewActive={!!viewSeat}/>
   {tags.map(s=><Tag key={s.id} at={focusOf(s).map((v,i)=>i===1?v+3:v)}>{s.id}</Tag>)}
   {GATES.map(g=><Tag key={g.id} at={world(420,g.a,gate===g.id?16:14)}>{gate===g.id?'● ':''}Gate {g.id}</Tag>)}
   <Rig {...{mode,section,gate,nonce,viewSeat,viewOrientation}}/>
  </Canvas></SceneBoundary>
  <div className="absolute top-3 left-3 flex gap-1">
   {mode!=='bowl'&&<button onClick={()=>setMode('bowl')} className="hud btn flex gap-1 items-center"><ArrowLeft size={14}/>Full bowl</button>}
   <select aria-label="Jump to section" value={mode==='bowl'?'':section.id} onChange={e=>pick(e.target.value)} className="hud btn bg-panel">
    <option value="" disabled>Jump to section</option>{SECTIONS.map(s=><option key={s.id} disabled={!enabled(s)}>{s.id}</option>)}</select>
   <button aria-label="Reset view" title="Reset view" onClick={()=>setNonce(n=>n+1)} className="hud btn"><RotateCcw size={14}/></button></div>
  {tip&&<div className="hud absolute top-14 left-3 p-2 text-xs pointer-events-none"><b>Section {tip.id}</b>
   <p>{enabled(tip)?`${openSeats(event.seed,tip.id)} seats left`:'Not on sale now'}</p>
   {hover.row?<p className="font-mono">Row {hover.row}, seat {hover.n}: {hover.gone?'unavailable':money(priceOf(tip,hover.row,event,win))}</p>
   :<p className="font-mono">{money(priceOf(tip,ROWS[7],event,win))}–{money(priceOf(tip,'A',event,win))}</p>}</div>}
  {viewSeat&&<div className="hud absolute top-3 right-3 z-10 w-[min(19rem,calc(100%-1.5rem))] p-3 animate-panel-in" aria-live="polite">
   <div className="flex items-center gap-2 text-amber-soft"><Eye size={15}/><span className="text-xs font-semibold uppercase tracking-wider">View from seat</span></div>
   <div className="mt-2 flex justify-between gap-3 text-sm"><span>{viewSeat.sec} · Row {viewSeat.row}, Seat {viewSeat.n}</span><span className="font-mono">{money(viewSeatPrice)}</span></div>
   <div className="mt-1 text-[11px] text-slate-400">{SECTIONS.find(s=>s.id===viewSeat.sec)?.tier} · Drag to look around</div>
   <div className="mt-2 grid grid-cols-4 gap-1">{Object.keys(SEAT_HEADINGS).map(label=><button key={label} aria-pressed={viewOrientation===label} className={`btn !px-1 ${viewOrientation===label?'!border-amber text-amber-soft':''}`} onClick={()=>setViewOrientation(label)}>{label}</button>)}</div>
   <div className="mt-3 flex gap-1"><button className="btn flex-1 flex items-center justify-center" aria-label="Previous adjacent seat" onClick={()=>stepViewSeat(-1)}><ChevronLeft size={14}/>Seat</button>
    <button className="btn flex-1 flex items-center justify-center" aria-label="Next adjacent seat" onClick={()=>stepViewSeat(1)}>Seat<ChevronRight size={14}/></button>
    <button className="btn on flex-1" onClick={()=>{setViewSeatKey(null);setMode('seats')}}>Section</button>
    <button className="btn flex-1" onClick={()=>{setViewSeatKey(null);setMode('bowl')}}>Bowl</button></div>
  </div>}
 </div>;
}
