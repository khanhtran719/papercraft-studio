// Authored absolute-time primitives extracted from both production pilots.
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
export const mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
export const add=(a,b)=>a.map((v,i)=>v+b[i]);
export const ease=(t,a,b)=>smooth((t-a)/(b-a));
export const ramp=(f,a,b)=>smooth((f-a)/Math.max(1,b-a));
export function world(p,yaw,v,groupRotation=false){
 const [x,y,z]=v,c=Math.cos(yaw),s=Math.sin(yaw);
 // Preserve each baseline's floating-point grouping for exact replay.
 if(groupRotation)return add(p,[x*c+z*s,y,-x*s+z*c]);
 return [p[0]+x*c+z*s,p[1]+y,p[2]-x*s+z*c];
}
export function keyedPath(t,keys){
 if(t<=keys[0][0])return keys[0][1].slice();
 for(let i=1;i<keys.length;i++)if(t<=keys[i][0])return mix(keys[i-1][1],keys[i][1],ease(t,keys[i-1][0],keys[i][0]));
 return keys.at(-1)[1].slice();
}
