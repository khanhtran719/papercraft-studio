"""Read-only migration and cache-invalidation check; no renderer or source mutation."""
import hashlib
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT))
from runtime.validation.studio import validate
from runtime.capture.receipts import verify_inputs, ReceiptError


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    baseline = '7d713714eb16d4ac7aaae56e2063987c06a844bb'
    for slug in ['validation-retail', 'validation-transport']:
        film = ROOT / 'films' / slug
        old_path = film / 'history/production-state.r1.json'
        original = subprocess.check_output(['git', 'show', baseline + ':films/' + slug + '/production-state.json'], cwd=ROOT)
        assert old_path.read_bytes() == original
        old, new = json.loads(original), json.loads((film / 'production-state.json').read_text())
        assert validate(new, film, previous=old)['status'] == 'PASS'
        assert old['gates'] == new['gates'] and old['source_approval'] == new['source_approval'] == 'PENDING'
        assert new['revision'] == old['revision'] + 1
        current = {a['id']: a for a in new['artifacts']}
        assert set(current) - {a['id'] for a in old['artifacts']} == {'source-classification'}
        for a in old['artifacts']:
            assert current[a['id']] == a and sha(film / a['path']) == a['sha256']
        command = [sys.executable, '-B', str(ROOT / 'scripts/studio.py'), 'check', str(film), '--previous', str(old_path)]
        checked = subprocess.run(command, cwd=ROOT, text=True, capture_output=True)
        assert checked.returncode == 0 and json.loads(checked.stdout)['status'] == 'PASS', checked.stderr
        print('PASS dossier ' + slug + ': source/artifacts/gates preserved; CLI transition verified')
    migrations = json.loads((ROOT / 'docs/phase-02/migration-verification.json').read_text())
    for row in migrations['pilots']:
        film = ROOT / 'films' / row['slug']
        segments = film / 'runtime-pilot/media/runtime-r3/segments'
        assert sha(segments / 'pilot.mp4') == row['technical']['sha256']
        assert sha(film / 'pilot/media/pilot.mp4') == row['historical_delivery_sha256']
        manifest = json.loads((segments / 'input-manifest.json').read_text())
        try:
            verify_inputs(ROOT, manifest, manifest['binding'])
        except ReceiptError as exc:
            assert str(exc) == 'stale input: runtime/validation/studio.py', str(exc)
        else:
            raise AssertionError('historical render manifest incorrectly accepted as current')
        print('PASS media ' + row['slug'] + ': bytes preserved; old current-input claim rejected')
    print('PASS contract compatibility: no new render or audiovisual review')


if __name__ == '__main__':
    main()
