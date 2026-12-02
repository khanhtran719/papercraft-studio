import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateReach,ownerAt} from '../runtime/animation/actions.mjs';
import {cameraAt,shotProgress,checkCameraSpeed} from '../runtime/camera/shot.mjs';
import {keyedPath,world} from '../runtime/animation/math.mjs';
test('absolute reach and ownership persist across cuts and reverse seek',()=>{
 const a={start_frame:10,end_frame:30,from:[0,0,0],to:[2,2,2]};
 const e=[{frame:20,from:'shop',to:'girl'},{frame:30,from:'girl',to:'customer'}];
 for(const f of [40,10,20,29,30,0]){
  assert.deepEqual(evaluateReach(20,a),[1,1,1]);assert.equal(ownerAt(f,'shop',e),f<20?'shop':f<30?'girl':'customer');
 }
 assert.throws(()=>ownerAt(0,'shop',[e[1],e[0]]));
 assert.throws(()=>ownerAt(0,'shop',[e[0],e[0]]));
 assert.deepEqual(keyedPath(-1,[[0,[0]],[10,[2]]]),[0]);
 assert.deepEqual(keyedPath(5,[[0,[0]],[10,[2]]]),[1]);
 const p=world([0,0,0],Math.PI,[1,2,3]);assert.ok(Math.abs(p[0]+1)<1e-12&&Math.abs(p[2]+3)<1e-12);
});
test('camera preserves authored endpoints and evaluates speed within shots only',()=>{
 const s={start_frame:0,end_frame:11};
 const c={from:[0,0,0],to:[2,2,2],target:[0,1,0],fov:32};
 assert.deepEqual(cameraAt(c,shotProgress(10,s,true)).pos,[2,2,2]);
 assert.notDeepEqual(cameraAt(c,shotProgress(10,s,false)).pos,[2,2,2]);
 assert.equal(checkCameraSpeed(f=>({pos:[f,0,0]}),[s],30,29).length,10);
 assert.deepEqual(checkCameraSpeed(f=>({pos:[f<5?0:100,0,0]}),[{start_frame:0,end_frame:5},{start_frame:5,end_frame:11}],30,1),[]);
});
