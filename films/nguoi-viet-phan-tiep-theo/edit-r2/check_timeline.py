import json,unittest
from pathlib import Path
from timeline import build,patches
ROOT=Path(__file__).resolve().parent
class EditContract(unittest.TestCase):
 def setUp(self):
  self.original=json.loads((ROOT.parent/'full-film/timeline.json').read_text());self.edit=build(self.original)
 def test_only_authorized_cues_removed_and_exact_time_shift(self):
  e=self.edit;o=self.original
  self.assertEqual(e['removed_cue_ids'],['f014-c0001','f014-c0002']);self.assertEqual(len(e['cues']),270)
  self.assertEqual(e['total_frames'],28944);self.assertEqual(e['cues'][0]['start_frame'],183)
  for a,b in zip(o['cues'][2:],e['cues']):
   self.assertEqual(a['text'],b['text']);self.assertEqual(a['audio_sha256'],b['audio_sha256']);self.assertEqual(a['samples'],b['samples'])
   self.assertEqual(b['start_frame']-a['start_frame'],-178);self.assertEqual(b['end_frame']-a['end_frame'],-178)
 def test_gapless_picture_and_all_legacy_banners_replaced(self):
  e=self.edit;end=0
  for s in e['shots']:
   self.assertEqual(s['start_frame'],end);self.assertGreater(s['end_frame'],end);end=s['end_frame']
   if not s['render']:
    old=next(x for x in self.original['shots'] if x['id']==s['source_shot'])
    for c in e['chapters']:self.assertFalse(old['start_frame']<c['legacy_start_frame']+135 and old['end_frame']>c['legacy_start_frame'])
  self.assertEqual(end,e['total_frames']);self.assertEqual(e['shots'][0]['end_frame'],283)
 def test_patch_mapping_has_no_unrequested_gap_frames(self):
  p=patches(self.edit);end=0
  for s in p['shots']:
   self.assertEqual(s['start_frame'],end);self.assertEqual(s['end_frame']-s['start_frame'],s['edit_end_frame']-s['edit_start_frame']);end=s['end_frame']
  self.assertEqual(end,p['total_frames']);self.assertLess(end,3000)
 def test_reject_different_source_contract(self):
  self.original['fps']=24
  with self.assertRaises(ValueError):build(self.original)
  self.original['fps']=30;self.original['cues'][0]['source_unit_ids']=['u004']
  with self.assertRaises(ValueError):build(self.original)
if __name__=='__main__':unittest.main(verbosity=2)
