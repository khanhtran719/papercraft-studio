import {mix,ramp,world,keyedPath} from '../../../runtime/animation/math.mjs';
import {cameraAt,shotProgress} from '../../../runtime/camera/shot.mjs';
const PI=Math.PI;
export const REST={left:[-.48,1.47,.12],right:[.48,1.47,.12]};
const cams=[
 {from:[5.8,4.4,10.4],to:[5.3,4.2,9.9],target:[.5,1.9,-.3],fov:38},
 {from:[5.2,3.7,6.5],to:[5.2,3.7,6.5],target:[1.9,2.25,-.25],fov:34},
 {from:[1.2,3.7,8.9],to:[2,3.6,8.4],targetFrom:[.2,1.9,-.45],targetTo:[1.25,1.9,-.45],fov:37},
 {from:[-3.8,3.4,9],to:[-3.8,3.4,9],target:[-2.2,1.85,.3],fov:37},
 {from:[30.5,4.8,11.5],to:[30.5,4.8,11.5],target:[25.2,1.8,.15],fov:39},
 {from:[.1,3.6,9.5],to:[.1,3.6,9.5],target:[-3.7,2.25,2.6],fov:33},
 {from:[22.4,4.0,10.1],to:[24,3.9,10.1],targetFrom:[19.1,2.2,1.8],targetTo:[21.1,1.9,2.0],fov:37},
 {from:[25.5,3.8,10],to:[25.2,3.7,9.8],target:[23.1,2.0,1.1],fov:37},
 {from:[24.5,3.45,7],to:[24.5,3.45,7],target:[22.1,2.45,1.7],fov:32},
 {from:[6.1,3.7,10],to:[5.6,3.6,9.3],target:[.5,2.0,-.35],fov:37},
 {from:[5.6,4.2,11.8],to:[5.6,4.2,11.8],target:[.3,1.95,-.7],fov:38}
];
function actor(pos,yaw=0,extra={}){return {position:pos,yaw,visible:true,pose:{...REST,headYaw:0,headTilt:0,gaze:0,concern:0,smile:0,stride:0,seated:0,...extra},worldHands:{}};}
function hand(a,side,target){a.worldHands[side]=target;}
function animate(a,frame,start,end,from,to){a.position=mix(from,to,ramp(frame,start,end));a.pose.stride=Math.sin(ramp(frame,start,end)*PI*8)*.12*(frame>start&&frame<end?1:0);}

const doorHandle=angle=>world([-5.8,0,1],-angle,[1.37,1.67,.14]);
function footPath(f,keys){
 const base=keyedPath(f,keys);
 for(let i=1;i<keys.length;i++)if(f>=keys[i-1][0]&&f<=keys[i][0]){
  const from=keys[i-1],to=keys[i];if(Math.abs(to[1][0]-from[1][0])>.01)base[1]+=.16*Math.sin(PI*(f-from[0])/(to[0]-from[0]));break;
 }return base;
}
function stairPose(f){
 const keysL=[[806,[17.8,1.29,1.63]],[818,[18.38,1.05,1.63]],[830,[18.38,1.05,1.63]],[842,[19.54,.57,1.63]],[854,[19.54,.57,1.63]],[866,[20.7,.09,1.63]],[878,[20.7,.09,1.63]],[898,[22.55,.04,1.63]]];
 const keysR=[[806,[17.8,1.29,1.97]],[818,[17.8,1.29,1.97]],[830,[18.96,.81,1.97]],[842,[18.96,.81,1.97]],[854,[20.12,.33,1.97]],[866,[20.12,.33,1.97]],[878,[21.35,.04,1.97]],[898,[22.55,.04,1.97]]];
 const feet=[footPath(f,keysL),footPath(f,keysR)],pos=[(feet[0][0]+feet[1][0])/2,Math.min(feet[0][1],feet[1][1])-.15,1.8];
 return {feet,pos};
}
export function evaluate(frame,t){
 const f=Math.max(0,Math.min(t.total_frames-1,Math.round(frame))),A=t.action_frames;
 const si=t.shots.findIndex(s=>f>=s.start_frame&&f<s.end_frame),shot=t.shots[si];
 let desk=[1.6,0,.5],solid=[-.8,0,-.65],wicker=[1.6,0,-.65],door=1.15;
 let characters={vy:actor([-.95,0,-1.33]),quynh:actor([1.6,-.57,-.65],0,{seated:1}),thu:actor([24.4,-.57,-.4],.85,{seated:1}),friend1:actor([26.35,-.57,-.6],-.75,{seated:1}),friend2:actor([28,-.57,.3],-1,{seated:1})};
 let cup=[22.5,1.8,-1.4],phone=null,contacts=[];
 const contact=(id,side,target,label)=>{hand(characters[id],side,target);contacts.push({actor:id,side,target,label});};
 const adjust=ramp(f,A['adjust-chair'].start_frame,A['adjust-chair'].end_frame);
 const nudge=adjust<.5?-.17*Math.sin(adjust*PI*2):.13*Math.sin((adjust-.5)*PI*2);
 if(f<260){wicker[2]+=nudge;characters.quynh.position[2]+=nudge;characters.quynh.pose.headTilt=-.03*Math.sin(adjust*PI);characters.quynh.pose.concern=ramp(f,198,255)*.35;hand(characters.quynh,'left',[1.26,1.78,.35]);hand(characters.quynh,'right',[1.95,1.78,.35]);}
 const rise=ramp(f,260,288),oldMove=ramp(f,290,335);
 if(f>=260&&f<400){wicker=mix([1.6,0,-.65],[3.7,0,-1.5],oldMove);characters.quynh=actor([wicker[0],-.57*(1-rise),wicker[2]-.42*rise],0,{seated:1-rise,concern:.2});if(f>=290&&f<=335)contact('quynh','left',[wicker[0]-.05,2.07,wicker[2]-.28],'wicker-back');}
 solid=mix([-.8,0,-.65],[1.6,0,-.65],ramp(f,A['replace-chair'].start_frame+10,A['replace-chair'].end_frame-10));
 if(f<427){characters.vy=actor([solid[0]-.15,0,solid[2]-.68]);characters.vy.pose.gaze=.4;if(f>A['replace-chair'].start_frame&&f<=426){contact('vy','left',[solid[0]-.33,2.10,solid[2]-.35],'solid-back-left');contact('vy','right',[solid[0]+.33,2.10,solid[2]-.35],'solid-back-right');}}
 if(f>=400){wicker=[3.7,0,-1.5];const walk=ramp(f,400,426),sit=ramp(f,426,438);characters.quynh=actor(mix([3.7,0,-1.92],[1.6,-.57*sit,-.65],walk),0,{seated:sit,smile:.7,headTilt:.02});}
 if(f>=427&&f<543){characters.vy=actor(keyedPath(f,[[427,[1.45,0,-1.33]],[450,[.2,0,1.2]],[492,[-4.4,0,2.6]],[522,[-6.3,0,2.6]]]),-1.2,{stride:f<522?Math.sin((f-427)*.25)*.12:0});}
 // The guest tests the replacement chair, thanks Vy, then closes her own door.
 if(f>=438&&f<543){
  const stand=ramp(f,438,450),go=ramp(f,450,495);door=1.15*(1-ramp(f,495,530));const h=doorHandle(door),p=mix([1.6,-.57*(1-stand),-.65],[h[0]+.3,0,h[2]+.65],go);
  characters.quynh=actor(p,0,{seated:1-stand,smile:.65,stride:f>=450&&f<495?Math.sin(go*PI*10)*.12:0});if(f>=495&&f<=530)contact('quynh','left',h,'door-handle');
 }
 if(f>=543&&f<1220){door=0;characters.quynh=actor([1.6,-.57,-.65],0,{seated:1,concern:.3});}
 // Afternoon/location ellipses occur only at explicit cuts 543 and 806.
 if(f>=543&&f<806){characters.vy=actor([-4,0,2.2],.06,{headTilt:-.045});hand(characters.vy,'left',[-4.3,1.55,2.8]);hand(characters.vy,'right',[-3.75,1.5,2.8]);if(f>=675){const n=ramp(f,675,708);const h=mix([-3.75,1.5,2.8],[-3.60,2.16,2.60],n);phone=h;contact('vy','right',h,'phone-grip');characters.vy.pose.headTilt=-.12*n;characters.vy.pose.concern=.35*n;}}
 if(f>=806&&f<898){const s=stairPose(f);characters.vy=actor(s.pos,PI/2,{headYaw:-.22});characters.vy.worldFeet=s.feet;}
 if(f>=898&&f<1220){const settle=ramp(f,898,915);characters.vy=actor([22.55,-.11*(1-settle),1.8],PI/2+(.52-PI/2)*settle,{headYaw:.25,gaze:.4,concern:.35});const lift=ramp(f,967,1038)*(1-ramp(f,1050,1100));hand(characters.vy,'right',[23.02,1.55+.75*lift,2.02+.28*lift]);characters.vy.pose.headTilt=-.06*ramp(f,1044,1120);}
 // Cup pickup, carriage and table release are one uninterrupted action run.
 if(f>=898&&f<1040){
  const pos=keyedPath(f,[[898,[24.4,-.57,-.4]],[915,[24.4,0,-.4]],[950,[23,0,-.9]],[978,[23,0,-.9]],[1000,[24.1,0,-.15]],[1015,[24.1,0,-.15]],[1040,[24.4,-.57,-.4]]]);
  const yaw=.85-1.6*ramp(f,915,950)+1.6*ramp(f,978,1015);characters.thu=actor(pos,yaw,{seated:f>=1015?ramp(f,1015,1040):1-ramp(f,898,915),headYaw:.16});
  if(f>=950&&f<1015){cup=f<978?mix([22.5,1.8,-1.4],[22.65,2.05,-.7],ramp(f,950,978)):f<1000?[pos[0]-.35,2.05,pos[2]+.2]:mix([23.75,2.05,.05],[24.5,1.69,.2],ramp(f,1000,1015));contact('thu','left',[cup[0]+.16,cup[1]+.13,cup[2]],'cup-handle');}
 }
 if(f>=1015)cup=[24.5,1.69,.2];
 characters.friend1.pose.headYaw=.18;characters.friend2.pose.headYaw=-.15;
 const turn=ramp(f,570,625)*(1-ramp(f,650,670));characters.friend1.pose.headTilt=.05*turn;hand(characters.friend1,'right',[26.8,1.65+turn*.3,.3]);hand(characters.friend2,'left',[27.5,1.8,.7]);
 if(f>=1220){
  door=.8;characters.vy=actor([-.7,0,-.4],.3,{headYaw:.22});characters.quynh=actor([2.3,0,-.55],-.4,{headYaw:-.18});
  const q=ramp(f,1250,1325)*(1-ramp(f,1360,1400));hand(characters.vy,'right',[0,1.6+.6*q,.35*q]);
  const r=ramp(f,1430,1465)*(1-ramp(f,1500,1530));hand(characters.quynh,'left',[1.65,1.6+.4*r,-.05]);
  // Cut 1561 advances from the conversation to the corridor test. No mid-shot reset.
  if(f>=1561){
   door=.8*(1-ramp(f,1561,1600));const h=doorHandle(door),v0=[h[0]+.3,0,h[2]+.65],q0=[-2.75,0,2.25];
   const vp=keyedPath(f,[[1620,v0],[1653,[-1.5,0,2.1]],[1695,[-.15,0,.5]]]),qp=keyedPath(f,[[1620,q0],[1660,[2.9,0,2.1]],[1695,[3.35,0,.5]]]);
   characters.vy=actor(vp,.35*ramp(f,1620,1695),{headYaw:.25,stride:f>1620&&f<1695?Math.sin((f-1620)*.25)*.12:0});characters.quynh=actor(qp,-.35,{headYaw:-.25,stride:f>1620&&f<1695?Math.sin((f-1620)*.24)*.12:0});
   if(f<=1600)contact('vy','left',h,'door-handle');
   if(f>=1695){const m=ramp(f,1705,1770);desk=mix([1.6,0,.5],[1.6,0,-.45],m);characters.vy.position=[-.15,0,desk[2]];characters.quynh.position=[3.35,0,desk[2]];
    if(f<=1770){contact('vy','right',[.2,1.69,desk[2]+.08],'desk-left');contact('quynh','left',[3,1.69,desk[2]+.08],'desk-right');}
    else{const release=ramp(f,1770,1790);hand(characters.vy,'right',mix([.2,1.69,desk[2]+.08],[.35,1.85,desk[2]+.3],release));hand(characters.quynh,'left',mix([3,1.69,desk[2]+.08],[2.95,1.55,desk[2]+.12],release));characters.vy.pose.headTilt=.03;characters.quynh.pose.headTilt=-.03;}
   }
  }
 }
 const camera=cameraAt(cams[si],shotProgress(f,shot,true));
 return {frame:f,shot:shot.id,shot_index:si,camera,characters,desk,solid,wicker,door,cup,phone,contacts,evening:f>=1220,owners:{solid:f<=A['replace-chair'].start_frame?'room':f<=426?'vy':'room',wicker:f<290?'room':f<=335?'quynh':'room',cup:f<950?'kitchen':f<1015?'thu':'kitchen'}};
}
