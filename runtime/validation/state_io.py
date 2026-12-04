"""Bounded projections and local single-director transactions. No dispatch/render.

Process observations are short-lived operator evidence, not an OS-wide proof of
quiescence or an authority grant. Every consumer still validates canonical state.
"""
import hashlib
import json
import os
from pathlib import Path
import tempfile
import time

from .studio import (ContractError, current, fields, index, integer, load_json,
                     need, path_at, sha, snapshot, text, validate, scope_covers)

DEFAULT_BUDGETS = dict(soft_tokens=60000, stop_tokens=80000,
                       encoded_image_bytes=2000000, handoff_bytes=16000)


def budget_status(tokens=None, encoded_image_bytes=0, budgets=None):
    b = budgets or DEFAULT_BUDGETS
    need(integer(encoded_image_bytes, 0), 'invalid encoded image byte count')
    need(tokens is None or integer(tokens, 0), 'invalid token count')
    if encoded_image_bytes > b['encoded_image_bytes']: return 'STOP_IMAGES'
    if tokens is None: return 'NOT_MEASURED'
    if tokens >= b['stop_tokens']: return 'STOP_LARGE_READS'
    if tokens >= b['soft_tokens']: return 'CHECKPOINT'
    return 'CONTINUE'


def compact(value, maximum=16000):
    encoded = json.dumps(value, ensure_ascii=False, allow_nan=False).encode('utf-8')
    need(len(encoded) <= maximum, 'handoff exceeds byte budget; narrow explicit scope')
    need(b'data:image/' not in encoded and b';base64,' not in encoded,
         'inline media forbidden in packet')
    return value


def validate_packet(task, state, root, artifacts):
    p = task['packet']
    fields(p, ['objective', 'revision', 'film_id', 'scope', 'source_spans',
               'invariants', 'budgets', 'next_owner'], 'packet')
    need(set(p) == {'objective', 'revision', 'film_id', 'scope', 'source_spans', 'invariants', 'budgets', 'next_owner'}, 'unknown packet field; use compact refs, not history/logs')
    scope_covers(p['scope'], p['scope'])
    need(text(p['objective']) and text(p['next_owner']), 'packet objective/owner')
    need(p['film_id'] == state['film_id'] and integer(p['revision'])
         and p['revision'] <= state['revision'], 'packet film/revision mismatch')
    need(p['scope'] == state.get('production_scope', 'full-film'), 'packet scope mismatch')
    need(isinstance(p['invariants'], list) and p['invariants']
         and all(text(s) for s in p['invariants']), 'packet invariants')
    fields(p['budgets'], list(DEFAULT_BUDGETS), 'packet budgets')
    b = p['budgets']
    need(all(integer(b[k]) and b[k] <= v for k, v in DEFAULT_BUDGETS.items())
         and b['soft_tokens'] < b['stop_tokens'], 'packet budgets exceed experimental caps')
    need(isinstance(p['source_spans'], list) and p['source_spans'], 'packet source spans required')
    for span in p['source_spans']:
        fields(span, ['artifact', 'line_start', 'line_end', 'parent_sha256'], 'source span')
        a = artifacts.get(span['artifact'])
        need(a is not None and a['kind'] == 'source' and a['id'] in task['inputs'], 'span source/input missing')
        need(span['parent_sha256'] == task['inputs'][a['id']]['sha256'], 'span parent hash mismatch')
        need(integer(span['line_start']) and integer(span['line_end'])
             and span['line_start'] <= span['line_end'], 'source span range')
        if task['inputs'][a['id']] == snapshot(a):
            need(span['line_end'] <= len(path_at(root, a['path']).read_text(encoding='utf-8-sig').splitlines()),
                 'source span outside parent')
    if task['status'] == 'RUNNING':
        need(p['revision'] == state['revision'], 'running packet revision stale')
    compact(p, b['handoff_bytes'])


def process_blocker(observation, state_hash, scope):
    if observation is None: return 'AWAIT_PROCESS_CHECK'
    fields(observation, ['state_sha256', 'scope', 'actor', 'checked_at_unix', 'status', 'processes'], 'process observation')
    need(isinstance(observation['processes'], list), 'process list required')
    # Any recorded process/outcome requires reconciliation, never an automatic retry.
    if observation['processes']: return 'RECONCILE_RUNNING'
    at = observation['checked_at_unix']
    if (observation['state_sha256'] != state_hash or observation['scope'] != scope
            or not text(observation['actor']) or observation['status'] != 'QUIESCENT'
            or type(at) not in (int, float) or not 0 <= time.time() - at <= 300):
        return 'AWAIT_PROCESS_CHECK'
    return None


def artifact_ref(a):
    return {k: a[k] for k in ['id', 'path', 'kind', 'owner', 'version', 'sha256', 'status']}


def inspect_state(root, *, candidates=(), observation=None, expected_revision=None, expected_scope=None):
    root = Path(root)
    state_path = path_at(root, 'production-state.json')
    state_hash = sha(state_path)
    state = load_json(state_path)
    scope = state.get('production_scope', 'full-film')
    need(expected_revision is None or expected_revision == state['revision'], 'expected revision mismatch')
    need(expected_scope is None or expected_scope == scope, 'expected scope mismatch')
    blockers = []
    def block(code, refs): blockers.append(dict(code=code, refs=refs))
    # Existing lock means unknown writer/outcome even if no PID is alive.
    if path_at(root, '.production-state.lock').exists(): block('RECONCILE_RUNNING', ['.production-state.lock'])
    try:
        report = validate(state, root)
    except ContractError as exc:
        report = dict(status='BLOCKED', error=str(exc))
        block('RECONCILE_INPUTS', [str(exc)])
    artifacts = index(state['artifacts'], 'artifacts')
    stale = [a['id'] for a in artifacts.values() if a['status'] == 'STALE']
    if stale or report.get('stale_tasks'): block('RECONCILE_INPUTS', stale + report.get('stale_tasks', []))
    running = [t['id'] for t in state['tasks'] if t['status'] == 'RUNNING']
    if running: block('RECONCILE_RUNNING', running)
    findings = [f['id'] for f in state['findings'] if f['blocking'] and f['status'] != 'RESOLVED']
    if findings: block('RESOLVE_FINDINGS', findings)
    decisions = [d['id'] for d in state['outstanding_decisions'] if d['blocking']]
    if decisions: block('AWAIT_DECISION', decisions)
    by_path = {a['path']: a for a in artifacts.values()}
    inventory = []
    for name in sorted(set(candidates)):
        p = path_at(root, name)
        a = by_path.get(name)
        actual = sha(p) if p.is_file() else None
        status = 'MISSING' if actual is None else ('UNREGISTERED' if a is None else
                 ('CURRENT' if actual == a['sha256'] else 'HASH_MISMATCH'))
        inventory.append(dict(path=name, sha256=actual, registration=status,
                              artifact_id=a['id'] if a else None))
        if status != 'CURRENT': block('RECONCILE_OUTPUTS', [name])
    process = process_blocker(observation, state_hash, scope)
    if process: block(process, [])
    # A state can change even while a read-only projection is assembled.
    need(sha(state_path) == state_hash, 'state changed during inspect')
    result = dict(film_id=state['film_id'], revision=state['revision'], stage=state['stage'],
                  mode=state['mode'], scope=scope, state_sha256=state_hash,
                  source_approval=state['source_approval'],
                  authority={k: v for k, v in (state.get('pilot_authorization') or state.get('source_approval_provenance') or {}).items() if k in {'actor', 'external_provenance', 'film_id', 'scope', 'source'}},
                  artifacts=[artifact_ref(a) for a in artifacts.values()],
                  gates={g: {k: row[k] for k in ['status', 'scope', 'evidence_ids']} for g, row in state['gates'].items()}, blockers=blockers, candidates=inventory,
                  validation=report, dispatch=False,
                  limitations=['Explicit candidate paths only; no recursive discovery.',
                               'Process observation is operator evidence, not global process surveillance.',
                               'No approval, render or independent-review claim.'])
    return result, state


def handoff(root, *, tokens=None, encoded_image_bytes=0, **kwargs):
    result, state = inspect_state(root, **kwargs)
    result['budgets'] = dict(DEFAULT_BUDGETS)
    result['metrics'] = dict(active_tokens=tokens if tokens is not None else 'NOT_MEASURED',
                             encoded_image_bytes=encoded_image_bytes, transport_bytes='NOT_MEASURED')
    result['budget_status'] = budget_status(tokens, encoded_image_bytes)
    result['task'] = None
    if result['budget_status'] in {'STOP_IMAGES', 'STOP_LARGE_READS', 'CHECKPOINT'}:
        result['action'] = result['budget_status']
    elif result['blockers']:
        result['action'] = result['blockers'][0]['code']
    else:
        artifacts = index(state['artifacts'], 'artifacts')
        tasks = [t for t in state['tasks'] if t['status'] not in {'COMPLETE', 'CANCELLED'}]
        result['action'] = 'AWAIT_PACKET_REGISTRATION'
        for task in tasks:
            p = task.get('packet')
            if (task['status'] != 'PENDING' or p is None or p['revision'] != state['revision']
                    or not current(task['inputs'], artifacts)):
                result['action'] = 'RECONCILE_TASK';result['task_id'] = task['id'];break
            result['task'] = dict(id=task['id'], role=task['role'], actor=task['actor'], context=task['context'],
                                  **p, inputs=[artifact_ref(artifacts[k]) for k in task['inputs']],
                                  outputs=[artifact_ref(artifacts[k]) for k in task['outputs']],
                                  write_scope=task['write_scope'], limits=task['limits'],
                                  stop_conditions=task['stop_conditions'], retry_conditions=task['retry_conditions'],
                                  acceptance_criteria=task['acceptance_criteria'], evidence_ids=task['evidence_ids'])
            result['action'] = 'WORK_PACKET'
            result['budgets'] = p['budgets']
            result['budget_status'] = budget_status(tokens, encoded_image_bytes, p['budgets'])
            if result['budget_status'] in {'CHECKPOINT', 'STOP_IMAGES', 'STOP_LARGE_READS'}:
                result['action'] = result['budget_status'];result['task'] = None
            break
    result['next_step'] = (dict(action='Execute only the projected task scope', task_id=result['task']['id'])
                           if result['action'] == 'WORK_PACKET' else
                           dict(action=result['action'], owner='director', instruction='Reconcile this blocker or await the explicit decision; do not dispatch or retry.'))
    return compact(result, result['budgets']['handoff_bytes'])


def reconcile_plan(root, **kwargs):
    result = handoff(root, **kwargs)
    result['plan_only'] = True
    result['adoption'] = 'Director must verify owner, dependencies, scope and authority before a validated transaction.'
    return compact(result)


def _sync_dir(path):
    fd = os.open(str(path), os.O_RDONLY)
    try: os.fsync(fd)
    finally: os.close(fd)


def commit_state(root, candidate, *, expected_revision, expected_sha256, actor, role, observation=None):
    """CAS for cooperative local writers; no force/recovery or gate bypass option."""
    root = Path(root)
    need(root.is_dir() and not root.is_symlink(), 'film directory missing/symlink')
    need(role == 'director' and text(actor), 'only director may write state')
    state_path = path_at(root, 'production-state.json')
    lock_path = path_at(root, '.production-state.lock')
    try: lock = lock_path.open('x', encoding='utf-8')
    except FileExistsError as exc: raise ContractError('writer lock exists; reconcile owner/outcome') from exc
    temporary = None
    try:
        with lock:
            json.dump(dict(actor=actor, pid=os.getpid(), expected_revision=expected_revision,
                           expected_sha256=expected_sha256), lock)
            lock.flush();os.fsync(lock.fileno())
        before = state_path.read_bytes()
        old = load_json(state_path)
        need(hashlib.sha256(before).hexdigest() == expected_sha256 and old['revision'] == expected_revision,
             'revision/hash CAS mismatch')
        need(candidate.get('director_actor') == actor
             and old.get('director_actor', actor) == actor, 'director actor mismatch')
        need(process_blocker(observation, expected_sha256, old.get('production_scope', 'full-film')) is None,
             'unknown/stale process observation; reconcile before write')
        need(candidate['revision'] == old['revision'] + 1, 'revision must advance exactly once')
        # Existing evidence is never edited to bind an old receipt to a new revision.
        old_e = index(old['evidence'], 'evidence');new_e = index(candidate['evidence'], 'evidence')
        need(all(new_e.get(k) == v for k, v in old_e.items()), 'immutable evidence changed/removed')
        validate(old, root)
        validate(candidate, root, previous=old)
        need(len(candidate['checkpoints']) > len(old['checkpoints'])
             and candidate['checkpoints'][-1]['revision'] == candidate['revision'], 'new checkpoint required')
        history = path_at(root, 'history');history.mkdir(exist_ok=True)
        relative = 'history/production-state.r%d.%s.json' % (old['revision'], expected_sha256)
        previous = path_at(root, relative)
        if previous.exists(): need(previous.read_bytes() == before, 'previous snapshot conflict')
        else:
            with previous.open('xb') as f:
                f.write(before);f.flush();os.fsync(f.fileno())
            previous.chmod(0o444);_sync_dir(history)
        fd, name = tempfile.mkstemp(prefix='.production-state.', suffix='.tmp', dir=root)
        temporary = Path(name)
        with os.fdopen(fd, 'w', encoding='utf-8') as f:
            json.dump(candidate, f, ensure_ascii=False, indent=2, allow_nan=False)
            f.write('\n');f.flush();os.fsync(f.fileno())
        need(sha(state_path) == expected_sha256, 'state changed before replace')
        validate(candidate, root, previous=old)
        os.replace(temporary, state_path);temporary = None;_sync_dir(root)
        return dict(status='COMMITTED', revision=candidate['revision'], sha256=sha(state_path), previous=relative)
    finally:
        if temporary is not None and temporary.exists(): temporary.unlink()
        lock_path.unlink()
