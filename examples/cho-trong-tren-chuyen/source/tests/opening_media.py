from pathlib import Path
import json,subprocess,hashlib,wave,math
import numpy as np
from PIL import Image
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'opening';CAP=ROOT.parents[1]/'work/workshop-captures'
m=json.loads((OUT/'timeline.json').read_text());report=json.loads((OUT/'opening-browser.json').read_text())
assert report['errors']==[] and report['frameCount']==m['frames']
files=sorted((CAP/'opening').glob('*.png'));assert len(files)==m['frames']
assert [p.name for p in files]==[f'{i:04d}.png' for i in range(m['frames'])]
for p in files:
    with Image.open(p) as im:assert im.size==(1920,1080)
records=report['records'];ids=records[0]['diagnostics']['assetIds']
for r in records:
    d=r['diagnostics'];assert d['identityStable'];assert d['actorCount']==8;assert d['assetIds']==ids;assert d['cameraNear']==.1
    assert abs(d['time']-r['time'])<1e-8
    assert math.dist(d['camera']['position'],d['camera']['target'])>d['cameraNear']+1
assert records[0]['diagnostics']['workerStation']==6
assert records[-1]['diagnostics']['workerStation']==7
after=[r['diagnostics']['needleOldPhase'] for r in records if r['time']>30];assert len(set(after))==1
assert len({tuple(r['diagnostics']['hand']) for r in records})>10
stills=CAP/'opening-stills'
assert hashlib.sha256((stills/'0000.png').read_bytes()).digest()==hashlib.sha256((stills/'0015.png').read_bytes()).digest()
for i in [5,8,14]:
    with Image.open(stills/f'{i:04d}.png') as im:assert np.asarray(im).std()>25
with wave.open(str(OUT/'audio/narration.wav')) as w:
    sr=w.getframerate();samples=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(float)/32768
assert abs(len(samples)/sr-m['duration'])<1/sr
for cue in m['cues']:assert np.sqrt(np.mean(samples[round(cue['start']*sr):round(cue['end']*sr)]**2))>.01
probe=json.loads(subprocess.check_output(['/opt/homebrew/bin/ffprobe','-v','error','-show_streams','-show_format','-of','json',str(OUT/'final.mp4')]))
v=next(s for s in probe['streams'] if s['codec_type']=='video');a=next(s for s in probe['streams'] if s['codec_type']=='audio');s=next(s for s in probe['streams'] if s['codec_type']=='subtitle')
assert (v['width'],v['height'])==(1920,1080);assert v['r_frame_rate']=='30/1';assert int(v['nb_frames'])==m['frames'];assert v['pix_fmt']=='yuv420p'
assert abs(float(v['duration'])-m['duration'])<.001;assert abs(float(a['duration'])-m['duration'])<.1;assert a['channels']==2;assert s['tags']['language']=='vie'
subprocess.run(['/opt/homebrew/bin/ffmpeg','-v','error','-i',str(OUT/'final.mp4'),'-map','0:v:0','-map','0:a:0','-f','null','-'],check=True)
mix=json.loads((OUT/'audio/mix-report.json').read_text());assert mix['peakDbfs']<=-1.49;assert mix['voiceRmsDbfs']>mix['ambienceRmsDbfs']+12
summary={'frames':m['frames'],'duration':m['duration'],'resolution':[v['width'],v['height']],'fps':v['r_frame_rate'],'audioDuration':a['duration'],'audioChannels':a['channels'],'exactStillReplay':True,'identitiesStable':True,'decode':'pass','fileBytes':(OUT/'final.mp4').stat().st_size,'sha256':hashlib.sha256((OUT/'final.mp4').read_bytes()).hexdigest(),'selfReviewOnly':True,'listeningApproval':False}
(OUT/'media-check.json').write_text(json.dumps(summary,indent=2)+'\n')
print('PASS complete 1080p30 capture, exact replay, 15 voiced cues, stable identities, audio sync, subtitles and full MP4 decode')
