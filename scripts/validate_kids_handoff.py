#!/usr/bin/env python3
"""Read-only validation of pinned Kids Animation Lab handoffs; never launches production."""
import argparse
import json
from pathlib import Path
import sys
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from runtime.validation.studio import ContractError, load_json
from runtime.validation.kids_intake import validate_intake

def main(argv=None):
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--repository',type=Path,required=True)
    parser.add_argument('--binding',type=Path,required=True)
    parser.add_argument('--profile',type=Path)
    args=parser.parse_args(argv)
    try:
        result=validate_intake(args.repository,load_json(args.binding),args.profile)
    except (ContractError,OSError,ValueError,KeyError,TypeError) as exc:
        print(json.dumps({'status':'HOLD','error':str(exc),'production_authorized':False},ensure_ascii=False));return 1
    print(json.dumps(result,ensure_ascii=False,indent=2));return 0

if __name__=='__main__':sys.exit(main())
