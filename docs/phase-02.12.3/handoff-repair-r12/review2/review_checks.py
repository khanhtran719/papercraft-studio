"""Independent review probes; never changes the submitted candidate source."""
import copy
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE / 'work'), str(HERE / 'work/tests')]

from runtime.validation import state_io as io
from runtime.validation.studio import sha, validate
from test_output_reservations import ReservationTests
from test_studio_packets import PacketTests


def stale_snapshot():
    fixture = ReservationTests()
    fixture.setUp()
    try:
        fixture.commit(fixture.intent())
        expected = copy.deepcopy(fixture.state['tasks'][0]['inputs']['profile'])
        profile = next(a for a in fixture.state['artifacts'] if a['id'] == 'profile')
        (fixture.root / profile['path']).write_text('Updated profile\n')
        profile.update(version=2, sha256=sha(fixture.root / profile['path']))
        # A syntactically valid persisted stale snapshot; no transition claim.
        (fixture.root / 'production-state.json').write_text(json.dumps(fixture.state))
        validation = validate(fixture.state, fixture.root)
        before = (fixture.root / 'production-state.json').read_bytes()
        diagnostic, _ = io.inspect_state(fixture.root, observation=fixture.observation())
        packets = {fn.__name__: fn(fixture.root, observation=fixture.observation())
                   for fn in (io.handoff, io.reconcile_plan)}
        assert validation['status'] == 'PASS'
        assert diagnostic['output_reservations'][0]['inputs']['profile'] == expected
        for packet in packets.values():
            assert packet['action'] == 'RECONCILE_TASK' and packet['task'] is None
            assert packet['task_id'] == 'produce'
            assert 'inputs' not in packet['output_reservations'][0]
            projected = next(a for a in packet['artifacts'] if a['id'] == 'profile')
            assert projected['version'] == 2 and projected['sha256'] != expected['sha256']
            assert expected['sha256'] not in json.dumps(packet)
        assert (fixture.root / 'production-state.json').read_bytes() == before
        return dict(case='stale_reservation_expected_snapshot_lost',
                    reproduced=True, validation=validation['status'],
                    expected_snapshot=expected,
                    projected_profile=next(a for a in packets['handoff']['artifacts']
                                           if a['id'] == 'profile'),
                    action=packets['handoff']['action'],
                    inspect_retains_expected_snapshot=True,
                    handoff_and_reconcile_omit_expected_snapshot=True,
                    canonical_bytes_unchanged=True)
    finally:
        fixture.doCleanups()


def invalid_finding():
    fixture = PacketTests()
    fixture.setUp()
    try:
        fixture.packet()
        fixture.state['findings'] = [dict(id='broken', severity='MAJOR', blocking=True,
            status='OPEN', summary='Repair output', locator='output')]
        fixture.save()
        before = (fixture.root / 'production-state.json').read_bytes()
        diagnostic, _ = io.inspect_state(fixture.root, observation=fixture.observation())
        assert diagnostic['validation']['status'] == 'BLOCKED'
        errors = {}
        for fn in (io.handoff, io.reconcile_plan):
            try:
                fn(fixture.root, observation=fixture.observation())
            except KeyError as exc:
                assert exc.args == ('affected',)
                errors[fn.__name__] = repr(exc)
            else:
                raise AssertionError('Expected missing affected projection crash')
        assert (fixture.root / 'production-state.json').read_bytes() == before
        return dict(case='validation_failure_projection_crash', reproduced=True,
                    inspect_validation=diagnostic['validation'],
                    inspect_blockers=diagnostic['blockers'], errors=errors,
                    canonical_bytes_unchanged=True)
    finally:
        fixture.doCleanups()


if __name__ == '__main__':
    evidence = dict(probes=[stale_snapshot(), invalid_finding()])
    (HERE / 'review-checks.json').write_text(json.dumps(evidence, indent=2) + '\n')
    print(json.dumps(evidence, indent=2))
