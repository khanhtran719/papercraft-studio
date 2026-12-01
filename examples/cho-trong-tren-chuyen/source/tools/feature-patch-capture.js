const status=document.querySelector('#status'),stage=document.querySelector('#stage'),button=document.querySelector('#full');
const post=async(path,data)=>{const r=await fetch(path,{method:'POST',body:data});const j=await r.json();if(!r.ok)throw Error(JSON.stringify(j));return j};
button.onclick=async()=>{button.disabled=true;try{
 stage.src='/feature-patch.html?capture&size=1920x1080';await new Promise(r=>stage.onload=r);const w=stage.contentWindow;
 for(let i=0;!w.__papercraft?.ready;i++){if(i>1800)throw Error('Build timeout');await new Promise(r=>setTimeout(r,40))}
 w.featureFilm.setOffset(941);const clock=w.__papercraft;clock.restart();clock.step(0,30);await post('/film/c00-s00/start','{}');
 for(let i=0;i<342;i++){if(i)clock.step(1/30,30);const blob=await new Promise(r=>w.document.querySelector('canvas').toBlob(r,'image/jpeg',.96));await post('/film/c00-s00/frame/'+String(i).padStart(5,'0'),blob);status.textContent=`Cảnh sửa ${i+1}/342`}
 await post('/film/c00-s00/finish','{}');status.textContent='Hoàn tất 342 frame';
 }catch(e){status.textContent='LỖI: '+e.stack}finally{button.disabled=false}};
