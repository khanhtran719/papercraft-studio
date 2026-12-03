import assert from 'node:assert/strict';
import {evaluate,FPS,DURATION_SECONDS,TOTAL_FRAMES,TRIALS,SHOTS,BEATS,UNLOAD,GRIPS,SOUND_EVENTS} from './motion.mjs';
import {world} from '../../runtime/animation/math.mjs';
import {checkCameraSpeed} from '../../runtime/camera/shot.mjs';
const d=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const finite=v=>{if(typeof v==='number')assert(Number.isFinite(v));else if(v&&typeof v==='object')Object.values(v).forEach(finite);};
assert.equal(FPS,30);assert.equal(TOTAL_FRAMES,DURATION_SECONDS*FPS);
assert.deepEqual(BEATS.map(b=>b.id),Array.from({length:10},(_,i)=>'A'+(i+1)));
for(const [i,s]of SHOTS.entries()){assert.equal(s.start_frame,i?SHOTS[i-1].end_frame:0);assert(s.end_frame>s.start_frame);}assert.equal(SHOTS.at(-1).end_frame,TOTAL_FRAMES);
for(const trial of Object.values(TRIALS)){assert(trial.total_frames<=240);assert(trial.start_frame+trial.total_frames<=TOTAL_FRAMES);assert.equal(trial.shots[0].start_frame,0);assert.equal(trial.shots.at(-1).end_frame,trial.total_frames);}
assert.throws(()=>evaluate(NaN),TypeError);assert.throws(()=>evaluate(Infinity),TypeError);assert.equal(evaluate(-20).frame,0);assert.equal(evaluate(TOTAL_FRAMES+50).frame,TOTAL_FRAMES-1);
const snapshots=new Map(),gaps=[],jumps=[];
for(let f=0;f<TOTAL_FRAMES;f++){
 const s=evaluate(f);finite(s);snapshots.set(f,JSON.stringify(s));
 for(let i=0;i<2;i++){const c=s.clover,hip=world(c.position,c.yaw,[i?.29:-.29,.98-c.crouch,0]),ankle=c.feet[i].map((v,j)=>v+(j===1?.2:0));assert(d(hip,ankle)<.999,`leg reach at frame ${f}: ${d(hip,ankle)}`);}
 assert.equal(s.clover.knowledge,f<1302?'table-mystery':'tortoise-revealed');
 assert.equal(s.props['loose-leaf'].owner,f<1260?'basket':'tortoise.mouth');
 if(f>=1260){const leaf=s.props['loose-leaf'];const tip=world(leaf.position,leaf.yaw,[-.5*Math.sin(leaf.rotation_z),.5*Math.cos(leaf.rotation_z),0]);assert(d(tip,s.tortoise.mouth)<1e-8);}
 for(const side of ['left','right']){const shoulder=world(s.clover.position,s.clover.yaw,[side==='left'?-.46:.46,1.79-s.clover.crouch,.04]);const reach=d(shoulder,s.clover.hands[side]);if(reach>1.035+.005)gaps.push({frame:f,beat:s.beat,side,reach:Number(reach.toFixed(3))});}
 if(f){const prev=evaluate(f-1);for(const id of Object.keys(s.props)){const distance=d(s.props[id].position,prev.props[id].position);if(distance>.23)jumps.push({frame:f,id,distance:Number(distance.toFixed(3))});}}
}
for(let f=TOTAL_FRAMES-1;f>=0;f-=7)assert.equal(JSON.stringify(evaluate(f)),snapshots.get(f));
for(const f of [1260,0,1302,900,2039,1200,810,1260,0])assert.equal(JSON.stringify(evaluate(f)),snapshots.get(f));
assert.equal(checkCameraSpeed(f=>evaluate(f).camera,SHOTS,FPS,1.5).length,0);
assert.deepEqual(UNLOAD.map(u=>u.id),['basket','cup-1','cup-2','plate','jug','cloth-yellow']);
for(const u of UNLOAD){assert.equal(evaluate(Math.round((u.start+.1)*FPS)).props[u.id].owner,'clover.right');assert.equal(evaluate(Math.round(u.end*FPS)).props[u.id].owner,'ground');assert.equal(evaluate(TOTAL_FRAMES-1).props[u.id].owner,'ground');}
assert(SOUND_EVENTS.every(e=>e.frame>=0&&e.frame<TOTAL_FRAMES));
const report={scope:'PURE_MOTION_NUMERIC_ONLY',frames:TOTAL_FRAMES,fps:FPS,duration_seconds:DURATION_SECONDS,deterministic:true,finite:true,camera_speed_within_profile:true,leaf_identity_and_tip_contact:true,unload_owner_order:true,reach_gap_frames:gaps.length,reach_gap_examples:gaps.filter((x,i)=>i===0||x.beat!==gaps[i-1].beat).slice(0,15),prop_jump_count:jumps.length,prop_jumps:jumps.slice(0,20),browser_mesh_contacts:'NOT_RUN',media:'NOT_RUN'};
console.log(JSON.stringify(report,null,2));
// Invariants above are tests; reach/contact feasibility remains a reported defect, not a passing claim.
if(gaps.length||jumps.length)process.exitCode=2;
