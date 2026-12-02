"""Review six pilot poses before capture; uses the same pinned server and scene."""
from pathlib import Path
import importlib.util
import json
import time
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw

P = Path(__file__).resolve().parent
ROOT = P.parents[2]
OUT = P / 'previews' / 'r3'
OUT.mkdir(exist_ok=True)
spec = importlib.util.spec_from_file_location('capture', ROOT / 'vendor/papercraft/skills/papercraft/scripts/capture.py')
cap = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cap)
started = time.monotonic()
port, _ = cap.serve(str(ROOT), {'fp': None})
frames = [0, 849, 901, 1518, 1937, 2355]
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome', headless=True, args=['--enable-gpu', '--ignore-gpu-blocklist'])
    page = browser.new_page(viewport={'width': 1920, 'height': 1080}, device_scale_factor=1)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(f'http://127.0.0.1:{port}/films/validation-retail/pilot/index.html?capture&size=1920x1080')
    page.wait_for_function('window.__pilotCapture?.ready')
    for frame in frames:
        page.evaluate('pilotSeek', frame)
        page.screenshot(path=str(OUT / f'{frame:05}.png'))
    for mode in ['test', 'characters', 'environment']:
        page.goto(f'http://127.0.0.1:{port}/films/validation-retail/pilot/index.html?capture&size=1920x1080&mode={mode}')
        page.wait_for_function('window.__papercraft?.ready')
        page.evaluate('__papercraft.restart();__papercraft.step(0)')
        page.screenshot(path=str(OUT / f'{mode}.png'))
    assert not errors, errors
    browser.close()
sheet = Image.new('RGB', (1440, 588), '#1D2936')
draw = ImageDraw.Draw(sheet)
for i, frame in enumerate(frames):
    sheet.paste(Image.open(OUT / f'{frame:05}.png').resize((480, 270)), (i % 3 * 480, i // 3 * 294))
    draw.text((i % 3 * 480 + 8, i // 3 * 294 + 274), f'Frame {frame} | {frame/30:.2f}s', fill='white')
sheet.save(OUT / 'preview.jpg', quality=92)
print(json.dumps({'status': 'PASS', 'frames': frames, 'elapsed_seconds': time.monotonic()-started, 'scope': 'raster preview only'}))
