// Add optional Blender GLBs to src/assets/models; absent files are omitted at build time.
const discovered=import.meta.glob('../assets/models/*.glb',{eager:true,query:'?url',import:'default'});
export const MODEL_ASSETS=Object.fromEntries(Object.entries(discovered).map(([path,url])=>[
 path.split('/').pop()?.replace(/\.glb$/i,''),url
]));
