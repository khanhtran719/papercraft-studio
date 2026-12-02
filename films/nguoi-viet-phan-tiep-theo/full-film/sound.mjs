// Original score/foley using MIT Papercraft synthesis. No downloads or provider calls.
import fs from 'node:fs';
import path from 'node:path';
import {synthFeltPiano} from '../../../vendor/papercraft/skills/papercraft/assets/lib/paper-music.js';
import {synthFlap,synthStep,noiseGen,encodeWav16} from '../../../vendor/papercraft/skills/papercraft/assets/lib/paper-sound.js';
const out=process.argv[2];if(!out)throw new Error('explicit prepared output required');
const full=JSON.parse(fs.readFileSync(new URL('timeline.json',import.meta.url))),tl=JSON.parse(fs.readFileSync(path.join(out,'timeline.json')));
const sr=48000,N=tl.total_frames*1600,offset=tl.offset_frames/30;
const started=performance.now(),tracks=Object.fromEntries(['music','ambience','sfx'].map(k=>[k,new Float32Array(N)])),events=[];
function place(name,buf,t,g){const start=Math.round((t-offset)*sr);if(start>=N||start+buf.length<=0)return;
 for(let i=Math.max(0,-start);i<buf.length&&start+i<N;i++)tracks[name][start+i]+=buf[i]*g;
 events.push({track:name,time_global:t,gain:g,samples:buf.length});}
const chords=[[48,55,64],[45,52,60],[43,50,59],[41,48,57]];
const noteCache=new Map();
function note(m){if(!noteCache.has(m))noteCache.set(m,synthFeltPiano(m,14140+m,sr,{duration:3.6,warmth:1.5}));return noteCache.get(m);}
for(const [i,s] of full.sequences.entries()){
 if(s.end_frame/30<offset-4||s.start_frame/30>offset+N/sr)continue;
 if(['wrong-hour','missing-promise','reconcile','stale-preview'].includes(s.id))continue; // leave tension in room tone
 const chord=chords[(s.chapter+i)%4];
 for(const [j,m] of chord.entries())place('music',note(m),s.start_frame/30+.5+j*.67,s.chapter===3?.014:.026);
 if(s.end_frame-s.start_frame>900)for(const [j,m] of chord.slice(1).entries())place('music',note(m),s.start_frame/30+18+j*.85,.017);
}
const cue=(u,i=0)=>full.cues.filter(c=>c.source_unit_ids[0]===`u${String(u).padStart(3,'0')}`)[i].start_frame/30;
for(const [u,i,g] of [[4,0,.008],[13,1,.006],[64,0,.006],[65,0,.016],[67,0,.008],[98,0,.009],[102,0,.006]])
 place('sfx',synthFlap({seed:14140+u,size:.2,dur:.17,pitch:.55,sr}),cue(u,i),g);
for(const u of [5,22,49,50,62,76,81,84,97])for(const [j,d] of [1.2,1.48,1.8].entries()){
 const x=synthStep({surface:'wood',foot:j%2,seed:14140+u+j,sr});place('sfx',x.buf,cue(u)+d,.004);
}
// Quiet continuous room/city tone; crossfade environments without restarting at cuts.
const ng=noiseGen(14140);let lp=0,seqIndex=0;
for(let global=0;global<Math.round(offset*sr)+N;global++){
 lp+=.012*(ng()-lp);if(global<offset*sr)continue;
 const i=global-Math.round(offset*sr),f=global/1600;
 while(seqIndex+1<full.sequences.length&&f>=full.sequences[seqIndex].end_frame)seqIndex++;
 const s=full.sequences[seqIndex],gain=s.environment==='rehearsal'?.004:s.environment==='lunch'?.016:s.environment==='center'?.011:.008;
 tracks.ambience[i]=lp*gain;
}
// Procedural plucked strings for the visible guitar; performed on the same absolute clock.
function pluck(midi,seed){const n=Math.round(sr*.85),period=Math.round(sr/(440*2**((midi-69)/12))),buf=new Float32Array(n),ring=new Float32Array(period),r=noiseGen(seed);
 for(let i=0;i<period;i++)ring[i]=r()*.35;
 for(let i=0;i<n;i++){const j=i%period;buf[i]=ring[j]*Math.min(1,i/160)*Math.min(1,(n-i)/1600);ring[j]=.496*(ring[j]+ring[(j+1)%period]);}return buf;}
const play=full.sequences.find(s=>s.id==='play-together'),period=2*Math.PI/5.8;
for(let t=play.start_frame/30+.27,k=0;t<play.end_frame/30-1;t+=period,k++){
 const chord=k<12?[45,52,57,60]:[43,50,55,59];
 for(const [j,m] of chord.entries())place('sfx',pluck(m,14140+k+j),t+j*.018,.048);
 place('sfx',synthStep({surface:'wood',foot:k%2,seed:18000+k,sr}).buf,t+.53,.006);
}
for(const [name,data] of Object.entries(tracks)){
 for(let i=0;i<N;i++)data[i]*=Math.min(1,i/(sr*.4),(N-1-i)/(sr*.8));
 const b={numberOfChannels:2,length:N,sampleRate:sr,getChannelData:()=>data};
 fs.writeFileSync(path.join(out,name+'.wav'),Buffer.from(encodeWav16(b)),{flag:'wx'});
}
fs.writeFileSync(path.join(out,'sound-cues.json'),JSON.stringify({seed:14140,source:'Original film score and synthesized room/foley; Papercraft 0.7.0 MIT primitives',sample_rate:sr,offset_seconds:offset,events,elapsed_seconds:(performance.now()-started)/1000},null,2)+'\n',{flag:'wx'});
console.log('PASS sound:',N,'samples,',events.length,'events');
