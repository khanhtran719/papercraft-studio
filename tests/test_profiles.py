"""Profile contract oracles: precedence, audience isolation, locks and frozen inputs."""
import copy
import json
from pathlib import Path
import tempfile
import unittest

from runtime.profiles.resolver import ProfileError, resolve, freeze, load_snapshot, impact


def layer(kind, id, values, *, channel='narrative', overrides=(), locks=()):
    return dict(schema_version=1, kind=kind, id=id, version='1.0.0',
                channel_id=None if kind == 'studio' else channel, status='CANDIDATE',
                provenance={'source': 'unit-test-fixture', 'sha256': 'a'*64},
                values=values, overrides=list(overrides), locks=list(locks))


def inputs(channel='narrative'):
    kids = channel == 'kids-animation'
    return [
        layer('studio', 'studio', {'technical': {'width':1920, 'height':1080, 'fps':30,
              'sample_rate':48000, 'deterministic':True, 'source_fidelity':True}}),
        layer('channel', channel, {
            'identity': {'channel_id':channel},
            'audience': {'age_band':'4-6' if kids else 'adult', 'min_age':4 if kids else 18,
                         'max_age':6 if kids else 120},
            'language':'en' if kids else 'vi',
            'storytelling': 'visual-causality' if kids else 'character-led',
            'visual': {'style':'storybook' if kids else 'documentary'},
            'character': {'design':'rounded' if kids else 'grounded'},
            'environment': {'design':'readable' if kids else 'observational'},
            'materials': {'style':'paper'},
            'color': {'palette':['#fff1aa'] if kids else ['#aabbcc']},
            'lighting': {'style':'soft' if kids else 'motivated'},
            'animation': {'style':'expressive' if kids else 'restrained', 'intensity':1.0},
            'camera': {'style':'clear-action' if kids else 'observational', 'max_speed':2.0},
            'editing': {'principles':['motivated-cuts']},
            'narration': {'mode':'optional' if kids else 'narration-led', 'voice_id':None},
            'sound': {'identity':'scene-specific'}, 'typography': {'family':'sans-serif'},
            'safety': {'constraints':['no-dangerous-imitation'] if kids else ['source-integrity']},
            'quality': {'checks':['continuity']}, 'variations':['film-palette'],
            'references':['authored-test-fixture']}, channel=channel),
        layer('format', 'kids-story' if kids else 'cinematic-story',
              {'identity':{'format_id':'kids-story' if kids else 'cinematic-story'}}, channel=channel),
        layer('film', 'test-film', {'identity':{'film_id':'test-film'}}, channel=channel)]


class ProfileTests(unittest.TestCase):
    def test_T01_T02_T08_channel_resolution_and_no_leakage(self):
        a,b = resolve(inputs()),resolve(inputs('kids-animation'))
        self.assertEqual(a['values']['language'],'vi')
        self.assertEqual(b['values']['language'],'en')
        self.assertNotEqual(a['values']['character'],b['values']['character'])
        self.assertEqual(a['values']['color']['palette'],['#aabbcc'])
        self.assertEqual(b['values']['color']['palette'],['#fff1aa'])
        self.assertEqual(b['status'],'CANDIDATE')

    def test_T03_requires_one_explicit_channel_and_correct_order(self):
        for change in ('missing','mixed','repeat','order'):
            x=inputs()
            if change=='missing': del x[1]
            elif change=='mixed': x[-1]['channel_id']='kids-animation'
            elif change=='repeat': x.insert(2,copy.deepcopy(x[1]))
            else: x[-1],x[-2]=x[-2],x[-1]
            with self.subTest(change=change), self.assertRaises(ProfileError): resolve(x)

    def test_T04_reject_invalid_versions_unknown_fields_and_types(self):
        for key,value in [('schema_version',2),('schema_version',True),('version','latest'),('typo',True)]:
            x=inputs();x[-1][key]=value
            with self.subTest(key=key),self.assertRaises(ProfileError):resolve(x)
        for values in [{'camera':{'max_speeed':2}}, {'technical':{'fps':True}},
                       {'animation':{'intensity':float('nan')}}, {'color':{'palette':['invalid']}},
                       {'camera':{}}, {'visual':{'style':None}}]:
            x=inputs();x[-1]['values'].update(values)
            with self.subTest(values=values),self.assertRaises(ProfileError):resolve(x)

    def test_explicit_override_and_provenance(self):
        x=inputs();x[-1]['values']['camera']={'max_speed':1.5}
        with self.assertRaisesRegex(ProfileError,'override'):resolve(x)
        x[-1]['overrides']=['camera.max_speed']
        result=resolve(x)
        self.assertEqual(result['values']['camera']['max_speed'],1.5)
        self.assertEqual(result['origins']['camera.max_speed'],'film:test-film@1.0.0')
        self.assertEqual(len(result['layers']),4)
        x[-1]['overrides'].append('camera.style')
        with self.assertRaisesRegex(ProfileError,'unused'):resolve(x)

    def test_T05_locks_and_scene_protection(self):
        x=inputs();x[1]['locks']=['visual'];x[-1]['values']['visual']={'style':'new'}
        x[-1]['overrides']=['visual.style']
        with self.assertRaisesRegex(ProfileError,'locked'):resolve(x)
        for values,path in [({'audience':{'min_age':2}},'audience.min_age'),
                            ({'identity':{'film_id':'other'}},'identity.film_id'),
                            ({'safety':{'constraints':[]}},'safety.constraints'),
                            ({'technical':{'source_fidelity':False}},'technical.source_fidelity')]:
            x=inputs();x.append(layer('scene','s1',values,overrides=[path]))
            with self.subTest(path=path),self.assertRaises(ProfileError):resolve(x)

    def test_studio_has_no_creative_defaults(self):
        x=inputs();x[0]['values']['language']='vi'
        with self.assertRaisesRegex(ProfileError,'studio'):resolve(x)

    def test_T06_determinism_input_immutability_and_exclusive_freeze(self):
        x=inputs();before=copy.deepcopy(x);a=resolve(x)
        self.assertEqual(x,before)
        self.assertEqual(a,resolve(json.loads(json.dumps(x,sort_keys=True))))
        with tempfile.TemporaryDirectory() as tmp:
            path=Path(tmp)/'effective.json';freeze(a,path)
            self.assertEqual(load_snapshot(path),a)
            with self.assertRaises(FileExistsError):freeze(a,path)
            bad=json.loads(path.read_text());bad['values']['language']='en'
            path.write_text(json.dumps(bad))
            with self.assertRaisesRegex(ProfileError,'hash'):load_snapshot(path)

    def test_T07_dependency_proof_and_metadata_changes(self):
        x=inputs();a=resolve(x);x[-1]['values']['camera']={'max_speed':1.5}
        x[-1]['overrides']=['camera.max_speed'];b=resolve(x)
        proof=impact(a,b,['language','narration'])
        self.assertEqual(proof['decision'],'REUSE')
        self.assertEqual(proof['from_hash'],a['sha256'])
        self.assertEqual(impact(a,b,['camera'])['decision'],'STALE')
        self.assertEqual(impact(a,b,None)['decision'],'STALE')
        with self.assertRaises(ProfileError):impact(a,b,['camrea'])
        x=inputs();x[-1]['provenance']['source']='new-reference';c=resolve(x)
        self.assertNotEqual(a['sha256'],c['sha256'])
        self.assertEqual(impact(a,c,['camera'])['decision'],'REUSE')
        self.assertEqual(impact(a,c,['@provenance'])['decision'],'STALE')

    def test_T09_supported_age_range_applies_to_actual_interval(self):
        x=inputs('kids-animation');x[1]['values']['audience']['max_age']=11
        with self.assertRaisesRegex(ProfileError,'age'):resolve(x)
        x=inputs('kids-animation');del x[1]['values']['safety']
        with self.assertRaises(ProfileError):resolve(x)

    def test_T10_series_identity_and_canon_are_immutable_below_series(self):
        x=inputs('kids-animation')
        series=layer('series','test-series',{'identity':{'series_id':'test-series'},
                     'series':{'canon_sha256':'b'*64,'character_ids':['p1','p2'],
                               'design_version':'1.0.0','voice_ids':['voice-1','voice-2']}},channel='kids-animation')
        x.insert(3,series);a=resolve(x)
        x[-1]['id']='episode-2';x[-1]['values']['identity']['film_id']='episode-2'
        self.assertEqual(a['values']['series'],resolve(x)['values']['series'])
        x[-1]['values']['series']={'character_ids':['p3']}
        x[-1]['overrides']=['series.character_ids']
        with self.assertRaisesRegex(ProfileError,'locked'):resolve(x)

    def test_identity_cannot_be_forged_and_lock_must_exist(self):
        x=inputs();x[1]['values']['identity']['channel_id']='other'
        with self.assertRaises(ProfileError):resolve(x)
        x=inputs();x[1]['locks']=['camera.nonexistent']
        with self.assertRaises(ProfileError):resolve(x)


if __name__=='__main__':unittest.main()
