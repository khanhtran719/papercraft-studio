import {mix,ramp} from './math.mjs';
const need=(ok,message)=>{if(!ok)throw new Error(message);};
export function evaluateReach(frame,action){
 need(Number.isFinite(frame)&&Number.isInteger(action.start_frame)&&Number.isInteger(action.end_frame)&&action.end_frame>action.start_frame,'action frame interval');
 for(const v of [action.from,action.to])need(Array.isArray(v)&&v.length===3&&v.every(Number.isFinite),'action xyz');
 return mix(action.from,action.to,ramp(frame,action.start_frame,action.end_frame));
}
// Transfer events are on the sequence clock, never on the camera shot clock.
export function ownerAt(frame,initial,events){
 need(Number.isFinite(frame)&&typeof initial==='string'&&initial.length>0,'ownership state');
 let owner=initial,previous=-1,atFrame=initial;
 for(const event of events){
  need(Number.isInteger(event.frame)&&event.frame>=0&&event.frame>previous,'ordered ownership event frames');
  need(event.from===owner&&typeof event.to==='string'&&event.to.length>0,'ownership transition');
  owner=event.to;previous=event.frame;if(frame>=event.frame)atFrame=owner;
 }
 return atFrame;
}
