"""Compare actual rendered pixels and geometry, without changing r1 artifacts."""
import hashlib, importlib.util, json, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
import revision as rev

def digest(data):
    return hashlib.sha256(data).hexdigest()


def main():
    print("CHECK baseline manifests and media",flush=True)
    rev.validate_baseline()
    print("CHECK baseline verified",flush=True)
    old_scene = (rev.F/'pilot/scene.js').read_text()
    assert (rev.H/'scene.js').read_text() == old_scene.replace("from './assets.js'", "from '../pilot/assets.js'")
    assert (rev.H/'index.html').read_text() == (rev.F/'pilot/index.html').read_text().replace('pilot r1','pilot r2')
    state_check = json.loads(subprocess.check_output(['node', str(rev.H/'check-motion.mjs')], text=True))
    before_hashes = rev.dependency_hashes()
    print("CHECK dependencies frozen",flush=True)
    spec = importlib.util.spec_from_file_location('pc_capture', rev.R/'vendor/papercraft/skills/papercraft/scripts/capture.py')
    cap = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(cap)
    port, _ = cap.serve(str(rev.R), {'fp': None})
    frames = [f for s in rev.timeline()['shots'][:-1] for f in [s['start_frame'],
              (s['start_frame']+s['end_frame'])//2, s['end_frame']-1]]
    geometry = '''f=>{pilotSeek(f); const a=pilotAssets,T=pilotHarness.THREE;
      pilotHarness.scene.updateMatrixWorld(true);
      const top=a.desk.children[0],back=a.solid.children[7];
      if(Math.abs(top.position.y-1.6)>.001||Math.abs(back.position.y-1.7)>.001)throw Error('geometry selector changed');
      const desk=new T.Box3().setFromObject(top),chair=new T.Box3().setFromObject(back);
      return {frame:f,gap:desk.min.z-chair.max.z,deskMin:desk.min.toArray(),chairMax:chair.max.toArray()};}'''
    errors, comparisons = [], []
    out = rev.W/'clearance-preflight'
    out.mkdir(exist_ok=False)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome', headless=True, args=['--enable-gpu','--ignore-gpu-blocklist'])
        page = browser.new_page(viewport={'width':1920, 'height':1080}, device_scale_factor=1)
        page.set_default_timeout(60000)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route('**/*', lambda r: r.continue_() if r.request.url.startswith('http://127.0.0.1:') else r.abort())
        def visit(folder):
            page.goto(f'http://127.0.0.1:{port}/{folder.relative_to(rev.R)}/index.html?capture&size=1920x1080')
            page.wait_for_function('window.__pilotCapture?.ready')
        print('CHECK rendering baseline samples',flush=True)
        visit(rev.F/'pilot')
        baseline = page.evaluate(geometry,1880)
        assert baseline['gap'] < 0, 'baseline does not reproduce the reported collision'
        old_pixels = {}
        for f in frames:
            page.evaluate('pilotSeek', f)
            old_pixels[f] = digest(page.screenshot())
        print("CHECK comparing revised samples",flush=True)
        visit(rev.H)
        for f in frames:
            page.evaluate('pilotSeek', f)
            current = digest(page.screenshot())
            comparisons.append({'frame':f,'r1_sha256':old_pixels[f],'r2_sha256':current,'equal':current==old_pixels[f]})
        assert all(row['equal'] for row in comparisons), 'prefix pixels changed'
        rows = page.evaluate('n=>Array.from({length:n},(_,f)=>pilotDiagnostics(pilotSeek(f)))',1881)
        contact = rev.base.contacts(rows)
        bounds = [page.evaluate(geometry,f) for f in range(1695,1881)]
        minimum = min(row['gap'] for row in bounds)
        assert minimum >= .15, f'insufficient desk clearance {minimum}'
        for f in [1695,1730,1770,1880]:
            page.evaluate('pilotSeek',f)
            page.screenshot(path=str(out/f'f{f:05}.png'))
        browser_version = browser.version
        browser.close()
    assert not errors, errors
    assert before_hashes == rev.dependency_hashes(), 'inputs changed during comparison'
    proof = dict(status='PASS', revision='pilot-r2', dependency_hashes=before_hashes,
                 state_check=state_check, pixel_comparisons=comparisons, baseline_final_gap=baseline['gap'],
                 minimum_revised_gap=minimum, geometry_samples=bounds, contact=contact,
                 browser_version=browser_version, errors=errors, review_type='self-review',
                 limitations=['World bounds prove only the desk/chair-back separation tested here.',
                              'No real-speed listening, independent reviewer or human acceptance.'])
    rev.validate_proof(proof)
    rev.save_new(rev.PROOF,proof)
    print('PASS r2: 1561 identical states, 30 identical pixel samples, clearance and 1881 contact frames', flush=True)


if __name__ == '__main__':
    main()
