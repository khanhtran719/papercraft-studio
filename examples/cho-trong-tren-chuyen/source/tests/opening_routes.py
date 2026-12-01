"""Capture limits are job specific; old deliverables keep their contract."""
import importlib.util
from pathlib import Path
p=Path(__file__).resolve().parents[1]
s=importlib.util.spec_from_file_location('server',p/'tools/serve.py')
m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
assert m.destination('/capture/opening/2000.png').name=='2000.png'
assert m.destination('/capture/opening-stills/0015.png').name=='0015.png'
assert m.destination('/capture/motion/0899.png').name=='0899.png'
for path in ['/capture/assets/0900.png','/capture/opening/7200.png','/capture/opening-stills/0100.png','/capture/unknown/0000.png','/capture/opening/../0000.png','/capture/opening/code.py']:
    try:m.destination(path)
    except ValueError:continue
    raise AssertionError(path)
print('PASS opening capture limits and invalid paths')
