import {useEffect,useMemo,useState} from 'react';
import {CanvasTexture,RepeatWrapping,SRGBColorSpace,NoColorSpace,BackSide,TextureLoader} from 'three';
import {Environment} from '@react-three/drei';

function textureFromPixels(size,paint,colorSpace,repeat){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
 const ctx=canvas.getContext('2d'),image=ctx.createImageData(size,size);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=(y*size+x)*4;const [r,g,b]=paint(x,y,size);
  image.data[i]=r;image.data[i+1]=g;image.data[i+2]=b;image.data[i+3]=255;
 }
 ctx.putImageData(image,0,0);
 const texture=new CanvasTexture(canvas);texture.wrapS=texture.wrapT=RepeatWrapping;
 texture.repeat.set(repeat,repeat);texture.colorSpace=colorSpace;texture.anisotropy=4;
 return texture;
}
const noise=(x,y,seed)=>{const n=Math.sin(x*127.1+y*311.7+seed*74.7)*43758.5453;return n-Math.floor(n)};
function makeFamily(base,seed,repeat){
 const color=textureFromPixels(128,(x,y)=>{const n=(noise(x,y,seed)-.5)*20;return base.map(v=>Math.max(0,Math.min(255,v+n)))},SRGBColorSpace,repeat);
 const roughness=textureFromPixels(128,(x,y)=>{const v=130+noise(x,y,seed+2)*110;return [v,v,v]},NoColorSpace,repeat);
 const bump=textureFromPixels(128,(x,y)=>{
  const mortar=((x%32)<2||(y%32)<2)?-45:0,v=128+(noise(x,y,seed+4)-.5)*75+mortar;return [v,v,v]
 },NoColorSpace,repeat);
 return {color,roughness,bump};
}
export function useSurfaceMaps(){
 const maps=useMemo(()=>({concrete:makeFamily([91,96,103],3,5),steel:makeFamily([83,91,101],7,4),
  seat:makeFamily([143,148,153],11,2),turf:makeFamily([37,91,55],17,3)}),[]);
 useEffect(()=>()=>Object.values(maps).forEach(family=>Object.values(family).forEach(texture=>texture.dispose())),[maps]);
 return maps;
}
const SURFACE_ALIASES={tier:'concrete',riser:'concrete',outer:'apron'};

// Optional files live under public/textures/<surface>/{albedo,normal,roughness,ao}.*.
// Missing files keep their matching procedural map without affecting the build.
const EXTERNAL_SURFACES={
 concrete:{base:'/textures/concrete',repeat:5},
 apron:{base:'/textures/apron',repeat:4},
 turf:{base:'/textures/turf',repeat:1},
};
export function useOptionalSurfaceMaps(fallback){
 const [loaded,setLoaded]=useState({});
 useEffect(()=>{
  let active=true;const owned=[];const loader=new TextureLoader();
  for(const [surface,{base,repeat}] of Object.entries(EXTERNAL_SURFACES))for(const [key,file,colorSpace] of [
   ['color','albedo.jpg',SRGBColorSpace],['normal','normal.jpg',NoColorSpace],['roughness','roughness.jpg',NoColorSpace],['ao','ao.jpg',NoColorSpace],
  ])loader.load(`${base}/${file}`,texture=>{
   texture.colorSpace=colorSpace;texture.wrapS=texture.wrapT=RepeatWrapping;texture.repeat.set(repeat,repeat);texture.anisotropy=8;texture.needsUpdate=true;owned.push(texture);
   if(active)setLoaded(v=>({...v,[surface]:{...v[surface],[key]:texture}}));
  },undefined,()=>{});
  return ()=>{active=false;owned.forEach(texture=>texture.dispose())};
 },[]);
 const externalSurfaces=Object.fromEntries(Object.entries(EXTERNAL_SURFACES).map(([surface])=>{
  const base=fallback[surface==='apron'?'concrete':surface];const external=loaded[surface]||{};
  return [surface,{color:external.color||base.color,normal:external.normal,roughness:external.roughness||base.roughness,ao:external.ao,bump:base.bump}];
 }));
 return {...fallback,...externalSurfaces,tier:fallback.concrete,riser:fallback.concrete,outer:externalSurfaces.apron};
}

export function makePitchTexture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d');
 ctx.fillStyle='#27653f';ctx.fillRect(0,0,256,256);
 for(let band=0;band<8;band++){
  ctx.fillStyle=band%2?'rgba(141,190,130,.16)':'rgba(7,38,24,.12)';ctx.fillRect(band*32,0,32,256);
 }
 let seed=271828;for(let i=0;i<18000;i++){seed=(seed*16807)%2147483647;const x=seed%256;seed=(seed*16807)%2147483647;const y=seed%256;
  ctx.fillStyle=(seed%2)?'rgba(215,231,190,.045)':'rgba(5,25,16,.055)';ctx.fillRect(x,y,1,1)}
 const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;texture.wrapS=texture.wrapT=RepeatWrapping;texture.repeat.set(1,1);texture.anisotropy=4;return texture;
}

// A tiny generated studio helps metal and seat materials read without loading remote HDR files.
export function StadiumEnvironment(){
 return <Environment resolution={128} background={false}>
  <mesh scale={80}><sphereGeometry args={[1,24,16]}/><meshBasicMaterial color="#101722" side={BackSide}/></mesh>
  <mesh position={[0,18,0]}><sphereGeometry args={[7,16,12]}/><meshBasicMaterial color="#fff0d2"/></mesh>
  <mesh position={[-24,8,18]}><sphereGeometry args={[5,16,12]}/><meshBasicMaterial color="#c2d8ff"/></mesh>
  <mesh position={[24,7,-18]}><sphereGeometry args={[6,16,12]}/><meshBasicMaterial color="#f2c77c"/></mesh>
 </Environment>;
}

let safeProceduralFamily;
export function textured(family,props={}){
 let resolved=family;
 if(typeof family==='string')resolved=props.registry?.[family]||props.registry?.[SURFACE_ALIASES[family]];
 if(!resolved||!resolved.color)resolved=safeProceduralFamily||=makeFamily([105,114,124],29,4);
 const {registry,...materialProps}=props;
 return {map:resolved.color,normalMap:resolved.normal,roughnessMap:resolved.roughness,aoMap:resolved.ao,bumpMap:resolved.bump,bumpScale:.025,...materialProps};
}
