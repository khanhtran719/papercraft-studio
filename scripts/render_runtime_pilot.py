#!/usr/bin/env python3
"""Additive two-pilot migration. Reuse measured voice; never calls a TTS provider.

Run one capture per process (the pinned upstream HTTP server has process lifetime).
Each new revision is exclusive. --stage capture --resume reuses only verified prefix.
"""
from pathlib import Path
import argparse,importlib.util,json,re,sys,time,wave
ROOT=Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:sys.path.insert(0,str(ROOT))
from runtime.profiles.resolver import verify_snapshot
from runtime.timeline.compiler import compile_timeline
from runtime.audio.production import assemble_pcm,subtitles,measure_pcm
from runtime.capture.receipts import sha,verify_inputs,manifest,need
from runtime.capture.session import save_new
from runtime.capture.driver import capture
from runtime.capture.finish import finish

def load_adapter(directory):
 spec=importlib.util.spec_from_file_location('film_production',directory/'production.py')
 mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod);return mod

def pcm(path):
 with wave.open(str(path),'rb') as w:return w.readframes(w.getnframes())

def compile_pilot(film,adapter):
 old=film/'pilot';original=json.loads((old/'timeline.json').read_text())
 index=json.loads((film/'source-units.json').read_text());lines=(film/'source.txt').read_text().splitlines()
 units=[]
 for item in index:
  if item['id'] not in adapter.UNIT_IDS:continue
  text='\n'.join(lines[item['line_start']-1:item['line_end']])
  if 'text' in item:need(text==item['text'],'source unit text changed')
  if 'text_sha256' in item:
   import hashlib
   need(hashlib.sha256(text.encode()).hexdigest()==item['text_sha256'],'source unit hash changed')
  units.append(dict(id=item['id'],text=text,read=True))
 need([u['id'] for u in units]==adapter.UNIT_IDS,'scoped source selection missing/reordered')
 need(' '.join(' '.join(u['text'] for u in units).split())==' '.join((old/'source-excerpt.txt').read_text().split()),'source excerpt mismatch')
 cues=[]
 for original_cue in original['cues']:
  c=dict(original_cue);m=measure_pcm(old/c['audio'],channels=1,sample_rate=48000)
  need((m['samples'],m['sha256'])==(c['samples'],c['audio_sha256']),'stale measured voice')
  c['source_unit_ids']=[c['source_unit_id']];cues.append(c)
 compiled=compile_timeline(source_units=units,cues=cues,shots=original['shots'],actions=[],fps=original['fps'],sample_rate=48000,lead_frames=cues[0]['start_frame'],total_frames=original['total_frames'])
 for a,b in zip(compiled['cues'],original['cues']):
  need(all(a[k]==b[k] for k in ['id','text','samples','start_frame','end_frame','pause_after_frames']),'changed measured cue')
 timeline=dict(original);timeline.update(compiled)
 return timeline

def inputs_for(film,new,work):
 files=[Path(__file__),film/'source.txt',film/'source-units.json',new/'production.py',new/'effective-profile.json',work/'timeline.json',work/'subtitle.srt',work/'voice.wav']
 files += [p for p in new.iterdir() if p.suffix in ['.js','.mjs','.html']]
 files += [film/'pilot'/x for x in ['timeline.json','narration-script.json','source-excerpt.txt','voice-provenance.json']]
 files += list((ROOT/'runtime').rglob('*.py'))+list((ROOT/'runtime').rglob('*.mjs'))
 files += list((ROOT/'vendor/papercraft/skills/papercraft/assets/lib').glob('*.js'))
 files += [ROOT/'vendor/papercraft/skills/papercraft/assets/templates/popup-3d/harness.js',ROOT/'vendor/papercraft/skills/papercraft/scripts/capture.py',ROOT/'profiles/schemas/creative-profile.json']
 files += list((ROOT/'examples/cho-trong-tren-chuyen/source/vendor/three').rglob('*.js'))
 files += [film/'pilot'/c['audio'] for c in json.loads((work/'timeline.json').read_text())['cues']]
 return sorted(set(files))

def main():
 ap=argparse.ArgumentParser(description=__doc__)
 ap.add_argument('--slug',choices=['validation-retail','nguoi-viet-phan-tiep-theo'],required=True)
 ap.add_argument('--revision',required=True);ap.add_argument('--stage',choices=['all','prepare','capture','finish'],default='all')
 ap.add_argument('--resume',action='store_true');a=ap.parse_args()
 if not re.fullmatch('[A-Za-z0-9][A-Za-z0-9_-]*',a.revision):ap.error('invalid revision')
 if a.resume and a.stage!='capture':ap.error('--resume is only for capture after reconciliation')
 film=ROOT/'films'/a.slug;old=film/'pilot';new=film/'runtime-pilot';work=new/'media'/a.revision
 adapter=load_adapter(new);profile=json.loads((new/'effective-profile.json').read_text());verify_snapshot(profile)
 binding=dict(film_id=adapter.FILM_ID,scope=adapter.SCOPE,revision=a.revision,source_sha256=sha(film/'source.txt'),profile_sha256=profile['sha256'])
 timeline=compile_pilot(film,adapter)
 if a.stage in ['all','prepare']:
  start=time.monotonic();work.mkdir(parents=True,exist_ok=False)
  save_new(work/'timeline.json',timeline)
  with (work/'subtitle.srt').open('x') as stream:stream.write(subtitles(timeline['cues'],timeline['fps']))
  need((work/'subtitle.srt').read_bytes()==(old/'subtitle.srt').read_bytes(),'subtitle differs from baseline')
  voice=assemble_pcm(timeline['cues'],timeline['total_frames'],fps=timeline['fps'],sample_rate=48000,channels=1,root=old,output=work/'voice.wav')
  need(pcm(work/'voice.wav')==pcm(old/'media/voice.wav'),'voice PCM differs from baseline')
  save_new(work/'preparation.json',dict(binding=binding,voice=voice,voice_pcm_equal=True,subtitle_equal=True,cue_count=len(timeline['cues']),external_voice_requests=0,elapsed_seconds=time.monotonic()-start,historical_delivery_sha256=sha(old/'media/pilot.mp4')))
 need(json.loads((work/'timeline.json').read_text())==timeline,'prepared timeline stale')
 prep=json.loads((work/'preparation.json').read_text());need(prep['binding']==binding,'prepared binding stale')
 need(prep['voice']['sha256']==sha(work/'voice.wav'),'prepared voice stale')
 dependencies=inputs_for(film,new,work)
 if a.stage in ['all','capture']:
  capture(ROOT,str((new/'index.html').relative_to(ROOT)),timeline,work/'segments',binding,dependencies,adapter.frames(timeline),adapter.DIAGNOSTICS,adapter.contacts,resume=a.resume)
 if a.stage in ['all','finish']:
  stems={k:(work/'voice.wav' if k=='voice' else old/'media'/(k+'.wav')) for k in ['voice','music','ambience','sfx']}
  result=finish(ROOT,work/'segments',timeline,stems,work/'subtitle.srt',binding,dependencies,title=adapter.FILM_ID+' shared runtime migration')
  equal={name:pcm(work/'segments'/name)==pcm(old/'media'/name) for name in ['mix.wav','master.wav']}
  need(all(equal.values()),'mix/master PCM changed during migration')
  need(sha(old/'media/pilot.mp4')==prep['historical_delivery_sha256'],'historical delivery changed')
  save_new(work/'migration.json',dict(status='PASS',binding=binding,frames=timeline['total_frames'],source_sha256=binding['source_sha256'],voice_pcm_equal=True,subtitle_equal=True,pcm_equal=equal,historical_delivery_sha256=prep['historical_delivery_sha256'],delivery_sha256=result['sha256'],technical_qa=str((work/'segments/technical-qa.json').relative_to(ROOT)),external_voice_requests=0,limitations=['No full-speed audiovisual review','No current independent reviewer','No human acceptance','System fonts not portable across machines']))
  print('DELIVERY',work/'segments/pilot.mp4',flush=True)
 print('COMPLETE',a.slug,a.stage,flush=True)
if __name__=='__main__':main()
