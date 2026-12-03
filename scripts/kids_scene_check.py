"""Development mesh/still inspection independent of missing dialogue; never encodes video."""
from pathlib import Path
import argparse, functools, gzip, http.server, json, random, sys, threading, time
ROOT=Path(__file__).resolve().parents[1];sys.path.insert(0,str(ROOT));sys.path.insert(0,str(ROOT/'scripts'))
from kids_portfolio import FILMS,MEDIA,operation,motion_spec,oracle
from runtime.capture.receipts import sha
from runtime.capture.session import save_new

def main():
    from playwright.sync_api import sync_playwright
    ap=argparse.ArgumentParser();ap.add_argument('probe',choices=FILMS);ap.add_argument('--revision',choices=['r1','r2','r3'],default='r1');a=ap.parse_args()
    here=ROOT/'films'/FILMS[a.probe];out=MEDIA/f'{a.probe}-visual-{a.revision}'
    files=[p for base in [here,ROOT/'runtime'] for p in base.rglob('*') if p.is_file() and '__pycache__' not in p.parts]
    frozen={str(p):sha(p) for p in files};spec=motion_spec(ROOT,FILMS[a.probe]);n=spec['trials']['full']['total_frames']
    class Handler(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*args):pass
    class Server(http.server.ThreadingHTTPServer):request_queue_size=64
    with operation(MEDIA,a.probe,'full',a.revision,'visual-check'):
        out.mkdir();server=Server(('127.0.0.1',0),functools.partial(Handler,directory=str(ROOT)));threading.Thread(target=server.serve_forever,daemon=True).start()
        errors=[];status='FAIL';failure=None;result={};started=time.monotonic()
        try:
            with sync_playwright() as pw:
                browser=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-gpu','--ignore-gpu-blocklist']);page=browser.new_page(viewport={'width':960,'height':540},device_scale_factor=1)
                prefix=f'http://127.0.0.1:{server.server_port}/';page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(prefix) else r.abort());page.on('pageerror',lambda e:errors.append(str(e)))
                page.goto(prefix+str(here.relative_to(ROOT)/'index.html')+'?trial=full&capture&size=960x540');page.wait_for_function('window.__pilotCapture?.ready',timeout=60000)
                selected=sorted(set(round(i*(n-1)/11) for i in range(12)))
                for f in selected:
                    page.evaluate('pilotSeek',f);page.screenshot(path=str(out/f'frame-{f:04d}.png'))
                rows=[]
                for f in range(n):
                    rows.append(page.evaluate('pilotDiagnostics',f))
                with gzip.open(out/'mesh-rows.json.gz','wt') as stream:json.dump(rows,stream)
                result=oracle(here)(rows)
                for f in random.Random(132).sample(range(n),min(30,n)):
                    if page.evaluate('pilotDiagnostics',f)!=rows[f]:raise ValueError('seek mismatch')
                browser.close()
            if errors:raise ValueError(errors)
            if frozen!={str(p):sha(p) for p in files}:raise ValueError('input drift during inspection')
            status='PASS'
        except BaseException as exc:failure=str(exc);raise
        finally:
            server.shutdown();server.server_close();save_new(out/'report.json',dict(status=status,error=failure,page_errors=errors,seconds=time.monotonic()-started,checks=result,source_hashes=frozen,scope='NUMERIC_MESH_AND_STATIC_FRAMES_ONLY',FULL_AV_observed_seconds=0,video_capture_launches=0))
        print(json.dumps(result))
if __name__=='__main__':main()
