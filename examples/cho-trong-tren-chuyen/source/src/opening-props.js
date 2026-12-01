import {group,table} from './props.js';
import {card,panel,rect,base,poly,layerRect,layerEll} from './art.js';
const cloth='#96b1b1',edge='#d6dfd4',basketColor='#b78060';
export function bodyPiece(H,id,parent){
 const outline=[[-.62,0],[.62,0],[.62,1.05],[.43,1.24],[.51,1.65],[.2,1.85],[.12,1.67],[-.12,1.67],[-.2,1.85],[-.51,1.65],[-.43,1.24],[-.62,1.05]];
 return card(H,id,outline,base(cloth,P=>{layerRect(P,-.02,.04,.04,1.59,edge);for(let y=.25;y<1.6;y+=.22)layerEll(P,.005,y,.017,.017,'#54777d');layerRect(P,.19,.84,.23,.28,'#b5c9c4');for(const x of [-.55,.55])for(let y=.12;y<.95;y+=.15)layerRect(P,x,y,.014,.08,edge);poly(P,[[-.2,1.83],[-.02,1.57],[-.19,1.49],[-.34,1.72]],edge);poly(P,[[.2,1.83],[.02,1.57],[.19,1.49],[.34,1.72]],edge)}),{parent,ppu:170});
}
export function openingProps(H,R){
 const basket=R.add('opening-basket',group(H,'opening-basket'));basket.position.set(12.7,1.64,4.4);
 panel(H,'basket-bottom',2.7,1.9,'#805d4b',{parent:basket,y:.01,z:.95,rx:-Math.PI/2});
 const holes=[];for(let x=-1.23;x<1.2;x+=.31)for(let y=.13;y<.54;y+=.2)holes.push(rect(.21,.12).map(([a,b])=>[a+x,b+y]));
 for(const z of [-.95,.95]){card(H,'basket-weave-'+z,rect(2.7,.68),base(basketColor),{parent:basket,z,holes,ppu:130});panel(H,'basket-rim-'+z,2.8,.09,'#d8a07c',{parent:basket,y:.64,z});}
 for(const x of [-1.35,1.35]){const holesSide=[];for(let a=-.79;a<.9;a+=.3)for(let y=.13;y<.54;y+=.2)holesSide.push(rect(.2,.12).map(([u,v])=>[a+u,y+v]));card(H,'basket-side-'+x,rect(1.9,.68),base('#a9775a'),{parent:basket,x,ry:Math.PI/2,holes:holesSide,ppu:120});panel(H,'basket-side-rim-'+x,2,.09,'#d8a07c',{parent:basket,x,y:.64,ry:Math.PI/2});}
 const unfinished=R.add('opening-unfinished-shirt',bodyPiece(H,'opening-unfinished-shirt',basket));unfinished.position.set(0,.23,.82);unfinished.rotation.x=-Math.PI/2+.1;unfinished.rotation.z=-.12;
 const sleeves=R.add('opening-sleeve-table',table(H,'opening-sleeve-table',1.5,1.75,1.58));sleeves.position.set(-3.65,0,4.9);
 const sleeveGroups=[];
 for(let n=0;n<3;n++){
  const g=group(H,'sleeves-'+n,sleeves);g.position.set((n%2)*.65-.35,1.62+Math.floor(n/2)*.31,.35-(n%2)*.6);g.rotation.y=n*.11;
  for(let j=0;j<7;j++){const m=card(H,`sleeve-${n}-${j}`,[[-.34,0],[.34,0],[.43,.59],[.28,.79],[0,.9],[-.28,.79],[-.43,.59]],base(j%2?'#97aeae':'#aec1ba',P=>{layerRect(P,-.31,.07,.62,.025,edge);for(let y=.19;y<.58;y+=.13)layerRect(P,-.31,y,.025,.07,edge)}),{parent:g,y:j*.04,z:.45,rx:-Math.PI/2,ppu:120});}
  panel(H,'sleeve-band-'+n,.1,1.02,'#b3956b',{parent:g,y:.3,z:.51,rx:-Math.PI/2});sleeveGroups.push(g);
 }
 const bodies=R.add('opening-body-table',table(H,'opening-body-table',1.6,2,1.58));bodies.position.set(-7.85,0,4.9);
 for(let i=0;i<9;i++){const b=bodyPiece(H,'body-stack-'+i,bodies);b.position.set((i%3-1)*.025,1.62+i*.04,.85);b.rotation.x=-Math.PI/2;b.rotation.z=(i%3-1)*.015;}
 // Two genuinely separate cloth layers make the final misalignment visible.
 const lower=R.add('opening-lower-cloth',panel(H,'opening-lower-cloth',.88,.7,'#a2bebd',{x:-10.34,y:1.6,z:5.08,rx:-Math.PI/2},P=>{for(let y=.1;y<.65;y+=.1)layerRect(P,-.38,y,.76,.012,'#cedad1')}));
 const upper=R.add('opening-upper-cloth',panel(H,'opening-upper-cloth',.77,.66,'#748f93',{x:-10.34,y:1.628,z:5.08,rx:-Math.PI/2},P=>{for(let y=.05;y<.6;y+=.08)layerRect(P,-.3,y,.012,.045,edge)}));
 return {basket,unfinished,sleeves,bodies,upper,lower};
}
