"""Integrate the fixed shot without modifying original capture files or receipts."""
import json,hashlib,shutil
from pathlib import Path
import feature_finish as F
D=F.OUT/'patches';D.mkdir(exist_ok=True)
T=Path('/private/tmp/cho-trong-film-20261201/patch')
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
r=json.loads((T/'c00-s00.json').read_text());assert r['frames']==342 and r['startFrame']==28230
h=hashlib.sha256(F.revision().encode())
for name in ['tools/feature-patch-scene.js','tools/feature-patch-capture.js','feature-patch.html']:h.update((F.ROOT/name).read_bytes())
assert r['sourceRevision']==h.hexdigest(), 'Patch capture revision is stale'
shutil.copy2(T/'c00-s00.mp4',D/'shot-137.mp4');shutil.copy2(T/'c00-s00.json',D/'shot-137-capture.json')
manifest={'shot':137,'startFrame':28230,'endFrame':28572,'reason':'Move held-goods board below faces; preserve every narration and timeline frame.','patchSha256':sha(D/'shot-137.mp4'),'patchRevision':r['sourceRevision'],'overrides':{}}
for sid,start,filters in [
 ('c05-s01',26435,'[0:v]trim=start_frame=0:end_frame=1795,setpts=PTS-STARTPTS[a];[1:v]trim=start_frame=0:end_frame=5,setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1:a=0[v]'),
 ('c05-s02',28235,'[1:v]trim=start_frame=5:end_frame=342,setpts=PTS-STARTPTS[a];[0:v]trim=start_frame=337:end_frame=1800,setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1:a=0[v]')]:
 spec=next(s for s in F.meta['segments'] if s['id']==sid);assert spec['startFrame']==start and spec['frames']==1800
 assert F.ready(spec), 'Original segment is not complete at current revision'
 original=F.SEG/f'{sid}.mp4';out=D/f'{sid}-corrected.mp4'
 F.ff(['-i',original,'-i',D/'shot-137.mp4','-filter_complex',filters,'-map','[v]','-an','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-r','30','-video_track_timescale','15360','-movflags','+faststart',out],sid+'-patch.log')
 v=F.probe(out)['streams'][0];assert int(v['nb_frames'])==1800
 manifest['overrides'][sid]={'file':out.name,'frames':1800,'bytes':out.stat().st_size,'sha256':sha(out),'originalSha256':sha(original),'sourceRevision':F.revision()}
(D/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
print('Built two corrected segments, preserving all 3600 frames and original files',flush=True)
