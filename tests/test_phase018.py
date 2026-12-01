"""Phase 01.8 counterexamples; synthetic acceptance is fixture data, never film evidence."""
import copy
import unittest
import test_studio
from runtime.validation.studio import validate, validate_cinematic, ContractError, GATE_CHECKS

class PilotContracts(unittest.TestCase):
    setUp = test_studio.StudioTests.setUp
    artifact = test_studio.StudioTests.artifact
    snap = test_studio.StudioTests.snap
    dep = test_studio.StudioTests.dep
    evidence = test_studio.StudioTests.evidence
    cinema = test_studio.StudioTests.cinema
    design_gate = test_studio.StudioTests.design_gate

    def binding(self, scope='full-film'):
        return dict(film_id=self.state['film_id'], revision=self.state['revision'],
                    production_scope=self.state.get('production_scope','full-film'), scope=scope,
                    source=self.snap(self.state['artifacts'][0]))

    def design(self):
        _, e = self.design_gate()
        e['binding'] = self.binding()
        return e

    def final(self):
        self.design(); self.state.update(mode='full-production', stage='D', source_approval='APPROVED')
        self.state['source_approval_provenance']=dict(actor='user',external_provenance='synthetic source approval fixture',source=self.snap(self.state['artifacts'][0]),scope='full-film')
        delivery=self.artifact('delivery-a','film A','delivery')
        for g,kinds in [('G2',['pilot','audio','input_manifest']),('G3',['timeline'])]:
            targets=[self.artifact(k,k,k) for k in kinds]
            if g=='G3': targets.append(delivery)
            e=self.evidence(targets,checks=list(GATE_CHECKS[g]));e['binding']=self.binding()
            self.state['gates'][g]=dict(status='PASS',scope='full-film',evidence_ids=[e['id']])
        human=self.evidence([delivery],kind='human_acceptance',actor='user',checks=['human_acceptance'])
        human.update(binding=self.binding(),external_provenance='synthetic user acceptance fixture')
        review=self.evidence([delivery],kind='independent_review',checks=['independent_review'])
        review['binding']=self.binding();self.receipt(review)
        self.state['gates']['G4']=dict(status='PASS',scope='full-film',evidence_ids=[human['id'],review['id']])
        return delivery,human,review

    def receipt(self,e):
        a=self.artifact('execution', {k:e[k] for k in ['actor','context','targets']},'execution')
        e['execution']={k:a[k] for k in ['path','sha256']}

    def test_F01_valid_control(self):
        self.final();self.assertEqual(validate(self.state,self.root)['status'],'PASS')

    def test_F03_R1_stage_cannot_hide_production_gates(self):
        self.final();self.state['stage']='A'
        for approval in ['UNKNOWN','PENDING','REJECTED','APPROVED']:
            with self.subTest(approval=approval):
                self.state['source_approval']=approval
                with self.assertRaisesRegex(ContractError,'stage|approval'):
                    validate(self.state,self.root)

    def test_F01_R1_acceptance_cannot_expand_technical_scope(self):
        self.final()
        self.state['gates']['G3']['scope']='sequence:pilot'
        for eid in self.state['gates']['G3']['evidence_ids']:
            next(e for e in self.state['evidence'] if e['id']==eid)['binding']=self.binding('sequence:pilot')
        with self.assertRaisesRegex(ContractError,'scope'):
            validate(self.state,self.root)

    def test_F01_wrong_binding(self):
        e=self.design()
        for key,value in [('film_id','other-film'),('revision',2),('scope','sequence:other'),('production_scope','sequence:other'),('source',{'version':2,'sha256':'0'*64})]:
            with self.subTest(key=key):
                old=copy.deepcopy(e['binding']);e['binding'][key]=value
                with self.assertRaisesRegex(ContractError,'binding'): validate(self.state,self.root)
                e['binding']=old

    def test_F01_missing_binding(self):
        _,e=self.design_gate();e.pop('binding',None)
        with self.assertRaisesRegex(ContractError,'binding'): validate(self.state,self.root)

    def test_F01_different_accepted_delivery(self):
        _,human,_=self.final();other=self.artifact('delivery-b','film B','delivery')
        human['targets']={other['id']:self.snap(other)}
        with self.assertRaisesRegex(ContractError,'delivery'):validate(self.state,self.root)

    def test_F01_review_has_no_delivery(self):
        _,_,review=self.final();review['targets']={'source':self.snap(self.state['artifacts'][0])}
        # Refresh the synthetic execution receipt so rejection must be the missing delivery.
        import json,hashlib
        p=self.root/review['execution']['path'];p.write_text(json.dumps({k:review[k] for k in ['actor','context','targets']}))
        digest=hashlib.sha256(p.read_bytes()).hexdigest();review['execution']['sha256']=digest
        self.state['artifacts'][-1]['sha256']=digest
        with self.assertRaisesRegex(ContractError,'delivery'): validate(self.state,self.root)

    def test_F02_permuted_cues(self):
        c=self.cinema();validate_cinematic(c,self.root/'source.txt',{})
        c['cues'].reverse()
        with self.assertRaisesRegex(ContractError,'cue.*order'):validate_cinematic(c,self.root/'source.txt',{})

    def production(self):
        self.design();self.state.update(mode='full-production',stage='B')

    def test_F03_unknown_missing_invalid(self):
        self.production()
        for approval in ['UNKNOWN','PENDING','REJECTED','yes',None]:
            with self.subTest(approval=approval):
                self.state['source_approval']=approval
                with self.assertRaisesRegex(ContractError,'approval|pending source'):validate(self.state,self.root)
        del self.state['source_approval']
        with self.assertRaisesRegex(ContractError,'approval|pending source'):validate(self.state,self.root)

    def test_F03_approved_needs_provenance(self):
        self.production();self.state['source_approval']='APPROVED'
        with self.assertRaisesRegex(ContractError,'approval|pending source'):validate(self.state,self.root)
        self.state['source_approval_provenance']=dict(actor='user',external_provenance='fixture',source=self.snap(self.state['artifacts'][0]),scope='full-film')
        self.assertEqual(validate(self.state,self.root)['status'],'PASS')
        self.state['source_approval_provenance']['source']['sha256']='0'*64
        with self.assertRaisesRegex(ContractError,'approval|pending source'):validate(self.state,self.root)

    def test_F03_pilot_authority_does_not_authorize_full_film(self):
        self.design();self.state.update(mode='pilot-only',stage='B',source_approval='PENDING',production_scope='sequence:r-open')
        for e in self.state['evidence']: e['binding']=self.binding()
        self.state['pilot_authorization']=dict(actor='user',external_provenance='explicit pilot request fixture',film_id='test-film',source=self.snap(self.state['artifacts'][0]),scope='sequence:r-open')
        self.assertEqual(validate(self.state,self.root)['status'],'PASS')
        self.state['mode']='full-production'
        with self.assertRaisesRegex(ContractError,'approval|pending source'):validate(self.state,self.root)
