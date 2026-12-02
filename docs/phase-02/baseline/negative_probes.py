from pathlib import Path
import copy,hashlib,importlib.util,json,os,shutil,sys,tempfile,unittest
ROOT=Path('/Users/trankhanh/MyFolder/Tools/papercraft-studio')
sys.path[:0]=[str(ROOT),str(ROOT/'tests')]
from test_phase018 import PilotContracts
from runtime.validation.studio import validate,validate_cinematic,ContractError

class NewContractCounterexamples(PilotContracts):
    def test_F13_pilot_gate_must_not_accept_unrelated_sequence(self):
        self.final()
        self.state.update(mode='pilot-only',stage='C',source_approval='PENDING',production_scope='sequence:seq')
        self.state.pop('source_approval_provenance',None)
        self.state['pilot_authorization']=dict(actor='user',external_provenance='Synthetic fixture, not actual approval',film_id=self.state['film_id'],source=self.snap(self.state['artifacts'][0]),scope='sequence:seq')
        for gate,scope in [('G1','sequence:seq'),('G2','sequence:other')]:
            self.state['gates'][gate]['scope']=scope
            for eid in self.state['gates'][gate]['evidence_ids']:
                next(e for e in self.state['evidence'] if e['id']==eid)['binding']=self.binding(scope)
        for gate in ['G3','G4']:self.state['gates'][gate]['status']='NOT_RUN'
        with self.assertRaises(ContractError):validate(self.state,self.root)
    def test_F14_prose_cannot_silently_become_non_narrated_heading(self):
        c=self.cinema();c['source_units'][1]['kind']='heading'
        c['cues']=[c['cues'][0]];c['shots'][1]['narration_cue_ids']=[]
        with self.assertRaises(ContractError):validate_cinematic(c,self.root/'source.txt',{})

class RetailReceiptCounterexamples(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        spec=importlib.util.spec_from_file_location('retail_verify',ROOT/'films/validation-retail/pilot/verify_delivery.py')
        cls.v=importlib.util.module_from_spec(spec);spec.loader.exec_module(cls.v)
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup)
        self.base=Path(self.tmp.name);self.p=self.base/'pilot';self.p.mkdir()
        original=ROOT/'films/validation-retail/pilot'
        for p in original.glob('*.json'):shutil.copyfile(p,self.p/p.name)
        shutil.copyfile(original/'source-excerpt.txt',self.p/'source-excerpt.txt')
        shutil.copyfile(original.parent/'source.txt',self.base/'source.txt')
        (self.p/'assets').mkdir();shutil.copyfile(original/'assets/registry.json',self.p/'assets/registry.json')
        (self.p/'media').symlink_to(original/'media',target_is_directory=True)
        self.v.P=self.p;self.v.ROOT=ROOT
    def mutated(self,mutation):
        p=self.p/'browser-checks.json';data=json.loads(p.read_text());mutation(data);p.write_text(json.dumps(data))
        with self.assertRaises(AssertionError):self.v.verify()
    def test_control_existing_delivery_verifies(self):self.v.verify()
    def test_F12_stale_manifest_rejected(self):self.mutated(lambda x:x.update(input_manifest_sha256='0'*64))
    def test_F12_missing_frame_rejected(self):self.mutated(lambda x:x['anchors'].pop())
    def test_F12_duplicate_frame_rejected(self):self.mutated(lambda x:x['anchors'].append(copy.deepcopy(x['anchors'][-1])))
    def test_F12_reordered_frames_rejected(self):
        def mutate(x):x['anchors'][10:12]=x['anchors'][10:12][::-1]
        self.mutated(mutate)

if __name__=='__main__':
    suite=unittest.TestSuite()
    for name in ['test_F01_valid_control','test_F01_wrong_binding','test_F01_R1_acceptance_cannot_expand_technical_scope','test_F03_pilot_authority_does_not_authorize_full_film','test_F02_permuted_cues','test_F13_pilot_gate_must_not_accept_unrelated_sequence','test_F14_prose_cannot_silently_become_non_narrated_heading']:
        suite.addTest(NewContractCounterexamples(name))
    suite.addTests(unittest.defaultTestLoader.loadTestsFromTestCase(RetailReceiptCounterexamples))
    result=unittest.TextTestRunner(verbosity=2).run(suite)
    sys.exit(0 if result.wasSuccessful() else 1)
