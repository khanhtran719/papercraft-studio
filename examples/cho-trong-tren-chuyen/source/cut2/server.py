"""Configure the existing tested encoder for isolated revision-2 output."""
from pathlib import Path
import hashlib,sys
ROOT=Path(__file__).resolve().parents[1];sys.path.insert(0,str(ROOT/'tools'))
import feature_server as S
S.OUT=ROOT/'cut2';S.CACHE=ROOT.parents[1]/'work/cut2';S.SEG=S.CACHE/'segments'
S.SEG.mkdir(parents=True,exist_ok=True);(S.OUT/'keyframes').mkdir(exist_ok=True)
_stamp=None;_digest=None
def revision():
    global _stamp,_digest
    files=sorted(list((ROOT/'src').glob('*.js'))+list(S.OUT.glob('*.js'))+[ROOT/'revision.html',S.OUT/'timeline.json'])
    stamp=tuple((str(p),p.stat().st_mtime_ns,p.stat().st_size) for p in files)
    if _stamp!=stamp:
        h=hashlib.sha256()
        for p in files:h.update(str(p.relative_to(ROOT)).encode());h.update(p.read_bytes())
        _digest=h.hexdigest();_stamp=stamp
    return _digest
S.revision=revision
if __name__=='__main__':
    print('Revision 2 capture http://127.0.0.1:8767/revision-capture.html',flush=True)
    S.ThreadingHTTPServer(('127.0.0.1',8767),S.Handler).serve_forever()
