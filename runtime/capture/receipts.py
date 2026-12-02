"""Exact input/revision/profile/frame bindings; never upgrade historical receipts."""
from pathlib import Path
import hashlib,json,re

class ReceiptError(ValueError):
    pass
def need(ok,message):
    if not ok:raise ReceiptError(message)
def sha(path):
    h=hashlib.sha256()
    with Path(path).open('rb') as stream:
        for block in iter(lambda:stream.read(1024*1024),b''):h.update(block)
    return h.hexdigest()
def validate_binding(binding):
    need(isinstance(binding,dict) and set(binding)=={'film_id','scope','revision','source_sha256','profile_sha256'},'exact production binding required')
    for k in ['film_id','scope','revision']:need(isinstance(binding[k],str) and bool(binding[k]),'binding '+k)
    for k in ['source_sha256','profile_sha256']:need(isinstance(binding[k],str) and bool(re.fullmatch('[a-f0-9]{64}',binding[k])),'binding hash '+k)
def safe_path(root,relative):
    p=Path(relative)
    need(not p.is_absolute() and '..' not in p.parts,'unsafe manifest path')
    result=Path(root)/p
    need(result.resolve().is_relative_to(Path(root).resolve()),'manifest path escapes root')
    return result
def manifest(root,paths,binding):
    validate_binding(binding);root=Path(root).resolve();files={}
    for path in paths:
        p=Path(path).resolve();need(p.is_relative_to(root),'input outside repository')
        name=str(p.relative_to(root));need(name not in files,'duplicate manifest input')
        files[name]=sha(p)
    need(bool(files),'empty manifest')
    return dict(schema_version=1,binding=dict(binding),files=dict(sorted(files.items())))
def verify_inputs(root,data,binding):
    validate_binding(binding)
    need(data.get('schema_version')==1 and data.get('binding')==binding,'stale manifest binding')
    need(isinstance(data.get('files'),dict) and bool(data['files']),'manifest files missing')
    for path,digest in data['files'].items():need(sha(safe_path(root,path))==digest,'stale input: '+path)
def verify_browser(receipt,manifest_sha,binding,expected_frames):
    validate_binding(binding)
    need(isinstance(expected_frames,list) and bool(expected_frames) and
         all(type(f) is int and f>=0 for f in expected_frames) and
         expected_frames==sorted(set(expected_frames)),'invalid expected frames')
    need(receipt.get('binding')==binding,'stale browser production/profile')
    need(receipt.get('input_manifest_sha256')==manifest_sha,'stale browser manifest')
    need(receipt.get('expected_frames')==expected_frames,'wrong expected frame list')
    rows=receipt.get('anchors')
    need(isinstance(rows,list) and all(type(r.get('frame')) is int for r in rows) and
         [r['frame'] for r in rows]==expected_frames,'missing, duplicate or reordered browser samples')
    need(receipt.get('pixel_seek_repeat')=='PASS' and receipt.get('errors')==[],'browser error or nondeterminism')
    return rows
def verify_segments(directory,shots,receipts,manifest_sha,binding,*,partial=False):
    validate_binding(binding)
    need(isinstance(receipts,list) and len(receipts)<=len(shots),'segment cardinality')
    if not partial:need(len(receipts)==len(shots),'missing segments')
    for r,s in zip(receipts,shots):
        need(r.get('shot')==s['id'] and r.get('start_frame')==s['start_frame'] and r.get('end_frame')==s['end_frame'],'segment order/range')
        need(r.get('frames')==s['end_frame']-s['start_frame'],'segment frame count')
        need(r.get('binding')==binding and r.get('input_manifest_sha256')==manifest_sha,'stale segment binding')
        need(r.get('status')=='PASS','unverified segment')
        p=safe_path(directory,s['id']+'.mp4')
        need(p.stat().st_size==r.get('bytes') and sha(p)==r.get('sha256'),'stale segment bytes')
    return len(receipts)
