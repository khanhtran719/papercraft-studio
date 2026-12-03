"""Frame-exact concat/mix/mux around FFmpeg. Never overwrite a prior delivery."""
from pathlib import Path
import json,re,subprocess,time
from runtime.audio.production import mix_stems,measure_pcm
from runtime.timeline.compiler import frame_samples
from runtime.capture.receipts import manifest,verify_inputs,verify_segments,verify_browser,sha,need
from runtime.capture.session import save_new,publish_new
from runtime.validation.media import verify_media
from runtime.timeline.compiler import validate_shots

def run(args):
    return subprocess.run(args,check=True,capture_output=True)

def concat_text(shots,fps,total_frames):
    """FFmpeg uses microseconds: round absolute boundaries, not each duration.

    Proven first in FLAGSHIP-014's immutable film-local repair adapter. Adjacent
    durations share the same rounded boundary, so rounding cannot accumulate.
    """
    if type(fps) is not int or not 0<fps<=1_000_000:
        raise ValueError('fps must be a positive integer representable in microseconds')
    validate_shots(shots,total_frames)
    rows=[]
    for shot in shots:
        # validate_shots owns the shared safe ID contract, including numeric IDs.
        start=(shot['start_frame']*1_000_000+fps//2)//fps
        end=(shot['end_frame']*1_000_000+fps//2)//fps
        micros=end-start
        rows += [f"file '{shot['id']}.mp4'",f"duration {micros//1_000_000}.{micros%1_000_000:06d}"]
    return '\n'.join(rows)+'\n'

def finish(root,capture_dir,timeline,stems,subtitle,binding,inputs,*,title,language='vie'):
    """Use subtitle=None only for an explicitly cue-free, nonverbal timeline."""
    root=Path(root).resolve();out=Path(capture_dir);started=time.monotonic()
    if bool(timeline.get('cues',[])) != (subtitle is not None):
        raise ValueError('subtitle must be supplied exactly when timeline has cues')
    for name in ['post-input-manifest.json','segments.txt','picture.mp4','mix.wav',
                 'master.wav','pilot.partial.mp4','pilot.mp4','technical-qa.json']:
        if (out/name).exists() or (out/name).is_symlink():
            raise FileExistsError('reconcile existing post output before retry: '+str(out/name))
    concat_contents=concat_text(timeline['shots'],timeline['fps'],timeline['total_frames'])
    frozen=json.loads((out/'input-manifest.json').read_text());verify_inputs(root,frozen,binding)
    need(frozen['capture']['timeline']==timeline,'post timeline differs from capture')
    mh=sha(out/'input-manifest.json');receipts=json.loads((out/'segment-receipts.json').read_text())
    verify_segments(out,timeline['shots'],receipts,mh,binding)
    verify_browser(json.loads((out/'browser-checks.json').read_text()),mh,binding,frozen['capture']['frames'])
    dependencies=list(inputs)+[Path(v) for v in stems.values()]+[out/'input-manifest.json',out/'segment-receipts.json',out/'browser-checks.json']
    if subtitle is not None:dependencies.append(Path(subtitle))
    dependencies += [out/(s['id']+'.mp4') for s in timeline['shots']]
    post=manifest(root,sorted(set(dependencies)),binding)
    post['mix']={'title':title,'language':language,'target_lufs':-18,'peak_dbtp':-1.5,'audio_stretch':False,
                 'subtitle_policy':'required' if subtitle is not None else 'absent'}
    save_new(out/'post-input-manifest.json',post)
    fps=timeline['fps'];n=timeline['total_frames'];sr=48000
    concat=out/'segments.txt'
    with concat.open('x') as stream:
        stream.write(concat_contents)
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
    mux=['ffmpeg','-n','-v','error','-i',str(out/'picture.mp4'),'-i',str(out/'master.wav')]
    if subtitle is not None:mux+=['-i',str(subtitle)]
    mux+=['-map','0:v:0','-map','1:a:0']
    if subtitle is not None:mux+=['-map','2:0','-c:s','mov_text','-metadata:s:s:0','language='+language]
    mux+=['-c:v','copy','-c:a','aac','-b:a','192k','-ar',str(sr),'-ac','2',
          '-metadata:s:a:0','language='+language,'-metadata','title='+title,
          *clocks,'-movflags','+faststart',str(partial)]
    run(mux)
    report=verify_media(partial,timeline,out/'master.wav')
    verify_inputs(root,frozen,binding);verify_inputs(root,post,binding)
    publish_new(partial,final)
    report.update(binding=binding,input_manifest_sha256=mh,post_input_manifest_sha256=sha(out/'post-input-manifest.json'),media=str(final.relative_to(root)),mix_gain_db=gain,mix_measurement=measurement,elapsed_seconds=time.monotonic()-started)
    save_new(out/'technical-qa.json',report)
    return report
