// Film-local pose evaluator. Absolute sequence frame, no per-shot actor resets.
export const lerp=(a,b,u)=>a+(b-a)*u;
export const smooth=(x)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export const mix=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u));
const ease=(t,a,b)=>smooth((t-a)/(b-a));
function path(t,keys){if(t<=keys[0][0])return keys[0][1].slice();for(let i=1;i<keys.length;i++){if(t<=keys[i][0])return mix(keys[i-1][1],keys[i][1],ease(t,keys[i-1][0],keys[i][0]))}return keys.at(-1)[1].slice()}
const add=(a,b)=>a.map((v,i)=>v+b[i]);
export const ACTION={pickup:28.3,lift:29,cut:901/30,offer:34.2,transfer:35.7,release:36.05,settle:37.4,productPickup:29.7};
export const CAMERA=[
 {id:'r-open-s01',from:[7,9,22],to:[5.8,8.4,21],targetFrom:[-1.5,2,0],targetTo:[-1.2,2,0],fov:32,purpose:'Establish door, shop, familiar customer; one slow lateral move'},
 {id:'r-open-s02',from:[3.8,5.2,13],to:[3.8,5.2,13],targetFrom:[.3,2.05,.5],targetTo:[.3,2.05,.5],fov:32,purpose:'Locked two-shot, recognition and the customer pointing home'},
 {id:'r-open-s03',from:[3.3,4.6,7.3],to:[3.1,4.6,7.3],targetFrom:[1,2.2,.3],targetTo:[1,2.2,.3],fov:27,purpose:'Contact insert; bag pickup and lift'},
 {id:'r-open-s04',from:[3.8,5.3,13],to:[.6,8.0,23],targetFrom:[.4,2.1,.4],targetTo:[-1.4,2,-.4],fov:32,purpose:'Match on lift, transfer; pull back for shop staff and An at doorway'},
 {id:'r-open-s05',from:[-2.3,6.3,18.5],to:[-.4,6.1,18],targetFrom:[-2.7,2.1,.3],targetTo:[-1.4,2.45,-.8],fov:32,purpose:'Phone foreground, empty shelf background; lateral reframe on gaze'}
];
export function evaluate(frame,timeline){
 const t=frame/30;
 const an=path(t,[[0,[1.65,0,-.4]],[39,[1.65,0,-.4]],[41,[2.95,0,-.55]],[43,[2.95,0,2.1]],[47,[-4.2,0,4.5]]]);
 const customer=path(t,[[0,[-.4,0,1.4]],[26.4,[-.4,0,1.4]],[27.8,[-3.1,0,1.6]],[29.2,[-3.1,0,-2.9]],[30.2,[-3.1,0,-2.9]],[32.1,[-3.1,0,1.6]],[34,[-.4,0,1.4]],[51.4,[-.4,0,1.4]],[54,[-5.8,0,2.1]],[55.8,[-6.1,0,4.5]],[59,[-10.8,0,5.2]]]);
 const huyen=[4.8,0,-2.8],clerk=[6.5,0,-3.15];
 let bag=path(t,[[0,[1,2.62,.35]],[ACTION.pickup,[1,2.62,.35]],[30.9,[.88,2.95,.35]],[34.2,[.88,2.95,.35]],[35.7,[.5,2.6,.6]],[37.4,[.15,1.48,1.65]]]);
 const owner=t<ACTION.pickup?'counter':t<ACTION.transfer?'an':'customer';
 if(t>=37.4)bag=add(customer,[.55,1.48,.25]);
 const rest=(p,s)=>add(p,[s*.62,1.25,.16]);
 let anLeft=t<27?rest(an,-1):t<ACTION.pickup?mix(rest(an,-1),bag,ease(t,27,ACTION.pickup)):t<ACTION.release?bag:mix(bag,rest(an,-1),ease(t,ACTION.release,38));
 // Listen, pause, then bring the free hand to the chest while considering the shelf gap.
 const reflection=ease(t,60.2,63.2);
 anLeft=mix(anLeft,add(an,[-.20,2.08,.27]),reflection);
 const point=ease(t,26.4,26.9)*(1-ease(t,27.4,28));
 let anRight=mix(rest(an,1),add(an,[.9,2.7,.25]),point);
 const phoneU=ease(t,51.3,52.8);anRight=mix(anRight,add(an,[.53,3.05,.19]),phoneU);
 const customerRight=t<34.4?rest(customer,1):t<35.7?mix(rest(customer,1),bag,ease(t,34.4,35.7)):bag;
 const pointing=ease(t,22.4,23.2)*(1-ease(t,25.2,26.1));
 let customerLeft=mix(rest(customer,-1),add(customer,[-1.13,2.65,.24]),pointing);
 const productOwner=t<ACTION.productPickup?'shelf':'customer';
 let detergent=t<29.7?[-3.45,2.32,-3.65]:add(customer,[-.65,1.3,.15]);
 if(t>=28.9&&t<30.6){
  const grip=[-3.45,2.70,-3.56];
  customerLeft=t<29.7?mix(rest(customer,-1),grip,ease(t,28.9,29.7)):mix(grip,add(customer,[-.65,1.65,.2]),ease(t,29.7,30.6));
  if(t>=29.7)detergent=add(customerLeft,[0,-.38,-.08]);
 }else if(t>=30.6)customerLeft=add(detergent,[0,.38,.08]);
 const instruction=ease(t,42.8,43.8)*(1-ease(t,48.6,49.4));
 const gap=ease(t,65.2,67);
 const huyenLeft=mix(rest(huyen,-1),add(huyen,[-1.0,2.75,-.35]),Math.max(instruction,gap));
 const clerkLeft=mix(rest(clerk,-1),add(clerk,[-.65,2.95,-.30]),ease(t,44.3,45.5)*(1-ease(t,48,49.2)));
 const walking=(keys)=>keys.some(([a,b])=>t>a&&t<b)?Math.sin(t*8)*.22:0;
 let index=timeline.shots.findIndex(s=>frame>=s.start_frame&&frame<s.end_frame);if(index<0)index=4;
 const s=timeline.shots[index],cam=CAMERA[index];let u=(frame-s.start_frame)/(s.end_frame-s.start_frame);if(index===3)u=ease(t,36.4,47.5);else u=smooth(u);
 return {frame,t,shot:s.id,an,customer,huyen,clerk,bag,bagOwner:owner,detergent,detergentOwner:productOwner,
  phone:add(anRight,[.04,0,.07]),
  poses:{an:{left:anLeft,right:anRight,headYaw:lerp(-.2,.38,gap),headTilt:-.05+ease(t,7.3,8.5)*.07-ease(t,58.2,61.5)*.18,gaze:lerp(-1,1,gap),concern:ease(t,58.2,65),smile:1-ease(t,58.2,61.5),stride:walking([[39,47]])},
  customer:{left:customerLeft,right:customerRight,headYaw:.15,headTilt:.02+pointing*.09,gaze:1,stride:walking([[26.4,29.2],[30.2,34],[51.4,59]])},
  huyen:{left:huyenLeft,right:rest(huyen,1),headYaw:-.18,gaze:-1},clerk:{left:clerkLeft,right:rest(clerk,1),headYaw:.2,gaze:1}},
  camera:{pos:mix(cam.from,cam.to,u),target:mix(cam.targetFrom,cam.targetTo,u),fov:cam.fov},emotion:t<7?'tự hào':t<38?'quan tâm':t<58?'tự hào':'băn khoăn'};
}
