// Film-local event orchestration; synthesis is pinned Papercraft, no samples/provider.
import fs from 'node:fs';
import {synthFlap,flapParams,synthStep,hashSeed,noiseGen,FLAP_PRESETS} from '../../vendor/papercraft/skills/papercraft/assets/lib/paper-sound.js';
const [specPath,outDir]=process.argv.slice(2);
const {seconds,events}=JSON.parse(fs.readFileSync(specPath,'utf8'));
const sr=48000,n=Math.round(seconds*sr),sfx=new Float32Array(n*2),amb=new Float32Array(n*2);
for(const [i,ev] of events.entries()){
 const t=ev.t,seed=hashSeed('EXP-AV01',ev.id||i),step=/step|shuffle|foot/.test(ev.kind);
 let buf,level;
 if(step)({buf,level}=synthStep({surface:'grass',foot:i%2,seed,sr}));
 else{
  const size=/cloth|basket/.test(ev.kind)?.65:.25;
  const p=flapParams({size,up:false,seed},FLAP_PRESETS.soft);
  buf=synthFlap({size,up:false,pitch:p.pitch,dur:p.dur,seed:p.synthSeed,air:0,sr},FLAP_PRESETS.soft);level=p.level;
 }
 const start=Math.round(t*sr),pan=Math.max(-.4,Math.min(.4,ev.pan||0));
 const left=Math.cos((pan+1)*Math.PI/4),right=Math.sin((pan+1)*Math.PI/4);
 for(let j=0;j<buf.length&&start+j<n;j++)if(start+j>=0){
  sfx[(start+j)*2]+=buf[j]*level*left;
  sfx[(start+j)*2+1]+=buf[j]*level*right;
 }
}
// Barely audible breeze: seeded independent channels, low-pass, no repeating hiss bursts.
for(let c=0;c<2;c++){
 const rnd=noiseGen(hashSeed('EXP-AV01-breeze',c));let slow=0,dc=0;
 for(let i=0;i<n;i++){
  slow+=.026*(rnd()-slow);dc+=.0005*(slow-dc);
  const fade=Math.min(1,i/sr,(n-1-i)/sr);
  amb[i*2+c]=(slow-dc)*.0018*Math.max(0,fade);
 }
}
function pcm(a){const b=Buffer.alloc(a.length*2);for(let i=0;i<a.length;i++)b.writeInt16LE(Math.round(Math.max(-1,Math.min(1,a[i]))*32767),i*2);return b;}
fs.writeFileSync(outDir+'/sfx.pcm',pcm(sfx),{flag:'wx'});
fs.writeFileSync(outDir+'/ambience.pcm',pcm(amb),{flag:'wx'});
