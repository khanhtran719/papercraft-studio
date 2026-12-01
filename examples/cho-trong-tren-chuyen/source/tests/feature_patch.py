"""Real encoded-frame boundary checks for shot 137, plus override rejection."""
import sys,json,subprocess,hashlib,copy
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
import feature_finish as F
P=F.ROOT;D=P/'feature/patches';m=json.loads((D/'manifest.json').read_text())
def frame(p,n):
 b=subprocess.check_output([F.FF,'-v','error','-i',str(p),'-vf',f'select=eq(n\\,{n})','-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','pipe:1'])
 return np.frombuffer(b,np.uint8).astype(np.float32)
reports=[]
for sid,samples in [('c05-s01',[(1794,'original',1794),(1795,'patch',0),(1799,'patch',4)]),('c05-s02',[(0,'patch',5),(336,'patch',341),(337,'original',337),(1799,'original',1799)])]:
 spec=next(s for s in F.meta['segments'] if s['id']==sid);out=F.vpath(spec)
 assert out!=F.SEG/f'{sid}.mp4'
 v=F.probe(out)['streams'][0];assert int(v['nb_frames'])==1800 and v['r_frame_rate']=='30/1'
 assert hashlib.sha256((F.SEG/f'{sid}.mp4').read_bytes()).hexdigest()==m['overrides'][sid]['originalSha256']
 for n,kind,k in samples:
  reference=F.SEG/f'{sid}.mp4' if kind=='original' else D/'shot-137.mp4'
  a,b=frame(out,n),frame(reference,k);mae=float(np.abs(a-b).mean());assert mae<3,(sid,n,mae)
  reports.append({'segment':sid,'frame':n,'reference':kind,'referenceFrame':k,'meanAbsolutePixelError':mae})
 entry=m['overrides'][sid]
 for key,value in [('frames',1799),('sourceRevision','stale'),('sha256','0'*64),('file','../../outside.mp4')]:
  bad=copy.deepcopy(entry);bad[key]=value
  try:F.validate_override(spec,bad)
  except (ValueError,AssertionError):pass
  else:raise AssertionError(f'Accepted invalid override {key}')
(D/'check.json').write_text(json.dumps({'status':'pass','framesReplaced':342,'boundarySamples':reports,'rejected':['wrong frame count','stale revision','wrong hash','path traversal']},indent=2))
print('PASS shot 137: 342 replacement frames, seven decoded boundary samples, original hashes and four invalid override classes')
