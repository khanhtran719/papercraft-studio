"""Bounded r5 capture with timer polling and a longer readiness window."""
from functools import partial
import hashlib
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import json
from pathlib import Path
import threading
import time
from playwright.sync_api import sync_playwright

SOURCE = Path(__file__).resolve().parent
ROOT = SOURCE.parents[3]
OUT = SOURCE / 'attempt-03'


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    OUT.mkdir(exist_ok=False)
    receipt = {
        'scope': 'r5 static studies, isolated browser, timer polling, 60s readiness limit; no animation',
        'status': 'RUNNING',
        'source_hashes': {n: hashlib.sha256((SOURCE / n).read_bytes()).hexdigest()
                          for n in ['index.html', 'scene.js', 'capture_verified.py']},
        'frames': [],
    }
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as p:
            for direction, mode in [('A', 'scene'), ('B', 'scene'), ('A', 'poses'), ('B', 'poses'), ('A', 'tortoise')]:
                start = time.monotonic()
                browser = p.chromium.launch(channel='chrome', headless=True)
                try:
                    page = browser.new_page(viewport={'width': 1600, 'height': 900}, device_scale_factor=1)
                    errors = []; console = []
                    page.on('pageerror', lambda error: errors.append(str(error)))
                    page.on('console', lambda message: console.append({'type': message.type, 'text': message.text}))
                    url = f'http://127.0.0.1:{server.server_port}/{SOURCE.relative_to(ROOT).as_posix()}/index.html?direction={direction}&mode={mode}&capture&still'
                    page.goto(url, wait_until='networkidle')
                    page.wait_for_function('window.__kidsStudy?.ready', timeout=60000, polling=100)
                    page.evaluate('window.__papercraft.restart(); window.__papercraft.step(0)')
                    state = page.evaluate('window.__kidsStudy')
                    if errors or not state['finite_vertices']:
                        raise RuntimeError(str(errors or state))
                    target = OUT / f'{direction}-{mode}.png'
                    page.screenshot(path=str(target))
                    receipt['frames'].append({'path': target.name, 'sha256': hashlib.sha256(target.read_bytes()).hexdigest(), 'seconds': round(time.monotonic()-start, 3), 'browser': browser.version, 'page_errors': errors, 'console': console, 'state': state})
                    (OUT / 'capture-receipt.json').write_text(json.dumps(receipt, indent=2)+'\n')
                    print(target.name, flush=True)
                except Exception as error:
                    receipt['failed_frame'] = {'direction': direction, 'mode': mode, 'page_errors': errors, 'console': console, 'error': str(error)}
                    raise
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
        (OUT / 'capture-receipt.json').write_text(json.dumps(receipt, indent=2)+'\n')


if __name__ == '__main__':
    main()
