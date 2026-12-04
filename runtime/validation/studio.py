"""Local authoring/state validation. No scheduler, renderer, network, or command evaluation."""
import hashlib
import json
import math
import re
from pathlib import Path


class ContractError(ValueError):
    pass


def need(ok, message):
    if not ok:
        raise ContractError(message)


def load_json(path):
    def pairs(items):
        out = {}
        for key, value in items:
            need(key not in out, 'duplicate JSON key: ' + key)
            out[key] = value
        return out
    def constant(value):
        raise ContractError('non-finite JSON: ' + value)
    try:
        return json.loads(Path(path).read_text(encoding='utf-8'), object_pairs_hook=pairs, parse_constant=constant)
    except (OSError, ValueError) as exc:
        raise ContractError(str(exc)) from exc


def text(value):
    return isinstance(value, str) and bool(value.strip())


def integer(value, minimum=1):
    return type(value) is int and value >= minimum


def fields(row, names, label):
    need(isinstance(row, dict), label + ' must be object')
    for name in names:
        need(name in row, label + ' missing ' + name)


def index(rows, label):
    need(isinstance(rows, list), label + ' must be list')
    out = {}
    for row in rows:
        fields(row, ['id'], label)
        key = row['id']
        need(isinstance(key,str) and re.fullmatch(r'[A-Za-z][A-Za-z0-9_.-]{0,127}', key), label + ' invalid id')
        need(key not in out, label + ' duplicate id: ' + key)
        out[key] = row
    return out


def path_at(root, relative):
    need(text(relative), 'path must be text')
    p = Path(relative)
    need(not p.is_absolute() and not any(x in p.parts for x in ['..','.git','.codex','.agents']) and '\\' not in relative,
         'unsafe path: ' + relative)
    cursor = Path(root).resolve()
    for part in p.parts:
        cursor /= part
        need(not cursor.is_symlink(), 'symlink path: ' + relative)
    need(cursor.resolve().is_relative_to(Path(root).resolve()), 'escaping path')
    return cursor


def sha(path):
    try:
        digest = hashlib.sha256()
        with Path(path).open('rb') as stream:
            for chunk in iter(lambda: stream.read(1024 * 1024), b''):
                digest.update(chunk)
        return digest.hexdigest()
    except OSError as exc:
        raise ContractError('missing/unreadable file: ' + str(path)) from exc


def verify_file(root, row):
    need(isinstance(row.get('sha256'),str) and re.fullmatch('[a-f0-9]{64}',row['sha256']), 'invalid hash')
    need(sha(path_at(root,row['path'])) == row['sha256'], 'file hash mismatch: ' + row['path'])


def snapshot(a):
    return {'version':a['version'], 'sha256':a['sha256']}


def current(targets, artifacts):
    return bool(targets) and all(k in artifacts and s == snapshot(artifacts[k]) and artifacts[k]['status'] in {'READY','FROZEN'} for k,s in targets.items())


def snapshots(targets, artifacts, label):
    need(isinstance(targets,dict) and bool(targets),label+' missing snapshots')
    for key,value in targets.items():
        need(key in artifacts,label+' unknown reference '+key)
        fields(value,['version','sha256'],label)
        need(integer(value['version']) and isinstance(value['sha256'],str) and re.fullmatch('[a-f0-9]{64}',value['sha256']),label+' invalid snapshot')


def dag(edges, label):
    done, visiting = set(), set()
    def visit(key):
        need(key not in visiting,label+' dependency cycle')
        if key in done: return
        visiting.add(key)
        for dep in edges[key]:
            need(dep in edges,label+' missing dependency '+dep)
            visit(dep)
        visiting.remove(key); done.add(key)
    for key in edges: visit(key)


def initialize(root, film_id, mode='pre-production'):
    root = Path(root)
    need(root.is_dir() and not root.is_symlink(),'film directory missing/symlink')
    need(re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*',film_id) is not None,'invalid film id')
    need(mode in MODES,'unknown mode')
    source = path_at(root,'source.txt')
    try:
        content=source.read_bytes().decode('utf-8-sig')
    except (OSError,UnicodeError) as exc:
        raise ContractError('source must be UTF-8') from exc
    need(content.strip() and '\x00' not in content,'source empty/invalid')
    state=dict(schema_version=2,film_id=film_id,revision=1,mode=mode,stage='A',source_id='source',designated_human='user',execution_mode='coordinator-direct',source_approval='UNKNOWN',
               artifacts=[dict(id='source',path='source.txt',kind='source',owner='intake',version=1,sha256=sha(source),status='FROZEN',dependencies=[])],
               tasks=[],evidence=[],findings=[],checkpoints=[],outstanding_decisions=[],gates={g:dict(status='NOT_RUN',scope='full-film',evidence_ids=[]) for g in GATES})
    validate(state,root)
    with (root/'production-state.json').open('x',encoding='utf-8') as f:
        json.dump(state,f,ensure_ascii=False,indent=2);f.write('\n')
    return state


MODES={'plan-only','pre-production','pilot-only','full-production','scoped-revision','creative-revision','technical-repair'}
ROLES={'director','adaptation','storyboard','art','performance','sound','editor','pipeline','reviewer'}
GATES=['G1','G2','G3','G4']
PASS={'PASS','PASS_WITH_NOTES'}
GATE_CHECKS={
 'G1':{'source_fidelity','coverage','visual_treatment','visual_bible','storyboard','continuity','constraints','design_review'},
 'G2':{'actual_video','actual_audio','meaningful_action','representative_transition','continuity','voice_review','cinematic_review','input_manifest'},
 'G3':{'frame_coverage','pts','audio_sync','full_decode','source_fidelity','subtitle_coverage','determinism','delivery_integrity'},
 'G4':{'human_acceptance','independent_review'}}
GATE_KINDS={'G1':{'source','cinematic','visual_bible','narration','editing','technical'},'G2':{'pilot','audio','input_manifest'},'G3':{'delivery','timeline'},'G4':{'delivery'}}


def scope_covers(parent, child):
    """Only full-film and explicit sequence IDs; no implicit hierarchy by prefix."""
    for value in (parent, child):
        need(isinstance(value, str) and (value == 'full-film' or
             re.fullmatch(r'sequence:[A-Za-z][A-Za-z0-9_.-]{0,127}', value)),
             'invalid production/gate scope')
    return parent == 'full-film' or parent == child


def validate_gate_scope(g, gate, state, evidence, cinematic, source):
    production = state.get('production_scope', 'full-film')
    scope = gate['scope']
    scope_covers(production, scope)  # Validate both forms even for representative G1.
    design_targets = {k for eid in state['gates']['G1']['evidence_ids']
                      for k in evidence[eid]['targets']}
    checked_scope = production if g == 'G1' and state['stage'] != 'A' else scope
    if checked_scope != 'full-film':
        seq_id = checked_scope.split(':', 1)[1]
        need(any(any(s['id'] == seq_id and s['detail'] == 'shot' for s in c['sequences'])
                 for k, c in cinematic.items() if k in design_targets),
             'sequence scope lacks reviewed detailed storyboard')
    if g == 'G1':
        targets = {k for eid in gate['evidence_ids'] for k in evidence[eid]['targets']}
        if scope != 'full-film':
            seq_id = scope.split(':', 1)[1]
            need(any(any(s['id'] == seq_id and s['detail'] == 'shot' for s in c['sequences'])
                     for k, c in cinematic.items() if k in targets),
                 'G1 sequence scope lacks detailed storyboard')
        if state['stage'] != 'A':
            need(scope_covers(scope, production), 'G1 scope does not cover production scope')
        return
    need(scope_covers(production, scope), g + ' scope exceeds production scope')
    need(scope_covers(state['gates']['G1']['scope'], scope), g + ' scope not covered by G1')
    if g in {'G3', 'G4'}:
        need(scope == production, g + ' scope must match production scope')
    if g == 'G3':
        pilot = state['gates']['G2']
        if pilot['scope'] != scope or 'pilot_prerequisite' in gate:
            need(scope_covers(scope, pilot['scope']), 'G2 pilot scope unrelated to delivery')
            policy = gate.get('pilot_prerequisite')
            fields(policy, ['binding', 'evidence_snapshots', 'reason'], 'pilot prerequisite')
            expected = dict(film_id=state['film_id'], revision=state['revision'],
                            production_scope=production, scope=pilot['scope'], source=snapshot(source))
            snapshots = {eid: {'sha256': evidence[eid]['sha256'], 'targets': evidence[eid]['targets']}
                         for eid in pilot['evidence_ids']}
            need(policy['binding'] == expected and policy['evidence_snapshots'] == snapshots
                 and text(policy['reason']), 'pilot prerequisite stale or incomplete')


def validate_read_dispositions(c, units, cue_units, review):
    """Explicit omissions, bound to source/classification; not reviewer authentication."""
    decisions = {}
    if review is not None:
        fields(review, ['schema_version', 'source_sha256', 'source_units_sha256',
                        'actor', 'context', 'provenance', 'decisions'], 'source classification')
        digest = hashlib.sha256(json.dumps(c['source_units'], ensure_ascii=False,
                                sort_keys=True, separators=(',', ':')).encode()).hexdigest()
        need(type(review['schema_version']) is int and review['schema_version'] == 1
             and review['source_sha256'] == c['source_sha256']
             and review['source_units_sha256'] == digest, 'source classification snapshot mismatch')
        need(all(text(review[k]) for k in ['actor', 'context', 'provenance']),
             'source classification review provenance missing')
        need(isinstance(review['decisions'], list), 'source classification decisions must be list')
        for row in review['decisions']:
            fields(row, ['source_unit_id', 'kind', 'disposition', 'reason'], 'read disposition')
            uid = row['source_unit_id']
            need(isinstance(uid, str) and uid in units and uid not in decisions,
                 'read disposition unknown/duplicate unit')
            need(row['kind'] == units[uid]['kind'] and text(row['reason']),
                 'read disposition classification/reason mismatch')
            need(isinstance(row['disposition'], str) and row['disposition'] in {'read', 'not-spoken', 'visual-only'},
                 'read disposition enum')
            if row['disposition'] != 'read':
                need(units[uid]['kind'] != 'narration', 'narration requires read disposition')
            if row['disposition'] == 'not-spoken':
                need(any(x['source_unit_id'] == uid for x in c['coverage_exclusions']),
                     'not-spoken classification requires coverage exclusion')
            if row['disposition'] == 'visual-only':
                ids = row.get('beat_ids')
                beats = {b['id']: b for b in c['beats']}
                need(isinstance(ids, list) and ids and all(isinstance(b, str) and b in beats
                     and uid in beats[b]['source_unit_ids'] and text(beats[b]['visual_representation'])
                     for b in ids), 'visual-only classification requires mapped beats')
            decisions[uid] = row
    omitted = {uid for uid, row in decisions.items() if row['disposition'] != 'read'}
    need(not omitted.intersection(cue_units), 'read disposition contradicts spoken cues')
    need(set(units) - set(cue_units) <= omitted, 'source classification/read disposition missing')


def impact(state, changed):
    artifacts=index(state['artifacts'],'artifacts')
    need(bool(changed) and all(x in artifacts for x in changed),'unknown impact artifact')
    affected=set(changed)
    while True:
        nxt=affected | {k for k,a in artifacts.items() if any(d['id'] in affected for d in a['dependencies'])}
        if nxt==affected: return sorted(affected)
        affected=nxt


def validate(state, root, previous=None):
    fields(state,['schema_version','film_id','revision','mode','stage','source_id','designated_human','execution_mode','artifacts','tasks','evidence','findings','checkpoints','outstanding_decisions','gates'],'state')
    need(state['schema_version']==2 and integer(state['revision']),'unsupported schema/revision')
    need(text(state['film_id']) and text(state['designated_human']),'film/human identity')
    need(state['mode'] in MODES and state['stage'] in 'ABCD' and len(state['stage'])==1,'mode/stage invalid')
    need(state['execution_mode'] in {'coordinator-direct','delegated'},'execution mode invalid')
    need(state.get('source_approval') in {'UNKNOWN','PENDING','APPROVED','REJECTED'},'source approval enum required')
    need(state['mode'] not in {'plan-only','pre-production'} or state['stage']=='A','mode forbids production')
    need(state['mode']!='pilot-only' or state['stage'] in {'A','B'},'mode forbids full delivery')
    artifacts=index(state['artifacts'],'artifacts'); paths=set(); edges={}; cinematic={}
    for key,a in artifacts.items():
        fields(a,['path','kind','owner','version','sha256','status','dependencies'],'artifact '+key)
        need(text(a['owner']) and text(a['kind']) and integer(a['version']),'artifact identity/version')
        need(a['status'] in {'DRAFT','READY','FROZEN','STALE'},'artifact status')
        path=str(path_at(root,a['path']))
        need(path not in paths,'duplicate artifact path');paths.add(path);verify_file(root,a)
        deps=index(a['dependencies'],'dependencies')
        edges[key]=list(deps)
        for dep,d in deps.items():
            snapshots({dep:{k:d.get(k) for k in ['version','sha256']}},artifacts,'dependency')
            if a['status'] in {'READY','FROZEN'}:
                need(current({dep:{k:d[k] for k in ['version','sha256']}},artifacts),'stale dependency '+key)
    dag(edges,'artifact')
    need(state['source_id'] in artifacts and artifacts[state['source_id']]['kind']=='source','source reference missing')
    source=artifacts[state['source_id']]
    need(source['status']=='FROZEN','source must be frozen')
    if state['source_approval']=='APPROVED':
        approval=state.get('source_approval_provenance',{})
        need(isinstance(approval,dict) and text(approval.get('actor')) and text(approval.get('external_provenance'))
             and approval.get('source')==snapshot(source) and approval.get('scope')=='full-film',
             'source approval provenance missing or stale')
    classifications = {}
    for key,a in artifacts.items():
        if a['kind']=='cinematic' and a['status'] in {'READY','FROZEN'}:
            reviews = [r for r in artifacts.values() if r['kind'] == 'source_classification'
                       and r['status'] in {'READY', 'FROZEN'} and any(d['id'] == key for d in r['dependencies'])]
            need(len(reviews) <= 1, 'ambiguous source classification review')
            review = None
            if reviews:
                r = reviews[0]
                need(any(d['id'] == state['source_id'] for d in r['dependencies']),
                     'source classification requires source dependency')
                review = load_json(path_at(root, r['path']))
                classifications[key] = r['id']
            c=load_json(path_at(root,a['path']))
            validate_cinematic(c,path_at(root,source['path']),artifacts,classification_review=review)
            cinematic[key]=c
    tasks=index(state['tasks'],'tasks'); evidence=index(state['evidence'],'evidence')
    findings=index(state['findings'],'findings');index(state['checkpoints'],'checkpoints')
    for e in evidence.values():
        fields(e,['path','sha256','kind','actor','context','targets','result','checks','limitations'],'evidence')
        verify_file(root,e);snapshots(e['targets'],artifacts,'evidence')
        need(e['kind'] in {'assessment','task_acceptance','independent_review','human_acceptance'},'evidence kind')
        need(text(e['actor']) and text(e['context']) and isinstance(e['checks'],list) and isinstance(e['limitations'],list),'evidence shape')
        need(e['result'] in PASS|{'HOLD','BLOCKED','NOT_VERIFIED'},'evidence result')
        if e['kind']=='independent_review':
            need(all(artifacts[k]['owner']!=e['actor'] for k in e['targets']),'review independence: producer identity')
            need(not any(t.get('context')==e['context'] and set(t.get('outputs',[]))&set(e['targets']) for t in tasks.values()),'review independence: producer context')
            need(isinstance(e.get('execution'),dict),'independent execution evidence missing')
            verify_file(root,e['execution']);receipt=load_json(path_at(root,e['execution']['path']))
            need(all(receipt.get(k)==e[k] for k in ['actor','context','targets']),'independent execution binding mismatch')
        if e['kind']=='human_acceptance':
            need(e['actor']==state['designated_human'] and text(e.get('external_provenance')),'human acceptance provenance missing')
            need(any(artifacts[k]['kind']=='delivery' for k in e['targets']),'human acceptance missing delivery')
    from .state_io import validate_reservations
    reserved = validate_reservations(state, root, artifacts, tasks)
    writers={};stale_tasks=[]
    for t in tasks.values():
        fields(t,['role','actor','context','status','inputs','outputs','write_scope','acceptance_criteria','limits','retry_conditions','stop_conditions','evidence_ids'],'task')
        need(t['role'] in ROLES and text(t['actor']) and text(t['context']),'task identity/role')
        need(t['status'] in {'PENDING','RUNNING','COMPLETE','PARTIAL','BLOCKED','FAILED','CANCELLED'},'task status')
        snapshots(t['inputs'],artifacts,'task inputs')
        for k in ['outputs','write_scope','acceptance_criteria','retry_conditions','stop_conditions']:
            need(isinstance(t[k],list) and t[k],'task missing '+k)
        fields(t['limits'],['seconds','max_retries'],'limits')
        need(integer(t['limits']['seconds']) and integer(t['limits']['max_retries'],0),'invalid limits')
        outputs = dict(artifacts, **reserved.get(t['id'], {}))
        need(all(k in outputs for k in t['outputs']),'task output reference')
        need(set(t['write_scope'])=={outputs[k]['path'] for k in t['outputs']},'task write scope mismatch')
        need(all(outputs[k]['owner']==t['actor'] for k in t['outputs']),'task owner mismatch')
        need(all(e in evidence for e in t['evidence_ids']),'task evidence reference')
        if 'packet' in t:
            from .state_io import validate_packet
            validate_packet(t, state, root, artifacts)
        if t['status']=='RUNNING':
            need(current(t['inputs'],artifacts),'stale task inputs')
            for k in t['outputs']:
                p=outputs[k]['path'];need(p not in writers,'writer collision: '+p);writers[p]=t['id']
        if t['status']=='COMPLETE':
            expected=dict(t['inputs'],**{k:snapshot(artifacts[k]) for k in t['outputs']})
            valid=[evidence[e] for e in t['evidence_ids'] if evidence[e]['kind']=='task_acceptance' and evidence[e]['result'] in PASS]
            need(bool(valid),'task missing acceptance evidence')
            if not current(t['inputs'],artifacts): stale_tasks.append(t['id'])
            else: need(any(all(e['targets'].get(k)==v for k,v in expected.items()) and current(e['targets'],artifacts) for e in valid),'task acceptance stale or incomplete')
    for f in findings.values():
        fields(f,['severity','blocking','status','summary','locator','affected'],'finding')
        need(f['severity'] in {'CRITICAL','MAJOR','MINOR','SUGGESTION'} and type(f['blocking']) is bool,'finding severity/blocking')
        need(f['status'] in {'OPEN','RESOLVED','DEFERRED','DISCLOSED'},'finding status')
        need(text(f['summary']) and text(f['locator']) and isinstance(f['affected'],list) and f['affected'] and all(k in artifacts for k in f['affected']),'finding scope')
        if f['status']=='RESOLVED':
            ids=f.get('resolution_evidence_ids',[])
            need(ids and all(k in evidence and current(evidence[k]['targets'],artifacts) and evidence[k]['result'] in PASS for k in ids),'finding resolution evidence missing/stale')
            need(set(f['affected']) <= set().union(*(set(evidence[k]['targets']) for k in ids)),'finding resolution incomplete')
    need(isinstance(state['outstanding_decisions'],list),'decisions list')
    for d in state['outstanding_decisions']:
        fields(d,['id','blocking','summary','scope'],'decision')
        need(type(d['blocking']) is bool and text(d['summary']) and isinstance(d['scope'],list) and all(k in artifacts for k in d['scope']),'decision shape')
    need(set(state['gates'])==set(GATES),'gate set')
    for g,gate in state['gates'].items():
        fields(gate,['status','scope','evidence_ids'],'gate')
        need(gate['status'] in PASS|{'NOT_RUN','PENDING','HOLD','BLOCKED','NOT_VERIFIED'} and text(gate['scope']),'gate status/scope')
        need(isinstance(gate['evidence_ids'],list) and all(e in evidence for e in gate['evidence_ids']),'gate evidence reference')
        if gate['status'] not in PASS: continue
        need(gate['evidence_ids'],'gate evidence missing')
        es=[evidence[e] for e in gate['evidence_ids']]
        need(all(current(e['targets'],artifacts) for e in es),'stale gate evidence')
        need(all(e['result'] in PASS for e in es),'gate claims PASS from failed evidence')
        checks=set().union(*(set(e['checks']) for e in es));targets=set().union(*(set(e['targets']) for e in es))
        need(GATE_CHECKS[g]<=checks,'gate evidence checks missing')
        need(GATE_KINDS[g]<={artifacts[k]['kind'] for k in targets},'gate artifact evidence missing')
        binding=dict(film_id=state['film_id'],revision=state['revision'],
                     production_scope=state.get('production_scope','full-film'),scope=gate['scope'],source=snapshot(source))
        need(all(e.get('binding')==binding for e in es),'gate evidence binding mismatch')
        validate_gate_scope(g, gate, state, evidence, cinematic, source)
        if g == 'G1':
            need(all(classifications[k] in targets for k in targets if k in classifications),
                 'G1 evidence missing source classification review')
        need(not any(f['blocking'] and f['severity'] in {'CRITICAL','MAJOR'} and f['status']!='RESOLVED' and set(f['affected'])&targets for f in findings.values()),'blocking finding')
        need(not any(d['blocking'] and (not d['scope'] or set(d['scope'])&targets) for d in state['outstanding_decisions']),'blocking decision')
        if g=='G1' and gate['scope']=='full-film':
            need(all(cinematic[k]['detail_scope']=='full-film' for k in targets if k in cinematic),'G1 full-film needs full storyboard')
        if g!='G1':
            prev=GATES[GATES.index(g)-1]
            need(state['gates'][prev]['status'] in PASS,'prior gate not passed')
        need('ABCD'.index(state['stage'])>=GATES.index(g),'stage cannot precede passed gate '+g)
        if g=='G4':
            need(state['mode'] not in {'plan-only','pre-production','pilot-only'},'mode forbids final acceptance')
            need(gate['scope']==state['gates']['G3']['scope'],'G4 scope must match G3 technical verification')
            need({'human_acceptance','independent_review'}<={e['kind'] for e in es},'human/independent acceptance evidence missing')
            delivery={k for eid in state['gates']['G3']['evidence_ids'] for k in evidence[eid]['targets'] if artifacts[k]['kind']=='delivery'}
            need(len(delivery)==1,'G4 needs one G3 delivery snapshot')
            for e in es:
                if e['kind'] in {'human_acceptance','independent_review'}:
                    need({k for k in e['targets'] if artifacts[k]['kind']=='delivery'}==delivery,
                         'G4 acceptance/review delivery mismatch')
    if state['stage']!='A':
        auth=state.get('pilot_authorization',{})
        pilot=(state['mode']=='pilot-only' and isinstance(auth,dict)
               and auth.get('actor')==state['designated_human'] and text(auth.get('external_provenance'))
               and auth.get('film_id')==state['film_id'] and auth.get('source')==snapshot(source)
               and text(state.get('production_scope')) and state['production_scope']!='full-film'
               and auth.get('scope')==state['production_scope'])
        need(state['source_approval']=='APPROVED' or pilot,'source approval required; pilot authority must match exact scope/source')
        for g in GATES[:'ABCD'.index(state['stage'])]:
            need(state['gates'][g]['status'] in PASS,'stage missing gate '+g)
        need(scope_covers(state['gates']['G1']['scope'], state.get('production_scope', 'full-film')),
             'representative G1 scope cannot authorize production scope')
    for c in state['checkpoints']:
        fields(c,['revision','stage','source_sha256','next_action'],'checkpoint')
        need(integer(c['revision']) and c['revision']<=state['revision'] and c['stage'] in ['A','B','C','D'] and text(c['next_action']),'checkpoint invalid')
    if previous is not None: validate_transitions(previous,state)
    for a in artifacts.values():
        if a['kind']=='creative_review' and a['status'] in {'READY','FROZEN'}:
            from runtime.validation.quality import evaluate_review
            review=load_json(path_at(root,a['path']))
            evaluate_review(review,root,state['artifacts'])
            if review['kind']=='independent-review':
                need(any(e['kind']=='independent_review' and e['targets']==review['targets'] and current(e['targets'],artifacts) for e in evidence.values()),'creative review missing independent execution evidence')
    return {'status':'PASS','claim':'mechanical-contract-only','artifacts':len(artifacts),'stale_tasks':stale_tasks,'limitations':['No artistic quality, execution authenticity, OS writer lock or render validation']}


def validate_transitions(old,new):
    need(old['film_id']==new['film_id'] and new['revision']>old['revision'],'transition revision must increase')
    at={'DRAFT':{'DRAFT','READY'},'READY':{'READY','FROZEN','STALE'},'FROZEN':{'FROZEN','STALE'},'STALE':{'STALE','DRAFT','READY'}}
    tt={'PENDING':{'PENDING','RUNNING','BLOCKED','CANCELLED'},'RUNNING':{'RUNNING','COMPLETE','PARTIAL','BLOCKED','FAILED'},'PARTIAL':{'PARTIAL','RUNNING','CANCELLED'},'BLOCKED':{'BLOCKED','RUNNING','CANCELLED'},'FAILED':{'FAILED','RUNNING','CANCELLED'},'COMPLETE':{'COMPLETE'},'CANCELLED':{'CANCELLED'}}
    for key,allowed in [('artifacts',at),('tasks',tt)]:
        a=index(old[key],key);b=index(new[key],key)
        need(set(a)<=set(b),'transition cannot remove history')
        for id,prev in a.items():
            curr=b[id]
            if key=='artifacts' and (curr['sha256']!=prev['sha256'] or curr['path']!=prev['path']):
                need(curr['version']>prev['version'] and curr['status'] in {'DRAFT','READY'},'artifact revision transition')
            else:
                need(curr['status'] in allowed[prev['status']],'invalid '+key+' transition')
    delta='ABCD'.index(new['stage'])-'ABCD'.index(old['stage'])
    need(delta<=1 and (delta>=0 or text(new.get('revision_reason'))),'invalid stage transition')
    need(new['checkpoints'][:len(old['checkpoints'])]==old['checkpoints'],'checkpoint history removed')
    before=index(old['findings'],'findings');after=index(new['findings'],'findings')
    need(set(before)<=set(after),'finding history removed')
    for id,f in before.items():
        need(all(after[id][k]==f[k] for k in ['severity','blocking','affected']),'finding classification changed without new review')


def resume(state,root):
    report=validate(state,root)
    running=[t['id'] for t in state['tasks'] if t['status']=='RUNNING']
    if running: return {'action':'RECONCILE_RUNNING','tasks':running,'dispatch':False}
    stale=[a['id'] for a in state['artifacts'] if a['status']=='STALE']
    if stale or report['stale_tasks']: return {'action':'REVALIDATE_INPUTS','artifacts':stale,'tasks':report['stale_tasks'],'dispatch':False}
    decisions=[d['id'] for d in state['outstanding_decisions'] if d['blocking']]
    if decisions: return {'action':'AWAIT_DECISION','decisions':decisions,'dispatch':False}
    findings=[f['id'] for f in state['findings'] if f['blocking'] and f['status']!='RESOLVED']
    if findings: return {'action':'RESOLVE_FINDINGS','findings':findings,'dispatch':False}
    incomplete=[t['id'] for t in state['tasks'] if t['status'] in {'PARTIAL','BLOCKED','FAILED','PENDING'}]
    if incomplete: return {'action':'RESUME_TASK_SCOPE','tasks':incomplete,'dispatch':False}
    if state['mode']=='plan-only': return {'action':'HANDOVER_PLAN','dispatch':False}
    for g in GATES:
        if state['gates'][g]['status'] not in PASS:
            return {'action':'CONTINUE_STAGE_A' if g=='G1' else ('HANDOVER_PREPRODUCTION' if state['mode']=='pre-production' else 'RECHECK_'+g),'dispatch':False}
    return {'action':'HANDOVER_ACCEPTED_REVISION','dispatch':False}


def validate_cinematic(c, source_path, artifacts, *, classification_review=None):
    required=['schema_version','source_sha256','detail_scope','source_units','chapters','sequences','scenes','beats','characters','environments','props','cues','actions','shots','coverage_exclusions']
    fields(c,required,'cinematic')
    need(c['schema_version']==2 and c['source_sha256']==sha(source_path),'cinematic source hash')
    need(c['detail_scope'] in {'representative','full-film'},'cinematic scope')
    tables={k:index(c[k],k) for k in required[3:] if k!='coverage_exclusions'}
    units=tables['source_units'];chapters=tables['chapters'];seqs=tables['sequences'];scenes=tables['scenes'];beats=tables['beats'];shots=tables['shots']
    need(bool(units) and bool(chapters) and bool(beats),'cinematic source/chapters/beats missing')
    lines=source_path.read_text(encoding='utf-8-sig').splitlines();covered=set()
    for u in units.values():
        fields(u,['chapter_id','line_start','line_end','kind','text_sha256'],'source unit')
        need(integer(u['line_start']) and integer(u['line_end']) and u['line_start']<=u['line_end']<=len(lines),'source line range')
        need(u['chapter_id'] is None or u['chapter_id'] in chapters,'source chapter')
        need(u['kind'] in {'narration','heading','framing'},'source kind')
        positions=set(range(u['line_start'],u['line_end']+1));need(not positions&covered,'source coverage overlap');covered|=positions
        raw='\n'.join(lines[u['line_start']-1:u['line_end']]);need(hashlib.sha256(raw.encode()).hexdigest()==u['text_sha256'],'source unit hash')
    need({i+1 for i,line in enumerate(lines) if line.strip()}<=covered,'source coverage missing lines')
    for ch in chapters.values(): need(text(ch.get('title')),'chapter title')
    for seq in seqs.values():
        need(seq.get('chapter_id') in chapters and text(seq.get('purpose')) and seq.get('detail') in {'shot','beat'},'sequence contract')
    for scene in scenes.values():
        fields(scene,['sequence_id','location_id','story_time'],'scene')
        need(scene['sequence_id'] in seqs and scene['location_id'] in tables['environments'] and text(scene['story_time']),'scene reference')
    mapped=set()
    for b in beats.values():
        fields(b,['scene_id','source_unit_ids','story_event','goal','emotion','conflict','new_information','visual_representation','required_facts','entry_state','exit_state','dependencies'],'beat')
        need(b['scene_id'] in scenes,'beat scene')
        need(isinstance(b['source_unit_ids'],list) and b['source_unit_ids'] and all(u in units for u in b['source_unit_ids']),'beat source reference missing')
        mapped.update(b['source_unit_ids'])
        for name in ['story_event','goal','emotion','conflict','new_information','visual_representation']: need(text(b[name]),'beat missing '+name)
        need(isinstance(b['required_facts'],list) and isinstance(b['entry_state'],dict) and isinstance(b['exit_state'],dict) and isinstance(b['dependencies'],list),'beat shape')
    dag({k:b['dependencies'] for k,b in beats.items()},'beat')
    for exclusion in c['coverage_exclusions']:
        fields(exclusion,['source_unit_id','reason'],'coverage exclusion')
        u=exclusion['source_unit_id'];need(u in units and units[u]['kind']!='narration' and text(exclusion['reason']),'cannot exclude narrative source')
        mapped.add(u)
    need(set(units)<=mapped,'source unit lacks beat/coverage')
    entities=set()
    for kind in ['characters','environments','props']:
        need(not entities&set(tables[kind]),'duplicate entity ID across registries');entities.update(tables[kind])
    cue_units=[]
    for cue in tables['cues'].values():
        fields(cue,['source_unit_ids','text','delivery','pause_intent'],'cue')
        need(cue['source_unit_ids'] and all(u in units for u in cue['source_unit_ids']),'cue source')
        expected='\n\n'.join('\n'.join(lines[units[u]['line_start']-1:units[u]['line_end']]) for u in cue['source_unit_ids'])
        need(cue['text']==expected,'cue source fidelity')
        cue_units.extend(cue['source_unit_ids'])
    need(len(cue_units)==len(set(cue_units)) and {k for k,u in units.items() if u['kind']=='narration'}<=set(cue_units),'cue coverage missing/duplicate source')
    need(cue_units==sorted(cue_units,key=lambda u: units[u]['line_start']),'cue source order mismatch')
    validate_read_dispositions(c, units, cue_units, classification_review)
    for a in tables['actions'].values():
        fields(a,['actor_id','prop_id','clock','phases','shot_ids'],'action')
        need(a['actor_id'] in tables['characters'] and (a['prop_id'] is None or a['prop_id'] in tables['props']),'action actor/prop')
        need(a['clock']=='sequence-absolute' and isinstance(a['phases'],list) and a['phases'] and all(s in shots for s in a['shot_ids']),'action continuity contract')
    def world(st):
        need(isinstance(st,dict),'state must be object')
        for key,value in st.items():
            need('.' in key and key.split('.',1)[0] in entities|{'world'},'state entity')
            if key.endswith('.owner'): need(isinstance(value,str) and value in entities,'prop owner must be a single registry ID')
            need(value is None or type(value) in {str,int,float,bool},'state must be scalar')
    def apply(st,events):
        need(isinstance(events,list),'events must be list');result=dict(st)
        for e in events:
            fields(e,['key','from','to','reason','source_unit_ids'],'state event')
            need(e['key'] in result and result[e['key']]==e['from'],'continuity event from mismatch')
            need(text(e['reason']) and e['source_unit_ids'] and all(u in units for u in e['source_unit_ids']),'event reason/source')
            result[e['key']]=e['to']
        world(result);return result
    currents={};timings={};last_frame={};covered_beats=set()
    for s in shots.values():
        fields(s,['scene_id','beat_ids','purpose','subject_ids','visible_action','visual_information','emotional_purpose','composition','shot_type','camera','timing','narration_cue_ids','action_run_ids','entry_state','exit_state','events','transition_events','transition_in','transition_out','asset_ids'],'shot')
        need(s['scene_id'] in scenes,'shot scene')
        need(s['beat_ids'] and all(b in beats and beats[b]['scene_id']==s['scene_id'] for b in s['beat_ids']),'shot beat reference')
        covered_beats.update(s['beat_ids'])
        need(s['subject_ids'] and all(x in entities for x in s['subject_ids']),'shot subject reference')
        need(all(x in entities for x in s['asset_ids']),'shot asset reference')
        for name in ['purpose','visible_action','visual_information','emotional_purpose','composition','shot_type','transition_in','transition_out']: need(text(s[name]),'shot missing '+name)
        fields(s['camera'],['motivation','movement','axis','eyeline'],'camera')
        need(all(text(v) for v in s['camera'].values()),'camera fields')
        need(all(x in tables['cues'] for x in s['narration_cue_ids']),'shot cue reference')
        need(all(x in tables['actions'] and s['id'] in tables['actions'][x]['shot_ids'] for x in s['action_run_ids']),'shot action reference')
        seq=scenes[s['scene_id']]['sequence_id'];t=s['timing'];need(isinstance(t,dict),'timing')
        need(t.get('kind') in {'estimate','measured'},'timing kind')
        if t['kind']=='estimate':
            need(type(t.get('seconds')) in {int,float} and math.isfinite(t['seconds']) and t['seconds']>0 and text(t.get('basis')),'timing estimate invalid')
            need('start_frame' not in t and 'end_frame' not in t,'estimate cannot claim frames')
        else:
            need(integer(t.get('start_frame'),0) and integer(t.get('end_frame')) and t['end_frame']>t['start_frame'] and integer(t.get('fps')),'timing measured frames')
            need(t.get('audio_artifact') in artifacts and artifacts[t['audio_artifact']]['kind']=='audio','measured timing needs audio')
            if seq in last_frame: need(t['start_frame']==last_frame[seq],'measured shot frame gap/overlap')
            last_frame[seq]=t['end_frame']
        need(seq not in timings or timings[seq]==t['kind'],'mixed estimated/measured timing');timings[seq]=t['kind']
        if seq not in currents:
            need(seqs[seq]['detail']=='shot' and 'initial_state' in seqs[seq],'sequence initial continuity missing')
            currents[seq]=seqs[seq]['initial_state'];world(currents[seq])
        world(s['entry_state']);world(s['exit_state'])
        before=apply(currents[seq],s['transition_events']);need(s['entry_state']==before,'continuity entry reset/missing state')
        after=apply(before,s['events']);need(s['exit_state']==after,'continuity exit mismatch');currents[seq]=after
    for seq in seqs.values():
        if seq['detail']=='shot': need(seq['id'] in currents,'detailed sequence missing shots')
    if c['detail_scope']=='full-film':
        need(all(s['detail']=='shot' for s in seqs.values()) and set(beats)<=covered_beats,'full storyboard missing beat coverage')
