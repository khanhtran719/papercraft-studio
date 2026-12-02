// Original sparse score and store ambience; synthesis from pinned Papercraft, no licensed recordings.
import fs from 'node:fs';
import {deliveryFrame} from './motion.mjs';
import {synthFeltPiano} from '../../../vendor/papercraft/skills/papercraft/assets/lib/paper-music.js';
import {synthFlap,synthStep,noiseGen,encodeWav16} from '../../../vendor/papercraft/skills/papercraft/assets/lib/paper-sound.js';
const P=new URL('./',import.meta.url),tl=JSON.parse(fs.readFileSync(new URL('timeline.json',P))),sr=48000,N=tl.total_frames*1600;
const start=performance.now(),music=new Float32Array(N),sfx=new Float32Array(N),ambience=new Float32Array(N),events=[];
function place(track,buf,time,gain){const pos=Math.round(deliveryFrame(time*30,tl)/30*sr);for(let i=0;i<buf.length&&pos+i<N;i++)if(pos+i>=0)track[pos+i]+=buf[i]*gain;}
const phrases=[[0,[55,62,67]],[10,[52,59,64]],[22,[53,60,65]],[35,[55,62,69]],[44,[55,62,67]],[57,[52,59,65]],[69,[50,57,64]]];
for(const [t,notes] of phrases)notes.forEach((n,j)=>{place(music,synthFeltPiano(n,1807+j+Math.round(t),sr,{duration:4.2,warmth:1.3}),t+j*.8,.045);events.push({kind:'felt-piano',time:t+j*.8,midi:n,gain:.045});});
for(const [t,gain] of [[28.3,.026],[29.7,.020],[35.7,.024],[36.05,.014],[45.5,.012]]){place(sfx,synthFlap({seed:Math.round(t*100),size:.35,dur:.2,pitch:.6,sr}),t,gain);events.push({kind:'paper-contact',time:t,gain});}
for(const [a,b] of [[26.4,29.2],[30.2,34],[39,47],[51.4,59]])for(let t=a;t<b;t+=.55){place(sfx,synthStep({surface:'wood',seed:Math.round(t*100),sr}),t,.012);events.push({kind:'footstep',time:t,gain:.012});}
// Quiet continuous refrigeration and distant traffic, with no narration masking bursts.
const noise=noiseGen(1807);let lp=0;
for(let i=0;i<N;i++){const t=i/sr;lp+=.012*(noise()-lp);const env=Math.min(1,t/2,(N-i)/(sr*2));ambience[i]=env*(lp*.017+Math.sin(2*Math.PI*100*t)*.0015+Math.sin(2*Math.PI*151*t)*.0008);}
// A soft phone vibration under the narrator, and doorway chime when customer leaves.
for(const t of [50.8,51.1]){const buf=new Float32Array(sr*.16);for(let i=0;i<buf.length;i++)buf[i]=Math.sin(i/sr*2*Math.PI*160)*Math.sin(i/buf.length*Math.PI)**2*.014;place(sfx,buf,t,1);events.push({kind:'phone',time:t});}
for(const [t,n] of [[55.7,79],[55.9,76]])place(sfx,synthFeltPiano(n,1850,sr,{duration:1.3}),t,.015);
function wav(name,data){const stereo=[data,data];const b={numberOfChannels:2,length:N,sampleRate:sr,getChannelData:c=>stereo[c]};fs.writeFileSync(new URL('media/'+name+'.wav',P),Buffer.from(encodeWav16(b)));}
wav('music',music);wav('sfx',sfx);wav('ambience',ambience);
fs.writeFileSync(new URL('sound-cues.json',P),JSON.stringify({source:'Original score and ambience; Papercraft 0.7.0 MIT synth primitives',seed:1807,sample_rate:sr,events:events.map(e=>({...e,authored_time:e.time,time:deliveryFrame(e.time*30,tl)/30})),elapsed_seconds:(performance.now()-start)/1000},null,2)+'\n');
