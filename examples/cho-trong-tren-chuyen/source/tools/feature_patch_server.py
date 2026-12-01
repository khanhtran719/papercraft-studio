"""Isolated, fixed 342-frame correction; the long-running original render is untouched."""
import hashlib
from http.server import ThreadingHTTPServer
from pathlib import Path
import feature_server as S
base_revision=S.revision
S.SEG=Path('/private/tmp/cho-trong-film-20261201/patch');S.SEG.mkdir(exist_ok=True)
S.CACHE=S.SEG
S.jobs=lambda:{'c00-s00':{'id':'c00-s00','frames':342,'startFrame':28230,'kind':'render'}}
def revision():
 h=hashlib.sha256(base_revision().encode())
 for name in ['tools/feature-patch-scene.js','tools/feature-patch-capture.js','feature-patch.html']:
  h.update((S.ROOT/name).read_bytes())
 return h.hexdigest()
S.revision=revision
class PatchHandler(S.Handler):
 def do_POST(self):
  if self.headers.get('Origin')!='http://127.0.0.1:8768':return self.answer(403,{'error':'Origin rejected'})
  self.headers.replace_header('Origin','http://127.0.0.1:8767')
  return super().do_POST()
if __name__=='__main__':
 print('Patch capture: http://127.0.0.1:8768/feature-patch-capture.html',flush=True)
 ThreadingHTTPServer(('127.0.0.1',8768),PatchHandler).serve_forever()
