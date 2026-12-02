"""Real profile files + CLI subprocess boundary, no render or network."""
import copy
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from runtime.profiles.resolver import resolve
from scripts.resolve_profile import load
ROOT=Path(__file__).resolve().parents[1]

class ChannelTests(unittest.TestCase):
    def test_real_channel_identity_and_provenance(self):
        studio=load(ROOT/'profiles/studio.json')
        for channel,format,film,language,style in [
            ('narrative','cinematic-story','office','vi','Cinematic Paper Documentary'),
            ('kids-animation','kids-story','kids-design-only','en','Playful Paper Storybook')]:
            a=resolve([studio,load(ROOT/f'profiles/channels/{channel}/profile.json'),
                       load(ROOT/f'profiles/formats/{format}.json'),load(ROOT/f'profiles/examples/{film}.json')])
            self.assertEqual(a['values']['language'],language)
            self.assertEqual(a['values']['visual']['style'],style)
            self.assertEqual(a['status'],'CANDIDATE')
            self.assertEqual(set(studio['values']),{'technical'})

    def test_cli_unknown_channel_and_no_overwrite(self):
        with tempfile.TemporaryDirectory() as tmp:
            out=Path(tmp)/'effective.json'
            args=[sys.executable,'-B',str(ROOT/'scripts/resolve_profile.py'),'--channel','narrative',
                  '--format','cinematic-story','--film',str(ROOT/'profiles/examples/office.json'),'--output',str(out)]
            a=subprocess.run(args,cwd=tmp,capture_output=True)
            self.assertEqual(a.returncode,0,a.stderr)
            before=out.read_bytes()
            self.assertNotEqual(subprocess.run(args,cwd=tmp,capture_output=True).returncode,0)
            args[4]='not-a-channel'
            self.assertNotEqual(subprocess.run(args,cwd=tmp,capture_output=True).returncode,0)
            self.assertEqual(out.read_bytes(),before)

    def test_stale_source_provenance_rejected(self):
        d=load(ROOT/'profiles/examples/office.json');d['provenance']['sha256']='0'*64
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)/'bad.json';p.write_text(json.dumps(d))
            with self.assertRaises(ValueError):load(p)

    def test_explicit_age_profiles_within_research_crosswalk(self):
        for band,low,high in [('2-3',2,3),('4-6',4,6),('7-10',7,10)]:
            p=json.loads((ROOT/f'profiles/channels/kids-animation/age-bands/{band}.json').read_text())
            self.assertEqual(p['audience'],dict(age_band=band,min_age=low,max_age=high))
            self.assertEqual(p['status'],'CANDIDATE')

if __name__=='__main__':unittest.main()
