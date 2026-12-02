"""Channel voice choice follows the user's accepted sample, never a studio default."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from runtime.profiles.resolver import ProfileError, impact, load_snapshot, resolve
from scripts.resolve_profile import load
from scripts.lucylab_voice import DEFAULT_VOICE

ROOT = Path(__file__).resolve().parents[1]
VOICE = 'vobfq29MDccJJPpsVLHZxV'


class NarrativeVoiceProfileTests(unittest.TestCase):
    def layers(self, channel='narrative'):
        format_id, film = ('cinematic-story', 'office') if channel == 'narrative' else ('kids-story', 'kids-design-only')
        return [load(ROOT / path) for path in ['profiles/studio.json',
            f'profiles/channels/{channel}/profile.json', f'profiles/formats/{format_id}.json',
            f'profiles/examples/{film}.json']]

    def test_real_cli_inherits_voice_only_for_narrative(self):
        with tempfile.TemporaryDirectory() as tmp:
            for channel, format_id, film, expected in [('narrative','cinematic-story','office',VOICE),
                    ('kids-animation','kids-story','kids-design-only',None)]:
                output = Path(tmp) / (channel + '.json')
                result = subprocess.run([sys.executable, str(ROOT / 'scripts/resolve_profile.py'),
                    '--channel', channel, '--format', format_id, '--film',
                    str(ROOT / f'profiles/examples/{film}.json'), '--output', str(output)],
                    capture_output=True, text=True, cwd=ROOT)
                self.assertEqual(result.returncode, 0, result.stderr)
                resolved = load_snapshot(output)
                self.assertEqual(resolved['values']['narration']['voice_id'], expected)
                self.assertEqual(resolved['status'], 'CANDIDATE')
        self.assertEqual(DEFAULT_VOICE, VOICE)
        self.assertNotIn('narration', self.layers()[0]['values'])

    def test_new_voice_requires_new_audio_evidence_not_refreezing_history(self):
        old = load_snapshot(ROOT / 'films/nguoi-viet-phan-tiep-theo/runtime-pilot/effective-profile.json')
        new = resolve(self.layers())
        self.assertIsNone(old['values']['narration']['voice_id'])
        self.assertEqual(new['values']['narration']['voice_id'], VOICE)
        decision = impact(old, new, ['narration'])
        self.assertEqual(decision['decision'], 'STALE')
        self.assertIn('narration.voice_id', decision['affected'])

    def test_voice_swap_requires_explicit_film_override(self):
        layers = self.layers()
        layers[-1]['values']['narration'] = {'voice_id': 'another-authorized-voice'}
        with self.assertRaises(ProfileError):
            resolve(layers)
        layers[-1]['overrides'].append('narration.voice_id')
        self.assertEqual(resolve(layers)['values']['narration']['voice_id'], 'another-authorized-voice')


if __name__ == '__main__':
    unittest.main()
