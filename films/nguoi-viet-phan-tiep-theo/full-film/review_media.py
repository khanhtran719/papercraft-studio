"""Inspect encoded film previews, preserving per-frame order and immutable evidence.

This produces stills for human/model inspection; it does not claim real-time
viewing, listening, independent review, or a production gate.
"""
import argparse
import math
import subprocess
from pathlib import Path
from production import SCOPES, context, verify
from prepare import load, sha
from runtime.capture.session import save_new


def run(argv):
    return subprocess.run(argv, check=True, capture_output=True).stdout


def frame_hashes(movie):
    raw = run(['ffmpeg', '-v', 'error', '-xerror', '-i', str(movie),
               '-map', '0:v:0', '-fps_mode', 'passthrough', '-f', 'framemd5', '-'])
    return [line.split(',')[-1].strip() for line in raw.decode().splitlines()
            if line and not line.startswith('#')]


def check_order(expected, actual, count):
    if len(expected) != count or len(actual) != count or actual != expected:
        raise ValueError('decoded frame count/order differs from captured segments')


def sheet(rows, out, name):
    from PIL import Image, ImageDraw
    for start in range(0, len(rows), 12):
        group = rows[start:start + 12]
        canvas = Image.new('RGB', (1280, 388 * math.ceil(len(group) / 2)), '#e7dfcd')
        draw = ImageDraw.Draw(canvas)
        for i, (label, frame) in enumerate(group):
            x, y = i % 2 * 640, i // 2 * 388
            with Image.open(out / f'f{frame:06}.jpg') as im:
                canvas.paste(im.resize((640, 360)), (x, y))
            draw.text((x + 8, y + 367), label, fill='#26343c')
        canvas.save(out / f'{name}-{start // 12 + 1:02}.jpg', quality=93)


def inspect(scope, revision):
    tl, out, binding = context(revision, scope)
    dest = out / 'encoded-review'
    if dest.exists():
        raise FileExistsError('review already exists; reconcile it before any new run')
    report = verify(tl, out, binding)
    seg = out / 'segments'
    movie = seg / 'pilot.mp4'
    expected = [h for s in tl['shots'] for h in frame_hashes(seg / (s['id'] + '.mp4'))]
    actual = frame_hashes(movie)
    check_order(expected, actual, tl['total_frames'])
    shots = [(s['id'], (s['start_frame'] + s['end_frame']) // 2) for s in tl['shots']]
    cuts = [(f'{s["id"]} {side} / local {f}', f)
            for s in tl['shots'][1:]
            for side, f in [('before', s['start_frame'] - 1), ('after', s['start_frame'])]]
    poses = [(f'global {f + tl["offset_frames"]} / local {f}', f)
             for f in range(0, tl['total_frames'], 30)]
    frames = sorted({f for _, f in shots + cuts + poses} | {tl['total_frames'] - 1})
    dest.mkdir()
    expr = '+'.join(f'eq(n\\,{f})' for f in frames)
    run(['ffmpeg', '-n', '-v', 'error', '-i', str(movie), '-vf', 'select=' + expr,
         '-fps_mode', 'passthrough', '-q:v', '2', str(dest / 'decoded-%04d.jpg')])
    if len(list(dest.glob('decoded-*.jpg'))) != len(frames):
        raise ValueError('decoded still coverage')
    for i, f in enumerate(frames, 1):
        (dest / f'decoded-{i:04}.jpg').rename(dest / f'f{f:06}.jpg')
    sheet(shots, dest, 'shots')
    sheet(cuts, dest, 'cuts')
    sheet(poses, dest, 'seconds')
    browser = load(seg / 'browser-checks.json')
    report.update(binding=binding, offset_frames=tl['offset_frames'],
                  all_decoded_frames_match_segments='PASS',
                  browser_contact=browser['contact'], pixel_seek_repeat=browser['pixel_seek_repeat'],
                  frames_extracted=frames, script_sha256=sha(Path(__file__)),
                  inspection='Encoded still samples; no real-time playback/listening claim',
                  G2='NOT_VERIFIED')
    save_new(dest / 'report.json', report)
    print('PASS encoded-review', scope, tl['total_frames'], 'frames', flush=True)


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--scope', choices=['full', *SCOPES], required=True)
    p.add_argument('--revision', default='r1')
    a = p.parse_args()
    inspect(a.scope, a.revision)
