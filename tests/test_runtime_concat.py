"""Shared concat regression from the full-film timestamp defect, using real B-frames."""
import json
import os
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path
from runtime.capture.finish import concat_text


class ConcatTests(unittest.TestCase):
    def test_numeric_shot_ids_remain_compatible(self):
        self.assertEqual(concat_text([
            dict(id='001', start_frame=0, end_frame=30),
            dict(id='02-opening', start_frame=30, end_frame=60),
        ], 30, 60), "file '001.mp4'\nduration 1.000000\nfile '02-opening.mp4'\nduration 1.000000\n")

    def test_microsecond_budget_matches_absolute_boundaries(self):
        shots=[dict(id=f's{i}',start_frame=i*31,end_frame=(i+1)*31) for i in range(3)]
        durations=[row.split()[1] for row in concat_text(shots,30,93).splitlines()
                   if row.startswith('duration')]
        self.assertEqual(durations,['1.033333','1.033334','1.033333'])

    def test_invalid_rate_gaps_and_unsafe_names_rejected(self):
        for fps in [0,-30,29.97,True]:
            with self.assertRaises(ValueError):
                concat_text([dict(id='s',start_frame=0,end_frame=31)],fps,31)
        for shots in [[dict(id='s',start_frame=1,end_frame=31)],
                      [dict(id='../escape',start_frame=0,end_frame=31)]]:
            with self.assertRaises(ValueError):concat_text(shots,30,31)

    @unittest.skipUnless(shutil.which('ffmpeg') and shutil.which('ffprobe'),'FFmpeg required')
    def test_121_fractional_segments_keep_every_pts_on_frame_grid(self):
        with tempfile.TemporaryDirectory() as temp:
            p=Path(temp)
            subprocess.run(['ffmpeg','-n','-v','error','-f','lavfi','-i','testsrc2=s=64x64:r=30',
                            '-frames:v','31','-c:v','libx264','-bf','2','-pix_fmt','yuv420p',
                            '-video_track_timescale','15360',str(p/'original.mp4')],
                           check=True,capture_output=True)
            shots=[]
            for i in range(121):
                shots.append(dict(id=f's{i}',start_frame=i*31,end_frame=(i+1)*31))
                os.link(p/'original.mp4',p/f's{i}.mp4')
            (p/'list.txt').write_text(concat_text(shots,30,3751))
            subprocess.run(['ffmpeg','-n','-v','error','-f','concat','-safe','1',
                            '-i',str(p/'list.txt'),'-c','copy','-an',
                            '-video_track_timescale','15360','-movie_timescale','3000',
                            str(p/'out.mp4')],check=True,capture_output=True)
            data=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams',
                'v:0','-show_packets','-show_entries','packet=pts','-of','json',str(p/'out.mp4')]))
            pts=sorted(int(x['pts']) for x in data['packets'])
            self.assertEqual(len(pts),3751)
            for frame,value in enumerate(pts):self.assertEqual(value,frame*512,f'frame {frame}')


if __name__=='__main__':unittest.main(verbosity=2)
