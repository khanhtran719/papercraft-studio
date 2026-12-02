"""FLAGSHIP-014 pilot voice revision: verified reuse of the accepted three cues."""
from datetime import datetime, timezone
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT))
from runtime.audio.production import measure_pcm, sha
from scripts.lucylab_voice import make_plan, save_state, trial_lock, main as voice_cli, TrialError

FILM = ROOT / 'films/nguoi-viet-phan-tiep-theo'
SOURCE = FILM / 'pilot/source-excerpt.txt'
PREVIOUS = FILM / 'media/lucylab-trial-20261202'
OUTPUT = FILM / 'media/narrative-r1/voice'


def seed_voice(source, previous, output):
    source, previous, output = Path(source), Path(previous), Path(output)
    text = source.read_text(encoding='utf-8')
    plan = make_plan(text, limit=1000)
    prior = json.loads((previous / 'trial.json').read_text())
    expected_prior = make_plan(text, limit=3)
    if prior['plan'] != expected_prior or len(prior['cues']) != 3:
        raise TrialError('STALE', 'Accepted sample source/settings mismatch.')
    reused = {}
    for expected, cue in zip(expected_prior['cues'], prior['cues']):
        if cue['status'] != 'COMPLETE' or any(cue.get(k) != v for k,v in expected.items()):
            raise TrialError('STALE', 'Accepted sample cue mismatch.')
        path = previous / (expected['id'] + '.wav')
        meta = measure_pcm(path)
        if meta != cue['audio']:
            raise TrialError('STALE', 'Accepted sample WAV changed.')
        reused[cue['key']] = (path, meta)
    with trial_lock(output):
        manifest = output / 'trial.json'
        if manifest.exists():
            existing = json.loads(manifest.read_text())
            if existing.get('plan') != plan:
                raise TrialError('STALE', 'Revision input changed.')
            return plan
        if set(p.name for p in output.iterdir()) != {'.lock'}:
            raise TrialError('EXISTS', 'Incomplete seed: inspect output before retry.')
        rows = []
        for cue in plan['cues']:
            row = {**cue, 'status': 'PENDING'}
            if cue['key'] in reused:
                path, meta = reused[cue['key']]
                dest = output / (cue['id'] + '.wav')
                with dest.open('xb') as stream:
                    stream.write(path.read_bytes())
                if measure_pcm(dest) != meta:
                    raise TrialError('STALE', 'Copy verification failed.')
                row.update(status='COMPLETE', file=dest.name, audio=meta,
                           duration_seconds=meta['samples']/meta['sample_rate'],
                           reused_from={'manifest_sha256':sha(previous/'trial.json'), 'key':cue['key'], 'file':path.name})
            rows.append(row)
        save_state(manifest, {'plan':plan,'started_at':datetime.now(timezone.utc).isoformat(),'cues':rows})
    return plan


if __name__ == '__main__':
    plan = seed_voice(SOURCE, PREVIOUS, OUTPUT)
    print(f'Pilot: {len(plan["cues"])} sentences; three verified samples reused.', flush=True)
    sys.exit(voice_cli(['--input',str(SOURCE),'--limit','1000','--run','--output',str(OUTPUT)]))
