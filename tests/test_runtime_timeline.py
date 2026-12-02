import unittest
from fractions import Fraction
from runtime.timeline.compiler import compile_timeline,frame_samples,sample_frames,TimelineError
class TimelineTests(unittest.TestCase):
 def fixture(self):
  return dict(source_units=[{'id':'u1','read':True,'text':'Hello.'},{'id':'u2','read':True,'text':'Your turn.'}],
              cues=[{'id':'c1','source_unit_ids':['u1'],'text':'Hello.','samples':48001,'audio_sha256':'a'*64,'pause_after_frames':3,'speaker':'one'},
                    {'id':'c2','source_unit_ids':['u2'],'text':'Your turn.','samples':24000,'audio_sha256':'b'*64,'speaker':'two'}],
              shots=[{'id':'s1','start_frame':0,'end_frame':34},{'id':'s2','start_frame':34,'end_frame':49}],actions=[])
 def test_T16_T18_measured_dialogue_and_intentional_pause(self):
  t=compile_timeline(**self.fixture())
  self.assertEqual([(c['start_frame'],c['end_frame']) for c in t['cues']],[(0,31),(34,49)])
  self.assertEqual(t['total_samples'],78400)
  self.assertEqual([c['speaker'] for c in t['cues']],['one','two'])
 def test_T17_action_driven_nonverbal(self):
  t=compile_timeline(source_units=[{'id':'u','text':'She reaches.','read':False}],cues=[],
    shots=[{'id':'s','start_frame':0,'end_frame':41}],actions=[{'id':'reach','start_frame':5,'end_frame':40,'clock':'sequence-absolute'}],timing='action',tail_frames=1)
  self.assertEqual(t['total_frames'],41);self.assertEqual(t['cues'],[])
 def test_T21_cue_reorder_missing_source_and_estimate_rejected(self):
  for mode in ['reorder','missing','estimate','truncate','gap']:
   f=self.fixture()
   if mode=='reorder':f['cues'].reverse()
   if mode=='missing':f['cues'].pop()
   if mode=='estimate':f['cues'][0].pop('samples')
   if mode=='truncate':f['total_frames']=40
   if mode=='gap':f['shots'][1]['start_frame']=35
   with self.subTest(mode=mode),self.assertRaises(TimelineError):compile_timeline(**f)
 def test_split_source_unit_preserves_order_and_complete_text(self):
  f=self.fixture();f['source_units']=[dict(id='u1',read=True,text='Hello. Your turn.')]
  for c in f['cues']:c['source_unit_ids']=['u1']
  self.assertEqual(compile_timeline(**f)['total_frames'],49)
  for mode in ['reorder','omit','duplicate']:
   import copy
   bad=copy.deepcopy(f)
   if mode=='reorder':bad['cues'].reverse()
   if mode=='omit':bad['cues'].pop()
   if mode=='duplicate':bad['cues'][1]['text']='Hello.'
   with self.subTest(mode=mode),self.assertRaises(TimelineError):compile_timeline(**bad)
 def test_rational_clock_boundaries_do_not_accumulate_drift(self):
  for fps in [24,30,60]:
   for rate in [44100,48000]:
    for f in [0,1,100,999999]:
     actual=frame_samples(f,rate,fps);exact=Fraction(f*rate,fps)
     self.assertGreaterEqual(actual,exact);self.assertLess(actual-exact,1)
  self.assertEqual(sample_frames(1601,48000,30),2)
if __name__=='__main__':unittest.main()
