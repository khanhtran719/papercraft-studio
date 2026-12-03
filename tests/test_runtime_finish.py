"""Real FFmpeg mux boundary; capture receipts below are explicit test fixtures."""
import copy
import json
import math
import shutil
import struct
import subprocess
import tempfile
import unittest
from pathlib import Path

from runtime.audio.production import write_pcm, subtitles
from runtime.capture.finish import finish
from runtime.capture.receipts import sha
from runtime.capture.session import capture_session, save_new
from runtime.validation.media import verify_media


@unittest.skipUnless(shutil.which('ffmpeg') and shutil.which('ffprobe'), 'FFmpeg required')
class FinishTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name).resolve()
        self.input = self.root / 'source.txt'
        self.input.write_text('Synthetic mux boundary fixture, not a captured film.')
        self.binding = dict(film_id='mux-fixture', scope='sequence:test', revision='r1',
                            source_sha256=sha(self.input), profile_sha256='b'*64)
        self.timeline = dict(fps=30, width=64, height=64, total_frames=30, cues=[],
                             shots=[dict(id='shot', start_frame=0, end_frame=30)])
        tone = b''.join(struct.pack('<h', round(5000*math.sin(i*2*math.pi*440/48000)))
                        for i in range(48000))
        self.stems = {}
        for name in ['voice', 'music', 'ambience', 'sfx']:
            p = self.root / (name+'.wav')
            write_pcm(p, tone if name=='ambience' else b'\0'*96000,
                      sample_rate=48000, channels=1)
            self.stems[name] = p

    def prepare(self, cues):
        self.timeline['cues'] = cues
        self.out = self.root / 'segments'
        with capture_session(self.root, self.out, self.binding, [self.input],
                             self.timeline, [0, 29], 'synthetic test fixture') as (_, mh, _):
            movie = self.out / 'shot.mp4'
            subprocess.run(['ffmpeg','-n','-v','error','-f','lavfi','-i',
                            'testsrc2=s=64x64:r=30:d=1','-c:v','libx264','-bf','2',
                            '-pix_fmt','yuv420p','-video_track_timescale','15360',str(movie)],
                           check=True, capture_output=True)
            receipt = dict(shot='shot', start_frame=0, end_frame=30, frames=30,
                           binding=self.binding, input_manifest_sha256=mh,
                           sha256=sha(movie), bytes=movie.stat().st_size, status='PASS',
                           test_fixture='lavfi synthetic video; no browser capture claim')
            save_new(self.out/'segment-receipts.json', [receipt])
            save_new(self.out/'browser-checks.json', dict(
                binding=self.binding, input_manifest_sha256=mh, expected_frames=[0,29],
                anchors=[dict(frame=f) for f in [0,29]], pixel_seek_repeat='PASS', errors=[],
                test_fixture='schema fixture only; real boundary under test is finish/mux'))

    def export(self, subtitle):
        return finish(self.root,self.out,self.timeline,self.stems,subtitle,self.binding,
                      [self.input],title='Nonverbal fixture',language='eng')

    def test_nonverbal_sound_without_subtitle_and_no_overwrite(self):
        self.prepare([])
        report = self.export(None)
        self.assertEqual(report['frames'],30)
        self.assertEqual(report['subtitle_cues'],0)
        self.assertEqual(report['subtitle_policy'],'absent')
        movie=self.out/'pilot.mp4'
        probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams',
                                                  '-of','json',str(movie)]))
        self.assertEqual([s['codec_type'] for s in probe['streams']],['video','audio'])
        self.assertEqual(probe['streams'][1].get('tags',{}).get('language'),'eng')
        before=movie.read_bytes()
        with self.assertRaises(FileExistsError): self.export(None)
        self.assertEqual(movie.read_bytes(),before)

    def test_narrative_subtitle_preserved_and_unexpected_track_rejected(self):
        cues=[dict(start_frame=3,end_frame=24,text='Xin chào.')]
        self.prepare(cues)
        srt=self.root/'subtitle.srt';srt.write_text(subtitles(cues,30))
        report=self.export(srt)
        self.assertEqual(report['subtitle_cues'],1)
        bad=copy.deepcopy(self.timeline);bad['cues']=[]
        with self.assertRaisesRegex(ValueError,'unexpected subtitle'):
            verify_media(self.out/'pilot.mp4',bad,self.out/'master.wav')

    def test_missing_required_or_unwanted_subtitle_rejected_before_writes(self):
        self.prepare([dict(start_frame=3,end_frame=24,text='Required')])
        with self.assertRaisesRegex(ValueError,'subtitle'):
            self.export(None)
        self.assertFalse((self.out/'post-input-manifest.json').exists())
        self.timeline['cues']=[]
        empty=self.root/'empty.srt';empty.write_text('')
        with self.assertRaisesRegex(ValueError,'subtitle'):
            self.export(empty)
        self.assertFalse((self.out/'post-input-manifest.json').exists())


if __name__ == '__main__': unittest.main(verbosity=2)
