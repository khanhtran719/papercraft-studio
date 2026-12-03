from pathlib import Path
import subprocess,sys,hashlib
root=Path(__file__).resolve().parents[3]
m=Path('/Users/trankhanh/Movies/Papercraft/exp-av01-part2-20261203')
paths=[m/'delivery/pilot-a7-a9-r1.mp4',m/'delivery/pilot-a7-a9-sound-r2.mp4']
before=[hashlib.sha256(p.read_bytes()).hexdigest() for p in paths]
r=subprocess.run([sys.executable,str(Path(__file__).with_name('repair.py'))],capture_output=True,text=True)
assert r.returncode!=0 and 'sound revision already launched; no retry' in r.stderr
assert before==[hashlib.sha256(p.read_bytes()).hexdigest() for p in paths]
print('No-overwrite rejection PASS')
