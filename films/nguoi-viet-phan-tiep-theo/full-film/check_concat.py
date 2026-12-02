"""Real FFmpeg regression: fractional segment durations must not accumulate PTS drift."""
import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[3]))
from repair_timestamps import concat_text, require_new, packet_grid


def run(argv):
    return subprocess.run(argv, check=True, capture_output=True).stdout


class ConcatTests(unittest.TestCase):
    def test_microsecond_budget_tracks_absolute_endpoints(self):
        shots=[dict(id=f's{i}', start_frame=i*31, end_frame=(i+1)*31) for i in range(3)]
        durations=[r.split()[1] for r in concat_text(shots,30,93).splitlines() if r.startswith('duration')]
        self.assertEqual(durations,['1.033333','1.033334','1.033333'])

    def test_121_real_b_frame_segments_keep_exact_pts(self):
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)
            run(['ffmpeg','-n','-v','error','-f','lavfi','-i','testsrc2=s=64x64:r=30',
                 '-frames:v','31','-c:v','libx264','-bf','2','-pix_fmt','yuv420p',
                 '-video_track_timescale','15360',str(p/'shot.mp4')])
            shots=[dict(id='shot',start_frame=i*31,end_frame=(i+1)*31) for i in range(121)]
            # Compiler requires distinct IDs; hard links preserve the same bitstream.
            for i,s in enumerate(shots):
                s['id']=f'shot{i}'
                os.link(p/'shot.mp4', (p/s['id']).with_suffix('.mp4'))
            (p/'list.txt').write_text(concat_text(shots,30,3751))
            run(['ffmpeg','-n','-v','error','-f','concat','-safe','1','-i',str(p/'list.txt'),
                 '-c','copy','-an','-video_track_timescale','15360','-movie_timescale','3000',str(p/'out.mp4')])
            packets=json.loads(run(['ffprobe','-v','error','-select_streams','v:0','-show_packets',
                 '-show_entries','packet=pts','-of','json',str(p/'out.mp4')]))['packets']
            actual=sorted(int(x['pts']) for x in packets)
            self.assertEqual(len(actual),3751)
            for i,pts in enumerate(actual):
                self.assertEqual(pts,i*512,f'presentation frame {i}')
            self.assertEqual(packet_grid(p/'out.mp4',30,3751)['status'],'PASS')
            with self.assertRaises(ValueError):packet_grid(p/'out.mp4',30,3750)
            with self.assertRaises(ValueError):packet_grid(p/'out.mp4',24,3751)

    def test_gap_and_unsafe_names_rejected(self):
        for shots in [[dict(id='s',start_frame=1,end_frame=31)],
                      [dict(id='../escape',start_frame=0,end_frame=31)]]:
            with self.assertRaises(ValueError):concat_text(shots,30,31)

    def test_invalid_rate_and_existing_output_rejected(self):
        for fps in [0,-30,29.97,True]:
            with self.assertRaises(ValueError):
                concat_text([dict(id='s',start_frame=0,end_frame=31)],fps,31)
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)/'existing.mp4';p.write_bytes(b'keep')
            with self.assertRaises(FileExistsError):require_new([p])
            self.assertEqual(p.read_bytes(),b'keep')


if __name__ == '__main__':unittest.main(verbosity=2)
