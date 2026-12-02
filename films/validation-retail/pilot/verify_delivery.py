"""Read-only checks of this pilot's encoded delivery, with an auditable report.

No rendering, voice generation, gate promotion, or source modification.
"""
from pathlib import Path
import hashlib
import json
import math
import re
import subprocess
import time
import wave

P = Path(__file__).resolve().parent
ROOT = P.parents[2]


def sha(path):
    digest = hashlib.sha256()
    with path.open('rb') as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b''):
            digest.update(chunk)
    return digest.hexdigest()


def read(name):
    return json.loads((P / name).read_text())


def run(*args):
    return subprocess.run(args, check=True, capture_output=True, text=True).stdout


def seconds(value):
    h, m, s, ms = map(int, re.split('[:,]', value))
    return h * 3600 + m * 60 + s + ms / 1000


def verify():
    started = time.monotonic()
    timeline = read('timeline.json')
    report = read('technical-qa.json')
    movie = P / 'media/pilot.mp4'
    assert sha(movie) == report['sha256'], 'Delivery differs from technical QA target'
    manifest = read('input-manifest.json')
    for path, digest in manifest['files'].items():
        assert sha(ROOT / path) == digest, f'Stale capture input: {path}'
    post_manifest = read('post-input-manifest.json')
    assert post_manifest.get('frozen_before_mix_at'), 'Post inputs not frozen before mix'
    for path, digest in post_manifest['files'].items():
        assert sha(ROOT / path) == digest, f'Stale post input: {path}'
    receipts = read('segment-receipts.json')
    assert len(receipts) == len(timeline['shots']) == 5
    for receipt, shot in zip(receipts, timeline['shots']):
        assert receipt['shot'] == shot['id']
        assert receipt['input_manifest_sha256'] == sha(P / 'input-manifest.json')
        assert receipt['sha256'] == sha(P / 'media' / (shot['id'] + '.mp4'))
        assert receipt['start_frame'] == shot['start_frame']
        assert receipt['end_frame'] == shot['end_frame']
        assert receipt['frames'] == shot['end_frame'] - shot['start_frame']

    probe = json.loads(run('ffprobe', '-v', 'error', '-count_frames', '-show_streams',
                           '-of', 'json', str(movie)))
    video = next(s for s in probe['streams'] if s['codec_type'] == 'video')
    assert (video['width'], video['height'], video['r_frame_rate'], int(video['nb_read_frames'])) == (1920, 1080, '30/1', 2356)
    assert timeline['total_frames'] == 2356
    subtitles = run('ffmpeg', '-v', 'error', '-i', str(movie), '-map', '0:s:0', '-f', 'srt', '-')
    rows = [block.splitlines() for block in subtitles.strip().split('\n\n')]
    assert len(rows) == len(timeline['cues']) == 17
    for row, cue in zip(rows, timeline['cues']):
        start, end = row[1].split(' --> ')
        assert ' '.join(row[2:]) == cue['text'], cue['id']
        assert abs(seconds(start) - cue['start_frame'] / 30) <= .001
        assert abs(seconds(end) - cue['end_frame'] / 30) <= .001
        path = P / cue['audio']
        assert sha(path) == cue['audio_sha256'], cue['id']
        with wave.open(str(path)) as wav:
            assert wav.getnframes() == cue['samples'] and wav.getframerate() == 48000
    # The original source, not reconstructed narration, is the text oracle.
    excerpt = (P / 'source-excerpt.txt').read_text().strip().split('\n\n')
    for unit, expected in zip(['u004', 'u005', 'u006', 'u007'], excerpt):
        actual = ' '.join(c['text'] for c in timeline['cues'] if c['source_unit_id'] == unit)
        assert actual == expected, unit
    assert len(excerpt) == 4
    assert sha(P.parent / 'source.txt') == read('authorization.json')['source_sha256']

    # These positions come from browser-rendered rig endpoints, not only pose intent.
    # Hands are separate paper layers 0.06 units in front of the target contact plane.
    checks = read('browser-checks.json')
    assert checks['pixel_seek_repeat'] == 'PASS' and not checks['errors']
    contact = []
    for row in checks['anchors']:
        if row['owner'] == 'counter':
            continue
        hand = row[row['owner'] + 'Hand']
        expected = [row['bag'][0], row['bag'][1], row['bag'][2] + .06]
        error = math.dist(hand, expected)
        assert error < 1e-6, (row['frame'], error)
        contact.append({'frame': row['frame'], 'owner': row['owner'], 'error_units': error})
    registry = read('assets/registry.json')
    bag = next(p for p in registry['props'] if p['id'] == 'bag')
    assert bag['handle_anchor'] == checks['anchors'][0]['bag']
    result = {
        'status': 'PASS', 'scope': 'encoded delivery and sampled rendered contacts',
        'delivery_sha256': sha(movie), 'capture_manifest_sha256': sha(P / 'input-manifest.json'),
        'post_manifest_sha256': sha(P / 'post-input-manifest.json'),
        'frames': 2356, 'subtitle_cues_verified': len(rows),
        'rendered_contacts': contact, 'max_contact_error_units': max(x['error_units'] for x in contact),
        'elapsed_seconds': time.monotonic() - started,
        'limitations': ['Self-check, not independent review', 'No full-speed audiovisual viewing',
                        'Contacts sampled; not a full collision test', 'System font not frozen portably']
    }
    (P / 'delivery-check.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    print('PASS encoded delivery, source/subtitles/audio hashes and rendered contact samples')


if __name__ == '__main__':
    verify()
