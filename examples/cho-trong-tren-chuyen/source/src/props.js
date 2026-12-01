import * as THREE from 'three';
import {card,panel,foldedBox,rect,ellipse,base,poly,layerRect,layerEll,text,D} from './art.js';
import {PALETTE as C} from './registry.js';
export function group(H,id,parent=H.scene){const g=new THREE.Group();g.name=id;parent.add(g);return g}
export function label(H,id,w,h,title,o={}){return panel(H,id,w,h,C.cream,{...o,ppu:130},P=>{layerRect(P,-w/2,.02,.08,h-.04,C.jade);text(P,title,0,h/2,h*.38,C.ink,'Arial')})}
export function table(H,id,w=3,d=1.5,h=1.55,parent=H.scene){
 const g=group(H,id,parent);
 panel(H,id+'-top',w,d,C.cream,{parent:g,y:h,z:d/2,rx:-Math.PI/2},P=>{layerRect(P,-w/2+.05,.05,w-.1,.045,C.wood);layerRect(P,-w/2+.05,d-.1,w-.1,.045,C.wood)});
 for(const x of [-w/2+.18,w/2-.18])for(const z of [-d/2+.12,d/2-.12]){panel(H,id+`-leg-${x}-${z}`,.13,h,C.jade,{parent:g,x,z});panel(H,id+`-leg-side-${x}-${z}`,.13,h,C.jade,{parent:g,x,z,ry:Math.PI/2})}
 panel(H,id+'-brace',w-.3,.13,C.jade,{parent:g,y:.4,z:-d/2+.12});return g;
}
export function stool(H,id,parent=H.scene){const g=group(H,id,parent);panel(H,id+'-seat',.95,.8,C.wood,{parent:g,y:.73,z:.4,rx:-Math.PI/2},P=>layerRect(P,-.35,.1,.7,.03,C.cream));for(const x of [-.32,.32])for(const z of [-.25,.25])panel(H,id+'-leg'+x+z,.1,.72,C.jade,{parent:g,x,z});return g}
export function spool(H,id,color=C.red,parent=H.scene){const g=group(H,id,parent);const paint=base(color,P=>{for(let y=.1;y<.48;y+=.065)layerRect(P,-.14,y,.28,.018,C.cream)});card(H,id+'-a',[[-.2,0],[.2,0],[.2,.07],[.13,.1],[.13,.47],[.2,.5],[.2,.56],[-.2,.56],[-.2,.5],[-.13,.47],[-.13,.1],[-.2,.07]],paint,{parent:g,ppu:100});panel(H,id+'-b',.25,.52,color,{parent:g,ry:Math.PI/2,ppu:70});return g}
export function machine(H,id,{type='lockstitch',parent=H.scene}={}){
 const g=group(H,id,parent);const desk=table(H,id+'-table',2.9,1.45,1.55,g);
 panel(H,id+'-fabric',1.23,.86,'#8da6a5',{parent:g,x:-.32,y:1.58,z:.46,rx:-Math.PI/2},P=>{for(let x=-.5;x<.6;x+=.19)layerRect(P,x,.06,.025,.76,'#c3cfbf')});
 const outline=type==='overlock'?[[-.75,0],[.9,0],[.9,.67],[.45,.84],[-.4,.78],[-.67,.42]]:[[-.75,0],[.97,0],[.97,.15],[.72,.18],[.72,.81],[-.58,.81],[-.69,.67],[-.69,.27],[-.42,.27],[-.42,.57],[.41,.57],[.41,.17],[-.75,.13]];
 card(H,id+'-body',outline,base('#d0d4c2',P=>{layerRect(P,-.46,.59,.86,.12,C.jade);layerEll(P,.58,.5,.095,.095,C.ink);layerEll(P,.58,.5,.057,.057,C.cream);layerRect(P,-.56,.3,.06,.2,'#7e8f8d');text(P,type==='overlock'?'VẮT SỔ':'MÁY MAY',.04,.69,.055,C.ink,'Arial')}),{parent:g,y:1.63,z:-.05,ppu:125});
 panel(H,id+'-back',1.3,.65,'#b6c1b5',{parent:g,x:.1,y:1.72,z:-.31});
 panel(H,id+'-top-fold',1.3,.27,'#dee1d0',{parent:g,x:.1,y:2.44,z:-.04,rx:-Math.PI/2});
 card(H,id+'-wheel',ellipse(.26,.26,0,0),base(C.jade,P=>{layerEll(P,0,0,.16,.16,C.cream);layerEll(P,0,0,.06,.06,C.jade)}),{parent:g,x:.91,y:2.14,z:.04,ppu:110});
 panel(H,id+'-needle',.025,.32,C.ink,{parent:g,x:-.55,y:1.6,z:.09});
 const sp=spool(H,id+'-thread',type==='overlock'?C.red:C.cream,g);sp.position.set(.55,2.44,-.2);sp.scale.setScalar(.6);
 panel(H,id+'-treadle',.65,.48,C.jade,{parent:g,y:.1,z:-.5,rx:-Math.PI/2+.2});
 const seat=stool(H,id+'-stool',g);seat.position.z=-.95;
 return g;
}
export function bundle(H,id,{color='#8da6a5',status='received',parent=H.scene}={}){
 const g=group(H,id,parent);foldedBox(H,id+'-stack',1.15,.75,.3,[color,'#b6c6bd'],{parent:g,z:.375});
 for(let y=.06;y<.29;y+=.065)panel(H,id+'-layer'+y,1.12,.016,'#d0d6c1',{parent:g,y,z:.39,ppu:80});
 panel(H,id+'-band-top',.11,.77,C.kraft,{parent:g,y:.315,z:.385,rx:-Math.PI/2,ppu:80});panel(H,id+'-band-front',.11,.31,C.kraft,{parent:g,z:.4});
 const marker=status==='held'?C.red:status==='accepted'?C.jade:C.kraft;
 panel(H,id+'-tag',.42,.27,C.cream,{parent:g,x:.29,y:.035,z:.42,ppu:140},P=>{layerRect(P,-.21,0,.07,.27,marker);text(P,status==='held'?'CHỜ':status==='accepted'?'ĐẠT':'M / 12',.025,.15,.09,C.ink,'Arial')});
 return g;
}
export function shirt(H,id,parent=H.scene){
 const g=group(H,id,parent);
 const outline=[[-.48,0],[-.83,-.24],[-.65,-.56],[-.48,-.43],[-.48,-1.12],[.48,-1.12],[.48,-.43],[.65,-.56],[.83,-.24],[.48,0],[.18,.08],[.09,-.05],[-.09,-.05],[-.18,.08]];
 card(H,id+'-shirt',outline,base('#9aafb0',P=>{poly(P,[[-.48,-1.1],[-.37,-1.1],[-.37,-.25],[-.48,-.4]],'#6b9397');layerRect(P,-.02,-1.08,.04,.92,C.cream);for(let y=-.95;y<-.1;y+=.2)layerEll(P,.005,y,.018,.018,C.ink);poly(P,[[-.18,.07],[-.02,-.12],[-.19,-.2],[-.3,0]],C.cream);poly(P,[[.18,.07],[.02,-.12],[.19,-.2],[.3,0]],C.cream);layerRect(P,.15,-.48,.2,.2,'#c6d1c9')}),{parent:g,ppu:160});
 g.userData.grips=[[-.48,0,0],[.48,0,0]];return g;
}
export function phone(H,id,parent=H.scene){const g=group(H,id,parent);panel(H,id+'-case',.25,.44,C.ink,{parent:g,y:-.22,ppu:170},P=>{layerRect(P,-.095,.07,.19,.3,'#899f9b');layerEll(P,0,.035,.025,.025,C.cream)});return g}
export function clipboard(H,id,parent=H.scene){const g=group(H,id,parent);panel(H,id+'-board',.8,1.02,C.kraft,{parent:g,ppu:120},P=>{layerRect(P,-.32,.1,.64,.81,C.cream);layerRect(P,-.12,.89,.24,.07,C.jade);for(let y=.23;y<.8;y+=.13)layerRect(P,-.22,y,.43,.02,C.jade)});return g}
