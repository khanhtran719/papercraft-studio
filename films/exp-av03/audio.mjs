// Film-local foley repair. Pinned Papercraft synthesis; no new audio engine.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {synthStep,synthFlap,flapParams,FLAP_PRESETS,hashSeed,noiseGen} from '../../vendor/papercraft/skills/papercraft/assets/lib/paper-sound.js';
const SR=48000;
const kinds=new Set(['clover-step','tortoise-step','leaf-rustle','leaf-bite','lettuce-crunch','foot-touch','cup-soft-contact','stool-lift','stool-set','shuffle-stop','basket-set','ear-fold','cup-set','plate-set','jug-set','cloth-set']);
export function selectEvents(events){
 const clover=events.filter(e=>e.kind==='clover-step');let lastTortoise=-Infinity;
 return [...events].sort((a,b)=>a.t-b.t).filter(e=>{
  if(e.kind!=='tortoise-step')return true;
  if(e.t-lastTortoise<1.05 || clover.some(c=>Math.abs(c.t-e.t)<.22))return false;
  lastTortoise=e.t;return true;
 });
}
export function renderSound({seconds,events}){
 if(!Number.isFinite(seconds)||seconds<=0||seconds>65)throw new Error('invalid duration');
 if(!Array.isArray(events)||events.some(e=>!Number.isFinite(e.t)||e.t<0||e.t>=seconds||!kinds.has(e.kind)))throw new Error('invalid event');
 const n=Math.round(seconds*SR),sfx=new Float32Array(n*2),ambience=new Float32Array(n*2),selected=selectEvents(events),cues=[];
 const place=(buf,start,gain,pan)=>{
  const at=Math.round(start*SR),l=Math.cos((pan+1)*Math.PI/4),r=Math.sin((pan+1)*Math.PI/4);
  for(let j=0;j<buf.length&&at+j<n;j++){
   const fade=Math.min(1,j/(.006*SR),(buf.length-1-j)/(.008*SR));
   sfx[(at+j)*2]+=buf[j]*gain*l*Math.max(0,fade);
   sfx[(at+j)*2+1]+=buf[j]*gain*r*Math.max(0,fade);
  }
 };
 for(const [i,e] of selected.entries()){
  const seed=hashSeed('AV03-soft-foley-r2',e.id),step=e.kind.endsWith('step'),touch=e.kind==='foot-touch';
  if(step||touch){
   const {buf,level}=synthStep({surface:'grass',foot:i%2,seed,sr:SR});
   // Foreground Clover, quiet secondary crawl, almost inaudible gentle touch.
   const gain=level*(touch?.35:e.kind==='clover-step'?2:.65);
   place(buf,e.t,gain,e.kind==='clover-step'?-.18:.16);
   cues.push({...e,texture:touch?'gentle-contact':'grass-scuff',gain});
  }else{
   const count=e.kind==='lettuce-crunch'?3:e.kind==='leaf-rustle'?2:1;
   for(let j=0;j<count;j++){
    const size=.12,p=flapParams({size,up:false,seed:seed+j},FLAP_PRESETS.soft);
    const buf=synthFlap({size,up:false,pitch:p.pitch*.86,dur:p.dur,seed:p.synthSeed,air:.3,sr:SR},FLAP_PRESETS.soft);
    place(buf,e.t+j*.028,p.level*(j===0?1.3:.38),.15);
   }
   cues.push({...e,texture:'fine-paper-leaf',grains:count});
  }
 }
 for(let c=0;c<2;c++){
  const rnd=noiseGen(hashSeed('EXP-AV03-breeze',c));let slow=0,dc=0;
  for(let i=0;i<n;i++){
   slow+=.026*(rnd()-slow);dc+=.0005*(slow-dc);
   ambience[i*2+c]=(slow-dc)*.004*Math.max(0,Math.min(1,i/SR,(n-1-i)/SR));
  }
 }
 return {sfx,ambience,cues};
}
function pcm(a){
 const b=Buffer.alloc(a.length*2);
 for(let i=0;i<a.length;i++){
  if(!Number.isFinite(a[i])||Math.abs(a[i])>=1)throw new Error('invalid/clipped PCM');
  b.writeInt16LE(Math.round(a[i]*32767),i*2);
 }
 return b;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [specPath,outDir]=process.argv.slice(2),sound=renderSound(JSON.parse(fs.readFileSync(specPath,'utf8')));
 for(const name of ['sfx','ambience'])fs.writeFileSync(outDir+'/'+name+'.pcm',pcm(sound[name]),{flag:'wx'});
 fs.writeFileSync(outDir+'/cues.json',JSON.stringify({cues:sound.cues,normalization:'NONE',music:'NONE',narration:'NONE'},null,2),{flag:'wx'});
}
