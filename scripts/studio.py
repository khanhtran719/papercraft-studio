#!/usr/bin/env python3
"""Local studio dossier init/check/resume/impact. Never dispatches agents or render jobs."""
import argparse
import json
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from runtime.validation.studio import initialize, validate, resume, impact, load_json, ContractError


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('command',choices=['init','check','resume','impact'])
    p.add_argument('film',type=Path)
    p.add_argument('--id');p.add_argument('--mode',default='pre-production')
    p.add_argument('--previous',type=Path);p.add_argument('--changed',nargs='+')
    a=p.parse_args()
    try:
        if a.command=='init': out=initialize(a.film,a.id or a.film.name,a.mode)
        else:
            state=load_json(a.film/'production-state.json')
            if a.command=='check': out=validate(state,a.film,load_json(a.previous) if a.previous else None)
            elif a.command=='resume': out=resume(state,a.film)
            else:
                validate(state,a.film);out={'affected':impact(state,a.changed or [])}
        print(json.dumps(out,ensure_ascii=False,indent=2));return 0
    except (ContractError,OSError,KeyError,TypeError,ValueError) as exc:
        print(json.dumps({'status':'BLOCKED','error':str(exc)},ensure_ascii=False),file=sys.stderr);return 2

if __name__=='__main__': sys.exit(main())
