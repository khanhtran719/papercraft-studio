"""Exercise FFmpeg select parsing beyond its linear expression-depth limit."""
import subprocess
import unittest
from review_full import select_expression


class FullReviewTests(unittest.TestCase):
    def test_1000_sparse_frames_keep_exact_presentation_indices(self):
        frames=list(range(0,2000,2))
        raw=subprocess.run(['ffmpeg','-v','error','-f','lavfi','-i','testsrc2=s=16x16:r=30:d=67',
            '-vf','select='+select_expression(frames),'-fps_mode','passthrough','-f','framemd5','-'],
            check=True,capture_output=True).stdout.decode()
        pts=[int(r.split(',')[2]) for r in raw.splitlines() if r and not r.startswith('#')]
        self.assertEqual(pts,frames)

    def test_invalid_frame_sets_rejected(self):
        for frames in [[],[1,0],[1,1],[-1],[True],[1.2]]:
            with self.assertRaises(ValueError):select_expression(frames)


if __name__ == '__main__':unittest.main(verbosity=2)
