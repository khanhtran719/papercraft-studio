"""Pilot-only Google Vietnamese trial reading, following the pinned garment cut2.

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

def clock_map(old,new):
 if [c['id'] for c in old['cues']] != [c['id'] for c in new['cues']]:raise ValueError('Cue identity/order mismatch')
 pairs=[[0,0]]+[[a['start_frame'],b['start_frame']] for a,b in zip(old['cues'],new['cues'])]+[[old['total_frames'],new['total_frames']]]
 if any(b[0]<=a[0] or b[1]<=a[1] for a,b in zip(pairs,pairs[1:])):raise ValueError('Clock must be strictly increasing')
 return pairs

def map_frame(frame,pairs):
 for (a,x),(b,y) in zip(pairs,pairs[1:]):
  if frame<=b:return x+(frame-a)/(b-a)*(y-x)
 return pairs[-1][1]

def main():
 ap=argparse.ArgumentParser();ap.add_argument('--synthesize',action='store_true');args=ap.parse_args()
 begin=time.monotonic();calls=0
 old=json.loads((P/'animation-clock.json').read_text())
 cues=[{k:c[k] for k in ['id','source_unit_id','text']} for c in old['cues']]
 assert ' '.join(c['text'] for c in cues)==' '.join((P/'source-excerpt.txt').read_text().split())
 directory=P/'media/reference-voice';directory.mkdir(exist_ok=True,parents=True)
 for cue in cues:
  text=cue['text'];assert len(text)<=185,'Reference provider phrase limit'
  key=cache_key(text,PROFILE);wav=directory/(key+'.wav');receipt=wav.with_suffix('.json');raw=wav.with_suffix('.mp3')
  if not valid_cache(wav,receipt,key):
   if not args.synthesize:raise RuntimeError('Missing/invalid voice cache; --synthesize required')
   url=PROFILE['endpoint']+'?'+urlencode({'ie':'UTF-8','client':PROFILE['client'],'tl':PROFILE['language'],'q':text})
   with urlopen(Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=25) as r:
    if r.status!=200 or not r.headers.get('Content-Type','').startswith('audio/'):raise RuntimeError('Provider response is not audio')
    payload=r.read()
   raw.write_bytes(payload);calls+=1
   tempo=PROFILE['numeric_tempo'] if re.search(r'\d',text) else PROFILE['dialogue_tempo'] if any(c in text for c in '“”') else PROFILE['narration_tempo']
   trim='silenceremove=start_periods=1:start_duration=0.03:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_duration=0.03:start_threshold=-50dB,areverse'
   result=subprocess.run(['ffmpeg','-v','error','-i',str(raw),'-af',f'{trim},atempo={PROFILE["base_tempo"]},atempo={tempo}','-ar',str(SR),'-ac','1','-f','s16le','pipe:1'],check=True,capture_output=True)
   pcm,breaths=clause_breaths(result.stdout,text);write(wav,pcm)
   save(receipt,{'key':key,'profile':PROFILE,'text':text,'sha256':sha(wav),'raw_sha256':sha(raw),'tempo':tempo,'clause_breaths':breaths})
  with wave.open(str(wav)) as w:cue['samples']=w.getnframes()
  assert valid_cache(wav,receipt,key)
  cue.update(audio=str(wav.relative_to(P)),audio_sha256=sha(wav),voice=PROFILE['provider'],cache_key=key)
  print('VOICE',cue['id'],round(cue['samples']/SR,3),flush=True)
 cursor=30
 for i,cue in enumerate(cues):
  cue['start_frame']=cursor;cue['end_frame']=cursor+math.ceil(cue['samples']/1600)
  cue['pause_after_frames']=math.ceil(pause_after(cue,cues[i+1] if i+1<len(cues) else None)*30)
  cursor=cue['end_frame']+cue['pause_after_frames']
 total=cursor+30;tl={'fps':30,'width':1920,'height':1080,'total_frames':total,'duration_seconds':total/30,'cues':cues}
 pairs=clock_map(old,tl);tl['animation_clock']=pairs
 bounds=[0]+[round(map_frame(s['start_frame'],pairs)) for s in old['shots'][1:]]+[total]
 tl['shots']=[{'id':s['id'],'start_frame':bounds[i],'end_frame':bounds[i+1]} for i,s in enumerate(old['shots'])]
 # Lock camera cuts and all event locators to delivery frames for downstream QA.
 for oldshot,newshot in zip(old['shots'][1:],tl['shots'][1:]):
  if all(a!=oldshot['start_frame'] for a,b in pairs):pairs.append([oldshot['start_frame'],newshot['start_frame']])
 pairs.sort()
 tl['action_frames']={name:math.ceil(map_frame(frame,pairs)-1e-9) for name,frame in {'pickup':849,'cut':901,'transfer':1071,'settle':1122,'product_pickup':891}.items()}
 tl['pose_frames']=sorted(set(round(map_frame(f,pairs)) for f in [848,849,875,900,901,927,1026,1070,1071,1081,1122]))
 tl['review_frames']=sorted(set([0,total-1]+tl['pose_frames']+[round(map_frame(f,pairs)) for f in [1395,1455,1500,1937,2100]]+[v for s in tl['shots'][1:] for v in [s['start_frame']-1,s['start_frame']]]))
 tl['rounding']='Measured PCM rounded up to 1600 samples/frame; reference punctuation pauses; animation mapped monotonically at cue starts. Tempo follows user-selected garment cut2, not a target duration.'
 pcm=bytearray(total*1600*2)
 for cue in cues:
  with wave.open(str(P/cue['audio'])) as w:data=w.readframes(w.getnframes())
  at=cue['start_frame']*3200;pcm[at:at+len(data)]=data
 write(P/'media/voice.wav',pcm)
 save(P/'timeline.json',tl);save(P/'narration-script.json',{'source_sha256':sha(P.parent/'source.txt'),'profile':PROFILE,'cues':[{k:c[k] for k in ['id','source_unit_id','text','voice','cache_key']} for c in cues]})
 def tc(f):
  ms=round(f/30*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
 (P/'subtitle.srt').write_text('\n\n'.join(f'{i+1}\n{tc(c["start_frame"])} --> {tc(c["end_frame"])}\n{c["text"]}' for i,c in enumerate(cues))+'\n')
 save(P/'voice-provenance.json',{'profile':PROFILE,'reference_files':['examples/cho-trong-tren-chuyen/source/tools/feature_audio.py','examples/cho-trong-tren-chuyen/source/cut2/audio.py'],'user_authorization':'Use sound as cho trong tren chuyen; complete remaining Phase 01.8','source_sha256':sha(P/'source-excerpt.txt'),'voice_sha256':sha(P/'media/voice.wav'),'external_requests_this_run':calls,'measured_elapsed_seconds':time.monotonic()-begin,'licensing_limit':'Same trial endpoint as reference; no commercial provider SLA or commercial license assertion','listening_review':'NOT_VERIFIED'})
 print('COMPLETE',total,'frames',total/30,'seconds')
if __name__=='__main__':main()
