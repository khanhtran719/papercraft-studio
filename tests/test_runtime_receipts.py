import copy,json,tempfile,unittest
from pathlib import Path
from runtime.capture.receipts import manifest,verify_inputs,verify_browser,verify_segments,sha,ReceiptError
class ReceiptTests(unittest.TestCase):
 def setUp(self):
  self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup);self.p=Path(self.tmp.name)
  self.binding=dict(film_id='film',scope='sequence:s',revision='r1',source_sha256='a'*64,profile_sha256='b'*64)
  self.r=dict(binding=self.binding,input_manifest_sha256='c'*64,expected_frames=[0,10,20],anchors=[{'frame':f} for f in [0,10,20]],pixel_seek_repeat='PASS',errors=[])
 def test_T22_T23_exact_frames_and_current_binding(self):
  self.assertEqual(len(verify_browser(self.r,'c'*64,self.binding,[0,10,20])),3)
  for mode in ['stale','missing','duplicate','reorder','profile','source','revision','bool','expected']:
   r=copy.deepcopy(self.r)
   if mode=='stale':r['input_manifest_sha256']='d'*64
   elif mode=='missing':r['anchors'].pop()
   elif mode=='duplicate':r['anchors'].append(r['anchors'][-1])
   elif mode=='reorder':r['anchors'].reverse()
   elif mode in ['profile','source']:r['binding'][mode+'_sha256']='d'*64
   elif mode=='revision':r['binding']['revision']='r0'
   elif mode=='bool':r['anchors'][0]['frame']=False
   else:r['expected_frames']=[0,20]
   with self.subTest(mode=mode),self.assertRaises(ReceiptError):verify_browser(r,'c'*64,self.binding,[0,10,20])
 def test_T24_segments_exact_order_bytes_and_revision(self):
  p=self.p/'s1.mp4';p.write_bytes(b'fixture-media')
  shots=[dict(id='s1',start_frame=0,end_frame=21)]
  r=dict(shot='s1',start_frame=0,end_frame=21,frames=21,binding=self.binding,input_manifest_sha256='c'*64,status='PASS',bytes=p.stat().st_size,sha256=sha(p))
  self.assertEqual(verify_segments(self.p,shots,[r],'c'*64,self.binding),1)
  for field,value in [('input_manifest_sha256','d'*64),('end_frame',22),('sha256','d'*64),('bytes',0)]:
   bad=copy.deepcopy(r);bad[field]=value
   with self.subTest(field=field),self.assertRaises(ReceiptError):verify_segments(self.p,shots,[bad],'c'*64,self.binding)
  self.assertEqual(verify_segments(self.p,shots,[],'c'*64,self.binding,partial=True),0)
  with self.assertRaises(ReceiptError):verify_segments(self.p,shots,[],'c'*64,self.binding)
 def test_T25_post_input_mutation_rejected(self):
  p=self.p/'input.txt';p.write_text('original')
  m=manifest(self.p,[p],self.binding);verify_inputs(self.p,m,self.binding)
  p.write_text('new')
  with self.assertRaises(ReceiptError):verify_inputs(self.p,m,self.binding)
if __name__=='__main__':unittest.main()
