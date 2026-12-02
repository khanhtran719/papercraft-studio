// Stable definitions/instances; film-local assets are not automatically library assets.
const clone=v=>JSON.parse(JSON.stringify(v));
const frozen=v=>{if(v&&typeof v==='object'){Object.values(v).forEach(frozen);Object.freeze(v);}return v;};
const need=(ok,message)=>{if(!ok)throw new Error(message);};
export function createRegistry(definitions) {
 const assets=new Map(),instances=new Map();
 for(const source of definitions){
  const d=clone(source);
  need(typeof d.id==='string'&&d.id.length>0&&!assets.has(d.id),'duplicate/missing asset id');
  need(typeof d.version==='string'&&/^\d+\.\d+\.\d+$/.test(d.version),'asset version required');
  need(['character','environment','prop','material','geometry'].includes(d.kind),'asset kind');
  need(d.provenance?.source&&/^[0-9a-f]{64}$/.test(d.provenance.sha256),'asset provenance');
  need(d.coordinates==='Y_UP_RIGHT_HANDED'&&Number.isFinite(d.scale)&&d.scale>0,'asset coordinates/scale');
  need(Array.isArray(d.dependencies)&&Array.isArray(d.variants)&&d.variants.length>0,'asset dependencies/variants');
  need(d.material_ref&&d.geometry_ref&&d.compatibility,'asset references/compatibility');
  need(d.anchors&&typeof d.anchors==='object'&&!Array.isArray(d.anchors),'asset anchors');
  for(const v of Object.values(d.anchors))need(Array.isArray(v)&&v.length===3&&v.every(Number.isFinite),'anchor must be finite xyz');
  assets.set(d.id,frozen(d));
 }
 const visited=new Set(),active=new Set();
 function visit(id){
  need(assets.has(id),'unknown asset dependency: '+id);need(!active.has(id),'asset dependency cycle');
  if(visited.has(id))return;
  active.add(id);assets.get(id).dependencies.forEach(visit);active.delete(id);visited.add(id);
 }
 assets.forEach((_,id)=>visit(id));
 return Object.freeze({
  definition(id){need(assets.has(id),'unknown asset: '+id);return assets.get(id);},
  instantiate(id,instanceId,variant,factory){
   need(assets.has(id),'unknown asset: '+id);need(typeof instanceId==='string'&&instanceId.length>0&&!instances.has(instanceId),'duplicate/missing instance');
   const d=assets.get(id);need(d.variants.includes(variant),'unknown asset variant');
   const object=factory(d,variant);need(object,'factory must return object');
   const result=Object.freeze({id:instanceId,assetId:id,version:d.version,variant,object});
   instances.set(instanceId,result);return result;
  },
  instance(id){need(instances.has(id),'unknown instance');return instances.get(id);},
  ids(){return [...instances.keys()];}
 });
}
