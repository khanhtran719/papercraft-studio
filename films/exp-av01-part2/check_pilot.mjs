import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {world} from '../../runtime/animation/math.mjs';
const {evaluate,TRIALS,SOUND_EVENTS}=await import(process.argv[2]?pathToFileURL(resolve(process.argv[2])):new URL('./motion.mjs',import.meta.url));
const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const failures=[];
if(TRIALS.pilot?.start_frame!==900||TRIALS.pilot?.total_frames!==570)failures.push('continuous A7-A9 coverage must be [900,1470), 570 frames');
let travel=0,unsupported=0,backward=0,maxLeg=0,minSupport=4,maxStep=0;
const snapshots=new Map();
for(let f=900;f<1470;f++){
 const s=evaluate(f),p=evaluate(Math.max(900,f-1)),c=s.clover;
 snapshots.set(f,JSON.stringify(s));
 if(f>1110&&f<=1260)travel+=dist(c.position,p.clover.position);
 if(!c.feet.some(p=>Math.abs(p[1])<1e-6))unsupported++;
 const dx=c.position[0]-p.clover.position[0],dz=c.position[2]-p.clover.position[2];
 if(dx*Math.sin(c.yaw)+dz*Math.cos(c.yaw)<-1e-5)backward++;
 maxStep=Math.max(maxStep,dist(c.position,p.clover.position));
 for(let i=0;i<2;i++){
  const hip=world(c.position,c.yaw,[i?.29:-.29,.98-c.crouch,0]),ankle=c.feet[i].map((v,j)=>v+(j===1?.2:0));
  maxLeg=Math.max(maxLeg,dist(hip,ankle));
 }
 minSupport=Math.min(minSupport,s.tortoise.feet.filter(p=>Math.abs(p[1])<1e-6).length);
 assert.equal(c.knowledge,f<1302?'table-mystery':'tortoise-revealed','foot trigger precedes recognition');
 assert.equal(s.props['loose-leaf'].owner,f<1260?'basket':'tortoise.mouth','leaf transfer order');
 if(f>=1260)assert(dist(s.props['loose-leaf'].position,s.tortoise.mouth)<.001);
 if(f>=1302)assert.deepEqual(c.position,evaluate(1302).clover.position,'recognition crouches in place');
}
if(travel<.6)failures.push('A8 needs continued walk after former MT1 excerpt, not stationary reaching');
if(evaluate(1469).clover.crouch<.5)failures.push('A9 exit must retain recognition crouch');
assert.equal(unsupported,0);assert.equal(backward,0);assert(maxLeg<.999);assert(minSupport>=2);assert(maxStep<.18);
assert(evaluate(1260).tortoise.mouth[1]<1.425);
assert(dist(evaluate(1259).props['loose-leaf'].position,evaluate(1259).tortoise.mouth)<.035);
for(const f of [...snapshots.keys()].reverse())assert.equal(JSON.stringify(evaluate(f)),snapshots.get(f));
for(const f of [1200,1139,1140,1199,1440,1439,900,1469,1302,1259])assert.equal(JSON.stringify(evaluate(f)),snapshots.get(f));
assert.throws(()=>evaluate(NaN));assert.throws(()=>evaluate(Infinity));
for(const e of SOUND_EVENTS)assert(e.frame>=900&&e.frame<1470,'pilot-only sound coverage');
console.log(JSON.stringify({frames:snapshots.size,travelAfter37s:travel,unsupported,backward,maxLeg,minSupport,maxStep,failures},null,2));
assert.deepEqual(failures,[]);
console.log('Pilot motion invariants PASS');
