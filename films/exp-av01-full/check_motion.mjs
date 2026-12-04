// Self-check. Oracles: canonical transfer order and frozen art dimensions, not desired targets.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {checkCameraSpeed} from '../../runtime/camera/shot.mjs';
import {world} from '../../runtime/animation/math.mjs';
const m=await import(process.argv[2]?pathToFileURL(resolve(process.argv[2])):new URL('./motion.mjs',import.meta.url));
const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
for(const [name,expected]of [['source.md','97ae92739ed716e1dd138e8867289792e0b83f8f6768637ac3dce565ecf1782d'],['adapted-sequence.md','437b6e64e7bb743abac9bab33af977555f4a019e0ddbdc7441762bce594a5816'],['source-beat-map.json','3e6436d6910d37a60ce6e245bd885fc9769e07e23052e8799b237d370083242b'],['effective-profile.json','e1526ddd693b63b7f24804c8944dd16abdc8878a2750e83c4730acc09a6d8f98']])assert.equal(hash(new URL(name,import.meta.url)),expected,'frozen input '+name);
const {evaluate,FPS,TOTAL_FRAMES,DURATION_SECONDS,BEATS,SHOTS,TRIALS,SOUND_EVENTS}=m;
const d=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
const finite=v=>typeof v==='number'?Number.isFinite(v):Array.isArray(v)?v.every(finite):v&&typeof v==='object'?Object.values(v).every(finite):true;
const failures=[],need=(ok,message)=>{if(!ok&&failures.length<40)failures.push(message);};
const shoe=[[-.23,0],[-.25,.13],[-.16,.26],[.08,.28],[.26,.21],[.32,.1],[.25,0]];
const tf=[[-.19,.1],[-.18,.36],[-.12,.58],[.16,.55],[.21,.31],[.26,.12],[.16,.03],[-.09,.015]];
function inside(x,y){let hit=false;for(let i=0,j=shoe.length-1;i<shoe.length;j=i++){const a=shoe[i],b=shoe[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;}
const pairRanges={};
function penetration(s,trace=false){let n=0;for(let ci=0;ci<2;ci++)for(let ti=0;ti<4;ti++){
 const c=s.clover.feet[ci],t=s.tortoise.feet[ti],cy=s.clover.feetYaw?.[ci]??s.clover.yaw,ty=s.tortoise.feetYaw[ti];
 if(d(c,t)>1.1)continue;
 for(let k=0;k<tf.length;k++)for(let q=0;q<=8;q++)for(const z of [-.15,-.1,0,.15]){
  const a=tf[k],b=tf[(k+1)%tf.length],x=a[0]+(b[0]-a[0])*q/8,y=a[1]+(b[1]-a[1])*q/8;
  const p=world(t,ty,[x,y-.015,z]),dx=p[0]-c[0],dz=p[2]-c[2],lx=dx*Math.cos(cy)-dz*Math.sin(cy),ly=p[1]-c[1],lz=dx*Math.sin(cy)+dz*Math.cos(cy);
  if(lz>-.1+1e-6&&lz<.24-1e-6&&ly>1e-6&&inside(lx,ly-1e-6)&&inside(lx,ly+1e-6)){n++;if(trace){const key=s.beat+" c"+ci+" t"+ti;const r=pairRanges[key]||(pairRanges[key]={start:s.frame,end:s.frame,count:0});r.end=s.frame;r.count++;}}
 }
}return n;}
const max={handReach:0,legReach:0,handStep:0,rootStep:0,propStep:0,plantedSlide:0,plantedTurn:0,shoePenetrations:0};
const where={},cache=new Map(),owners=new Map(),contacts={},unloads=[];let minSupport=4,previous=null;
function record(k,n,f){if(n>max[k]){max[k]=n;where[k]=f;}}
for(let f=0;f<TOTAL_FRAMES;f++){
 const s=evaluate(f),c=s.clover;cache.set(f,JSON.stringify(s));
 need(s.frame===f,'coverage frame '+f);
 const clothLow=s.props['cloth-yellow'].position[1]-.64*Math.cos(s.action.cloth_unfold*Math.PI/2);need(clothLow>=-.001,'cloth hem enters grass '+f);need(finite(s),'nonfinite state '+f);
 const support=s.tortoise.feet.filter(p=>Math.abs(p[1])<1e-5).length;minSupport=Math.min(minSupport,support);need(support>=3,'three support feet '+f);
 need(c.feet.some(p=>Math.abs(p[1])<1e-5),'Clover support '+f);
 for(let i=0;i<2;i++){
  const side=i?1:-1,sh=world(c.position,c.yaw,[side*.46,.7+1.09*Math.cos(c.lean||0)-c.crouch,.04+1.09*Math.sin(c.lean||0)]),hand=c.hands[i?'right':'left'];record('handReach',d(sh,hand),f);
  const hip=world(c.position,c.yaw,[side*.29,.98-c.crouch,0]),ank=c.feet[i].map((v,j)=>v+(j===1?.2:0));record('legReach',d(hip,ank),f);
  if(previous)record('handStep',d(hand,previous.clover.hands[i?'right':'left']),f);
 }
 for(const actor of ['clover','tortoise']){
  need(s[actor].feet.every(p=>p.every(Number.isFinite)&&p[1]>=-1e-6),'finite foot/ground '+f);
  if(previous){record('rootStep',d(s[actor].position,previous[actor].position),f);for(let i=0;i<s[actor].feet.length;i++){
   const p=s[actor].feet[i],old=previous[actor].feet[i];if(p[1]===0&&old[1]===0){record('plantedSlide',d(p,old),f);record('plantedTurn',Math.abs(wrap(s[actor].feetYaw[i]-previous[actor].feetYaw[i])),f);}
  }}
 }
 const n=penetration(s,true);if(n){max.shoePenetrations+=n;where.shoePenetrations??=f;}
 for(const [id,p]of Object.entries(s.props)){
  need(p.position.every(Number.isFinite),'finite prop '+f);if(previous)record('propStep',d(p.position,previous.props[id].position),f);
  const history=owners.get(id)||[];if(history.at(-1)?.owner!==p.owner){history.push({owner:p.owner,frame:f});owners.set(id,history);if(id!=='stool'&&p.owner==='ground')unloads.push(id);}
  if(p.owner.startsWith('clover.')){const grip=world(p.position,p.yaw,m.GRIPS[id]);need(d(grip,c.hands[p.owner.split('.')[1]])<.001,'grip '+id+' '+f);}
 }
 for(const event of s.action.contacts){contacts[event.kind]=(contacts[event.kind]||0)+1;
  if(event.kind==='daisy-grip'){const target=world(s.props.jug.position,s.props.jug.yaw,m.daisyStemLocal(s.time_seconds));need(d(target,c.hands.right)<.001,'actual stem target '+f);}
  if(event.kind==='gentle-cup-contact'){const tummy=world(c.position,c.yaw,[.5,1.55-c.crouch,.16]),cup=world(s.props['cup-1'].position,s.props['cup-1'].yaw,[-.13,.10,0]);need(d(tummy,cup)<.035,'cup tummy '+f);}
  if(event.kind==='gentle-foot-contact'){need(d(world(s.tortoise.feet[1],s.tortoise.feetYaw[1],[-.09,0,0]),world(c.feet[1],c.feetYaw[1],[.08,.28,.1]))<.001,'top shoe contact '+f);}
 }
 if(s.action.bite){need(s.props['loose-leaf'].owner==='tortoise.mouth','bite owner');need(d(s.props['loose-leaf'].position,s.tortoise.mouth)<.001,'stem mouth '+f);}
 previous=s;
}
need(checkCameraSpeed(f=>evaluate(f).camera,SHOTS,FPS,1.5).length===0,'profile camera speed');
need(FPS===30&&DURATION_SECONDS>=50&&DURATION_SECONDS<=65,'duration and FPS');
need(BEATS.map(x=>x.id).join(',')==='A1,A2,A3,A4,A5,A6,A7,A8,A9,A10','beat scope');
need(TRIALS.full.total_frames===TOTAL_FRAMES&&TRIALS.full.start_frame===0,'full range');need(TRIALS.pilot.total_frames<=240,'pilot allocation <=8s');
for(const ranges of [SHOTS,BEATS]){need(ranges[0].start_frame===0&&ranges.at(-1).end_frame===TOTAL_FRAMES,'range endpoints');for(let i=1;i<ranges.length;i++)need(ranges[i-1].end_frame===ranges[i].start_frame,'contiguous ranges');}
need(max.handReach<1.035,'unreachable hand '+JSON.stringify(where));need(max.legReach<.999,'unreachable leg '+JSON.stringify(where));need(max.handStep<.18,'hand jump '+JSON.stringify(where));need(max.rootStep<.18,'root jump');need(max.propStep<.25,'prop jump');need(max.plantedSlide<.001,'stance slides');need(max.plantedTurn<.001,'stance rotates');need(max.shoePenetrations===0,'shoe volume penetration');
need(unloads.join(',')==='basket,cup-1,cup-2,plate,jug,cloth-yellow','canonical unloading order');
need(owners.get('stool').map(x=>x.owner).join(',')==='ground,clover.right,ground,clover.right,ground','stool two transfers');
need(owners.get('loose-leaf').map(x=>x.owner).join(',')==='basket,tortoise.mouth','one leaf transfer');
for(const k of ['daisy-grip','gentle-cup-contact','gentle-foot-contact','bite'])need(contacts[k]>0,'missing '+k);
need(evaluate(1409).clover.crouch>.5,'keep crouch at 47');
need(evaluate(48*FPS).clover.ears>.99,'ears cover face before unloading');
need(evaluate(28.2*FPS).props.basket.owner==='cloth-yellow','basket set before folded arms');
need(d(evaluate(28.2*FPS).props.basket.position,evaluate(28.2*FPS).tortoise.position.map((v,i)=>v+(i===1?1.455:0)))<.001,'basket in midpoint');
need(evaluate(40.9*FPS-1).props['loose-leaf'].owner==='basket','leaf pre-bite owner');
need(d(evaluate(40.9*FPS-1).props['loose-leaf'].position,evaluate(40.9*FPS-1).tortoise.mouth)<.035,'visible stem contact before bite');
need(evaluate(42.3*FPS-1).clover.knowledge==='table-mystery'&&evaluate(42.3*FPS).clover.knowledge==='tortoise-revealed','foot contact triggers recognition');
const final=evaluate(TOTAL_FRAMES-1);for(const id of ['basket','cup-1','cup-2','plate','jug','cloth-yellow'])need(final.props[id].owner==='ground','unburdened final '+id);
need(final.action.cloth_unfold===1,'cloth fully placed');

for(const [f,json]of [...cache].reverse())need(JSON.stringify(evaluate(f))===json,'reverse seek '+f);
assert.throws(()=>evaluate(NaN));assert.throws(()=>evaluate(Infinity));
for(const e of SOUND_EVENTS)need(e.id&&e.frame>=0&&e.frame<TOTAL_FRAMES&&Math.abs(e.time-e.frame/FPS)<.001,'sound event range');
// Negative control: a deliberately lowered foot must intersect the real polygon.
const contact=evaluate(42.3*FPS),bad=structuredClone(contact);bad.tortoise.feet[1][1]-=.18;need(penetration(bad)>0,'penetration oracle negative control');
const jumping=structuredClone(contact);jumping.clover.hands.right[0]+=1.037;need(d(jumping.clover.hands.right,contact.clover.hands.right)>.18,'hand jump negative control');
console.log(JSON.stringify({frames:cache.size,duration:DURATION_SECONDS,max,where,minSupport,contacts,unloads,pairRanges,failures},null,2));
assert.deepEqual(failures,[]);
console.log('AV01 analytic contracts PASS; mesh/AV NOT_VERIFIED');
