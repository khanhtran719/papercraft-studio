// Authored hand targets on the existing paper rig; absolute time, no accumulated state.
export const shoulderFor=side=>[side*.49,2.35,.12];
export const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
const beat=(t,a,b,c,d)=>ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)));
export function performance(action,time,variant=0){
 if(!Number.isFinite(time))throw Error('Finite performance time required');
 const t=((time+variant*.37)%6+6)%6,p={base:'stand',left:[-.75,.95,.23],right:[.75,.95,.23],nod:0,gaze:0,action};
 const gesture=beat(t,.35,1.15,3.6,4.7),small=Math.sin(t*2.3)*.025;
 if(action==='handoff'||action==='receive'){
  const v=Math.max(0,Math.min(6,time)),offer=beat(v,.3,2.1,3.1,4.4);
  if(action==='handoff'){p.left=mix([-.48,1.9,.8],[.65,2.1,.8],offer);p.right=mix([.48,1.9,.8],[1.15,2.1,.8],offer);}
  else{p.left=mix([-.48,1.9,.8],[-1.25,2.1,.8],offer);p.right=mix([.48,1.9,.8],[-.75,2.1,.8],offer);}
  p.nod=.06*offer;
 }else if(action==='sew'){
  const feed=beat(t,0,.8,2.8,3.55),reset=beat(t,3.5,4.1,4.8,5.5);
  Object.assign(p,{base:'sew',left:[-.43,2.25,.68+.31*feed],right:[.39+.12*reset,2.25+.12*reset,.68+.31*feed],nod:.05+.05*reset});
 }else if(action==='inspect'||action==='measure'){
  const lift=beat(t,.15,1.2,3.6,4.8),tilt=Math.sin(t*1.6)*.12*lift;
  p.left=[-.48,1.75+.58*lift+tilt,.78];p.right=[.48,1.75+.58*lift-tilt,.78];p.nod=.06-.09*lift;p.gaze=.06*Math.sin(t);
 }else if(action==='present'){
  p.left=[-.48,1.8+.3*gesture,.72+.36*gesture];p.right=[.48,1.8+.3*gesture,.72+.36*gesture];p.nod=.035*Math.sin(t*2)*gesture;
 }else if(action==='write'){
  p.left=[-.52,1.72,.86];p.right=[.38+.22*gesture+.055*Math.sin(t*8)*gesture,1.75+.045*Math.sin(t*5)*gesture,1.0];p.nod=.10;p.gaze=-.06;
 }else if(action==='phone'){
  const raised=beat(t,0,.7,4.8,5.7);p.right=mix([.65,1.55,.65],[.68,3.02,.32],raised);p.left=mix([-.75,1,.23],[-1.04,1.88,.55],gesture*.7);p.nod=-.04*raised;
 }else if(action==='teach'){
  p.right=mix([.7,1.35,.4],[1.15,2.15,.95],gesture);p.left=mix([-.75,1.15,.3],[-.55,2,.75],gesture*.6);p.nod=.04*Math.sin(t*2)*gesture;
 }else if(action==='listen'){
  p.left=[-.58,1.65,.7];p.right=[.65,1.45,.5];p.nod=.07*beat(t,1.1,1.4,1.7,2.1)+.045*beat(t,3.2,3.5,3.7,4);p.gaze=-.09;
 }else if(action==='reflect'){
  p.left=[-.55,1.7,.7];p.right=mix([.64,1.6,.65],[.65,2.65,.45],gesture*.55);p.nod=.04+small;
 }else if(action==='check-flow'){
  p.right=mix([.65,1.4,.4],[1.2,2.2,.55],gesture);p.left=[-.63,1.5,.4];p.gaze=-.15+.3*ease(t/6);p.nod=.03*Math.sin(t*1.5);
 }else{
  p.right=mix([.7,1.3,.35],[1.1,2.15,.65],gesture);p.left=mix([-.65,1.2,.35],[-.85,1.9,.65],beat(t,2.0,2.7,4.4,5.2)*.7);p.nod=.025*Math.sin(t*2);p.gaze=.08*gesture;
 }
 return p;
}
