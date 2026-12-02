"""Frame-exact concat/mix/mux around FFmpeg. Never overwrite a prior delivery."""
from pathlib import Path
import json,re,subprocess,time
from runtime.audio.production import mix_stems,measure_pcm
from runtime.timeline.compiler import frame_samples
from runtime.capture.receipts import manifest,verify_inputs,verify_segments,verify_browser,sha,need
from runtime.capture.session import save_new,publish_new
from runtime.validation.media import verify_media

def run(args):
    return subprocess.run(args,check=True,capture_output=True)

def finish(root,capture_dir,timeline,stems,subtitle,binding,inputs,*,title,language='vie'):
    root=Path(root).resolve();out=Path(capture_dir);started=time.monotonic()
    frozen=json.loads((out/'input-manifest.json').read_text());verify_inputs(root,frozen,binding)
    need(frozen['capture']['timeline']==timeline,'post timeline differs from capture')
    mh=sha(out/'input-manifest.json');receipts=json.loads((out/'segment-receipts.json').read_text())
    verify_segments(out,timeline['shots'],receipts,mh,binding)
    verify_browser(json.loads((out/'browser-checks.json').read_text()),mh,binding,frozen['capture']['frames'])
    dependencies=list(inputs)+[Path(v) for v in stems.values()]+[Path(subtitle),out/'input-manifest.json',out/'segment-receipts.json',out/'browser-checks.json']
    dependencies += [out/(s['id']+'.mp4') for s in timeline['shots']]
    post=manifest(root,sorted(set(dependencies)),binding)
    post['mix']={'title':title,'language':language,'target_lufs':-18,'peak_dbtp':-1.5,'audio_stretch':False}
    save_new(out/'post-input-manifest.json',post)
    fps=timeline['fps'];n=timeline['total_frames'];sr=48000
    concat=out/'segments.txt'
    with concat.open('x') as stream:
        for shot in timeline['shots']:stream.write(f"file '{shot['id']}.mp4'\nduration {(shot['end_frame']-shot['start_frame'])/fps:.12f}\n")
    clocks=['-video_track_timescale',str(fps*512),'-movie_timescale',str(fps*100)]
    run(['ffmpeg','-n','-v','error','-f','concat','-safe','0','-i',str(concat),'-c','copy','-an',*clocks,str(out/'picture.mp4')])
    mix_stems(stems,out/'mix.wav',total_samples=frame_samples(n,sr,fps),sample_rate=sr)
    loud=run(['ffmpeg','-hide_banner','-i',str(out/'mix.wav'),'-af','loudnorm=I=-18:TP=-1.5:LRA=11:print_format=json','-f','null','-'])
    measurement=json.loads(re.findall(r'\{[^{}]+"input_i"[^{}]+\}',loud.stderr.decode(),re.S)[-1])
    gain=min(-18-float(measurement['input_i']),-1.5-float(measurement['input_tp']))
    import math
    if not math.isfinite(gain):raise ValueError('mix has no measurable signal')
    run(['ffmpeg','-n','-v','error','-i',str(out/'mix.wav'),'-af',f'volume={gain}dB','-c:a','pcm_s16le',str(out/'master.wav')])
    partial=out/'pilot.partial.mp4';final=out/'pilot.mp4'
    need(not final.exists(),'delivery already exists')
    run(['ffmpeg','-n','-v','error','-i',str(out/'picture.mp4'),'-i',str(out/'master.wav'),'-i',str(subtitle),'-map','0:v:0','-map','1:a:0','-map','2:0','-c:v','copy','-c:a','aac','-b:a','192k','-ar',str(sr),'-ac','2','-c:s','mov_text','-metadata:s:s:0','language='+language,'-metadata','title='+title,*clocks,'-movflags','+faststart',str(partial)])
    report=verify_media(partial,timeline,out/'master.wav')
    verify_inputs(root,frozen,binding);verify_inputs(root,post,binding)
    publish_new(partial,final)
    report.update(binding=binding,input_manifest_sha256=mh,post_input_manifest_sha256=sha(out/'post-input-manifest.json'),media=str(final.relative_to(root)),mix_gain_db=gain,mix_measurement=measurement,elapsed_seconds=time.monotonic()-started)
    save_new(out/'technical-qa.json',report)
    return report
