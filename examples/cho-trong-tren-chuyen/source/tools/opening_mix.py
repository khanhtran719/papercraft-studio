"""Original, seeded workshop Foley and a restrained score under cached narration."""
from pathlib import Path
import json, math, wave, subprocess
import numpy as np
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'opening';WORK=ROOT.parents[1]/'work/opening'
meta=json.loads((OUT/'timeline.json').read_text());SR=48000;N=round(meta['duration']*SR)
t=np.arange(N,dtype=np.float64)/SR;rng=np.random.default_rng(20261201)
def write(path,data):
    data=np.asarray(data);channels=1 if data.ndim==1 else data.shape[1]
    with wave.open(str(path),'wb') as w:w.setnchannels(channels);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(data,-.999,.999)*32767).astype('<i2').tobytes())
def pan(mono,p):return mono[:,None]*np.array([math.sqrt((1-p)/2),math.sqrt((1+p)/2)])[None,:]
def fade(x,start,end):return np.clip((x-start)/max(.01,end-start),0,1)
def smoothstep(x):return x*x*(3-2*x)
amb=np.zeros((N,2),np.float64);music=amb.copy()
air=rng.normal(0,1,N);air=np.convolve(air,np.ones(25)/25,'same')*.005
amb+=pan(air,-.1)
stop=meta['cues'][7]['start']+1.15;moveEnd=meta['cues'][8]['start']-.15
for i,p in enumerate([-.8,-.5,-.15,.2,.55,.8]):
    f=4.14*(1+i*.018);phase=t+i*.21
    gate=.75+.25*np.sin(t*.52+i)**2
    if i==1:gate*=1-smoothstep(fade(t,stop-.14,stop))
    if i==4:phase=np.maximum(0,t-moveEnd)*.53;gate*=smoothstep(fade(t,moveEnd,moveEnd+.24))
    # Short filtered contacts plus motor fundamentals; no sampled/copyright audio.
    cycle=np.mod(phase*f,1);contact=np.exp(-cycle*65)
    machine=(np.sin(2*np.pi*(79+i*3)*t)*.0022+np.sin(2*np.pi*(158+i*6)*t)*.0012+contact*(rng.normal(0,.016,N)+np.sin(2*np.pi*740*t)*.012))*gate
    amb+=pan(machine,p)
for at in [6.2,12.9,25.0,28.7,31.6,55.3,57.3]:
    a=int(at*SR);length=int(.55*SR);x=np.arange(length)/SR
    rub=rng.normal(0,.012,length)*np.sin(np.pi*x/.55)**2
    rub=np.convolve(rub,np.ones(8)/8,'same');amb[a:a+length]+=pan(rub,-.3)
for at in [26.45,27.65,28.6]:
    a=int(at*SR);length=int(.12*SR);x=np.arange(length)/SR
    tap=(np.sin(2*np.pi*130*x)*.025+rng.normal(0,.007,length))*np.exp(-x*35);amb[a:a+length]+=pan(tap,-.4)
# A slow original four-chord motif, entering after the initial workshop sound.
chords=[[50,57,60,64],[53,60,64,69],[48,55,62,67],[43,50,58,64]]
for bar,at in enumerate(np.arange(3,meta['duration'],7.2)):
    for j,note in enumerate(chords[bar%4]):
        start=at+j*.36;length=min(int(6.5*SR),N-int(start*SR))
        if length<=0:continue
        x=np.arange(length)/SR;freq=440*2**((note-69)/12)
        envelope=(1-np.exp(-x*3))*np.exp(-x*.7)*np.clip((6.5-x)/.7,0,1)
        tone=(np.sin(2*np.pi*freq*x)+.18*np.sin(2*np.pi*2*freq*x))*.009*envelope
        a=int(start*SR);music[a:a+length]+=pan(tone,(j-1.5)*.3)
speech=np.zeros(N)
for cue in meta['cues']:
    speech=np.maximum(speech,smoothstep(fade(t,cue['start']-.15,cue['start']))*(1-smoothstep(fade(t,cue['end'],cue['end']+.25))))
duck=1-.35*speech;envelope=smoothstep(fade(t,0,.8))*(1-smoothstep(fade(t,meta['duration']-1.5,meta['duration'])))
amb*=7.5*duck[:,None]*envelope[:,None];music*=9*duck[:,None]*envelope[:,None]
write(OUT/'audio/workshop.wav',amb);write(OUT/'audio/music.wav',music)
subprocess.run(['/opt/homebrew/bin/ffmpeg','-v','error','-y','-i',str(OUT/'audio/narration.wav'),'-af','loudnorm=I=-18:TP=-2:LRA=7','-ar',str(SR),'-ac','1',str(WORK/'voice-normalized.wav')],check=True)
with wave.open(str(WORK/'voice-normalized.wav')) as w:voice=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(float)/32768
voice=np.pad(voice,(0,max(0,N-len(voice))))[:N];mix=voice[:,None]+amb+music
peak=float(np.max(np.abs(mix)));gain=min(1,10**(-1.5/20)/max(peak,1e-9));mix*=gain
write(OUT/'audio/mix.wav',mix)
report={'sampleRate':SR,'samples':N,'duration':N/SR,'seed':20261201,'peakDbfs':20*math.log10(float(np.max(np.abs(mix)))),'mixGain':gain,'voiceRmsDbfs':20*math.log10(float(np.sqrt(np.mean(voice**2)))),'ambienceRmsDbfs':20*math.log10(float(np.sqrt(np.mean(amb**2)))),'musicRmsDbfs':20*math.log10(float(np.sqrt(np.mean(music**2)))),'voiceContent':'15 verbatim sentence cues','ambience':'Original synthetic machines, room air, cloth and chair/foot contacts','music':'Original sparse four-chord motif','listeningApproval':False}
(OUT/'audio/mix-report.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
