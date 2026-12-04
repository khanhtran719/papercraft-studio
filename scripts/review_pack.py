#!/usr/bin/env python3
"""Build/check a bounded local review packet. Prints metadata only, never inline media."""
import argparse
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from runtime.validation.review_pack import build_pack, check_pack
from runtime.validation.studio import ContractError


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=['build','check'])
    parser.add_argument('root', type=Path)
    parser.add_argument('path', help='Root-relative spec (build) or index (check)')
    parser.add_argument('--output', help='New root-relative output revision directory')
    parser.add_argument('--sha256', help='Pinned index hash required for check')
    args = parser.parse_args()
    try:
        if args.command == 'build':
            if not args.output: raise ContractError('build requires --output')
            result = build_pack(args.root, args.path, args.output)
        else:
            if not args.sha256: raise ContractError('check requires --sha256')
            result = check_pack(args.root, dict(path=args.path, sha256=args.sha256))
        print(json.dumps(result, ensure_ascii=False, separators=(',',':')))
        return 0
    except (ContractError, OSError, ValueError, TypeError, KeyError) as exc:
        # Do not echo untrusted metadata or subprocess logs in the error channel.
        print(json.dumps(dict(status='BLOCKED', error_type=type(exc).__name__,
                              reason='Invalid, stale, unsafe, unavailable or over-budget review packet.')),
              file=sys.stderr)
        return 2


if __name__ == '__main__':
    sys.exit(main())
