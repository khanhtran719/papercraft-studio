// Extracted from retail R5 / office R2; construction order preserves texture seeds.
export const rect=(w,h)=>[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]];
export const ellipse=(rx,ry,cy=0,n=32)=>Array.from({length:n},(_,i)=>[rx*Math.cos(i/n*Math.PI*2),cy+ry*Math.sin(i/n*Math.PI*2)]);
export function createPaperTools({THREE,makeCard,paperTextures,shade},H,settings){
 if(!Number.isInteger(settings.seed))throw new Error("explicit paper seed required");
 Object.assign(H.paper,paperTextures(H.renderer,settings.texture));
 let serial=settings.seed;
 function card(parent,pts,color,x=0,y=0,z=0,paint=null,holes=null,back='mirror'){
  const o=makeCard(pts,{paper:H.paper,thickness:settings.thickness,edgeWidth:settings.edgeWidth,pxPerUnit:settings.pxPerUnit,seed:serial++,folds:[],contact:null,back,backRes:1,holes,paint:P=>{P.fill(color);if(paint)paint(P);},tone:settings.tone});
  for(const m of o.material)m.normalScale?.setScalar(settings.normalScale);
  o.position.set(x,y,z);parent.add(o);return o;
 }
 function panel(parent,w,h,c,x,y,z){return card(parent,rect(w,h),c,x,y,z)}
 // Film-local folded side strips connect front/rear sheets instead of leaving a hollow profile.
 function foldedSides(parent,outline,front,back,color){
  for(let i=0;i<outline.length;i++){
   const a=outline[i],b=outline[(i+1)%outline.length];
   const up=new THREE.Vector3(b[0]-a[0],b[1]-a[1],0),length=up.length();up.normalize();
   const right=new THREE.Vector3(0,0,1),normal=right.clone().cross(up);
   const strip=card(parent,rect(front-back,length),color,a[0],a[1],(front+back)/2);
   strip.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right,up,normal));
  }
 }
 function box(parent,w,h,d,c,x,y,z){
  // Five folded paper panels, open bottom, matching the original pilots.
  const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
  panel(g,w,h,c,0,0,d/2);panel(g,w,h,shade(c,-.06),0,0,-d/2).rotation.y=Math.PI;
  for(const side of [-1,1]){const p=panel(g,d,h,shade(c,-.1),side*w/2,0,0);p.rotation.y=side*Math.PI/2;}
  const top=panel(g,w,d,shade(c,.06),0,h,d/2);top.rotation.x=-Math.PI/2;return g;
 }
 function label(parent,txt,w,h,x,y,z,c=settings.labelColor,ink=settings.labelInk){return card(parent,rect(w,h),c,x,y,z,P=>{P.draw(g=>{g.save();g.scale(1,-1);g.fillStyle=ink;g.font=`600 ${h*.48}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,0,-h*.52,w*.9);g.restore()})});}
 return {card,panel,foldedSides,box,label};
}
