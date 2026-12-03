"""Cross-band audience contract, using the brief and pre-change snapshots as oracles."""
import copy
import json
from pathlib import Path
import unittest
from runtime.profiles.resolver import ProfileError, resolve, load_snapshot
from test_profiles import inputs, layer
ROOT = Path(__file__).resolve().parents[1]

class KidsAudienceTests(unittest.TestCase):
    def audience(self, low, high, band):
        layers = inputs('kids-animation')
        layers[1]['values']['audience'] = dict(age_band=band, min_age=low, max_age=high)
        return layers

    def test_existing_bands_and_subintervals(self):
        for low, high, band in [(2,3,'2-3'),(4,6,'4-6'),(7,10,'7-10'),(5,6,'4-6'),(7,7,'7-10')]:
            with self.subTest(low=low, high=high):
                self.assertEqual(resolve(self.audience(low,high,band))['values']['audience'],
                                 dict(age_band=band,min_age=low,max_age=high))

    def test_cross_band_intervals_keep_exact_target(self):
        for low,high,band in [(5,7,'4-6'),(3,4,'2-3'),(6,7,'4-6'),(2,10,'2-3')]:
            with self.subTest(low=low,high=high):
                result=resolve(self.audience(low,high,band))
                self.assertEqual(result['values']['audience'],dict(age_band=band,min_age=low,max_age=high))
                self.assertEqual(result['status'],'CANDIDATE')

    def test_reversed_unsupported_and_conflicting_primary_guidance(self):
        for low,high,band in [(7,5,'7-10'),(1,3,'2-3'),(5,11,'4-6'),(11,12,'7-10'),
                              (5,7,'7-10'),(5,7,'2-3'),(5,7,'adult')]:
            with self.subTest(low=low,high=high,band=band), self.assertRaises(ProfileError):
                resolve(self.audience(low,high,band))

    def test_missing_and_noninteger_age_rejected(self):
        for name in ['min_age','max_age','age_band']:
            x=self.audience(5,7,'4-6');del x[1]['values']['audience'][name]
            with self.subTest(name=name),self.assertRaises(ProfileError):resolve(x)
        for value in [True,5.5,None,'5']:
            x=self.audience(5,7,'4-6');x[1]['values']['audience']['min_age']=value
            with self.subTest(value=value),self.assertRaises(ProfileError):resolve(x)

    def test_explicit_project_override_and_scene_protection(self):
        x=inputs('kids-animation');x[-1]['values']['audience']={'min_age':5,'max_age':7}
        with self.assertRaisesRegex(ProfileError,'override'):resolve(x)
        x[-1]['overrides']=['audience.min_age','audience.max_age']
        result=resolve(x)
        self.assertEqual(result['values']['audience']['max_age'],7)
        self.assertEqual(result['values']['safety'],x[1]['values']['safety'])
        x.append(layer('scene','scene-1',{'audience':{'max_age':8}},channel='kids-animation',overrides=['audience.max_age']))
        with self.assertRaisesRegex(ProfileError,'scene protected'):resolve(x)

    def test_determinism_and_immutability(self):
        x=self.audience(5,7,'4-6');before=copy.deepcopy(x)
        self.assertEqual(resolve(x),resolve(json.loads(json.dumps(x,sort_keys=True))))
        self.assertEqual(x,before)

    def test_legacy_values_and_frozen_profiles_remain_usable(self):
        from scripts.resolve_profile import load
        oracle=json.loads((ROOT/'docs/kids-production/phase-01.3.2A/evidence/legacy-resolutions.json').read_text())
        for name,item in oracle.items():
            current=resolve([load(ROOT/p) for p in item['paths']]);old=item['snapshot']
            with self.subTest(name=name):
                for field in ['values','origins','locks','layers','schema_sha256','status']:
                    self.assertEqual(current[field],old[field])
        for name in ['validation-retail','nguoi-viet-phan-tiep-theo']:
            p=ROOT/f'films/{name}/runtime-pilot/effective-profile.json'
            before=p.read_bytes();snapshot=load_snapshot(p)
            self.assertEqual(snapshot['values']['audience']['age_band'],'adult')
            self.assertEqual(p.read_bytes(),before)

    def test_adult_lower_boundary_unchanged(self):
        x=inputs();x[1]['values']['audience']['min_age']=17
        with self.assertRaisesRegex(ProfileError,'adult'):resolve(x)
        x[1]['values']['audience']['min_age']=18
        self.assertEqual(resolve(x)['values']['audience']['min_age'],18)

if __name__=='__main__': unittest.main()
