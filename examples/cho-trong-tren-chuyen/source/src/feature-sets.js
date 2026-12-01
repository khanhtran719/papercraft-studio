import * as THREE from 'three';
import {panel,card,rect,ellipse,base,layerRect,layerEll,text,poly,foldedBox} from './art.js';
import {group,table,stool,machine,shirt,phone,clipboard,label} from './props.js';
import {PALETTE as C} from './registry.js';
export function buildFeatureSets(H,R,storyboard){
 const sets={};
 function room(id,color){const root=R.add('set-'+id,group(H,'set-'+id));sets[id]=root;
  panel(H,id+'-floor',21,17,'#c8c6b1',{parent:root,y:.018,z:8,rx:-Math.PI/2,ppu:35},P=>{for(let x=-10;x<10;x+=2)layerRect(P,x,0,.02,17,'#b7b5a1')});
  panel(H,id+'-wall',20,7,color,{parent:root,z:-6.3,ppu:45},P=>{layerRect(P,-10,0,20,1.1,'#98afa2');layerRect(P,-10,1.1,20,.07,C.jade)});
  panel(H,id+'-window',4.8,3,C.cream,{parent:root,x:-5.2,y:2.8,z:-6.23},P=>{layerRect(P,-2.2,.2,4.4,2.6,'#9bb3b0');for(const x of [-1.4,0,1.4])layerRect(P,x,.2,.09,2.6,C.cream);layerRect(P,-2.2,1.5,4.4,.1,C.cream);poly(P,[[-2.2,.2],[-.7,.2],[2.2,2.8],[.6,2.8]],'#c5d4c7')});
  return root;
 }
 function plant(id,x,z,parent){const p=group(H,id,parent);p.position.set(x,0,z);foldedBox(H,id+'-pot',.85,.8,.7,[C.red,'#c79974'],{parent:p,z:.4});
  for(let i=0;i<2;i++)card(H,id+'-leaves'+i,[[-.1,.6],[-.8,1.15],[-.95,1.8],[-.45,1.65],[-.68,2.5],[-.1,2.12],[.25,3.0],[.5,2.35],[1,2.3],[.72,1.58],[1.1,1.3],[.15,.6]],base(i?'#7a9477':'#698a7a',P=>{for(let j=0;j<5;j++)layerEll(P,(j%2-.5)*.6,1+j*.31,.17,.32,'#acbba0')}),{parent:p,ry:i*Math.PI/2,ppu:80});return p;
 }
 function cup(id,x,z,parent){const g=foldedBox(H,id,.27,.28,.32,[C.cream,'#a9bbab'],{parent,x,y:1.63,z});panel(H,id+'-tea',.21,.2,'#967550',{parent:g,y:.323,z:-.02,rx:-Math.PI/2});return g}
 const home=room('home','#dfd4bf');const desk=table(H,'home-table',4.8,1.8,1.6,home);desk.position.z=0;cup('home-cup',-1.2,.3,home);cup('home-cup2',1.2,.3,home);
 const bed=foldedBox(H,'home-bed',3.6,3.1,.68,['#9bb0ad','#c8cdb7'],{parent:home,x:5.5,z:-1.7});panel(H,'home-blanket',3.3,2.3,C.jade,{parent:bed,y:.71,z:-.6,rx:-Math.PI/2},P=>{for(let y=0;y<2.3;y+=.3)layerRect(P,-1.65,y,3.3,.06,'#bec9b7')});plant('home-plant',-7,-4.5,home);
 const dinner=room('dinner','#ded2b4');const dt=table(H,'dinner-table',4.8,2.1,1.6,dinner);dt.position.z=0;label(H,'dinner-sign',4,.65,'CƠM NHÀ',{parent:dinner,x:4,y:4.2,z:-6.2});
 for(const x of [-1.25,1.25]){card(H,'plate'+x,ellipse(.56,.4,0,0),base(C.cream,P=>{layerEll(P,0,0,.4,.28,'#aebba5');layerEll(P,-.13,.02,.23,.19,'#efe5c9');layerEll(P,.24,.03,.15,.13,C.red)}),{parent:dinner,x,y:1.63,z:.3,rx:-Math.PI/2});cup('dinner-cup'+x,x,-.7,dinner);panel(H,'chopsticks'+x,.045,1.1,C.wood,{parent:dinner,x:x+.65,y:1.64,z:.75,rx:-Math.PI/2});}
 for(const x of [-6,6]){const t=table(H,'other-dining-'+x,2.5,1.4,1.45,dinner);t.position.set(x,0,-3);plant('dinner-plant'+x,x,3,dinner);}
 const meeting=room('meeting','#d4dccd');table(H,'meeting-table',5.2,2.1,1.6,meeting);label(H,'meeting-title',4.6,.6,'MẪU · LỊCH GIAO',{parent:meeting,y:4,z:-6.2,x:3.3});plant('meeting-plant',7,-4,meeting);
 const rented=room('rented','#d2d7c9');const rt=table(H,'rented-sample-table',4.8,1.8,1.6,rented);rt.position.set(0,0,0);
 for(const x of [-5,5]){const m=machine(H,'rented-machine'+x,{parent:rented});m.position.set(x,0,-2.7)}label(H,'rented-label',5,.6,'GÓC LÀM MẪU THUÊ THEO BUỔI',{parent:rented,x:3,y:4,z:-6.2});
 const trip=R.add('set-trip',group(H,'set-trip'));sets.trip=trip;
 panel(H,'trip-floor',26,22,'#d5d1b5',{parent:trip,y:.02,z:10,rx:-Math.PI/2,ppu:35},P=>{for(let j=0;j<10;j++)layerRect(P,-13,j*2.2,26,.05,'#babc9f')});
 table(H,'trip-table',4.8,2.1,1.6,trip);for(const x of [-1.1,1.1])cup('trip-cup'+x,x,.4,trip);
 for(let i=0;i<8;i++)plant('trip-foliage'+i,-9+i*2.6,-5.4-(i%3),trip);
 for(const x of [-7.5,7.5]){panel(H,'trip-post'+x,.22,7,C.wood,{parent:trip,x,z:-1.5});panel(H,'trip-cross'+x,.22,7,C.wood,{parent:trip,x,z:-1.5,ry:Math.PI/2})}
 for(let i=0;i<4;i++)panel(H,'trip-rafter'+i,16,.2,C.wood,{parent:trip,y:6.7,z:-5+i*2});
 for(const [id,s]of Object.entries(sets))for(const x of [-1.15,1.15]){const c=stool(H,id+'-seat'+x,s);c.position.set(x,0,-1.6)}
 const garment=R.add('feature-shirt',shirt(H,'feature-shirt'));
 const wrinkles=group(H,'wrinkle-detail',garment);
 for(let i=0;i<5;i++)card(H,'wrinkle'+i,[[-.44,-.95+i*.14],[-.27,-.92+i*.14],[-.34,-.88+i*.14],[-.15,-.86+i*.14],[-.34,-.91+i*.14],[-.27,-.94+i*.14]],base('#718f8e'),{parent:wrinkles,z:.065,thickness:.012,ppu:150});
 const mobile=R.add('feature-phone',phone(H,'feature-phone'));
 const board=R.add('feature-clipboard',clipboard(H,'feature-clipboard'));
 const notes={};for(const p of storyboard.filter(p=>p.note)){
  notes[p.id]=R.add('note-'+p.id,panel(H,'note-'+p.id,4.8,1.8,C.cream,{ppu:150},P=>{layerRect(P,-2.4,1.62,4.8,.18,C.jade);text(P,p.note[0],0,1.35,.18,C.jade,'Arial');text(P,p.note[1],0,.83,.3,C.ink,'Arial');text(P,p.note[2],0,.32,.15,C.ink,'Arial');}));
 }
 const planning=R.add('feature-planning',panel(H,'feature-planning',4.7,1.7,C.cream,{ppu:140},P=>{text(P,'XÁC NHẬN        /        DỰ KIẾN',0,1.42,.21,C.ink,'Arial');for(let i=0;i<6;i++){layerRect(P,-2.12+i*.71,.2,.59,.95,i<3?'#8fa99b':'#d7c9a5');layerRect(P,-2.04+i*.71,.38,.42,.05,C.cream);layerRect(P,-2.04+i*.71,.7,.42,.05,C.cream)}}));
 return {sets,garment,wrinkles,mobile,board,notes,planning};
}
