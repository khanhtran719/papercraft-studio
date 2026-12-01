// Composed sparse cues, rendered with the existing Papercraft felt-piano instrument.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {synthFeltPiano} from '../vendor/papercraft/lib/paper-music.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const meta=JSON.parse(fs.readFileSync(path.join(root,'feature/timeline.json'))),sr=48000;
const cache=new Map(),chords=[[50,57,60,64],[46,53,57,62],[48,55,60,64],[45,52,57,60],[43,50,57,62],[46,53,60,65],[48,55,59,64],[50,57,62,65]];
const melody=[62,60,57,60,65,64,62,57,60,57,55,57,62,60,57,50];
for(const c of meta.chapters){
 const n=Math.round(c.duration*sr),out=new Float32Array(n*2);
 function note(at,midi,gain,pan){
  if(!cache.has(midi))cache.set(midi,synthFeltPiano(midi,20261201,sr,{duration:4.8,warmth:1.2}));
  const data=cache.get(midi);for(const [delay,level]of [[0,1],[.21,.15],[.43,.08]]){
   const start=Math.round((at+delay)*sr),l=Math.sqrt((1-pan)/2)*gain*level,r=Math.sqrt((1+pan)/2)*gain*level;
   for(let j=0;j<data.length&&j+start<n;j++){out[(j+start)*2]+=data[j]*l;out[(j+start)*2+1]+=data[j]*r}
  }
 }
 for(let bar=0,at=1.1;at<c.duration;bar++,at+=6.4){
  const chord=chords[(bar+c.id)%chords.length],cycle=Math.floor(bar/8);
  // Silence is written into the score: every fourth bar breathes.
  if(bar%4===3)continue;
  const gain=c.id===5||c.id===6?.031:.041;
  note(at,chord[0],gain,-.2);note(at+.7,chord[1],gain*.62,-.38);note(at+1.6,chord[2],gain*.55,.2);
  if(cycle%3!==2)note(at+2.5,chord[3],gain*.48,.4);
  if(bar%2===0)note(at+3.4,melody[bar%16],gain*.7,.1);
 }
 const pcm=Buffer.alloc(n*4+44);pcm.write('RIFF');pcm.writeUInt32LE(n*4+36,4);pcm.write('WAVEfmt ',8);pcm.writeUInt32LE(16,16);pcm.writeUInt16LE(1,20);pcm.writeUInt16LE(2,22);pcm.writeUInt32LE(sr,24);pcm.writeUInt32LE(sr*4,28);pcm.writeUInt16LE(4,32);pcm.writeUInt16LE(16,34);pcm.write('data',36);pcm.writeUInt32LE(n*4,40);
 for(let i=0;i<n;i++){const envelope=Math.min(1,i/sr/1.2,(n-i)/sr/2.2);for(let ch=0;ch<2;ch++)pcm.writeInt16LE(Math.round(Math.max(-.99,Math.min(.99,out[2*i+ch]*envelope))*32767),44+(2*i+ch)*2)}
 fs.writeFileSync(path.join(root,`feature/audio/chapter-${String(c.id).padStart(2,'0')}-music.wav`),pcm);console.log('SCORE chapter '+c.id+' complete');
}
