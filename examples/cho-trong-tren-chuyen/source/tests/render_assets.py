from pathlib import Path
import json,hashlib,math,importlib.util
from PIL import Image
ROOT=Path(__file__).resolve().parents[1];CAP=ROOT.parents[1]/'work/workshop-captures'
report=json.loads((CAP/'assets/report.json').read_text());assert report['errors']==[];assert len(report['records'])==20
ids=None
for r in report['records']:
 p=CAP/f"assets/{r['frame']:04d}.png";im=Image.open(p);im.load();assert im.size==(1920,1080)
 d=r['diagnostics'];assert d['identityStable'];assert len(set(d['assetIds']))==len(d['assetIds'])
 if ids is None:ids=d['assetIds']
 assert ids==d['assetIds']
 assert all(e<1e-6 for e in d['gripErrors'])
 assert all(math.isfinite(x)for hand in d['handPositions'].values()for point in hand.values()for x in point)
byname={r['name']:r for r in report['records']}
assert byname['workshop-opening']['diagnostics']['workerCount']==6
for n in ['workshop-busy','workshop-crisis','workshop-balanced']:assert byname[n]['diagnostics']['workerCount']==7
def sha(i):return hashlib.sha256((CAP/f'assets/{i:04d}.png').read_bytes()).hexdigest()
assert sha(12)==sha(18),'Inspection after switching states must replay exactly'
assert sha(0)==sha(19),'Workshop must return to identical balanced state'
assert len({sha(i)for i in [0,1,2,17]})==4,'Four modes must differ visually'
spec=importlib.util.spec_from_file_location('server',ROOT/'tools/serve.py');server=importlib.util.module_from_spec(spec);spec.loader.exec_module(server)
for route in ['/capture/assets/../../bad.png','/capture/invalid/0001.png','/capture/assets/code.js','/capture/assets/0900.png']:
 try:server.destination(route)
 except ValueError:pass
 else:raise AssertionError(route)
assert server.destination('/capture/assets/0019.png')==CAP/'assets/0019.png'
print('PASS 20 PNGs, 4 modes, stable identities, 6/7 worker states, garment grips, 2 exact replays, confined capture paths')
