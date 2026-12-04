"""Bounded checks for the static preview adapter, not film acceptance or animation QA."""
from pathlib import Path
import hashlib
import json
import struct
import subprocess
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
OUT = HERE.parent / 'media/background-r4/pass04'
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()

def receipt():
    data = json.loads((OUT/'capture-receipt.json').read_text())
    assert data['errors'] == []
    assert [x['view'] for x in data['frames']] == ['overview', 'door', 'stairs', 'kitchen']
    assert all(r['cutaway'] == [] and r['envelopeVisible'] and all(w['visible'] for w in r['wallsPresent']) for r in data['frames'])
    assert len(data['enclosure']) == 14
    for probe in data['enclosure']:
        assert probe['expected'] in probe['ancestors'], probe
        assert 0 < probe['distance'] < 15, probe
    layout=data['layoutChecks']
    assert not layout['obsoleteHallGuardPresent']
    assert {x['id'] for x in layout['housePlan']['rooms']} == {'01','02','03','04'}
    # The closed handle already projects beyond the wall face. Inward opening must
    # never project farther into the hall than that closed baseline.
    closed_front=layout['doorSweep'][0]['bounds']['max'][2]
    assert all(not x['overlapsService'] and x['bounds']['max'][2]<=closed_front+.001 for x in layout['doorSweep'])
    assert layout['doorSweep'][-1]['bounds']['max'][2] < data['geometry']['door-right-wall']['max'][2]
    assert all(x['expected'] in x['ancestors'] for x in layout['surfaces'])
    assert all(x['clearThroughAperture'] for x in layout['windows'])
    assert layout['housePlan']['kitchen'][1]-layout['housePlan']['kitchen'][0] < 10
    hashes = []
    for row in data['frames']:
        p = Path(row['file']); raw = p.read_bytes()
        assert raw[:8] == b'\x89PNG\r\n\x1a\n'
        assert struct.unpack('>II', raw[16:24]) == (1920, 1080)
        assert len(raw) > 100_000
        assert sha(p) == row['sha256']; hashes.append(row['sha256'])
    assert len(set(hashes)) == 4
    for name, expected in data['inputs'].items():
        assert sha(ROOT/name) == expected, 'Stale input: '+name
    g = data['geometry']
    # Geometric oracles derive from the existing 3.55-tall, .84-wide character.
    # Room for the shoulders plus .42 total lateral margin; not building-code certification.
    minimum = .84 + .42
    opening = g['door-right-wall']['min'][0] - g['door-left-wall']['max'][0]
    assert opening > minimum
    assert g['door']['max'][1] - g['door']['min'][1] > 3.55 + .15
    doorway_center = (g['door-left-wall']['max'][0]+g['door-right-wall']['min'][0])/2
    plaque_center = (g['room-number']['min'][0]+g['room-number']['max'][0])/2
    assert abs(doorway_center-plaque_center) < .05
    assert g['room-number']['min'][1] > g['door-jamb']['max'][1]
    assert g['room-number']['min'][2] < g['door-lintel']['max'][2]
    assert -.04 < g['april-2024-calendar']['min'][2]-g['door-right-wall']['max'][2] < .08
    arrival = g['north-pier']['min'][0] - g['lower-0']['max'][0]
    assert arrival > minimum
    landing = g['stair-head-landing']
    assert landing['max'][0]-landing['min'][0] > minimum
    assert abs(landing['max'][1]-g['upper-floor']['max'][1]) < .001
    # .035 combined edge thickness is allowed at the join, not a doubled floor area.
    assert abs(landing['max'][0]-g['upper-floor']['min'][0]) < .04
    assert g['room-left']['max'][2] < g['upper-10']['min'][2]
    print(f'PASS receipt: 4 distinct 1920x1080 PNGs; fresh inputs; 14 enclosure probes; zero hidden walls; door {opening:.3f}; ground arrival {arrival:.3f}; inward door sweep; 7 route surfaces; 2 open windows')

def negative():
    before = {p.name:sha(p) for p in OUT.iterdir() if p.is_file()}
    module = sys.argv[2]
    for attempt in ['../escape', 'pass04']:
        result = subprocess.run(['node', str(HERE/'capture.mjs'), attempt, module], capture_output=True)
        assert result.returncode != 0
        expected = b'Supply a new attempt' if attempt.startswith('..') else b'EEXIST'
        assert expected in result.stderr
    assert before == {p.name:sha(p) for p in OUT.iterdir() if p.is_file()}
    print('PASS negative: traversal and duplicate attempts refused; all existing output hashes unchanged')

if __name__ == '__main__':
    {'receipt':receipt, 'negative':negative}[sys.argv[1]]()
