"""Closed deterministic profile resolution; no renderer/provider side effects."""
import copy
import hashlib
import json
import math
from pathlib import Path
import re

SCHEMA_PATH = Path(__file__).resolve().parents[2] / 'profiles/schemas/creative-profile.json'
SCHEMA = json.loads(SCHEMA_PATH.read_text())
FIELDS = SCHEMA['fields']
KINDS = ['studio','channel','format','series','film','scene']
ENVELOPE = {'schema_version','kind','id','version','channel_id','status','provenance','values','overrides','locks'}

class ProfileError(ValueError):
    pass

def require(condition, message):
    if not condition:
        raise ProfileError(message)

def canonical(value):
    try:
        return json.dumps(value, sort_keys=True, ensure_ascii=False, separators=(',',':'), allow_nan=False).encode()
    except (TypeError, ValueError) as exc:
        raise ProfileError('profile must contain finite JSON data') from exc

def digest(value):
    return hashlib.sha256(canonical(value)).hexdigest()

def beneath(path, prefix):
    return path == prefix or path.startswith(prefix + '.')

def flatten(value, prefix=''):
    require(isinstance(value, dict) and bool(value), 'nonempty profile object required: '+prefix)
    result = {}
    for key, item in value.items():
        require(isinstance(key,str) and key and '.' not in key, 'invalid field key')
        path = prefix+'.'+key if prefix else key
        if isinstance(item,dict):
            result.update(flatten(item,path))
        else:
            result[path] = copy.deepcopy(item)
    return result

def expand(flat):
    result = {}
    for path,value in sorted(flat.items()):
        current = result
        parts = path.split('.')
        for key in parts[:-1]:
            current = current.setdefault(key,{})
        current[parts[-1]] = copy.deepcopy(value)
    return result

def validate_value(path, value):
    require(path in FIELDS, 'unknown field: '+path)
    spec = FIELDS[path]; typ = spec['type']
    ok = {'integer': type(value) is int, 'number': type(value) in (float,int),
          'boolean': type(value) is bool, 'string': isinstance(value,str) and bool(value.strip()),
          'nullable-string': value is None or isinstance(value,str) and bool(value.strip()),
          'array': isinstance(value,list), 'hash':isinstance(value,str) and bool(re.fullmatch(r'[0-9a-f]{64}',value))}[typ]
    require(ok, 'invalid type/value: '+path)
    if typ in ('number','integer'):
        require(math.isfinite(value) and value >= spec.get('minimum',-math.inf), 'invalid number: '+path)
    if typ == 'array':
        require(not spec.get('nonempty') or bool(value), 'empty list: '+path)
        for item in value:
            require(isinstance(item,str) and bool(item.strip()), 'invalid list item: '+path)
            if spec['items'] == 'color':
                require(bool(re.fullmatch(r'#[0-9a-fA-F]{6}',item)), 'invalid color: '+path)
        require(len(set(value))==len(value),'duplicate list entry: '+path)
    if 'enum' in spec: require(value in spec['enum'],'invalid enum: '+path)
    if 'const' in spec: require(value == spec['const'],'protected constant: '+path)

def validate_layer(layer):
    require(isinstance(layer,dict) and set(layer)==ENVELOPE,'unknown or missing layer fields')
    require(type(layer['schema_version']) is int and layer['schema_version']==1,'unsupported schema version')
    require(isinstance(layer['kind'],str) and layer['kind'] in KINDS,'unknown layer kind')
    require(isinstance(layer['id'],str) and bool(re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9_-]*',layer['id'])),'invalid profile id')
    require(isinstance(layer['version'],str) and bool(re.fullmatch(r'(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)',layer['version'])),'invalid profile version')
    require(layer['status'] in ('DRAFT','CANDIDATE','APPROVED'),'invalid profile status')
    p = layer['provenance']
    require(isinstance(p,dict) and set(p)=={'source','sha256'} and isinstance(p['source'],str) and bool(p['source'].strip()),'provenance required')
    require(isinstance(p['sha256'],str) and bool(re.fullmatch(r'[0-9a-f]{64}',p['sha256'])),'invalid provenance hash')
    for field in ('overrides','locks'):
        entries = layer[field]
        require(isinstance(entries,list) and all(isinstance(x,str) for x in entries),'invalid '+field)
        require(len(entries)==len(set(entries)),'duplicate '+field)
        require(all(any(beneath(p,x) for p in FIELDS) for x in entries),'unknown '+field+' path')
    flat = flatten(layer['values'])
    for path,value in flat.items(): validate_value(path,value)
    canonical(layer)
    return flat

def resolve(layers):
    require(isinstance(layers,list) and bool(layers),'explicit profile layers required')
    flats = [validate_layer(x) for x in layers]
    kinds = [x['kind'] for x in layers]
    require(kinds in [
        ['studio','channel','format','film'],['studio','channel','format','film','scene'],
        ['studio','channel','format','series','film'],['studio','channel','format','series','film','scene']],
        'profile hierarchy requires studio, channel, format, optional series, film, optional scene')
    channel = layers[1]['id']
    require(layers[0]['channel_id'] is None,'studio cannot own channel identity')
    require(all(x['channel_id']==channel for x in layers[1:]),'cross-channel profile conflict')
    values,origins,locked,records = {},{},{},[]
    for layer,flat in zip(layers,flats):
        kind=layer['kind']; tag=f"{kind}:{layer['id']}@{layer['version']}"
        require(kind!='studio' or all(p.startswith('technical.') for p in flat),'studio must only contain technical values')
        if kind in ('channel','format','series','film'):
            own='identity.'+kind+'_id'
            require(flat.get(own)==layer['id'],'identity must match '+kind+' profile')
        used=set()
        for path,value in flat.items():
            changed = path not in values or value != values[path]
            if changed:
                require(not any(beneath(path,lock) for lock in locked),'locked field: '+path)
                if kind=='scene':
                    require(not any(beneath(path,p) for p in SCHEMA['scene_protected_prefixes']),'scene protected field: '+path)
                if path in values:
                    require(path in layer['overrides'],'explicit override required: '+path)
                    used.add(path)
                values[path]=copy.deepcopy(value);origins[path]=tag
        require(used==set(layer['overrides']),'unused override declaration')
        for lock in layer['locks']:
            require(any(beneath(p,lock) for p in values),'lock has no value: '+lock)
            locked.setdefault(lock,tag)
        for lock in SCHEMA['automatic_locks']:
            if any(beneath(p,lock) for p in values):locked.setdefault(lock,tag)
        records.append({'id':layer['id'],'kind':kind,'version':layer['version'],'sha256':digest(layer),
                        'status':layer['status'],'provenance':copy.deepcopy(layer['provenance'])})
    required={p for p in FIELDS if not any(beneath(p,x) for x in SCHEMA['optional_prefixes'])}
    require(required<=values.keys(),'incomplete effective profile: '+', '.join(sorted(required-values.keys())))
    if 'series' in kinds:
        require(all(p in values for p in FIELDS if p.startswith('series.')),'incomplete series canon')
    else:require(not any(p.startswith('series.') or p=='identity.series_id' for p in values),'series requires series layer')
    low,high,band=(values['audience.'+x] for x in ('min_age','max_age','age_band'))
    require(low<=high,'inverted age range')
    if channel=='kids-animation':require(band!='adult','kids age band required')
    if band!='adult':
        band_low,band_high=map(int,band.split('-'))
        # The exact target interval may span guidance bands. Keep the primary
        # guidance anchored to the youngest target age; never clamp the brief.
        require(2<=low<=high<=10,'age interval outside supported kids ages 2-10')
        require(band_low<=low<=band_high,'age band must contain youngest target age')
    else:require(low>=18,'adult age range must begin at 18 or above')
    status=next((s for s in ('DRAFT','CANDIDATE') if any(x['status']==s for x in layers)),'APPROVED')
    result={'schema_version':1,'resolver_version':'1.1.0','schema_sha256':hashlib.sha256(SCHEMA_PATH.read_bytes()).hexdigest(),
            'status':status,'values':expand(values),'origins':origins,'locks':locked,'layers':records}
    result['sha256']=digest(result)
    return result

def verify_snapshot(snapshot):
    require(isinstance(snapshot,dict),'invalid snapshot')
    data={k:v for k,v in snapshot.items() if k!='sha256'}
    require(snapshot.get('sha256')==digest(data),'effective profile hash mismatch')
    require(snapshot.get('schema_version')==1 and snapshot.get('resolver_version') in ('1.0.0','1.1.0'),'unsupported snapshot version')
    require(snapshot.get('schema_sha256')==hashlib.sha256(SCHEMA_PATH.read_bytes()).hexdigest(),'stale schema hash')

def freeze(snapshot,path):
    verify_snapshot(snapshot)
    with Path(path).open('x',encoding='utf-8') as stream:
        stream.write(json.dumps(snapshot,ensure_ascii=False,sort_keys=True,indent=2,allow_nan=False)+'\n')

def load_snapshot(path):
    result=json.loads(Path(path).read_text());verify_snapshot(result)
    return result

def impact(before,after,dependencies=None):
    verify_snapshot(before);verify_snapshot(after)
    a,b=flatten(before['values']),flatten(after['values'])
    changed=sorted(p for p in a.keys()|b.keys() if (p in a)!=(p in b) or a.get(p)!=b.get(p))
    metadata=any(before[k]!=after[k] for k in ('layers','status','locks','origins','schema_sha256','resolver_version'))
    if metadata:changed.append('@provenance')
    if dependencies is not None:
        require(isinstance(dependencies,list) and bool(dependencies),'nonempty dependency declaration required')
        require(all(isinstance(x,str) and (x=='@provenance' or any(beneath(p,x) for p in FIELDS)) for x in dependencies),'unknown dependency path')
    affected=changed if dependencies is None else [p for p in changed if any(beneath(p,d) for d in dependencies)]
    return {'from_hash':before['sha256'],'to_hash':after['sha256'],'changed':changed,'dependencies':dependencies,
            'affected':affected,'decision':'STALE' if affected else 'REUSE',
            'limit':'REUSE assumes declared dependencies are complete; attach this proof to new evidence.'}
