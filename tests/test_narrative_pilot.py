"""Film-local cache and measured timing contracts; fixtures never call a provider."""
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import Mock

from runtime.audio.production import write_pcm, measure_pcm
from scripts.lucylab_voice import make_plan, run_trial, TrialError

ROOT = Path(__file__).resolve().parents[1]
FILM = ROOT / 'films/nguoi-viet-phan-tiep-theo/narrative-pilot'


def load(name):
    spec = importlib.util.spec_from_file_location('narrative_' + name, FILM / (name + '.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class NarrativeVoiceReuseTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.source = self.root / 'source.txt'
        self.source.write_text('Một câu. Hai câu. Ba câu. Bốn câu.')
        self.previous = self.root / 'accepted'
        self.previous.mkdir()
        self.output = self.root / 'revision'
        plan = make_plan(self.source.read_text(), limit=3)
        cues = []
        for i, cue in enumerate(plan['cues']):
            path = self.previous / (cue['id'] + '.wav')
            write_pcm(path, bytes([i+1, 0]) * (4800+i), sample_rate=48000, channels=1)
            cues.append({**cue, 'status': 'COMPLETE', 'audio': measure_pcm(path), 'file': path.name})
        self.state = {'plan': plan, 'cues': cues}
        self.save()
        self.adapter = load('voice')

    def save(self):
        (self.previous / 'trial.json').write_text(json.dumps(self.state))

    def test_reuses_only_verified_samples_and_keeps_prior_bytes(self):
        before = {p.name: p.read_bytes() for p in self.previous.iterdir()}
        plan = self.adapter.seed_voice(self.source, self.previous, self.output)
        actual = json.loads((self.output / 'trial.json').read_text())
        self.assertEqual([c['status'] for c in actual['cues']], ['COMPLETE']*3 + ['PENDING'])
        self.assertEqual(len(plan['cues']), 4)
        for name, data in before.items():
            self.assertEqual((self.previous / name).read_bytes(), data)
            if name.endswith('.wav'):
                self.assertEqual((self.output / name).read_bytes(), data)
        original = (self.output / 'trial.json').read_bytes()
        self.adapter.seed_voice(self.source, self.previous, self.output)
        self.assertEqual((self.output / 'trial.json').read_bytes(), original)

    def test_stale_source_status_identity_and_audio_fail_before_copy(self):
        for mode in ['source', 'status', 'key', 'audio']:
            with self.subTest(mode=mode):
                state = json.loads(json.dumps(self.state))
                if mode == 'source': state['plan']['speed'] = .9
                if mode == 'status': state['cues'][0]['status'] = 'UNKNOWN'
                if mode == 'key': state['cues'][0]['key'] = 'wrong'
                if mode == 'audio': state['cues'][0]['audio']['sha256'] = '0' * 64
                (self.previous / 'trial.json').write_text(json.dumps(state))
                with self.assertRaises(TrialError):
                    self.adapter.seed_voice(self.source, self.previous, self.output)
                self.assertFalse(self.output.exists())

    def test_partial_seed_is_preserved_and_never_overwritten(self):
        self.output.mkdir()
        partial = self.output / 'c0001.wav'
        partial.write_bytes(b'partial')
        with self.assertRaises(TrialError):
            self.adapter.seed_voice(self.source, self.previous, self.output)
        self.assertEqual(partial.read_bytes(), b'partial')
        self.assertFalse((self.output / 'trial.json').exists())

    def test_existing_changed_plan_and_tampered_wave_block_resume(self):
        plan = self.adapter.seed_voice(self.source, self.previous, self.output)
        client = Mock()
        path = self.output / 'c0001.wav'
        with path.open('ab') as stream: stream.write(b'changed')
        with self.assertRaises(TrialError): run_trial(plan, self.output, client)
        client.synthesize.assert_not_called()
        client.download.assert_not_called()
        state = json.loads((self.output / 'trial.json').read_text())
        state['plan']['speed'] = .8
        (self.output / 'trial.json').write_text(json.dumps(state))
        before = (self.output / 'trial.json').read_bytes()
        with self.assertRaises(TrialError):
            self.adapter.seed_voice(self.source, self.previous, self.output)
        self.assertEqual((self.output / 'trial.json').read_bytes(), before)


class NarrativeTimelineTests(unittest.TestCase):
    def setUp(self):
        self.production = load('production')
        self.rows = [dict(id=f'c{i+1:04}', text=f'Câu {i+1}.', source_unit_ids=[ref],
                         samples=144001+i, audio_sha256='a'*64,
                         pause_after_frames=self.production.PAUSES[i])
                     for i, ref in enumerate(self.production.REFS)]
        self.units = [dict(id=ref, read=True, text=' '.join(c['text'] for c in self.rows if c['source_unit_ids']==[ref]))
                      for ref in self.production.UNIT_IDS]

    def test_exact_samples_pauses_and_complete_source_without_stretch(self):
        t = self.production.build_timeline(self.units, self.rows)
        cursor = 24
        for before, cue in zip(self.rows, t['cues']):
            self.assertEqual(cue['samples'], before['samples'])
            self.assertEqual(cue['start_frame'], cursor)
            self.assertEqual(cue['end_frame'] - cursor, 91)
            self.assertEqual(cue['start_sample'], cursor*1600)
            cursor += 91 + before['pause_after_frames']
        self.assertEqual(t['total_frames'], cursor + 36)
        self.assertEqual(t['shots'][0]['start_frame'], 0)
        self.assertEqual(t['shots'][-1]['end_frame'], t['total_frames'])
        for left, right in zip(t['shots'], t['shots'][1:]):
            self.assertEqual(left['end_frame'], right['start_frame'])
        a=t['action_frames']
        self.assertLess(a['reach_start'], t['shots'][3]['start_frame'])
        self.assertGreater(a['reach_end'], t['shots'][3]['start_frame'])
        self.assertLess(a['explain_key'], a['explain_reason'])
        self.assertLess(a['explain_settle']+25, t['total_frames'])

    def test_reordered_and_missing_cues_fail_closed(self):
        for rows in [self.rows[:2] + [self.rows[3], self.rows[2]] + self.rows[4:], self.rows[:-1]]:
            with self.assertRaises(ValueError):
                self.production.build_timeline(self.units, rows)


if __name__ == '__main__':
    unittest.main()
