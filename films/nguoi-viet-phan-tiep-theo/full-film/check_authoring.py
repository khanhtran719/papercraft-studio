"""Source-text oracles, including negative mutations; no provider calls."""
import copy
import unittest
from prepare import build, validate, FILM

class SourceTests(unittest.TestCase):
    def setUp(self):
        self.data=build()
    def test_entire_source_and_roles(self):
        validate(self.data)
        self.assertEqual(len(self.data['dispositions']), 102)
        self.assertEqual(sum(d['disposition']=='visual-only' for d in self.data['dispositions']),7)
        for unit,role in [('u020','thao'),('u025','minh'),('u066','an')]:
            self.assertEqual({c['speaker'] for c in self.data['cues'] if c['source_unit_ids']==[unit]}, {role})
        mixed=[c for c in self.data['cues'] if c['source_unit_ids']==['u045']]
        self.assertEqual([(c['speaker'],c['text']) for c in mixed],
                         [('thao','“Chị còn phải biết họ đã đọc cái nào,”'),('narrator','Thảo nói.')])
    def test_order_mutation(self):
        self.data['cues'][4:6]=reversed(self.data['cues'][4:6])
        with self.assertRaises(ValueError): validate(self.data)
    def test_omission_mutation(self):
        self.data['cues'].pop(8)
        with self.assertRaises(ValueError): validate(self.data)
    def test_narrator_cannot_replace_dialogue(self):
        c=next(c for c in self.data['cues'] if c['speaker']=='thao')
        c.update(speaker='narrator',kind='narration',voice_id='vobfq29MDccJJPpsVLHZxV')
        with self.assertRaises(ValueError): validate(self.data)
    def test_no_body_exclusion(self):
        self.data['dispositions'][4]['disposition']='visual-only'
        self.data['cues']=[c for c in self.data['cues'] if c['source_unit_ids']!=['u005']]
        with self.assertRaises(ValueError): validate(self.data)

if __name__=='__main__': unittest.main(verbosity=2)
