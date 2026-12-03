import fs from 'node:fs';
import {synthFeltPiano} from '../../../vendor/papercraft/skills/papercraft/assets/lib/paper-music.js';
import {synthFlap,synthStep,noiseGen,encodeWav16} from '../../../vendor/papercraft/skills/papercraft/assets/lib/paper-sound.js';
const P=new URL('./',import.meta.url),O=new URL('../media/pilot-r1/',P),tl=JSON.parse(fs.readFileSync(new URL('timeline.json',P))),sr=48000,N=tl.total_frames*1600,A=tl.action_frames;
const music=new Float32Array(N),sfx=new Float32Array(N),ambience=new Float32Array(N),events=[];
function place(track,buf,time,gain){const n=Math.round(time*sr);for(let i=0;i<buf.length&&n+i<N;i++)if(n+i>=0)track[n+i]+=buf[i]*gain;}
// Sparse original two-note phrases. Leave the threshold reaction without a musical instruction.
for(const [time,notes] of [[.4,[50,57]],[15.2,[53,60]],[41.1,[52,59]],[59.5,[50,57]]])notes.forEach((m,j)=>{place(music,synthFeltPiano(m,15015+Math.round(time*10)+j,sr,{duration:3.5,warmth:1.5}),time+j*.72,.022);events.push({kind:'original-felt-note',time:time+j*.72,midi:m});});
for(const [name,offset,gain] of [['replace-chair',2.0,.017],['close-door',2.2,.012],['cup',3.6,.012],['test-door',1.1,.01],['move-desk',2.3,.012]]){const time=A[name].start_frame/30+offset;place(sfx,synthFlap({seed:15015+A[name].start_frame,size:.22,dur:.14,pitch:.45,sr}),time,gain);events.push({kind:'paper-object-contact',action:name,time});}
for(let i=0;i<6;i++){const time=A.stairs.start_frame/30+.2+i*.39;place(sfx,synthFlap({seed:15090+i,size:.12,dur:.09,pitch:.25,sr}),time,.009);events.push({kind:'wood-step',time});}
const ng=noiseGen(15015);let lp=0;for(let i=0;i<N;i++){const t=i/sr,fade=Math.min(1,t/1.2,(N-i)/(sr*1.5));lp+=.006*(ng()-lp);ambience[i]=lp*.025*fade;music[i]*=Math.min(1,(N-i)/(sr*1.8));}
// Distant wind/house air, no synthetic intelligible background speech or unlicensed audio.
for(const [name,data] of [['music',music],['sfx',sfx],['ambience',ambience]]){const b={numberOfChannels:2,length:N,sampleRate:sr,getChannelData:()=>data};fs.writeFileSync(new URL(name+'.wav',O),Buffer.from(encodeWav16(b)),{flag:'wx'});}
fs.writeFileSync(new URL('sound-cues.json',O),JSON.stringify({provenance:'Film-original event score using Papercraft0.7.0 MIT synthesis primitives; no sampled media',seed:15015,sample_rate:sr,events,limits:['Background conversation is visually performed; no new dialogue words generated.','Mix requires listening review; metrics do not certify taste.']},null,2)+'\n',{flag:'wx'});console.log('PASS sound stems',N,'samples');
