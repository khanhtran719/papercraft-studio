"""Film-local authoring: exact source slices and explicit voice casting, no network."""
from pathlib import Path
import hashlib
import json
import re
import sys

ROOT = Path(__file__).resolve().parents[3]
HERE = Path(__file__).resolve().parent
FILM = HERE.parent
sys.path.insert(0, str(ROOT))
from scripts.lucylab_voice import split_sentences, make_plan

VOICES = {'narrator': 'vobfq29MDccJJPpsVLHZxV',
          'minh': 'ijtrbdnpVgXpMzzpCKoHP6',
          'an': 'ijtrbdnpVgXpMzzpCKoHP6',
          'thao': '13XKAmoPoM6BFrdowEYaAC'}
QUOTED_SPEAKERS = {'u020': 'thao', 'u025': 'minh', 'u029': 'thao',
                   'u031': 'minh', 'u032': 'thao', 'u045': 'thao',
                   'u066': 'an', 'u071': 'minh'}

def load(path):
    return json.loads(Path(path).read_text())

def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()

def save(path, value):
    """Authoring outputs may be regenerated only while no measured timeline exists."""
    Path(path).write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n')

def build():
    text = (FILM / 'source.txt').read_text()
    lines = text.splitlines(keepends=True)
    starts = [0]
    for line in lines:
        starts.append(starts[-1] + len(line))
    units = load(FILM / 'source-units.json')
    cues, dispositions = [], []
    for u in units:
        begin = starts[u['line_start'] - 1]
        body = ''.join(lines[u['line_start'] - 1:u['line_end']]).rstrip('\r\n')
        if body != u['text'].rstrip('\r\n'):
            raise ValueError('source unit changed: ' + u['id'])
        if u['kind'] == 'heading':
            dispositions.append(dict(source_unit_id=u['id'], disposition='visual-only',
                reason='Tên phim/chương hiện trên hình trong cảnh mở đầu; không thêm title hold.', text=body))
            continue
        # The only text edit removes Markdown emphasis around the fiction framing.
        if u['kind'] == 'framing' and body.startswith('*') and body.endswith('*'):
            begin += 1
            body = body[1:-1]
        spans = []
        cursor = 0
        for match in re.finditer('“[^”]+”', body):
            speaker = QUOTED_SPEAKERS.get(u['id'])
            if not speaker:
                raise ValueError('Uncast direct speech: ' + u['id'])
            if match.start() > cursor:
                spans.append((cursor, match.start(), 'narrator'))
            spans.append((match.start(), match.end(), speaker))
            cursor = match.end()
        if cursor < len(body):
            spans.append((cursor, len(body), 'narrator'))
        unit_rows = []
        for left, right, speaker in spans:
            for sentence in split_sentences(body[left:right]):
                start = begin + left + sentence['start']
                end = begin + left + sentence['end']
                row = dict(id=f'f014-c{len(cues)+len(unit_rows)+1:04}',
                    source_unit_ids=[u['id']], source_start=start, source_end=end,
                    text=text[start:end], speaker=speaker,
                    kind='narration' if speaker == 'narrator' else 'dialogue',
                    voice_id=VOICES[speaker], speed=1, desired_pause_seconds=.26,
                    timing_status='UNMEASURED')
                row['key'] = make_plan(row['text'], voice_id=row['voice_id'], limit=1000)['cues'][0]['key']
                unit_rows.append(row)
        if unit_rows:
            unit_rows[-1]['desired_pause_seconds'] = .48
        cues.extend(unit_rows)
        dispositions.append(dict(source_unit_id=u['id'], disposition='read', text=body,
                                 reason='Giữ đầy đủ lời kể/thoại; framing bỏ ký hiệu Markdown, giữ nguyên chữ.'))
    data = dict(schema_version=1, film_id='FLAGSHIP-014', scope='full-film',
        source_sha256=sha(FILM/'source.txt'), source_units_sha256=sha(FILM/'source-units.json'),
        source_path='../source.txt', cues=cues, dispositions=dispositions,
        edit_decisions=[dict(unit='u002', edit='Remove surrounding Markdown * only',
                            reason='Formatting marker, not spoken content; original source preserved')])
    validate(data)
    return data

def validate(data):
    text = (FILM/'source.txt').read_text()
    if data['source_sha256'] != sha(FILM/'source.txt'):
        raise ValueError('source changed')
    expected = [d for d in data['dispositions'] if d['disposition'] == 'read']
    originals = load(FILM/'source-units.json')
    if [d['source_unit_id'] for d in expected] != [u['id'] for u in originals if u['kind']!='heading']:
        raise ValueError('read disposition')
    rows = data['cues']
    if len({c['id'] for c in rows}) != len(rows):
        raise ValueError('duplicate cue')
    previous = -1
    for c in rows:
        if not previous <= c['source_start'] < c['source_end']:
            raise ValueError('cue order')
        previous = c['source_end']
        if text[c['source_start']:c['source_end']] != c['text']:
            raise ValueError('source slice')
        if c['voice_id'] != VOICES[c['speaker']]:
            raise ValueError('casting')
        unit = next(u for u in originals if [u['id']]==c['source_unit_ids'])
        offset = text.index(unit['text'])
        in_quote = any(offset+m.start() <= c['source_start'] < offset+m.end()
                       for m in re.finditer('“[^”]+”', unit['text']))
        required_speaker = QUOTED_SPEAKERS[unit['id']] if in_quote else 'narrator'
        if c['speaker'] != required_speaker:
            raise ValueError('direct speech casting')
        if c['kind'] != ('narration' if c['speaker']=='narrator' else 'dialogue'):
            raise ValueError('speaker kind')
    for d in expected:
        spoken = ' '.join(c['text'] for c in rows if c['source_unit_ids']==[d['source_unit_id']])
        if ' '.join(spoken.split()) != ' '.join(d['text'].split()):
            raise ValueError('coverage ' + d['source_unit_id'])
    return {'status':'PASS', 'cues':len(rows), 'read_units':len(expected),
            'visual_units':len(data['dispositions'])-len(expected),
            'roles':{r:sum(c['speaker']==r for c in rows) for r in VOICES}}

if __name__ == '__main__':
    if (HERE/'timeline.json').exists():
        raise SystemExit('Measured timeline exists; create an explicit new revision before authoring changes.')
    data=build()
    save(HERE/'source-map.json', data)
    print(json.dumps(validate(data), ensure_ascii=False))
