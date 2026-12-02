import unittest,copy
from receipt_checks import verify_browser
class ReceiptChecks(unittest.TestCase):
 def setUp(self):
  self.row={'input_manifest_sha256':'current','expected_frames':[1,2],'pixel_seek_repeat':'PASS','errors':[],'anchors':[{'frame':f,'owner':'an','anLeft':[0,0,.06],'leftGrip':[0,0,0]} for f in [1,2]]}
 def test_valid_binding_and_rendered_contact(self):self.assertAlmostEqual(verify_browser(self.row,'current',[1,2]),0)
 def test_stale_manifest_rejected(self):
  with self.assertRaisesRegex(AssertionError,'Stale'):verify_browser(self.row,'new-revision',[1,2])
 def test_missing_or_reordered_sample_rejected(self):
  for rows in [self.row['anchors'][:1],self.row['anchors'][::-1],self.row['anchors']*2]:
   changed=copy.deepcopy(self.row);changed['anchors']=rows
   with self.assertRaises(AssertionError):verify_browser(changed,'current',[1,2])
 def test_wrong_contact_rejected(self):
  self.row['anchors'][0]['anLeft']=[0,0,.20]
  with self.assertRaises(AssertionError):verify_browser(self.row,'current',[1,2])
if __name__=='__main__':unittest.main()
