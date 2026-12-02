"""Frame-exact edit, mix, decode verification and encoded-frame review artifacts."""
from pathlib import Path
import subprocess,json,hashlib,time,wave,re,datetime
import numpy as np
from PIL import Image,ImageDraw,ImageFont
P=Path(__file__).resolve().parent;M=P/'media';tl=json.loads((P/'timeline.json').read_text());fps=30;n=tl['total_frames'];duration=n/fps
start=time.monotonic()
def run(cmd):return subprocess.run(cmd,check=True,capture_output=True,text=True)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def dump(name,data):(P/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
def ff(*args):return run(['ffmpeg','-y','-v','error',*map(str,args)])
receipts=json.loads((P/'segment-receipts.json').read_text());manifest_hash=sha(P/'input-manifest.json')
assert len(receipts)==len(tl['shots'])==8
for r,s in zip(receipts,tl['shots']):
 assert r['shot']==s['id'] and r['input_manifest_sha256']==manifest_hash
 assert sha(M/(r['shot']+'.mp4'))==r['sha256']
 assert r['frames']==s['end_frame']-s['start_frame']
# Reject stale capture inputs before mux.
root=P.parents[2]
for path,digest in json.loads((P/'input-manifest.json').read_text())['files'].items():assert sha(root/path)==digest,path
# Freeze the actual post-production inputs BEFORE mixing/encoding this delivery.
post_inputs=[P/x for x in ['finish.py','timeline.json','subtitle.srt','input-manifest.json','segment-receipts.json','narration-script.json','sound-cues.json','voice-provenance.json','voice_reference.py','sound.mjs','receipt_checks.py']]
post_inputs += [M/x for x in ['voice.wav','music.wav','ambience.wav','sfx.wav']]
post_inputs += [M/(s['id']+'.mp4') for s in tl['shots']]
dump('post-input-manifest.json',dict(scope='FLAGSHIP-014/n014-mentor',frozen_before_mix_at=datetime.datetime.now(datetime.timezone.utc).isoformat(),files={str(p.relative_to(root)):sha(p) for p in post_inputs}))
concat=M/'segments.txt';concat.write_text(''.join(f"file '{s['id']}.mp4'\nduration {(s['end_frame']-s['start_frame'])/fps:.12f}\n" for s in tl['shots']))
ff('-f','concat','-safe','0','-i',concat,'-c','copy','-an','-video_track_timescale','15360','-movie_timescale','3000',M/'picture.mp4')
# Continuous stems, sparse original music kept behind the narrator. No voice time stretching.
graph='[0:a]volume=1.0,asplit=2[v][side];[1:a]volume=1.0[m];[m][side]sidechaincompress=threshold=0.025:ratio=4:attack=40:release=500[duck];[v][duck][2:a][3:a]amix=inputs=4:duration=longest:normalize=0,alimiter=limit=0.79:level=false,apad,atrim=end_sample='+str(n*1600)+'[mix]'
ff('-i',M/'voice.wav','-i',M/'music.wav','-i',M/'ambience.wav','-i',M/'sfx.wav','-filter_complex',graph,'-map','[mix]','-ar','48000','-ac','2','-c:a','pcm_s16le',M/'mix.wav')
# Linear loudness gain chosen from measured integrated loudness, capped by measured true peak.
probe=run(['ffmpeg','-hide_banner','-i',str(M/'mix.wav'),'-af','loudnorm=I=-18:TP=-1.5:LRA=11:print_format=json','-f','null','-'])
measurement=json.loads(re.findall(r'\{[^{}]+"input_i"[^{}]+\}',probe.stderr,re.S)[-1]);gain=min(-18-float(measurement['input_i']),-1.5-float(measurement['input_tp']))
ff('-i',M/'mix.wav','-af',f'volume={gain}dB','-c:a','pcm_s16le',M/'master.wav')
partial=M/'pilot.partial.mp4'
ff('-i',M/'picture.mp4','-i',M/'master.wav','-i',P/'subtitle.srt','-map','0:v:0','-map','1:a:0','-map','2:0','-c:v','copy','-c:a','aac','-b:a','192k','-ar','48000','-ac','2','-c:s','mov_text','-metadata:s:s:0','language=vie','-metadata','title=Người viết phần tiếp theo — n014-mentor — hư cấu','-video_track_timescale','15360','-movie_timescale','3000','-movflags','+faststart',partial)
pr=json.loads(run(['ffprobe','-v','error','-count_frames','-show_streams','-show_format','-of','json',str(partial)]).stdout)
v=next(x for x in pr['streams'] if x['codec_type']=='video');a=next(x for x in pr['streams'] if x['codec_type']=='audio')
assert (v['width'],v['height'],v['r_frame_rate'],int(v['nb_read_frames']))==(1920,1080,'30/1',n),v
pts=json.loads(run(['ffprobe','-v','error','-select_streams','v:0','-show_frames','-show_entries','frame=best_effort_timestamp_time','-of','json',str(partial)]).stdout)['frames']
errors=[abs(float(f['best_effort_timestamp_time'])-i/30) for i,f in enumerate(pts)];assert max(errors)<.000002,max(errors)
run(['ffmpeg','-v','error','-xerror','-i',str(partial),'-f','null','-'])
ff('-i',partial,'-vn','-sn','-ac','2','-ar','48000','-c:a','pcm_s16le',M/'decoded.wav')
def wav(p):
 with wave.open(str(p)) as w:return np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).reshape(-1,w.getnchannels()).astype(np.float64)/32768
original=wav(M/'master.wav');decoded=wav(M/'decoded.wav');size=min(len(original),len(decoded));correlation=float(np.corrcoef(original[:size,0],decoded[:size,0])[0,1]);assert correlation>.97,correlation
assert abs(len(decoded)-len(original))<=1024
assert abs(float(a['duration'])-duration)<=1024/48000
final=M/'pilot.mp4';partial.replace(final)
# Extract actual encoded frames, including before/at every cut and each laptop restraint/withdrawal phase.
keydir=P/'keyframes';keydir.mkdir(exist_ok=True)
frames=set([0,n-1]);frames.update((s['start_frame']+s['end_frame'])//2 for s in tl['shots']);frames.update(tl['review_frames'])
for s in tl['shots'][1:]:frames.update([s['start_frame']-1,s['start_frame']])
for f in sorted(frames):ff('-i',final,'-vf',f'select=eq(n\\,{f})','-frames:v','1','-q:v','2',keydir/f'{f:05}.jpg')
fontpath='/System/Library/Fonts/Supplemental/Arial.ttf'
try:font=ImageFont.truetype(fontpath,20)
except OSError:font=ImageFont.load_default()
def sheet(name,frame_list,cols=3):
 w,h=480,270;rows=(len(frame_list)+cols-1)//cols;out=Image.new('RGB',(cols*w,rows*(h+32)),(30,38,40));d=ImageDraw.Draw(out)
 for i,f in enumerate(frame_list):
  im=Image.open(keydir/f'{f:05}.jpg').resize((w,h));x=i%cols*w;y=i//cols*(h+32);out.paste(im,(x,y));d.text((x+10,y+h+5),f'Frame {f}  |  {f/30:.2f}s',font=font,fill=(232,216,184))
 out.save(P/name,quality=90)
sheet('contact-sheet.jpg',sorted(frames))
sheet('interaction-poses.jpg',tl['pose_frames'],cols=3)
sheet('cut-boundaries.jpg',[f for s in tl['shots'][1:] for f in [s['start_frame']-1,s['start_frame']]],cols=2)
for p in (P/'previews').glob('*.png'):Image.open(p).convert('RGB').save(p.with_suffix('.jpg'),quality=90)
# Audio loudness after AAC, preserve actual measurement for QA rather than target claim.
loud=run(['ffmpeg','-hide_banner','-i',str(final),'-af','loudnorm=I=-18:TP=-1.5:LRA=11:print_format=json','-f','null','-'])
actual=json.loads(re.findall(r'\{[^{}]+"input_i"[^{}]+\}',loud.stderr,re.S)[-1])
report=dict(status='PASS',scope='mechanical technical QA only',media=str(final.relative_to(root)),sha256=sha(final),bytes=final.stat().st_size,fps=30,frames=n,duration_seconds=duration,dimensions=[1920,1080],video_codec=v['codec_name'],audio_codec=a['codec_name'],audio_sample_rate=a['sample_rate'],audio_channels=a['channels'],full_decode='PASS',pts_max_error_seconds=max(errors),audio_pcm_correlation=correlation,decoded_audio_samples=len(decoded),master_audio_samples=len(original),aac_tail_extra_samples=len(decoded)-len(original),loudness=actual,mix_gain_db=gain,subtitles=len(tl['cues']),elapsed_seconds=time.monotonic()-start,limitations=['Not a real-time viewing/listening review','One synthetic narrator voice','System font dependency is macOS-specific','Independent audiovisual review requires separate evidence'])
dump('technical-qa.json',report);print(json.dumps(report,ensure_ascii=False,indent=2))
