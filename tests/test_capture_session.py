import copy,json,tempfile,unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from runtime.capture.session import capture_session,save_new,publish_new
from runtime.capture.receipts import sha,ReceiptError

class CaptureSessionTests(unittest.TestCase):
 def setUp(self):
  self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup);self.root=Path(self.tmp.name)
  self.input=self.root/'scene.js';self.input.write_text('scene');self.out=self.root/'render'
  self.binding=dict(film_id='film',scope='sequence:s',revision='r1',source_sha256='a'*64,profile_sha256='b'*64)
  self.timeline=dict(fps=30,width=64,height=64,total_frames=2,shots=[dict(id='s1',start_frame=0,end_frame=1),dict(id='s2',start_frame=1,end_frame=2)])
 def session(self,**kw):
  return capture_session(self.root,self.out,self.binding,[self.input],self.timeline,[0,1],'f=>({frame:f})',**kw)
 def test_verified_prefix_recovery_and_no_overwrite(self):
  with self.session() as (_,mh,rows):
   movie=self.out/'s1.mp4';movie.write_bytes(b'completed')
   r=dict(shot='s1',start_frame=0,end_frame=1,frames=1,binding=self.binding,input_manifest_sha256=mh,status='PASS',bytes=9,sha256=sha(movie))
   save_new(self.out/'s1.receipt.json',r)
  before=movie.read_bytes()
  with self.session(resume=True) as (_,_,rows):self.assertEqual(rows,[r])
  self.assertEqual(movie.read_bytes(),before)
  with self.assertRaises(FileExistsError):
   with self.session():pass
 def test_partial_without_receipt_is_not_reused(self):
  with self.session():pass
  (self.out/'s1.partial.mp4').write_bytes(b'incomplete')
  with self.assertRaisesRegex(ReceiptError,'ambiguous'):
   with self.session(resume=True):pass
 def test_changed_inputs_or_in_memory_timeline_block_resume(self):
  with self.session():pass
  self.input.write_text('changed')
  with self.assertRaisesRegex(ReceiptError,'stale'):
   with self.session(resume=True):pass
  self.input.write_text('scene');self.timeline['width']=128
  with self.assertRaisesRegex(ReceiptError,'stale'):
   with self.session(resume=True):pass
 def test_live_owner_excludes_second_worker(self):
  def contender():
   with self.session(resume=True):return 'unexpected'
  with self.session():
   with ThreadPoolExecutor(max_workers=1) as pool:
    with self.assertRaises(FileExistsError):pool.submit(contender).result()
   self.assertTrue((self.out/'.capture.lock').exists())
  self.assertFalse((self.out/'.capture.lock').exists())
 def test_unsafe_shot_or_out_of_range_sample_fails_before_write(self):
  self.timeline['shots'][0]['id']='../escape'
  with self.assertRaises(ValueError):
   with self.session():pass
  self.assertFalse(self.out.exists())

 def test_publish_refuses_existing_delivery_and_keeps_partial(self):
  partial=self.root/'partial.mp4';final=self.root/'final.mp4';partial.write_bytes(b'new')
  publish_new(partial,final);self.assertFalse(partial.exists());self.assertEqual(final.read_bytes(),b'new')
  partial.write_bytes(b'other')
  with self.assertRaises(FileExistsError):publish_new(partial,final)
  self.assertEqual(final.read_bytes(),b'new');self.assertEqual(partial.read_bytes(),b'other')
