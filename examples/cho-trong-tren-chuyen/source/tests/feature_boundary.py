"""Real localhost/FFmpeg tests; isolated 3-frame job, no deliverable mutation."""
from urllib.request import Request,urlopen
from urllib.error import HTTPError
from pathlib import Path
from PIL import Image
import io,json,sys
ROOT=Path(__file__).resolve().parents[1];sys.path.insert(0,str(ROOT/'tools'))
import feature_server as S
base='http://127.0.0.1:8767'
(S.SEG/'probe.json').unlink(missing_ok=True)
def post(path,data=b'{}',origin=base):
 try:
  with urlopen(Request(base+path,data=data,headers={'Origin':origin}),timeout=30) as r:return r.status,json.loads(r.read())
 except HTTPError as e:return e.code,json.loads(e.read())
assert post('/film/probe/start',origin='https://invalid.example')[0]==403
assert post('/film/arbitrary/start')[0]==400
assert post('/film/probe/start',b'')[0]==413
assert post('/film/probe/frame/00000')[0]==409
assert post('/film/probe/start')[0]==201
assert post('/film/benchmark/start')[0]==409
assert post('/film/probe/frame/00001')[0]==409
assert post('/film/probe/frame/00000',b'not jpeg')[0]==415
assert post('/film/probe/finish')[0]==409
assert 'probe' not in S.completed()
assert post('/film/probe/abort')[0]==200
assert 'probe' not in S.completed()
assert post('/film/probe/start')[0]==201
for i in range(3):
 b=io.BytesIO();Image.new('RGB',(1920,1080),(100+i*20,140,140)).save(b,'JPEG',quality=96)
 assert post(f'/film/probe/frame/{i:05}',b.getvalue())[0]==201
assert post('/film/probe/frame/00003',b.getvalue())[0]==409
code,r=post('/film/probe/finish');assert code==201 and r['frames']==3
assert 'probe' in S.completed()
assert post('/film/probe/start')[1]['cached']
# Alter only the isolated receipt to model a stale revision and incomplete media.
p=S.SEG/'probe.json';saved=p.read_text();stale=json.loads(saved);stale['sourceRevision']='stale';p.write_text(json.dumps(stale));assert 'probe' not in S.completed();p.write_text(saved)
print('PASS origin/path/body/order/signature/incomplete/singleton/abort/recovery/cache-revision: real HTTP and FFmpeg')
# Cache invalidation is exercised on isolated files, never the live render inputs.
import tempfile,os
original=(S.ROOT,S.OUT,S._jobs_cache,S._jobs_stamp,S._revision_cache,S._revision_stamp)
try:
 with tempfile.TemporaryDirectory(prefix='papercraft-cache-',dir='/private/tmp') as folder:
  S.ROOT=Path(folder);S.OUT=S.ROOT/'feature'
  for d in ['src','tools','feature']:(S.ROOT/d).mkdir()
  (S.ROOT/'src/test.js').write_text('const value=1;')
  (S.ROOT/'feature.html').write_text('<canvas/>')
  (S.ROOT/'tools/feature-capture.js').write_text('capture')
  timeline=S.OUT/'timeline.json';timeline.write_text(json.dumps({'segments':[{'id':'c01-s00','frames':3,'kind':'render'}]}))
  a=S.revision();assert S.revision()==a
  source=S.ROOT/'src/test.js';old=source.stat().st_mtime_ns;source.write_text('const value=2;');os.utime(source,ns=(old+1000000,old+1000000))
  assert S.revision()!=a
  assert S.jobs()['c01-s00']['frames']==3
  old=timeline.stat().st_mtime_ns;timeline.write_text(json.dumps({'segments':[{'id':'c01-s00','frames':4,'kind':'render'}]}));os.utime(timeline,ns=(old+1000000,old+1000000))
  assert S.jobs()['c01-s00']['frames']==4
finally:
 S.ROOT,S.OUT,S._jobs_cache,S._jobs_stamp,S._revision_cache,S._revision_stamp=original
print('PASS cached source revision and timeline jobs invalidate after same-size file edits')
