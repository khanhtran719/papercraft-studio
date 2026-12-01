const stage=document.querySelector('#stage'),status=document.querySelector('#status');let page='';
const post=async(path,data)=>{const r=await fetch(path,{method:'POST',body:data});const j=await r.json();if(!r.ok)throw Error(`${path}: ${r.status} ${JSON.stringify(j)}`);return j};
async function load(which){if(page===which)return;stage.src=`/${which}.html?capture&size=1920x1080`;await new Promise(r=>stage.onload=r);const w=stage.contentWindow;for(let i=0;!w.__papercraft?.ready;i++){if(w.filmError)throw Error(w.filmError);if(i>1800)throw Error('Build timeout');await new Promise(r=>setTimeout(r,40))}page=which;}
const composite=document.createElement('canvas');composite.width=1920;composite.height=1080;const cx=composite.getContext('2d');
async function frame(w,type='image/jpeg'){const raw=w.document.querySelector('canvas');if(w.featureFilm){cx.drawImage(raw,0,0,1920,1080);w.featureFilm.overlay(cx,1920,1080);return new Promise(r=>composite.toBlob(r,type,.96))}return new Promise(r=>raw.toBlob(r,type,.96))}
async function run(mode){
 document.querySelectorAll('button').forEach(b=>b.disabled=true);const startedAt=new Date().toISOString();
 try{status.textContent='Đang dựng tài sản…';await load(mode==='benchmark'?'opening':'feature');const w=stage.contentWindow,c=w.__papercraft;
 if(mode==='stills'){
  const digest=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await b.arrayBuffer()))).map(n=>n.toString(16).padStart(2,'0')).join('');
  const records=[];for(const [i,s]of w.featureFilm.keyframes.entries()){w.featureFilm.setOffset(s.time);c.restart();c.step(0,30);const blob=await frame(w,'image/png');await post(`/film/still/${String(i).padStart(3,'0')}`,blob);records.push({...s,index:i,sha256:await digest(blob),diagnostics:w.featureFilm.diagnostics()});status.textContent=`Keyframe ${i+1}/${w.featureFilm.keyframes.length}`}
  const replay=[];for(const i of [records.length-1,5,32,0,46,65,13]){const s=records[i];w.featureFilm.setOffset(s.time);c.restart();c.step(0,30);const hash=await digest(await frame(w,'image/png'));replay.push({index:i,match:hash===s.sha256,sha256:hash});if(hash!==s.sha256)throw Error('Non-deterministic keyframe '+i)}
  await post('/film/report/stills',JSON.stringify({startedAt,completedAt:new Date().toISOString(),records,replay}));status.textContent=`Hoàn tất ${records.length} keyframes`;return;
 }
 const list=mode==='benchmark'?[{id:'benchmark',frames:150,startFrame:0,kind:'render'}]:w.featureFilm.meta.segments.filter(s=>s.kind==='render');
 const already=(await(await fetch('/film/status')).json()).complete;const reports=[];
 for(let n=0;n<list.length;n++){
  const s=list[n];if(already.includes(s.id))continue;
  if(mode!=='benchmark')w.featureFilm.setOffset(s.startFrame/30);c.restart();c.step(0,30);await post(`/film/${s.id}/start`,'{}');const records=[];
  for(let i=0;i<s.frames;i++){
   if(i)c.step(1/30,30);await post(`/film/${s.id}/frame/${String(i).padStart(5,'0')}`,await frame(w));
   if(i%150===0||i===s.frames-1)records.push({frame:i,globalFrame:s.startFrame+i,diagnostics:mode==='benchmark'?w.openingFilm.diagnostics():w.featureFilm.diagnostics()});
   status.textContent=`${s.id} · đoạn ${n+1}/${list.length} · khung ${i+1}/${s.frames}`;
  }
  const receipt=await post(`/film/${s.id}/finish`,'{}');reports.push({id:s.id,receipt,records});
  await post(`/film/report/${mode==='benchmark'?'benchmark':'full'}`,JSON.stringify({startedAt,updatedAt:new Date().toISOString(),reports,skipped:already}));
 }
 status.textContent=`Hoàn tất ${mode}: ${list.length} đoạn`;
 }catch(e){status.textContent=`LỖI: ${e.stack}`}finally{document.querySelectorAll('button').forEach(b=>b.disabled=false)}
}
document.querySelector('#benchmark').onclick=()=>run('benchmark');document.querySelector('#stills').onclick=()=>run('stills');document.querySelector('#full').onclick=()=>run('full');
