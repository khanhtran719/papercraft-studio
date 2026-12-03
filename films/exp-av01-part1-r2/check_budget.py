"""Exercise the actual file lock/ledger with disposable fixtures, never creative capture."""
from datetime import datetime,timedelta,timezone
from pathlib import Path
import json,tempfile,unittest
from budget import operation,remaining

class BudgetTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup);self.root=Path(self.tmp.name)
        self.auth={'clock':{'deadline_utc':(datetime.now(timezone.utc)+timedelta(minutes=2)).isoformat()},'caps':{'media_bytes':2*1024**3,'render_wall_minutes':30}}
        (self.root/'execution-authorization.json').write_text(json.dumps(self.auth))
        (self.root/'development-cost.json').write_text('{"render_seconds":0}')
    def test_failed_launch_consumes_slot_and_other_trial_remains(self):
        with self.assertRaisesRegex(RuntimeError,'injected'):
            with operation(self.root,'mt1','r2','capture'):raise RuntimeError('injected capture failure')
        end=json.loads((self.root/'operations/mt1-capture.end.json').read_text());self.assertEqual(end['status'],'FAIL')
        with self.assertRaises(FileExistsError):
            with operation(self.root,'mt1','r2','capture'):self.fail('retry ran')
        with operation(self.root,'mt2','r2','capture'):pass
        self.assertEqual(len(list((self.root/'operations').glob('*capture.start.json'))),2)
    def test_revision_and_full_denied(self):
        for trial,revision in [('full','r2'),('mt1','r1'),('mt1','r3'),('mt3','r2')]:
            with self.assertRaises(ValueError):
                with operation(self.root,trial,revision,'capture'):self.fail('unauthorized launch')
    def test_single_writer_and_unresolved_start(self):
        with operation(self.root,'mt1','r2','capture'):
            with self.assertRaises(BlockingIOError):
                with operation(self.root,'mt2','r2','capture'):self.fail('parallel writer')
        (self.root/'operations/stale.start.json').write_text('{}')
        with self.assertRaisesRegex(RuntimeError,'unresolved'):
            with operation(self.root,'mt2','r2','capture'):self.fail('unknown recovery')
    def test_time_render_storage_boundaries(self):
        now=datetime.fromisoformat(self.auth['clock']['deadline_utc'])
        with self.assertRaises(RuntimeError):remaining(self.auth,0,0,now)
        with self.assertRaises(RuntimeError):remaining(self.auth,1800,0)
        with self.assertRaises(RuntimeError):remaining(self.auth,0,2*1024**3-64*1024**2)
        self.assertGreater(remaining(self.auth,0,0),0)

if __name__=='__main__':unittest.main(verbosity=2)
