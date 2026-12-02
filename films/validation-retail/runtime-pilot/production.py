"""Film-owned bag contact oracle, not a shared store/character assumption."""
import math
FILM_ID='FLAGSHIP-010'
SCOPE='sequence:r-open'
UNIT_IDS=[f'u{i:03}' for i in range(4,8)]
DIAGNOSTICS="""f=>{const s=pilotSeek(f),a=pilotAssets,V=pilotHarness.THREE.Vector3;a.root.updateMatrixWorld(true);return {frame:f,owner:s.bagOwner,authored_seconds:s.t,anHand:a.characters.an.arms[-1].hand.getWorldPosition(new V()).toArray(),customerHand:a.characters.customer.arms[1].hand.getWorldPosition(new V()).toArray(),bag:a.bag.position.toArray()}}"""
def frames(t):
 a=t['action_frames'];return sorted(set(t['review_frames']+list(range(a['pickup']-1,a['settle']+2))+list(range(0,t['total_frames'],30))))
def contacts(rows):
 deviations=[]
 for r in rows:
  expected='counter' if r['authored_seconds']<28.3 else 'an' if r['authored_seconds']<35.7 else 'customer'
  if r['owner']!=expected:raise ValueError('bag ownership')
  if expected=='counter':continue
  d=abs(math.dist(r[expected+'Hand'],r['bag'])-.06)
  if not math.isfinite(d) or d>=1e-6:raise ValueError('bag contact')
  deviations.append(d)
 return dict(status='PASS',samples=len(rows),contact_samples=len(deviations),max_error_units=max(deviations))
