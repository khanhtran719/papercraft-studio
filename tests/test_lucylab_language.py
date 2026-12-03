"""Language is cache identity metadata, not an invented provider request field."""
from pathlib import Path
import importlib.util, unittest

spec=importlib.util.spec_from_file_location('voice_language',Path(__file__).resolve().parents[1]/'scripts/lucylab_voice.py')
voice=importlib.util.module_from_spec(spec);spec.loader.exec_module(voice)

class LanguageTests(unittest.TestCase):
    def test_explicit_vietnamese_keeps_existing_default_cache_identity(self):
        self.assertEqual(voice.make_plan('Một câu.'),voice.make_plan('Một câu.',language='vi'))
    def test_english_cannot_reuse_vietnamese_key(self):
        old=voice.make_plan('One more slide.')
        en=voice.make_plan('One more slide.',language='en')
        self.assertEqual(en['language'],'en')
        self.assertNotEqual(old['identity'],en['identity'])
        self.assertNotEqual(old['cues'][0]['key'],en['cues'][0]['key'])
        self.assertEqual(old['cues'][0]['text'],en['cues'][0]['text'])
    def test_only_declared_supported_metadata_languages(self):
        for value in ('',None,'auto','en; command'):
            with self.assertRaises(voice.TrialError):voice.make_plan('Wait.',language=value)

if __name__=='__main__':unittest.main()
