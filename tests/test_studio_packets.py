"""02.12.1: filesystem fixtures, source contract and explicit failure schedules."""
import copy
import json
import os
from pathlib import Path
import subprocess
import sys
import time
import unittest
import test_studio
from test_studio import digest
from runtime.validation.studio import resume, validate, ContractError

ROOT = Path(__file__).resolve().parents[1]

class PacketTests(unittest.TestCase):
    setUp = test_studio.StudioTests.setUp
    artifact = test_studio.StudioTests.artifact
    snap = test_studio.StudioTests.snap
    task = test_studio.StudioTests.task

    def save(self):
        (self.root/'production-state.json').write_text(json.dumps(self.state))

    def observation(self):
        return dict(state_sha256=digest(self.root/'production-state.json'),
                    scope='full-film', actor='director-test', checked_at_unix=time.time(),
                    status='QUIESCENT', processes=[])

    def packet(self):
        a=self.artifact('output', owner='producer')
        t=self.task(a, 'PENDING')
        t['packet']=dict(objective='Check one source-bound output', revision=1,
                        film_id='test-film', scope='full-film',
                        source_spans=[dict(artifact='source', line_start=1, line_end=1,
                                           parent_sha256=self.state['artifacts'][0]['sha256'])],
                        invariants=['Preserve source and authority'],
                        budgets=dict(soft_tokens=60000, stop_tokens=80000, encoded_image_bytes=2000000,
                                     handoff_bytes=16000), next_owner='director-test')
        self.state['tasks'].append(t);self.save();return t

    def io(self):
        from runtime.validation import state_io
        return state_io

    def test_resume_does_not_hide_awaiting_design_decision(self):
        self.state['outstanding_decisions']=[dict(id='design',blocking=True,summary='Choose layout',scope=[])]
        self.assertEqual(resume(self.state,self.root)['action'],'AWAIT_DECISION')

    def test_resume_does_not_hide_open_blocking_finding(self):
        self.state['findings']=[dict(id='geometry',severity='MAJOR',blocking=True,status='OPEN',summary='Door blocked',locator='door',affected=['source'])]
        self.assertEqual(resume(self.state,self.root)['action'],'RESOLVE_FINDINGS')

    def test_handoff_is_small_read_only_and_binds_ownership_spans(self):
        t=self.packet();before=(self.root/'production-state.json').read_bytes()
        h=self.io().handoff(self.root,observation=self.observation(),expected_revision=1,expected_scope='full-film')
        self.assertEqual(h['action'],'WORK_PACKET');self.assertEqual(h['task']['id'],t['id'])
        self.assertEqual(h['task']['inputs'][0]['sha256'],self.state['artifacts'][0]['sha256'])
        self.assertEqual(h['task']['outputs'][0]['owner'],'producer')
        self.assertLess(len(json.dumps(h).encode()),16000)
        self.assertEqual((self.root/'production-state.json').read_bytes(),before)

    def test_missing_mismatched_stale_and_unregistered_outputs(self):
        self.packet();io=self.io();p=self.root/'output.txt';old=p.read_bytes()
        p.unlink();self.assertEqual(io.handoff(self.root)['action'],'RECONCILE_INPUTS')
        p.write_bytes(b'wrong');self.assertEqual(io.handoff(self.root)['action'],'RECONCILE_INPUTS')
        p.write_bytes(old);self.state['artifacts'][1]['status']='STALE';self.save()
        self.assertEqual(io.handoff(self.root)['action'],'RECONCILE_INPUTS')
        self.state['artifacts'][1]['status']='READY';self.save();(self.root/'orphan.json').write_text('{}')
        h=io.handoff(self.root,candidates=['orphan.json'],observation=self.observation())
        self.assertEqual(h['action'],'RECONCILE_OUTPUTS');self.assertEqual(h['candidates'][0]['registration'],'UNREGISTERED')

    def test_unknown_running_process_and_missing_observation_block(self):
        self.packet();io=self.io()
        self.assertEqual(io.handoff(self.root)['action'],'AWAIT_PROCESS_CHECK')
        ob=self.observation();ob['processes']=[dict(pid=os.getpid(),outcome='UNKNOWN')]
        self.assertEqual(io.handoff(self.root,observation=ob)['action'],'RECONCILE_RUNNING')
        ob=self.observation();ob['checked_at_unix']-=600
        self.assertEqual(io.handoff(self.root,observation=ob)['action'],'AWAIT_PROCESS_CHECK')

    def test_wrong_revision_scope_and_source_span_are_rejected(self):
        t=self.packet();io=self.io()
        for kwargs in [dict(expected_revision=2),dict(expected_scope='sequence:other')]:
            with self.assertRaises(ContractError):io.handoff(self.root,**kwargs)
        for field,value in [('revision',2),('scope','sequence:other')]:
            old=t['packet'][field];t['packet'][field]=value
            with self.assertRaises(ContractError):validate(self.state,self.root)
            t['packet'][field]=old
        t['packet']['source_spans'][0]['parent_sha256']='0'*64
        with self.assertRaises(ContractError):validate(self.state,self.root)

    def test_unrelated_dependency_remains_reusable(self):
        t=self.packet();other=self.artifact('other');self.save()
        original_inputs=copy.deepcopy(t['inputs'])
        (self.root/other['path']).write_text('revised unrelated palette')
        other['sha256']=digest(self.root/other['path']);other['version']=2
        self.state['revision']=2;t['packet']['revision']=2;self.save()
        self.assertEqual(t['inputs'],original_inputs)
        h=self.io().handoff(self.root,observation=self.observation())
        self.assertNotIn('other',[x['id'] for x in h['task']['inputs']])
        self.assertEqual(h['action'],'WORK_PACKET')

    def test_budget_boundaries_and_no_inline_payload(self):
        io=self.io()
        self.assertEqual(io.budget_status(59999,2000000),'CONTINUE')
        self.assertEqual(io.budget_status(60000,0),'CHECKPOINT')
        self.assertEqual(io.budget_status(80000,0),'STOP_LARGE_READS')
        self.assertEqual(io.budget_status(None,0),'NOT_MEASURED')
        self.assertEqual(io.budget_status(1,2000001),'STOP_IMAGES')
        t=self.packet();t['packet']['invariants']=['data:image/png;base64,AAAA']
        with self.assertRaises(ContractError):validate(self.state,self.root)

    def candidate(self):
        self.state['director_actor']='director-test';self.save()
        c=copy.deepcopy(self.state);c['revision']=2
        c['checkpoints'].append(dict(id='checkpoint2',revision=2,stage='A',source_sha256=c['artifacts'][0]['sha256'],next_action='Await packet assignment'))
        return c

    def commit(self,c,**kwargs):
        args=dict(expected_revision=1,expected_sha256=digest(self.root/'production-state.json'),actor='director-test',role='director',observation=self.observation())
        args.update(kwargs);return self.io().commit_state(self.root,c,**args)

    def test_commit_previous_snapshot_and_compare_and_swap(self):
        c=self.candidate();before=(self.root/'production-state.json').read_bytes();h=digest(self.root/'production-state.json')
        out=self.commit(c)
        self.assertEqual((self.root/out['previous']).read_bytes(),before)
        self.assertEqual(json.loads((self.root/'production-state.json').read_text())['revision'],2)
        with self.assertRaises(ContractError):self.commit(c,expected_sha256=h)
        self.assertEqual((self.root/out['previous']).read_bytes(),before)

    def test_reject_actor_hash_scope_and_validator_bypass(self):
        c=self.candidate();before=(self.root/'production-state.json').read_bytes()
        for kwargs in [dict(role='reviewer'),dict(actor='stranger'),dict(expected_sha256='0'*64)]:
            with self.assertRaises(ContractError):self.commit(c,**kwargs)
        c['source_approval']='APPROVED'
        with self.assertRaises(ContractError):self.commit(c)
        self.assertEqual((self.root/'production-state.json').read_bytes(),before)

    def worker(self,c,crash=False):
        path=self.root/'candidate.json';path.write_text(json.dumps(c))
        args=dict(expected_revision=1,expected_sha256=digest(self.root/'production-state.json'),actor='director-test',role='director',observation=self.observation())
        code='import sys,json,os; from pathlib import Path; from runtime.validation.state_io import commit_state; '
        if crash:code+='os.replace=lambda *a: os._exit(72); '
        code+='commit_state(Path(sys.argv[1]),json.loads(Path(sys.argv[2]).read_text()),**json.loads(sys.argv[3]))'
        return [sys.executable,'-c',code,str(self.root),str(path),json.dumps(args)]

    def test_interrupted_process_preserves_old_state_and_snapshot(self):
        c=self.candidate();before=(self.root/'production-state.json').read_bytes()
        p=subprocess.run(self.worker(c,crash=True),cwd=ROOT,capture_output=True)
        self.assertEqual(p.returncode,72,p.stderr)
        self.assertEqual((self.root/'production-state.json').read_bytes(),before)
        snapshots=list((self.root/'history').glob('production-state.*.json'))
        self.assertEqual(len(snapshots),1);self.assertEqual(snapshots[0].read_bytes(),before)
        with self.assertRaisesRegex(ContractError,'lock'):self.commit(c)

    def test_concurrent_processes_only_one_commits(self):
        c=self.candidate();command=self.worker(c)
        procs=[subprocess.Popen(command,cwd=ROOT,stdout=subprocess.PIPE,stderr=subprocess.PIPE) for _ in range(2)]
        outputs=[p.communicate(timeout=20) for p in procs]
        self.assertEqual(sorted(p.returncode==0 for p in procs),[False,True],outputs)
        self.assertEqual(json.loads((self.root/'production-state.json').read_text())['revision'],2)
        self.assertEqual(len(list((self.root/'history').glob('production-state.*.json'))),1)

    def test_old_evidence_cannot_be_rebound_in_place(self):
        c=self.candidate()
        e=test_studio.StudioTests.evidence(self,[self.state['artifacts'][0]])
        self.save();c=copy.deepcopy(self.state);c['revision']=2;c['evidence'][0]['context']='new-context'
        with self.assertRaisesRegex(ContractError,'evidence'):self.commit(c)

    def test_snapshot_conflict_never_overwrites_history(self):
        c=self.candidate();h=digest(self.root/'production-state.json')
        history=self.root/'history';history.mkdir()
        previous=history/('production-state.r1.'+h+'.json');previous.write_bytes(b'other history')
        before=(self.root/'production-state.json').read_bytes()
        with self.assertRaisesRegex(ContractError,'snapshot conflict'):self.commit(c)
        self.assertEqual(previous.read_bytes(),b'other history')
        self.assertEqual((self.root/'production-state.json').read_bytes(),before)

    def test_interrupted_after_replace_requires_outcome_reconciliation(self):
        c=self.candidate();command=self.worker(c)
        code=command[2]
        code=code.replace('import sys,json,os;', 'import sys,json,os; import runtime.validation.state_io as io;')
        code=code.replace('commit_state(Path(sys.argv[1])', "io._sync_dir=lambda p: os._exit(73) if Path(p)==Path(sys.argv[1]) else None; commit_state(Path(sys.argv[1])")
        command[2]=code
        p=subprocess.run(command,cwd=ROOT,capture_output=True)
        self.assertEqual(p.returncode,73,p.stderr)
        self.assertEqual(json.loads((self.root/'production-state.json').read_text())['revision'],2)
        self.assertTrue((self.root/'.production-state.lock').exists())
        with self.assertRaisesRegex(ContractError,'lock'):self.commit(c)

    def test_process_observation_cannot_be_reused_for_other_state(self):
        c=self.candidate();ob=self.observation();ob['state_sha256']='0'*64
        with self.assertRaisesRegex(ContractError,'process observation'):self.commit(c,observation=ob)

    def test_symlink_and_inline_history_not_adopted(self):
        t=self.packet();(self.root/'alias').symlink_to(self.root/'source.txt')
        with self.assertRaisesRegex(ContractError,'symlink'):
            self.io().handoff(self.root,candidates=['alias'])
        t['packet']['raw_history']='old conversation'
        with self.assertRaisesRegex(ContractError,'unknown packet field'):validate(self.state,self.root)

    def test_fresh_cli_projection_is_not_actual_agent_resume(self):
        self.packet();p=subprocess.run([sys.executable,str(ROOT/'scripts/studio.py'),'handoff',str(self.root),'--expected-revision','1','--scope','full-film'],capture_output=True,text=True)
        self.assertEqual(p.returncode,0,p.stderr)
        h=json.loads(p.stdout);self.assertEqual(h['revision'],1);self.assertEqual(h['action'],'AWAIT_PROCESS_CHECK')

if __name__=='__main__':unittest.main()
