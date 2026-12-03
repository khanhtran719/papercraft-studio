"""Real local ledger locks and PCM/timeline preparation; no production renderer."""
from pathlib import Path
import importlib.util, json, subprocess, sys, tempfile, unittest, wave

ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('kids_portfolio',ROOT/'scripts/kids_portfolio.py')
k=importlib.util.module_from_spec(spec);spec.loader.exec_module(k)

class PortfolioTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory();self.root=Path(self.temp.name)
        self.auth={'recorded_utc':k.utc(),'working_limits':{'full_launches_per_probe':1,'development_capture_launches_per_probe':1,'media_bytes':2**30,'render_wall_seconds':3600,'agent_elapsed_seconds':3600}}
        (self.root/'authorization.json').write_text(json.dumps(self.auth))
    def tearDown(self):self.temp.cleanup()
    def test_failure_counts_and_no_repeat_or_new_capture_after_cap(self):
        with self.assertRaisesRegex(ValueError,'fixture'):
            with k.operation(self.root,'av01','pilot','r1','capture'):raise ValueError('fixture')
        self.assertEqual(k.read(self.root/'operations/av01-pilot-r1-capture.end.json')['status'],'FAIL')
        with self.assertRaises(FileExistsError):
            with k.operation(self.root,'av01','pilot','r1','capture'):pass
        with self.assertRaisesRegex(RuntimeError,'launch cap'):
            with k.operation(self.root,'av01','pilot','r2','capture'):pass
    def test_unknown_operation_prevents_next_writer(self):
        ledger=self.root/'operations';ledger.mkdir()
        (ledger/'orphan.start.json').write_text(json.dumps({'probe':'av01','trial':'pilot','stage':'capture'}))
        with self.assertRaisesRegex(RuntimeError,'UNKNOWN'):
            with k.operation(self.root,'av02','full','r1','stage'):pass
    def test_concurrent_process_cannot_enter_writer(self):
        with k.operation(self.root,'av01','full','r1','stage'):
            code="import fcntl,sys; f=open(sys.argv[1],'a'); fcntl.flock(f,fcntl.LOCK_EX|fcntl.LOCK_NB)"
            result=subprocess.run([sys.executable,'-c',code,str(self.root/'.single-writer.lock')],capture_output=True)
            self.assertNotEqual(result.returncode,0)
            self.assertIn(b'BlockingIOError',result.stderr)
    def test_bad_scope_and_elapsed_cap_reject_before_operation(self):
        with self.assertRaises(ValueError):
            with k.operation(self.root,'av04','full','r1','capture'):pass
        self.auth['working_limits']['agent_elapsed_seconds']=0
        (self.root/'authorization.json').write_text(json.dumps(self.auth))
        with self.assertRaisesRegex(RuntimeError,'elapsed'):
            with k.operation(self.root,'av01','full','r1','stage'):pass
    def fixture(self,probe):
        here=self.root/'films'/k.FILMS[probe];here.mkdir(parents=True)
        (here/'source.md').write_text('**P01** Source action.\n')
        (here/'index.html').write_text('<html><script type="module" src="scene.js"></script></html>')
        (here/'motion.mjs').write_text("export const FPS=30,DURATION_SECONDS=2,BEATS=[{id:'A1',start_frame:0,end_frame:60}],SHOTS=BEATS,TRIALS={pilot:{start_frame:0,total_frames:60,shots:SHOTS}},SOUND_EVENTS=[];")
        # A PCM fixture is only a fixture; production sound has a separate test.
        (here/'audio.mjs').write_text("import fs from 'node:fs'; const n=JSON.parse(fs.readFileSync(process.argv[2])).seconds*48000*4;for(const s of ['sfx','ambience'])fs.writeFileSync(process.argv[3]+'/'+s+'.pcm',Buffer.alloc(n),{flag:'wx'});")
        return here
    def test_nonverbal_prepare_no_fake_cues_and_no_overwrite(self):
        self.fixture('av01');k.prepare(self.root,'av01','pilot')
        tl=k.read(self.root/'production/timeline.json')
        self.assertEqual((tl['total_frames'],tl['total_samples'],tl['cues']),(60,96000,[]))
        with wave.open(str(self.root/'production/audio/voice.wav')) as w:self.assertEqual(w.getnframes(),96000)
        with self.assertRaises(FileExistsError):k.prepare(self.root,'av01','pilot')
    def test_measured_dialogue_is_placed_from_compiled_sample_boundary(self):
        here=self.fixture('av02');wav=here/'line.wav'
        pcm=(1000).to_bytes(2,'little',signed=True)*2*24000
        k.write_pcm(wav,pcm,sample_rate=48000,channels=2)
        (here/'measured-dialogue.json').write_text(json.dumps({'cues':[{'id':'line1','text':'One more slide','start_frame':15,'samples':24000,'audio_path':str(wav.relative_to(self.root)),'audio_sha256':k.sha(wav)}]}))
        k.prepare(self.root,'av02','pilot')
        tl=k.read(self.root/'production/timeline.json');self.assertEqual(tl['cues'][0]['end_frame'],30)
        with wave.open(str(self.root/'production/audio/voice.wav')) as w: data=w.readframes(w.getnframes())
        self.assertEqual(data[:24000*4],bytes(24000*4));self.assertEqual(data[24000*4:48000*4],pcm)
        self.assertEqual(data[48000*4:],bytes(48000*4))
    def test_missing_dialogue_never_becomes_silent_final(self):
        self.fixture('av03')
        with self.assertRaisesRegex(RuntimeError,'dialogue missing'):k.prepare(self.root,'av03','pilot')

if __name__=='__main__':unittest.main()
