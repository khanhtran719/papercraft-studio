"""02.12.2: real local image bytes, independent base64 arithmetic and denial cases."""
import base64
import copy
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

from runtime.validation.studio import ContractError


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


class ReviewPackTests(unittest.TestCase):
    def api(self):
        from runtime.validation import review_pack
        return review_pack

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.film = self.root / 'film'
        self.film.mkdir()
        self.refs = []
        for role in ['source', 'profile', 'classification', 'authority', 'layout', 'renderer']:
            p = self.film / (role + '.txt')
            p.write_text('synthetic ' + role)
            self.refs.append(dict(id=role, role=role, path='film/' + p.name, sha256=digest(p)))
        self.state = dict(film_id='test-film', revision=3, stage='B', mode='pilot-only',
                          production_scope='sequence:test', source_id='source',
                          artifacts=[dict(id=r['id'], path=Path(r['path']).name,
                                          kind={'classification':'source_classification', 'authority':'authorization'}.get(r['role'],r['role']),
                                          version=1, sha256=r['sha256'], status='READY')
                                     for r in self.refs[:4]],
                          gates={'G2': {'status': 'NOT_RUN'}},
                          source_approval='PENDING')
        self.save('film/production-state.json', self.state)
        self.spec = dict(schema_version=1, packet_id='packet-test', output_revision=1,
                         film_root='film', film_id='test-film', revision=3,
                         scope='sequence:test', state=self.ref('film/production-state.json'),
                         references=self.refs, capture=None, originals=[], items=[],
                         previous_media=[], cap_encoded_bytes=2000000,
                         coverage='Synthetic static views only',
                         limits=['No approval or moving performance assessment'])

    def save(self, path, value):
        (self.root / path).write_text(json.dumps(value))

    def ref(self, path):
        return dict(path=path, sha256=digest(self.root / path))

    def fixture(self):
        if not shutil.which('ffmpeg') or not shutil.which('ffprobe'):
            self.skipTest('local FFmpeg/ffprobe unavailable')
        # PPM and its predictable red/blue quadrants are independent pixel oracles.
        pixels = b''.join((b'\xff\x00\x00' if x < 32 else b'\x00\x00\xff')
                          for y in range(36) for x in range(64))
        ppm = self.root / 'fixture.ppm'
        ppm.write_bytes(b'P6\n64 36\n255\n' + pixels)
        subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-i', str(ppm),
                        '-frames:v', '1', '-threads', '1', str(self.film / 'view.png')], check=True)
        frame = dict(view='door', frame=0, camera={'pos': [1, 2, 3], 'target': [0, 0, 0], 'fov': 42},
                     lighting='synthetic daylight', file=str(self.film / 'view.png'),
                     sha256=digest(self.film / 'view.png'))
        self.save('film/capture.json', dict(inputs={r['path']:r['sha256'] for r in self.refs},
                                           resolution=[64, 36], frames=[frame]))
        self.spec['capture'] = self.ref('film/capture.json')
        self.spec['originals'] = [dict(id='door', **self.ref('film/view.png'), view='door')]
        self.spec['items'] = [dict(id='sheet', kind='sheet', original_ids=['door']),
                              dict(id='detail', kind='crop', original_id='door',
                                   rect=[0, 0, 32, 36], size=[32, 36], question='Is the left panel red?')]
        self.save('spec.json', self.spec)

    def build(self, out='pack-r1'):
        self.save('spec.json', self.spec)
        return self.api().build_pack(self.root, 'spec.json', out)

    def check(self, receipt):
        return self.api().check_pack(self.root, receipt['index'])

    def test_base64_padding_and_inclusive_cap(self):
        for n, expected in [(0, 0), (1, 4), (2, 4), (3, 4), (4, 8), (1500000, 2000000)]:
            p = self.root / 'bytes.bin'; p.write_bytes(b'x' * n)
            stats = self.api().media_stats(p)
            self.assertEqual(stats['file_bytes'], n)
            self.assertEqual(stats['encoded_bytes'], expected)
            result = self.api().account(self.root, [self.ref('bytes.bin')], expected)
            self.assertEqual(result['margin_encoded_bytes'], 0)
        p.write_bytes(b'x' * 1500001)
        with self.assertRaises(ContractError):
            self.api().account(self.root, [self.ref('bytes.bin')], 2000000)

    def test_cumulative_occurrences_not_unique_files(self):
        p = self.root / 'a.bin'; p.write_bytes(b'1234')
        refs = [self.ref('a.bin')] * 3
        self.assertEqual(self.api().account(self.root, refs, 24)['encoded_bytes'], 24)
        with self.assertRaises(ContractError): self.api().account(self.root, refs, 23)
        for cap in [-1, True, 2000001, 2.5]:
            with self.assertRaises(ContractError): self.api().account(self.root, refs, cap)

    def test_account_rechecks_hash_and_rejects_unsafe_paths(self):
        (self.root / 'safe').write_bytes(b'abc')
        for path in ['../safe', '/tmp/safe', '.git/config', 'a\\b', './safe', 'a//b']:
            with self.assertRaises(ContractError):
                self.api().account(self.root, [dict(path=path, sha256='0'*64)], 100)
        (self.root / 'link').symlink_to(self.root / 'safe')
        with self.assertRaises(ContractError): self.api().account(self.root, [self.ref('link')], 100)
        ref = self.ref('safe'); (self.root / 'safe').write_bytes(b'changed')
        with self.assertRaises(ContractError): self.api().account(self.root, [ref], 100)

    def test_build_check_dimensions_pixels_determinism_and_no_state_mutation(self):
        self.fixture(); before = (self.film / 'production-state.json').read_bytes()
        receipt = self.build(); result = self.check(receipt)
        index = json.loads((self.root / receipt['index']['path']).read_text())
        self.assertEqual(index['media'][0]['size'], [1280, 720])
        self.assertEqual(index['media'][1]['size'], [32, 36])
        self.assertEqual(index['originals'][0]['camera'], {'pos':[1,2,3], 'target':[0,0,0], 'fov':42})
        raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(self.root/index['media'][1]['path']),
                                       '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-threads', '1', '-'])
        self.assertEqual(raw, b'\xff\x00\x00' * (32*36))
        expected = sum(len(base64.b64encode((self.root/m['path']).read_bytes())) for m in index['media'])
        self.assertEqual(result['budget']['encoded_bytes'], expected)
        self.assertEqual(result['budget']['transport_bytes'], 'NOT_MEASURED')
        other = self.build('pack-r2')
        ix2 = json.loads((self.root/other['index']['path']).read_text())
        self.assertEqual([m['sha256'] for m in index['media']], [m['sha256'] for m in ix2['media']])
        self.assertEqual((self.film / 'production-state.json').read_bytes(), before)
        self.assertNotIn('base64,', json.dumps(index))
        with self.assertRaises(ContractError): self.build()

    def test_previous_media_and_current_outputs_share_one_budget(self):
        self.fixture(); (self.root/'earlier.bin').write_bytes(b'x'*1499997)
        self.spec['previous_media'] = [self.ref('earlier.bin')]
        with self.assertRaises(ContractError): self.build()
        self.assertFalse((self.root/'pack-r1').exists())

    def test_stale_pack_spec_original_derivative_and_context(self):
        self.fixture(); receipt = self.build()
        index_path = self.root/receipt['index']['path']
        index = json.loads(index_path.read_text())
        for relative in [receipt['index']['path'], 'spec.json', 'film/view.png',
                         index['media'][0]['path'], 'film/production-state.json',
                         'film/capture.json'] + [r['path'] for r in self.refs]:
            p=self.root/relative; old=p.read_bytes(); p.write_bytes(old+b' ')
            with self.subTest(path=relative), self.assertRaises(ContractError): self.check(receipt)
            p.write_bytes(old)

    def test_wrong_exact_bindings_and_camera_are_denied(self):
        self.fixture(); original=copy.deepcopy(self.spec)
        for field,value in [('film_id','other'),('revision',4),('scope','full-film')]:
            self.spec=copy.deepcopy(original); self.spec[field]=value
            with self.subTest(field=field), self.assertRaises(ContractError): self.build()
        self.spec=copy.deepcopy(original); self.spec['originals'][0]['view']='other'
        with self.assertRaises(ContractError): self.build()
        self.spec=copy.deepcopy(original); self.spec['references'][1]['id']='other-profile'
        with self.assertRaises(ContractError): self.build()

    def test_invalid_ids_crops_unknown_refs_and_inline_media_denied(self):
        self.fixture(); original=copy.deepcopy(self.spec)
        for bad in ['../escape','a/b','a:b','', 'x'*65]:
            self.spec=copy.deepcopy(original); self.spec['items'][0]['id']=bad
            with self.subTest(id=bad), self.assertRaises(ContractError): self.build()
        for rect in [[-1,0,10,10],[0,0,65,36],[0,0,0,3],[0,0,1.5,2],[0,0,True,2]]:
            self.spec=copy.deepcopy(original); self.spec['items'][1]['rect']=rect
            with self.subTest(rect=rect), self.assertRaises(ContractError): self.build()
        self.spec=copy.deepcopy(original); self.spec['items'][0]['original_ids']=['missing']
        with self.assertRaises(ContractError): self.build()
        self.spec=copy.deepcopy(original); self.spec['coverage']='data:image/png;base64,AAAA'
        with self.assertRaises(ContractError): self.build()

    def test_cli_returns_only_refs_and_rejects_stale_index(self):
        self.fixture(); receipt=self.build()
        cli=Path(__file__).resolve().parents[1]/'scripts/review_pack.py'
        args=['python3',str(cli),'check',str(self.root),receipt['index']['path'],
              '--sha256',receipt['index']['sha256']]
        run=subprocess.run(args,capture_output=True,text=True)
        self.assertEqual(run.returncode,0,run.stderr)
        self.assertLess(len(run.stdout),4096)
        self.assertNotIn('base64,',run.stdout)
        args[-1]='0'*64
        self.assertEqual(subprocess.run(args,capture_output=True).returncode,2)

    def test_original_selection_and_semantic_budget_tampering(self):
        self.fixture()
        self.spec['items'].append(dict(id='full-original',kind='original',original_id='door'))
        receipt=self.build();self.check(receipt)
        p=self.root/receipt['index']['path'];index=json.loads(p.read_text())
        self.assertEqual(index['media'][-1]['path'],'film/view.png')
        self.assertEqual(index['media'][-1]['sha256'],digest(self.film/'view.png'))
        index['budget']['encoded_bytes']-=4
        p.write_text(json.dumps(index))
        with self.assertRaises(ContractError):
            self.check(dict(index=self.ref(receipt['index']['path'])))

    def test_role_swap_missing_input_symlink_output_and_duplicate_id(self):
        self.fixture();original=copy.deepcopy(self.spec)
        self.spec['references'][1]['role']='classification'
        self.spec['references'][2]['role']='profile'
        with self.assertRaises(ContractError):self.build()
        self.spec=copy.deepcopy(original);self.spec['items'][1]['id']='sheet'
        with self.assertRaises(ContractError):self.build()
        self.spec=copy.deepcopy(original)
        (self.root/'outside').symlink_to(self.film, target_is_directory=True)
        with self.assertRaises(ContractError):self.build('outside/new')
        (self.film/'layout.txt').unlink()
        with self.assertRaises(ContractError):self.build()
        self.assertFalse((self.root/'pack-r1').exists())

    def test_rebound_index_and_unknown_metadata_are_denied(self):
        self.fixture();receipt=self.build()
        p=self.root/receipt['index']['path'];original=json.loads(p.read_text())
        for field,value in [('id','renamed'),('kind','original'),('path','film/view.png'),('size',[64,36])]:
            changed=copy.deepcopy(original);changed['media'][0][field]=value
            p.write_text(json.dumps(changed))
            with self.subTest(field=field),self.assertRaises(ContractError):
                self.check(dict(index=self.ref(receipt['index']['path'])))
        self.spec['references'][0]['inline_payload']='AAAA'
        with self.assertRaises(ContractError):self.build('pack-r2')
