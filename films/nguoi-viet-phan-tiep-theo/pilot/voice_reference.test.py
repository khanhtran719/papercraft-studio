import importlib.util, pathlib, tempfile, unittest, json, wave
P=pathlib.Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location('voice_reference', P/'voice_reference.py')
v=importlib.util.module_from_spec(spec);spec.loader.exec_module(v)
class VoiceReferenceTests(unittest.TestCase):
 def test_cache_identity_binds_text_provider_and_settings(self):
  a=v.cache_key('Xin chào.',v.PROFILE)
  self.assertNotEqual(a,v.cache_key('Chào bạn.',v.PROFILE))
  self.assertNotEqual(a,v.cache_key('Xin chào.',{**v.PROFILE,'language':'en'}))
  self.assertNotEqual(a,v.cache_key('Xin chào.',{**v.PROFILE,'base_tempo':1.0}))
 def test_missing_or_tampered_cache_fails_closed(self):
  with tempfile.TemporaryDirectory() as d:
   p=pathlib.Path(d)/'cue.wav';r=p.with_suffix('.json')
   self.assertFalse(v.valid_cache(p,r,'expected'))
   with wave.open(str(p),'wb') as w:w.setparams((1,2,48000,0,'NONE','none'));w.writeframes(b'\0\0'*48000)
   r.write_text(json.dumps({'key':'expected','sha256':v.sha(p)}))
   self.assertTrue(v.valid_cache(p,r,'expected'))
   self.assertFalse(v.valid_cache(p,r,'wrong'))
   p.write_bytes(b'tampered');self.assertFalse(v.valid_cache(p,r,'expected'))
 def test_pause_semantics_match_reference(self):
  q={'text':'Xong.','source_unit_id':'u004'}
  self.assertEqual(v.pause_after(q,{'source_unit_id':'u004'}),.4)
  self.assertEqual(v.pause_after(q,{'source_unit_id':'u005'}),.64)
  self.assertEqual(v.pause_after(q,None),.55)
 def test_source_coverage_exact_and_ordered(self):
  rows=json.loads((P/'narration-script.json').read_text())['cues']
  source=' '.join((P/'source-excerpt.txt').read_text().split())
  self.assertEqual(' '.join(c['text'] for c in rows),source)
  rows[0],rows[1]=rows[1],rows[0]
  self.assertNotEqual(' '.join(c['text'] for c in rows),source)
if __name__=='__main__':unittest.main()
