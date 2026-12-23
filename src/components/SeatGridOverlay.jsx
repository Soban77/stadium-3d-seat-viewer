import {Suspense,useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {Color,Object3D,InstancedMesh} from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCursor,useGLTF} from '@react-three/drei';
import {SEATS,SECTIONS,isReserved} from '../data/stadiumData';
import {textured} from './SurfaceMaps';
import {AssetBoundary} from './OptionalGLB';
import {MODEL_ASSETS} from '../data/modelAssets';
const SIZE=[.46,.16,.38],BACK=[.46,.36,.12];
// All 2,304 seats are one instanced mesh; selected and hovered seats are drawn over it.
function ProceduralSeatLayer({event,enabled,seats,bookedSeats=[],toggle,hover,setHover,mode,section,pick,maps,seatViewActive}){
 const mesh=useRef(),back=useRef(),mount=useRef();
 const cushionGeometry=useMemo(()=>new RoundedBoxGeometry(...SIZE,2,.045),[]);
 const backGeometry=useMemo(()=>new RoundedBoxGeometry(...BACK,2,.035),[]);
 const open=SECTIONS.filter(enabled).map(s=>s.id).join();
 const gone=s=>!open.split(',').includes(s.sec)||isReserved(event.seed,s.sec,s.row,s.n)||bookedSeats.includes(s.key);
 useLayoutEffect(()=>{const o=new Object3D(),c=new Color();
  SEATS.forEach((s,i)=>{o.position.set(...s.pos);o.rotation.y=s.rot;o.updateMatrix();mesh.current.setMatrixAt(i,o.matrix);
   o.position.y+=.25;o.updateMatrix();back.current.setMatrixAt(i,o.matrix);
   o.position.y=s.pos[1]-.08;o.updateMatrix();mount.current.setMatrixAt(i,o.matrix);
   const premium=SECTIONS.find(x=>x.id===s.sec)?.tier==='VIP Pitchside';
   const color=gone(s)?'#20242c':premium?'#a87936':'#667487';mesh.current.setColorAt(i,c.set(color));back.current.setColorAt(i,c.set(gone(s)?'#191d24':premium?'#c18a36':'#485565'))});
  for(const layer of [mesh.current,back.current,mount.current]){layer.instanceMatrix.needsUpdate=true;if(layer.instanceColor)layer.instanceColor.needsUpdate=true;layer.computeBoundingSphere()}},[event.seed,open]);
 const hovered=hover?.row&&SEATS.find(s=>s.sec===hover.id&&s.row===hover.row&&s.n===hover.n);
 useCursor(!!hovered&&!hover.gone);
 const over=(s,e)=>{e.stopPropagation();setHover({id:s.sec,row:s.row,n:s.n,gone:gone(s)})};
 const click=(s,e)=>{e.stopPropagation();if(seatViewActive||e.delta>6||!open.split(',').includes(s.sec))return;
  if(mode!=='seats'||section.id!==s.sec)pick(s.sec);else if(!gone(s))toggle(s.key)};
 const lit=SEATS.filter(s=>seats.includes(s.key)||s===hovered&&!hover.gone);
 return <>
  <instancedMesh ref={mesh} args={[cushionGeometry,null,SEATS.length]} onPointerMove={e=>over(SEATS[e.instanceId],e)}
    onPointerOut={()=>setHover(null)} onClick={e=>click(SEATS[e.instanceId],e)}>
   <meshStandardMaterial {...textured(maps.seat,{color:'#ffffff',roughness:.66,metalness:.08,bumpScale:.012})}/></instancedMesh>
  <instancedMesh ref={back} args={[backGeometry,null,SEATS.length]} raycast={()=>null}>
   <meshStandardMaterial {...textured(maps.seat,{color:'#ffffff',roughness:.62,metalness:.08,bumpScale:.012})}/></instancedMesh>
  <instancedMesh ref={mount} args={[null,null,SEATS.length]} raycast={()=>null}>
   <cylinderGeometry args={[.095,.15,.28,8]}/><meshStandardMaterial {...textured(maps.steel,{color:'#59616b',roughness:.58,metalness:.68,bumpScale:.008})}/></instancedMesh>
  {lit.map(s=><mesh key={s.key} position={[s.pos[0],s.pos[1]+(seats.includes(s.key)?.35:.08),s.pos[2]]} rotation-y={s.rot} scale={1.15}
    castShadow onPointerMove={e=>over(s,e)} onPointerOut={()=>setHover(null)} onClick={e=>click(s,e)}>
   <boxGeometry args={SIZE}/><meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={.65} roughness={.38}/></mesh>)}
 </>;
}

function makeSeatParts(scene){
 scene.updateMatrixWorld(true);const parts=[],textures=new Set();
 scene.traverse(node=>{if(!node.isMesh)return;
  const geometry=node.geometry.clone().applyMatrix4(node.matrixWorld),materials=(Array.isArray(node.material)?node.material:[node.material]).map(source=>{
   const material=source.clone();material.vertexColors=true;material.needsUpdate=true;
   for(const [key,value] of Object.entries(material))if(value?.isTexture){const texture=value.clone();texture.needsUpdate=true;material[key]=texture;textures.add(texture)}
   return material;
  });
  const material=Array.isArray(node.material)?materials:materials[0];
  const mesh=new InstancedMesh(geometry,material,SEATS.length);mesh.receiveShadow=true;mesh.castShadow=false;
  parts.push({geometry,materials,mesh});
 });
 if(!parts.length)throw new Error('The seat GLB does not contain any mesh parts.');
 return {parts,dispose:()=>{parts.forEach(p=>{p.mesh.dispose();p.geometry.dispose();p.materials.forEach(m=>m.dispose())});textures.forEach(t=>t.dispose())}};
}
function InstancedGLBSeats({url,event,enabled,seats,bookedSeats=[],toggle,hover,setHover,mode,section,pick,seatViewActive}){
 const {scene}=useGLTF(url,false,false),owned=useMemo(()=>makeSeatParts(scene),[scene]);
 const meshParts=owned.parts;
 const open=SECTIONS.filter(enabled).map(s=>s.id).join(),gone=s=>!open.split(',').includes(s.sec)||isReserved(event.seed,s.sec,s.row,s.n)||bookedSeats.includes(s.key);
 const hovered=hover?.row&&SEATS.find(s=>s.sec===hover.id&&s.row===hover.row&&s.n===hover.n);
 useCursor(!!hovered&&!hover.gone);
 const over=(s,e)=>{e.stopPropagation();setHover({id:s.sec,row:s.row,n:s.n,gone:gone(s)})};
 const click=(s,e)=>{e.stopPropagation();if(seatViewActive||e.delta>6||!open.split(',').includes(s.sec))return;
  if(mode!=='seats'||section.id!==s.sec)pick(s.sec);else if(!gone(s))toggle(s.key)};
 useEffect(()=>()=>owned.dispose(),[owned]);
 useLayoutEffect(()=>{const o=new Object3D(),c=new Color();meshParts.forEach(({mesh})=>{
  SEATS.forEach((s,i)=>{o.position.set(s.pos[0],s.pos[1]-.22,s.pos[2]);o.rotation.y=Math.atan2(-s.pos[0],-s.pos[2]);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);
   const premium=SECTIONS.find(x=>x.id===s.sec)?.tier==='VIP Pitchside',selected=seats.includes(s.key),isOver=s===hovered&&!hover?.gone;
   mesh.setColorAt(i,c.set(gone(s)?'#353941':selected?'#ffd07a':isOver?'#f5c572':premium?'#d0aa68':'#c2ccd5'))});
  mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();
 })},[meshParts,event.seed,open,seats,hovered,hover?.gone]);
 return <>{meshParts.map(({mesh},part)=><primitive key={part} object={mesh} dispose={null}
  onPointerMove={e=>over(SEATS[e.instanceId],e)} onPointerOut={()=>setHover(null)} onClick={e=>click(SEATS[e.instanceId],e)}/>)}</>;
}
export default function SeatLayer(props){
 const url=MODEL_ASSETS.seat;
 if(!url)return <ProceduralSeatLayer {...props}/>;
 const fallback=<ProceduralSeatLayer {...props}/>;
 return <AssetBoundary key={url} fallback={fallback}><Suspense fallback={fallback}><InstancedGLBSeats url={url} {...props}/></Suspense></AssetBoundary>;
}
