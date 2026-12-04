"""Byte-bounded local still review derivatives. Never renders scenes or writes film state."""
import base64
import json
import math
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

from runtime.validation.studio import ContractError, need, path_at, sha, verify_file

CAP = 2_000_000
MAX_JSON = 256_000
MAX_FILE = 32_000_000
MAX_PIXELS = 16_000_000
ROLES = {'source', 'profile', 'classification', 'authority', 'layout', 'renderer'}


def safe_path(root, relative):
    need(isinstance(relative, str) and 0 < len(relative) <= 512, 'invalid path')
    need(all(re.fullmatch(r'[A-Za-z0-9_.-]+', p) and p not in {'.', '..'}
             for p in relative.split('/')), 'noncanonical path')
    return path_at(root, relative)


def identifier(value):
    need(isinstance(value, str) and re.fullmatch(r'[a-z0-9][a-z0-9-]{0,63}', value), 'unsafe id')
    return value


def bounded_json(path):
    need(path.stat().st_size <= MAX_JSON, 'JSON exceeds metadata limit')
    raw = path.read_bytes()
    need(b'data:image/' not in raw and b';base64,' not in raw, 'inline media forbidden')
    def unique(pairs):
        result = {}
        for key, value in pairs:
            need(key not in result, 'duplicate JSON key')
            result[key] = value
        return result
    return json.loads(raw, object_pairs_hook=unique,
                      parse_constant=lambda _: (_ for _ in ()).throw(ContractError('nonfinite JSON')))


def checked_ref(root, ref):
    need(isinstance(ref, dict), 'file reference required')
    p = safe_path(root, ref['path'])
    need(p.is_file() and p.stat().st_size <= MAX_FILE, 'missing/oversize file')
    verify_file(root, ref)
    return p


def media_stats(path):
    """Measure actual encoding, in chunks divisible by three; never emit encoded data."""
    need(path.stat().st_size <= MAX_FILE, 'media too large')
    raw_bytes = encoded_bytes = 0
    with path.open('rb') as stream:
        for chunk in iter(lambda: stream.read(196608), b''):
            raw_bytes += len(chunk)
            encoded_bytes += len(base64.b64encode(chunk))
    return dict(file_bytes=raw_bytes, encoded_bytes=encoded_bytes)


def account(root, occurrences, cap=CAP):
    need(type(cap) is int and 0 <= cap <= CAP, 'invalid encoded byte cap')
    need(isinstance(occurrences, list) and len(occurrences) <= 64, 'too many media occurrences')
    total = dict(file_bytes=0, encoded_bytes=0)
    for ref in occurrences:
        stats = media_stats(checked_ref(root, ref))
        for key in total:
            total[key] += stats[key]
        need(total['encoded_bytes'] <= cap, 'packet encoded media exceeds cap')
    return dict(**total, cap_encoded_bytes=cap, margin_encoded_bytes=cap-total['encoded_bytes'],
                occurrences=len(occurrences), transport_bytes='NOT_MEASURED')


def run(argv):
    try:
        return subprocess.run(argv, check=True, capture_output=True, timeout=30).stdout
    except (OSError, subprocess.SubprocessError) as exc:
        raise ContractError('local imaging command failed; no packet published') from exc


def image_size(path):
    need(path.suffix.lower() in {'.png', '.jpg', '.jpeg'}, 'unsupported still format')
    info = json.loads(run(['ffprobe', '-v', 'error', '-protocol_whitelist', 'file',
                           '-show_entries', 'stream=width,height,codec_name', '-of', 'json', str(path)]))
    streams = info.get('streams', [])
    need(len(streams) == 1 and streams[0]['codec_name'] in {'png', 'mjpeg'}, 'not a PNG/JPEG still')
    size = [streams[0]['width'], streams[0]['height']]
    need(all(type(n) is int and 0 < n <= 8192 for n in size)
         and math.prod(size) <= MAX_PIXELS, 'image dimensions exceed limits')
    return size


def validate_spec(root, spec_ref):
    spec = bounded_json(checked_ref(root, spec_ref))
    expected = {'schema_version','packet_id','output_revision','film_root','film_id','revision','scope',
                'state','references','capture','originals','items','previous_media',
                'cap_encoded_bytes','coverage','limits'}
    need(set(spec) == expected and type(spec['schema_version']) is int
         and spec['schema_version'] == 1, 'review spec fields/version')
    identifier(spec['packet_id']); identifier(spec['film_id'])
    for ref in [spec['state'], spec['capture']] + spec['previous_media']:
        need(isinstance(ref, dict) and set(ref) == {'path','sha256'}, 'plain file reference fields')
    need(type(spec['output_revision']) is int and spec['output_revision'] > 0, 'output revision')
    film = safe_path(root, spec['film_root'])
    state_path = checked_ref(root, spec['state'])
    need(state_path == film/'production-state.json', 'state outside selected film')
    state = bounded_json(state_path)
    need(type(spec['revision']) is int and spec['revision'] == state['revision']
         and spec['film_id'] == state['film_id']
         and spec['scope'] == state.get('production_scope', 'full-film'), 'film/scope/revision mismatch')
    need(isinstance(spec['coverage'], str) and 0 < len(spec['coverage']) <= 2000
         and isinstance(spec['limits'], list) and spec['limits']
         and all(isinstance(x, str) and 0 < len(x) <= 2000 for x in spec['limits']), 'coverage/limits missing')
    capture = bounded_json(checked_ref(root, spec['capture']))
    inputs = capture['inputs']
    need(isinstance(inputs, dict) and 0 < len(inputs) <= 256, 'capture input manifest missing')
    for path, digest in inputs.items():
        checked_ref(root, dict(path=path, sha256=digest))
    refs = spec['references']
    need(isinstance(refs, list) and 6 <= len(refs) <= 32
         and {r['role'] for r in refs} == ROLES, 'required source/profile/classification/authority/layout/renderer refs')
    seen = set()
    for ref in refs:
        need(set(ref) == {'id','role','path','sha256'}, 'reference fields')
        identifier(ref['id']); need(ref['id'] not in seen, 'duplicate reference id'); seen.add(ref['id'])
        path = checked_ref(root, ref)
        if ref['role'] in {'source','profile','classification','authority'}:
            kind = {'source':'source', 'profile':'profile', 'classification':'source_classification',
                    'authority':'authorization'}[ref['role']]
            matches = [a for a in state['artifacts'] if a['id'] == ref['id'] and a['kind'] == kind
                       and film/a['path'] == path and a['sha256'] == ref['sha256']
                       and a['status'] in {'READY','FROZEN'}]
            need(len(matches) == 1, 'reference not bound to current state')
            if ref['role'] == 'source':
                need(ref['id'] == state['source_id'], 'wrong source id')
        else:
            need(inputs.get(ref['path']) == ref['sha256'], 'layout/renderer not bound to capture')
    need(all(sum(r['role'] == role for r in refs) == 1
             for role in ['source','profile','classification','authority']), 'ambiguous state refs')
    originals = []
    need(isinstance(spec['originals'], list) and 1 <= len(spec['originals']) <= 4, 'one to four originals required')
    ids = set()
    for original in spec['originals']:
        need(set(original) == {'id','path','sha256','view'}, 'original fields')
        identifier(original['id']); need(original['id'] not in ids, 'duplicate original id'); ids.add(original['id'])
        identifier(original['view'])
        path = checked_ref(root, original)
        frames = [f for f in capture['frames'] if f.get('view') == original['view']]
        need(len(frames) == 1, 'missing/ambiguous capture view')
        frame = frames[0]
        # Legacy capture receipts have absolute local paths. They are evidence, never open targets.
        capture_path = Path(frame['file'])
        need((frame['file'] == original['path'] or (capture_path.is_absolute() and capture_path.resolve() == path))
             and frame['sha256'] == original['sha256'], 'original/capture mismatch')
        camera = frame.get('camera')
        need(isinstance(camera, dict) and set(camera) == {'pos','target','fov'}, 'camera fields')
        for key in ['pos','target']:
            need(isinstance(camera[key], list) and len(camera[key]) == 3
                 and all(type(n) in {int,float} and math.isfinite(n) for n in camera[key]), 'camera vector')
        need(type(camera['fov']) in {int,float} and 0 < camera['fov'] < 180
             and isinstance(frame.get('lighting'), str) and 0 < len(frame['lighting']) <= 1000, 'camera/lighting missing')
        need('frame' not in frame or (type(frame['frame']) is int and frame['frame'] >= 0), 'frame number')
        need('storyTime' not in frame or (isinstance(frame['storyTime'], str) and len(frame['storyTime']) <= 128), 'story time')
        size = image_size(path)
        need(size == capture['resolution'], 'capture dimensions mismatch')
        originals.append(dict(**original, **media_stats(path), size=size, camera=frame['camera'],
                              lighting=frame['lighting'], frame=frame.get('frame', 'NOT_RECORDED'),
                              story_time=frame.get('storyTime', 'NOT_RECORDED')))
    items = spec['items']; need(isinstance(items, list) and 1 <= len(items) <= 12, 'one to twelve media items required')
    item_ids = set()
    for item in items:
        identifier(item['id']); need(item['id'] not in item_ids, 'duplicate item id'); item_ids.add(item['id'])
        kind = item['kind']
        if kind == 'sheet':
            need(set(item) <= {'id','kind','original_ids','size'} and isinstance(item.get('original_ids'), list) and item['original_ids']
                 and len(item['original_ids']) <= 4 and all(i in ids for i in item['original_ids']), 'sheet references')
            size = item.get('size', [1280,720])
        else:
            need(kind in {'crop','original'} and item.get('original_id') in ids, 'unknown media kind/reference')
            original = next(o for o in originals if o['id'] == item['original_id'])
            size = item.get('size', original['size'])
            if kind == 'crop':
                need(set(item) == {'id','kind','original_id','rect','size','question'}, 'crop fields')
                rect = item['rect']
                need(isinstance(rect, list) and len(rect) == 4 and all(type(n) is int for n in rect), 'crop integer coordinates')
                x,y,w,h = rect
                need(x >= 0 and y >= 0 and w > 0 and h > 0 and x+w <= original['size'][0]
                     and y+h <= original['size'][1], 'crop outside original')
                need(isinstance(item['question'], str) and 0 < len(item['question']) <= 1000, 'targeted crop question missing')
            else:
                need(set(item) == {'id','kind','original_id'}, 'original selection fields')
        if kind != 'original':
            need(isinstance(size, list) and len(size) == 2 and all(type(n) is int and 0 < n <= 1280 for n in size)
                 and math.prod(size) <= 1280*720, 'derivative dimensions exceed limit')
    account(root, spec['previous_media'], spec['cap_encoded_bytes'])
    # Snapshot is descriptive: source approval/authority/gates are never inferred or upgraded.
    context = {k: state.get(k, 'NOT_RECORDED') for k in
               ['film_id','revision','stage','mode','production_scope','source_approval','gates']}
    return spec, originals, context


def encode(root, originals, item, target):
    by_id = {o['id']:o for o in originals}
    cmd = ['ffmpeg','-v','error','-nostdin','-n','-filter_complex_threads','1','-filter_threads','1']
    if item['kind'] == 'sheet':
        ids = item['original_ids']; width,height = item.get('size', [1280,720])
        cols = min(2, len(ids)); rows = math.ceil(len(ids)/cols)
        cw,ch = width//cols, height//rows
        need(cw > 0 and ch > 0, 'sheet cell empty')
        filters = []
        for i, original_id in enumerate(ids):
            cmd += ['-protocol_whitelist','file','-i',str(safe_path(root,by_id[original_id]['path']))]
            filters.append(f'[{i}:v]scale={cw}:{ch}:force_original_aspect_ratio=decrease:flags=lanczos,pad={cw}:{ch}:(ow-iw)/2:(oh-ih)/2:color=0x202628,setsar=1[v{i}]')
        if len(ids) == 1:
            filters.append(f'[v0]pad={width}:{height}:0:0:color=0x202628[out]')
        else:
            layout = '|'.join(f'{i%cols*cw}_{i//cols*ch}' for i in range(len(ids)))
            filters.append(''.join(f'[v{i}]' for i in range(len(ids)))+
                           f'xstack=inputs={len(ids)}:layout={layout}:fill=0x202628,pad={width}:{height}:0:0:color=0x202628[out]')
        cmd += ['-filter_complex',';'.join(filters),'-map','[out]']
    else:
        original = by_id[item['original_id']]; x,y,w,h = item['rect']; width,height = item['size']
        cmd += ['-protocol_whitelist','file','-i',str(safe_path(root,original['path'])),
                '-vf',f'crop={w}:{h}:{x}:{y}:exact=1,scale={width}:{height}:flags=lanczos,setsar=1']
    cmd += ['-frames:v','1','-map_metadata','-1','-threads','1']
    if item['kind'] == 'sheet':
        cmd += ['-pix_fmt','yuvj444p','-c:v','mjpeg','-q:v','4']
    else:
        cmd += ['-pix_fmt','rgb24','-c:v','png']
    cmd += [str(target)]
    run(cmd)


def build_pack(root, spec_path, output_path):
    root = Path(root).resolve(); out = safe_path(root, output_path)
    need(not out.exists() and out.parent.is_dir(), 'output exists or parent missing')
    spec_file = safe_path(root, spec_path); spec_ref = dict(path=spec_path, sha256=sha(spec_file))
    spec, originals, context = validate_spec(root, spec_ref)
    need(all(not safe_path(root,o['path']).is_relative_to(out) for o in originals), 'output overlaps original')
    media = []
    with tempfile.TemporaryDirectory(prefix='.review-pack-', dir=out.parent) as temp:
        temp = Path(temp)
        for item in spec['items']:
            if item['kind'] == 'original':
                original = next(o for o in originals if o['id'] == item['original_id'])
                path = safe_path(root, original['path'])
                relative = original['path']
            else:
                suffix = '.jpg' if item['kind'] == 'sheet' else '.png'
                path = temp/(item['id']+suffix); encode(root, originals, item, path)
                relative = output_path+'/'+path.name
            media.append(dict(id=item['id'], kind=item['kind'], recipe=item, path=relative,
                              sha256=sha(path), size=image_size(path), **media_stats(path)))
        # Count temporary outputs together with every earlier occurrence, before publication.
        budget = account(root, spec['previous_media'], spec['cap_encoded_bytes'])
        for m in media:
            budget['file_bytes'] += m['file_bytes']; budget['encoded_bytes'] += m['encoded_bytes']
        budget['occurrences'] += len(media)
        budget['margin_encoded_bytes'] = spec['cap_encoded_bytes'] - budget['encoded_bytes']
        need(budget['margin_encoded_bytes'] >= 0, 'packet encoded media exceeds cap')
        need(validate_spec(root, spec_ref) == (spec, originals, context), 'inputs changed during derivation')
        index = dict(schema_version=1, packet_id=spec['packet_id'], output_revision=spec['output_revision'],
                     spec=spec_ref, state=spec['state'], context=context, references=spec['references'],
                     capture=spec['capture'], originals=originals, media=media,
                     previous_media=spec['previous_media'], budget=budget, coverage=spec['coverage'],
                     limits=spec['limits'], imaging=dict(tool='ffmpeg', version=run(['ffmpeg','-version']).decode().splitlines()[0],
                                                        encoding='Sheet: JPEG q4 4:4:4; crop: PNG RGB24; single thread, metadata removed'),
                     acceptance='NOT_GRANTED', review_status='NOT_VERIFIED')
        data = json.dumps(index, ensure_ascii=False, allow_nan=False, indent=2).encode()+b'\n'
        need(len(data) <= MAX_JSON, 'index too large')
        # Exclusive output revision. On interruption, a directory without a verified index is incomplete.
        try:
            out.mkdir()
        except FileExistsError as exc:
            raise ContractError('output exists') from exc
        for p in temp.iterdir():
            shutil.move(str(p), out/p.name)
        (out/'index.json').write_bytes(data)
    ref = dict(path=output_path+'/index.json', sha256=sha(out/'index.json'))
    return dict(index=ref, budget=budget, status='BUILT', review_status='NOT_VERIFIED')


def check_pack(root, index_ref):
    root = Path(root).resolve()
    index = bounded_json(checked_ref(root, index_ref))
    need(set(index) == {'schema_version','packet_id','output_revision','spec','state','context','references',
                        'capture','originals','media','previous_media','budget','coverage','limits','imaging',
                        'acceptance','review_status'} and index['schema_version'] == 1
         and index['acceptance'] == 'NOT_GRANTED' and index['review_status'] == 'NOT_VERIFIED', 'index fields/status')
    spec, originals, context = validate_spec(root, index['spec'])
    need(index['originals'] == originals and index['context'] == context
         and index['state'] == spec['state'] and index['capture'] == spec['capture']
         and index['references'] == spec['references'] and index['previous_media'] == spec['previous_media']
         and index['coverage'] == spec['coverage'] and index['limits'] == spec['limits']
         and index['packet_id'] == spec['packet_id'] and index['output_revision'] == spec['output_revision'], 'index bindings mismatch')
    need([m['recipe'] for m in index['media']] == spec['items'], 'index media recipes mismatch')
    for m in index['media']:
        need(set(m) == {'id','kind','recipe','path','sha256','size','file_bytes','encoded_bytes'}, 'media fields')
        item = m['recipe']
        need(m['id'] == item['id'] and m['kind'] == item['kind'], 'media identity mismatch')
        if item['kind'] == 'original':
            original = next(o for o in originals if o['id'] == item['original_id'])
            need(m['path'] == original['path'] and m['sha256'] == original['sha256'], 'original binding mismatch')
            size = original['size']
        else:
            suffix = '.jpg' if item['kind'] == 'sheet' else '.png'
            need(m['path'] == str(Path(index_ref['path']).parent/(item['id']+suffix)), 'derivative path binding mismatch')
            size = item.get('size', [1280,720])
        need(m['size'] == size, 'recipe dimensions mismatch')
        path = checked_ref(root, m); stats = media_stats(path)
        need(m['size'] == image_size(path) and all(m[k] == v for k,v in stats.items()), 'derivative metadata mismatch')
    budget = account(root, index['previous_media']+index['media'], spec['cap_encoded_bytes'])
    need(budget == index['budget'], 'budget accounting mismatch')
    return dict(status='PASS', claim='exact hashes and local encoded-byte budget only', index=index_ref,
                budget=budget, review_status='NOT_VERIFIED', acceptance='NOT_GRANTED')
