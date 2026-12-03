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
  overview:{pos:[3,17,31],target:[24.5,5.3,1.0],fov:43},
  door:{pos:[21.4,8.45,6.1],target:[24.65,8.2,2.25],fov:60},
  stairs:{pos:[13.6,7.6,5.8],target:[23.8,7.2,3.4],fov:59},
  kitchen:{pos:[21.3,3.1,3.05],target:[26.1,2.0,.4],fov:66}
};
let current=views.overview;
H.setCameraController((t,dt,ctx)=>applyCamera(ctx,current));
window.backgroundPreview={ready:true,revision:'background-r3',views,
  show(name){
    if(!views[name])throw new Error('Unknown background view '+name);
    current=views[name];a.room.visible=true;a.kitchen.visible=true;
    // Every architectural wall stays present. Interior views use physical camera positions.
    for(const o of a.architecture.cutaway)o.visible=true;
    a.door.rotation.y=name==='stairs'?-Math.PI/2:0;
    window.__papercraft.restart();
    if(name!=='overview')H.mixMood({key:'#FFE4BD',ki:1.45,fill:'#C8D1C6',fi:.9,sky:'#D6D8C8',si:.7,post:{exposure:1.2}});
    window.__papercraft.step(0);
    return {view:name,camera:current,storyTime:a.architecture.storyTime,cutaway:[],wallsPresent:a.architecture.cutaway.map(x=>({name:x.name,visible:x.visible})),envelopeVisible:a.architecture.envelope.visible,lighting:name==='overview'?'original daylight':'enclosed interior fill .9 / sky .7 / exposure 1.2'};
  }
};
window.backgroundPreview.show(url.searchParams.get('view')||'overview');
