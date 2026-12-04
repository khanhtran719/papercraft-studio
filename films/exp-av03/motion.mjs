// C05 1.0.2. Film-local authored performance, absolute clock; no fluid/cloth simulation.
import {clamp,ease,mix,keyedPath} from '../../runtime/animation/math.mjs';
export const FPS=30,DURATION_SECONDS=54,TOTAL_FRAMES=1620,PROFILE_HASH='088cf009c34230e30131ab3a107cde6c2e116eea2a1917123bafd9d26bc531c3';
export const BEATS=[['W1',0,4],['W2',4,13],['W3',13,19],['W4',19,26],['W5',26,33],['W6',33,39],['W7',39,46],['W8',46,54]].map(([id,a,b])=>({id,start_frame:a*30,end_frame:b*30}));
export const SHOTS=[['AV03-S01',0,13],['AV03-S02',13,26],['AV03-S03',26,39],['AV03-S04',39,46],['AV03-S05',46,54]].map(([id,a,b])=>({id,start_frame:a*30,end_frame:b*30}));
export const TRIALS={full:{start_frame:0,total_frames:TOTAL_FRAMES,shots:SHOTS},pilot:{start_frame:1170,total_frames:240,shots:[{id:'AV03-PILOT',start_frame:0,end_frame:240}]}};
const rootKeys=[[0,[-2.05,0,-.25]],[19,[-2.05,0,-.25]],[21,[-1.35,0,-.8]],[23,[-1.85,0,-.25]],[26,[-1.85,0,-.25]],[30,[.48,0,-.25]],[34,[.48,0,-.25]],[36,[.63,0,-.35]],[54,[.63,0,-.35]]];
const root=t=>keyedPath(t,rootKeys);
const raised=(a,b,u,h=.1)=>{const p=mix(a,b,u);p[1]+=h*Math.sin(u*Math.PI);return p;};
function foot(t,side){
 let p=[root(0)[0]+side*.18,0,root(0)[2]+.04];
 for(const [a,b]of [[19,21],[21,23],[26,30],[34,36]])for(let st=a+(side>0?.3:0);st<b;st+=.6){
  const en=Math.min(b,st+.25),r=root(Math.min(b,st+.6)),next=[r[0]+side*.18,0,r[2]+.04];
  if(t<st)return p;if(t<en)return raised(p,next,ease(t,st,en),.07);p=next;
 }return p;
}
export function evaluate(input){
 if(!Number.isFinite(input))throw new TypeError('finite frame');
 const frame=Math.round(clamp(input,0,TOTAL_FRAMES-1)),t=frame/30,position=root(t),crouch=.65;
 const rest=side=>[position[0]+side*.43,.98-crouch,position[2]+.12];
 const etta={position,yaw:0,crouch,feet:[foot(t,-1),foot(t,1)],hands:{left:rest(-1),right:rest(1)},headPitch:.25,face:{headYaw:.12,headTilt:-.06,gaze:.6,concern:t>9&&t<19?.35:0,smile:t>=39?.55:.2,stride:0}};
 // Blue stripe ends at x=-1.65. White page ends at x=1.30.
 const ribbonContact=ease(t,5.5,7),scarfContact=ease(t,20.8,23),spread=ease(t,26,29.8),slide=ease(t,34.2,37.2);
 const tip=[.96+.48*slide,.14,.2],route={sockEdge:-1.65,paintEdge:1.30,tip,connected:tip[0]>=1.30,scarfContact:scarfContact===1};
 const scarfPoints=Array.from({length:13},(_,i)=>{
  const u=i/12,laid=[-1.65+(tip[0]+1.65)*u,.14,.2];
  const folded=[-1.2+.43*Math.sin(u*6.3),.08,-1.35+u*.6];
  const reach=i<3?scarfContact:scarfContact*(.25+.75*spread);
  return mix(folded,laid,reach);
 });
 const ribbonEnd=mix([-1.8,.4,.65],[-1.65,.13,.38],ribbonContact);
 const ribbon={end:ribbonEnd,contact:ribbonContact===1};
 let x=-2.25,z=.2,y=.17,yaw=0,surface='sock';
 if(t<2.5){const a=t/2.5*Math.PI*2;x=-2.25+.23*Math.sin(a);z=.2+.04*Math.cos(a);yaw=-Math.atan2(.04*Math.sin(a),.23*Math.cos(a));}
 else if(t<4){x=-2.25;z=.24+.06*ease(t,2.5,4);}
 else if(t<7){x=-2.25;z=.30;}
 else if(t<13){
  const bump=.25*Math.sin(Math.PI*ease(t,8.7,10.1))+ .25*Math.sin(Math.PI*ease(t,10.8,12.2));
  x=-2.25+bump;z=.30+.04*Math.sin(Math.PI*ease(t,10.8,12.2));yaw=.25*Math.sin(Math.PI*ease(t,10.8,12.2));
 }else if(t<19){
  const a=ease(t,13,16)*Math.PI*2;x=-2.25+.23*Math.sin(a);z=.30+.12*Math.sin(a);
  z-=.08*Math.sin(Math.PI*ease(t,16,18.5));
 }else if(t<23){x=-2.25;z=.30;}
 else if(t<26){x=-2.25+1.03*ease(t,23,26);z=.30-.10*ease(t,23,26);surface=t<24.5?'sock':'scarf';}
 else if(t<31){x=-1.22+1.78*ease(t,26,31);surface='scarf';}
 else if(t<39){x=.56;surface='scarf';}
 else if(t<44.5){x=.56+1.52*ease(t,39,44.5);surface=t<40.65?'scarf':'crossing';}
 else if(t<46){x=2.08+.12*ease(t,44.5,46);y=.17-.065*ease(t,44.5,46);surface='ocean';}
 else{
  const a=ease(t,46,54)*Math.PI*2;x=2.20+1.02*Math.sin(a);z=.20+.72*(1-Math.cos(a))/2;y=.105;surface='ocean';yaw=-Math.atan2(.36*Math.sin(a),1.02*Math.cos(a));
 }
 const whale={id:'whale-one',position:[x,y,z],yaw,scale:1,surface,tailAngle:.20*Math.sin(t*8),finAngle:.12*Math.sin(t*5),dive:ease(t,44.5,46)};
 // Etta's hand initiates each contact, then clears the whale's route.
 const reach=(target,a,b,c,d)=>mix(etta.hands.right,target,ease(t,a,b)*(1-ease(t,c,d)));
 etta.hands.right=reach(ribbonEnd,5.1,6.1,7.1,8);
 if(t>=20&&t<24.5)etta.hands.right=reach(scarfPoints[0],20,22,23.1,24.5);
 if(t>=26&&t<31)etta.hands.right=reach([position[0]+.36,.14,.35],26,27,29.8,31);
 if(t>=33.5&&t<38.8)etta.hands.right=reach([tip[0]-.08,.14,tip[2]+.08],33.5,34.2,37.2,38.8);
 const target=t<4?[2.3,.2,0]:t<19?whale.position:t<23?scarfPoints[0]:whale.position;
 etta.face.gaze=clamp((target[0]-position[0])*.6,-1,1);etta.face.headYaw=etta.face.gaze*.20;
 const alive=ease(t,46,47.2),ocean={alive,shipAngle:alive*.08*Math.sin((t-46)*2),waveAngles:Array.from({length:5},(_,i)=>alive*(.25+.10*Math.sin((t-46)*2-i*.7)))};
 const camera=t<13?{pos:[.5,6.8,8.1],target:[-.05,.48,-.05],fov:37}:t<26?{pos:[-1.2,4.7,5.5],target:[-1.48,.36,.05],fov:34}:t<39?{pos:[1.3,5.4,6.4],target:[.45,.40,.05],fov:35}:t<46?{pos:[2.1,3.9,4.5],target:[1.55,.15,.15],fov:32}:{pos:[2.4,5.6,6.4],target:[1.75,.22,.18],fov:35};
 return {frame,time_seconds:t,beat:BEATS.find(b=>frame>=b.start_frame&&frame<b.end_frame).id,shot:SHOTS.find(s=>frame>=s.start_frame&&frame<s.end_frame).id,etta,whale,ribbon,route,scarfPoints,ocean,camera,wetCount:t<26?0:Math.min(9,Math.floor(ease(t,26,31)*9)),evidence:'AUTHORED_NOT_AV_VERIFIED'};
}
export const SOUND_EVENTS=[[7,'cloth-set'],[9.4,'foot-touch'],[11.5,'foot-touch'],[23,'cloth-set'],[26,'leaf-rustle'],[37.2,'cloth-set'],[45.2,'leaf-rustle'],[46.2,'leaf-rustle']].map(([time,type],i)=>({id:'AV03-FX-'+i,time,type}));
