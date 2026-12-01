"""Chapter-sized deterministic ambience and narration mix, bounded memory."""
from pathlib import Path
import json,wave,subprocess,math
import numpy as np
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'feature';WORK=ROOT.parents[1]/'work/full-film';SR=48000
FF='/opt/homebrew/bin/ffmpeg';meta=json.loads((OUT/'timeline.json').read_text());story=json.loads((OUT/'storyboard.json').read_text())['paragraphs']
def read(p):
 with wave.open(str(p)) as w:return np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(np.float32).reshape(-1,w.getnchannels())/32768
def write(p,a):
 with wave.open(str(p),'wb') as w:w.setnchannels(a.shape[1]);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(a,-.999,.999)*32767).astype('<i2').tobytes())
def pan(a,p):return a[:,None]*np.array([math.sqrt((1-p)/2),math.sqrt((1+p)/2)],np.float32)
reports=[]
for ch in meta['chapters']:
 cid=ch['id'];n=ch['frames']*1600;t=np.arange(n,dtype=np.float32)/SR;rng=np.random.default_rng(20261201+cid)
 voicePath=WORK/f'normalized-{cid:02}.wav'
 subprocess.run([FF,'-v','error','-y','-i',str(OUT/f'audio/chapter-{cid:02}-voice.wav'),'-af','loudnorm=I=-18:TP=-2:LRA=8','-ar',str(SR),'-ac','1',str(voicePath)],check=True)
 voice=read(voicePath)[:n];voice=np.pad(voice,((0,max(0,n-len(voice))),(0,0)))
 amb=np.zeros((n,2),np.float32);gate=np.zeros(n,np.float32);outside=np.zeros(n,np.float32)
 for p in [p for p in story if p['chapter']==cid]:
  a=max(0,round((p['start']-ch['start'])*SR));b=min(n,round((p['end']-ch['start'])*SR))
  if b<=a:continue
  fade=np.minimum(np.minimum(np.arange(b-a)/SR/.2,np.arange(b-a,0,-1)/SR/.25),1).astype(np.float32)
  workshop=p['set'] in ['workshop','old','rented']
  g=.1 if p.get('night') else 1
  if cid==6 and p['paragraph']<8:g=.12
  if p['layout']=='vacant':g=.3
  if workshop:gate[a:b]=fade*g
  else:outside[a:b]=fade
  # Soft cloth handling at the beginning of inspection or transfer paragraphs.
  if p['layout'] in ['qc','held','sample','receiving','training']:
   length=min(round(.6*SR),n-a);x=np.arange(length)/SR
   rub=np.convolve(rng.normal(0,.025,length),np.ones(14)/14,'same')*np.sin(np.pi*x/.6)**2
   amb[a:a+length]+=pan(rub,-.3)
  if p['layout'] in ['home','dinner','trip']:
   length=min(round(.18*SR),n-a);x=np.arange(length)/SR
   tap=np.sin(2*np.pi*330*x)*.008*np.exp(-x*38);amb[a:a+length]+=pan(tap,.35)
 # Air is deliberately lower than the narrative. No recorded assets or copyrighted samples.
 noise=np.convolve(rng.normal(0,.005,n),np.ones(25)/25,'same').astype(np.float32)
 amb+=pan(noise,-.05)
 for i,p in enumerate([-.7,-.25,.2,.65]):
  cycle=np.mod((t+i*.21)*(4.2+i*.06),1);contact=np.exp(-cycle*65)
  machine=(np.sin(2*np.pi*(79+i*3)*t)*.005+np.sin(2*np.pi*(158+i*6)*t)*.002+contact*(rng.normal(0,.018,n).astype(np.float32)+np.sin(2*np.pi*740*t)*.013))*gate
  amb+=pan(machine,p)
 # A distant, changing exterior bed; no continuous sewing in the meal/trip scenes.
 air=np.sin(2*np.pi*53*t)*.0015*(.65+.35*np.sin(t*.23))*outside;amb+=pan(air,.3)
 speech=np.zeros(n,np.float32)
 for cue in [c for c in meta['cues'] if c['chapter']==cid]:
  a=max(0,round((cue['start']-ch['start']-.1)*SR));b=min(n,round((cue['end']-ch['start']+.2)*SR));speech[a:b]=1
 duck=1-.32*speech;fade=np.minimum(1,np.minimum(t/.8,(ch['duration']-t)/1.5))
 amb*=duck[:,None]*fade[:,None]
 music=read(OUT/f'audio/chapter-{cid:02}-music.wav')[:n];music*=duck[:,None]
 mix=voice+amb+music
 # Preserve the opening's authored mix as well as its existing picture.
 if cid==1:
  opening=read(ROOT/'opening/audio/mix.wav');start=11*SR;mix[start:start+len(opening)]=opening
 peak=float(np.max(np.abs(mix)));gain=min(1,10**(-1.5/20)/max(peak,1e-9));mix*=gain
 write(OUT/f'audio/chapter-{cid:02}-ambience.wav',amb);write(OUT/f'audio/chapter-{cid:02}-mix.wav',mix)
 reports.append({'chapter':cid,'samples':n,'duration':n/SR,'peakDbfs':20*math.log10(float(np.max(np.abs(mix)))),'gain':gain,'voiceRmsDbfs':20*math.log10(float(np.sqrt(np.mean(voice**2)))),'musicRmsDbfs':20*math.log10(float(np.sqrt(np.mean(music**2)))),'ambienceRmsDbfs':20*math.log10(float(np.sqrt(np.mean(amb**2))))})
 (OUT/'audio/mix-report.json').write_text(json.dumps({'sampleRate':SR,'music':'Original sparse score using Papercraft synthFeltPiano, seeded 20261201','ambience':'Original seeded machine, air, cloth and cup synthesis','humanListeningApproval':False,'chapters':reports},indent=2))
 print(f'MIX chapter {cid:02} complete, {n/SR:.3f}s',flush=True)
