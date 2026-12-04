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
                     need, path_at, sha, snapshot, text, validate, scope_covers, verify_file, snapshots)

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


def _overlap(a, b):
    return a == b or a in b.parents or b in a.parents


def validate_reservations(state, root, artifacts, tasks):
    """Intents are never artifacts: they cannot satisfy snapshot/evidence queries."""
    rows = index(state.get('output_reservations', []), 'output reservations')
    scopes = {}; paths = []
    protected = [path_at(root, 'production-state.json'), path_at(root, 'history')]
    for a in artifacts.values(): protected.append(path_at(root, a['path']))
    for e in state['evidence']:
        protected.append(path_at(root, e['path']))
        if 'execution' in e: protected.append(path_at(root, e['execution']['path']))
    for r in rows.values():
        keys = {'id', 'task_id', 'artifact_id', 'path', 'kind', 'version', 'owner', 'context',
                'film_id', 'revision', 'scope', 'source_id', 'profile_id', 'inputs', 'status'}
        fields(r, list(keys), 'reservation')
        need(set(r) == keys | ({'publication'} if r['status'] == 'PUBLISHED' else set()),
             'reservation fields/status mismatch')
        need(r['status'] in {'RESERVED', 'PUBLISHED', 'CANCELLED'}, 'reservation status')
        need(r['task_id'] in tasks, 'reservation task missing')
        t = tasks[r['task_id']]
        need(r['artifact_id'] in t['outputs'] and text(r['kind']) and integer(r['version']),
             'reservation output identity')
        need(r['owner'] == t['actor'] and r['context'] == t['context'], 'reservation owner/context mismatch')
        need(r['film_id'] == state['film_id'] and integer(r['revision']) and r['revision'] <= state['revision'],
             'reservation film/revision mismatch')
        scope_covers(r['scope'], r['scope'])
        need(r['source_id'] == state['source_id'] and r['source_id'] in r['inputs']
             and r['profile_id'] in r['inputs'] and r['profile_id'] != r['source_id'],
             'reservation source/profile inputs missing')
        snapshots(r['inputs'], artifacts, 'reservation inputs')
        need(r['inputs'] == t['inputs'], 'reservation task inputs mismatch')
        path = path_at(root, r['path'])
        need(r['path'] == str(Path(r['path'])) and Path(r['path']).parts
             and not Path(r['path']).parts[0].startswith('.production-state'), 'reserved system/alias path')
        allowed = artifacts.get(r['artifact_id']) if r['status'] == 'PUBLISHED' else None
        for target in protected:
            if allowed and target == path and allowed['path'] == r['path']: continue
            need(not _overlap(path, target), 'reservation protected path overlap')
        need(not any(_overlap(path, x) for x in paths), 'reservation path overlap')
        paths.append(path)
        if r['status'] != 'PUBLISHED':
            output = scopes.setdefault(t['id'], {})
            need(r['artifact_id'] not in output, 'duplicate reserved output')
            output[r['artifact_id']] = r
            need(t['status'] != 'COMPLETE', 'unpublished output cannot complete task')
            if r['status'] == 'CANCELLED': need(t['status'] == 'CANCELLED', 'cancelled reservation task')
        else:
            receipt = r['publication']
            fields(receipt, ['reservation_id', 'actor', 'context', 'path', 'sha256',
                             'state_sha256', 'revision', 'outcome'], 'publication')
            need(set(receipt) == {'reservation_id', 'actor', 'context', 'path', 'sha256',
                                 'state_sha256', 'revision', 'outcome'}, 'publication fields')
            need(receipt['reservation_id'] == r['id'] and receipt['actor'] == r['owner']
                 and receipt['context'] == r['context'] and receipt['path'] == r['path']
                 and receipt['revision'] == r['revision'] and receipt['outcome'] == 'COMPLETE',
                 'publication identity/outcome mismatch')
            need(isinstance(receipt['state_sha256'], str) and len(receipt['state_sha256']) == 64,
                 'publication state hash missing')
            verify_file(root, receipt)
    active = [r['artifact_id'] for r in rows.values() if r['status'] == 'RESERVED']
    need(len(active) == len(set(active)), 'multiple reservations for artifact')
    return scopes


def _reservation_ready(state, r):
    artifacts = index(state['artifacts'], 'artifacts'); tasks = index(state['tasks'], 'tasks')
    t = tasks[r['task_id']]
    need(r['status'] == 'RESERVED' and r['revision'] == state['revision'], 'stale/unavailable reservation')
    need(r['scope'] == state.get('production_scope', 'full-film')
         and t.get('packet', {}).get('scope') == r['scope']
         and t['packet']['revision'] == state['revision'], 'reservation packet scope/revision mismatch')
    need(t['status'] in {'PENDING', 'RUNNING', 'PARTIAL'} and current(r['inputs'], artifacts),
         'blocked writer or stale reservation inputs')
    need(not any(f['blocking'] and f['status'] != 'RESOLVED' for f in state['findings'])
         and not any(d['blocking'] for d in state['outstanding_decisions']), 'reservation blocked by findings/decision')


def validate_reservation_commit(old, new, root, state_hash):
    if 'output_reservations' not in old and 'output_reservations' not in new:
        # Legacy schema is readable, not an escape hatch for unreserved task outputs.
        old_a = index(old['artifacts'], 'artifacts')
        output_ids = {k for state in (old, new) for t in state['tasks'] for k in t['outputs']}
        for a in new['artifacts']:
            if a['id'] not in output_ids: continue
            prev = old_a.get(a['id'])
            need(prev is not None and all(a.get(k) == prev.get(k) for k in
                 ['path','sha256','version','owner','kind','dependencies']),
                 'task output change requires prior reservation publication')
        return
    need('output_reservations' in new, 'reservation history removed')
    before = index(old.get('output_reservations', []), 'reservations')
    after = index(new['output_reservations'], 'reservations')
    need(set(before) <= set(after), 'reservation history removed')
    old_a = index(old['artifacts'], 'artifacts'); new_a = index(new['artifacts'], 'artifacts')
    adopted = set()
    for key, r in after.items():
        prev = before.get(key)
        if prev is None:
            need(r['status'] == 'RESERVED' and r['revision'] == new['revision'], 'new reservation revision/status')
            need(not path_at(root, r['path']).exists(), 'reservation path already exists')
            need(r['scope'] == new.get('production_scope', 'full-film'), 'new reservation scope')
            need(r['artifact_id'] not in old_a and r['artifact_id'] not in new_a,
                 'reservation artifact ID already registered; use a new ID and path')
            need(r['version'] == 1, 'reservation output version must be 1')
            need(current(r['inputs'], new_a), 'new reservation inputs stale')
            continue
        if prev == r: continue
        need(prev['status'] == 'RESERVED' and r['status'] in {'PUBLISHED', 'CANCELLED'}, 'immutable reservation changed')
        need({k:v for k,v in prev.items() if k != 'status'} ==
             {k:v for k,v in r.items() if k not in {'status', 'publication'}}, 'reservation rebound')
        if r['status'] == 'CANCELLED': continue
        _reservation_ready(old, prev)
        # New revision cannot silently replace source/profile/dependencies or the assigned writer.
        projected = dict(new, revision=old['revision'])
        projected['tasks'] = [dict(t, packet=dict(t['packet'], revision=old['revision']))
                              if 'packet' in t else t for t in new['tasks']]
        _reservation_ready(projected, prev)
        receipt = r.get('publication', {})
        need(receipt.get('state_sha256') == state_hash, 'publication stale state hash')
        a = new_a.get(r['artifact_id'])
        need(a is not None and all(a.get(k) == r[k] for k in ['path','kind','owner','version'])
             and a.get('sha256') == receipt.get('sha256') and a['status'] in {'DRAFT','READY'},
             'publication artifact mismatch')
        need({d['id']: {k:d[k] for k in ['version','sha256']} for d in a['dependencies']} == r['inputs'],
             'publication dependencies mismatch')
        adopted.add(r['artifact_id'])
    for key,a in new_a.items():
        prev = old_a.get(key)
        if prev is None or any(a.get(k) != prev.get(k) for k in ['path','sha256','version','owner','kind','dependencies']):
            need(key in adopted, 'artifact change requires prior reservation publication')


def write_reserved(root, reservation_id, content, *, expected_revision, expected_sha256,
                   actor, context, observation=None):
    """One cooperative, write-once output. A failed/unknown write is never retried here.

    Returned metadata is the producer's claim, not authenticated execution proof.
    Persist it externally for the director; losing it requires reconciliation.
    """
    root = Path(root); need(isinstance(content, bytes), 'reserved content must be bytes')
    lock_path = path_at(root, '.production-state.lock')
    try: lock = lock_path.open('x', encoding='utf-8')
    except FileExistsError as exc: raise ContractError('writer lock exists; reconcile owner/outcome') from exc
    try:
        with lock:
            json.dump(dict(actor=actor, pid=os.getpid(), reservation_id=reservation_id,
                           expected_sha256=expected_sha256), lock)
            lock.flush(); os.fsync(lock.fileno())
        state_path = path_at(root, 'production-state.json'); state = load_json(state_path)
        need(sha(state_path) == expected_sha256 and state['revision'] == expected_revision, 'revision/hash CAS mismatch')
        validate(state, root)
        rows = index(state.get('output_reservations', []), 'reservations')
        need(reservation_id in rows, 'reservation missing'); r = rows[reservation_id]
        _reservation_ready(state, r)
        need(actor == r['owner'] and context == r['context'], 'reserved writer identity mismatch')
        need(process_blocker(observation, expected_sha256, r['scope']) is None, 'unknown/stale process observation')
        path = path_at(root, r['path'])
        need(path.parent.is_dir(), 'reserved parent directory missing')
        need(not path.exists(), 'reserved output already exists; reconcile outcome')
        need(sha(state_path) == expected_sha256, 'state changed before reserved write')
        try:
            with path.open('xb') as f:
                f.write(content); f.flush(); os.fsync(f.fileno())
        except FileExistsError as exc: raise ContractError('reserved output already exists; reconcile outcome') from exc
        _sync_dir(path.parent)
        need(sha(state_path) == expected_sha256, 'state changed during reserved write; outcome unknown')
        digest = hashlib.sha256(content).hexdigest()
        need(sha(path) == digest, 'reserved bytes changed; outcome unknown')
        return dict(reservation_id=reservation_id, actor=actor, context=context, path=r['path'],
                    sha256=digest, state_sha256=expected_sha256, revision=expected_revision, outcome='COMPLETE')
    finally:
        lock_path.unlink()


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
    reserved_paths = {r['path']: r for r in state.get('output_reservations', []) if r['status'] == 'RESERVED'}
    inventory = []
    for name in sorted(set(candidates)):
        p = path_at(root, name)
        a = by_path.get(name)
        actual = sha(p) if p.is_file() else None
        status = 'MISSING' if actual is None else ('UNREGISTERED' if a is None else
                 ('CURRENT' if actual == a['sha256'] else 'HASH_MISMATCH'))
        if name in reserved_paths:
            status = 'RESERVED_ABSENT' if actual is None else 'RESERVED_UNPUBLISHED'
        inventory.append(dict(path=name, sha256=actual, registration=status,
                              artifact_id=a['id'] if a else None))
        if status == 'RESERVED_UNPUBLISHED': block('AWAIT_OUTPUT_ADOPTION', [name])
        elif status not in {'CURRENT', 'RESERVED_ABSENT'}: block('RECONCILE_OUTPUTS', [name])
    reservations = state.get('output_reservations', [])
    result_reservations = [dict(r, file_present=path_at(root, r['path']).exists()) for r in reservations]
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
                  validation=report, output_reservations=result_reservations, dispatch=False,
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
            result['task_id'] = task['id']
            p = task.get('packet')
            if (task['status'] != 'PENDING' or p is None or p['revision'] != state['revision']
                    or not current(task['inputs'], artifacts)):
                result['action'] = 'RECONCILE_TASK';result['task_id'] = task['id'];break
            reservations = [r for r in state.get('output_reservations', []) if r['task_id'] == task['id']]
            pending = [r for r in reservations if r['status'] == 'RESERVED']
            if reservations:
                if not pending:
                    result['action'] = 'AWAIT_TASK_ACCEPTANCE'; break
                try:
                    for r in pending: _reservation_ready(state, r)
                except ContractError:
                    result['action'] = 'RECONCILE_RESERVATION'; break
                if any(path_at(root, r['path']).exists() for r in pending):
                    result['action'] = 'AWAIT_OUTPUT_ADOPTION'; break
            outputs = {k: artifact_ref(artifacts[k]) for k in task['outputs'] if k in artifacts}
            # Reservation inputs are exactly the task inputs (validated above).
            outputs.update({r['artifact_id']: {k: v for k, v in r.items() if k != 'inputs'}
                            for r in pending})
            result['task'] = dict(id=task['id'], role=task['role'], actor=task['actor'], context=task['context'],
                                  **p, inputs=[artifact_ref(artifacts[k]) for k in task['inputs']],
                                  outputs=[outputs[k] for k in task['outputs']],
                                  write_scope=task['write_scope'], limits=task['limits'],
                                  stop_conditions=task['stop_conditions'], retry_conditions=task['retry_conditions'],
                                  acceptance_criteria=task['acceptance_criteria'], evidence_ids=task['evidence_ids'])
            result['action'] = 'RESERVED_WRITE' if pending else 'WORK_PACKET'
            result['budgets'] = p['budgets']
            result['budget_status'] = budget_status(tokens, encoded_image_bytes, p['budgets'])
            if result['budget_status'] in {'CHECKPOINT', 'STOP_IMAGES', 'STOP_LARGE_READS'}:
                result['action'] = result['budget_status'];result['task'] = None
            break
    result['next_step'] = (dict(action='Execute only the projected task scope', task_id=result['task']['id'])
                           if result['action'] in {'WORK_PACKET', 'RESERVED_WRITE'} else
                           dict(action=result['action'], owner='director', instruction='Reconcile this blocker or await the explicit decision; do not dispatch or retry.'))
    _project_handoff_refs(result, state)
    return compact(result, result['budgets']['handoff_bytes'])


def _project_handoff_refs(result, state):
    """Keep diagnostics complete in inspect; hand off one task or all blockers.

    Task inputs/outputs remain the consumer API. Other refs occur only at root;
    published/cancelled reservation history is never a second output inventory.
    No blocker, candidate issue or required ref is shortened to meet the cap.
    """
    # Rejected state may lack required fields; retain inspect diagnostics verbatim.
    # The unchanged cap still refuses an oversized invalid inventory.
    if result['validation']['status'] != 'PASS':
        return
    result['findings'] = [f for f in state['findings']
                          if f['blocking'] and f['status'] != 'RESOLVED']
    result['outstanding_decisions'] = [d for d in state['outstanding_decisions'] if d['blocking']]
    relevant = {state['source_id']}
    relevant.update(a['id'] for a in state['artifacts'] if a['kind'] == 'profile')
    for f in result['findings']: relevant.update(f['affected'])
    for d in result['outstanding_decisions']: relevant.update(d.get('scope', []))
    for b in result['blockers']: relevant.update(b['refs'])
    relevant.update(c['artifact_id'] for c in result['candidates'] if c['artifact_id'])
    # A blocked/reconciliation task still needs its exact input/output refs,
    # but never becomes an executable task packet.
    selected = {t['id'] for t in state['tasks'] if t['id'] in relevant}
    if result.get('task_id'): selected.add(result['task_id'])
    candidate_paths = {c['path'] for c in result['candidates']}
    for r in state.get('output_reservations', []):
        if r['status'] == 'RESERVED' and (r['artifact_id'] in relevant or r['path'] in candidate_paths):
            selected.add(r['task_id'])
    for t in state['tasks']:
        if t['id'] in selected:
            relevant.update(t['inputs']); relevant.update(t['outputs'])
    projected = result['task']
    represented = set()
    if projected:
        represented.update(a['id'] for a in projected['inputs'])
        represented.update(a.get('artifact_id', a.get('id')) for a in projected['outputs'])
    result['artifacts'] = [a for a in result['artifacts']
                           if a['id'] in relevant and a['id'] not in represented]
    result['output_reservations'] = [
        r for r in result['output_reservations']
        if r['status'] == 'RESERVED' and r['artifact_id'] not in represented
        and (r['artifact_id'] in relevant or r['task_id'] in selected
             or any(c['path'] == r['path'] for c in result['candidates']))]


def reconcile_plan(root, **kwargs):
    result = handoff(root, **kwargs)
    result['plan_only'] = True
    result['adoption'] = 'Director must verify owner, dependencies, scope and authority before a validated transaction.'
    return compact(result, result['budgets']['handoff_bytes'])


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
        validate_reservation_commit(old, candidate, root, expected_sha256)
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
        validate_reservation_commit(old, candidate, root, expected_sha256)
        os.replace(temporary, state_path);temporary = None;_sync_dir(root)
        return dict(status='COMMITTED', revision=candidate['revision'], sha256=sha(state_path), previous=relative)
    finally:
        if temporary is not None and temporary.exists(): temporary.unlink()
        lock_path.unlink()
