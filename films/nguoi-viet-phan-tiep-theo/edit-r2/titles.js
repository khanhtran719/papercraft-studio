// Transparent typography over the live scene. No opaque title card.
export function makeTitles(H,headings){
 const T=H.THREE;
 const result=headings.map((text,i)=>{
  const c=document.createElement('canvas');c.width=1600;c.height=300;
  const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);
  // A soft local shade supplies contrast without replacing the scene.
  const shade=g.createLinearGradient(0,0,1550,0);shade.addColorStop(0,'rgba(20,28,32,.54)');shade.addColorStop(.74,'rgba(20,28,32,.27)');shade.addColorStop(1,'rgba(20,28,32,0)');
  g.fillStyle=shade;g.fillRect(0,0,1600,300);
  g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=10;g.shadowOffsetY=2;
  g.fillStyle='#E3C598';g.textBaseline='alphabetic';g.font='500 28px sans-serif';
  if(i){g.fillText('CHƯƠNG '+i,50,90);g.font='500 53px sans-serif';g.fillStyle='#FFF5E2';g.fillText(text,50,176,1450);}
  else{g.font='500 75px Georgia, serif';g.fillStyle='#FFF5E2';g.fillText('Người viết',50,116);g.fillText('phần tiếp theo',50,214);}
  const material=new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthTest:false,depthWrite:false,toneMapped:false,opacity:0});
  const sprite=new T.Sprite(material);sprite.center.set(0,0);sprite.renderOrder=10001;H.camera.add(sprite);return sprite;
 });
 return {apply(state,camera){
  const h=Math.tan(camera.fov*Math.PI/360)*4,w=h*camera.aspect;
  result.forEach((sp,i)=>{sp.visible=!!state&&state.chapter===i&&state.opacity>0;sp.material.opacity=state?.opacity||0;const width=w*(i?.72:.53);sp.scale.set(width,width*300/1600,1);sp.position.set(-w*.45,-h*.41,-2);});
 },sprites:result};
}
