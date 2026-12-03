"""Four static runtime stills only; reuse the pinned capture server and installed Chrome."""
import argparse
import hashlib
import importlib.util
import json
from pathlib import Path
from urllib.parse import unquote, urlparse

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
MEDIA = HERE.parent / 'media' / 'background-r3'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('attempt', help='New local output directory, e.g. pass01')
    args = parser.parse_args()
    if Path(args.attempt).name != args.attempt:
        parser.error('attempt must be a directory name')
    out = MEDIA / args.attempt
    out.mkdir(exist_ok=False)
    spec = importlib.util.spec_from_file_location('pc_capture', ROOT / 'vendor/papercraft/skills/papercraft/scripts/capture.py')
    cap = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(cap)
    port, _ = cap.serve(str(ROOT), {'fp': None})
    errors, requests, frames = [], set(), []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome', headless=True, args=['--enable-gpu', '--ignore-gpu-blocklist'])
        page = browser.new_page(viewport={'width': 1920, 'height': 1080}, device_scale_factor=1)
        page.set_default_timeout(90000)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('response', lambda r: errors.append(f'HTTP {r.status}: {r.url}') if r.status >= 400 else None)
        page.on('requestfinished', lambda r: requests.add(unquote(urlparse(r.url).path).lstrip('/')))
        page.route('**/*', lambda r: r.continue_() if r.request.url.startswith(f'http://127.0.0.1:{port}/') else r.abort())
        page.goto(f'http://127.0.0.1:{port}/{HERE.relative_to(ROOT)}/index.html?capture&size=1920x1080')
        page.wait_for_function('window.backgroundPreview?.ready')
        for name in ['overview', 'door', 'stairs', 'kitchen']:
            row = page.evaluate('name=>backgroundPreview.show(name)', name)
            path = out / (name + '.png')
            page.screenshot(path=str(path))
            row.update(file=str(path), sha256=hashlib.sha256(path.read_bytes()).hexdigest())
            frames.append(row)
            print('CAPTURE', name, flush=True)
        geometry = page.evaluate('''()=>{
          const a=pilotAssets,T=pilotHarness.THREE;pilotHarness.scene.updateMatrixWorld(true);
          const names=['door-left-wall','door-right-wall','door-lintel','door-reveal-return',
            'room-number','april-2024-calendar','stair-head-landing','half-landing','north-pier','south-pier'];
          return Object.fromEntries(names.map(n=>{const o=a.root.getObjectByName(n),b=new T.Box3().setFromObject(o);
            return [n,{min:b.min.toArray(),max:b.max.toArray()}]}));
        }''')
        version = browser.version
        browser.close()
    inputs = {p: hashlib.sha256((ROOT / p).read_bytes()).hexdigest() for p in sorted(requests) if (ROOT / p).is_file()}
    result = dict(revision='background-r3', scope='static-background-only', resolution=[1920,1080],
                  browser=version, errors=errors, frames=frames, inputs=inputs, geometry=geometry,
                  review_type='self-review', production_gates='UNCHANGED / NOT_RUN')
    (out / 'capture-receipt.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    if errors:
        raise RuntimeError(errors)
    print('PASS four static screenshots; no browser/HTTP errors', flush=True)


if __name__ == '__main__':
    main()
