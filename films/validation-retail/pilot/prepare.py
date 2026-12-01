"""Local macOS voice, exact source sentences and measured 30fps pilot timeline."""
from pathlib import Path
import json, re, hashlib, subprocess, math, wave, time, datetime
P=Path(__file__).resolve().parent
ROOT=P.parents[2]
def save(name,data): (P/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def run(args):return subprocess.run(args,check=True,capture_output=True,text=True)
def event(kind,**kw):
 with (ROOT/'docs/phase-01.8/production-events.jsonl').open('a') as f:f.write(json.dumps(dict(event=kind,utc=datetime.datetime.now(datetime.timezone.utc).isoformat(),monotonic_ns=time.monotonic_ns(),**kw))+'\n')
if __name__=='__main__':
 import argparse
 ap=argparse.ArgumentParser();ap.add_argument('--voice',action='store_true');a=ap.parse_args()
 source=P.parent/'source.txt';c=json.loads((P.parent/'cinematic.json').read_text())
 selected=[x for x in c['cues'] if x['id'] in ['cue-u004','cue-u005','cue-u006','cue-u007']]
 utterances=[]
 for cue in selected:
  parts=re.findall(r'.+?(?:[.!?](?:[”"])?(?=\s|$)|$)',cue['text'])
  assert ' '.join(x.strip() for x in parts)==cue['text']
  for part in parts:
   utterances.append(dict(id=f'v{len(utterances)+1:02}',source_unit_id=cue['source_unit_ids'][0],text=part.strip(),voice='Linh',rate=185))
 save('narration-script.json',dict(source_sha256=sha(source),cues=utterances))
 (P/'source-excerpt.txt').write_text('\n\n'.join(x['text'] for x in selected)+'\n')
 save('authorization.json',dict(mode='experimental-production-pilot',scope='sequence:r-open',shots=[f'r-open-s{i:02}' for i in range(1,6)],source_sha256=sha(source),source_approval='PENDING',external_provenance='User Phase 01.8 mission explicitly requests experimental pilot; latest user requests all files inside repo and continue.',human_film_acceptance='PENDING',whole_film_authorization=False))
 if not a.voice:raise SystemExit(0)
 start=time.monotonic();event('voice_started')
 for cue in utterances:
  textfile=P/'media'/f"{cue['id']}.txt";raw=P/'media'/f"{cue['id']}.aiff";wav=P/'media'/f"{cue['id']}.wav"
  textfile.write_text(cue['text'])
  if not wav.exists():
   run(['/usr/bin/say','-v',cue['voice'],'-r',str(cue['rate']),'-f',str(textfile),'-o',str(raw)])
   run(['ffmpeg','-y','-v','error','-i',str(raw),'-ar','48000','-ac','1',str(wav)])
  with wave.open(str(wav)) as w:cue['samples']=w.getnframes();assert w.getframerate()==48000
  assert cue['samples']>4800, f'Voice empty: {cue["id"]}'
  cue['audio_sha256']=sha(wav);cue['audio']=str(wav.relative_to(P))
 cursor=30
 for cue in utterances:
  cue['start_frame']=cursor;cue['end_frame']=cursor+math.ceil(cue['samples']/1600)
  cue['pause_after_frames']=15 if cue['text'][-1] not in '”"' else 24
  cursor=cue['end_frame']+cue['pause_after_frames']
 total=cursor+45
 # Shot changes follow semantic cues; the bag cut happens during its continuous lift.
 by={x['id']:x for x in utterances}
 bounds=[0,by['v04']['start_frame'],by['v07']['start_frame'],by['v07']['end_frame']-18,by['v12']['start_frame'],total]
 shots=[dict(id=f'r-open-s{i+1:02}',start_frame=bounds[i],end_frame=bounds[i+1]) for i in range(5)]
 save('timeline.json',dict(fps=30,width=1920,height=1080,total_frames=total,duration_seconds=total/30,cues=utterances,shots=shots,rounding='Each audio cue rounds up to next frame; 1600 samples/frame at 48kHz; explicit pauses, no time stretching.'))
 pcm=bytearray(total*1600*2)
 for cue in utterances:
  with wave.open(str(P/cue['audio'])) as w:raw=w.readframes(w.getnframes())
  offset=cue['start_frame']*1600*2;pcm[offset:offset+len(raw)]=raw
 with wave.open(str(P/'media/voice.wav'),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(48000);w.writeframes(pcm)
 def tc(f):
  ms=round(f/30*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
 (P/'subtitle.srt').write_text('\n\n'.join(f"{i+1}\n{tc(x['start_frame'])} --> {tc(x['end_frame'])}\n{x['text']}" for i,x in enumerate(utterances))+'\n')
 event('voice_completed',elapsed_seconds=time.monotonic()-start,sentences=len(utterances),total_frames=total)
 print(json.dumps(dict(sentences=len(utterances),duration=total/30,shots=shots),ensure_ascii=False))
