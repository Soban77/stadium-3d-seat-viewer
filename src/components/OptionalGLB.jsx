import {Component,Suspense,useEffect,useMemo} from 'react';
import {useGLTF} from '@react-three/drei';

function copyScene(source){
 const scene=source.clone(true),geometries=[],materials=[],textures=new Set();
 scene.traverse(node=>{
  if(!node.isMesh)return;
  node.castShadow=true;node.receiveShadow=true;
  const geometry=node.geometry.clone();geometries.push(geometry);node.geometry=geometry;
  const copy=material=>{
   const next=material.clone();materials.push(next);
   for(const [key,value] of Object.entries(next))if(value?.isTexture){const texture=value.clone();texture.needsUpdate=true;next[key]=texture;textures.add(texture)}
   return next;
  };
  node.material=Array.isArray(node.material)?node.material.map(copy):copy(node.material);
 });
 return {scene,dispose:()=>{geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose())}};
}

export class AssetBoundary extends Component{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?this.props.fallback:this.props.children}
}
function LoadedGLB({url,position,rotation,scale}){
 // Deliberately disable remote Draco/Meshopt decoder defaults; ship ordinary GLBs unless local decoders are configured.
 const {scene}=useGLTF(url,false,false);
 const owned=useMemo(()=>copyScene(scene),[scene]);
 useEffect(()=>()=>owned.dispose(),[owned]);
 return <primitive object={owned.scene} dispose={null} position={position} rotation={rotation} scale={scale} castShadow receiveShadow/>;
}
export default function OptionalGLB({url,fallback,position=[0,0,0],rotation=[0,0,0],scale=1}){
 if(!url)return fallback;
 return <AssetBoundary key={url} fallback={fallback}><Suspense fallback={fallback}>
  <LoadedGLB url={url} position={position} rotation={rotation} scale={scale}/>
 </Suspense></AssetBoundary>;
}

export {copyScene};
