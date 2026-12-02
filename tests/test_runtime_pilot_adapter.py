import copy,importlib.util,unittest
from pathlib import Path
from scripts.render_runtime_pilot import compile_pilot,load_adapter,ROOT
class PilotAdapterTests(unittest.TestCase):
 def test_actual_sources_and_measured_cues_compile_without_changes(self):
  for slug,n,count in [('validation-retail',1422,17),('nguoi-viet-phan-tiep-theo',1057,14)]:
   with self.subTest(slug=slug):
    film=ROOT/'films'/slug;t=compile_pilot(film,load_adapter(film/'runtime-pilot'))
    self.assertEqual(t['total_frames'],n);self.assertEqual(len(t['cues']),count)
 def test_film_contacts_reject_wrong_owner_missing_grip_and_nan(self):
  for slug,row,key in [('validation-retail',dict(frame=600,authored_seconds=30,owner='an',anHand=[0,.06,0],bag=[0,0,0]),'anHand'),('nguoi-viet-phan-tiep-theo',dict(frame=300,owner='an',anLeft=[0,.06,0],leftGrip=[0,0,0]),'anLeft')]:
   adapter=load_adapter(ROOT/'films'/slug/'runtime-pilot');self.assertEqual(adapter.contacts([row])['status'],'PASS')
   for mode in ['owner','contact','nan']:
    bad=copy.deepcopy(row)
    if mode=='owner':bad['owner']='customer'
    else:bad[key][1]=1 if mode=='contact' else float('nan')
    with self.subTest(slug=slug,mode=mode),self.assertRaises(ValueError):adapter.contacts([bad])

 def test_shared_mix_preserves_historical_pcm_exactly(self):
  import tempfile
  from runtime.audio.production import mix_stems
  from scripts.render_runtime_pilot import pcm
  for slug,n in [('validation-retail',1422),('nguoi-viet-phan-tiep-theo',1057)]:
   old=ROOT/'films'/slug/'pilot/media'
   with self.subTest(slug=slug),tempfile.TemporaryDirectory() as d:
    out=Path(d)/'mix.wav'
    mix_stems({k:old/(k+'.wav') for k in ['voice','music','ambience','sfx']},out,total_samples=n*1600)
    self.assertTrue(pcm(out)==pcm(old/'mix.wav'),'shared mix changed historical PCM')
