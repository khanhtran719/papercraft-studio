"""R4 bounded turn/contact review using the pinned capture module; never overwrites pilot.mp4."""
from pathlib import Path
import argparse
import hashlib
import importlib.util
import json
import math
import subprocess
import time
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw

P = Path(__file__).resolve().parent
ROOT = P.parents[2]
OUT = P / 'previews/r4'
MEDIA = P / 'media/revisions/r4'


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--video', action='store_true')
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    MEDIA.mkdir(parents=True, exist_ok=True)
    started = time.monotonic()
    inputs = [P / n for n in ['assets.js', 'motion.mjs', 'scene.js', 'timeline.json', 'index.html', 'orientation_preview.py']]
    inputs += [ROOT / 'vendor/papercraft/skills/papercraft/scripts/capture.py', ROOT / 'vendor/papercraft/skills/papercraft/assets/templates/popup-3d/harness.js']
    inputs += list((ROOT / 'vendor/papercraft/skills/papercraft/assets/lib').glob('*.js'))
    inputs += list((ROOT / 'examples/cho-trong-tren-chuyen/source/vendor/three').glob('*.js'))
    manifest = {str(p.relative_to(ROOT)): sha(p) for p in sorted(inputs)}
    (OUT / 'inputs.json').write_text(json.dumps(manifest, indent=2)+'\n')
    spec = importlib.util.spec_from_file_location('capture', ROOT / 'vendor/papercraft/skills/papercraft/scripts/capture.py')
    cap = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(cap)
    upload = {'fp': None}
    port, url = cap.serve(str(ROOT), upload)
    base = f'http://127.0.0.1:{port}/films/validation-retail/pilot/index.html?capture&size=1920x1080'
    errors, anchors, receipts = [], [], []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome', headless=True, args=['--enable-gpu', '--ignore-gpu-blocklist'])
        page = browser.new_page(viewport={'width': 1920, 'height': 1080}, device_scale_factor=1)
        page.set_default_timeout(180000)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(base)
        page.wait_for_function('window.__pilotCapture?.ready')
        frames = [0, 849, 891, 901, 1071, 1122, 1395, 1455, 1500, 1518, 1937, 2355]
        for f in frames:
            page.evaluate('pilotSeek', f)
            page.screenshot(path=str(OUT / f'frame-{f:05}.jpg'), type='jpeg', quality=94)
        # Every owning-hand contact through transfer + samples of turning while carrying.
        for f in list(range(849, 1123)) + list(range(1530, 1771, 3)):
            row = page.evaluate('''f=>{
                const s=pilotSeek(f),id=s.bagOwner;
                const c=pilotAssets.characters[id];c.g.updateMatrixWorld(true);
                const v=c.arms[id==='an'?-1:1].hand.getWorldPosition(new pilotHarness.THREE.Vector3());
                return {frame:f,owner:id,error:v.distanceTo(pilotAssets.bag.position),yaw:c.g.rotation.y};
            }''', f)
            assert row['error'] <= .065, row
            anchors.append(row)
        page.evaluate('pilotSeek(1500)')
        first = page.screenshot()
        page.evaluate('pilotSeek(849)')
        page.evaluate('pilotSeek(2355)')
        page.evaluate('pilotSeek(1500)')
        assert first == page.screenshot(), 'reverse seek changes pixels'
        if args.video:
            for name, start, count in [('customer-turn', 780, 210), ('an-turn', 1380, 240)]:
                page.goto(base)
                page.wait_for_function('window.__pilotCapture?.ready')
                if name == 'customer-turn':
                    page.evaluate('''window.filmCameraController=pilotHarness.cameraController;pilotHarness.setCameraController((t,dt,c)=>{
                        window.filmCameraController(t,dt,c);
                        c.camera.position.set(-5.5,4.5,8);c.target.set(-3,1.8,-.7);
                        c.camera.lookAt(c.target);c.setFocus(...c.target.toArray());c.fitShadow(c.lights,c.target);
                    })''')
                raw, out = MEDIA / (name+'.h264'), MEDIA / (name+'.mp4')
                result = cap.capture_webcodecs(page, '__pilotCapture', 1920, 1080, count/30, 30, [], start/30, None, str(raw), upload, url)
                assert result.get('ok'), result
                colour = cap.detect_colour(str(raw))
                assert colour and colour[2] <= 10, colour
                assert cap.encode_mp4(str(raw), colour, 30, count, str(out))
                assert int(cap.probe_mp4(str(out))['video']['nb_frames']) == count
                subprocess.run(['ffmpeg', '-v', 'error', '-xerror', '-i', str(out), '-f', 'null', '-'], check=True)
                receipts.append({'path': str(out.relative_to(ROOT)), 'sha256': sha(out), 'source_start_frame': start, 'frames': count, 'capture': result, 'camera': 'diagnostic shelf view' if name == 'customer-turn' else 'film camera'})
            concat = MEDIA / 'turns.txt'
            concat.write_text("file 'customer-turn.mp4'\nduration 7.0\nfile 'an-turn.mp4'\nduration 8.0\n")
            preview = MEDIA / 'orientation-preview.mp4'
            subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', str(concat), '-c', 'copy', '-movflags', '+faststart', str(preview)], check=True)
            subprocess.run(['ffmpeg', '-v', 'error', '-xerror', '-i', str(preview), '-f', 'null', '-'], check=True)
            assert int(cap.probe_mp4(str(preview))['video']['nb_frames']) == 450
            # Encoded-frame evidence, not merely screenshots taken before capture.
            for name, f in [('rear-customer', 111), ('rear-an', 300), ('reaction', 445)]:
                subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(preview), '-vf', f'select=eq(n\\,{f})', '-frames:v', '1', str(OUT / (name+'.jpg'))], check=True)
        page.goto(base+'&mode=characters')
        page.wait_for_function('window.__papercraft?.ready')
        for label, angle in [('front', 0), ('profile', math.pi/2), ('rear', math.pi)]:
            page.evaluate('a=>{for(const c of Object.values(pilotAssets.characters)){c.g.rotation.y=a;}__papercraft.restart();__papercraft.step(0);}', angle)
            page.screenshot(path=str(OUT / (label+'.jpg')), type='jpeg', quality=95)
        browser_version = browser.version
        browser.close()
    assert not errors, errors
    sheet = Image.new('RGB', (1440, 1272), '#1D2936')
    draw = ImageDraw.Draw(sheet)
    for i, label in enumerate(['front', 'profile', 'rear']):
        sheet.paste(Image.open(OUT / (label+'.jpg')).resize((1440, 810)).crop((0, 270, 1440, 670)), (0, i*424))
        draw.text((12, i*424+403), label.upper()+' | same character registry', fill='white')
    sheet.save(OUT / 'character-turn-sheet.jpg', quality=94)
    result = {'status': 'PASS', 'scope': 'r4 silent orientation preview; no voice or full-film creative verification', 'inputs_sha256': sha(OUT / 'inputs.json'), 'errors': errors, 'pixel_reverse_seek': 'PASS', 'contact_samples': len(anchors), 'maximum_contact_error': max(x['error'] for x in anchors), 'anchors': anchors, 'receipts': receipts, 'browser': browser_version, 'elapsed_seconds': time.monotonic()-started}
    if args.video:
        result['preview'] = {'path': str(preview.relative_to(ROOT)), 'sha256': sha(preview), 'frames': 450, 'fps': 30, 'width': 1920, 'height': 1080, 'audio': False, 'full_decode': 'PASS'}
    (OUT / 'verification.json').write_text(json.dumps(result, indent=2)+'\n')
    print(json.dumps({k: v for k, v in result.items() if k not in ['anchors', 'receipts']}))


if __name__ == '__main__':
    main()
