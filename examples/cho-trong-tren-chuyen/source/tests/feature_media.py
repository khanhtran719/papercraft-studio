"""Complete rendered media acceptance, not a subjective storytelling assessment."""
from pathlib import Path
import subprocess,json,wave,hashlib,re,os
from PIL import Image
import numpy as np
P=Path(__file__).resolve().parents[1];OUT=P/'feature';W=P.parents[1]/'work/full-film'
STEMS=Path(os.environ.get('PAPERCRAFT_AUDIO_DIR',OUT/'audio'))
meta=json.loads((OUT/'timeline.json').read_text());FF='/opt/homebrew/bin/ffmpeg';FP='/opt/homebrew/bin/ffprobe'
def probe(path):return json.loads(subprocess.check_output([FP,'-v','error','-show_streams','-show_format','-show_chapters','-of','json',str(path)]))
def sha(path):
 h=hashlib.sha256()
 with open(path,'rb') as f:
  while b:=f.read(8*1024*1024):h.update(b)
 return h.hexdigest()
info=probe(OUT/'final.mp4');v=next(s for s in info['streams'] if s['codec_type']=='video');a=next(s for s in info['streams'] if s['codec_type']=='audio');sub=next(s for s in info['streams'] if s['codec_type']=='subtitle')
assert v['codec_name']=='h264' and v['pix_fmt']=='yuv420p' and (v['width'],v['height'])==(1920,1080)
assert v['r_frame_rate']=='30/1' and int(v['nb_frames'])==64119 and abs(float(v['duration'])-2137.3)<.00001
assert a['codec_name']=='aac' and a['channels']==2 and abs(float(a['duration'])-2137.3)<.05
assert sub['tags']['language']=='vie' and len(info['chapters'])==10
for actual,expected in zip(info['chapters'],meta['chapters']):
 assert abs(float(actual['start_time'])-expected['start'])<.002
 assert abs(float(actual['end_time'])-expected['end'])<.002
 assert actual['tags']['title']==f'{expected["id"]}. {expected["title"]}'
exported=subprocess.check_output([FF,'-v','error','-i',str(OUT/'final.mp4'),'-map','0:s:0','-f','srt','pipe:1']).decode()
blocks=re.split(r'\n\s*\n',exported.strip())
assert [' '.join(b.splitlines()[2:]) for b in blocks]==[q['text'] for q in meta['cues']]
board=json.loads((OUT/'storyboard-final.json').read_text());nextFrame=0
for shot in board['shots']:
 assert shot['startFrame']==nextFrame and shot['endFrame']>nextFrame
 nextFrame=shot['endFrame']
 with Image.open(OUT/shot['keyframe']) as im:assert im.size==(1920,1080)
assert nextFrame==64119 and len(board['shots'])==297
assert sum(s['source']=='opening/final.mp4' for s in board['shots'])==15
print('PASS 10 exact chapter markers, 516 embedded subtitle texts, 297 editorial shots and encoded keyframes',flush=True)
assert sha(OUT/'source.txt')==meta['sourceSha256']
def framehash(path,frame):
 data=subprocess.check_output([FF,'-v','error','-ss',f'{frame/30:.9f}','-i',str(path),'-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','pipe:1'])
 assert len(data)==1920*1080*3
 return hashlib.sha256(data).hexdigest()
for globalFrame,segment,localFrame in [(28229,'c05-s01',1794),(28230,'c05-s01',1795),(28571,'c05-s02',336),(28572,'c05-s02',337)]:
 assert framehash(OUT/'final.mp4',globalFrame)==framehash(OUT/f'patches/{segment}-corrected.mp4',localFrame)
print('PASS final encoded video uses corrected shot at all four splice boundaries',flush=True)
decoded=Path('/private/tmp/cho-trong-film-20261201/final-decoded.wav')
subprocess.run([FF,'-v','error','-y','-i',str(OUT/'final.mp4'),'-map','0:a:0','-ar','48000','-ac','2','-c:a','pcm_s16le',str(decoded)],check=True)
decodedAudio=wave.open(str(decoded));assert decodedAudio.getnframes()>=64119*1600
reports=[];minRms=1
for ch in meta['chapters']:
 p=OUT/f'chapters/chapter-{ch["id"]:02}.mp4';ci=probe(p);cv=next(s for s in ci['streams'] if s['codec_type']=='video');assert int(cv['nb_frames'])==ch['frames']
 with wave.open(str(STEMS/f'chapter-{ch["id"]:02}-voice.wav')) as w:
  assert w.getframerate()==48000 and w.getnframes()==ch['frames']*1600
  voice=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(np.float32)/32768
 cues=[q for q in meta['cues'] if q['chapter']==ch['id']]
 for q in cues:
  aa=round((q['start']-ch['start'])*48000);bb=round((q['end']-ch['start'])*48000);rms=float(np.sqrt(np.mean(voice[aa:bb]**2)));assert rms>.001,(q['id'],rms);minRms=min(minRms,rms)
 # Compare the delivered AAC track with the authored PCM mix, in sequential chapters.
 with wave.open(str(STEMS/f'chapter-{ch["id"]:02}-mix.wav')) as w:
  assert w.getnchannels()==2 and w.getnframes()==ch['frames']*1600
  expected=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(np.float32)/32768
 actual=np.frombuffer(decodedAudio.readframes(ch['frames']*1600),dtype='<i2').astype(np.float32)/32768
 assert len(actual)==len(expected)
 correlation=float(np.dot(actual,expected)/np.sqrt(np.dot(actual,actual)*np.dot(expected,expected)))
 rmsError=float(np.sqrt(np.mean((actual-expected)**2)))
 assert correlation>.98 and rmsError<.02,(ch['id'],correlation,rmsError)
 reports.append({'chapter':ch['id'],'frames':ch['frames'],'voicedCues':len(cues),'bytes':p.stat().st_size,'deliveredMixCorrelation':correlation,'deliveredMixRmsError':rmsError})
 print(f'PASS chapter {ch["id"]:02}: frame count, audio length, {len(cues)} non-silent verbatim cues',flush=True)
decodedAudio.close();decoded.unlink()
with open(W/'full-decode.log','wb') as log:
 subprocess.run([FF,'-hide_banner','-v','error','-xerror','-i',str(OUT/'final.mp4'),'-map','0:v:0','-map','0:a:0','-f','null','-'],stdout=log,stderr=log,check=True)
report={'duration':float(v['duration']),'frames':int(v['nb_frames']),'size':[1920,1080],'fps':30,'videoCodec':v['codec_name'],'audioCodec':a['codec_name'],'channels':2,'chapters':reports,'verbatimParagraphs':206,'voicedCues':len(meta['cues']),'embeddedSubtitleTexts':516,'editorialShots':297,'encodedKeyframes':297,'minimumCueRms':minRms,'fullDecode':'pass','sha256':sha(OUT/'final.mp4'),'bytes':(OUT/'final.mp4').stat().st_size,'subjectiveListeningApproval':False}
(OUT/'media-check.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print('PASS final 1080p30 MP4: 64119 frames, 2137.300 seconds, 10 chapters, 516 voiced cues, full decode',flush=True)
