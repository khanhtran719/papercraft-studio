// Film-local authored performance. Timing provisional until LucyLab PCM is measured.
import {clamp,ease,mix,world,keyedPath} from '../../runtime/animation/math.mjs';
export const FPS=30,DURATION_SECONDS=45,TOTAL_FRAMES=1350;
export const PROFILE_HASH='b14e5d9a1e01da2d78ee418168d67f4d64add07e09ca1ad01b363eb702ca3a24';
export const BEATS=[['E1',0,7],['E2',7,12],['E3',12,18],['E4',18,24],['E5',24,32],['E6',32,39],['E7',39,45]].map(([id,a,b])=>({id,start_frame:a*FPS,end_frame:b*FPS}));
export const SHOTS=[['AV02-S01',0,18],['AV02-S02',18,32],['AV02-S03',32,45]].map(([id,a,b])=>({id,start_frame:a*FPS,end_frame:b*FPS}));
export const TRIALS={full:{start_frame:0,total_frames:TOTAL_FRAMES,shots:SHOTS},pilot:{start_frame:1110,total_frames:240,shots:[{id:'AV02-PILOT',start_frame:0,end_frame:240}]}};
export const arc=(a,b,u,lift=.15)=>{const p=mix(a,b,u);p[1]+=lift*Math.sin(u*Math.PI);return p;};
export function trayAt(t){
 const tilt=ease(t,15.9,17.3);
 return {top:[-.35,.87+.20*tilt,-.60],bottom:[.75,.16,.75],width:.65};
}
const EROOT=[[0,[-1.7,0,.80]],[13.1,[-1.7,0,.80]],[14.8,[-.95,0,-.02]],[18,[-.95,0,-.02]],[22.8,[.40,0,1.20]],[24.5,[.40,0,1.20]],[28.6,[-1.65,0,-.35]],[30.8,[-1.65,0,-.35]],[32,[-1.25,0,.10]],[38.4,[-1.25,0,.10]],[40.3,[-1.5,0,-.45]],[45,[-1.5,0,-.45]]];
const KROOT=[[0,[1.8,0,.15]],[32,[1.8,0,.15]],[34,[.20,0,-.60]],[42.6,[.20,0,-.60]],[44.2,[.88,0,1.20]],[45,[.88,0,1.20]]];
const er=t=>keyedPath(t,EROOT),kr=t=>keyedPath(t,KROOT);
// Stance feet are world anchors; only the swinging foot changes its yaw/position.
function feet(t,root,runs){
 return [-1,1].map((side,i)=>{
  let p=world(root(0),0,[side*.18,0,.04]);
  for(const [a,b]of runs){
   for(let start=a+i*.30;start<b;start+=.60){
    const end=Math.min(b,start+.25),next=world(root(Math.min(b,start+.60)),0,[side*.18,0,.04]);
    if(t<start)return p;if(t<end)return arc(p,next,ease(t,start,end),.08);p=next;
   }
  }return p;
 });
}
const cave=[-1.85,.045,-.52];
const snowStart=[-1.58,.78,.90];
const rest=(pos,crouch,side)=>world(pos,0,[side*.43,.98-crouch,.12]);
export function evaluate(input){
 if(!Number.isFinite(input))throw new TypeError('finite frame required');
 const frame=Math.round(clamp(input,0,TOTAL_FRAMES-1)),t=frame/FPS,beat=BEATS.find(b=>b.start_frame<=frame&&frame<b.end_frame).id;
 const tray=trayAt(t),ec=(.35+.3*ease(t,12,12.6))*(1-ease(t,13.1,14.8))+.65*ease(t,22.5,23.5)*(1-ease(t,30.8,32)),kc=.35*(1-ease(t,32,33))+.55*ease(t,42.6,44.2);
 const em={position:er(t),yaw:0,crouch:ec,feet:feet(t,er,[[13.1,14.8],[18,22.8],[24.5,28.6],[30.8,32],[38.4,40.3]]),gaze:t<7?'snow':t<8?'tray':t<10?'Kit':t<12?'tray':t<24?'snow':t<32?'cave':t<39?'Kit':t<40.5?'hands':'cone',hands:{left:rest(er(t),ec,-1),right:rest(er(t),ec,1)},face:{headYaw:0,headTilt:-.07,concern:t<12?.34:t<32?.1:0,smile:t>39?.55:.15,gaze:0,stride:0}};
 const kit={position:kr(t),yaw:0,crouch:kc,feet:feet(t,kr,[[32,34],[42.6,44.2]]),gaze:t<32?'Em':t<42.6?'Em':'tray-bottom',hands:{left:rest(kr(t),kc,-1),right:rest(kr(t),kc,1)},face:{headYaw:-.18,headTilt:.03,concern:0,smile:.45,gaze:-.3,stride:0}};
 const hesitate=.12*ease(t,7.5,8.15)*(1-ease(t,9.4,10.2));
 let snow={position:[snowStart[0]+hesitate,snowStart[1]+hesitate*.5,snowStart[2]-hesitate],owner:'Em.towel',amount:1};
 let towel={position:mix([snow.position[0],snow.position[1]-.04,snow.position[2]],[-1.75,.04,.90],ease(t,12,12.6)),owner:t<12.6?'Em.left':'ground'};
 if(t>=12.8){
  snow.position=arc(snowStart,trayAt(15.4).top,ease(t,12.8,15.4),.22);
  snow.owner=t<15.4?'Em.right':'tray';

 }
 if(t>=15.4)snow.position=tray.top.slice();
 if(t>=18){snow.position=mix(tray.top,tray.bottom,ease(t,18,23.4));snow.amount=1-ease(t,18,23.4);}
 if(t>=24.5){snow.position=arc(tray.bottom,cave,ease(t,24.5,28.6),.25);snow.owner=t<28.6?'Em.right':'cave';}
 if(t>=28.6)snow.position=cave.slice();
 if(t<13.2)em.hands.left=mix([towel.position[0]-.22,towel.position[1],towel.position[2]],em.hands.left,ease(t,12.6,13.2));
 if(t<15.8)em.hands.right=mix([snow.position[0]+.22*(1-ease(t,12,12.8)),snow.position[1],snow.position[2]],em.hands.right,ease(t,15.4,15.8));
 if(t>=15.5&&t<17.8)em.hands.right=mix(em.hands.right,[tray.top[0]-.23,tray.top[1],tray.top[2]],ease(t,15.5,15.9)*(1-ease(t,17.3,17.8)));
 if(t>=23.6&&t<29.3)em.hands.right=mix(em.hands.right,snow.position,ease(t,23.6,24.5)*(1-ease(t,28.6,29.3)));
 let cone={position:world(kr(0),0,[-.43,.63,.12]),owner:'Kit.left'};
 if(t<32)kit.hands.left=cone.position.slice();
 if(t>=32){cone.position=arc(cone.position,tray.top,ease(t,32,34.5),.16);kit.hands.left=cone.position.slice();}
 if(t>=34.5){cone.position=tray.top.slice();cone.owner=t<42.15?'Kit.left':'Em.right';}
 // Em wipes both hands first, then initiates the final handover herself.
 if(t>=39&&t<40.5){const u=ease(t,39,39.35)*(1-ease(t,40.1,40.5));for(const side of [-1,1])em.hands[side<0?'left':'right']=mix(em.hands[side<0?'left':'right'],world(em.position,0,[side*.25,.61+.08*Math.sin((t-39)*7),.22]),u);}
 if(t>=40.6)em.hands.right=mix(em.hands.right,cone.position,ease(t,40.6,41.45));
 if(t>=42.15)kit.hands.left=mix(cone.position,rest(kit.position,kc,-1),ease(t,42.15,42.65));
 if(t>=43){kit.hands.left=mix(kit.hands.left,[.58,.4,.95],ease(t,43,44.2));kit.hands.right=mix(kit.hands.right,[1.0,.4,.95],ease(t,43,44.2));}
 const targets={hands:world(em.position,0,[0,.6,.22]),snow:snow.position,tray:tray.top,Kit:world(kit.position,0,[0,1.9-kc,0]),Em:world(em.position,0,[0,1.9-ec,0]),cave,cone:cone.position,'tray-bottom':tray.bottom};
 for(const actor of [em,kit]){const target=targets[actor.gaze];actor.look=target;actor.face.headYaw=Math.atan2(target[0]-actor.position[0],Math.abs(target[2]-actor.position[2])+2)*.3;actor.face.gaze=clamp((target[0]-actor.position[0])*.4,-1,1);actor.headPitch=target[1]<1?.14:0;}
 return {frame,time_seconds:t,beat,shot:SHOTS.find(s=>s.start_frame<=frame&&frame<s.end_frame).id,em,kit,tray,snow,towel,cone,
  wetLine:clamp(ease(t,18,23.4),0,1),iceAtCave:t>=28.6,emInitiates:true,kitReleased:t>=42.15,
  camera:t<18?{pos:[.65,3.8,8.8],target:[-.12,1.08,.05],fov:33}:t<32?{pos:[-.55,3.45,7.3],target:[-.65,.93,.1],fov:34}:{pos:[-1.2,3.4,8.0],target:[-.55,1.05,-.15],fov:33},
  dialogue:((t>=12.1&&t<14)||(t>=37.1&&t<37.7)),evidence:'AUTHORED_CANDIDATE_NOT_AV_VERIFIED'};
}
export const SOUND_EVENTS=[[14.6,'cloth-set'],[18.1,'leaf-rustle'],[23.4,'foot-touch'],[28.6,'cloth-set'],[34.5,'basket-set'],[39.4,'leaf-rustle']].map(([time,type],i)=>({id:'AV02-FX-'+i,time,type}));
