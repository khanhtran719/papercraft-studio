"""Exercise film adapter boundaries without new voice requests or changing cached media."""
import argparse,importlib.util,json,sys,tempfile,shutil,time
from pathlib import Path
H=Path(__file__).resolve().parent;R=H.parents[2];sys.path.insert(0,str(R))
spec=importlib.util.spec_from_file_location('n015production',H/'production.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)

def contract():
    expected=json.loads((H/'timeline.json').read_text());assert m.prepared()==expected
    original=m.W
    with tempfile.TemporaryDirectory(prefix='n015-negative-') as tmp:
        w=Path(tmp);(w/'voice').mkdir();trial=json.loads((original/'voice/trial.json').read_text())
        for p in (original/'voice').glob('*.wav'):shutil.copyfile(p,w/'voice'/p.name)
        m.W=w
        cases=[('incomplete',lambda t:t['cues'][0].update(status='PENDING')),('wrong-text',lambda t:t['cues'][0].update(text='incorrect')),('wrong-provider',lambda t:t['plan'].update(voice_id='invalid')),('wrong-audio',lambda t:t['cues'][0]['audio'].update(sha256='0'*64))]
        for name,mutate in cases:
            t=json.loads(json.dumps(trial));mutate(t);(w/'voice/trial.json').write_text(json.dumps(t))
            try:m.prepared()
            except (ValueError,AssertionError):pass
            else:raise AssertionError('accepted '+name)
        (w/'voice/trial.json').write_text(json.dumps(trial));(w/'voice'/f"{trial['cues'][0]['id']}.wav").unlink()
        try:m.prepared()
        except FileNotFoundError:pass
        else:raise AssertionError('accepted missing WAV')
    m.W=original
    print('PASS prepare contract: canonical source, actual PCM, 5 negative paths',flush=True)

def browser():
    from playwright.sync_api import sync_playwright
    spec=importlib.util.spec_from_file_location('pccap',R/'vendor/papercraft/skills/papercraft/scripts/capture.py');cap=importlib.util.module_from_spec(spec);spec.loader.exec_module(cap)
    port,_=cap.serve(str(R),{'fp':None});tl=m.prepared();errors=[]
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-gpu','--ignore-gpu-blocklist']);p=b.new_page(viewport={'width':1920,'height':1080});p.set_default_timeout(45000)
        p.on('pageerror',lambda e:errors.append(str(e)));p.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1:') else r.abort())
        p.goto(f'http://127.0.0.1:{port}/{H.relative_to(R)}/index.html?capture&size=1920x1080');p.wait_for_function('window.__pilotCapture?.ready')
        # Batch in browser, keep normal deterministic frame evaluation and actual world matrices.
        rows=p.evaluate('n=>Array.from({length:n},(_,f)=>pilotDiagnostics(pilotSeek(f)))',tl['total_frames'])
        failures=[{'frame':r['frame'],**c} for r in rows for c in r['contacts'] if c['distance']>=.11 or c['target_error']>=.001]
        if failures:print(json.dumps({'failures':failures[:8],'count':len(failures)}),flush=True)
        result=m.contacts(rows);assert not errors,errors
        for f in [0,438,898,1015,1561,1625,1770,1880]:
            a=p.evaluate('f=>pilotDiagnostics(pilotSeek(f))',f);p.evaluate('pilotSeek',1880-f);bstate=p.evaluate('f=>pilotDiagnostics(pilotSeek(f))',f);assert a==bstate
        out=m.W/f'browser-preflight-{time.time_ns()}.json'
        if out.exists():raise FileExistsError(out)
        out.write_text(json.dumps({'contact':result,'errors':errors,'limits':['No actual listening or real-speed aesthetic review'],'source_hashes':{str(x.relative_to(R)):m.sha(x) for x in [H/'motion.mjs',H/'assets.js',H/'scene.js',H/'timeline.json']}},indent=2)+'\n');b.close()
    print('PASS browser contacts: all frames, real geometry, reverse seek',flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('mode',choices=['contract','browser']);a=p.parse_args();globals()[a.mode]()
