"""Read-only, revision-bound KAL v0.1 intake. Integrity never grants production authority.

Only the JSON Schema keywords used by the pinned contract are supported; this is
not a general JSON Schema implementation. Existing strict JSON/path/hash helpers
are reused. No renderer, network access, checkout, or source mutation.
"""
import hashlib
from pathlib import Path
import re
import subprocess
from runtime.validation.studio import ContractError, load_json, need, path_at, sha, verify_file

BASE = 'research/phase-01.3/'
REQUIRED = {'README.md', 'source-reference.json', 'adapted-sequence.md', 'creative-intent.md',
            'beat-map.json', 'performance-and-storyboard.md', 'production-requirements.md',
            'continuity-and-safety.md', 'experiment-protocol.md', 'requirements-index.json'}
EXTRA = {'EXP-AV01': {'visual-comedy-design.md'}, 'EXP-AV02': {'emotional-performance-design.md'},
         'EXP-AV03': {'world-mechanic-specification.md', 'world-state-transitions.json'}}
TARGET = {'repository': 'https://github.com/khanhtran719/papercraft-studio',
          'channel': 'kids-animation (CANDIDATE)', 'format': 'kids-story (CANDIDATE)',
          'audience': 'User brief: 5–7; understands everyday English; unvalidated'}


def validate_schema(value, schema, at='$'):
    """Validate the closed upstream subset, rejecting unsupported schema keywords."""
    supported = {'$schema', '$id', 'title', 'type', 'additionalProperties', 'required',
                 'properties', 'const', 'enum', 'minLength', 'pattern', 'minimum', 'minItems', 'items'}
    need(set(schema) <= supported, 'unsupported schema keyword at ' + at)
    typ = schema.get('type')
    types = {'object': isinstance(value, dict), 'array': isinstance(value, list),
             'string': isinstance(value, str), 'integer': type(value) is int, 'null': value is None}
    need(typ is None or types.get(typ, False), 'schema type at ' + at)
    if 'const' in schema:
        need(value == schema['const'], 'schema const at ' + at)
    if 'enum' in schema:
        need(value in schema['enum'], 'schema enum at ' + at)
    if isinstance(value, dict):
        need(set(schema.get('required', [])) <= set(value), 'schema required at ' + at)
        properties = schema.get('properties', {})
        if schema.get('additionalProperties') is False:
            need(set(value) <= set(properties), 'schema extra fields at ' + at)
        for key in value.keys() & properties.keys():
            validate_schema(value[key], properties[key], at + '.' + key)
    if isinstance(value, list):
        need(len(value) >= schema.get('minItems', 0), 'schema minItems at ' + at)
        for item in value:
            validate_schema(item, schema.get('items', {}), at + '[]')
    if isinstance(value, str):
        need(len(value) >= schema.get('minLength', 0), 'schema minLength at ' + at)
        if 'pattern' in schema:
            need(re.search(schema['pattern'], value) is not None, 'schema pattern at ' + at)
    if 'minimum' in schema:
        need(type(value) is int and value >= schema['minimum'], 'schema minimum at ' + at)


def verify_revision_file(root, commit, row):
    """Both the working bytes and immutable Git blob must match the declared SHA."""
    need(isinstance(commit, str) and re.fullmatch('[0-9a-f]{40}', commit), 'invalid revision')
    verify_file(root, row)
    result = subprocess.run(['git', '-C', str(root), 'show', commit + ':' + row['path']],
                            capture_output=True, check=False)
    need(result.returncode == 0, 'file missing at revision: ' + row['path'])
    need(hashlib.sha256(result.stdout).hexdigest() == row['sha256'], 'revision hash mismatch: ' + row['path'])


def rows_by_path(rows):
    result = {}
    for row in rows:
        need(row['path'] not in result, 'duplicate artifact path: ' + row['path'])
        result[row['path']] = row
    return result


def validate_package(root, package_commit, pin, schema):
    root = Path(root).resolve()
    manifest_row = {'path': pin['manifest_path'], 'sha256': pin['manifest_sha256']}
    verify_revision_file(root, package_commit, manifest_row)
    m = load_json(path_at(root, pin['manifest_path']))
    validate_schema(m, schema)
    experiment = pin['experiment_id']
    need(experiment in EXTRA and m['experiment_id'] == experiment, 'experiment mismatch')
    need(m['package_id'] == experiment + '-HANDOFF-' + pin['adaptation_revision'], 'package identity')
    need(m['source']['commit'] == pin['source_commit'], 'source commit mismatch')
    need(m['source']['repository'] == 'https://github.com/khanhtran719/kids-animation-lab', 'source repository')
    need(m['adaptation']['revision'] == pin['adaptation_revision'], 'adaptation revision mismatch')
    need(m['creative_invariants'] == pin['creative_invariants'], 'creative invariants mismatch')
    need(all(m['target_production_profile'].get(k) == v for k, v in TARGET.items()), 'target profile mismatch')
    folder = BASE + 'probes/' + experiment + '/'
    need(pin['manifest_path'] == folder + 'handoff-manifest.json', 'manifest location mismatch')
    artifacts = rows_by_path(m['artifacts'])
    required = {folder + name for name in REQUIRED | EXTRA[experiment]}
    need(required <= artifacts.keys(), 'required artifacts missing')
    need(all(p.startswith(folder) for p in artifacts), 'artifact outside package')
    actual_files = {str(p.relative_to(root)) for p in path_at(root, folder).iterdir()
                    if p.name != 'handoff-manifest.json'}
    need(actual_files == artifacts.keys(), 'package artifact inventory mismatch')
    shared = rows_by_path(m['shared_artifacts'])
    need({BASE + name for name in ['handoff-contract.schema.json', 'handoff-contract-v0.1.md',
          'audiovisual-review-rubric.md', 'production-feedback-contract.md',
          'papercraft-capability-audit.md', 'phase-01.3.2-production-brief.md',
          'experiment-portfolio.md']} <= shared.keys(), 'required shared artifacts missing')
    for row in [*artifacts.values(), *shared.values()]:
        verify_revision_file(root, package_commit, row)
    for key in ['adaptation', 'performance_requirements', 'continuity_requirements',
                'safety_requirements', 'acceptance_criteria']:
        row = m[key]
        need(artifacts.get(row['path']) == {'path': row['path'], 'sha256': row['sha256']}, key + ' not bound to artifacts')
    verify_revision_file(root, pin['source_commit'], m['source'])
    ref = load_json(path_at(root, folder + 'source-reference.json'))
    for key in ['repository', 'commit', 'path', 'sha256', 'revision']:
        need(ref.get('source_' + key) == m['source'][key], 'source reference conflict: ' + key)
    need(ref.get('story_id') == m['source']['story_id'] and ref.get('experiment_id') == experiment, 'source reference identity')
    need(ref.get('adaptation_revision') == pin['adaptation_revision'], 'source reference adaptation revision')
    b = load_json(path_at(root, folder + 'beat-map.json'))
    need(b.get('adaptation_revision') == pin['adaptation_revision'], 'beat adaptation revision mismatch')
    need(b.get('source_sha256') == m['source']['sha256'], 'beat source hash mismatch')
    need(b.get('sequence_id') == experiment + '-SEQ01', 'sequence identity mismatch')
    need(b.get('sequence_scope') == ref.get('sequence_scope') == m['sequence_scope'], 'sequence scope conflict')
    need(isinstance(b.get('beats'), list) and all(isinstance(x, dict) for x in b['beats']), 'beats required')
    ids = [x.get('beat_id') for x in b['beats']]
    need(ids == pin['beat_ids'] and len(ids) == len(set(ids)), 'required ordered beat IDs mismatch')
    need(all(type(x.get('proposed_seconds')) is int and x['proposed_seconds'] > 0 for x in b['beats']), 'beat estimate invalid')
    need(sum(x['proposed_seconds'] for x in b['beats']) == b.get('target_seconds') == m['estimated_seconds'], 'estimated duration conflict')
    source_text = path_at(root, m['source']['path']).read_text(encoding='utf-8')
    for beat in b['beats']:
        paragraphs = beat.get('source_paragraphs')
        need(isinstance(paragraphs, list) and bool(paragraphs), 'beat source paragraphs missing')
        need(all(isinstance(p, str) and '**' + p + '**' in source_text for p in paragraphs), 'beat source locator missing')
    index = load_json(path_at(root, folder + 'requirements-index.json'))
    need(isinstance(index.get('required_cast'), list) and bool(index['required_cast']), 'required cast missing')
    need([d.get('id') for d in index.get('demands', [])] == [f'D{i:02d}' for i in range(1,6)], 'required demand IDs missing')
    need(index.get('safety_ids') == ['S1', 'S2', 'S3'], 'safety IDs missing')
    if experiment == 'EXP-AV03':
        world = load_json(path_at(root, folder + 'world-state-transitions.json'))
        need(world.get('initial') in world.get('states', []), 'world initial state missing')
        for event in world.get('transitions', []):
            need(event.get('beat') in ids and event.get('from_state') in world['states'] and event.get('to_state') in world['states'], 'world transition reference')
        need(bool(world.get('transitions')) and bool(world.get('invariants')), 'world mechanics missing')
    return {'experiment_id': experiment, 'package_commit': package_commit, 'manifest_sha256': pin['manifest_sha256'],
            'source': m['source'], 'adaptation': m['adaptation'], 'beat_ids': ids,
            'creative_invariants': m['creative_invariants'], 'target_production_profile_historical': m['target_production_profile'],
            'approval_status': m['approval_status'], 'files_checked': len(artifacts) + len(shared) + 2,
            'integrity': 'PASS', 'production_authorized': False,
            'limit': 'Read-only intake; no semantic performance, rights, audience or production approval.'}


def validate_intake(root, binding, profile_path=None):
    need(binding.get('schema_version') == 1, 'unsupported intake binding')
    pins = binding.get('packages')
    need(isinstance(pins, list) and len(pins) == 3
         and all(isinstance(p, dict) for p in pins)
         and {p.get('experiment_id') for p in pins} == set(EXTRA),
         'phase intake requires three unique packages EXP-AV01/02/03')
    commit = binding['package_commit']
    for key in ['schema', 'delivery_manifest', 'source_freeze']:
        verify_revision_file(root, commit, binding[key])
    schema = load_json(path_at(root, binding['schema']['path']))
    delivery = load_json(path_at(root, binding['delivery_manifest']['path']))
    for row in rows_by_path(delivery['files']).values():
        verify_revision_file(root, commit, row)
    packages = [validate_package(root, commit, pin, schema) for pin in binding['packages']]
    freeze = load_json(path_at(root, binding['source_freeze']['path']))
    for result in packages:
        frozen = [s for s in freeze['sources'] if s['experiment_id'] == result['experiment_id']]
        need(len(frozen) == 1, 'source freeze experiment mismatch')
        for key in ['commit', 'path', 'sha256', 'repository', 'revision']:
            need(frozen[0]['source_' + key] == result['source'][key], 'source freeze binding mismatch')
    report = {'status': 'PASS', 'package_commit': commit, 'delivery_files_checked': len(delivery['files']),
              'packages': packages, 'production_authorized': False, 'human_acceptance': 'PENDING'}
    if profile_path is not None:
        from runtime.profiles.resolver import load_snapshot
        p = load_snapshot(profile_path);v = p['values']
        need(v['identity']['channel_id'] == 'kids-animation' and v['identity']['format_id'] == 'kids-story', 'local profile identity mismatch')
        need(v['audience']['min_age'] == 5 and v['audience']['max_age'] == 7 and v['language'] == 'en', 'local profile audience mismatch')
        need(p['status'] == 'CANDIDATE', 'local research profile must remain CANDIDATE')
        report['local_profile'] = {'sha256': p['sha256'], 'file_sha256': sha(profile_path), 'status': p['status'], 'audience': v['audience'], 'resolution': 'RESOLVED', 'approval': 'NOT_AUTHORIZED_FOR_PRODUCTION'}
    return report
