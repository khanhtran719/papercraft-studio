import assert from 'node:assert/strict';
import {evaluate,TRIALS} from './motion.mjs';
import {world} from '../../runtime/animation/math.mjs';
const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const snapshots=new Map();let minSupport=4,maxReach=0;
for(const scope of Object.values(TRIALS))for(let f=scope.start_frame;f<scope.start_frame+scope.total_frames;f++){
 const s=evaluate(f);snapshots.set(f,JSON.stringify(s));
 assert.equal(s.clover.knowledge,f<1302?'table-mystery':'tortoise-revealed');
 assert.equal(s.props['loose-leaf'].owner,f<1260?'basket':'tortoise.mouth');
 for(let i=0;i<2;i++){const c=s.clover,hip=world(c.position,c.yaw,[i?.29:-.29,.98-c.crouch,0]),ankle=c.feet[i].map((v,j)=>v+(j===1?.2:0));maxReach=Math.max(maxReach,dist(hip,ankle));assert(dist(hip,ankle)<.999,'leg lengths cannot reach foot');}
 if(f>=990&&f<1275)minSupport=Math.min(minSupport,s.tortoise.feet.filter(p=>Math.abs(p[1])<1e-6).length);
 const leaf=s.props['loose-leaf'];if(f>=1260)assert(dist(world(leaf.position,leaf.yaw,[-.5*Math.sin(leaf.rotation_z),.5*Math.cos(leaf.rotation_z),0]),s.tortoise.mouth)<.001);
}
for(const f of [...snapshots.keys()].reverse())assert.equal(JSON.stringify(evaluate(f)),snapshots.get(f));
for(const f of [1260,900,1302,1439,1259,1200,1139,900,1320])assert.equal(JSON.stringify(evaluate(f)),snapshots.get(f));
const defects=[];
if(minSupport<2)defects.push('tortoise has fewer than two planted feet: '+minSupport);
if(evaluate(1295).clover.gazeY<0||evaluate(1295).clover.face.gaze<0)defects.push('Clover looks down before foot-touch at f1302');
if(evaluate(1254).tortoise.jaw<=.05)defects.push('mouth does not open before bite');
if(evaluate(1340).clover.face.gaze<=0||evaluate(1340).clover.gazeY>=0)defects.push('recognition gaze must turn right and down toward tortoise');
const tipAt=f=>{const s=evaluate(f),p=s.props['loose-leaf'];return world(p.position,p.yaw,[-.5*Math.sin(p.rotation_z),.5*Math.cos(p.rotation_z),0]);};
if(dist(tipAt(1259),evaluate(1259).tortoise.mouth)>.035)defects.push('leaf must already meet mouth before owner transition');
console.log(JSON.stringify({frames:snapshots.size,deterministic:true,maxLegReach:maxReach,minSupport,defects},null,2));
assert.deepEqual(defects,[]);
assert.throws(()=>evaluate(NaN));assert.throws(()=>evaluate(Infinity));
