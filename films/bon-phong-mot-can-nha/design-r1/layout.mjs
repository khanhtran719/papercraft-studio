// Pilot n015-threshold only. Axes and dimensions remain those of the existing assets.
const freeze=value=>{if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;};
export const layout=freeze({
 id:'bon-phong-mot-can-nha/design-r1/assembled-v1',
 environmentId:'bon-phong-mot-can-nha/house',variantId:'design-r1/assembled-v1',
 sequenceId:'n015-threshold',totalFrames:1881,units:'existing Papercraft runtime units',
 spaces:{guestroom:{legacyOrigin:[0,0,0],origin:[29.7,5.61,1.2],delta:[29.7,5.61,1.2]},kitchen:{legacyOrigin:[24,0,0],origin:[24,0,0],delta:[0,0,0]}},
 transforms:{rotation:[0,0,0],scale:[1,1,1]},
 characterScale:{policy:'preserve factory scale; measure each built character in assemble()',evidence:'adapter.measurements.characters'},
 semanticAnchors:{
  guestroomThreshold:{position:[24.69,5.6225,2.2],space:'canonical-world',status:'inferred',basis:'boundary mesh AABB floor midpoint; proxy only'},
  kitchenThreshold:{position:[22.9,.0125,2.125],space:'canonical-world',status:'inferred',basis:'boundary mesh AABB floor midpoint; proxy only'}
 },
 standingZones:[{id:'guestroom-door-standing',center:[25.5,5.61,3.6],radius:.25,space:'canonical-world',status:'candidate',basis:'measured preview actor position; clearance unverified'}],
 routes:[{id:'guestroom-to-kitchen',anchors:['guestroomThreshold','kitchenThreshold'],status:'candidate',basis:'semantic endpoints only; no straight-line, stair or navigation validity asserted'}]
});
// Derived from pilot/motion.mjs: explicit location cuts at 806 and 1220.
export const vyOwnership=freeze([{start:0,end:806,space:'guestroom'},{start:806,end:1220,space:'kitchen'},{start:1220,end:1881,space:'guestroom'}]);
// Exact pilot-r2 timeline projection. No coordinate or shot-name heuristic.
export const shots=freeze([
 ['n015-threshold-s01',0,198,'guestroom'],['n015-threshold-s02',198,351,'guestroom'],
 ['n015-threshold-s03',351,438,'guestroom'],['n015-threshold-s04',438,543,'guestroom'],
 ['n015-threshold-s05',543,671,'guestroom'],['n015-threshold-s06',671,806,'guestroom'],
 ['n015-threshold-s07',806,894,'kitchen'],['n015-threshold-s08',894,1040,'kitchen'],
 ['n015-threshold-s09',1040,1220,'kitchen'],['n015-threshold-s10',1220,1561,'guestroom'],
 ['n015-threshold-s11',1561,1881,'guestroom']
].map(([id,start,end,space])=>({id,start,end,space})));
const fixed=freeze({quynh:'guestroom',thu:'kitchen',friend1:'kitchen',friend2:'kitchen'});
export const contactSpaces=freeze({'wicker-back':'guestroom','solid-back-left':'guestroom','solid-back-right':'guestroom','door-handle':'guestroom','desk-left':'guestroom','desk-right':'guestroom','phone-grip':'guestroom','cup-handle':'kitchen'});
export function validateFrame(frame){if(!Number.isInteger(frame)||frame<0||frame>=layout.totalFrames)throw Error('Unknown frame: '+frame);}
export function actorSpace(id,frame){validateFrame(frame);if(id==='vy')return vyOwnership.find(r=>frame>=r.start&&frame<r.end).space;if(!Object.hasOwn(fixed,id))throw Error('Unknown actor: '+id);return fixed[id];}
export function shotSpace(id,frame){validateFrame(frame);const s=shots.find(s=>s.id===id);if(!s||frame<s.start||frame>=s.end)throw Error('Unknown shot or frame ownership: '+id);return s.space;}
export function toWorld(space,point){
 if(!Object.hasOwn(layout.spaces,space))throw Error('Unknown space: '+space);
 if(!Array.isArray(point)||point.length!==3||!point.every(Number.isFinite))throw Error('Invalid world point');
 return point.map((v,i)=>v+layout.spaces[space].delta[i]);
}
export function validateTimeline(t){if(t?.total_frames!==layout.totalFrames||t?.shots?.length!==shots.length||shots.some((s,i)=>t.shots[i].id!==s.id||t.shots[i].start_frame!==s.start||t.shots[i].end_frame!==s.end))throw Error('Unsupported pilot timeline');}
