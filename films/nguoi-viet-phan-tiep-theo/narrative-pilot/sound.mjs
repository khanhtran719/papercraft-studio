import fs from 'node:fs';
import {synthFeltPiano} from '../../../vendor/papercraft/skills/papercraft/assets/lib/paper-music.js';
import {synthFlap,noiseGen,encodeWav16} from '../../../vendor/papercraft/skills/papercraft/assets/lib/paper-sound.js';
const P=new URL('./',import.meta.url),O=new URL('../media/narrative-r1/',P),tl=JSON.parse(fs.readFileSync(new URL('timeline.json',P))),sr=48000,N=tl.total_frames*1600,A=tl.action_frames;
const start=performance.now(),music=new Float32Array(N),sfx=new Float32Array(N),ambience=new Float32Array(N),events=[];
function place(track,buf,t,g){const n=Math.round(t*sr);for(let i=0;i<buf.length&&n+i<N;i++)if(n+i>=0)track[n+i]+=buf[i]*g;}
const phrases=[[.5,[52,59,64]],[A.hold_start/30,[50,57]],[A.trace_start/30,[53,60,65]],[A.explain_start/30,[55,62,67]]];
for(const [t,notes] of phrases)notes.forEach((m,j)=>{place(music,synthFeltPiano(m,1414+Math.round(t)+j,sr,{duration:4.2,warmth:1.4}),t+j*.65,.034);events.push({kind:'felt-piano',time:t+j*.65,midi:m,gain:.034});});
for(const [name,g] of [['hold_start',.020],['withdraw_start',.009],['docs_start',.008]]){const t=A[name]/30;place(sfx,synthFlap({seed:1414+A[name],size:.25,dur:.18,pitch:.55,sr}),t,g);events.push({kind:'paper-desk-contact',action:name,time:t,gain:g});}
// Office room tone and distant city rumble; no store refrigerator/chime carried over.
const noise=noiseGen(1414);let lp=0;
for(let i=0;i<N;i++){const t=i/sr,fade=Math.min(1,t/1.3,(N-i)/(sr*1.5));lp+=.01*(noise()-lp);ambience[i]=fade*(lp*.012+Math.sin(2*Math.PI*120*t)*.00055);music[i]*=Math.min(1,(N-i)/(sr*2));}
// Quiet short keyboard taps only while An traces a test point, never an idle loop.
for(const delta of [.3,.48,.9]){const t=A.explain_key/30+delta,buf=new Float32Array(2200),ng=noiseGen(1414+Math.round(delta*100));for(let i=0;i<buf.length;i++)buf[i]=ng()*Math.sin(i/buf.length*Math.PI)*Math.exp(-i/400)*.008;place(sfx,buf,t,1);events.push({kind:'keyboard-tap',time:t});}
for(const [name,data] of [['music',music],['sfx',sfx],['ambience',ambience]]){const b={numberOfChannels:2,length:N,sampleRate:sr,getChannelData:c=>data};fs.writeFileSync(new URL(name+'.wav',O),Buffer.from(encodeWav16(b)),{flag:'wx'});}
fs.writeFileSync(new URL('sound-cues.json',O),JSON.stringify({source:'Original office score/foley from Papercraft 0.7.0 MIT synth primitives',seed:1414,sample_rate:sr,events,elapsed_seconds:(performance.now()-start)/1000},null,2)+'\n',{flag:'wx'});
console.log('PASS deterministic office stems',N,'samples');
