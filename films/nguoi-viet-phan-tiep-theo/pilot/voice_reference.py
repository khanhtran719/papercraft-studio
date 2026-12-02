"""FLAGSHIP-014 pilot voice, reusing the validated r5 provider and pause functions.

Reuse: feature_audio.py provider/trim/base tempo; cut2/audio.py pauses/breaths.
No historical module is imported or historical media modified. Network requires
--synthesize. Identity includes text/provider/processing version, never filename.
"""
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlencode
import argparse, hashlib, json, math, re, subprocess, time, wave
import numpy as np
P=Path(__file__).resolve().parent
SR=48000
PROFILE={'provider':'Google Translate trial TTS','endpoint':'https://translate.google.com/translate_tts',
         'client':'tw-ob','language':'vi','base_tempo':.96,'narration_tempo':1.75,
         'dialogue_tempo':1.67,'numeric_tempo':1.60,'version':'garment-cut2-pilot-v1'}
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def save(p,x):p.write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n')
def cache_key(text,profile):return hashlib.sha256(json.dumps({'text':text,'profile':profile},ensure_ascii=False,sort_keys=True).encode()).hexdigest()
def valid_cache(wav,receipt,key):
 try:
  r=json.loads(receipt.read_text())
  if r['key']!=key or r['sha256']!=sha(wav):return False
  with wave.open(str(wav)) as w:return w.getparams()[:3]==(1,2,SR) and w.getnframes()>SR*.15
 except (OSError,ValueError,KeyError,EOFError,wave.Error):return False
def write(p,data):
 with wave.open(str(p),'wb') as w:w.setparams((1,2,SR,0,'NONE','not compressed'));w.writeframes(data)
def pause_after(q,nextq):
 if nextq is None:return .55
 if q['source_unit_id']!=nextq['source_unit_id']:return .64
 return .40 if q['text'].rstrip(' ”’\"\'').endswith(('.', '!', '?', '…')) else .18

def clause_breaths(data,text):
 # Adapted verbatim in algorithm from the pinned reference; quiet intervals only.
 a=np.frombuffer(data,dtype='<i2');block=480;n=len(a)//block
 if n<30:return data,[]
 rms=np.sqrt(np.mean((a[:n*block].reshape(n,block).astype(np.float32)/32768)**2,axis=1))
 quiet=rms<.0018;runs=[];start=None
 for i,value in enumerate(list(quiet)+[False]):
  if value and start is None:start=i
  if not value and start is not None:
   if i-start>=4 and start>18 and i<n-18:runs.append((start*block,i*block))
   start=None
 edits=[];used=set()
 for match in re.finditer(r'[,;:!?…]|\.(?!\d)',text):
  if len(text[:match.start()].split())<4 or len(text[match.end():].split())<4:continue
  choices=[(abs((x+y)/2-len(a)*match.end()/len(text)),j,x,y) for j,(x,y) in enumerate(runs) if j not in used]
  if not choices:continue
  distance,j,x,y=min(choices)
  if distance>min(SR*.6,len(a)*.12):continue
  desired=.40 if match[0] in '.!?…' else .15;extra=max(0,round(desired*SR)-(y-x))
  if extra:edits.append((y,extra,match.start(),desired));used.add(j)
 for at,count,_,_ in sorted(edits,reverse=True):a=np.concatenate([a[:at],np.zeros(count,dtype='<i2'),a[at:]])
 return a.tobytes(),[{'character':p,'added_seconds':n/SR,'minimum_pause':v} for _,n,p,v in edits]

def main():
 ap=argparse.ArgumentParser();ap.add_argument('--synthesize',action='store_true');args=ap.parse_args();begin=time.monotonic();calls=0
 script=json.loads((P/'narration-script.json').read_text());cues=[dict(c) for c in script['cues']]
 assert ' '.join(c['text'] for c in cues)==' '.join((P/'source-excerpt.txt').read_text().split())
 directory=P/'media/reference-voice';directory.mkdir(exist_ok=True,parents=True)
 for cue in cues:
  text=cue['text'];assert len(text)<=185
  key=cache_key(text,PROFILE);wav=directory/(key+'.wav');receipt=wav.with_suffix('.json');raw=wav.with_suffix('.mp3')
  if not valid_cache(wav,receipt,key):
   if not args.synthesize:raise RuntimeError('Missing/invalid voice cache; --synthesize required')
   url=PROFILE['endpoint']+'?'+urlencode({'ie':'UTF-8','client':PROFILE['client'],'tl':PROFILE['language'],'q':text})
   with urlopen(Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=25) as r:
    if r.status!=200 or not r.headers.get('Content-Type','').startswith('audio/'):raise RuntimeError('Provider response is not audio')
    payload=r.read()
   raw.write_bytes(payload);calls+=1
   tempo=PROFILE['dialogue_tempo'] if cue['source_unit_id']=='u066' else PROFILE['narration_tempo']
   trim='silenceremove=start_periods=1:start_duration=0.03:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_duration=0.03:start_threshold=-50dB,areverse'
   result=subprocess.run(['ffmpeg','-v','error','-i',str(raw),'-af',f'{trim},atempo={PROFILE["base_tempo"]},atempo={tempo}','-ar',str(SR),'-ac','1','-f','s16le','pipe:1'],check=True,capture_output=True)
   pcm,breaths=clause_breaths(result.stdout,text);write(wav,pcm)
   save(receipt,{'key':key,'profile':PROFILE,'text':text,'sha256':sha(wav),'raw_sha256':sha(raw),'tempo':tempo,'clause_breaths':breaths})
  with wave.open(str(wav)) as w:cue['samples']=w.getnframes()
  cue.update(audio=str(wav.relative_to(P)),audio_sha256=sha(wav),voice=PROFILE['provider'],cache_key=key)
  print('VOICE',cue['id'],round(cue['samples']/SR,3),flush=True)
 cursor=30
 for i,c in enumerate(cues):
  c['start_frame']=cursor;c['end_frame']=cursor+math.ceil(c['samples']/1600)
  pause=pause_after(c,cues[i+1] if i+1<len(cues) else None)
  if c['id'] in ['v05','v07','v11','v12']:pause=max(pause,.72)
  c['pause_after_frames']=math.ceil(pause*30);cursor=c['end_frame']+c['pause_after_frames']
 total=cursor+36;starts={c['id']:c['start_frame'] for c in cues};ends={c['id']:c['end_frame'] for c in cues}
 bounds=[0]+[starts[v] for v in ['v03','v04','v05','v06','v08','v11','v13']]+[total]
 shots=[{'id':f'n014-mentor-s{i+1:02}','start_frame':a,'end_frame':b} for i,(a,b) in enumerate(zip(bounds,bounds[1:]))]
 action={'reach_start':starts['v04'],'reach_end':starts['v05']+3,'hold_start':starts['v05'],'hold_end':starts['v05']+21,'withdraw_start':starts['v08'],'withdraw_end':ends['v08']+8,'trace_start':starts['v09'],'docs_start':starts['v10'],'awkward_start':starts['v11'],'unfinished_start':starts['v13'],'explain_start':starts['v14']}
 poses=sorted(set([action[k] for k in ['reach_start','reach_end','hold_start','hold_end','withdraw_start','withdraw_end']]+[action['hold_start']+9,action['reach_start']+12,action['withdraw_start']+12]))
 review=sorted(set([0,total-1]+poses+[f for s in shots[1:] for f in [s['start_frame']-1,s['start_frame']]]+[starts['v10']+12,starts['v14']+30]))
 tl={'fps':30,'width':1920,'height':1080,'total_frames':total,'duration_seconds':total/30,'cues':cues,'shots':shots,'action_frames':action,'pose_frames':poses,'review_frames':review,'rounding':'PCM ceil to 1600 samples/frame; meaningful pauses; no target-duration stretch','source_sha256':script['source_sha256']}
 pcm=bytearray(total*1600*2)
 for c in cues:
  with wave.open(str(P/c['audio'])) as w:data=w.readframes(w.getnframes())
  at=c['start_frame']*3200;pcm[at:at+len(data)]=data
 write(P/'media/voice.wav',pcm);save(P/'timeline.json',tl)
 def tc(f):
  ms=round(f/30*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
 (P/'subtitle.srt').write_text('\n\n'.join(f'{i+1}\n{tc(c["start_frame"])} --> {tc(c["end_frame"])}\n{c["text"]}' for i,c in enumerate(cues))+'\n')
 save(P/'voice-provenance.json',{'profile':PROFILE,'reference_files':['films/validation-retail/pilot/voice_reference.py','examples/cho-trong-tren-chuyen/source/cut2/audio.py'],'source_sha256':sha(P/'source-excerpt.txt'),'voice_sha256':sha(P/'media/voice.wav'),'external_requests_this_run':calls,'measured_elapsed_seconds':time.monotonic()-begin,'authorization':'Existing selected reference voice approach; user authorized this new pilot','listening_review':'NOT_VERIFIED','license_scope':'Experimental trial endpoint, no SLA or commercial license claim'})
 print('COMPLETE',total,'frames',total/30,'seconds')
if __name__=='__main__':main()
