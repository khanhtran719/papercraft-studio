"""Synthetic committed packages exercise integrity, semantics and authority separately."""
import copy
import hashlib
import json
from pathlib import Path
import subprocess
import tempfile
import unittest
from runtime.validation.studio import ContractError
from runtime.validation.kids_intake import validate_package, validate_schema, validate_intake

ROOT=Path(__file__).resolve().parents[1]
SCHEMA=json.loads((ROOT/'tests/fixtures/kids-handoff-schema-v0.1.json').read_text())
BASE='research/phase-01.3/probes/EXP-AV01/'

def sha(data):return hashlib.sha256(data).hexdigest()

class KidsIntakeTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup)
        self.root=Path(self.tmp.name)
        self.git('init','-q');self.git('config','user.email','fixture@example.invalid');self.git('config','user.name','Synthetic Fixture')
        self.write('source/C01.md','**P01** Synthetic source; no production authority.\n')
        self.source_commit=self.commit()
        self.schema_path='research/phase-01.3/handoff-contract.schema.json'
        self.write(self.schema_path,SCHEMA)
        self.source=dict(repository='https://github.com/khanhtran719/kids-animation-lab',commit=self.source_commit,story_id='C01',revision='synthetic',path='source/C01.md',sha256=sha((self.root/'source/C01.md').read_bytes()))
        self.pin={'experiment_id':'EXP-AV01','manifest_path':BASE+'handoff-manifest.json','adaptation_revision':'1.0.0','source_commit':self.source_commit,'beat_ids':['A'+str(i) for i in range(1,11)],'creative_invariants':['Keep synthetic cause.']}
        ref={'experiment_id':'EXP-AV01','adaptation_revision':'1.0.0','sequence_scope':'synthetic scope',**{'source_'+k:v for k,v in self.source.items() if k!='story_id'},'story_id':'C01'}
        beats={'sequence_id':'EXP-AV01-SEQ01','adaptation_revision':'1.0.0','source_sha256':self.source['sha256'],'sequence_scope':'synthetic scope','target_seconds':10,'beats':[{'beat_id':x,'source_paragraphs':['P01'],'proposed_seconds':1} for x in self.pin['beat_ids']]}
        self.write(BASE+'source-reference.json',ref);self.write(BASE+'beat-map.json',beats)
        self.write(BASE+'requirements-index.json',{'required_cast':['Clover','Tortoise'],'demands':[{'id':f'D{i:02d}'} for i in range(1,6)],'safety_ids':['S1','S2','S3']})
        for name in ['README.md','adapted-sequence.md','creative-intent.md','performance-and-storyboard.md','production-requirements.md','continuity-and-safety.md','experiment-protocol.md','visual-comedy-design.md']:
            self.write(BASE+name,'Synthetic '+name+'; revision 1.0.0, no authority.\n')
        self.manifest={'package_id':'EXP-AV01-HANDOFF-1.0.0','schema_version':'0.1','experiment_id':'EXP-AV01','source':self.source,'adaptation':{'revision':'1.0.0',**self.row(BASE+'adapted-sequence.md')},'target_production_profile':{'repository':'https://github.com/khanhtran719/papercraft-studio','inspected_commit':'c'*40,'channel':'kids-animation (CANDIDATE)','format':'kids-story (CANDIDATE)','audience':'User brief: 5–7; understands everyday English; unvalidated','status':'BLOCKED_AGE_INTERVAL_5_7','effective_profile':None},'sequence_scope':'synthetic scope','estimated_seconds':10,'timing_status':'HYPOTHESIS_NOT_MEASURED','creative_invariants':self.pin['creative_invariants'],'flexible_decisions':['Synthetic framing'],'required_assets':['Synthetic props'],'technical_uncertainties':['Not animated'],'approval_status':{'adaptation_authoring':'AUTHORIZED','human_acceptance':'PENDING','production':'NOT_AUTHORIZED','audience_validation':'NOT_RUN'},'artifacts':[],'shared_artifacts':[self.row(self.schema_path)]}
        for key,name in [('performance_requirements','performance-and-storyboard.md'),('continuity_requirements','continuity-and-safety.md'),('safety_requirements','continuity-and-safety.md'),('acceptance_criteria','experiment-protocol.md')]:self.manifest[key]=self.row(BASE+name)
        for name in ['handoff-contract-v0.1.md','audiovisual-review-rubric.md','production-feedback-contract.md','papercraft-capability-audit.md','phase-01.3.2-production-brief.md','experiment-portfolio.md']:
            path='research/phase-01.3/'+name;self.write(path,'Synthetic contract '+name);self.manifest['shared_artifacts'].append(self.row(path))
        self.freeze()

    def git(self,*args):
        return subprocess.check_output(['git','-C',str(self.root),*args],stderr=subprocess.DEVNULL).decode().strip()
    def commit(self):self.git('add','.');self.git('commit','-qm','synthetic fixture');return self.git('rev-parse','HEAD')
    def write(self,path,data):
        p=self.root/path;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n' if isinstance(data,(dict,list)) else data)
    def row(self,path):return {'path':path,'sha256':sha((self.root/path).read_bytes())}
    def freeze(self,refresh=True):
        if refresh:self.manifest['artifacts']=[self.row(str(p.relative_to(self.root))) for p in sorted((self.root/BASE).iterdir()) if p.name!='handoff-manifest.json']
        self.write(self.pin['manifest_path'],self.manifest);self.pin['manifest_sha256']=self.row(self.pin['manifest_path'])['sha256'];self.package_commit=self.commit()
    def check(self):return validate_package(self.root,self.package_commit,self.pin,SCHEMA)

    def test_committed_complete_package_does_not_authorize_production(self):
        result=self.check()
        self.assertEqual(result['integrity'],'PASS')
        self.assertFalse(result['production_authorized'])
        self.assertEqual(result['approval_status'],self.manifest['approval_status'])
        self.assertEqual(result['beat_ids'],self.pin['beat_ids'])

    def test_hash_drift_missing_artifact_and_wrong_commit_rejected(self):
        p=self.root/(BASE+'creative-intent.md');before=p.read_bytes()
        p.write_bytes(before+b'changed')
        with self.assertRaisesRegex(ContractError,'hash'):self.check()
        p.unlink()
        with self.assertRaises(ContractError):self.check()
        p.write_bytes(before);self.package_commit=self.source_commit
        with self.assertRaisesRegex(ContractError,'revision'):self.check()

    def test_manifest_rehash_cannot_bypass_package_commit(self):
        self.manifest['estimated_seconds']=11;self.write(self.pin['manifest_path'],self.manifest)
        self.pin['manifest_sha256']=self.row(self.pin['manifest_path'])['sha256']
        with self.assertRaisesRegex(ContractError,'revision'):self.check()

    def test_manifest_schema_and_approval_denials(self):
        for mutate in ['unknown','missing','approval','profile','empty']:
            m=copy.deepcopy(self.manifest)
            if mutate=='unknown':m['production_authorized']=True
            elif mutate=='missing':del m['source']
            elif mutate=='approval':m['approval_status']['production']='AUTHORIZED'
            elif mutate=='profile':m['target_production_profile']['effective_profile']={}
            else:m['creative_invariants']=[]
            with self.subTest(mutate=mutate),self.assertRaises(ContractError):validate_schema(m,SCHEMA)

    def test_required_artifact_omitted_even_with_valid_hashes(self):
        self.manifest['artifacts']=[r for r in self.manifest['artifacts'] if not r['path'].endswith('creative-intent.md')]
        self.freeze(refresh=False)
        with self.assertRaisesRegex(ContractError,'required artifacts'):self.check()

    def test_wrong_beats_and_revision_semantically_rejected(self):
        p=BASE+'beat-map.json';b=json.loads((self.root/p).read_text());b['beats'][0]['beat_id']='A99';self.write(p,b);self.freeze()
        with self.assertRaisesRegex(ContractError,'beat IDs'):self.check()
        b['beats'][0]['beat_id']='A1';b['adaptation_revision']='9.9.9';self.write(p,b);self.freeze()
        with self.assertRaisesRegex(ContractError,'adaptation revision'):self.check()

    def test_source_reference_conflict_and_source_commit_mismatch(self):
        p=BASE+'source-reference.json';ref=json.loads((self.root/p).read_text());ref['source_commit']='0'*40;self.write(p,ref);self.freeze()
        with self.assertRaisesRegex(ContractError,'source reference'):self.check()
        self.pin['source_commit']='0'*40
        with self.assertRaisesRegex(ContractError,'source commit'):self.check()

    def test_invariant_and_profile_conflict_rejected(self):
        self.manifest['creative_invariants']=['Different meaning'];self.freeze()
        with self.assertRaisesRegex(ContractError,'creative invariants'):self.check()
        self.manifest['creative_invariants']=self.pin['creative_invariants'];self.manifest['target_production_profile']['channel']='narrative';self.freeze()
        with self.assertRaisesRegex(ContractError,'target profile'):self.check()

    def test_unsafe_paths_symlinks_and_duplicate_entries_rejected(self):
        self.manifest['artifacts'][0]['path']='../outside';self.freeze(refresh=False)
        with self.assertRaises(ContractError):self.check()
        self.freeze();p=self.root/(BASE+'creative-intent.md');p.unlink();p.symlink_to(self.root/'source/C01.md')
        with self.assertRaisesRegex(ContractError,'symlink'):self.check()

    def test_duplicate_artifact_and_json_keys_rejected(self):
        self.manifest['artifacts'].append(copy.deepcopy(self.manifest['artifacts'][0]));self.freeze(refresh=False)
        with self.assertRaisesRegex(ContractError,'duplicate'):self.check()
        p=BASE+'requirements-index.json';self.write(p,'{"required_cast":[],"required_cast":[]}');self.freeze()
        with self.assertRaisesRegex(ContractError,'duplicate JSON'):self.check()

    def test_schema_subset_fails_closed_for_unknown_keywords(self):
        s=copy.deepcopy(SCHEMA);s['allOf']=[]
        with self.assertRaisesRegex(ContractError,'unsupported schema'):validate_schema(self.manifest,s)
        m=copy.deepcopy(self.manifest);m['estimated_seconds']=True
        with self.assertRaises(ContractError):validate_schema(m,SCHEMA)

    def test_phase_intake_requires_all_three_unique_packages(self):
        for ids in [[], ['EXP-AV01'], ['EXP-AV01','EXP-AV02','EXP-AV02'],
                    ['EXP-AV01','EXP-AV02','EXP-AV99']]:
            binding={'schema_version':1,'package_commit':self.package_commit,
                     'packages':[{'experiment_id':x} for x in ids]}
            with self.subTest(ids=ids),self.assertRaisesRegex(ContractError,'three unique packages'):
                validate_intake(self.root,binding)

    def test_required_shared_artifact_cannot_be_omitted(self):
        self.manifest['shared_artifacts']=self.manifest['shared_artifacts'][:-1]
        self.freeze()
        with self.assertRaisesRegex(ContractError,'required shared'):self.check()

    def test_duration_and_source_paragraph_conflicts_rejected(self):
        path=BASE+'beat-map.json';b=json.loads((self.root/path).read_text())
        b['beats'][0]['proposed_seconds']=2;self.write(path,b);self.freeze()
        with self.assertRaisesRegex(ContractError,'duration'):self.check()
        b['beats'][0]['proposed_seconds']=1;b['beats'][0]['source_paragraphs']=['P99']
        self.write(path,b);self.freeze()
        with self.assertRaisesRegex(ContractError,'source locator'):self.check()

    def test_cli_missing_input_is_hold_and_nonzero(self):
        import sys
        result=subprocess.run([sys.executable,str(ROOT/'scripts/validate_kids_handoff.py'),
            '--repository',str(self.root),'--binding',str(self.root/'missing.json')],
            capture_output=True,text=True)
        self.assertEqual(result.returncode,1)
        report=json.loads(result.stdout)
        self.assertEqual(report['status'],'HOLD')
        self.assertFalse(report['production_authorized'])

if __name__=='__main__':unittest.main()
