// FLAGSHIP-015 background candidate bg-r4. All dimensions use the existing 3.55-unit person.
// Artwork only: shared paper primitives, no animation or production timeline changes.
export function buildArchitecture({THREE,group,box,panel,card,label},room,kitchen,{cream,ink,sage,wall}) {
  const height=5.45,upperFloor=5.61;
  const assemblyOrigin=[24,0,0],roomAssemblyOffset=[5.7,upperFloor,1.2];
  const floor='#C8B695',plaster='#E8DFCC',ceiling='#F4EDDF';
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
  slab(roomShell,'upper-floor',-7.08,7.08,-4.88,4.59,0,floor);
  slab(roomShell,'hall-extension',-7.08,-2.79,4.59,5.2,0,floor);
  facade(roomShell,'room-back',-7.08,7.08,0,height,-4.8,[[1.1,4.5,1.65,4.2]]);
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
  box(plaque,1.02,.34,.06,sage,0,0,0);label(plaque,'PHÒNG 02',.95,.28,0,.03,.05,cream,ink);
  // Physical tear-off calendar: month/year only; source does not specify exact April dates.
  const calendar=group(roomShell,'april-2024-calendar',-3.45,2.65,1.17);calendar.scale.setScalar(.74);
  box(calendar,1.0,1.25,.075,'#9E8869',0,0,0);
  panel(calendar,.88,1.08,cream,0,.08,.065);
  label(calendar,'2024',.86,.25,0,.89,.10,sage,cream);
  label(calendar,'THÁNG',.76,.20,0,.65,.10,cream,ink);
  label(calendar,'04',.76,.57,0,.15,.10,cream,ink);
  for(const x of [-.25,.25])box(calendar,.06,.15,.06,ink,x,1.14,.04);
  box(calendar,.06,.12,.06,'#79694F',0,1.27,-.01);
  // Kitchen and stairwell form one ground-floor footprint. The partition contains a real opening.
  slab(kitchenShell,'ground-floor',-11.1,12.9,-4.7,7,0,'#D0C4AB');
  facade(kitchenShell,'kitchen-back',-11.1,12.9,0,height,-4.6,[[-9.1,-6.9,0,4.15],[1.9,5.1,1.8,4.2]],plaster);
  wallBox(kitchenShell,'stairwell-left',.18,height,11.7,-11,0,1.15,'#DDD6C3');
  cutaway.push(wallBox(kitchenShell,'kitchen-right',.18,height,11.7,12.8,0,1.15,'#DDD6C3'));
  const partition=group(kitchenShell,'kitchen-door-wall');
  wallBox(partition,'north-pier',.24,height,.90,-1.1,0,0,plaster);
  wallBox(partition,'south-pier',.24,height,3.20,-1.1,0,5.4,plaster);
  wallBox(partition,'portal-lintel',.24,height-4.46,3.35,-1.1,4.46,2.125,plaster);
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
  slab(hall,'stair-head-landing',-3.01,-1.38,3.35,6.4,upperFloor,floor);
  // Supports sit outside the kitchen doorway and lower stair exit.
  for(const z of [4.95,6.25])box(hall,.16,upperFloor-.16,.16,sage,-2.85,0,z);
  for(const x of [-3,-1.5])box(hall,.09,1.46,.09,sage,x,upperFloor,3.35);
  beam(hall,'hall-rear-guard',[-3,upperFloor+1.46,3.35],[-1.5,upperFloor+1.46,3.35],.10,.10,sage);
  // A perimeter beam and corner posts support the assembled upper storey without occupying the route.
  for(const x of [-1.28,12.65])for(const z of [-3.55,5.62])box(kitchenShell,.18,upperFloor-.16,.18,sage,x,0,z);
  box(kitchenShell,14.1,.26,.18,sage,5.7,height,5.62);
  // Complete house envelope: no presentation cutaways are needed for interior cameras.
  const envelope=group(kitchenShell,'house-envelope');
  const top=upperFloor+height;
  facade(envelope,'house-front-ground',-11,-1.1,0,height,7,[[-9,-4.4,1.3,4.15]],plaster);
  facade(envelope,'stairwell-front-upper',-11,-1.38,height,top,6.4,[[-9,-4.4,6.2,9.4]]);
  wallBox(envelope,'stairwell-left-upper',.18,top-height,10,-11,height,1.4,'#DDD6C3');
  wallBox(envelope,'stairwell-back-upper',9.62,top-height,.18,-6.19,height,-3.6);
  // Small setbacks meet their lower storey through solid wall/floor returns, not open air.
  slab(envelope,'front-setback-cap',-11,-1.38,6.4,7.1,upperFloor,floor);
  slab(envelope,'back-setback-cap',-11,12.8,-4.7,-3.6,upperFloor,floor);
  slab(envelope,'front-room-cap',2.91,12.8,5.79,7.1,upperFloor,floor);
  slab(envelope,'front-hall-cap',-1.38,2.91,6.4,7.1,upperFloor,floor);
  // Close the former bypass behind the kitchen portal; a shallow recess clears the existing cupboard.
  wallBox(partition,'kitchen-partition-back',.18,height,4.15,-.5,0,-2.525,plaster);
  wallBox(partition,'kitchen-partition-return',.6,height,.18,-.8,0,-.45,plaster);
  // House entrance opens directly to the free side of the kitchen, away from the family table.
  const houseDoor=group(envelope,'house-door',9.18,0,12.8);
  box(houseDoor,2.36,4,.12,sage,1.18,0,0);
  for(const y of [.4,2.15])panel(houseDoor,1.95,1.35,'#829488',1.18,y,.08);
  box(houseDoor,.17,.09,.14,'#B29A65',2.13,1.7,.15);
  // Closed ceilings, then two folded roof sheets: the model stays enclosed from every camera.
  slab(roomShell,'room-ceiling',-7.08,7.08,-4.88,4.59,height+.12,ceiling);
  slab(roomShell,'hall-ceiling',-7.08,-2.79,4.59,5.2,height+.12,ceiling);
  slab(envelope,'stairwell-ceiling',-11.1,-1.38,-3.7,6.5,top+.12,ceiling);
  const roof=group(envelope,'house-roof');
  const roofRise=2.6,halfSpan=5.5,roofRun=Math.hypot(roofRise,halfSpan);
  for(const sign of [-1,1]){
    const sheet=panel(roof,24.4,roofRun,'#789080',.9,top+.2,1.5+sign*halfSpan);
    sheet.rotation.x=-sign*Math.atan2(halfSpan,roofRise);
  }
  for(const x of [-11.3,13.1]){
    const gable=card(roof,[[-halfSpan,0],[halfSpan,0],[0,roofRise]],wall,x,top+.2,1.5);
    gable.rotation.y=Math.PI/2;
  }
  beam(roof,'roof-ridge',[-11.3,top+2.8,1.5],[13.1,top+2.8,1.5],.12,.12,sage);
  // R4 family frontage: a compact kitchen, side vestibule and low porch volume.
  const domestic=group(envelope,'family-frontage');
  slab(domestic,'family-floor',-1.1,12.9,7,12.9,0,floor);
  facade(domestic,'kitchen-front-partition',-1.1,8.2,0,height,4.5,[[4.65,6.85,0,4.15]],plaster);
  // Closed family-room door leaves the existing kitchen performance/furniture untouched.
  box(domestic,2.04,3.96,.10,'#91A18C',5.75,0,4.5);
  const east=group(domestic,'kitchen-east-partition',8.2,0,0);east.rotation.y=Math.PI/2;
  facade(east,'vestibule-portal',-4.5,4.6,0,height,0,[[-3.65,-.75,0,4.3]],plaster);
  wallBox(domestic,'family-left',.18,height,5.8,-1.1,0,9.9);
  wallBox(domestic,'family-right',.18,height,5.8,12.8,0,9.9);
  facade(domestic,'family-front',-1.1,12.8,0,height,12.8,[[1,5.7,1.4,4.15],[9.1,11.6,0,4.15]],plaster);
  slab(domestic,'family-ceiling',-1.1,12.8,5.8,12.8,height+.16,ceiling);
  slab(domestic,'porch-floor',-.9,13.0,12.9,15.25,0,'#D4C6AD');
  for(const x of [0,7.9,12.5])box(domestic,.15,5.75,.15,sage,x,0,14.9);
  // Lean-to roof and side closures meet the main house, breaking up the formerly long box.
  const roofDepth=9.5,drop=.85;
  const porchRoof=panel(domestic,14.7,Math.hypot(roofDepth,drop),'#8C9C86',5.8,6.6,5.8);
  porchRoof.rotation.x=Math.PI/2+Math.atan2(drop,roofDepth);
  for(const x of [-1.55,13.15]){
    const cheek=card(domestic,[[5.8,5.45],[15.3,5.45],[15.3,5.75],[5.8,6.6]],plaster,x,0,0);cheek.rotation.y=-Math.PI/2;
  }
  for(let i=0;i<3;i++)slab(domestic,'porch-step-'+i,8.7,11.9,15.25+i*.48,15.73+i*.48,-.16*(i+1),'#C3B497');
  // Three additional guest-room shells behind the family/core block; interiors deferred.
  const rear=group(envelope,'rear-guest-wing',0,0,-5);
  // A roofed side passage reaches the rear rooms; the kitchen faces an open light court.
  slab(envelope,'rear-connector-floor',-11.1,-6.8,-9.7,-4.7,0,floor);
  wallBox(envelope,'rear-connector-west',.18,5.2,5.1,-11,0,-7.15);
  const connector=group(envelope,'rear-connector-east',-6.8,0,0);connector.rotation.y=Math.PI/2;
  facade(connector,'court-side-window',4.6,9.7,0,5.2,0,[[5.4,8.7,1.2,4.0]],plaster);
  slab(envelope,'rear-connector-ceiling',-11.1,-6.8,-9.7,-4.6,5.3,ceiling);
  slab(envelope,'rear-connector-cover',-11.2,-6.7,-9.8,-4.6,5.36,'#A1AE99');
  wallBox(envelope,'court-east-boundary',.18,.95,5.1,12.8,-.65,-7.15,'#B0B397');
  slab(rear,'rear-hall-east',-6.8,12.9,-8,-4.7,0,floor);
  slab(rear,'rear-hall-west',-11.1,-9.4,-8,-4.7,0,floor);
  slab(rear,'rear-hall-arrival',-9.4,-6.8,-6.8,-4.7,0,floor);
  for(let i=0;i<3;i++)slab(rear,'garden-room-step-'+i,-9.4,-6.8,-7.2-i*.4,-6.8-i*.4,-.16*(i+1),'#C3B497');
  wallBox(rear,'rear-hall-left',.18,5.2,3.4,-11,0,-6.3);
  wallBox(rear,'rear-hall-right',.18,5.2,3.4,12.8,0,-6.3);
  slab(rear,'rear-hall-ceiling',-11.1,12.9,-8,-4.7,5.3,ceiling);
  slab(rear,'rear-hall-cover',-11.2,13,-8,-4.6,5.36,'#A1AE99');
  for(const [number,x0,x1,baseY,doorX] of [['04',-11,-3.5,-.48,-8.1],['01',-3.5,4.5,0,.1],['03',4.5,12.8,0,8.3]]){
    const g=group(rear,'guestroom-'+number);
    slab(g,'guestroom-'+number+'-floor',x0,x1,-15.4,-8,baseY,floor);
    facade(g,'guestroom-'+number+'-front',x0,x1,baseY,5.2,-8,[[doorX-1.05,doorX+1.05,baseY,baseY+4.05]],'#D5DEC9');
    box(g,1.96,3.96,.10,'#829780',doorX,baseY,-8);
    label(g,'PHÒNG '+number,.98,.28,doorX,baseY+4.2,-7.85,cream,ink);
    facade(g,'guestroom-'+number+'-garden',x0,x1,baseY,5.2,-15.4,[[(x0+x1)/2-1.5,(x0+x1)/2+1.5,baseY+1.5,baseY+3.9]],plaster);
    wallBox(g,'guestroom-'+number+'-left',.16,5.2-baseY,7.4,x0,baseY,-11.7);
    if(number==='03')wallBox(g,'guestroom-03-right',.16,5.2,7.4,x1,0,-11.7);
    slab(g,'guestroom-'+number+'-ceiling',x0,x1,-15.4,-8,5.32,ceiling);
    const ridge=7.05,half=4.1,run=Math.hypot(1.7,half);
    for(const sign of [-1,1]){const sheet=panel(g,x1-x0+.35,run,number==='04'?'#87947B':'#82917F',(x0+x1)/2,5.35,-11.7+sign*half);sheet.rotation.x=-sign*Math.atan2(half,1.7);}
    for(const x of [x0-.175,x1+.175]){const end=card(g,[[-half,0],[half,0],[0,1.7]],plaster,x,5.35,-11.7);end.rotation.y=Math.PI/2;}
  }
  // Garden and approach establish a real outside layer through every exposed window.
  const site=group(envelope,'house-site');
  slab(site,'site-ground',-18,20,-31,27,-.65,'#B4B79B');
  slab(site,'entry-path',8.5,12.1,16.7,27,-.5,'#D4C4A6');
  for(const x of [7.9,12.7])box(site,.42,2.5,.42,'#B6B39B',x,-.65,23.5);
  for(const side of [-1,1]){const x=side<0?-4.2:16.4,w=side<0?23.8:7.0;box(site,w,.9,.25,'#B0B397',x,-.65,23.5);}
  for(const [x,z,w] of [[-7,-24,5],[.5,-24,5],[8,-24,5],[2,-7.6,5]]){
    slab(site,'vegetable-bed',x-w/2,x+w/2,z-1,z+1,-.45,'#9D9477');
    for(let j=0;j<6;j++)for(const dz of [-.45,.45]){const leaf=card(site,[[-.24,0],[-.38,.25],[-.15,.6],[.15,.65],[.35,.2],[.2,0]],j%2?'#84996F':'#9BA97D',x-w/2+.5+j*.75,-.4,z+dz);leaf.rotation.y=j*.6;}
  }
  function tree(x,z,h,tint){
    const g=group(site,'garden-tree',x,-.65,z);box(g,.18,h*.7,.18,'#8C8067',0,0,0);
    for(const yaw of [0,Math.PI/2]){
      const b=card(g,[[-h*.25,h*.3],[-h*.32,h*.55],[-h*.16,h*.8],[0,h],[h*.2,h*.78],[h*.32,h*.5],[h*.23,h*.3]],tint);b.rotation.y=yaw;
      const light=card(g,[[-h*.15,h*.35],[-h*.2,h*.55],[-h*.08,h*.8],[0,h*.9],[h*.12,h*.73],[h*.16,h*.45]],'#A3B18F',0,0,.03);light.rotation.y=yaw;
    }
  }
  for(const t of [[-3.8,-7.2,7,'#8B9F83'],[8,-8.4,4.5,'#78957F'],[-2,18,10,'#8B9F83'],[-14,-12,10,'#789076'],[-13,-21,11,'#8B9F83'],[16,-18,12,'#78957F'],[15,4,8,'#94A58B'],[-15,11,7,'#879B7E']])tree(...t);
  // Quiet distant roofs beyond the garden give the upstairs windows a depth reference.
  for(const [x,z] of [[-6,-29],[8,-28]]){
    box(site,8,5,4,'#C8C6B0',x,0,z);
    for(const sign of [-1,1]){const sh=panel(site,8.5,Math.hypot(2.4,1.5),'#95A39A',x,5,z+sign*2.4);sh.rotation.x=-sign*Math.atan2(2.4,1.5);}
  }
  return {roomShell,kitchenShell,cutaway,plaque,calendar,partition,stairs,treads,landing,hall,envelope,roof,houseDoor,domestic,rear,site,
    upperFloor,assemblyOrigin,roomAssemblyOffset,doorOpenAngle:Math.PI/2,
    assemble(){kitchen.position.set(...assemblyOrigin);room.position.set(...assemblyOrigin.map((v,i)=>v+roomAssemblyOffset[i]));},
    housePlan:{coordinates:'kitchen-local x/z; y-up',rooms:[{id:'02',bounds:[-1.38,12.78,-3.68,5.79],floor:upperFloor},{id:'04',bounds:[-11,-3.5,-20.4,-13],floor:-.48},{id:'01',bounds:[-3.5,4.5,-20.4,-13],floor:0},{id:'03',bounds:[4.5,12.8,-20.4,-13],floor:0}],kitchen:[-1.1,8.2,-4.6,4.5],family:[-1.1,12.8,4.5,12.8],court:[-6.8,12.8,-9.7,-4.6],rearHall:[-11,12.8,-13,-9.7],porch:[-.9,13,12.9,15.25]},
    layoutRevision:'background-r4',storyTime:'2024-04'};
}
