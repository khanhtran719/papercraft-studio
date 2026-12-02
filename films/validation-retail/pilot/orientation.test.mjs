import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {evaluate} from './motion.mjs';
const tl=JSON.parse(fs.readFileSync(new URL('./animation-clock.json',import.meta.url)));
const yaw=(s,id)=>s.poses[id].bodyYaw??0;
const alignment=(s,id,target)=>{
 const dx=target[0]-s[id][0],dz=target[2]-s[id][2];
 return (Math.sin(yaw(s,id))*dx+Math.cos(yaw(s,id))*dz)/Math.hypot(dx,dz);
};
test('customer faces the shelf while collecting detergent, not the viewer',()=>{
 const s=evaluate(891,tl);
 assert.ok(alignment(s,'customer',[-3.45,2.7,-3.56])>.8);
 assert.ok(Math.cos(yaw(s,'customer'))<-.8,'back of customer faces exterior camera');
});
test('An outside looks into shop toward Huyen; staff face stocked shelves',()=>{
 const s=evaluate(1500,tl);
 assert.ok(alignment(s,'an',s.huyen)>.9);
 assert.ok(Math.cos(yaw(s,'an'))<-.4,'An cannot face street while observing shop');
 const start=evaluate(0,tl);
 assert.ok(alignment(start,'huyen',[4.8,2.8,-4.2])>.85);
});
test('reaction camera sees An face without rotating him away from the shop or crossing the axis',()=>{
 const s=evaluate(1937,tl);
 assert.ok(alignment(s,'an',s.huyen)>.8);
 assert.ok(alignment(s,'an',s.camera.pos)>.7,'reaction must be visible to camera');
 const axis=[s.huyen[0]-s.an[0],s.huyen[2]-s.an[2]];
 for(const f of [1517,1518,1937,2355]){
  const p=evaluate(f,tl),v=[p.camera.pos[0]-p.an[0],p.camera.pos[2]-p.an[2]];
  assert.ok(axis[0]*v[1]-axis[1]*v[0]>0,'camera remains on same side of An/Huyen axis');
  if(f>=1518){
   const pitch=Math.atan2(p.camera.pos[1]-p.camera.target[1],Math.hypot(p.camera.pos[0]-p.camera.target[0],p.camera.pos[2]-p.camera.target[2]));
   assert.ok(pitch>p.camera.fov*Math.PI/360+.1,'top of view remains below horizon');
   const hand=p.poses.an.right,delta=p.phone.map((v,i)=>v-hand[i]);
   assert.ok(delta[0]*Math.sin(yaw(p,'an'))+delta[2]*Math.cos(yaw(p,'an'))>.1,'phone stays in front of palm as actor turns');
  }
 }
});
test('absolute orientation is finite, continuous and seek independent',()=>{
 let previous;
 for(let f=0;f<tl.total_frames;f++){
  const s=evaluate(f,tl);
  for(const id of ['an','customer','huyen','clerk']){
   assert.ok(Number.isFinite(s.poses[id].bodyYaw),`${id} missing yaw`);
   if(previous)assert.ok(Math.abs(yaw(s,id)-yaw(previous,id))<.18,`${id} angular jump f${f}`);
  }
  previous=s;
 }
 for(const f of [0,848,849,900,901,1070,1071,1122,1517,1518,2000,2355]){
  const s=evaluate(f,tl);evaluate(2355-f,tl);assert.deepEqual(evaluate(f,tl),s);
 }
});
test('rotated shoulders can reach every authored hand target',()=>{
 for(let f=0;f<tl.total_frames;f++){
  const s=evaluate(f,tl);
  for(const id of ['an','customer','huyen','clerk'])for(const [hand,sign] of [['left',-1],['right',1]]){
   const a=yaw(s,id),p=s[id];
   const shoulder=[p[0]+sign*.47*Math.cos(a)+.035*Math.sin(a),p[1]+2.42,p[2]-sign*.47*Math.sin(a)+.035*Math.cos(a)];
   const reach=Math.hypot(...s.poses[id][hand].map((v,i)=>v-shoulder[i]));
   assert.ok(reach<=1.40501,`${id} ${hand} cannot reach at f${f}: ${reach}`);
  }
 }
});
