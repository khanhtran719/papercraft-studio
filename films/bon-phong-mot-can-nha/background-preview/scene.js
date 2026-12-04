// Static art review using the actual pilot harness/assets. No animation or audio capture.
// Document-relative fetches in pilot/scene.js need its existing profile and timeline URLs.
const originalFetch=window.fetch.bind(window);
window.fetch=(input,init)=>originalFetch(input==='./timeline.json'?'../pilot/timeline.json':input,init);
const url=new URL(location.href);url.searchParams.set('mode','environment');history.replaceState(null,'',url);
await import('../pilot/scene.js');
window.fetch=originalFetch;
const {applyCamera}=await import('/runtime/camera/shot.mjs');
const a=window.pilotAssets,H=window.pilotHarness;
a.architecture.assemble();
const views={
  overview:{pos:[62,46,39],target:[24,1,-2],fov:42},
  door:{pos:[16.9,8.3,6.0],target:[24.6,7.9,2.4],fov:40},
  stairs:{pos:[13.6,6.7,-2.6],target:[18.0,3.7,3.3],fov:46},
  kitchen:{pos:[22.0,3.4,3.1],target:[28,2.2,-1.3],fov:42}
};
let current=views.overview;
H.setCameraController((t,dt,ctx)=>applyCamera(ctx,current));
window.backgroundPreview={ready:true,revision:'background-r4',views,
  show(name){
    if(!views[name])throw new Error('Unknown background view '+name);
    current=views[name];a.room.visible=true;a.kitchen.visible=true;
    // Every architectural wall stays present. Interior views use physical camera positions.
    for(const o of a.architecture.cutaway)o.visible=true;
    a.door.rotation.y=name==='door'?0:a.architecture.doorOpenAngle;
    for(const c of Object.values(a.characters))c.g.visible=false;
    if(name==='door'){const c=a.characters.vy;c.g.visible=true;c.g.position.set(25.5,5.61,3.6);c.g.rotation.y=-.8;c.pose({});}
    window.__papercraft.restart();
    H.mixMood({key:'#FFF0D3',ki:1.45,fill:'#DEE2D2',fi:name==='overview'?.6:1.05,sky:'#E8E6D6',si:.85,post:{exposure:1.3,ao:.14,grain:.001,edgeLine:.012,vignette:.07}});
    window.__papercraft.step(0);
    return {view:name,camera:current,storyTime:a.architecture.storyTime,cutaway:[],wallsPresent:a.architecture.cutaway.map(x=>({name:x.name,visible:x.visible})),envelopeVisible:a.architecture.envelope.visible,lighting:'R4 warm daylight / soft interior fill; exposure 1.3',scaleReference:name==='door'?'Vy static 3.55 units':null};
  }
};
window.backgroundPreview.show(url.searchParams.get('view')||'overview');
