"""Film-local exact concat correction; captured inputs and failed output stay intact."""
import re
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[3]))
from runtime.timeline.compiler import validate_shots


def concat_text(shots, fps, total_frames):
    if type(fps) is not int or not 0 < fps <= 1_000_000:
        raise ValueError('fps must be a positive integer representable in microseconds')
    validate_shots(shots, total_frames)
    rows = []
    for shot in shots:
        if not re.fullmatch(r'[A-Za-z][A-Za-z0-9_-]*', shot['id']):
            raise ValueError('unsafe segment ID')
        start = (shot['start_frame'] * 1_000_000 + fps // 2) // fps
        end = (shot['end_frame'] * 1_000_000 + fps // 2) // fps
        micros = end - start
        rows += [f"file '{shot['id']}.mp4'",
                 f"duration {micros // 1_000_000}.{micros % 1_000_000:06d}"]
    return '\n'.join(rows) + '\n'


def require_new(paths):
    for path in paths:
        if Path(path).exists():
            raise FileExistsError('reconcile existing output before retry: ' + str(path))


def packet_grid(movie, fps, total_frames):
    import json
    import subprocess
    from fractions import Fraction
    data = json.loads(subprocess.run([
        'ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_packets',
        '-show_streams', '-show_entries', 'packet=pts:stream=time_base,has_b_frames',
        '-of', 'json', str(movie)], check=True, capture_output=True).stdout)
    timebase = Fraction(data['streams'][0]['time_base'])
    pts = sorted(int(p['pts']) for p in data['packets'])
    if len(pts) != total_frames:
        raise ValueError('packet count differs from timeline')
    for frame, value in enumerate(pts):
        if value * timebase != Fraction(frame, fps):
            raise ValueError(f'packet PTS drift at frame {frame}')
    return dict(status='PASS', packets=len(pts), time_base=str(timebase),
                has_b_frames=data['streams'][0]['has_b_frames'])


def repair():
    import json
    import os
    import shutil
    import subprocess
    import time
    from production import context, inputs_for, sample_frames, contacts
    from prepare import ROOT, load, sha
    from runtime.capture.receipts import manifest, verify_inputs, verify_segments, verify_browser
    from runtime.capture.session import save_new, publish_new
    from runtime.validation.media import verify_media

    started = time.monotonic()
    tl, out, binding = context('r1', 'full')
    seg = out / 'segments'
    dest = seg / 'timestamp-repair-r1'
    final = seg / 'pilot.mp4'
    require_new([dest, final, seg / 'technical-qa.json'])
    if shutil.disk_usage(seg).free < 3 * 1024 ** 3:
        raise OSError('need at least 3 GiB free for separate repaired outputs')
    frozen = load(seg / 'input-manifest.json')
    old_post = load(seg / 'post-input-manifest.json')
    verify_inputs(ROOT, frozen, binding)
    verify_inputs(ROOT, old_post, binding)
    if frozen['capture']['timeline'] != tl:
        raise ValueError('capture timeline changed')
    mh = sha(seg / 'input-manifest.json')
    verify_segments(seg, tl['shots'], load(seg / 'segment-receipts.json'), mh, binding)
    browser = load(seg / 'browser-checks.json')
    verify_browser(browser, mh, binding, sample_frames(tl))
    contacts(browser['anchors'])
    failed = [seg / name for name in ['picture.mp4', 'pilot.partial.mp4', 'mix.wav', 'master.wav']]
    dependencies = inputs_for(out) + failed + [Path(__file__), out / 'subtitle.srt']
    dependencies += [seg / n for n in ['input-manifest.json', 'post-input-manifest.json',
                                      'segment-receipts.json', 'browser-checks.json']]
    dependencies += [seg / (s['id'] + '.mp4') for s in tl['shots']]
    dest.mkdir()
    concat = dest / 'segments.txt'
    concat.write_text(concat_text(tl['shots'], tl['fps'], tl['total_frames']).replace("file '", "file '../"))
    post = manifest(ROOT, sorted(set(dependencies + [concat])), binding)
    post['repair'] = dict(reason='Original concat accumulated microsecond rounding; PTS drift',
                          method='Difference of rounded absolute frame endpoints in microseconds',
                          rerender=False, audio_stretch=False, failed_outputs_preserved=True)
    save_new(dest / 'input-manifest.json', post)
    clocks = ['-video_track_timescale', str(tl['fps'] * 512), '-movie_timescale', str(tl['fps'] * 100)]
    picture = dest / 'picture.mp4'
    def run(args):
        subprocess.run(args, check=True)
    run(['ffmpeg', '-n', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', str(concat),
         '-c', 'copy', '-an', *clocks, str(picture)])
    grid = packet_grid(picture, tl['fps'], tl['total_frames'])
    print('PASS repaired picture packet grid', tl['total_frames'], flush=True)
    partial = dest / 'pilot.partial.mp4'
    run(['ffmpeg', '-n', '-v', 'error', '-i', str(picture), '-i', str(seg / 'master.wav'),
         '-i', str(out / 'subtitle.srt'), '-map', '0:v:0', '-map', '1:a:0', '-map', '2:0',
         '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2',
         '-c:s', 'mov_text', '-metadata:s:s:0', 'language=vie',
         '-metadata', 'title=Người viết phần tiếp theo — toàn phim', *clocks,
         '-movflags', '+faststart', str(partial)])
    packet_grid(partial, tl['fps'], tl['total_frames'])
    print('PASS repaired mux packet grid; checking full decoded media', flush=True)
    report = verify_media(partial, tl, seg / 'master.wav')
    verify_inputs(ROOT, frozen, binding)
    verify_inputs(ROOT, old_post, binding)
    verify_inputs(ROOT, post, binding)
    repaired = dest / 'pilot.mp4'
    publish_new(partial, repaired)
    os.link(repaired, final)
    report.update(binding=binding, input_manifest_sha256=mh,
                  post_input_manifest_sha256=sha(seg / 'post-input-manifest.json'),
                  repair_manifest_sha256=sha(dest / 'input-manifest.json'),
                  packet_grid=grid, media=str(final.relative_to(ROOT)),
                  elapsed_seconds=time.monotonic()-started,
                  master_reused_sha256=sha(seg / 'master.wav'))
    save_new(seg / 'technical-qa.json', report)
    print('PASS repair-full', tl['total_frames'], 'frames', report['sha256'], flush=True)


if __name__ == '__main__':
    repair()
