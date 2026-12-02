#!/usr/bin/env python3
"""Resolve explicit channel/format/film profiles; freeze a new snapshot, never overwrite."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import sys
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from runtime.profiles.resolver import ProfileError, resolve, freeze

def load(path):
    data=json.loads(Path(path).read_text())
    provenance=data.get('provenance',{})
    source=ROOT / provenance.get('source','')
    if not source.is_file() or hashlib.sha256(source.read_bytes()).hexdigest()!=provenance.get('sha256'):
        raise ProfileError('missing or stale profile provenance: '+str(path))
    return data

def main(argv=None):
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--channel',required=True);p.add_argument('--format',required=True)
    p.add_argument('--series',type=Path);p.add_argument('--film',type=Path,required=True)
    p.add_argument('--scene',type=Path);p.add_argument('--output',type=Path,required=True)
    a=p.parse_args(argv)
    try:
        if not all(re.fullmatch(r'[a-z0-9][a-z0-9-]*',v) for v in [a.channel,a.format]):
            raise ProfileError('invalid channel/format id')
        channel=ROOT/'profiles/channels'/a.channel/'profile.json'
        format=ROOT/'profiles/formats'/(a.format+'.json')
        if not channel.is_file() or not format.is_file():
            raise ProfileError('unknown channel or format; no fallback')
        paths=[ROOT/'profiles/studio.json',channel,format]
        if a.series:paths.append(a.series)
        paths.append(a.film)
        if a.scene:paths.append(a.scene)
        result=resolve([load(path) for path in paths])
        freeze(result,a.output)
        print(json.dumps({'status':'FROZEN','sha256':result['sha256'],'output':str(a.output)}))
        return 0
    except (ProfileError,OSError,ValueError) as exc:
        print('Profile rejected: '+str(exc),file=sys.stderr);return 1
if __name__=='__main__':sys.exit(main())
