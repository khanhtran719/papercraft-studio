#!/usr/bin/env python3
"""Read current delivery evidence; decode both videos instead of trusting metadata."""
from pathlib import Path
import argparse,json,subprocess,sys,time
ROOT=Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:sys.path.insert(0,str(ROOT))
from runtime.capture.receipts import sha,verify_inputs,verify_browser,verify_segments,need
from runtime.validation.media import verify_media
from runtime.capture.session import save_new
from scripts.render_runtime_pilot import load_adapter,compile_pilot,pcm
BASELINES={'validation-retail':'c39683e870306bbaa6326838c7356b8b6ad3ab0c5d44d06ccd916e780a6d8070','nguoi-viet-phan-tiep-theo':'cb95b23a6e8f77934cffa15350c33b05214f5602b519fd64f6cfeee59ef1c9dc'}

def decoded_hashes(path):
 result=subprocess.run(['ffmpeg','-v','error','-i',str(path),'-map','0:v:0','-f','framemd5','-'],check=True,capture_output=True,text=True)
 return [line.rsplit(',',1)[1].strip() for line in result.stdout.splitlines() if line and not line.startswith('#')]

def verify(slug,revision):
 start=time.monotonic();film=ROOT/'films'/slug;new=film/'runtime-pilot';work=new/'media'/revision;out=work/'segments';old=film/'pilot'
 adapter=load_adapter(new);migration=json.loads((work/'migration.json').read_text());binding=migration['binding'];timeline=compile_pilot(film,adapter)
 need(json.loads((work/'timeline.json').read_text())==timeline,'compiled timeline differs')
 for name in ['input-manifest.json','post-input-manifest.json']:verify_inputs(ROOT,json.loads((out/name).read_text()),binding)
 mh=sha(out/'input-manifest.json');browser=json.loads((out/'browser-checks.json').read_text())
 rows=verify_browser(browser,mh,binding,adapter.frames(timeline));contact=adapter.contacts(rows)
 verify_segments(out,timeline['shots'],json.loads((out/'segment-receipts.json').read_text()),mh,binding)
 need(sha(old/'media/pilot.mp4')==BASELINES[slug],'historical delivery changed')
 need(sha(out/'pilot.mp4')==migration['delivery_sha256'],'new delivery changed')
 need(pcm(old/'media/voice.wav')==pcm(work/'voice.wav'),'voice PCM differs')
 for name in ['mix.wav','master.wav']:need(pcm(old/'media'/name)==pcm(out/name),'mix/master PCM differs')
 qa=verify_media(out/'pilot.mp4',timeline,out/'master.wav')
 before=decoded_hashes(old/'media/pilot.mp4');after=decoded_hashes(out/'pilot.mp4')
 need(len(before)==len(after)==timeline['total_frames'],'decoded frame count')
 differences=[i for i,(a,b) in enumerate(zip(before,after)) if a!=b]
 result=dict(slug=slug,revision=revision,status='PASS',binding=binding,technical=qa,contacts=contact,
             source_timeline_voice_mix_master='EXACT',decoded_video_frames=len(after),decoded_pixel_equal=not differences,
             differing_decoded_frames=differences,historical_delivery_sha256=BASELINES[slug],elapsed_seconds=time.monotonic()-start)
 print('PASS',slug,len(after),'frames; decoded pixel differences',len(differences),flush=True)
 return result

def main():
 ap=argparse.ArgumentParser();ap.add_argument('--revision',default='runtime-r3');ap.add_argument('--report');a=ap.parse_args()
 report=dict(status='PASS',pilots=[verify(slug,a.revision) for slug in BASELINES],limits=['No full-speed audiovisual review','No independent reviewer','No human acceptance'])
 if a.report:save_new(a.report,report)
if __name__=='__main__':main()
