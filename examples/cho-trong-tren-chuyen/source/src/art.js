import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import {makeCard,prismFold} from 'papercraft/lib/paperkit-3d.js';
import {PALETTE as C} from './registry.js';
export const D=P2.draw2;
export const rect=(w,h)=>P2.shape.rect(w,h);
export const ellipse=(rx,ry,cx=0,cy=ry)=>Array.from({length:40},(_,i)=>[cx+rx*Math.cos(i/40*Math.PI*2),cy+ry*Math.sin(i/40*Math.PI*2)]);
export const poly=(P,pts,color)=>P.layer(pts,color,{depth:.6});
export const layerRect=(P,x,y,w,h,c)=>P.layer(g=>D.rect(g,x,y,w,h,.045),c,{depth:.55});
export const layerEll=(P,x,y,rx,ry,c)=>P.layer(g=>D.ell(g,x,y,rx,ry),c,{depth:.45});
export function text(P,s,x,y,size,color=C.ink,font='Georgia',align='center') {P.draw(g=>{g.save();g.translate(x,y);g.scale(1,-1);g.font=`bold ${size}px ${font}`;g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;g.fillText(s,0,0);g.restore()})}
export function base(color,decorate){return P=>{P.gradient(P2.shade(color,.07),P2.shade(color,-.09),.5);decorate?.(P);P.felt(.12)}}
export function card(H,id,pts,paint,{x=0,y=0,z=0,rx=0,ry=0,rz=0,parent=H.scene,seed=17,ppu=90,thickness=.055,holes=null}={}){const m=makeCard(pts,{paper:H.paper,paint,seed,pxPerUnit:ppu,thickness,edgeWidth:.014,contact:0,folds:[],holes,back:'kraft'});m.name=id;m.position.set(x,y,z);m.rotation.set(rx,ry,rz);parent.add(m);return m;}
export function panel(H,id,w,h,color,o={},decor){return card(H,id,rect(w,h),base(color,decor),o)}
export function foldedBox(H,id,w,d,h,colors,o={}){const paints={wall:base(colors[0],P=>{layerRect(P,.12,.15,P.box.w-.24,.09,colors[1]);P.marks('panel',{color:colors[1],alpha:.2,size:.8,units:true})}),roof:base(colors[1],P=>P.marks('hatch',{color:colors[0],alpha:.12,size:.45,units:true}))};const box=prismFold([[-w/2,0],[w/2,0],[w/2,-d],[-w/2,-d]],{h,paper:H.paper,paints,seed:Math.round(w*43+h*17),thickness:.055,edgeWidth:.014,print:{pxPerUnit:70}});box.name=id;box.position.set(o.x??0,o.y??0,o.z??0);(o.parent??H.scene).add(box);return box;}
