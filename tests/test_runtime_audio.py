import copy,json,tempfile,unittest,wave
from pathlib import Path
from runtime.audio.production import voice_key,validate_cache,write_pcm,measure_pcm,assemble_pcm,subtitles
class AudioTests(unittest.TestCase):
 def setUp(self):
  self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup);self.root=Path(self.tmp.name)
  self.u=dict(text='Hello.',language='en',provider='fixture',voice_id='voice',model_version='v1',rate=1,pitch=0,processing={'trim':False},pronunciation={},output={'channels':1,'sample_rate':48000,'sample_width':2})
 def test_T19_every_resolved_voice_input_affects_cache(self):
  key=voice_key(self.u)
  for name,value in [('text','Hi.'),('language','vi'),('provider','other'),('voice_id','two'),('model_version','v2'),('rate',.9),('pitch',1),('processing',{'trim':True}),('pronunciation',{'Hello':'Hullo'}),('output',{'channels':2,'sample_rate':48000,'sample_width':2})]:
   c=copy.deepcopy(self.u);c[name]=value
   with self.subTest(name=name):self.assertNotEqual(voice_key(c),key)
 def test_T20_cache_checks_actual_wav_and_identity(self):
  path=self.root/'v.wav';receipt=self.root/'v.json';write_pcm(path,b'\x01\x00'*2000,sample_rate=48000,channels=1)
  m=measure_pcm(path);receipt.write_text(json.dumps({'key':voice_key(self.u),'sha256':m['sha256'],'samples':m['samples']}))
  self.assertTrue(validate_cache(path,receipt,self.u))
  data=bytearray(path.read_bytes());data[-1]^=1;path.write_bytes(data)
  self.assertFalse(validate_cache(path,receipt,self.u))
 def test_assembly_padding_endpoints_and_no_overwrite(self):
  wav=self.root/'v.wav';write_pcm(wav,b'\x01\x00'*1601,sample_rate=48000,channels=1);m=measure_pcm(wav)
  cue=dict(id='c',audio='v.wav',audio_sha256=m['sha256'],samples=1601,start_frame=1,end_frame=3,text='Hello.')
  out=self.root/'voice.wav';assembled=assemble_pcm([cue],4,fps=30,sample_rate=48000,channels=1,root=self.root,output=out)
  self.assertEqual(assembled['samples'],6400)
  with wave.open(str(out),'rb') as w:data=w.readframes(w.getnframes())
  self.assertEqual(data[:3200],bytes(3200));self.assertEqual(data[3200:6402],b'\x01\x00'*1601)
  self.assertIn('00:00:00,033 --> 00:00:00,100',subtitles([cue],30))
  with self.assertRaises(FileExistsError):assemble_pcm([cue],4,fps=30,sample_rate=48000,channels=1,root=self.root,output=out)
  with self.assertRaises(ValueError):assemble_pcm([cue,cue],4,fps=30,sample_rate=48000,channels=1,root=self.root,output=self.root/'bad.wav')
if __name__=='__main__':unittest.main()
