"""Compatibility entrypoint; current pilot uses the user-selected reference voice.
No legacy Linh WAV is reused by filename. Network is opt-in via --synthesize.
"""
import sys
from voice_reference import main
if __name__ == '__main__':
    if '--voice' in sys.argv:
        sys.argv.remove('--voice')
    main()
