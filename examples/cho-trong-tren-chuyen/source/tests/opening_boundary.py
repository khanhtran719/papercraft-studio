"""Exercise the real HTTP denial boundary without writing files."""
from urllib.request import Request,urlopen
from urllib.error import HTTPError
import runpy
from pathlib import Path
runpy.run_path(str(Path(__file__).with_name('opening_routes.py')))
for route,origin,data,expected in [('/capture/opening/0000.png','https://example.com',b'bad',403),('/capture/opening/7200.png','http://127.0.0.1:8766',b'bad',400),('/capture/opening/0000.png','http://127.0.0.1:8766',b'not a png',415)]:
    try:urlopen(Request('http://127.0.0.1:8766'+route,data=data,headers={'Origin':origin}),timeout=5)
    except HTTPError as e:assert e.code==expected,(e.code,expected)
    else:raise AssertionError('Invalid write accepted')
print('PASS real HTTP origin, route and PNG signature rejection')
