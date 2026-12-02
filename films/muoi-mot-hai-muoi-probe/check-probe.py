from pathlib import Path
import hashlib,importlib.util,json,sys,tempfile
ROOT=Path(__file__).resolve().parents[2];HERE=Path(__file__).resolve().parent;sys.path.insert(0,str(ROOT))
from scripts.new_film import create_film
from runtime.capture.receipts import manifest,verify_inputs,ReceiptError
source=(HERE/'source.txt').read_bytes();meta=json.loads((HERE/'film.json').read_text());mapping=json.loads((HERE/'source-map.json').read_text())
assert hashlib.sha256(source).hexdigest()==meta['source']['sha256']==mapping['source_sha256']
assert source==(ROOT/'films/nguoi-viet-phan-tiep-theo/source.txt').read_bytes()
assert mapping['scope']==['u004'] and len(mapping['cues'])==1 and not mapping['dialogue']
c=mapping['cues'][0];assert c['source_text']==source.decode().splitlines()[6]==c['spoken_text']
assert c['role']=='narration' and c['audio_ref'] is None and c['measured_duration_seconds'] is None
spec=importlib.util.spec_from_file_location('probe_production',HERE/'production.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
_,binding,inputs,_=m.context('r1');frozen=manifest(ROOT,inputs,binding);verify_inputs(ROOT,frozen,binding)
try:m.context('../old')
except ValueError:pass
else:raise AssertionError('unsafe revision')
with tempfile.TemporaryDirectory() as d:
    tmp=Path(d);p=create_film(tmp/'films','probe',HERE/'source.txt');assert (p/'source.txt').read_bytes()==source
    try:create_film(tmp/'films','probe',HERE/'source.txt')
    except FileExistsError:pass
    else:raise AssertionError('overwrote dossier')
    src=tmp/'input';src.write_text('one');snap=manifest(tmp,[src],binding);src.write_text('changed')
    try:verify_inputs(tmp,snap,binding)
    except ReceiptError:pass
    else:raise AssertionError('accepted stale input')
print('PASS intake: preserved source, scoped narrator, overwrite/stale-input/revision refusal')
