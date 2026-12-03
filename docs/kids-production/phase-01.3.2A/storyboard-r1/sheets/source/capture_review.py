"""Capture four static review sheets from the selected, receipt-bound PNGs."""
import argparse
from functools import partial
import hashlib
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import shutil
import threading

from playwright.sync_api import sync_playwright

SOURCE = Path(__file__).resolve().parent
ROOT = SOURCE.parents[3]


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--out', required=True)
    args = parser.parse_args()
    out = SOURCE / args.out
    selection = json.loads((SOURCE / 'selected-delivery.json').read_text())
    for panel in selection['panels']:
        assert sha(SOURCE / panel['image']) == panel['sha256']
        assert sha(SOURCE / panel['receipt']) == panel['receipt_sha256']
    out.mkdir(exist_ok=False)
    snapshot = out / 'source'
    snapshot.mkdir()
    inputs = ['review.html', 'storyboard.json', 'selected-delivery.json', 'capture_review.py']
    for name in inputs:
        shutil.copy2(SOURCE / name, snapshot / name)
    receipt = {'scope': 'Four static contact sheets, no animation', 'status': 'RUNNING',
               'source_hashes': {name: sha(snapshot / name) for name in inputs}, 'sheets': []}
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(channel='chrome', headless=True)
            try:
                for number in range(1, 5):
                    page = browser.new_page(viewport={'width': 1920, 'height': 1500}, device_scale_factor=1)
                    errors = []
                    page.on('pageerror', lambda error: errors.append(str(error)))
                    url = f'http://127.0.0.1:{server.server_port}/{SOURCE.relative_to(ROOT).as_posix()}/review.html?sheet={number}&capture'
                    page.goto(url, wait_until='networkidle')
                    page.wait_for_function('window.__boardReady', timeout=30000, polling=100)
                    images = page.locator('article img').evaluate_all('(items) => items.map(i => ({src: i.getAttribute("src"), width: i.naturalWidth, height: i.naturalHeight}))')
                    expected = selection['panels'][(number - 1) * 4:number * 4]
                    assert [i['src'] for i in images] == [s['image'] for s in expected]
                    assert all(i['width'] == 1600 and i['height'] == 900 for i in images)
                    assert not errors, errors
                    target = out / f'sheet-{number:02}.png'
                    page.locator('main').screenshot(path=str(target))
                    receipt['sheets'].append({'path': target.name, 'sha256': sha(target),
                        'browser': browser.version, 'page_errors': errors, 'images': images,
                        'bounds': page.locator('main').bounding_box()})
                    (out / 'capture-receipt.json').write_text(json.dumps(receipt, indent=2)+'\n')
                    print(target.name, flush=True)
                    page.close()
            finally:
                browser.close()
        receipt['status'] = 'COMPLETE'
    except Exception as error:
        receipt['status'] = 'FAILED'
        receipt['error'] = str(error)
        raise
    finally:
        server.shutdown()
        server.server_close()
        (out / 'capture-receipt.json').write_text(json.dumps(receipt, indent=2)+'\n')


if __name__ == '__main__':
    main()
