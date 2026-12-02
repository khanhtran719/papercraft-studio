"""Film-owned contact oracle and scoped source selection, no IO at import."""
import math
FILM_ID='FLAGSHIP-014'
SCOPE='sequence:n014-mentor'
UNIT_IDS=[f'u{i:03}' for i in range(63,69)]
DIAGNOSTICS="""f=>{const s=pilotSeek(f),a=pilotAssets,V=pilotHarness.THREE.Vector3;a.root.updateMatrixWorld(true);return {frame:f,owner:s.laptopOwner,anLeft:a.characters.an.arms[-1].hand.getWorldPosition(new V()).toArray(),leftGrip:a.laptop.localToWorld(new V(-.62,.09,-.2)).toArray()}}"""
def frames(t):
 a=t['action_frames'];return sorted(set(t['review_frames']+list(range(a['reach_start'],a['withdraw_end']+1))+list(range(0,t['total_frames'],30))))
def contacts(rows):
 deviations=[]
 for r in rows:
  if r['owner']!='an':raise ValueError('laptop ownership')
  d=abs(math.dist(r['anLeft'],r['leftGrip'])-.06)
  if not math.isfinite(d) or d>=1e-6:raise ValueError('laptop contact')
  deviations.append(d)
 return dict(status='PASS',samples=len(rows),max_error_units=max(deviations))
