// Film-local pose evaluator. Absolute sequence frame, no per-shot actor resets.
export const lerp=(a,b,u)=>a+(b-a)*u;
export const smooth=(x)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export const mix=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u));
const ease=(t,a,b)=>smooth((t-a)/(b-a));
function path(t,keys){if(t<=keys[0][0])return keys[0][1].slice();for(let i=1;i<keys.length;i++){if(t<=keys[i][0])return mix(keys[i-1][1],keys[i][1],ease(t,keys[i-1][0],keys[i][0]))}return keys.at(-1)[1].slice()}
const add=(a,b)=>a.map((v,i)=>v+b[i]);
// Unwrapped headings are authored on the sequence clock, never inferred from the camera.
const heading=(t,keys)=>path(t,keys.map(([time,value])=>[time,[value]]))[0];
const local=(p,yaw,v)=>add(p,[v[0]*Math.cos(yaw)+v[2]*Math.sin(yaw),v[1],-v[0]*Math.sin(yaw)+v[2]*Math.cos(yaw)]);
export const ACTION={pickup:28.3,lift:29,cut:901/30,offer:34.2,transfer:35.7,release:36.05,settle:37.4,productPickup:29.7};
export const CAMERA=[
 {id:'r-open-s01',from:[7,9,22],to:[5.8,8.4,21],targetFrom:[-1.5,2,0],targetTo:[-1.2,2,0],fov:32,purpose:'Establish door, shop, familiar customer; one slow lateral move'},
 {id:'r-open-s02',from:[3.8,5.2,13],to:[3.8,5.2,13],targetFrom:[.3,2.05,.5],targetTo:[.3,2.05,.5],fov:32,purpose:'Locked two-shot, recognition and the customer pointing home'},
 {id:'r-open-s03',from:[3.3,4.6,7.3],to:[3.1,4.6,7.3],targetFrom:[1,2.2,.3],targetTo:[1,2.2,.3],fov:27,purpose:'Contact insert; bag pickup and lift'},
 {id:'r-open-s04',from:[3.8,5.3,13],to:[.6,8.0,23],targetFrom:[.4,2.1,.4],targetTo:[-1.4,2,-.4],fov:32,purpose:'Match on lift, transfer; pull back for shop staff and An at doorway'},
 {id:'r-open-s05',from:[5,7.2,0],to:[4.3,6.8,.5],targetFrom:[-4.2,2.1,4.5],targetTo:[-4.2,2.35,4.5],fov:32,purpose:'Shop-side three-quarter reaction after exterior rear view; same side of An-Huyen axis, body continues facing shop'}
];
// One monotone bridge from measured narration frames to the authored performance.
// No state is restarted at cuts; inverse is also used for sound/contact events.
export function authoredFrame(frame,timeline){
 const keys=timeline.animation_clock;if(!keys)return frame;
 for(let i=1;i<keys.length;i++){const [a,x]=keys[i-1],[b,y]=keys[i];if(frame<=y)return a+(frame-x)/(y-x)*(b-a);}
 return keys.at(-1)[0];
}
export function deliveryFrame(frame,timeline){
 const keys=timeline.animation_clock;if(!keys)return frame;
 for(let i=1;i<keys.length;i++){const [a,x]=keys[i-1],[b,y]=keys[i];if(frame<=b)return x+(frame-a)/(b-a)*(y-x);}
 return keys.at(-1)[1];
}
export function evaluate(frame,timeline){
 const t=authoredFrame(frame,timeline)/30;
 const an=path(t,[[0,[1.65,0,-.4]],[39,[1.65,0,-.4]],[41,[2.95,0,-.55]],[43,[2.95,0,2.1]],[47,[-4.2,0,4.5]]]);
 const customer=path(t,[[0,[-.4,0,1.4]],[26.4,[-.4,0,1.4]],[27.8,[-3.1,0,1.6]],[29.2,[-3.1,0,-2.9]],[30.2,[-3.1,0,-2.9]],[32.1,[-3.1,0,1.6]],[34,[-.4,0,1.4]],[51.4,[-.4,0,1.4]],[54,[-5.8,0,2.1]],[55.8,[-6.1,0,4.5]],[59,[-10.8,0,5.2]]]);
 const huyen=[4.8,0,-2.8],clerk=[6.5,0,-3.15];
 const yaw={
  an:heading(t,[[0,-.25],[38,-.25],[39.2,1.35],[40.6,1.35],[41.6,0],[42.7,0],[43.7,-1.25],[46.7,-1.25],[48.7,-4.03],[60,-4.03],[63,-3.75],[67,-4.0]]),
  customer:heading(t,[[0,.4],[26.1,.4],[27.3,-1.55],[28.5,-3.1],[30.3,-3.1],[31.6,-6.1],[32.2,-6.1],[33,-5.05],[34.4,-5.883185307],[51.2,-5.883185307],[52.4,-7.7],[53.8,-7.7],[54.8,-6.4],[55.8,-6.4],[57,-7.7]]),
  huyen:heading(t,[[0,3.0],[42.5,3.0],[44,1.3],[49,1.3],[50.5,3.0]]),
  clerk:heading(t,[[0,-2.9],[43,-2.9],[44.5,-1.4],[49,-1.4],[50.5,-2.9]])
 };
 const relative=(p,v)=>local(p,yaw[p===an?'an':p===customer?'customer':p===huyen?'huyen':'clerk'],v);
 let bag=path(t,[[0,[1,2.62,.35]],[ACTION.pickup,[1,2.62,.35]],[30.9,[.88,2.95,.35]],[34.2,[.88,2.95,.35]],[35.7,[.5,2.6,.6]],[37.4,relative(customer,[.55,1.48,.25])]]);
 const owner=t<ACTION.pickup?'counter':t<ACTION.transfer?'an':'customer';
 if(t>=37.4)bag=relative(customer,[.55,1.48,.25]);
 const rest=(p,s)=>relative(p,[s*.62,1.25,.16]);
 // Release withdraws from the transfer point, rather than chasing the descending bag.
 let anLeft=t<27?rest(an,-1):t<ACTION.pickup?mix(rest(an,-1),bag,ease(t,27,ACTION.pickup)):t<ACTION.transfer?bag:mix([.5,2.6,.6],rest(an,-1),ease(t,ACTION.transfer,37.0));
 // Listen, pause, then bring the free hand to the chest while considering the shelf gap.
 const reflection=ease(t,60.2,63.2);
 anLeft=mix(anLeft,relative(an,[-.20,2.08,.27]),reflection);
 const point=ease(t,26.4,26.9)*(1-ease(t,27.4,28));
 let anRight=mix(rest(an,1),relative(an,[.9,2.7,.25]),point);
 const phoneU=ease(t,51.3,52.8);anRight=mix(anRight,relative(an,[.53,3.05,.19]),phoneU);
 const customerRight=t<34.4?rest(customer,1):t<35.7?mix(rest(customer,1),bag,ease(t,34.4,35.7)):bag;
 const pointing=ease(t,22.4,23.2)*(1-ease(t,25.2,26.1));
 let customerLeft=mix(rest(customer,-1),relative(customer,[-1.13,2.65,.24]),pointing);
 const productOwner=t<ACTION.productPickup?'shelf':'customer';
 let detergent=t<29.7?[-3.45,2.32,-3.65]:relative(customer,[-.65,1.3,.15]);
 if(t>=28.9&&t<30.6){
  const grip=[-3.45,2.70,-3.56];
  customerLeft=t<29.7?mix(rest(customer,-1),grip,ease(t,28.9,29.7)):mix(grip,add(relative(customer,[-.65,1.3,.15]),[0,.38,.08]),ease(t,29.7,30.6));
  if(t>=29.7)detergent=add(customerLeft,[0,-.38,-.08]);
 }else if(t>=30.6)customerLeft=add(detergent,[0,.38,.08]);
 const instruction=ease(t,42.8,43.8)*(1-ease(t,48.6,49.4));
 const gap=ease(t,65.2,67);
 const huyenLeft=mix(rest(huyen,-1),relative(huyen,[-1.0,2.75,.35]),Math.max(instruction,gap));
 const clerkLeft=mix(rest(clerk,-1),relative(clerk,[-.65,2.95,.30]),ease(t,44.3,45.5)*(1-ease(t,48,49.2)));
 const walking=(keys)=>keys.some(([a,b])=>t>a&&t<b)?Math.sin(t*8)*.22:0;
 let index=timeline.shots.findIndex(s=>frame>=s.start_frame&&frame<s.end_frame);if(index<0)index=4;
 const s=timeline.shots[index],cam=CAMERA[index];let u=(frame-s.start_frame)/(s.end_frame-s.start_frame);if(index===3)u=ease(t,36.4,47.5);else u=smooth(u);
 return {frame,t,shot:s.id,an,customer,huyen,clerk,bag,bagOwner:owner,detergent,detergentOwner:productOwner,
  phone:local(anRight,yaw.an,[.04,0,.12]),
  poses:{an:{bodyYaw:yaw.an,left:anLeft,right:anRight,headYaw:lerp(-.12,.16,gap),headTilt:-.05+ease(t,7.3,8.5)*.07-ease(t,58.2,61.5)*.18,gaze:lerp(-1,1,gap),concern:ease(t,58.2,65),smile:1-ease(t,58.2,61.5),stride:walking([[39,47]])},
  customer:{bodyYaw:yaw.customer,left:customerLeft,right:customerRight,headYaw:.1,headTilt:.02+pointing*.09,gaze:1,stride:walking([[26.4,29.2],[30.2,34],[51.4,59]])},
  huyen:{bodyYaw:yaw.huyen,left:huyenLeft,right:rest(huyen,1),headYaw:-.12,gaze:-1},clerk:{bodyYaw:yaw.clerk,left:clerkLeft,right:rest(clerk,1),headYaw:.12,gaze:1}},
  camera:{pos:mix(cam.from,cam.to,u),target:mix(cam.targetFrom,cam.targetTo,u),fov:cam.fov},emotion:t<7?'tự hào':t<38?'quan tâm':t<58?'tự hào':'băn khoăn'};
}
