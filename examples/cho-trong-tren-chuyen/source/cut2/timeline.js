import {makeFeature} from '../src/feature-timeline.js';
import {ease} from './motion.js';
const centers={wide:[-1,2,1],line:[-6.8,2.1,3.5],training:[-2.8,2.1,3.5],sample:[11.4,2,-7],qc:[13,2,3.3],held:[13,2,-2],receiving:[-14.2,2,4.4],office:[-10,2,-6.7],ledger:[-10,2,-6.7],phone:[-9,2.4,-5.5],vacant:[-10,1.6,-1.2]};
const actions={wide:'check-flow',line:'sew',training:'teach',sample:'measure',qc:'inspect',held:'inspect',receiving:'handoff',office:'write',ledger:'write',phone:'phone',meeting:'explain',old:'explain',home:'reflect',dinner:'reflect',trip:'listen',vacant:'reflect'};
export function makeRevision(meta){
 const storyboard=makeFeature(meta).storyboard.map(p=>({...p,performance:actions[p.layout]||'explain'}));
 const shots=[];let previous=null,runStart=0,serial=0;
 for(const ch of meta.chapters){
  const ps=storyboard.filter(p=>p.chapter===ch.id);
  shots.push({id:`title-${ch.id}`,chapter:ch.id,startFrame:Math.round(ch.start*30),endFrame:Math.round(ps[0].start*30),start:ch.start,end:ps[0].start,title:true,layout:'wide',view:'title',move:'none'});
  for(let j=0;j<ps.length;j++){
   const p=ps[j];if(p.layout==='line'&&p.chapter>=7)p.performance='check-flow';
   if(p.action==='phone')p.performance='phone';
   if(p.leadSew)p.performance='sew';
   const signature=[p.set,p.layout,p.partner,p.performance].join('/');
   if(signature!==previous||j===0)runStart=p.start;previous=signature;
   const a=Math.round(p.start*30),b=Math.round((ps[j+1]?.start??ch.end)*30),count=Math.max(1,Math.ceil((b-a)/240));
   for(let k=0;k<count;k++){
    let view=['two','lead','detail','reverse','wide','hands'][(serial+k)%6];
    if(p.note)view=k===0?'note':k===1?'two':'reverse';
    if(p.layout==='wide')view=['wide','two','lead'][serial%3];
    if(p.layout==='vacant')view=p.paragraph===24?'wide':'detail';
    if(['phone','line','training'].includes(p.layout)&&view==='reverse')view='two';
    if(p.layout==='held'&&view==='hands')view='detail';
    const sf=a+Math.round((b-a)*k/count),ef=a+Math.round((b-a)*(k+1)/count);
    shots.push({...p,id:`v2-${p.id}-${k}`,startFrame:sf,endFrame:ef,start:sf/30,end:ef/30,runStart,view,
                move:['truck','arc','hold','pull'][serial%4],serial:serial++});
   }
  }
 }
 function at(time){
  if(!Number.isFinite(time))throw Error('Finite time required');
  const t=Math.max(0,Math.min(meta.duration-1/30000,time));
  const s=shots.find(s=>t>=s.start&&t<s.end)||shots.at(-1),ch=meta.chapters[s.chapter-1];
  const u=ease((t-s.start)/(s.end-s.start));
  let target=[...(centers[s.layout]||[0,2,-1])];
  if(['meeting','home','dinner','trip','rented'].includes(s.set)||s.layout==='old')target=[0,2,-1];
  let offset=[1,4,11.8];
  if(s.view==='wide')offset=s.set==='workshop'?[2,14,28]:[2,6.5,16];
  if(s.view==='lead'){target[0]-=.8;target[1]=2.65;offset=[-1.2,2.8,8.4];}
  if(s.view==='reverse'){target[0]+=.75;target[1]=2.55;offset=[2.3,3,8.8];}
  if(s.view==='detail'||s.view==='hands'){target[1]=1.9;offset=[-.9,4.3,7.5];}
  if(s.view==='note'){target=s.set==='workshop'?[s.layout==='held'?13:s.layout==='training'?-1.8:-10.3,1.8,s.layout==='held'?.3:s.layout==='training'?5.4:-5.7]:[0,1.8,.55];offset=[.6,5.4,9.6];}
  if(s.layout==='vacant'&&s.paragraph===24){target=[-5,1.7,1];offset=[1.5,10+u*4,22+u*6]}
  const direction=s.serial%2?-1:1;
  if(s.move==='truck')offset[0]+=direction*(u-.5)*1.25;
  if(s.move==='arc'){const angle=direction*(u-.5)*.16,x=offset[0],z=offset[2];offset[0]=x*Math.cos(angle)+z*Math.sin(angle);offset[2]=z*Math.cos(angle)-x*Math.sin(angle)}
  if(s.move==='pull')offset=offset.map(v=>v*(.97+.07*u));
  return {...s,time:t,progress:u,actionTime:t-(s.runStart??s.start),chapterTitle:ch.title,titleLocal:t-ch.start,night:s.night?1:0,
          camera:{position:target.map((v,i)=>v+offset[i]),target},employees:s.employees??(s.chapter<3?0:s.chapter===3?6:7),qcAuthority:s.qcAuthority??s.chapter>7};
 }
 const chosen=new Map();
 for(const ch of meta.chapters){
  const group=shots.filter(s=>s.chapter===ch.id),seen=new Set();
  for(const s of group){
   const key=s.title?'title':`${s.set}/${s.layout}`;
   if(s.title||(s.note&&s.view==='note')||s.layout==='vacant'||!seen.has(key)){chosen.set(s.id,s);seen.add(key)}
  }
 }
 const keyframes=[...chosen.values()].sort((a,b)=>a.start-b.start).map(s=>({id:s.id,chapter:s.chapter,time:(s.start+s.end)/2}));
 for(const action of ['inspect','sew','write','handoff']){
  const s=shots.find(s=>s.performance===action&&!s.title);if(!s)continue;
  for(const dt of [.2,1.4,2.8,4.1])if(s.start+dt<s.end&&keyframes.length<119)keyframes.push({id:`motion-${action}-${dt}`,chapter:s.chapter,time:s.start+dt});
 }
 return {at,shots,storyboard,keyframes};
}
