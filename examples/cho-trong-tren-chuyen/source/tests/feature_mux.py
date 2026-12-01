"""Regression: long QuickTime chapters must survive MP4 muxing with subtitles."""
from pathlib import Path
import json, subprocess, sys, tempfile, wave

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
import feature_finish as F

with tempfile.TemporaryDirectory(prefix='papercraft-mux-', dir='/private/tmp') as folder:
    F.WORK = Path(folder)
    video = F.WORK / 'one-second.mp4'
    subprocess.run([F.FF, '-v', 'error', '-y', '-f', 'lavfi', '-i',
                    'color=c=tan:s=1920x1080:r=30', '-frames:v', '30',
                    '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p',
                    '-video_track_timescale', '15360', str(video)], check=True)
    audio = F.WORK / 'audio.wav'
    with wave.open(str(audio), 'wb') as w:
        w.setparams((2, 2, 48000, 0, 'NONE', 'not compressed'))
        for _ in range(121): w.writeframes(b'\0' * 48000 * 4)
    srt = F.WORK / 'subtitle.srt'
    srt.write_text('1\n00:00:00,000 --> 00:00:01,000\nKiểm tra\n')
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
    print('PASS long chapter mux: 3630 frames, 121 seconds, two exact chapters, no overflow')
