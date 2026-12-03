"""Five character/refined-scene static screenshots; no video/production motion, paid APIs or example servers."""
from functools import partial
import hashlib
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import json
from pathlib import Path
import threading
import time
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[4]
OUT=Path(__file__).resolve().parent
class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass

def main():
    cases=[('A','scene'),('B','scene'),('A','poses'),('B','poses'),('A','tortoise')]
    targets=[OUT/f'{d}-{mode}.png' for d,mode in cases]
    if any(p.exists() for p in targets):raise SystemExit('Use a new revision directory; no overwrite of preview evidence.')
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(QuietHandler,directory=str(ROOT)))
    worker=threading.Thread(target=server.serve_forever,daemon=True);worker.start()
    records=[]
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(channel='chrome',headless=True)
            for d,mode in cases:
                start=time.monotonic();page=browser.new_page(viewport={'width':1600,'height':900},device_scale_factor=1)
                errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
                page.goto(f'http://127.0.0.1:{server.server_port}/docs/kids-production/phase-01.3.2A/visuals-r4/index.html?direction={d}&mode={mode}&capture&still',wait_until='networkidle')
                page.wait_for_function('window.__kidsStudy?.ready',timeout=30000)
                state=page.evaluate('window.__kidsStudy')
                if errors or not state['finite_vertices']:raise RuntimeError(str(errors or state))
                page.evaluate('window.__papercraft.restart();window.__papercraft.step(0)')
                target=OUT/f'{d}-{mode}.png';page.screenshot(path=str(target))
                records.append({'path':target.name,'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'seconds':round(time.monotonic()-start,3),'browser':browser.version,'page_errors':errors,'state':state})
                page.close()
            browser.close()
    finally:server.shutdown();server.server_close()
    (OUT/'capture-receipt.json').write_text(json.dumps({'scope':'five r4 static studies; character poses and tortoise form, not animation trials','source_hashes':{n:hashlib.sha256((OUT/n).read_bytes()).hexdigest() for n in ['index.html','scene.js','capture_stills.py']},'frames':records},indent=2)+'\n')
    print(json.dumps(records,indent=2))
if __name__=='__main__':main()
