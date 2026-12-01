import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('..',import.meta.url));
const {makeFeature}=await import(pathToFileURL(path.join(root,'src/feature-timeline.js')));
const {makeTimeline}=await import(pathToFileURL(path.join(root,'src/opening-timeline.js')));
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const meta=read('feature/timeline.json'),openingMeta=read('opening/timeline.json');
const feature=makeFeature(meta),opening=makeTimeline(openingMeta);
const existing=meta.segments.find(s=>s.kind==='existing');
const shotKey=f=>f>=existing.startFrame&&f<existing.startFrame+existing.frames?'opening-'+opening.at((f-existing.startFrame)/30).shot:'feature-'+feature.at(f/30).id;
const shots=[];
for(let f=0;f<meta.frames;f++){
 const key=shotKey(f);let s=shots.at(-1);
 if(s?.key!==key){
  const reused=key.startsWith('opening-');
  const state=reused?opening.shots[opening.at((f-existing.startFrame)/30).shot]:feature.at(f/30);
  s={number:shots.length+1,key,chapter:reused?1:state.chapter,source:reused?'opening/final.mp4':'feature.html',startFrame:f,endFrame:f+1,label:reused?state.label:state.title?meta.chapters[state.chapter-1].title:state.note?.[0]||state.layout,paragraph:reused?openingMeta.cues[state.id].paragraph:state.paragraph??null,layout:reused?'opening':state.layout,set:reused?'workshop':state.set??'title',action:reused?'opening choreography':state.title?'title':state.action};
  shots.push(s);
 }else s.endFrame=f+1;
}
const tc=f=>`${String(Math.floor(f/108000)).padStart(2,'0')}:${String(Math.floor(f/1800)%60).padStart(2,'0')}:${String(Math.floor(f/30)%60).padStart(2,'0')}:${String(f%30).padStart(2,'0')}`;
for(const s of shots){
 if(s.number===137){s.source='feature-patch.html';s.correction='Held-goods board lowered below faces; frames 28230–28571, same camera and narration.';}
 s.frames=s.endFrame-s.startFrame;s.start=s.startFrame/30;s.end=s.endFrame/30;s.duration=s.frames/30;s.in=tc(s.startFrame);s.out=tc(s.endFrame);s.reviewFrame=Math.floor((s.startFrame+s.endFrame-1)/2);s.keyframe=`final-keyframes/${String(s.number).padStart(3,'0')}.jpg`;
 s.narration=meta.cues.filter(q=>q.start<s.end&&q.end>s.start).map(q=>q.text).join(' ');
 const camera=f=>s.source==='opening/final.mp4'?opening.at((f-existing.startFrame)/30).camera:feature.at(f/30).camera;
 s.cameraStart=camera(s.startFrame);s.cameraEnd=camera(s.endFrame-1);
}
const manifest={title:meta.title,fps:30,frames:meta.frames,duration:meta.duration,sourceSha256:meta.sourceSha256,shotCount:shots.length,featurePlanShotCount:feature.shots.length,reusedOpeningShots:shots.filter(s=>s.source==='opening/final.mp4').length,frameRanges:'start inclusive, end exclusive; timecodes HH:MM:SS:FF at 30fps',shots};
const out=path.join(root,'feature');fs.writeFileSync(path.join(out,'storyboard-final.json'),JSON.stringify(manifest,null,2)+'\n');
const cols=['number','chapter','in','out','frames','source','set','layout','action','paragraph','narration','keyframe'];
const esc=x=>'"'+String(x??'').replaceAll('"','""')+'"';
fs.writeFileSync(path.join(out,'storyboard.csv'),'\ufeff'+cols.join(',')+'\n'+shots.map(s=>cols.map(k=>esc(s[k])).join(',')).join('\n')+'\n');
const html=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
fs.writeFileSync(path.join(out,'storyboard.html'),`<!doctype html><html lang="vi"><meta charset="utf-8"><title>Chỗ trống trên chuyền — Storyboard</title><style>body{max-width:1200px;margin:40px auto;padding:0 24px;background:#f3eee1;color:#243f3b;font:17px/1.6 system-ui}h1,h2{font-family:Georgia,serif}nav{display:flex;flex-wrap:wrap;gap:16px}section{margin-top:54px}article{border-top:1px solid #a5ada2;padding:24px 0;display:grid;grid-template-columns:320px 1fr;gap:24px}img{width:100%;display:block}small{color:#58635b}a{color:#285e68}@media(max-width:700px){article{display:block}img{max-width:500px}}</style><h1>Chỗ trống trên chuyền</h1><p>Storyboard theo bản dựng: ${shots.length} shot · 10 chương · 35:37.300 · 1920×1080 / 30 FPS.</p><p>Giữ nguyên 206 đoạn lời kể. Bao gồm 15 shot đoạn mở đầu đã dựng; không đếm lại các shot kế hoạch bị thay thế. Mốc out là khung đầu tiên của shot kế tiếp.</p><nav>${meta.chapters.map(c=>`<a href="#c${c.id}">${c.id}. ${html(c.title)}</a>`).join('')}</nav>${meta.chapters.map(c=>`<section id="c${c.id}"><h2>${c.id}. ${html(c.title)}</h2><p>${tc(Math.round(c.start*30))} – ${tc(Math.round(c.end*30))}</p>${shots.filter(s=>s.chapter===c.id).map(s=>`<article><a href="${s.keyframe}"><img src="${s.keyframe}" alt="Shot ${s.number}" loading="lazy"></a><div><strong>${String(s.number).padStart(3,'0')} · ${html(s.label)}</strong><br><small>${s.in} – ${s.out} · ${s.duration.toFixed(3)} giây · ${html(s.set)} / ${html(s.action)}</small><p>${html(s.narration||'Thẻ chương / khoảng nghỉ chủ đích.')}</p></div></article>`).join('')}</section>`).join('')}<p>Ảnh trích từ chính MP4 theo midpoint của từng shot. Đây là bản dựng thử có lời kể, sử dụng cử chỉ chung; chưa phải diễn xuất hoạt hình hoàn thiện.</p></html>`);
console.log(JSON.stringify({shots:shots.length,reused:manifest.reusedOpeningShots,chapters:meta.chapters.map(c=>({id:c.id,shots:shots.filter(s=>s.chapter===c.id).length}))}));
