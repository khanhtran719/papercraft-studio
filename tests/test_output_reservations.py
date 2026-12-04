"""Synthetic local filesystem lifecycle; no production/media/server execution."""
import copy
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import time
import unittest
from runtime.validation import state_io as io
from runtime.validation.studio import initialize, validate, ContractError, sha, snapshot

ROOT = Path(__file__).resolve().parents[1]

class ReservationTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(); self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        (self.root/'source.txt').write_text('Synthetic source.\n')
        self.state = initialize(self.root, 'reservation-fixture')
        c = self.next()
        for id, status in [('profile','READY'),('output','DRAFT'),('other','READY')]:
            (self.root/(id+'.txt')).write_text('Immutable '+id+'\n')
            c['artifacts'].append(dict(id=id,path=id+'.txt',kind='profile' if id=='profile' else 'document',owner='producer',version=1,sha256=sha(self.root/(id+'.txt')),status=status,dependencies=[]))
        (self.root/'evidence.json').write_text('{}\n')
        c['evidence']=[dict(id='old-evidence',path='evidence.json',sha256=sha(self.root/'evidence.json'),kind='assessment',actor='checker',context='checker-context',targets={'source':snapshot(c['artifacts'][0])},result='NOT_VERIFIED',checks=[],limitations=['fixture'])]
        self.commit(c)
        self.original={p.name:p.read_bytes() for p in self.root.iterdir() if p.is_file()}

    def next(self):
        c=copy.deepcopy(self.state);c['revision']+=1;c['director_actor']='director'
        for t in c['tasks']:
            if t['status'] not in {'COMPLETE', 'CANCELLED'}: t['packet']['revision']=c['revision']
        c['checkpoints'].append(dict(id='cp'+str(c['revision']),revision=c['revision'],stage='A',source_sha256=c['artifacts'][0]['sha256'],next_action='Fixture only'))
        return c

    def observation(self):
        return dict(state_sha256=sha(self.root/'production-state.json'),scope='full-film',actor='operator',checked_at_unix=time.time(),status='QUIESCENT',processes=[])

    def commit(self,c,**kwargs):
        args=dict(expected_revision=self.state['revision'],expected_sha256=sha(self.root/'production-state.json'),actor='director',role='director',observation=self.observation());args.update(kwargs)
        result=io.commit_state(self.root,c,**args);self.state=c;return result

    def intent(self):
        c=self.next(); inputs={a['id']:snapshot(a) for a in c['artifacts'] if a['id'] in {'source','profile'}}
        c['tasks']=[dict(id='produce',role='pipeline',actor='producer',context='producer-context',status='PENDING',inputs=inputs,outputs=['new-output'],write_scope=['result-r3.txt'],acceptance_criteria=['Review resulting bytes'],limits=dict(seconds=60,max_retries=0),retry_conditions=['Reconcile outcome'],stop_conditions=['Unknown writer'],evidence_ids=[],packet=dict(objective='Write one reserved output',revision=c['revision'],film_id=c['film_id'],scope='full-film',source_spans=[dict(artifact='source',line_start=1,line_end=1,parent_sha256=inputs['source']['sha256'])],invariants=['Preserve old bytes'],budgets=io.DEFAULT_BUDGETS.copy(),next_owner='director'))]
        c['output_reservations']=[dict(id='reserve-output-r3',task_id='produce',artifact_id='new-output',path='result-r3.txt',kind='document',version=1,owner='producer',context='producer-context',film_id=c['film_id'],revision=c['revision'],scope='full-film',source_id='source',profile_id='profile',inputs=copy.deepcopy(inputs),status='RESERVED')]
        return c

    def reserve(self):
        self.commit(self.intent());self.reserved_bytes=(self.root/'production-state.json').read_bytes()

    def write_args(self):
        return dict(expected_revision=self.state['revision'],expected_sha256=sha(self.root/'production-state.json'),actor='producer',context='producer-context',observation=self.observation())

    def write(self,**kwargs):
        args=self.write_args();args.update(kwargs)
        return io.write_reserved(self.root,'reserve-output-r3',b'Producer result.\n',**args)

    def publication(self,receipt):
        c=self.next(); r=c['output_reservations'][0];r.update(status='PUBLISHED',publication=receipt)
        c['artifacts'].append(dict(id=r['artifact_id'],kind=r['kind'],owner=r['owner'],path=r['path'],sha256=receipt['sha256'],version=r['version'],status='READY',dependencies=[dict(id=k,**v) for k,v in r['inputs'].items()]))
        return c

    def complete_first_publication(self):
        self.reserve();self.commit(self.publication(self.write()))
        c=self.next();c['tasks'][0]['status']='RUNNING';self.commit(c)
        c=self.next();task=c['tasks'][0];task['status']='COMPLETE'
        path=self.root/'accept-first.json';path.write_text('{}\n')
        artifact=next(a for a in c['artifacts'] if a['id']=='new-output')
        c['evidence'].append(dict(id='accept-first',path=path.name,sha256=sha(path),
            kind='task_acceptance',actor='acceptor',context='acceptor-context',
            targets=dict(task['inputs'],**{'new-output':snapshot(artifact)}),
            result='PASS',checks=[],limitations=['synthetic filesystem fixture']))
        task['evidence_ids']=['accept-first'];self.commit(c)

    def followup_intent(self, owner, artifact_id='next-output', version=1):
        c=self.next();task=copy.deepcopy(c['tasks'][0])
        task.update(id='produce-next',actor=owner,context=owner+'-context',status='PENDING',
                    outputs=[artifact_id],write_scope=['result-next.txt'],evidence_ids=[])
        task['packet']['revision']=c['revision'];c['tasks'].append(task)
        r=copy.deepcopy(c['output_reservations'][0]);r.pop('publication')
        r.update(id='reserve-next',task_id=task['id'],artifact_id=artifact_id,
                 path='result-next.txt',owner=owner,context=task['context'],version=version,
                 revision=c['revision'],status='RESERVED')
        c['output_reservations'].append(r)
        return c

    def assert_registered_id_rejected(self, owner):
        self.complete_first_publication()
        before={p.relative_to(self.root):p.read_bytes() for p in self.root.rglob('*') if p.is_file()}
        for version in (1,2):
            c=self.followup_intent(owner,artifact_id='new-output',version=version)
            with self.subTest(owner=owner,version=version):
                with self.assertRaisesRegex(ContractError,'already registered'):
                    self.commit(c)
                with self.assertRaisesRegex(ContractError,'reservation missing'):
                    io.write_reserved(self.root,'reserve-next',b'Must not be written',
                        **dict(self.write_args(),actor=owner,context=owner+'-context'))
                self.assertFalse((self.root/'result-next.txt').exists())
                after={p.relative_to(self.root):p.read_bytes() for p in self.root.rglob('*') if p.is_file()}
                self.assertEqual(after,before)

    def test_reuse_registered_id_same_owner_denied_before_write(self):
        self.assert_registered_id_rejected('producer')

    def test_reuse_registered_id_new_owner_denied_before_write(self):
        self.assert_registered_id_rejected('second-producer')

    def assert_fresh_publication_preserves_terminal(self, owner):
        self.complete_first_publication()
        old=copy.deepcopy(self.state)
        files={p.relative_to(self.root):p.read_bytes() for p in self.root.rglob('*')
               if p.is_file() and p.name!='production-state.json'}
        self.commit(self.followup_intent(owner))
        receipt=io.write_reserved(self.root,'reserve-next',b'Next immutable output\n',
            **dict(self.write_args(),actor=owner,context=owner+'-context'))
        c=self.next();r=c['output_reservations'][1];r.update(status='PUBLISHED',publication=receipt)
        c['artifacts'].append(dict(id=r['artifact_id'],path=r['path'],kind=r['kind'],
            owner=r['owner'],version=1,sha256=receipt['sha256'],status='READY',
            dependencies=[dict(id=k,**v) for k,v in r['inputs'].items()]))
        self.assertEqual(self.commit(c)['status'],'COMMITTED')
        self.assertEqual(validate(self.state,self.root)['status'],'PASS')
        self.assertEqual(self.state['tasks'][0],old['tasks'][0])
        self.assertEqual(self.state['tasks'][0]['status'],'COMPLETE')
        self.assertEqual(self.state['output_reservations'][0],old['output_reservations'][0])
        self.assertEqual(self.state['artifacts'][:-1],old['artifacts'])
        self.assertEqual(self.state['evidence'],old['evidence'])
        for p,content in files.items():self.assertEqual((self.root/p).read_bytes(),content)
        self.assertEqual((self.root/'result-next.txt').read_bytes(),b'Next immutable output\n')
        self.assertEqual(self.state['gates'],old['gates'])
        self.assertEqual(self.state['source_approval'],old['source_approval'])

    def test_fresh_id_same_owner_preserves_terminal_task_receipt_bytes(self):
        self.assert_fresh_publication_preserves_terminal('producer')

    def test_fresh_id_new_owner_preserves_terminal_task_receipt_bytes(self):
        self.assert_fresh_publication_preserves_terminal('second-producer')

    def test_initial_registered_id_and_noninitial_version_denied(self):
        for owner in ('producer','second-producer'):
            fixture=ReservationTests();fixture.setUp();self.addCleanup(fixture.doCleanups)
            c=fixture.intent();c['tasks'][0].update(actor=owner,context=owner+'-context',outputs=['output'])
            c['output_reservations'][0].update(artifact_id='output',owner=owner,context=owner+'-context',version=2)
            with self.subTest(owner=owner),self.assertRaisesRegex(ContractError,'already registered'):
                fixture.commit(c)
        for version in (0,2,True):
            c=self.intent();c['output_reservations'][0]['version']=version
            with self.subTest(version=version),self.assertRaises(ContractError):self.commit(c)
        self.assertFalse((self.root/'result-r3.txt').exists())

    def test_legal_reserve_write_adopt(self):
        self.reserve()
        self.assertFalse((self.root/'result-r3.txt').exists())
        h=io.handoff(self.root,observation=self.observation());self.assertEqual(h['action'],'RESERVED_WRITE')
        self.assertEqual(h['task']['outputs'][0]['owner'],'producer')
        receipt=self.write();self.assertEqual((self.root/'production-state.json').read_bytes(),self.reserved_bytes)
        self.assertEqual(io.handoff(self.root,observation=self.observation())['action'],'AWAIT_OUTPUT_ADOPTION')
        before=copy.deepcopy(self.state);result=self.commit(self.publication(receipt))
        self.assertEqual(result['status'],'COMMITTED');self.assertEqual((self.root/result['previous']).read_bytes(),self.reserved_bytes)
        self.assertEqual(validate(before,self.root)['status'],'PASS');self.assertEqual(validate(self.state,self.root)['status'],'PASS')
        for p,b in self.original.items():
            if p!='production-state.json':self.assertEqual((self.root/p).read_bytes(),b)
        self.assertEqual(self.state['artifacts'][3],before['artifacts'][3]);self.assertEqual(self.state['evidence'],before['evidence'])
        self.assertEqual(self.state['source_approval'],'UNKNOWN');self.assertTrue(all(g['status']=='NOT_RUN' for g in self.state['gates'].values()))
        self.assertEqual(io.handoff(self.root,observation=self.observation())['action'],'AWAIT_TASK_ACCEPTANCE')

    def test_registration_denies_existing_overlap_and_unassigned_owner(self):
        for key,value in [('path','source.txt'),('path','history/new.txt'),('path','production-state.json'),('path','source.txt/child'),('owner','stranger'),('context','other'),('revision',1),('profile_id','other')]:
            c=self.intent();c['output_reservations'][0][key]=value
            with self.subTest(key=key,value=value),self.assertRaises(ContractError):self.commit(c)
        (self.root/'result-r3.txt').write_text('unrelated')
        with self.assertRaises(ContractError):self.commit(self.intent())

    def test_write_denies_identity_stale_cas_and_unknown_process(self):
        self.reserve()
        for kw in [dict(actor='stranger'),dict(context='wrong'),dict(expected_revision=1),dict(expected_sha256='0'*64),dict(observation=None),dict(observation=dict(self.observation(),status='UNKNOWN')),dict(observation=dict(self.observation(),processes=[{'outcome':'UNKNOWN'}]))]:
            with self.subTest(kw=kw),self.assertRaises(ContractError):self.write(**kw)
        self.assertFalse((self.root/'result-r3.txt').exists())

    def test_publication_denies_receipt_path_owner_hash_outcome_and_unrelated_file(self):
        self.reserve();receipt=self.write()
        for key,value in [('actor','stranger'),('context','other'),('path','other.txt'),('sha256','0'*64),('outcome','UNKNOWN'),('state_sha256','0'*64),('revision',1),('reservation_id','other')]:
            c=self.publication(dict(receipt,**{key:value}))
            with self.subTest(key=key),self.assertRaises(ContractError):self.commit(c)
        c=self.publication(receipt);c['artifacts'][-1]['owner']='stranger'
        with self.assertRaises(ContractError):self.commit(c)
        c=self.publication(receipt);c['artifacts'][-1]['path']='other.txt'
        with self.assertRaises(ContractError):self.commit(c)
        c=self.publication(receipt);c['output_reservations'][0].pop('publication')
        with self.assertRaises(ContractError):self.commit(c)
        self.assertEqual((self.root/'production-state.json').read_bytes(),self.reserved_bytes)

    def test_publication_stale_input_scope_revision_and_blocker_denied(self):
        self.reserve();receipt=self.write()
        for mutate in [lambda c:c.update(production_scope='sequence:other'),lambda c:c['tasks'][0]['inputs']['profile'].update(version=99),lambda c:c['output_reservations'][0]['inputs']['source'].update(sha256='0'*64),lambda c:c['tasks'][0].update(status='BLOCKED')]:
            c=self.publication(receipt);mutate(c)
            with self.assertRaises(ContractError):self.commit(c)
        c=self.next();self.commit(c)
        with self.assertRaises(ContractError):self.commit(self.publication(receipt))

    def test_bound_file_hash_still_exact_and_no_arbitrary_adoption(self):
        self.reserve();receipt=self.write();(self.root/'output.txt').write_text('changed old bytes')
        with self.assertRaisesRegex(ContractError,'hash mismatch'):self.commit(self.publication(receipt))
        (self.root/'output.txt').write_bytes(self.original['output.txt'])
        c=self.next();c.pop('output_reservations')
        with self.assertRaises(ContractError):self.commit(c)
        c=self.next();c['artifacts'].append(dict(id='rogue',path='evidence.json',kind='document',owner='producer',version=1,sha256=sha(self.root/'evidence.json'),status='READY',dependencies=[]))
        with self.assertRaises(ContractError):self.commit(c)

    def test_planned_output_never_proof(self):
        c=self.intent();c['output_reservations'][0]['artifact_id']='new-output';c['tasks'][0]['outputs']=['new-output'];c['output_reservations'][0]['version']=1;self.commit(c)
        for kind in ['input','evidence','complete','gate']:
            bad=copy.deepcopy(self.state)
            if kind=='input':bad['tasks'][0]['inputs']['new-output']={'version':1,'sha256':'0'*64}
            if kind=='evidence':bad['evidence'][0]['targets']['new-output']={'version':1,'sha256':'0'*64}
            if kind=='complete':bad['tasks'][0]['status']='COMPLETE'
            if kind=='gate':bad['gates']['G1'].update(status='PASS',evidence_ids=['old-evidence'])
            with self.subTest(kind=kind),self.assertRaises(ContractError):validate(bad,self.root)

    def test_partial_write_is_not_retry_or_publication(self):
        self.reserve();(self.root/'result-r3.txt').write_bytes(b'partial')
        with self.assertRaises(ContractError):self.write()
        c=self.next();c['output_reservations'][0]['status']='PUBLISHED'
        with self.assertRaises(ContractError):self.commit(c)
        self.assertEqual((self.root/'result-r3.txt').read_bytes(),b'partial')

    def test_two_producers_only_one_exclusive_write(self):
        self.reserve();args=self.write_args()
        code="import json,sys;from runtime.validation.state_io import write_reserved;write_reserved(sys.argv[1],'reserve-output-r3',b'Concurrent result',**json.loads(sys.argv[2]))"
        cmd=[sys.executable,'-c',code,str(self.root),json.dumps(args)]
        ps=[subprocess.Popen(cmd,cwd=ROOT,stdout=subprocess.PIPE,stderr=subprocess.PIPE) for _ in range(2)]
        results=[p.communicate(timeout=20) for p in ps]
        self.assertEqual(sorted(p.returncode==0 for p in ps),[False,True],results)
        self.assertEqual((self.root/'result-r3.txt').read_bytes(),b'Concurrent result');self.assertEqual((self.root/'production-state.json').read_bytes(),self.reserved_bytes)

    def test_explicit_candidate_projection_distinguishes_reserved_path(self):
        self.reserve()
        h=io.handoff(self.root,candidates=['result-r3.txt'],observation=self.observation())
        self.assertEqual(h['action'],'RESERVED_WRITE')
        self.assertEqual(h['candidates'][0]['registration'],'RESERVED_ABSENT')
        self.write()
        h=io.handoff(self.root,candidates=['result-r3.txt'],observation=self.observation())
        self.assertEqual(h['action'],'AWAIT_OUTPUT_ADOPTION')
        self.assertEqual(h['candidates'][0]['registration'],'RESERVED_UNPUBLISHED')

    def test_interrupted_producer_keeps_unknown_lock_and_partial_bytes(self):
        self.reserve()
        code="import json,sys,os;import runtime.validation.state_io as io;io._sync_dir=lambda p:os._exit(74);io.write_reserved(sys.argv[1],'reserve-output-r3',b'Written before interruption',**json.loads(sys.argv[2]))"
        p=subprocess.run([sys.executable,'-c',code,str(self.root),json.dumps(self.write_args())],cwd=ROOT,capture_output=True)
        self.assertEqual(p.returncode,74,p.stderr)
        self.assertTrue((self.root/'.production-state.lock').exists())
        self.assertEqual((self.root/'production-state.json').read_bytes(),self.reserved_bytes)
        with self.assertRaisesRegex(ContractError,'lock'):self.write()
        self.assertEqual(io.handoff(self.root,observation=self.observation())['action'],'RECONCILE_RUNNING')

    def test_concurrent_publications_one_cas_winner(self):
        self.reserve();receipt=self.write();candidate=self.publication(receipt)
        candidate_path=self.root/'candidate.json';candidate_path.write_text(json.dumps(candidate))
        args=dict(expected_revision=self.state['revision'],expected_sha256=sha(self.root/'production-state.json'),actor='director',role='director',observation=self.observation())
        code="import json,sys;from pathlib import Path;from runtime.validation.state_io import commit_state;commit_state(sys.argv[1],json.loads(Path(sys.argv[2]).read_text()),**json.loads(sys.argv[3]))"
        cmd=[sys.executable,'-c',code,str(self.root),str(candidate_path),json.dumps(args)]
        ps=[subprocess.Popen(cmd,cwd=ROOT,stdout=subprocess.PIPE,stderr=subprocess.PIPE) for _ in range(2)]
        outputs=[p.communicate(timeout=20) for p in ps]
        self.assertEqual(sorted(p.returncode==0 for p in ps),[False,True],outputs)
        actual=json.loads((self.root/'production-state.json').read_text())
        self.assertEqual(actual['output_reservations'][0]['status'],'PUBLISHED')
        self.assertEqual(validate(actual,self.root)['status'],'PASS')
        self.assertEqual((self.root/'output.txt').read_bytes(),self.original['output.txt'])

    def test_changed_profile_file_and_unknown_publication_process_denied(self):
        self.reserve();receipt=self.write()
        for observation in [None,dict(self.observation(),status='UNKNOWN'),dict(self.observation(),processes=[{'outcome':'UNKNOWN'}])]:
            with self.assertRaises(ContractError):self.commit(self.publication(receipt),observation=observation)
        (self.root/'profile.txt').write_text('Changed dependency')
        with self.assertRaisesRegex(ContractError,'hash mismatch'):self.commit(self.publication(receipt))
        self.assertEqual((self.root/'production-state.json').read_bytes(),self.reserved_bytes)

    def test_pending_blocker_cannot_authorize_write(self):
        c=self.intent();c['findings']=[dict(id='blocker',severity='MAJOR',blocking=True,status='OPEN',summary='Fixture blocker',locator='output',affected=['output'])]
        self.commit(c)
        with self.assertRaisesRegex(ContractError,'blocked'):self.write()
        self.assertEqual(io.handoff(self.root,observation=self.observation())['action'],'RESOLVE_FINDINGS')

    def test_legacy_task_cannot_bypass_reservation_by_omitting_extension(self):
        c=self.intent();c.pop('output_reservations')
        c['tasks'][0].update(outputs=['output'],write_scope=['output.txt']);self.commit(c)
        before=(self.root/'production-state.json').read_bytes()
        (self.root/'unregistered-new.txt').write_text('Unassigned result')
        c=self.next();c['artifacts'][2].update(path='unregistered-new.txt',version=2,sha256=sha(self.root/'unregistered-new.txt'),status='READY')
        c['tasks'][0]['write_scope']=['unregistered-new.txt']
        with self.assertRaisesRegex(ContractError,'reservation'):self.commit(c)
        self.assertEqual((self.root/'production-state.json').read_bytes(),before)

if __name__=='__main__':unittest.main()
