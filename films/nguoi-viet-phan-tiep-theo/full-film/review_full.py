"""Full-film review: reuse current immutable technical QA, decode frame order/stills.

The shared pilot reviewer remains unchanged. Balanced FFmpeg expressions avoid
the expression-depth limit on a long film. No real-speed review claim.
"""
from pathlib import Path
from production import context, sample_frames, contacts
from prepare import ROOT, load
from review_media import frame_hashes, check_order, sheet, run
from runtime.capture.receipts import sha, verify_inputs, verify_segments, verify_browser
from runtime.capture.session import save_new


def select_expression(frames):
    if not frames or any(type(f) is not int or f < 0 for f in frames) or frames != sorted(set(frames)):
        raise ValueError('nonempty sorted unique nonnegative integer frames required')
    def build(values):
        if len(values) == 1:
            return f'eq(n\\,{values[0]})'
        mid = len(values) // 2
        return '(' + build(values[:mid]) + '+' + build(values[mid:]) + ')'
    return build(frames)


def inspect():
    tl, out, binding = context('r1', 'full')
    seg = out / 'segments'
    movie = seg / 'pilot.mp4'
    dest = out / 'encoded-review'
    if dest.exists():
        raise FileExistsError('review already exists; reconcile before retry')
    frozen = load(seg / 'input-manifest.json')
    post = load(seg / 'post-input-manifest.json')
    repair = load(seg / 'timestamp-repair-r1/input-manifest.json')
    for data in [frozen, post, repair]:
        verify_inputs(ROOT, data, binding)
    if frozen['capture']['timeline'] != tl:
        raise ValueError('capture timeline changed')
    mh = sha(seg / 'input-manifest.json')
    verify_segments(seg, tl['shots'], load(seg / 'segment-receipts.json'), mh, binding)
    browser = load(seg / 'browser-checks.json')
    verify_browser(browser, mh, binding, sample_frames(tl))
    contacts(browser['anchors'])
    # This report is an explicit input to the executable evidence record; its
    # hash is frozen there, and its output/input bindings are rechecked here.
    report = load(seg / 'technical-qa.json')
    expected = dict(status='PASS', binding=binding, sha256=sha(movie),
                    input_manifest_sha256=mh,
                    post_input_manifest_sha256=sha(seg / 'post-input-manifest.json'),
                    repair_manifest_sha256=sha(seg / 'timestamp-repair-r1/input-manifest.json'),
                    master_sha256=sha(seg / 'master.wav'), frames=tl['total_frames'],
                    dimensions=[tl['width'], tl['height']], fps=tl['fps'],
                    full_decode='PASS', subtitle_cues=len(tl['cues']))
    if any(report.get(k) != v for k, v in expected.items()):
        raise ValueError('technical QA no longer describes current inputs/delivery')
    if not 0 <= report['pts_max_error'] <= .000002 or report['audio_content']['status'] != 'PASS':
        raise ValueError('technical QA failed')
    hashes = [h for s in tl['shots'] for h in frame_hashes(seg / (s['id'] + '.mp4'))]
    actual = frame_hashes(movie)
    check_order(hashes, actual, tl['total_frames'])
    print('PASS full decoded frame order', len(actual), flush=True)
    shots = [(s['id'], (s['start_frame'] + s['end_frame']) // 2) for s in tl['shots']]
    cuts = [(f'{s["id"]} {side} / {f}', f) for s in tl['shots'][1:]
            for side, f in [('before', s['start_frame']-1), ('after', s['start_frame'])]]
    poses = [(f'frame {f}', f) for f in range(0, tl['total_frames'], 30)]
    frames = sorted({f for _, f in shots + cuts + poses} | {tl['total_frames']-1})
    dest.mkdir()
    run(['ffmpeg', '-n', '-v', 'error', '-i', str(movie), '-vf', 'select='+select_expression(frames),
         '-fps_mode', 'passthrough', '-q:v', '2', str(dest / 'decoded-%04d.jpg')])
    if len(list(dest.glob('decoded-*.jpg'))) != len(frames):
        raise ValueError('decoded still coverage')
    for i, f in enumerate(frames, 1):
        (dest / f'decoded-{i:04}.jpg').rename(dest / f'f{f:06}.jpg')
    for name, rows in [('shots', shots), ('cuts', cuts), ('seconds', poses)]:
        sheet(rows, dest, name)
    for data in [frozen, post, repair]:
        verify_inputs(ROOT, data, binding)
    if sha(movie) != report['sha256']:
        raise ValueError('delivery changed during review')
    report.update(all_decoded_frames_match_segments='PASS',
                  technical_qa_sha256=sha(seg / 'technical-qa.json'),
                  frames_extracted=frames, browser_contact=browser['contact'],
                  pixel_seek_repeat=browser['pixel_seek_repeat'],
                  script_sha256=sha(Path(__file__)),
                  inspection='Encoded still samples; no real-time playback/listening claim')
    save_new(dest / 'report.json', report)
    print('PASS encoded-review full', tl['total_frames'], 'frames', flush=True)


if __name__ == '__main__':
    inspect()
