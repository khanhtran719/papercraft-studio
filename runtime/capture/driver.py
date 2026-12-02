"""Import-safe adapter around pinned Papercraft capture; no replacement renderer."""
from pathlib import Path
import importlib.util,json,time
from runtime.capture.receipts import sha,manifest,verify_inputs,verify_browser,verify_segments
from runtime.capture.session import capture_session,save_new,publish_new

def capture(root,entry,timeline,output,binding,inputs,frames,diagnostics,validate_diagnostics,*,resume=False):
    """One capture per process; pinned serve() owns a daemon local server until exit.

    Resume only after current input validation and an unambiguous complete prefix.
    An orphan partial or stale lock requires inspection; never silently overwrite.
    """
    root=Path(root).resolve();output=Path(output)
    from runtime.capture.receipts import safe_path,need
    safe_path(root,entry)
    need(callable(validate_diagnostics),'film contact validator required')
    with capture_session(root,output,binding,inputs,timeline,frames,diagnostics,resume=resume) as (frozen,mh,receipts):
        return _capture(root,entry,timeline,output,binding,frames,diagnostics,validate_diagnostics,frozen,mh,receipts)

def _capture(root,entry,timeline,output,binding,frames,diagnostics,validate_diagnostics,frozen,mh,receipts):
    from playwright.sync_api import sync_playwright
    fps=timeline['fps'];w=timeline['width'];h=timeline['height']
    spec=importlib.util.spec_from_file_location('papercraft_capture',root/'vendor/papercraft/skills/papercraft/scripts/capture.py')
    cap=importlib.util.module_from_spec(spec);spec.loader.exec_module(cap)
    started=time.monotonic();upload={'fp':None};port,url=cap.serve(str(root),upload);errors=[];reused=len(receipts)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-gpu','--ignore-gpu-blocklist'])
        pg=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=1);pg.set_default_timeout(180000)
        pg.on('pageerror',lambda e:errors.append(str(e)))
        pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1:') else r.abort())
        pg.goto(f'http://127.0.0.1:{port}/{entry}?capture&size={w}x{h}')
        pg.wait_for_function('window.__pilotCapture?.ready')
        rows=[pg.evaluate(diagnostics,frame) for frame in frames]
        contact=validate_diagnostics(rows)
        if not isinstance(contact,dict) or contact.get('status')!='PASS':raise ValueError('contact diagnostics failed')
        test_frame=frames[len(frames)//2];pg.evaluate('pilotSeek',test_frame);first=pg.screenshot()
        pg.evaluate('pilotSeek',timeline['total_frames']-1);pg.evaluate('pilotSeek',test_frame)
        same=first==pg.screenshot()
        checks=dict(binding=binding,input_manifest_sha256=mh,expected_frames=frames,anchors=rows,
                    pixel_seek_repeat='PASS' if same else 'FAIL',pixel_sha256=sha_bytes(first),errors=list(errors),browser=browser.version)
        verify_browser(checks,mh,binding,frames);checks['contact']=contact
        check_path=output/'browser-checks.json'
        if check_path.exists():
            old=json.loads(check_path.read_text());verify_browser(old,mh,binding,frames)
            if old['anchors']!=checks['anchors'] or old['pixel_sha256']!=checks['pixel_sha256']:raise ValueError('resume browser output changed')
        else:save_new(check_path,checks)
        for shot in timeline['shots'][reused:]:
            verify_inputs(root,frozen,binding)
            begin=time.monotonic();n=shot['end_frame']-shot['start_frame']
            raw=output/(shot['id']+'.h264');movie=output/(shot['id']+'.partial.mp4')
            if raw.exists() or movie.exists():raise FileExistsError('reconcile existing segment before capture')
            print('RENDER',shot['id'],n,flush=True)
            result=cap.capture_webcodecs(pg,'__pilotCapture',w,h,n/fps,fps,[],shot['start_frame']/fps,None,str(raw),upload,url)
            if not result.get('ok'):raise RuntimeError('capture failed: '+str(result))
            colour=cap.detect_colour(str(raw))
            if not colour or colour[2]>10 or not cap.encode_mp4(str(raw),colour,fps,n,str(movie)):raise RuntimeError('encode failed')
            probe=cap.probe_mp4(str(movie))
            if int(probe['video']['nb_frames'])!=n:raise RuntimeError('segment frame count')
            verify_inputs(root,frozen,binding)
            if errors:raise RuntimeError(str(errors))
            # Exclusive hard-link publish preserves a competing/previous output.
            final=output/(shot['id']+'.mp4');publish_new(movie,final);movie=final
            r=dict(shot=shot['id'],start_frame=shot['start_frame'],end_frame=shot['end_frame'],frames=n,
                   binding=binding,input_manifest_sha256=mh,sha256=sha(movie),bytes=movie.stat().st_size,
                   elapsed_seconds=time.monotonic()-begin,status='PASS',capture=result)
            receipts.append(r);save_new(output/(shot['id']+'.receipt.json'),r)
            print('COMPLETE',shot['id'],round(r['elapsed_seconds'],2),flush=True)
        if errors:raise RuntimeError(str(errors))
        browser.close()
    verify_inputs(root,frozen,binding);verify_segments(output,timeline['shots'],receipts,mh,binding)
    aggregate=output/'segment-receipts.json'
    if aggregate.exists():
        if json.loads(aggregate.read_text())!=receipts:raise ValueError('receipt aggregate mismatch')
    else:save_new(aggregate,receipts)
    save_new(output/f'render-metrics-{time.time_ns()}.json',{'elapsed_seconds':time.monotonic()-started,'segments':len(receipts),'reused_segments':reused,'rendered_segments':len(receipts)-reused,'fps':fps,
                                         'resources':'NOT_MEASURED','agent_execution':'coordinator-direct'})
    return output

def sha_bytes(value):
    import hashlib
    return hashlib.sha256(value).hexdigest()
