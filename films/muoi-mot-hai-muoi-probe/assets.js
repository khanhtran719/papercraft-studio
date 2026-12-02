// Import the film-owned factory; do not copy its old scene, timeline or audio.
import {buildAssets} from '../nguoi-viet-phan-tiep-theo/runtime-pilot/assets.js';
import {rect} from '/runtime/assets/paper.mjs';
export function buildProbeAssets(H){
 const a=buildAssets(H);a.characters.an.g.visible=false;a.setScreen('__none__');
 // Clear the January laptop footprint; retain the shared office artwork unchanged.
 for(const [oldX,newX] of [[-1.55,.9],[-1.86,1.3]]){
  const prop=a.table.children.find(o=>Math.abs(o.position.x-oldX)<1e-8);
  if(!prop)throw new Error('office tabletop asset contract changed');
  prop.position.x=newX;
 }
 a.environment.name='office-january-probe';a.laptop.name='minh-laptop-probe';
 const screen=a.card(a.lid,rect(1.13,.70),'#E2E4D4',0,.09,.05,P=>{
  P.layer([[-.565,.52],[.565,.52],[.565,.70],[-.565,.70]],'#557D91',{depth:.1});
  P.draw(g=>{g.save();g.scale(1,-1);g.textAlign='left';g.fillStyle='#F5ECD8';g.font='bold .08px sans-serif';g.fillText('XUẤT LỊCH DẠY',-.49,-.58,1.0);
   g.fillStyle='#718E90';for(let i=0;i<3;i++)g.fillRect(-.48,-.44+i*.07,.53-i*.08,.025);
   g.fillStyle='#303E48';g.font='bold .18px sans-serif';g.textAlign='right';g.fillText('11:20',.49,-.12);g.restore();});
 });
 screen.name='january-screen';
 return {...a,screen};
}
