"""All selected actual mesh frames and adverse oracle tests; no video encoder."""
from pathlib import Path
import argparse, copy, functools, hashlib, http.server, json, random, threading, time
from playwright.sync_api import sync_playwright
from contacts import validate_contacts

HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[1]
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def main():
    ap=argparse.ArgumentParser();ap.add_argument('output');args=ap.parse_args()
    out=Path(args.output);out.mkdir(exist_ok=False)
    files=[p for p in HERE.iterdir() if p.is_file()];frozen={str(p):digest(p) for p in files}
    class Handler(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*args):pass
    class Server(http.server.ThreadingHTTPServer):request_queue_size=64
    server=Server(('127.0.0.1',0),functools.partial(Handler,directory=str(ROOT)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    started=time.monotonic();errors=[];reports={};status='FAIL'
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-gpu','--ignore-gpu-blocklist'])
            for trial in ('pilot',):
                page=browser.new_page(viewport={'width':960,'height':540},device_scale_factor=1)
                prefix=f'http://127.0.0.1:{server.server_port}/'
                page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(prefix) else r.abort())
                page.on('pageerror',lambda e:errors.append(str(e)))
                page.goto(prefix+str(HERE.relative_to(ROOT)/'index.html')+f'?trial={trial}&capture&size=960x540')
                page.wait_for_function('window.__pilotCapture?.ready',timeout=60000,polling=100)
                rows=[page.evaluate('pilotDiagnostics',f) for f in range(570)]
                (out/(trial+'-rows.json')).write_text(json.dumps(rows))
                report=validate_contacts(rows)
                order=list(range(569,-1,-1))+random.Random(13201).sample(range(570),30)
                for f in order:
                    actual=page.evaluate('pilotDiagnostics',f)
                    if actual!=rows[f]:raise ValueError(f'{trial} mesh seek mismatch {f}')
                page.evaluate('pilotSeek',354);first=page.screenshot()
                page.evaluate('pilotSeek',569);page.evaluate('pilotSeek',354)
                if first!=page.screenshot():raise ValueError('pixel repeat mismatch')
                for f in [0,90,150,210,270,300,354,359,360,402,465,569]:
                    page.evaluate('pilotSeek',f);page.screenshot(path=str(out/f'{trial}-{f:03}.png'))
                negatives=[]
                for defect in ('duplicate-leaf','disconnected-leg','unsupported-body','early-knowledge','prop-jump','sliding-sole'):
                    bad=copy.deepcopy(rows)
                    if defect=='duplicate-leaf':bad[0]['leaf_instances']=2
                    if defect=='disconnected-leg':bad[0]['legJoints'][0]['upperEnd'][1]+=.2
                    if defect=='unsupported-body':
                        for p in bad[0]['footBottoms']['tortoise']:p[1]=.2
                    if defect=='early-knowledge':bad[0]['state']['clover']['knowledge']='tortoise-revealed'
                    if defect=='prop-jump':bad[1]['props']['basket']['base'][0]+=1
                    if defect=='sliding-sole':
                        pair=next((k,i) for k in range(1,len(bad)) for i in range(4) if abs(bad[k]['footBottoms']['tortoise'][i][1])<=.001 and abs(bad[k-1]['footBottoms']['tortoise'][i][1])<=.001)
                        bad[pair[0]]['soleEdges']['tortoise'][pair[1]][0]+=1
                    try:validate_contacts(bad)
                    except ValueError:negatives.append(defect)
                    else:raise AssertionError('oracle missed '+defect)
                report.update(reverse_frames=570,random_frames=30,pixel_repeat='PASS',rejected_mutations=negatives)
                reports[trial]=report;page.close()
            browser.close()
        if errors:raise ValueError(errors)
        if frozen!={str(p):digest(p) for p in files}:raise ValueError('input drift')
        status='PASS'
    finally:
        server.shutdown();server.server_close()
        (out/'report.json').write_text(json.dumps(dict(status=status,seconds=time.monotonic()-started,errors=errors,source_hashes=frozen,trials=reports,evidence_scope='NUMERIC_MESH_AND_STATIC_FRAMES_ONLY'),indent=2))
    print(json.dumps(reports,indent=2))

if __name__=='__main__':
    from budget import operation
    config=json.loads((HERE/'authorization.json').read_text())
    with operation(Path(config['media_directory']),'pilot','r1','precheck-final'):main()
