import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../examples/cho-trong-tren-chuyen/source/vendor/three/three.module.js';
import {createRegistry} from '../runtime/assets/registry.mjs';
import {createLayeredRig} from '../runtime/characters/layered-rig.mjs';
import {createPaperTools} from '../runtime/assets/paper.mjs';
const definition=()=>({id:'person',kind:'character',version:'1.0.0',provenance:{source:'fixture',sha256:'a'.repeat(64)},coordinates:'Y_UP_RIGHT_HANDED',scale:1,dependencies:[],variants:['front-rear'],anchors:{hand:[0,1,0]},material_ref:'paper',geometry_ref:'authored',compatibility:'paperkit-0.7.0'});
test('registry preserves definition and rejects duplicate instances, unknown variants and dependency cycles',()=>{
 const source=definition(),r=createRegistry([source]);source.anchors.hand[1]=9;
 assert.equal(r.definition('person').anchors.hand[1],1);
 const object={};assert.equal(r.instantiate('person','hero','front-rear',()=>object).object,object);
 assert.equal(r.instance('hero').id,'hero');
 assert.throws(()=>r.instantiate('person','hero','front-rear',()=>object));
 assert.throws(()=>r.instantiate('person','other','invented',()=>object));
 const d=definition();d.dependencies=['person'];assert.throws(()=>createRegistry([d]),/cycle/);
});
function fixture(scale){
 const root=new THREE.Group(),head=new THREE.Group(),arms={};root.add(head);
 for(const side of [-1,1]){
  const a={shoulder:new THREE.Vector3(side*.47*scale,2.42*scale,.035),upper:new THREE.Group(),fore:new THREE.Group(),hand:new THREE.Group()};
  root.add(a.upper,a.fore,a.hand);arms[side]=a;
 }
 const nodes={arms,head,eyes:[new THREE.Group(),new THREE.Group()],brows:[new THREE.Group(),new THREE.Group()],mouth:new THREE.Group(),questioningMouth:new THREE.Group(),legs:[new THREE.Group(),new THREE.Group()]};
 const design={upperLength:.72*scale,foreLength:.69*scale,minReach:.05*scale,maxReach:1.405*scale,handOffset:.06,eyeTravel:.035,browAngle:.24,mouthAngle:.08,smileThreshold:.5,defaultPose:{left:[-.6*scale,1.22*scale,.15],right:[.62*scale,1.23*scale,.15],headYaw:0,headTilt:0,gaze:0,concern:0,smile:1,stride:0}};
 return {root,nodes,rig:createLayeredRig(THREE,nodes,design)};
}
test('two explicit proportions, contact anchor offset and absolute seek reset',()=>{
 for(const scale of [1,.7]){
  const f=fixture(scale),target=[-.7*scale,1.8*scale,.3];
  f.rig.pose({left:target,smile:0,concern:.5});f.root.updateMatrixWorld(true);
  const anchor=f.rig.anchor(-1);assert.ok(Math.abs(Math.hypot(...anchor.map((v,i)=>v-target[i]))-.06)<1e-12);
  const before=anchor.slice();f.rig.pose({left:[-.3,1.9,.4],smile:1});f.rig.pose({left:target,smile:0,concern:.5});
  assert.deepEqual(f.rig.anchor(-1),before);assert.equal(f.nodes.mouth.visible,false);
  assert.equal(f.nodes.questioningMouth.visible,true);
  f.root.rotation.y=Math.PI;f.root.updateMatrixWorld(true);
  const back=f.rig.anchor(-1);assert.ok(Math.abs(back[0]+before[0])<1e-12);
  assert.ok(Math.abs(back[2]+before[2])<1e-12);
 }
});
test('paper construction preserves seed order and rear paint, without setting channel colors',()=>{
 const receipts=[],back=()=>{},root=new THREE.Group();
 const deps={THREE,paperTextures:()=>({}),shade:c=>c,makeCard:(pts,options)=>{
  receipts.push(options);const mesh=new THREE.Group();mesh.material=[];return mesh;
 }};
 const H={renderer:{},paper:{}};const cfg={texture:{color:'#eee',seed:7},seed:7,thickness:.045,edgeWidth:.007,pxPerUnit:90,normalScale:.08,tone:.007,labelColor:'#aaa',labelInk:'#333'};
 const p=createPaperTools(deps,H,cfg);p.card(root,[[0,0],[1,0],[0,1]],'#fff',0,0,0,null,null,back);
 p.box(root,1,1,1,'#fff',0,0,0);
 assert.deepEqual(receipts.map(x=>x.seed),[7,8,9,10,11,12]);assert.equal(receipts[0].back,back);
 assert.equal(root.children.length,2);
});
