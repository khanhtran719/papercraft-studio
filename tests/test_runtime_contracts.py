"""F13/F14 contract regressions. All authority/review data below is synthetic."""
import copy
import hashlib
import json
import unittest
from pathlib import Path

import test_phase018
from runtime.validation.studio import ContractError, validate, validate_cinematic


class ScopeClassificationTests(unittest.TestCase):
    setUp = test_phase018.PilotContracts.setUp
    artifact = test_phase018.PilotContracts.artifact
    snap = test_phase018.PilotContracts.snap
    dep = test_phase018.PilotContracts.dep
    evidence = test_phase018.PilotContracts.evidence
    cinema = test_phase018.PilotContracts.cinema
    design_gate = test_phase018.PilotContracts.design_gate
    binding = test_phase018.PilotContracts.binding
    design = test_phase018.PilotContracts.design
    final = test_phase018.PilotContracts.final
    receipt = test_phase018.PilotContracts.receipt

    def set_scope(self, gate, scope):
        self.state['gates'][gate]['scope'] = scope
        for eid in self.state['gates'][gate]['evidence_ids']:
            next(e for e in self.state['evidence'] if e['id'] == eid)['binding'] = self.binding(scope)

    def pilot(self):
        self.final()
        self.state.update(mode='pilot-only', stage='B', source_approval='PENDING', production_scope='sequence:seq')
        self.state.pop('source_approval_provenance', None)
        self.state['pilot_authorization'] = dict(actor='user', external_provenance='Synthetic pilot request', film_id='test-film', source=self.snap(self.state['artifacts'][0]), scope='sequence:seq')
        for g in ['G1', 'G2']:
            self.set_scope(g, 'sequence:seq')
        for g in ['G3', 'G4']:
            self.state['gates'][g]['status'] = 'NOT_RUN'

    def test_F13_unrelated_pilot_gate_rejected(self):
        self.pilot()
        self.set_scope('G2', 'sequence:other')
        with self.assertRaisesRegex(ContractError, 'scope'):
            validate(self.state, self.root)

    def test_F14_prose_relabel_cannot_drop_narration(self):
        c = self.cinema()
        c['source_units'][1]['kind'] = 'heading'
        c['cues'].pop()
        c['shots'][1]['narration_cue_ids'] = []
        with self.assertRaisesRegex(ContractError, 'classification|read disposition'):
            validate_cinematic(c, self.root / 'source.txt', {})

    def test_F13_same_scope_pilot_and_full_design_controls(self):
        self.pilot()
        self.assertEqual(validate(self.state, self.root)['status'], 'PASS')
        self.set_scope('G1', 'full-film')
        self.assertEqual(validate(self.state, self.root)['status'], 'PASS')

    def test_F13_pilot_cannot_expand_to_full_film(self):
        self.pilot()
        self.set_scope('G1', 'full-film')
        self.set_scope('G2', 'full-film')
        with self.assertRaisesRegex(ContractError, 'scope'):
            validate(self.state, self.root)

    def test_F13_G1_must_cover_active_production(self):
        self.final()
        self.set_scope('G1', 'sequence:seq')
        with self.assertRaisesRegex(ContractError, 'scope'):
            validate(self.state, self.root)

    def test_F13_scoped_revision_can_use_scoped_design(self):
        self.final()
        self.state.update(mode='scoped-revision', production_scope='sequence:seq')
        for gate in ['G1', 'G2', 'G3', 'G4']:
            self.set_scope(gate, 'sequence:seq')
        self.assertEqual(validate(self.state, self.root)['status'], 'PASS')

    def prerequisite(self):
        g2 = self.state['gates']['G2']
        ids = g2['evidence_ids']
        self.state['gates']['G3']['pilot_prerequisite'] = dict(
            binding=self.binding(g2['scope']),
            evidence_snapshots={e['id']: dict(sha256=e['sha256'], targets=copy.deepcopy(e['targets']))
                                for e in self.state['evidence'] if e['id'] in ids},
            reason='Synthetic policy: representative pickup covers the shared contact/cut mechanism.')
        return self.state['gates']['G3']['pilot_prerequisite']

    def test_F13_representative_pilot_needs_explicit_current_policy(self):
        self.final()
        self.set_scope('G2', 'sequence:seq')
        with self.assertRaisesRegex(ContractError, 'prerequisite'):
            validate(self.state, self.root)
        self.prerequisite()
        self.assertEqual(validate(self.state, self.root)['status'], 'PASS')

    def test_F13_stale_pilot_policy_rejected(self):
        self.final()
        self.set_scope('G2', 'sequence:seq')
        valid = copy.deepcopy(self.prerequisite())
        for mutation in ['revision', 'source', 'scope', 'hash', 'target', 'reason']:
            p = copy.deepcopy(valid)
            if mutation == 'revision':
                p['binding']['revision'] += 1
            elif mutation == 'source':
                p['binding']['source']['sha256'] = '0' * 64
            elif mutation == 'scope':
                p['binding']['scope'] = 'sequence:other'
            elif mutation == 'hash':
                next(iter(p['evidence_snapshots'].values()))['sha256'] = '0' * 64
            elif mutation == 'target':
                next(iter(p['evidence_snapshots'].values()))['targets'] = {}
            else:
                p['reason'] = ''
            self.state['gates']['G3']['pilot_prerequisite'] = p
            with self.subTest(mutation=mutation), self.assertRaisesRegex(ContractError, 'prerequisite'):
                validate(self.state, self.root)

    def test_F13_unknown_sequence_and_opaque_scope_rejected(self):
        self.final()
        for scope in ['sequence:missing', 'pilot', 'sequence:seq-extra', 'sequence:', 'full']:
            self.set_scope('G2', scope)
            with self.subTest(scope=scope), self.assertRaisesRegex(ContractError, 'scope'):
                validate(self.state, self.root)

    def omitted(self, disposition='not-spoken'):
        c = self.cinema()
        c['source_units'][1]['kind'] = 'framing'
        c['cues'].pop()
        c['shots'][1]['narration_cue_ids'] = []
        if disposition == 'not-spoken':
            c['coverage_exclusions'] = [dict(source_unit_id='u2', reason='Synthetic reviewed framing')]
        review = dict(schema_version=1, source_sha256=c['source_sha256'],
            source_units_sha256=hashlib.sha256(json.dumps(c['source_units'], ensure_ascii=False,
                sort_keys=True, separators=(',', ':')).encode()).hexdigest(),
            actor='synthetic-reviewer', context='test-context', provenance='Test fixture, not real approval',
            decisions=[dict(source_unit_id='u2', kind='framing', disposition=disposition,
                reason='Synthetic deliberate read decision', beat_ids=['b2'])])
        return c, review

    def check_cinema(self, c, review):
        return validate_cinematic(c, self.root / 'source.txt', {}, classification_review=review)

    def test_F14_explicit_nonspoken_and_visual_only_controls(self):
        for disposition in ['not-spoken', 'visual-only']:
            c, r = self.omitted(disposition)
            self.check_cinema(c, r)

    def test_F14_source_and_unit_snapshots_fail_closed(self):
        c, valid = self.omitted()
        for field in ['source_sha256', 'source_units_sha256']:
            r = copy.deepcopy(valid)
            r[field] = '0' * 64
            with self.subTest(field=field), self.assertRaisesRegex(ContractError, 'classification snapshot'):
                self.check_cinema(c, r)
        c['source_units'][1]['kind'] = 'heading'
        with self.assertRaisesRegex(ContractError, 'classification snapshot'):
            self.check_cinema(c, valid)

    def test_F14_missing_decision_provenance_enum_and_duplicates(self):
        c, valid = self.omitted()
        for mutation in ['empty', 'provenance', 'actor', 'unknown', 'list', 'duplicate', 'read', 'wrong-kind']:
            r = copy.deepcopy(valid)
            if mutation == 'empty':
                r['decisions'] = []
            elif mutation in ['provenance', 'actor']:
                r[mutation] = ''
            elif mutation in ['unknown', 'list', 'read']:
                r['decisions'][0]['disposition'] = [] if mutation == 'list' else mutation
            elif mutation == 'duplicate':
                r['decisions'].append(copy.deepcopy(r['decisions'][0]))
            else:
                r['decisions'][0]['kind'] = 'heading'
            with self.subTest(mutation=mutation), self.assertRaises(ContractError):
                self.check_cinema(c, r)

    def test_F14_visual_only_needs_actual_beat_mapping(self):
        c, r = self.omitted('visual-only')
        r['decisions'][0]['beat_ids'] = ['b1']
        with self.assertRaisesRegex(ContractError, 'mapped beats'):
            self.check_cinema(c, r)

    def test_F14_skipped_heading_cannot_hide_behind_beat_coverage(self):
        c, r = self.omitted()
        c['coverage_exclusions'] = []
        with self.assertRaisesRegex(ContractError, 'coverage exclusion'):
            self.check_cinema(c, r)

    def test_F14_G1_must_target_current_classification_artifact(self):
        c, r = self.omitted()
        self.cinema = lambda: c
        targets, ev = self.design_gate()
        cinematic = next(a for a in targets if a['kind'] == 'cinematic')
        classification = self.artifact('classification', r, 'source_classification',
            deps=[self.dep(self.state['artifacts'][0]), self.dep(cinematic)])
        with self.assertRaisesRegex(ContractError, 'G1 evidence missing source classification'):
            validate(self.state, self.root)
        ev['targets'][classification['id']] = self.snap(classification)
        self.assertEqual(validate(self.state, self.root)['status'], 'PASS')
        classification['status'] = 'STALE'
        with self.assertRaisesRegex(ContractError, 'classification'):
            validate(self.state, self.root)

    def test_F14_spoken_cue_cannot_also_be_marked_not_spoken(self):
        c, r = self.omitted()
        c['cues'].append(self.cinema()['cues'][1])
        with self.assertRaisesRegex(ContractError, 'contradicts spoken'):
            self.check_cinema(c, r)

    def test_real_state_migration_preserves_source_artifacts_and_gate_status(self):
        root = Path(__file__).resolve().parents[1]
        for slug in ['validation-retail', 'validation-transport']:
            with self.subTest(slug=slug):
                film = root / 'films' / slug
                old = json.loads((film / 'history/production-state.r1.json').read_text())
                new = json.loads((film / 'production-state.json').read_text())
                self.assertEqual(validate(new, film, previous=old)['status'], 'PASS')
                self.assertEqual(new['revision'], old['revision'] + 1)
                self.assertEqual(new['gates'], old['gates'])
                self.assertEqual(new['source_approval'], old['source_approval'])
                current = {a['id']: a for a in new['artifacts']}
                for before in old['artifacts']:
                    self.assertEqual(current[before['id']], before)
                    self.assertEqual(hashlib.sha256((film / before['path']).read_bytes()).hexdigest(), before['sha256'])
