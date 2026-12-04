#!/usr/bin/env python3
"""Local studio state, bounded handoff and director CAS. Never dispatches/render jobs."""
import argparse
import json
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from runtime.validation.studio import initialize, validate, resume, impact, load_json, ContractError
from runtime.validation.state_io import inspect_state, handoff, reconcile_plan, commit_state, compact


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('command',choices=['init','check','resume','impact','inspect','handoff','reconcile-plan','commit'])
    p.add_argument('film',type=Path)
    p.add_argument('--id');p.add_argument('--mode',default='pre-production')
    p.add_argument('--previous',type=Path);p.add_argument('--changed',nargs='+')
    p.add_argument('--candidate',action='append',default=[],help='Explicit film-relative output paths; inspect only')
    p.add_argument('--observation',type=Path,help='Short-lived process observation; no authority grant')
    p.add_argument('--expected-revision',type=int);p.add_argument('--expected-sha256')
    p.add_argument('--scope');p.add_argument('--tokens',type=int)
    p.add_argument('--encoded-image-bytes',type=int,default=0)
    p.add_argument('--state',type=Path,help='Candidate state for director commit')
    p.add_argument('--actor');p.add_argument('--role')
    a=p.parse_args()
    try:
        observation=load_json(a.observation) if a.observation else None
        options=dict(candidates=a.candidate,observation=observation,
                     expected_revision=a.expected_revision,expected_scope=a.scope)
        if a.command=='init': out=initialize(a.film,a.id or a.film.name,a.mode)
        elif a.command=='inspect': out=compact(inspect_state(a.film,**options)[0])
        elif a.command in {'handoff','reconcile-plan'}:
            fn=handoff if a.command=='handoff' else reconcile_plan
            out=fn(a.film,tokens=a.tokens,encoded_image_bytes=a.encoded_image_bytes,**options)
        elif a.command=='commit':
            if a.state is None or a.expected_revision is None or not a.expected_sha256:
                raise ContractError('commit requires --state, --expected-revision and --expected-sha256')
            out=commit_state(a.film,load_json(a.state),expected_revision=a.expected_revision,
                             expected_sha256=a.expected_sha256,actor=a.actor,role=a.role,observation=observation)
        else:
            state=load_json(a.film/'production-state.json')
            if a.command=='check': out=validate(state,a.film,load_json(a.previous) if a.previous else None)
            elif a.command=='resume': out=resume(state,a.film)
            else:
                validate(state,a.film);out={'affected':impact(state,a.changed or [])}
        print(json.dumps(out,ensure_ascii=False,separators=(',',':')));return 0
    except (ContractError,OSError,KeyError,TypeError,ValueError) as exc:
        print(json.dumps({'status':'BLOCKED','error':str(exc)},ensure_ascii=False),file=sys.stderr);return 2

if __name__=='__main__': sys.exit(main())
