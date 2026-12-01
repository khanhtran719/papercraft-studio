import copy
import unittest
import test_studio
from runtime.validation.quality import evaluate_review
from runtime.validation.studio import ContractError

# Reuse fixture helpers without inheriting duplicate test execution.
class QualityTests(unittest.TestCase):
    setUp=test_studio.StudioTests.setUp
    artifact=test_studio.StudioTests.artifact
    snap=test_studio.StudioTests.snap
    def dossier(self):
        a=self.artifact('design')
        keys=['narrative_fidelity','visual_storytelling','scene_continuity','cinematography','character_performance','art_direction','narration_quality','editing_pacing','emotional_impact']
        return {'stage':'pre-production','kind':'self-review','targets':{'design':self.snap(a)},'categories':{k:{'status':'VERIFIED','score':4,'assessment_type':'design','evidence':[{'artifact_id':'design','locator':'sequence-one'}],'rationale':'Source-traced plan'} for k in keys},'findings':[],'verdict':'PASS_WITH_NOTES','limitations':['No render']}
    def test_valid_design_score_reports_scope(self):
        r=evaluate_review(self.dossier(),self.root,self.state['artifacts'])
        self.assertEqual(r['weighted_score'],4.0);self.assertEqual(r['observed_weight'],100)
        self.assertEqual(r['scope'],'pre-production design/evidence only')
    def test_actual_audio_cannot_be_scored_from_plan(self):
        r=self.dossier();r['categories']['narration_quality']['assessment_type']='actual'
        with self.assertRaisesRegex(ContractError,'actual'): evaluate_review(r,self.root,self.state['artifacts'])
    def test_blocking_major_beats_high_score(self):
        r=self.dossier();r['findings']=[{'id':'wrong-fact','severity':'MAJOR','blocking':True,'status':'OPEN'}]
        with self.assertRaisesRegex(ContractError,'blocking'): evaluate_review(r,self.root,self.state['artifacts'])
        r['verdict']='HOLD';self.assertEqual(evaluate_review(r,self.root,self.state['artifacts'])['verdict'],'HOLD')
    def test_unverified_is_not_max_score(self):
        r=self.dossier();row=r['categories']['narration_quality'];row.update(status='NOT_VERIFIED',score=None,evidence=[],rationale='No audio')
        out=evaluate_review(r,self.root,self.state['artifacts']);self.assertEqual(out['observed_weight'],90)
        row['score']=5
        with self.assertRaises(ContractError): evaluate_review(r,self.root,self.state['artifacts'])
    def test_stale_review_scope_rejected(self):
        r=self.dossier();r['targets']['design']['sha256']='0'*64
        with self.assertRaisesRegex(ContractError,'stale'): evaluate_review(r,self.root,self.state['artifacts'])
    def test_evidence_locator_required(self):
        r=self.dossier();r['categories']['scene_continuity']['evidence'][0]['locator']=''
        with self.assertRaises(ContractError): evaluate_review(r,self.root,self.state['artifacts'])
