"""Bounded projection contract on isolated filesystem fixtures."""
import copy
import json
from pathlib import Path
import subprocess
import sys
import unittest

from runtime.validation import state_io as io
from runtime.validation.studio import ContractError, sha
from test_studio_packets import PacketTests as _PacketTests
from test_output_reservations import ReservationTests as _ReservationTests

ROOT = Path(__file__).resolve().parents[1]


def size(packet):
    return len(json.dumps(packet, ensure_ascii=False, allow_nan=False).encode('utf-8'))


class ProjectionTests(unittest.TestCase):
    setUp = _PacketTests.setUp
    artifact = _PacketTests.artifact
    snap = _PacketTests.snap
    task = _PacketTests.task
    packet = _PacketTests.packet
    save = _PacketTests.save
    observation = _PacketTests.observation

    def test_large_inventory_blocker_packet_and_cli(self):
        self.packet()
        self.artifact('profile', kind='profile')
        for number in range(80):
            self.artifact('unrelated-%03d' % number, data='unrelated inventory')
        self.state['findings'] = [dict(id='cap', severity='MAJOR', blocking=True,
            status='OPEN', summary='Repair output', locator='output', affected=['output'])]
        self.save()
        before = (self.root/'production-state.json').read_bytes()
        diagnostic, state = io.inspect_state(self.root)
        self.assertEqual(diagnostic['validation']['status'], 'PASS')
        self.assertGreater(size(diagnostic), 16000)
        for fn in (io.handoff, io.reconcile_plan):
            h = fn(self.root, expected_revision=1, expected_scope='full-film')
            self.assertLessEqual(size(h), 16000)
            self.assertEqual(h['action'], 'RESOLVE_FINDINGS')
            for key in ('revision','state_sha256','scope','source_approval','authority','gates','blockers','candidates','validation'):
                self.assertEqual(h[key], diagnostic[key], key)
            self.assertEqual(h['findings'], state['findings'])
            refs = {a['id']: a for a in h['artifacts']}
            self.assertEqual(set(refs), {'source', 'profile', 'output'})
            for artifact in state['artifacts']:
                if artifact['id'] in refs:
                    self.assertEqual(refs[artifact['id']], io.artifact_ref(artifact))
            self.assertIsNone(h['task']); self.assertFalse(h['dispatch'])
        cli = subprocess.run([sys.executable, str(ROOT/'scripts/studio.py'), 'handoff', str(self.root),
            '--expected-revision','1','--scope','full-film'], capture_output=True, text=True)
        self.assertEqual(cli.returncode, 0, cli.stderr)
        self.assertEqual(json.loads(cli.stdout)['action'], 'RESOLVE_FINDINGS')
        self.assertEqual((self.root/'production-state.json').read_bytes(), before)

    def test_relevant_refs_once_unrelated_inventory_excluded(self):
        t = self.packet()
        self.artifact('profile', kind='profile')
        self.artifact('unrelated', data='unrelated')
        self.save()
        h = io.handoff(self.root, observation=self.observation())
        self.assertEqual(h['action'], 'WORK_PACKET')
        self.assertEqual(h['task']['inputs'], [io.artifact_ref(self.state['artifacts'][0])])
        self.assertEqual(h['task']['outputs'][0]['id'], t['outputs'][0])
        self.assertEqual([a['id'] for a in h['artifacts']], ['profile'])

    def test_all_blockers_and_explicit_candidate_issues_survive(self):
        self.packet()
        self.state['findings'] = [dict(id='issue', severity='MAJOR', blocking=True, status='OPEN', summary='Repair output', locator='output', affected=['output'])]
        self.state['outstanding_decisions'] = [dict(id='decision', blocking=True, summary='Choose', scope=['source'])]
        self.save()
        (self.root/'orphan').write_text('not adopted')
        options = dict(candidates=['orphan','missing'], observation=self.observation())
        diagnostic, _ = io.inspect_state(self.root, **options)
        h = io.handoff(self.root, **options)
        self.assertEqual(h['blockers'], diagnostic['blockers'])
        self.assertEqual(h['candidates'], diagnostic['candidates'])
        self.assertEqual(h['findings'], self.state['findings'])
        self.assertEqual(h['outstanding_decisions'], self.state['outstanding_decisions'])
        self.assertEqual(h['action'], 'RESOLVE_FINDINGS'); self.assertIsNone(h['task'])

    def test_invalid_finding_keeps_diagnostics_without_crashing(self):
        self.packet()
        self.state['findings'] = [dict(id='broken', severity='MAJOR', blocking=True,
            status='OPEN', summary='Missing affected must remain invalid', locator='output')]
        self.save()
        before = (self.root/'production-state.json').read_bytes()
        diagnostic, _ = io.inspect_state(self.root)
        self.assertEqual(diagnostic['validation']['status'], 'BLOCKED')
        self.assertIn('finding missing affected', diagnostic['validation']['error'])
        for fn in (io.handoff, io.reconcile_plan):
            h = fn(self.root)
            self.assertEqual(h['validation'], diagnostic['validation'])
            self.assertEqual(h['blockers'], diagnostic['blockers'])
            self.assertEqual(h['artifacts'], diagnostic['artifacts'])
            self.assertEqual(h['action'], 'RECONCILE_INPUTS')
            self.assertIsNone(h['task']); self.assertFalse(h['dispatch'])
        self.assertEqual((self.root/'production-state.json').read_bytes(), before)

    def test_relevant_oversize_refuses_instead_of_truncating(self):
        self.packet()
        self.state['findings'] = [dict(id='large', severity='MAJOR', blocking=True, status='OPEN', summary='x'*17000, locator='output', affected=['output'])]
        self.save()
        for fn in (io.handoff, io.reconcile_plan):
            with self.assertRaisesRegex(ContractError, 'byte budget'):
                fn(self.root)


class ReservedProjectionTests(unittest.TestCase):
    setUp = _ReservationTests.setUp
    next = _ReservationTests.next
    commit = _ReservationTests.commit
    observation = _ReservationTests.observation
    intent = _ReservationTests.intent

    def test_stale_reserved_task_keeps_expected_and_current_snapshots(self):
        self.commit(self.intent())
        reservation = self.state['output_reservations'][0]
        expected = copy.deepcopy(reservation['inputs'])
        profile = next(a for a in self.state['artifacts'] if a['id'] == 'profile')
        (self.root/profile['path']).write_text('new profile content')
        profile['version'] += 1
        profile['sha256'] = sha(self.root/profile['path'])
        # Persisted stale fixture, not a claim that this edit used commit_state.
        (self.root/'production-state.json').write_text(json.dumps(self.state))
        before = (self.root/'production-state.json').read_bytes()
        diagnostic, _ = io.inspect_state(self.root, observation=self.observation())
        self.assertEqual(diagnostic['validation']['status'], 'PASS')
        self.assertNotEqual(expected['profile']['sha256'], profile['sha256'])
        for fn in (io.handoff, io.reconcile_plan):
            h = fn(self.root, observation=self.observation())
            self.assertEqual(h['action'], 'RECONCILE_TASK')
            self.assertIsNone(h['task'])
            self.assertEqual(h['output_reservations'][0]['inputs'], expected)
            self.assertEqual(next(a for a in h['artifacts'] if a['id']=='profile')['sha256'], profile['sha256'])
        self.assertEqual((self.root/'production-state.json').read_bytes(), before)

    def test_pending_reserved_write_has_exact_inputs_outputs_owner_once(self):
        self.commit(self.intent())
        h = io.handoff(self.root, observation=self.observation())
        t = self.state['tasks'][0]; r = self.state['output_reservations'][0]
        self.assertEqual(h['action'], 'RESERVED_WRITE')
        self.assertEqual(h['state_sha256'], sha(self.root/'production-state.json'))
        self.assertEqual(h['task']['actor'], t['actor']); self.assertEqual(h['task']['context'], t['context'])
        self.assertEqual({a['id']:dict(version=a['version'],sha256=a['sha256']) for a in h['task']['inputs']}, t['inputs'])
        self.assertEqual(h['task']['outputs'], [{k:v for k,v in r.items() if k!='inputs'}])
        self.assertEqual(h['artifacts'], []); self.assertEqual(h['output_reservations'], [])
        self.assertLessEqual(size(h), 16000)


# Import helpers without collecting their original TestCase classes a second time.
del _PacketTests, _ReservationTests
