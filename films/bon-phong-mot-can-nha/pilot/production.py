"""Film-owned adapter to the shared runtime. No TTS/network or historical writes."""
from pathlib import Path
import argparse,json,sys,time
R=Path(__file__).resolve().parents[3];sys.path.insert(0,str(R))
from runtime.audio.production import measure_pcm,assemble_pcm,subtitles
from runtime.timeline.compiler import compile_timeline,sample_frames
from runtime.capture.receipts import sha,need
from runtime.capture.session import save_new
from runtime.capture.driver import capture
from runtime.capture.finish import finish
from scripts.lucylab_voice import make_plan
F=Path(__file__).resolve().parent.parent;H=F/'pilot';W=F/'media/pilot-r1'
REFS=['u056']+['u057']*4+['u058']*3+['u059']*4+['u060']*4
PAUSES=[12,10,16,16,26,10,12,20,12,14,24,36,14,16,28,0]
def prepared():
 source=(F/'source.txt').read_text().splitlines();allunits=json.loads((F/'source-units.json').read_text());units=[dict(id=u['id'],text='\n'.join(source[u['line_start']-1:u['line_end']]),read=True) for u in allunits if u['id'] in REFS]
 text=(H/'source-excerpt.txt').read_text();need(text.strip()=='\n\n'.join(u['text'] for u in units),'excerpt changed')
 trial=json.loads((W/'voice/trial.json').read_text());plan=make_plan(text,limit=1000);need(trial['plan']==plan,'voice identity changed');need(len(trial['cues'])==16,'16 actual voice cues required')
 rows=[];cursor=24;timed=[]
 for cue,expected,ref,pause in zip(trial['cues'],plan['cues'],REFS,PAUSES):
  need(cue['status']=='COMPLETE' and all(cue.get(k)==v for k,v in expected.items()),'voice incomplete/stale')
  path=W/'voice'/(cue['id']+'.wav');m=measure_pcm(path,channels=1,sample_rate=48000);need(m==cue['audio'],'WAV changed')
  row=dict(id=cue['id'],text=cue['text'],source_unit_ids=[ref],samples=m['samples'],audio='voice/'+path.name,audio_sha256=m['sha256'],pause_after_frames=pause,cache_key=cue['key']);rows.append(row)
  end=cursor+sample_frames(m['samples'],48000,30);timed.append({**row,'start_frame':cursor,'end_frame':end});cursor=end+pause
 total=cursor+66;begins=[0]+[timed[i]['start_frame']-4 for i in [2,3,4,5,7,8,9,10,12,14]]
 shots=[dict(id=f'n015-threshold-s{i+1:02}',start_frame=a,end_frame=b) for i,(a,b) in enumerate(zip(begins,begins[1:]+[total]))]
 action={k:dict(start_frame=a,end_frame=b) for k,a,b in [
 ('adjust-chair',timed[1]['start_frame'],timed[1]['end_frame']),('replace-chair',timed[3]['start_frame']-8,timed[3]['end_frame']+10),('close-door',timed[4]['start_frame'],timed[4]['end_frame']),('notification',timed[7]['start_frame'],timed[7]['end_frame']),('stairs',timed[8]['start_frame']-4,timed[8]['end_frame']),('cup',timed[9]['start_frame'],timed[9]['end_frame']),('hesitate',timed[10]['start_frame'],timed[11]['end_frame']),('negotiate',timed[12]['start_frame'],timed[13]['end_frame']),('test-door',1561,1620),('move-desk',1695,1770)]}
 tl=compile_timeline(source_units=units,cues=rows,shots=shots,actions=[dict(id=k,**v,clock='sequence-absolute') for k,v in action.items()],fps=30,sample_rate=48000,lead_frames=24,tail_frames=66)
 tl.update(width=1920,height=1080,source_sha256=sha(F/'source.txt'),revision='pilot-r1',action_frames=action,duration_seconds=total/30,voice_provider='LucyLab',voice_id=plan['voice_id'])
 tl['pose_frames']=sorted(set(max(0,min(total-1,int(v))) for a in action.values() for v in [a['start_frame'],(a['start_frame']+a['end_frame'])//2,a['end_frame']]))
 tl['review_frames']=sorted(set(tl['pose_frames']+[v for s in shots for v in [s['start_frame'],s['end_frame']-1,(s['start_frame']+s['end_frame'])//2]]))
 return tl

def inputs():
 paths=[F/n for n in ['source.txt','source-units.json','effective-profile.json','profile.json','creative-direction.md']]
 paths += [p for p in H.iterdir() if p.suffix in ['.py','.mjs','.js','.html','.json','.srt'] and p.name not in ['review.py','checks.json']]
 paths += list((R/'runtime').rglob('*.py'))+list((R/'runtime').rglob('*.mjs'))
 paths += list((R/'vendor/papercraft/skills/papercraft/assets/lib').glob('*.js'))
 paths += [R/'vendor/papercraft/skills/papercraft/assets/templates/popup-3d/harness.js',R/'vendor/papercraft/skills/papercraft/scripts/capture.py',R/'scripts/lucylab_voice.py']
 paths += list((R/'examples/cho-trong-tren-chuyen/source/vendor/three').rglob('*.js'))
 paths += list((W/'voice').glob('*.wav'))+[W/'voice/trial.json',W/'voice.wav']
 return sorted(set(paths))
DIAGNOSTICS='''f=>{const s=pilotSeek(f);return window.pilotDiagnostics(s)}'''
def contacts(rows):
 worst=0
 for row in rows:
  for c in row['contacts']:
   need(c['distance']<.11, 'contact detached '+str((row['frame'],c)));worst=max(worst,c['distance'])
  need(row['all_finite'],'nonfinite rendered pose')
  for c in row.get('feet',[]): need(c['distance']<.001,'stair foot detached')
  for c in row['contacts']: need(c['target_error']<.001,'prop anchor mismatch')
 return {'status':'PASS','sampled_frames':len(rows),'max_contact_error':worst,'limit':.11,'limits':['Hand-to-prop anchor and stair foot IK only; collision-free paths and human acting need visual review']}
def main():
 ap=argparse.ArgumentParser();ap.add_argument('stage',choices=['prepare','capture','finish']);ap.add_argument('--resume',action='store_true');a=ap.parse_args();tl=prepared();profile=json.loads((F/'effective-profile.json').read_text());binding=dict(film_id='FLAGSHIP-015',scope='sequence:n015-threshold',revision='pilot-r1',source_sha256=sha(F/'source.txt'),profile_sha256=profile['sha256'])
 if a.stage=='prepare':
  need(not a.resume,'resume only capture');save_new(H/'timeline.json',tl)
  with (H/'subtitle.srt').open('x') as out:out.write(subtitles(tl['cues'],30))
  m=assemble_pcm(tl['cues'],tl['total_frames'],fps=30,sample_rate=48000,channels=1,root=W,output=W/'voice.wav');save_new(W/'preparation.json',dict(binding=binding,voice=m))
 else:
  need(json.loads((H/'timeline.json').read_text())==tl,'timeline stale');prep=json.loads((W/'preparation.json').read_text());need(prep['binding']==binding and prep['voice']['sha256']==sha(W/'voice.wav'),'voice/binding stale')
  if a.stage=='capture':capture(R,str((H/'index.html').relative_to(R)),tl,W/'segments',binding,inputs(),list(range(tl['total_frames'])),DIAGNOSTICS,contacts,resume=a.resume)
  else:
   need(not a.resume,'no post resume');finish(R,W/'segments',tl,{k:W/(k+'.wav') for k in ['voice','music','ambience','sfx']},H/'subtitle.srt',binding,inputs(),title='Bốn phòng, một căn nhà — cinematic pilot r1')
 print('PASS',a.stage,tl['total_frames'],'frames',tl['duration_seconds'],'seconds')
if __name__=='__main__':main()
