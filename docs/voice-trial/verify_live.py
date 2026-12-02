"""Read-only verification of the three authorized LucyLab samples; no network."""
import json
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from runtime.audio.production import measure_pcm
from scripts.lucylab_voice import make_plan, run_trial

MEDIA = ROOT / 'films/nguoi-viet-phan-tiep-theo/media/lucylab-trial-20261202'
SOURCE = ROOT / 'films/nguoi-viet-phan-tiep-theo/pilot/source-excerpt.txt'
EXPECTED = [
    (112553, '9f4aaed15c022b7663516b651032fa9c028ee32bbdb6414320b30b6df41818b5'),
    (180769, '6420012a8a5cca50616dc352a942089d0d174940a9c6f4ad3c9d4c8104e8e041'),
    (200011, '4dde768eaca590c87a1d1f8dd6c76f867000b604230692df60caf6354eb3aa94')]


class NoNetwork:
    def synthesize(self, *args):
        raise AssertionError('Cached sample requested TTS again')
    def download(self, *args):
        raise AssertionError('Cached sample requested download again')


def main():
    plan = make_plan(SOURCE.read_text(), limit=3)
    before = (MEDIA / 'trial.json').read_bytes()
    state = run_trial(plan, MEDIA, NoNetwork())
    assert (MEDIA / 'trial.json').read_bytes() == before
    for cue, (samples, sha256) in zip(state['cues'], EXPECTED):
        path = MEDIA / cue['file']
        measured = measure_pcm(path, sample_rate=48000, channels=1)
        assert measured['samples'] == samples and measured['sha256'] == sha256
        assert cue['audio'] == measured and cue['duration_seconds'] == samples / 48000
        probe = json.loads(subprocess.check_output([
            'ffprobe', '-v', 'error', '-show_streams', '-of', 'json', str(path)]))['streams'][0]
        assert probe['codec_name'] == 'pcm_s16le' and probe['sample_rate'] == '48000'
        assert abs(float(probe['duration']) - samples / 48000) < .000002
        subprocess.run(['ffmpeg', '-v', 'error', '-xerror', '-i', str(path), '-f', 'null', '-'],
                       check=True, capture_output=True)
        print(f'PASS live {cue["id"]}: {samples} samples; independent ffprobe and full decode')
    print('PASS cached live samples: zero network calls; manifest unchanged')


if __name__ == '__main__':
    main()
