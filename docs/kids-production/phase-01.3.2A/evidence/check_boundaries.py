"""Phase-specific CLI integration checks. No rendering or source writes."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[4]
DOSSIER = ROOT / 'docs/kids-production/phase-01.3.2A'

def run(*args):
    return subprocess.run([sys.executable, '-B', *map(str, args)], cwd=ROOT,
                          text=True, capture_output=True)

if sys.argv[1] == 'profile':
    with tempfile.TemporaryDirectory() as folder:
        out = Path(folder) / 'effective.json'
        args = ['scripts/resolve_profile.py', '--channel', 'kids-animation',
                '--format', 'kids-story', '--film', DOSSIER/'candidate-film-profile.json',
                '--output', out]
        result = run(*args)
        assert result.returncode == 0, result.stderr
        expected = json.loads((DOSSIER/'effective-kids-profile.json').read_text())
        assert json.loads(out.read_text()) == expected
        before = out.read_bytes()
        repeated = run(*args)
        assert repeated.returncode != 0 and out.read_bytes() == before
        print('PASS profile CLI: exact frozen 5-7 candidate; overwrite denied')
elif sys.argv[1] == 'intake':
    kids = Path('/Users/trankhanh/MyFolder/labs/kids-animation-lab')
    before = subprocess.check_output(['git','-C',str(kids),'status','--porcelain=v1','--untracked-files=all'])
    result = run('scripts/validate_kids_handoff.py', '--repository', kids,
                 '--binding', DOSSIER/'handoff-binding.json',
                 '--profile', DOSSIER/'effective-kids-profile.json')
    assert result.returncode == 0, result.stdout + result.stderr
    report = json.loads(result.stdout)
    assert report['status'] == 'PASS' and report['production_authorized'] is False
    assert report['package_commit'] == '953888f3f4a8b16de459935e8ef7d916e9c67c83'
    assert [p['experiment_id'] for p in report['packages']] == ['EXP-AV01','EXP-AV02','EXP-AV03']
    assert [p['adaptation']['revision'] for p in report['packages']] == ['1.0.0','1.0.0','1.0.2']
    assert report['delivery_files_checked'] == 81
    assert all(p['approval_status']['production'] == 'NOT_AUTHORIZED' for p in report['packages'])
    assert report['local_profile']['audience'] == {'age_band':'4-6','min_age':5,'max_age':7}
    after = subprocess.check_output(['git','-C',str(kids),'status','--porcelain=v1','--untracked-files=all'])
    assert before == after == b'', 'KAL working tree changed or was dirty'
    (DOSSIER/'evidence/intake-result.json').write_text(result.stdout)
    print('PASS intake CLI: 3 pinned packages, 81 delivery files; no production authority; KAL clean')
else:
    raise ValueError('unknown boundary')
