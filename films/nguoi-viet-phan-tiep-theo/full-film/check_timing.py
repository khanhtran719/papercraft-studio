"""Frame endpoint regression with independent sample-count arithmetic."""
import copy
import unittest
from timing import compile_frames

class TimingTests(unittest.TestCase):
    def setUp(self):
        self.rows=[dict(id='c1',source_unit_ids=['u1'],text='Một câu.',samples=48001,
                       audio_sha256='a'*64,pause_after_frames=2)]
        self.mapping=dict(source_sha256='b'*64,dispositions=[dict(source_unit_id='u1',text='Một câu.',disposition='read')])
        self.plan=dict(sequences=[dict(id='opening',source_unit_ids=['u1'],shots=[dict(id='s1',trigger_cue='c1')])])
    def test_tail_included_once(self):
        t=compile_frames(self.rows,self.mapping,self.plan)
        # 18 lead + ceil(48001/1600)=31 voice + 2 pause + 45 tail.
        self.assertEqual(t['total_frames'],96)
        self.assertEqual(t['total_samples'],153600)
        self.assertEqual(t['cues'][0]['start_sample'],28800)
        self.assertEqual(t['cues'][0]['end_frame'],49)
        self.assertEqual(t['shots'][-1]['end_frame'],96)
        self.assertEqual(t['actions'][-1]['end_frame'],96)
    def test_missing_audio_measurement_rejected(self):
        self.rows[0]['samples']=0
        with self.assertRaises(ValueError):compile_frames(self.rows,self.mapping,self.plan)
    def test_source_omission_rejected(self):
        self.mapping['dispositions'].append(dict(source_unit_id='u2',text='Câu cuối.',disposition='read'))
        with self.assertRaises(ValueError):compile_frames(self.rows,self.mapping,self.plan)

if __name__=='__main__':unittest.main(verbosity=2)
