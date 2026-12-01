"""Regression: long QuickTime chapters must survive MP4 muxing with subtitles."""
from pathlib import Path
import json, subprocess, sys, tempfile, wave

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'cut2'))
import finish as F

with tempfile.TemporaryDirectory(prefix='papercraft-mux-', dir='/private/tmp') as folder:
    F.WORK = Path(folder)
    video = F.WORK / 'one-second.mp4'
    subprocess.run([F.FF, '-v', 'error', '-y', '-f', 'lavfi', '-i',
                    'color=c=tan:s=1920x1080:r=30', '-frames:v', '30',
                    '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p',
                    '-video_track_timescale', '15360', str(video)], check=True)
    audio = F.WORK / 'audio.wav'
    with wave.open(str(audio), 'wb') as w:
        w.setparams((2, 2, 48000, 0, 'NONE', 'not compressed'))
        for _ in range(121): w.writeframes(b'\0' * 48000 * 4)
    srt = F.WORK / 'subtitle.srt'
    srt.write_text('1\n00:00:01,600 --> 00:00:02,600\nKiểm tra\n')
    metadata = F.WORK / 'chapters.txt'
    metadata.write_text(';FFMETADATA1\n[CHAPTER]\nTIMEBASE=1/30\nSTART=0\nEND=3000\ntitle=Long\n'
                        '[CHAPTER]\nTIMEBASE=1/30\nSTART=3000\nEND=3630\ntitle=End\n')
    output = F.WORK / 'result.mp4'
    F.mux([video] * 121, audio, srt, output, 3630, 121, metadata)
    log = (F.WORK / 'result-mux.log').read_text()
    assert 'is invalid' not in log and 'out of range' not in log, log
    info = json.loads(subprocess.check_output([F.FP, '-v', 'error', '-show_chapters',
                                             '-of', 'json', str(output)]))
    assert [(float(c['start_time']), float(c['end_time']), c['tags']['title'])
            for c in info['chapters']] == [(0., 100., 'Long'), (100., 121., 'End')]
    print('PASS long chapter mux: 3630 frames, 121 seconds, two exact chapters, no overflow', flush=True)
    # Preserve seven video frames while shortening only their container endpoint.
    # This reproduces the observed c09-s01 receipt vs container duration mismatch.
    frames = 3667
    duration = frames / 30
    with wave.open(str(audio), 'wb') as w:
        w.setparams((2, 2, 48000, 0, 'NONE', 'not compressed'))
        for _ in range(122): w.writeframes(b'\0' * 48000 * 4)
        w.writeframes(b'\0' * (7 * 1600) * 4)
    metadata.write_text(';FFMETADATA1\n[CHAPTER]\nTIMEBASE=1/30\nSTART=0\nEND=3000\ntitle=Long\n'
                        '[CHAPTER]\nTIMEBASE=1/30\nSTART=3000\nEND=3667\ntitle=End\n')
    tail = F.WORK / 'seven-frames.mp4'
    subprocess.run([F.FF, '-v', 'error', '-y', '-f', 'lavfi', '-i',
                    'color=c=tan:s=1920x1080:r=30', '-frames:v', '7',
                    '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p',
                    '-video_track_timescale', '15360', str(tail)], check=True)
    shortened = F.WORK / 'short-container.mp4'
    subprocess.run([F.FF, '-v', 'error', '-y', '-i', str(tail), '-c', 'copy',
                    '-bsf:v', r'setts=pts=PTS:dts=DTS:duration=if(eq(PTS\,3072)\,507\,DURATION)',
                    '-video_track_timescale', '15360', '-movie_timescale', '15360', str(shortened)], check=True)
    short_info = F.probe(shortened)
    assert int(short_info['streams'][0]['nb_frames']) == 7
    assert float(short_info['format']['duration']) < 7 / 30 - 0.0003
    result = F.mux([video] * 121 + [shortened, video], audio, srt, output, frames, duration, metadata)
    stream = next(s for s in result['streams'] if s['codec_type'] == 'video')
    assert int(stream['nb_frames']) == frames
    assert abs(float(stream['duration']) - duration) < 0.000001
    info = json.loads(subprocess.check_output([F.FP, '-v', 'error', '-show_chapters', '-of', 'json', str(output)]))
    assert abs(float(info['chapters'][-1]['end_time']) - duration) < 0.002
    packets = json.loads(subprocess.check_output([F.FP, '-v', 'error', '-select_streams', 'v:0',
                                                  '-show_packets', '-show_entries', 'packet=pts', '-of', 'json', str(output)]))['packets']
    assert sorted(p['pts'] for p in packets) == [n * 512 for n in range(frames)]
    decoded = F.WORK / 'delivered-audio.wav'
    subprocess.run([F.FF, '-v', 'error', '-y', '-i', str(output), '-map', '0:a:0',
                    '-c:a', 'pcm_s16le', str(decoded)], check=True)
    with wave.open(str(decoded)) as w:
        assert w.getnframes() >= frames * 1600, (w.getnframes(), frames * 1600)
    print('PASS shortened-container mux: 3667 exact 30 fps PTS and complete AAC audio samples', flush=True)
