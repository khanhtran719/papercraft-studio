"""Real pre-production cases, portable source fixtures; no upstream or media required."""
import copy
import hashlib
import json
import shutil
import tempfile
import unittest
from pathlib import Path
from runtime.validation.studio import load_json, validate, ContractError, validate_cinematic
ROOT=Path(__file__).resolve().parents[1]


class ForwardTests(unittest.TestCase):
    def test_two_domains_full_source_and_fresh_dossiers(self):
        for slug,chapters in [('validation-retail',8),('validation-transport',9)]:
            with self.subTest(slug=slug):
                root=ROOT/'films'/slug;state=load_json(root/'production-state.json');c=load_json(root/'cinematic.json')
                self.assertEqual(validate(state,root)['status'],'PASS')
                self.assertEqual(len(c['chapters']),chapters)
                self.assertEqual(hashlib.sha256((root/'source.txt').read_bytes()).hexdigest(),load_json(root/'script-provenance.json')['sha256'])
                self.assertEqual(state['gates']['G1']['status'],'HOLD')
                self.assertTrue(all(state['gates'][g]['status']=='NOT_RUN' for g in ['G2','G3','G4']))
                self.assertEqual(state['source_approval'],'PENDING')
                self.assertTrue(all(s['timing']['kind']=='estimate' for s in c['shots']))

    def test_samples_are_continuous_source_sequences_and_actions_cross_cuts(self):
        for slug in ['validation-retail','validation-transport']:
            root=ROOT/'films'/slug;c=load_json(root/'cinematic.json');us={u['id']:u for u in c['source_units']}
            detail=[q for q in c['sequences'] if q['detail']=='shot'];self.assertGreaterEqual(len(detail),3)
            for seq in detail:
                refs={u for b in c['beats'] if b['scene_id']=='sc-'+seq['id'] for u in b['source_unit_ids']}
                self.assertEqual(len({us[u]['chapter_id'] for u in refs}),1)
                lo=min(us[u]['line_start'] for u in refs);hi=max(us[u]['line_end'] for u in refs)
                expected={u['id'] for u in us.values() if u['kind']=='narration' and lo<=u['line_start']<=hi}
                self.assertEqual(refs,expected)
            self.assertTrue(any(len(a['shot_ids'])>1 for a in c['actions']))

    def test_real_case_lost_source_mapping_and_owner_reset_are_detected(self):
        root=ROOT/'films/validation-retail';c=load_json(root/'cinematic.json')
        # Select final source unit so a bug hiding an omitted ending cannot pass.
        last=c['source_units'][-1]['id']
        c['beats']=[dict(b,source_unit_ids=[u for u in b['source_unit_ids'] if u!=last]) for b in c['beats']]
        with self.assertRaises(ContractError): validate_cinematic(c,root/'source.txt',{},classification_review=load_json(root/'source-classification.json'))
        c=load_json(root/'cinematic.json');c['shots'][3]['entry_state']['bag.owner']='shop4'
        with self.assertRaisesRegex(ContractError,'continuity'): validate_cinematic(c,root/'source.txt',{},classification_review=load_json(root/'source-classification.json'))
