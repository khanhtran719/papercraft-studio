// Two rigid paper limbs, solved in a plane chosen by an outward elbow pole.
export function solveArm(target,side=1,l1=.82,l2=.78){
 const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),mul=(a,s)=>a.map(v=>v*s),add=(a,b)=>a.map((v,i)=>v+b[i]);
 const n=Math.hypot(...target),d=Math.min(l1+l2-1e-5,Math.max(.05,n)),u=n>1e-9?mul(target,1/n):[0,-1,0];
 let pole=[side,-.35,.15],v=add(pole,mul(u,-dot(pole,u))),vn=Math.hypot(...v);
 if(vn<1e-6){v=[0,0,1];vn=1}v=mul(v,1/vn);
 const a=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-a*a));
 return {elbow:add(mul(u,a),mul(v,h)),end:mul(u,d),clamped:Math.abs(d-n)>1e-5};
}
