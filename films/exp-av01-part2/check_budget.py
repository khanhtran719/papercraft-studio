"""Exercise pilot launch caps against disposable ledgers; no creative capture."""
from datetime import datetime,timedelta,timezone
from pathlib import Path
import json,tempfile,unittest
from budget import operation,remaining

class BudgetTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup)
        self.root=Path(self.tmp.name)
        self.auth={'clock':{'deadline_utc':(datetime.now(timezone.utc)+timedelta(minutes=2)).isoformat()},'caps':{'media_bytes':1024**3,'render_wall_minutes':20}}
        (self.root/'execution-authorization.json').write_text(json.dumps(self.auth))
        (self.root/'development-cost.json').write_text('{"render_seconds":0}')
    def test_failed_capture_consumes_only_slot(self):
        with self.assertRaisesRegex(RuntimeError,'injected'):
            with operation(self.root,'pilot','r1','capture'):raise RuntimeError('injected')
        self.assertEqual(json.loads((self.root/'operations/pilot-capture.end.json').read_text())['status'],'FAIL')
        with self.assertRaises(FileExistsError):
            with operation(self.root,'pilot','r1','capture'):self.fail('retry ran')
        self.assertEqual(len(list((self.root/'operations').glob('*capture.start.json'))),1)
    def test_other_scope_revision_and_stage_denied(self):
        for trial,revision,stage in [('full','r1','capture'),('mt1','r1','capture'),('pilot','r2','capture'),('pilot','r1','retry')]:
            with self.assertRaises(ValueError):
                with operation(self.root,trial,revision,stage):self.fail('unapproved operation')
    def test_concurrent_writer_and_unknown_outcome_denied(self):
        with operation(self.root,'pilot','r1','precheck'):
            with self.assertRaises(BlockingIOError):
                with operation(self.root,'pilot','r1','capture'):self.fail('second writer')
        (self.root/'operations/unknown.start.json').write_text('{}')
        with self.assertRaisesRegex(RuntimeError,'unresolved'):
            with operation(self.root,'pilot','r1','capture'):self.fail('unknown outcome ignored')
    def test_elapsed_render_and_storage_boundaries(self):
        with self.assertRaises(RuntimeError):remaining(self.auth,0,0,datetime.fromisoformat(self.auth['clock']['deadline_utc']))
        with self.assertRaises(RuntimeError):remaining(self.auth,1200,0)
        with self.assertRaises(RuntimeError):remaining(self.auth,0,1024**3-64*1024**2)
        self.assertGreater(remaining(self.auth,0,0),0)

if __name__=='__main__':unittest.main(verbosity=2)
