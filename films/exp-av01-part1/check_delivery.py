"""Bounded real mux fixture; this generates no creative animation launch."""
from pathlib import Path
import importlib.util, json, subprocess, sys, unittest
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[1]
sys.path.insert(0,str(ROOT))
spec=importlib.util.spec_from_file_location('fixture_base',ROOT/'tests/test_runtime_finish.py')
module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
from runtime.audio.production import write_pcm

class NonverbalFixture(module.FinishTests):
    def setUp(self):
        super().setUp()
        events=self.root/'events.json'
        events.write_text(json.dumps({'seconds':1,'events':[{'id':'step','kind':'tortoise-step','t':.2},{'id':'leaf','kind':'leaf-rustle','t':.6}]}))
        subprocess.run(['node',str(HERE/'audio.mjs'),str(events),str(self.root)],check=True,capture_output=True)
        # New test root: replace setup-only fixture stems, before any mux/manifest exists.
        for name,p in self.stems.items():
            p.unlink()
            data=(self.root/(name+'.pcm')).read_bytes() if name in ('ambience','sfx') else bytes(48000*4)
            write_pcm(p,data,sample_rate=48000,channels=2)

    def test_missing_audio_rejected(self):
        self.prepare([]);self.stems['sfx'].unlink()
        with self.assertRaises(FileNotFoundError):self.export(None)
        self.assertFalse((self.out/'pilot.mp4').exists())

    def test_missing_video_rejected(self):
        self.prepare([]);(self.out/'shot.mp4').unlink()
        with self.assertRaises(FileNotFoundError):self.export(None)
        self.assertFalse((self.out/'pilot.mp4').exists())

    def test_wrong_audio_endpoint_rejected(self):
        self.prepare([]);self.export(None)
        # Short source stems are valid (the mixer pads them); a short final master is not.
        wrong=self.root/'wrong-master.wav'
        write_pcm(wrong,bytes(24000*4),sample_rate=48000,channels=2)
        with self.assertRaisesRegex(ValueError,'endpoint'):
            module.verify_media(self.out/'pilot.mp4',self.timeline,wrong)

if __name__=='__main__':
    suite=unittest.defaultTestLoader.loadTestsFromTestCase(NonverbalFixture)
    result=unittest.TextTestRunner(verbosity=2).run(suite)
    raise SystemExit(not result.wasSuccessful())
