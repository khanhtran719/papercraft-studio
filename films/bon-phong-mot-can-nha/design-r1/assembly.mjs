import {buildAssets} from '../pilot/assets.js';
import {layout} from './layout.mjs';

// The sole assembly entrypoint used by both adapters; never invokes legacy assemble.
export function assemble(H,profile){
 const assets=buildAssets(H,profile.values);
 function applyLayout(){
  for(const [id,node] of [['guestroom',assets.room],['kitchen',assets.kitchen]]){
   node.position.set(...layout.spaces[id].origin);
   node.rotation.set(...layout.transforms.rotation);node.scale.set(...layout.transforms.scale);
  }
  assets.root.updateWorldMatrix(true,true);
  return assets;
 }
 assets.architecture.assemblyOrigin=[...layout.spaces.kitchen.origin];
 assets.architecture.roomAssemblyOffset=layout.spaces.guestroom.origin.map((v,i)=>v-layout.spaces.kitchen.origin[i]);
 assets.architecture.assemble=applyLayout;
 applyLayout();
 const characters=Object.fromEntries(Object.entries(assets.characters).map(([id,c])=>{
  const bounds=new H.THREE.Box3().setFromObject(c.g);
  return [id,{localScale:c.g.scale.toArray(),worldScale:c.g.getWorldScale(new H.THREE.Vector3()).toArray(),factoryBounds:{min:bounds.min.toArray(),max:bounds.max.toArray(),size:bounds.getSize(new H.THREE.Vector3()).toArray()}}];
 }));
 return {assets,layout,measurements:{threeRevision:H.THREE.REVISION,phase:'factory pose, actual built geometry; before evaluated frame',characters}};
}
