"""One scoped film revision using shared capture/finish and verified r1 segments."""
from pathlib import Path
import argparse, copy, importlib.util, json, shutil, sys

H = Path(__file__).resolve().parent
F = H.parent
R = F.parents[1]
sys.path.insert(0, str(R))
from runtime.capture.receipts import sha, need, verify_inputs, verify_segments, verify_browser
from runtime.capture.session import capture_session, save_new
from runtime.capture.driver import capture
from runtime.capture.finish import finish

spec = importlib.util.spec_from_file_location('n015_r1', F/'pilot/production.py')
base = importlib.util.module_from_spec(spec)
spec.loader.exec_module(base)
OLD = F/'media/pilot-r1'
W = F/'media/pilot-r2'
PROOF = W/'reuse-proof.json'


def timeline():
    old = base.prepared()
    need(old == json.loads((F/'pilot/timeline.json').read_text()), 'r1 timeline stale')
    revised = {**old, 'revision': 'pilot-r2'}
    need(revised == json.loads((H/'timeline.json').read_text()), 'r2 timeline changed')
    return revised


def binding():
    old = json.loads((OLD/'segments/input-manifest.json').read_text())['binding']
    return {**old, 'revision': 'pilot-r2'}


def validate_baseline():
    directory = OLD/'segments'
    frozen = json.loads((directory/'input-manifest.json').read_text())
    b = frozen['binding']
    verify_inputs(R, frozen, b)
    verify_inputs(R, json.loads((directory/'post-input-manifest.json').read_text()), b)
    receipts = json.loads((directory/'segment-receipts.json').read_text())
    verify_segments(directory, timeline()['shots'], receipts, sha(directory/'input-manifest.json'), b)
    verify_browser(json.loads((directory/'browser-checks.json').read_text()),
                   sha(directory/'input-manifest.json'), b, frozen['capture']['frames'])
    need(sha(directory/'pilot.mp4') == json.loads((directory/'technical-qa.json').read_text())['sha256'],
         'r1 delivery changed')
    return frozen, receipts


def dependencies():
    # Include both old render closure and the exact small variant. Review docs are not renderer inputs.
    files = base.inputs() + [H/name for name in ['index.html', 'scene.js', 'motion.mjs', 'timeline.json', 'revision.py']]
    files += [OLD/(name+'.wav') for name in ['voice', 'music', 'sfx', 'ambience']]
    files += [OLD/'segments'/name for name in ['input-manifest.json', 'post-input-manifest.json',
              'segment-receipts.json', 'browser-checks.json', 'technical-qa.json']]
    for shot in timeline()['shots'][:-1]:
        files += [OLD/'segments'/(shot['id']+ext) for ext in ['.mp4', '.receipt.json']]
    return sorted(set(files))


def dependency_hashes():
    return {str(p.relative_to(R)): sha(p) for p in dependencies()}


def validate_proof(data):
    need(data['status'] == 'PASS', 'reuse proof not passed')
    need(data['dependency_hashes'] == dependency_hashes(), 'stale reuse dependencies')
    need(data['state_check']['unchanged_prefix_frames'] == timeline()['shots'][-1]['start_frame'],
         'wrong reusable prefix')
    need(len(data['pixel_comparisons']) == 30 and all(row['equal'] for row in data['pixel_comparisons']),
         'pixel equivalence incomplete')
    need(data['baseline_final_gap'] < 0 and data['minimum_revised_gap'] >= .15,
         'desk clearance regression')
    need(data['contact']['status'] == 'PASS' and data['contact']['sampled_frames'] == 1881,
         'contact evidence incomplete')


def checked_inputs():
    validate_baseline()
    validate_proof(json.loads(PROOF.read_text()))
    return dependencies() + [PROOF]


def prepare():
    inputs = checked_inputs()
    tl = timeline()
    _, old_receipts = validate_baseline()
    frames = list(range(tl['total_frames']))
    out = W/'segments'
    with capture_session(R, out, binding(), inputs, tl, frames, base.DIAGNOSTICS) as (_, mh, receipts):
        for old in old_receipts[:-1]:
            name = old['shot']
            with (OLD/'segments'/(name+'.mp4')).open('rb') as source, (out/(name+'.mp4')).open('xb') as target:
                shutil.copyfileobj(source, target)
            row = {k: old[k] for k in ['shot', 'start_frame', 'end_frame', 'frames', 'sha256', 'bytes']}
            row.update(binding=binding(), input_manifest_sha256=mh, status='PASS',
                       method='verified-byte-reuse', reused_from={
                           'binding': old['binding'], 'input_manifest_sha256': old['input_manifest_sha256'],
                           'receipt_sha256': sha(OLD/'segments'/(name+'.receipt.json')),
                           'proof_sha256': sha(PROOF)})
            save_new(out/(name+'.receipt.json'), row)
            receipts.append(row)
        verify_segments(out, tl['shots'], receipts, mh, binding(), partial=True)
    print('PASS prepared ten byte-identical segments; shot 11 awaits capture', flush=True)


def negative_checks():
    checked_inputs()
    proof = json.loads(PROOF.read_text())
    bad = copy.deepcopy(proof)
    first = next(iter(bad['dependency_hashes']))
    bad['dependency_hashes'][first] = '0'*64
    try:
        validate_proof(bad)
    except ValueError:
        pass
    else:
        raise AssertionError('stale proof accepted')
    frozen, receipts = validate_baseline()
    for field in ['sha256', 'input_manifest_sha256']:
        wrong = copy.deepcopy(receipts)
        wrong[0][field] = '0'*64
        try:
            verify_segments(OLD/'segments', timeline()['shots'], wrong,
                            sha(OLD/'segments/input-manifest.json'), frozen['binding'])
        except ValueError:
            pass
        else:
            raise AssertionError('invalid '+field+' accepted')
    print('PASS stale proof, altered segment digest and wrong manifest rejected', flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('stage', choices=['check', 'prepare', 'capture', 'finish'])
    args = parser.parse_args()
    if args.stage == 'check':
        negative_checks()
    elif args.stage == 'prepare':
        prepare()
    elif args.stage == 'capture':
        capture(R, str((H/'index.html').relative_to(R)), timeline(), W/'segments', binding(),
                checked_inputs(), list(range(timeline()['total_frames'])), base.DIAGNOSTICS,
                base.contacts, resume=True)
    else:
        finish(R, W/'segments', timeline(), {k: OLD/(k+'.wav') for k in ['voice', 'music', 'ambience', 'sfx']},
               F/'pilot/subtitle.srt', binding(), checked_inputs(),
               title='Bốn phòng, một căn nhà — cinematic pilot r2')


if __name__ == '__main__':
    main()
