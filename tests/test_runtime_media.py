"""Actual FFmpeg boundary: endpoints alone must not validate the wrong soundtrack."""
import copy, math, shutil, struct, subprocess, tempfile, unittest
from pathlib import Path
from runtime.audio.production import write_pcm, mix_stems, measure_pcm, subtitles
from runtime.validation.media import verify_media

@unittest.skipUnless(shutil.which('ffmpeg') and shutil.which('ffprobe'), 'FFmpeg required')
class MediaTests(unittest.TestCase):
 def setUp(self):
  self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup);self.p=Path(self.tmp.name)
  self.timeline=dict(fps=30,width=64,height=64,total_frames=30,cues=[dict(start_frame=3,end_frame=24,text='Xin chào.')])
  for name,hz in [('voice',440),('wrong',880),('silence',0)]:
   pcm=b''.join(struct.pack('<h',round(5000*math.sin(i*2*math.pi*hz/48000))) for i in range(48000))
   write_pcm(self.p/(name+'.wav'),pcm,sample_rate=48000,channels=1)
  (self.p/'subtitle.srt').write_text(subtitles(self.timeline['cues'],30))
 def movie(self,voice='voice'):
  out=self.p/(voice+'.mp4')
  subprocess.run(['ffmpeg','-n','-v','error','-f','lavfi','-i','color=c=red:s=64x64:r=30:d=1','-i',str(self.p/(voice+'.wav')),'-i',str(self.p/'subtitle.srt'),'-map','0:v','-map','1:a','-map','2:0','-c:v','libx264','-pix_fmt','yuv420p','-c:a','aac','-c:s','mov_text','-video_track_timescale','15360','-movie_timescale','3000',str(out)],check=True,capture_output=True)
  return out
 def test_actual_decode_pts_subtitles_and_matching_audio(self):
  r=verify_media(self.movie(),self.timeline,self.p/'voice.wav')
  self.assertEqual(r['frames'],30);self.assertEqual(r['subtitle_cues'],1)
 def test_same_duration_wrong_audio_must_fail(self):
  with self.assertRaisesRegex(ValueError,'audio content'):
   verify_media(self.movie('wrong'),self.timeline,self.p/'voice.wav')
 def test_silence_instead_of_voice_must_fail(self):
  with self.assertRaisesRegex(ValueError,'audio content'):
   verify_media(self.movie('silence'),self.timeline,self.p/'voice.wav')
 def test_wrong_frame_count_and_subtitle_text_fail(self):
  movie=self.movie();bad=copy.deepcopy(self.timeline);bad['total_frames']=29
  with self.assertRaises(ValueError):verify_media(movie,bad)
  bad=copy.deepcopy(self.timeline);bad['cues'][0]['text']='Sai lời.'
  with self.assertRaisesRegex(ValueError,'subtitle'):verify_media(movie,bad)
 def test_four_stems_mix_exact_endpoint_and_no_overwrite(self):
  stems={k:self.p/('voice.wav' if k=='voice' else 'silence.wav') for k in ['voice','music','ambience','sfx']}
  out=self.p/'mix.wav';result=mix_stems(stems,out,total_samples=49600)
  self.assertEqual((result['samples'],result['channels']),(49600,2))
  before=out.read_bytes()
  with self.assertRaises(FileExistsError):mix_stems(stems,out,total_samples=49600)
  self.assertEqual(out.read_bytes(),before)
