// Film cues use the measured narration. Every value is a function of absolute time.
export const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
export function makeTimeline(meta){
 if(meta.cues.length!==15||meta.frames!==Math.round(meta.duration*30))throw Error('Unexpected opening narration');
 const start=i=>i===0?0:meta.cues[i].start-.15;
 const specs=[
  ['Chiếc áo trong sọt',[11.3,7.1,10.9],[12,6.5,10.2],[12.6,1.9,4.4]],
  ['Chỗ trống ở tay áo',[12.9,6.7,8.5],[13,6.4,8.25],[12.65,1.95,4.3]],
  ['Những bó tay áo',[-3.2,5.3,9.6],[-2.8,5.15,9.4],[-3.65,1.95,4.9]],
  ['Những chồng thân áo',[-6.6,5.2,9],[-6.2,5,8.8],[-7.85,1.95,4.9]],
  ['Cả chuyền vẫn chạy',[17,20,38],[16.7,19.8,37.5],[-1,1.4,1.5]],
  ['Kim máy',[-9.7,3.8,8.2],[-9.6,3.65,8],[-10.35,1.95,4.7]],
  ['Người đóng gói chờ',[15.2,5.2,12.8],[14.8,5,12.5],[13.6,2.1,4.5]],
  ['Quản đốc điều người',[1.15,4.2,9.8],[1.05,4.05,9.4],[.65,2.55,2]],
  ['Phản ứng của người thợ',[-1.2,3.8,8.3],[-1.15,3.7,8.1],[-1.8,2.65,3.75]],
  ['Ráp tay chậm hơn',[-.1,5.6,11.3],[-.3,5.5,11],[-1.85,1.8,4.3]],
  ['Liên nhìn sang',[-8.4,4.6,10.5],[-8.5,4.5,10.2],[-10,2.5,3.75]],
  ['Khoảng máy bị bỏ trống',[-4.3,6.4,13.2],[-4.6,6.2,12.8],[-5.8,1.45,4.7]],
  ['Bạn là Liên',[-9.1,3.9,9.3],[-9.3,3.8,8.9],[-10,2.55,3.75]],
  ['Nghe nhịp máy',[-8.3,5.25,10.5],[-8.5,5.1,10.1],[-10.1,1.9,4.6]],
  ['Hai lớp vải lệch nhau',[-9.65,3.5,7.5],[-9.6,3.35,7.3],[-10.34,1.63,4.85]]
 ];
 const shots=specs.map(([label,from,to,target],i)=>({id:i,label,start:start(i),end:i===14?meta.duration:start(i+1),from,to,target}));
 const stop=meta.cues[7].start+1.15,moveStart=meta.cues[7].start+2.45,moveEnd=start(8);
 function at(time){
  if(!Number.isFinite(time))throw Error('Finite film time required');
  const t=Math.max(0,Math.min(meta.duration,time));
  const shot=shots.find(s=>t<s.end)??shots.at(-1),u=smooth((t-shot.start)/(shot.end-shot.start));
  const transfer=smooth((t-moveStart)/(moveEnd-moveStart));
  return {time:t,shot:shot.id,camera:{position:mix(shot.from,shot.to,u),target:shot.target},workerX:-5.9+4.1*transfer,workerStation:t<stop?6:t>=moveEnd?7:null,workerPose:t<stop||t>=moveEnd?'sew':'stand',workerPhase:t<stop?t:t>=moveEnd?stop+(t-moveEnd)*.53:stop,needleOldPhase:Math.min(t,stop),needleNewPhase:t>=moveEnd?(t-moveEnd)*.53:0,concerned:t>=moveEnd&&t<shots[10].start,foremanPoint:t>=shots[7].start&&t<moveEnd,fabricOffset:.17*smooth((t-meta.cues[14].start)/3.6),transfer,stop,moveStart,moveEnd};
 }
 return {shots,at,duration:meta.duration,frames:meta.frames,fps:30};
}
