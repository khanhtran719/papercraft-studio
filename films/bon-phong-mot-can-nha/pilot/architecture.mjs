// FLAGSHIP-015 background candidate bg-r3. All dimensions use the existing 3.55-unit person.
// Artwork only: shared paper primitives, no animation or production timeline changes.
export function buildArchitecture({THREE,group,box,panel,card,label},room,kitchen,{cream,ink,sage,wall}) {
  const height=5.45,upperFloor=5.61;
  const roomShell=group(room,'room-architecture'),kitchenShell=group(kitchen,'kitchen-architecture');
  const cutaway=[];
  function slab(parent,name,x0,x1,z0,z1,y,color) {
    const o=box(parent,x1-x0,.16,z1-z0,color,(x0+x1)/2,y-.16,(z0+z1)/2);o.name=name;return o;
  }
  function wallBox(parent,name,w,h,d,x,y,z,color=wall){const o=box(parent,w,h,d,color,x,y,z);o.name=name;return o;}
  // Film-local facade strips leave genuine door/window apertures, with solid jambs and lintels.
  function facade(parent,name,x0,x1,y0,y1,z,openings,color=wall){
    const g=group(parent,name);let edge=x0;
    for(const [left,right,bottom,top] of openings){
      if(left>edge)wallBox(g,name+'-pier',left-edge,y1-y0,.18,(left+edge)/2,y0,z,color);
      if(bottom>y0)wallBox(g,name+'-sill-wall',right-left,bottom-y0,.18,(left+right)/2,y0,z,color);
      if(top<y1)wallBox(g,name+'-head-wall',right-left,y1-top,.18,(left+right)/2,top,z,color);
      for(const x of [left,right])box(g,.13,top-bottom,.30,sage,x,bottom,z);
      box(g,right-left+.13,.13,.30,sage,(left+right)/2,top-.06,z);
      if(bottom>y0){
        box(g,right-left+.3,.13,.40,cream,(left+right)/2,bottom-.06,z);
        box(g,.08,top-bottom,.18,sage,(left+right)/2,bottom,z);
        box(g,right-left,.08,.18,sage,(left+right)/2,(bottom+top)/2,z);
      }
      edge=right;
    }
    if(edge<x1)wallBox(g,name+'-pier',x1-edge,y1-y0,.18,(edge+x1)/2,y0,z,color);
    return g;
  }
  // L-shaped plan: the bedroom ends at its front wall; only the recessed hall projects forward.
  slab(roomShell,'upper-floor',-7.08,7.08,-4.88,4.59,0,'#B6A087');
  slab(roomShell,'hall-extension',-7.08,-2.79,4.59,5.2,0,'#B6A087');
  wallBox(roomShell,'room-back',14.16,height,.18,0,0,-4.8);
  wallBox(roomShell,'room-left',.18,height,5.8,-7,0,-1.9);
  cutaway.push(wallBox(roomShell,'room-right',.18,height,9.3,7,0,-.15));
  // Recessed entrance: existing hinge (-5.8,0,1), clear opening [-5.85,-4.17].
  wallBox(roomShell,'door-left-wall',1.15,height,.24,-6.425,0,1);
  wallBox(roomShell,'door-right-wall',1.47,height,.24,-3.435,0,1);
  wallBox(roomShell,'door-lintel',1.68,height-4.15,.24,-5.01,4.15,1);
  wallBox(roomShell,'door-reveal-return',.18,height,4.2,-2.7,0,3.1);
  cutaway.push(facade(roomShell,'room-front',-2.7,7,0,height,4.5,[[0,3.2,1.65,4.1]]));
  // Low wall bases remain visible in a cutaway so the room/hall boundary is unambiguous.
  wallBox(roomShell,'front-wall-base',9.7,.18,.20,2.15,0,4.5,sage);
  wallBox(roomShell,'right-wall-base',.20,.18,9.48,7,0,-.15,sage);
  cutaway.push(wallBox(roomShell,'hall-end-wall',4.29,height,.18,-4.935,0,5.2));
  wallBox(roomShell,'hall-end-base',4.29,.18,.20,-4.935,0,5.2,sage);
  // Guard the short hall edge between the room corner and the stair-head landing.
  for(const z of [1.12,2.15])box(roomShell,.08,1.46,.08,sage,-7,0,z);
  beam(roomShell,'hall-west-guard',[-7,1.46,1.12],[-7,1.46,2.15],.10,.10,sage);
  for(const [x,w] of [[-6.425,1.15],[-3.435,1.47]])wallBox(roomShell,'entrance-plinth',w,.18,.04,x,.08,1.145,sage);
  wallBox(roomShell,'back-plinth',13.8,.18,.10,0,.08,-4.66,sage);
  const plaque=group(roomShell,'room-number',-5.01,4.35,1.16);
  box(plaque,1.45,.52,.08,sage,0,0,0);label(plaque,'PHÒNG 02',1.34,.40,0,.06,.065,cream,ink);
  // Physical tear-off calendar: month/year only; source does not specify exact April dates.
  const calendar=group(roomShell,'april-2024-calendar',-3.45,2.5,1.17);
  box(calendar,1.0,1.25,.075,'#9E8869',0,0,0);
  panel(calendar,.88,1.08,cream,0,.08,.065);
  label(calendar,'2024',.86,.25,0,.89,.10,sage,cream);
  label(calendar,'THÁNG',.76,.20,0,.65,.10,cream,ink);
  label(calendar,'04',.76,.57,0,.15,.10,cream,ink);
  for(const x of [-.25,.25])box(calendar,.06,.15,.06,ink,x,1.14,.04);
  box(calendar,.06,.12,.06,'#79694F',0,1.27,-.01);
  // Kitchen and stairwell form one ground-floor footprint. The partition contains a real opening.
  slab(kitchenShell,'ground-floor',-11.1,12.9,-4.7,7,0,'#B9AD96');
  wallBox(kitchenShell,'kitchen-back',24,height,.18,.9,0,-4.6,'#D6C5AB');
  wallBox(kitchenShell,'stairwell-left',.18,height,11.7,-11,0,1.15,'#C9BBA5');
  cutaway.push(wallBox(kitchenShell,'kitchen-right',.18,height,11.7,12.8,0,1.15,'#C9BBA5'));
  const partition=group(kitchenShell,'kitchen-door-wall');
  wallBox(partition,'north-pier',.24,height,.90,-1.1,0,0,'#D6C5AB');
  wallBox(partition,'south-pier',.24,height,3.20,-1.1,0,5.4,'#D6C5AB');
  wallBox(partition,'portal-lintel',.24,height-4.46,3.35,-1.1,4.46,2.125,'#D6C5AB');
  for(const z of [.45,3.8])box(partition,.32,4.46,.17,sage,-1.1,0,z);
  box(partition,.32,.16,3.52,sage,-1.1,4.30,2.125);
  // Two flights; original lower six tread tops are preserved (.09 to 1.29).
  const stairs=group(kitchenShell,'u-stair');
  const treads=[];
  function tread(name,x,y,z){const o=box(stairs,.58,.09,1.5,'#A18E72',x,y-.09,z);o.name=name;treads.push(o);}
  for(let j=0;j<11;j++)tread('lower-'+j,-3.3-j*.58,.09+j*.24,1.8);
  const landing=slab(stairs,'half-landing',-10.8,-9.39,1.05,4.85,2.73,'#A18E72');
  for(let j=0;j<11;j++)tread('upper-'+j,-9.1+j*.58,2.97+j*.24,4.1);
  // Folded stringers carry the treads, with rails and posts clear of the walking width.
  function beam(parent,name,start,end,w=.10,d=.10,color='#79694F'){
    const a=new THREE.Vector3(...start),b=new THREE.Vector3(...end),v=b.clone().sub(a);
    const o=box(parent,w,v.length(),d,color,...start);o.name=name;
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o;
  }
  for(const z of [1.10,2.50]){
    beam(stairs,'lower-stringer',[-3.05,.01,z],[-9.39,2.60,z],.14,.14);
    beam(stairs,'lower-handrail',[-3.3,1.55,z],[-9.5,4.10,z],.10,.10,sage);
    for(let j=0;j<11;j+=2)box(stairs,.08,1.46,.08,sage,-3.3-j*.58,.09+j*.24,z);
  }
  for(const z of [3.40,4.80]){
    beam(stairs,'upper-stringer',[-9.39,2.72,z],[-3.01,5.36,z],.14,.14);
    beam(stairs,'upper-handrail',[-9.5,4.26,z],[-2.8,7.03,z],.10,.10,sage);
    for(let j=0;j<11;j+=2)box(stairs,.08,1.46,.08,sage,-9.1+j*.58,2.97+j*.24,z);
  }
  for(const x of [-10.65,-9.55])for(const z of [1.2,4.7])box(stairs,.14,2.57,.14,'#79694F',x,0,z);
  for(const z of [1.1,2.3,3.5,4.8])box(stairs,.08,1.46,.08,sage,-10.72,2.73,z);
  beam(stairs,'landing-handrail',[-10.72,4.19,1.1],[-10.72,4.19,4.8],.10,.10,sage);
  // Hall landing is flush with the upper guestroom floor when assembled for review.
  const hall=group(kitchenShell,'upper-hall');
  // Landing ends at the room floor edge: no coplanar overlap, no wall across the stair exit.
  slab(hall,'stair-head-landing',-3.01,-1.38,3.35,6.4,upperFloor,'#B6A087');
  // Supports sit outside the kitchen doorway and lower stair exit.
  for(const z of [4.95,6.25])box(hall,.16,upperFloor-.16,.16,sage,-2.85,0,z);
  for(const x of [-3,-1.6])box(hall,.09,1.46,.09,sage,x,upperFloor,6.4);
  beam(hall,'hall-guard',[-3,upperFloor+1.46,6.4],[-1.6,upperFloor+1.46,6.4],.10,.10,sage);
  for(const x of [-3,-1.5])box(hall,.09,1.46,.09,sage,x,upperFloor,3.35);
  beam(hall,'hall-rear-guard',[-3,upperFloor+1.46,3.35],[-1.5,upperFloor+1.46,3.35],.10,.10,sage);
  // A perimeter beam and corner posts support the assembled upper storey without occupying the route.
  for(const x of [-1.28,12.65])for(const z of [-3.55,5.62])box(kitchenShell,.18,upperFloor-.16,.18,sage,x,0,z);
  box(kitchenShell,14.1,.26,.18,sage,5.7,height,5.62);
  // Complete house envelope: no presentation cutaways are needed for interior cameras.
  const envelope=group(kitchenShell,'house-envelope');
  const top=upperFloor+height;
  facade(envelope,'house-front-ground',-11,12.8,0,height,7,
    [[-9,-4.4,1.3,4.15],[1,5,1.65,4.15],[8.5,11,0,4.15]],'#D6C5AB');
  facade(envelope,'stairwell-front-upper',-11,-1.38,height,top,6.4,[[-9,-4.4,6.2,9.4]]);
  wallBox(envelope,'stairwell-left-upper',.18,top-height,10,-11,height,1.4,'#C9BBA5');
  wallBox(envelope,'stairwell-back-upper',9.62,top-height,.18,-6.19,height,-3.6);
  // Small setbacks meet their lower storey through solid wall/floor returns, not open air.
  slab(envelope,'front-setback-cap',-11,-1.38,6.4,7.1,upperFloor,'#B6A087');
  slab(envelope,'back-setback-cap',-11,12.8,-4.7,-3.6,upperFloor,'#B6A087');
  slab(envelope,'front-room-cap',2.91,12.8,5.79,7.1,upperFloor,'#B6A087');
  slab(envelope,'front-hall-cap',-1.38,2.91,6.4,7.1,upperFloor,'#B6A087');
  // Close the former bypass behind the kitchen portal; a shallow recess clears the existing cupboard.
  wallBox(partition,'kitchen-partition-back',.18,height,4.15,-.5,0,-2.525,'#D6C5AB');
  wallBox(partition,'kitchen-partition-return',.6,height,.18,-.8,0,-.45,'#D6C5AB');
  // House entrance opens directly to the free side of the kitchen, away from the family table.
  const houseDoor=group(envelope,'house-door',8.57,0,7);
  box(houseDoor,2.36,4,.12,sage,1.18,0,0);
  for(const y of [.4,2.15])panel(houseDoor,1.95,1.35,'#829488',1.18,y,.08);
  box(houseDoor,.17,.09,.14,'#B29A65',2.13,1.7,.15);
  // Closed ceilings, then two folded roof sheets: the model stays enclosed from every camera.
  slab(roomShell,'room-ceiling',-7.08,7.08,-4.88,4.59,height+.12,cream);
  slab(roomShell,'hall-ceiling',-7.08,-2.79,4.59,5.2,height+.12,cream);
  slab(envelope,'stairwell-ceiling',-11.1,-1.38,-3.7,6.5,top+.12,cream);
  const roof=group(envelope,'house-roof');
  const roofRise=2.0,halfSpan=5.5,roofRun=Math.hypot(roofRise,halfSpan);
  for(const sign of [-1,1]){
    const sheet=panel(roof,24.4,roofRun,'#71816F',.9,top+.2,1.5+sign*halfSpan);
    sheet.rotation.x=-sign*Math.atan2(halfSpan,roofRise);
  }
  for(const x of [-11.3,13.1]){
    const gable=card(roof,[[-halfSpan,0],[halfSpan,0],[0,roofRise]],wall,x,top+.2,1.5);
    gable.rotation.y=Math.PI/2;
  }
  beam(roof,'roof-ridge',[-11.3,top+2.2,1.5],[13.1,top+2.2,1.5],.12,.12,sage);
  return {roomShell,kitchenShell,cutaway,plaque,calendar,partition,stairs,treads,landing,hall,envelope,roof,houseDoor,
    upperFloor,roomAssemblyOffset:[5.7,upperFloor,1.2],
    layoutRevision:'background-r3',storyTime:'2024-04'};
}
