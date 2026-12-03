// Static art review using the actual pilot harness/assets. No animation or audio capture.
// Document-relative fetches in pilot/scene.js need its existing profile and timeline URLs.
const originalFetch=window.fetch.bind(window);
window.fetch=(input,init)=>originalFetch(input==='./timeline.json'?'../pilot/timeline.json':input,init);
const url=new URL(location.href);url.searchParams.set('mode','environment');history.replaceState(null,'',url);
await import('../pilot/scene.js');
window.fetch=originalFetch;
const {applyCamera}=await import('/runtime/camera/shot.mjs');
const a=window.pilotAssets,H=window.pilotHarness;
const offset=a.architecture.roomAssemblyOffset;
a.room.position.set(24+offset[0],offset[1],offset[2]);
const views={
  overview:{pos:[7,19,32],target:[24,4.8,1.8],fov:42},
  door:{pos:[23.3,9.0,12],target:[24.7,8.2,2.3],fov:43},
  stairs:{pos:[9,19,20],target:[20.2,4.5,3.2],fov:43},
  kitchen:{pos:[16,3.4,8.5],target:[24.5,2.0,.3],fov:54}
};
let current=views.overview;
H.setCameraController((t,dt,ctx)=>applyCamera(ctx,current));
window.backgroundPreview={ready:true,revision:'background-r2',views,
  show(name){
    if(!views[name])throw new Error('Unknown background view '+name);
    current=views[name];a.room.visible=true;a.kitchen.visible=name!=='door';
    // Presentation cutaway only: omit foreground outer walls; door wall/reveals stay visible.
    for(const o of a.architecture.cutaway)o.visible=false;
    a.door.rotation.y=name==='stairs'?-Math.PI/2:0;
    window.__papercraft.restart();window.__papercraft.step(0);
    return {view:name,camera:current,storyTime:a.architecture.storyTime,cutaway:a.architecture.cutaway.map(x=>x.name)};
  }
};
window.backgroundPreview.show(url.searchParams.get('view')||'overview');
