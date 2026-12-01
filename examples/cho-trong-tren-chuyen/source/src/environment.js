import * as THREE from 'three';
import {card,panel,rect,ellipse,base,poly,layerRect,layerEll,text,foldedBox} from './art.js';
import {group,table,machine,bundle,label,spool,clipboard} from './props.js';
import {PALETTE as C,STATIONS} from './registry.js';
import {workshopState} from './state.js';

export function buildWorkshop(H,R){
 const root=group(H,'workshop');R.add('workshop',root);
 H.printGround(({torn,line})=>{torn([[-19,-10],[19,-10],[19,11],[-19,11]],C.floor);for(let x=-18;x<19;x+=2.5)line([[x,-10],[x,11]],.022,C.grout);for(let z=-10;z<12;z+=2.5)line([[-19,z],[19,z]],.022,C.grout);line([[-17.5,7.8],[16.7,7.8]],.055,'#d2ba7d')});
 panel(H,'back-wall',37,7,C.wall,{parent:root,z:-9.5,ppu:45},P=>{layerRect(P,-18.5,0,37,2.3,'#a7b8ac');layerRect(P,-18.5,2.3,37,.09,'#7e9b91');for(let x=-18;x<18;x+=3)layerRect(P,x,2.45,.025,4.45,'#d1d4c3')});
 panel(H,'left-wall',20.5,7,'#c8d0be',{parent:root,x:-18.5,z:.75,ry:Math.PI/2,ppu:45},P=>{layerRect(P,-10.25,0,20.5,2.3,'#96ada4');layerRect(P,-10.25,2.3,20.5,.09,'#78958e')});
 for(const x of [-13,-4,5,14]){
  panel(H,`window-${x}`,5.6,2.6,C.cream,{parent:root,x,y:3.4,z:-9.41},P=>{layerRect(P,-2.58,.17,5.16,2.25,'#8da8a8');for(let j=0;j<4;j++){layerRect(P,-2.45+j*1.28,.3,1.12,1.95,j%2?'#b1c3ba':'#9fb7b3');poly(P,[[-2.45+j*1.28,.3],[-1.33+j*1.28,1.78],[-1.33+j*1.28,2.25],[-2.45+j*1.28,.85]],'#c9d5c7')}layerRect(P,-2.55,1.35,5.1,.08,C.cream)});
  panel(H,`window-sill-${x}`,6,.35,C.cream,{parent:root,x,y:3.32,z:-9.05,rx:-Math.PI/2});
 }
 for(const x of [-17.8,-8.7,.4,9.5,18]){panel(H,`column-${x}`,.35,7,'#a6b7aa',{parent:root,x,z:-9.3});panel(H,`column-fold-${x}`,.35,7,'#899f95',{parent:root,x:x+.17,z:-9.45,ry:Math.PI/2})}
 panel(H,'conduit',35,.06,C.jade,{parent:root,y:6.58,z:-9.25});
 // Small practical fixtures and exposed cross beams keep the cutaway readable.
 for(const x of [-11,0,11]){panel(H,`light-${x}`,3,.21,C.cream,{parent:root,x,y:6.4,z:-8.9},P=>layerRect(P,-1.4,.06,2.8,.1,'#f4ead0'));panel(H,`light-hanger-${x}`,.04,.42,C.jade,{parent:root,x,y:6.58,z:-8.9})}
 const clock=card(H,'wall-clock',ellipse(.61,.61,0,0),base(C.cream,P=>{layerEll(P,0,0,.51,.51,'#d4dbcb');for(let j=0;j<12;j++){const a=j*Math.PI/6;layerEll(P,Math.sin(a)*.43,Math.cos(a)*.43,.02,.02,C.ink)}poly(P,[[-.025,-.02],[.025,-.02],[.025,.34],[-.025,.34]],C.ink);poly(P,[[0,-.025],[.26,-.15],[.29,-.1],[.02,.025]],C.ink)}),{parent:root,x:-.3,y:6.1,z:-9.15});
 const machines=[];
 for(const s of STATIONS){const m=machine(H,s.id,{type:s.type,parent:root});m.position.set(s.x,0,s.z);machines.push(R.add(s.id,m));label(H,s.id+'-number',.47,.28,s.id.slice(-2),{parent:m,x:1.02,y:1.1,z:.73})}
 // Receiving at the open entrance, clearly separate from inspection and accepted goods.
 const receiving=table(H,'receiving-table',3.4,2.1,1.35,root);receiving.position.set(-14.4,0,5.5);R.add('receiving-table',receiving);
 label(H,'receiving-label',2.4,.42,'NHẬN HÀNG',{parent:receiving,y:.72,z:1.07});
 for(let i=0;i<4;i++){const b=foldedBox(H,`receiving-carton-${i}`,1.4,1.1,.75,[C.kraft,'#d0b68e'],{parent:root,x:-16.8+(i%2)*1.55,y:Math.floor(i/2)*.78,z:8.8});label(H,'carton-tag-'+i,.62,.32,'M / L',{parent:b,y:.22,z:.06})}
 const qc=table(H,'qc-table',4.3,2.2,1.6,root);qc.position.set(12.7,0,4.4);R.add('qc-table',qc);label(H,'qc-label',3,.42,'KIỂM & HOÀN THIỆN',{parent:qc,y:.9,z:1.12});
 const clipboardObj=clipboard(H,'qc-clipboard',qc);clipboardObj.position.set(1.35,1.63,.65);clipboardObj.rotation.x=-Math.PI/2;
 // Flat iron with a folded paper side, never a metallic shader.
 const iron=group(H,'iron',qc);iron.position.set(.6,1.64,.1);card(H,'iron-profile',[[-.4,0],[.43,0],[.25,.2],[-.21,.35],[-.4,.29]],base(C.jade,P=>{poly(P,[[-.23,.25],[.09,.25],[.18,.38],[-.21,.43]],C.cream)}),{parent:iron});
 const sample=table(H,'sample-table',4,1.9,1.6,root);sample.position.set(11,0,-6.8);R.add('sample-table',sample);label(H,'sample-label',2.4,.4,'LÀM MẪU',{parent:sample,y:.85,z:.97});
 panel(H,'paper-pattern',2.1,1.25,C.cream,{parent:sample,x:-.4,y:1.64,z:.72,rx:-Math.PI/2},P=>{poly(P,[[-.7,.15],[.6,.15],[.6,.73],[.85,.7],[.98,.95],[.5,1.14],[.18,1.02],[-.18,1.14],[-.7,.96]],'#b3c1b6');for(let x=-.7;x<.8;x+=.2)layerRect(P,x,.09,.1,.015,C.ink)});
 const shears=card(H,'sample-scissors',[[-.4,0],[.1,.11],[.55,.39],[.16,.05],[.53,-.18],[.06,.0],[-.4,-.12]],base(C.jade,P=>{layerEll(P,-.36,-.07,.16,.08,C.cream);layerEll(P,-.31,.025,.14,.07,C.cream)}),{parent:sample,x:1.35,y:1.67,z:.5,rx:-Math.PI/2});
 const office=table(H,'office-desk',4.3,1.85,1.6,root);office.position.set(-10.3,0,-6.6);R.add('office-desk',office);label(H,'office-label',3,.42,'LỊCH & CHỨNG TỪ',{parent:office,y:.85,z:.95});
 for(let i=0;i<3;i++)panel(H,'ledger-'+i,1.1,.8,i===0?C.kraft:C.cream,{parent:office,x:-1+i*.65,y:1.63+i*.025,z:.55,rx:-Math.PI/2,rz:i*.08},P=>{for(let j=0;j<4;j++)layerRect(P,-.4,.15+j*.14,.7,.02,C.jade)});
 panel(H,'calendar-board',4.6,2.2,C.jade,{parent:root,x:-10.3,y:.55,z:-9.2},P=>{text(P,'LỊCH SẢN XUẤT',0,1.93,.25,C.cream,'Arial');for(let i=0;i<6;i++)layerRect(P,-2+i*.72,.25,.58,1.35,C.cream);for(let i=0;i<4;i++)layerRect(P,-1.93+i*.72,.45+i*.23,.45,.2,i%2?C.red:C.kraft)});
 const shelf=group(H,'supply-shelf',root);shelf.position.set(4.5,0,-8.5);R.add('supply-shelf',shelf);
 for(const x of [-2.8,2.8])panel(H,'shelf-upright-'+x,.15,3.1,C.jade,{parent:shelf,x});
 for(let i=0;i<3;i++){panel(H,'shelf-'+i,5.7,.85,C.wood,{parent:shelf,y:.35+i*.94,z:.6,rx:-Math.PI/2});for(let j=0;j<6;j++){const sp=spool(H,`supply-spool-${i}-${j}`,[C.red,C.jade,C.cream,C.kraft][(j+i)%4],shelf);sp.position.set(-2.2+j*.88,.39+i*.94,.2)}}
 label(H,'supplies-label',2.9,.42,'CHỈ · PHỤ LIỆU',{parent:shelf,y:3.1,z:.08});
 // A marked holding rack is present in every layout; its contents vary.
 const holding=table(H,'holding-rack',3.1,1.8,1.35,root);holding.position.set(13.2,0,-1.1);R.add('holding-rack',holding);label(H,'holding-label',2.8,.42,'CHỜ KIỂM / XÁC NHẬN',{parent:holding,y:.73,z:.92});
 const bundles=[];
 for(let i=0;i<18;i++){const b=bundle(H,`bundle-${String(i).padStart(2,'0')}`,{status:i>=9?'held':i>=6?'accepted':'received',color:['#8da6a5','#a9b4a5','#9eaaaf'][i%3],parent:root});bundles.push(R.add(b.name,b));}
 function setState(mode){const s=workshopState(mode);bundles.forEach((b,i)=>{b.visible=i<s.activeBundleCount;let x,z,y;if(i<4){x=-15.25+(i%2)*1.32;z=5.65;y=1.38+Math.floor(i/2)*.32}else if(i<6){x=11.6+(i-4)*1.35;z=4.8;y=1.63}else if(i<9){x=-7+(i-6)*4.1;z=4.45;y=1.59}else{x=12.4+((i-9)%2)*1.3;z=-.9;y=1.38+Math.floor((i-9)/2)*.32}b.position.set(x,y,z)});return s}
 setState('balanced');return {root,machines,bundles,setState};
}
