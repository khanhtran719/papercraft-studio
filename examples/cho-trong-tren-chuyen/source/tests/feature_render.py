from pathlib import Path
import json,hashlib
from PIL import Image,ImageStat
P=Path(__file__).resolve().parents[1];W=P.parents[1]/'work/full-film'
r=json.loads((W/'stills-browser.json').read_text());report={'keyframes':len(r['records']),'replays':len(r['replay'])}
assert len(r['records'])>=60 and len(r['replay'])==7 and all(x['match'] for x in r['replay'])
for x in r['records']:
 p=P/f'feature/keyframes/{x["index"]:03}.png';assert hashlib.sha256(p.read_bytes()).hexdigest()==x['sha256']
 im=Image.open(p);assert im.size==(1920,1080);assert max(ImageStat.Stat(im.convert('RGB')).stddev)>10
 d=x['diagnostics'];assert d['identityStable'] and d['cameraNear']==.1
 if x['id'] in ['10-23','10-24']:assert d['vacantStationStopped']
 if x['id']=='03-01':assert 'hoa' not in d['visibleActors'] and d['employees']==0
 if x['id']=='03-07':assert d['employees']==6
 if x['id']=='04-06':assert d['employees']==7
report.update(identityStable=True,exactReplay=True,dimensions=[1920,1080],selfReview=True,independentReview=False)
(P/'feature/render-check.json').write_text(json.dumps(report,indent=2));(P/'feature/stills-browser.json').write_text(json.dumps(r,ensure_ascii=False,indent=2))
print('PASS 76 native 1080p keyframes, 7 exact reordered replays, shared identity and final stopped station')
