import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {world} from '../../../runtime/animation/math.mjs';
const m=await import(pathToFileURL(resolve(process.argv[2]||'films/exp-av01-part2/visual-r2/motion.mjs')));
const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
const shoe=[[-.23,0],[-.25,.13],[-.16,.26],[.08,.28],[.26,.21],[.32,.1],[.25,0]];
const foot=[[-.19,.1],[-.18,.36],[-.12,.58],[.16,.55],[.21,.31],[.26,.12],[.16,.03],[-.09,.015]];
function inside(x,y){let hit=false;for(let i=0,j=shoe.length-1;i<shoe.length;j=i++){
 const a=shoe[i],b=shoe[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit;
}return hit;}
let jump=0,penetrations=0;const cache=new Map(),start=m.TRIALS.pilot.start_frame,end=start+m.TRIALS.pilot.total_frames;
for(let f=start;f<end;f++){
 const s=m.evaluate(f);cache.set(f,JSON.stringify(s));
 if(f>start)jump=Math.max(jump,dist(s.clover.hands.right,m.evaluate(f-1).clover.hands.right));
 if(f>start&&s.source_time_seconds>=43){const dy=s.tortoise.feetYaw[1]-m.evaluate(f-1).tortoise.feetYaw[1];assert.ok(Math.abs(Math.atan2(Math.sin(dy),Math.cos(dy)))<.15,'no spinning contact foot');}
 const c=s.clover.feet[1],t=s.tortoise.feet[1],ty=s.tortoise.feetYaw[1],cy=s.clover.yaw;
 // Sample all perimeter edges and front/back depths, not the producer's contact offset.
 for(let k=0;k<foot.length;k++)for(let q=0;q<=8;q++)for(const z of [-.1,0,.15,.3]){
  const a=foot[k],b=foot[(k+1)%foot.length],x=a[0]+(b[0]-a[0])*q/8,y=a[1]+(b[1]-a[1])*q/8;
  const dx=t[0]+x*Math.cos(ty)+z*Math.sin(ty)-c[0],dz=t[2]-x*Math.sin(ty)+z*Math.cos(ty)-c[2];
  const lx=dx*Math.cos(cy)-dz*Math.sin(cy),ly=t[1]+y-.015-c[1],lz=dx*Math.sin(cy)+dz*Math.cos(cy);
  // Surface contact is allowed; both sides of a tiny Y neighborhood must be inside
  // before calling a point penetrating (otherwise the top contact itself fails).
  if(lz>-.1+1e-6&&lz<.24-1e-6&&ly>1e-6&&inside(lx,ly-1e-6)&&inside(lx,ly+1e-6))penetrations++;
 }
 if(s.action.bite)assert.equal(s.props['loose-leaf'].owner,'tortoise.mouth');
 if(s.clover.knowledge==='tortoise-revealed')assert.ok(s.action.bite);
 assert(s.tortoise.feet.filter(x=>Math.abs(x[1])<.005).length>=3);
}
console.log(JSON.stringify({frames:cache.size,max_hand_step:jump,shoe_penetration_samples:penetrations}));
assert.ok(jump<.18,'hand retract must not snap by a body-width in one frame');
assert.equal(penetrations,0,'tortoise foot perimeter must not enter the shoe');
assert.equal(cache.size,510,'17-second candidate');
assert.equal(m.evaluate(1226).props['loose-leaf'].owner,'basket');
assert.equal(m.evaluate(1227).props['loose-leaf'].owner,'tortoise.mouth');
assert.equal(m.evaluate(1268).clover.knowledge,'table-mystery');
assert.equal(m.evaluate(1269).clover.knowledge,'tortoise-revealed');
const contact=m.evaluate(1269);
assert.ok(dist(world(contact.tortoise.feet[1],contact.tortoise.feetYaw[1],[-.09,0,0]),world(contact.clover.feet[1],contact.clover.yaw,[.08,.28,.1]))<1e-6,'contact lands on the actual top vertex');
for(const f of [...cache.keys()].reverse())assert.equal(JSON.stringify(m.evaluate(f)),cache.get(f));
assert.throws(()=>m.evaluate(NaN));assert.throws(()=>m.evaluate(Infinity));
assert.ok(m.evaluate(end-1).clover.crouch>.5);
console.log('Visual candidate analytic contract PASS; mesh/AV NOT_VERIFIED');
