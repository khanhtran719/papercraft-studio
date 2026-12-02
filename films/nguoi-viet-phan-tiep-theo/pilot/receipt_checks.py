"""Film-local receipt binding, including the stale-browser-receipt gap found in r5."""
import math

def expected_frames(tl):
 a=tl['action_frames']
 return sorted(set(tl['review_frames']+list(range(a['reach_start'],a['withdraw_end']+1))+list(range(0,tl['total_frames'],30))))

def verify_browser(checks,manifest_sha,frames):
 assert checks.get('input_manifest_sha256')==manifest_sha,'Stale browser receipt manifest'
 assert checks.get('expected_frames')==frames,'Wrong expected frame set'
 rows=checks['anchors'];assert [r['frame'] for r in rows]==frames,'Missing, duplicated or reordered rendered samples'
 assert checks['pixel_seek_repeat']=='PASS' and not checks['errors']
 deviations=[]
 for r in rows:
  assert r['owner']=='an'
  error=abs(math.dist(r['anLeft'],r['leftGrip'])-.06)
  assert error<1e-6,(r['frame'],error)
  deviations.append(error)
 return max(deviations)
