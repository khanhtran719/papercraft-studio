"""Scope arithmetic and failure-path checks; no network or media mutation."""
import copy
import unittest
from production import scope_timeline,context,contacts
from prepare import HERE,load

class ScopeTests(unittest.TestCase):
    def setUp(self):self.full=load(HERE/'timeline.json')
    def test_whole_film_preserves_every_cue_and_frame(self):
        t=scope_timeline(self.full,'full')
        self.assertEqual(t['total_frames'],29122)
        self.assertEqual(t['cues'],self.full['cues'])
        self.assertEqual(t['shots'],self.full['shots'])
    def test_phone_scope_retains_original_absolute_action_time(self):
        t=scope_timeline(self.full,'phone')
        self.assertEqual((t['offset_frames'],t['total_frames']),(7395,1930))
        self.assertEqual(t['shots'][0]['start_frame'],0)
        self.assertEqual(t['shots'][-1]['end_frame'],1930)
        original={c['id']:c for c in self.full['cues']}
        for c in t['cues']:
            self.assertEqual(c['start_frame']+7395,original[c['id']]['start_frame'])
            self.assertEqual(c['end_frame']-c['start_frame'],original[c['id']]['end_frame']-original[c['id']]['start_frame'])
            self.assertEqual(c['samples'],original[c['id']]['samples'])
    def test_partial_sentence_at_scope_boundary_is_rejected(self):
        seq=next(s for s in self.full['sequences'] if s['id']=='launch')
        seq['start_frame']+=30
        with self.assertRaises(ValueError):scope_timeline(self.full,'phone')
    def test_unsafe_revision_rejected(self):
        with self.assertRaises(ValueError):context('../other','opening')
    def test_actual_unreachable_hand_rejected(self):
        row=dict(frame=0,globalFrame=0,visible=['minh'],state=dict(sequence='export',laptop=[0,0,0],poses={'minh':{'left':[0,0,0],'right':[1,0,0]}}),actualHands={'minh':{'left':[0,0,0],'right':[1,0,0]}},propPosition=[0,0,0])
        self.assertEqual(contacts([row])['status'],'PASS')
        row['actualHands']['minh']['right']=[2,0,0]
        with self.assertRaises(ValueError):contacts([row])
    def test_empty_evidence_rejected(self):
        with self.assertRaises(ValueError):contacts([])

if __name__=='__main__':unittest.main(verbosity=2)
