const stage=document.querySelector('#stage'),status=document.querySelector('#status');let loaded=false,job='assets';
const save=async(name,data)=>{const r=await fetch(`/capture/${job}/${name}`,{method:'POST',body:data});if(!r.ok)throw Error(`${name}: ${r.status}`)};
async function ready(){if(loaded)return;stage.src='/index.html?capture&size=1920x1080';await new Promise(r=>stage.onload=r);let count=0;while(!stage.contentWindow.__papercraft?.ready){if(stage.contentWindow.assetError)throw Error(stage.contentWindow.assetError);await new Promise(r=>setTimeout(r,40));if(count++>1500)throw Error('Render build timeout')}loaded=true;}
async function capture(motion=false){document.querySelectorAll('button').forEach(b=>b.disabled=true);const startedAt=new Date().toISOString();try{status.textContent='Đang dựng tài sản dùng chung…';await ready();job=motion?'motion':'assets';const win=stage.contentWindow,c=win.__papercraft,records=[],errors=[];win.addEventListener('error',e=>errors.push(e.message));
 const specs=motion?Array.from({length:240},(_,i)=>({name:'sew-motion',view:'pose',actor:'lien',pose:'sew',time:i/30})):[
 {name:'workshop-balanced',view:'overview',mode:'balanced'},{name:'workshop-opening',view:'overview',mode:'opening'},{name:'workshop-crisis',view:'overview',mode:'crisis'},{name:'floorplan',view:'plan',mode:'balanced'},{name:'cast',view:'cast'},
 ...['lien','thu','hoa','dung','nhi'].map(actor=>({name:'character-'+actor,view:'portrait',actor,pose:'stand'})),
 ...['stand','sew','inspect','carry','phone','point'].map(pose=>({name:'pose-'+pose,view:'pose',actor:'lien',pose})),
 {name:'quality-control',view:'qc',mode:'balanced'},{name:'workshop-busy',view:'overview',mode:'busy'},
 {name:'inspect-replay',view:'pose',actor:'lien',pose:'inspect'},{name:'balanced-replay',view:'overview',mode:'balanced'}];
 for(let i=0;i<specs.length;i++){const spec=specs[i];if(!motion||i===0){win.assetLab.select({...spec,time:undefined});c.restart();c.step(0,30)}if(motion&&i>0)c.step(1/30,30);const png=win.document.querySelector('canvas').toDataURL('image/png');await save(`${String(i).padStart(4,'0')}.png`,await(await fetch(png)).blob());records.push({frame:i,name:spec.name,time:motion?i/30:0,diagnostics:win.assetLab.diagnostics()});status.textContent=`${job}: ${i+1}/${specs.length}`}
 await save('report.json',JSON.stringify({job,startedAt,completedAt:new Date().toISOString(),size:[1920,1080],records,errors,buildMs:c.buildMs},null,2));status.textContent=`Hoàn tất ${job}: ${specs.length} ảnh · ${errors.length} lỗi trang`;
 }catch(e){status.textContent=`LỖI: ${e.stack}`}finally{document.querySelectorAll('button').forEach(b=>b.disabled=false)}}
document.querySelector('#stills').onclick=()=>capture();document.querySelector('#motion').onclick=()=>capture(true);
