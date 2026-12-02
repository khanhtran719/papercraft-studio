"""Exclusive local capture ownership and verified-prefix recovery. No job daemon."""
from contextlib import contextmanager
from pathlib import Path
import json, os
from runtime.capture.receipts import manifest, sha, verify_inputs, verify_segments, safe_path, need
from runtime.timeline.compiler import validate_shots

def save_new(path,data):
    with Path(path).open('x',encoding='utf-8') as stream:
        json.dump(data,stream,ensure_ascii=False,indent=2,allow_nan=False);stream.write('\n')

@contextmanager
def capture_session(root,output,binding,inputs,timeline,frames,diagnostics,*,resume=False):
    root=Path(root).resolve();output=Path(output)
    validate_shots(timeline['shots'],timeline['total_frames'])
    for key in ['fps','width','height']:
        need(type(timeline.get(key)) is int and timeline[key]>0,'positive render settings')
    need(isinstance(frames,list) and bool(frames) and all(type(f) is int and 0<=f<timeline['total_frames'] for f in frames)
         and frames==sorted(set(frames)),'sample range/order')
    need(isinstance(diagnostics,str) and bool(diagnostics.strip()),'diagnostics required')
    frozen=manifest(root,inputs,binding)
    # Timeline and browser diagnostics are in-memory dependencies: freeze them too.
    frozen['capture']={'timeline':timeline,'frames':frames,'diagnostics':diagnostics}
    output.mkdir(parents=True,exist_ok=resume)
    lock=output/'.capture.lock'
    with lock.open('x') as stream:stream.write(str(os.getpid()))
    try:
        path=output/'input-manifest.json'
        if resume:
            need(path.exists(),'resume requires existing manifest')
            old=json.loads(path.read_text());need(old==frozen,'stale capture request')
            verify_inputs(root,old,binding)
        else:save_new(path,frozen)
        mh=sha(path);receipts=[];gap=False
        for shot in timeline['shots']:
            name=shot['id'];rp=safe_path(output,name+'.receipt.json')
            if rp.exists():
                need(not gap,'non-prefix segment receipt')
                receipts.append(json.loads(rp.read_text()))
            else:
                gap=True
                need(not any((output/(name+ext)).exists() for ext in ['.mp4','.partial.mp4','.h264']),
                     'ambiguous unreceipted segment: reconcile or choose a new output revision')
        verify_segments(output,timeline['shots'],receipts,mh,binding,partial=True)
        yield frozen,mh,receipts
    finally:
        lock.unlink() # only the exclusive owner reaches this finally


def publish_new(partial,final):
    """Publish on the same filesystem, refusing an existing target (Python 3.9+)."""
    os.link(partial,final)
    Path(partial).unlink()
