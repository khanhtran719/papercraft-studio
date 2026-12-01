const stage=document.querySelector('#stage'),status=document.querySelector('#status');let loaded=false;
async function save(job,name,data){const r=await fetch(`/capture/${job}/${name}`,{method:'POST',body:data});if(!r.ok)throw Error(`${name}: ${r.status}`)}
async function ready(){if(loaded)return;stage.src='/opening.html?capture&size=1920x1080';await new Promise(r=>stage.onload=r);for(let i=0;!stage.contentWindow.__papercraft?.ready;i++){if(stage.contentWindow.filmError)throw Error(stage.contentWindow.filmError);if(i>1200)throw Error('Build timeout');await new Promise(r=>setTimeout(r,50))}loaded=true;}
async function capture(motion){
 document.querySelectorAll('button').forEach(b=>b.disabled=true);const startedAt=new Date().toISOString(),job=motion?'opening':'opening-stills';
 try{status.textContent='Đang dựng phim…';await ready();const w=stage.contentWindow,c=w.__papercraft,f=w.openingFilm,records=[],errors=[];
 w.addEventListener('error',e=>errors.push(e.message));
 const times=motion?Array.from({length:f.meta.frames},(_,i)=>i/30):[...f.shots.map(s=>(s.start+s.end)/2),(f.shots[0].start+f.shots[0].end)/2];
 c.restart();c.step(0,30);
 for(let i=0;i<times.length;i++){
  if(!motion){c.restart();c.step(times[i],30)}else if(i>0)c.step(1/30,30);
  const data=await new Promise(r=>w.document.querySelector('canvas').toBlob(r,'image/png'));await save(job,`${String(i).padStart(4,'0')}.png`,data);
  if(!motion||i%30===0||i===times.length-1)records.push({frame:i,time:times[i],diagnostics:f.diagnostics()});
  status.textContent=`${job}: ${i+1}/${times.length}`;
 }
 await save(job,'report.json',JSON.stringify({job,startedAt,completedAt:new Date().toISOString(),size:[1920,1080],frameCount:times.length,records,errors,buildMs:c.buildMs,shots:f.shots},null,2));status.textContent=`Hoàn tất ${job}: ${times.length} ảnh · ${errors.length} lỗi trang`;
 }catch(e){status.textContent=`LỖI: ${e.stack}`}finally{document.querySelectorAll('button').forEach(b=>b.disabled=false)}
}
document.querySelector('#stills').onclick=()=>capture(false);document.querySelector('#film').onclick=()=>capture(true);
