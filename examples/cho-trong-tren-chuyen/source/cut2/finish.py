"""Assemble frame-exact chapters as captures arrive, then the complete narrated film."""
from pathlib import Path
import subprocess,json,time,argparse,hashlib,csv,os
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from server import revision,S
SEG=S.SEG
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'cut2'
WORK=Path(os.environ.get('PAPERCRAFT_ASSEMBLY_WORK',ROOT.parents[1]/'work/cut2'))
STEMS=Path(os.environ.get('PAPERCRAFT_AUDIO_DIR',OUT/'audio'))
SUBTITLES=Path(os.environ.get('PAPERCRAFT_SUBTITLES',OUT/'narration.srt'))
FF='/opt/homebrew/bin/ffmpeg';FP='/opt/homebrew/bin/ffprobe'
meta=json.loads((OUT/'timeline.json').read_text())
def ff(args,log):
 with open(WORK/log,'wb') as out:subprocess.run([FF,'-hide_banner','-v','warning','-y']+list(map(str,args)),stdout=out,stderr=out,check=True)
def probe(path):return json.loads(subprocess.check_output([FP,'-v','error','-show_streams','-show_format','-of','json',str(path)]))
def stamp(t):
 n=round(t*1000);return f'{n//3600000:02}:{n//60000%60:02}:{n//1000%60:02},{n%1000:03}'
def concat(name,paths,video=False):
 durations={}
 if video:
  for path in dict.fromkeys(paths):
   stream=next(s for s in probe(path)['streams'] if s['codec_type']=='video')
   assert stream['r_frame_rate']=='30/1'
   durations[path]=int(stream['nb_frames'])/30
 lines=[]
 for path in paths:
  lines.append("file '"+str(path).replace("'","'\\''")+"'\n")
  # Container duration can trim a fractional last frame. The editorial clock
  # comes from frame counts, so the next segment must begin on that clock.
  if video:lines.append(f'duration {durations[path]:.9f}\n')
 p=WORK/name;p.write_text(''.join(lines));return p
def ready(spec):
 if spec['kind']=='existing':return True
 p=SEG/f'{spec["id"]}.mp4';r=SEG/f'{spec["id"]}.json'
 if not p.exists() or not r.exists():return False
 receipt=json.loads(r.read_text());return receipt.get('sourceRevision')==revision() and receipt['frames']==spec['frames'] and receipt['bytes']==p.stat().st_size
def validate_override(spec,entry):
 folder=OUT/'patches';p=(folder/entry['file']).resolve()
 if p.parent!=folder.resolve():raise ValueError('Override must be inside feature/patches')
 if entry['sourceRevision']!=revision() or entry['frames']!=spec['frames']:raise ValueError('Stale override')
 if p.stat().st_size!=entry['bytes'] or hashlib.sha256(p.read_bytes()).hexdigest()!=entry['sha256']:raise ValueError('Corrupt override')
 return p
def vpath(s):
 if s['kind']=='existing':return WORK/'opening-video.mp4'
 manifest=OUT/'patches/manifest.json'
 overrides=json.loads(manifest.read_text())['overrides'] if manifest.exists() else {}
 return validate_override(s,overrides[s['id']]) if s['id'] in overrides else SEG/f'{s["id"]}.mp4'
def verify(path,frames,duration):
 info=probe(path);v=next(s for s in info['streams'] if s['codec_type']=='video');a=next(s for s in info['streams'] if s['codec_type']=='audio')
 assert int(v['nb_frames'])==frames,(v['nb_frames'],frames)
 assert (v['width'],v['height'],v['r_frame_rate'])==(1920,1080,'30/1')
 assert abs(float(v['duration'])-duration)<.0001 and abs(float(a['duration'])-duration)<.05
 return info
def mux(paths,audio,srt,output,frames,duration,metadata=None):
 videoList=concat(output.stem+'-video.txt',paths,video=True)
 args=['-f','concat','-safe','0','-i',videoList]
 if isinstance(audio,list):args+=['-f','concat','-safe','0','-i',concat(output.stem+'-audio.txt',audio)]
 else:args+=['-i',audio]
 args+=['-i',srt]
 if metadata:args+=['-f','ffmetadata','-i',metadata]
 args+=['-map','0:v:0','-map','1:a:0','-map','2:s:0']
 if metadata:args+=['-map_metadata','3','-map_chapters','3']
 # FFmpeg 9's automatic movie timescale can overflow long QuickTime chapter packets.
 # 3000 stays bounded, represents every 30 fps endpoint and avoids trimming
 # sixteen audio samples when a frame endpoint is between milliseconds.
 args+=['-c:v','copy','-c:a','aac','-b:a','192k','-ar','48000','-ac','2','-c:s','mov_text','-metadata:s:a:0','language=vie','-metadata:s:s:0','language=vie','-disposition:s:0','0','-video_track_timescale','15360','-movie_timescale','3000','-t',f'{duration:.9f}','-movflags','+faststart']
 tmp=output.with_name(output.stem+'.partial.mp4');ff(args+[tmp],output.stem+'-mux.log');info=verify(tmp,frames,duration);tmp.replace(output);return info
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--watch',action='store_true');ap.add_argument('--from-chapter',type=int,default=1);args=ap.parse_args();OUT.joinpath('chapters').mkdir(exist_ok=True)
 if any(s['kind']=='existing' for s in meta['segments']) and not (WORK/'opening-video.mp4').exists():ff(['-i',ROOT/'opening/final.mp4','-map','0:v:0','-c','copy','-an',WORK/'opening-video.mp4'],'opening-remux.log')
 results=json.loads((OUT/'assembly-progress.json').read_text()) if args.from_chapter>1 else []
 results=[r for r in results if r['chapter']<args.from_chapter]
 for ch in meta['chapters']:
  if ch['id']<args.from_chapter:continue
  specs=[s for s in meta['segments'] if s['chapter']==ch['id']];mix=STEMS/f'chapter-{ch["id"]:02}-mix.wav'
  while not all(ready(s) for s in specs) or not mix.exists():
   if not args.watch:raise RuntimeError(f'Chapter {ch["id"]} is not fully captured/mixed')
   time.sleep(5)
  srt=OUT/f'chapters/chapter-{ch["id"]:02}.srt';cues=[q for q in meta['cues'] if q['chapter']==ch['id']]
  srt.write_text('\n\n'.join(f'{i+1}\n{stamp(q["start"]-ch["start"])} --> {stamp(q["end"]-ch["start"])}\n{q["text"]}'for i,q in enumerate(cues))+'\n')
  output=OUT/f'chapters/chapter-{ch["id"]:02}.mp4'
  info=mux([vpath(s) for s in specs],mix,srt,output,ch['frames'],ch['duration'])
  results.append({'chapter':ch['id'],'title':ch['title'],'frames':ch['frames'],'duration':ch['duration'],'bytes':output.stat().st_size,'sourceRevision':revision(),'patches':[s['id'] for s in specs if s['kind']!='existing' and vpath(s)!=SEG/f'{s["id"]}.mp4']})
  (OUT/'assembly-progress.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
  print(f'ASSEMBLED chapter {ch["id"]:02}: {ch["duration"]:.3f}s, {ch["frames"]} frames',flush=True)
 metadata=OUT/'chapters.ffmetadata';metadata.write_text(';FFMETADATA1\ntitle=Chỗ trống trên chuyền\ncomment=Complete unabridged narrated papercraft proof of concept\n'+''.join(f'[CHAPTER]\nTIMEBASE=1/30\nSTART={round(ch["start"]*30)}\nEND={round(ch["end"]*30)}\ntitle={ch["id"]}. {ch["title"]}\n' for ch in meta['chapters']))
 info=mux([vpath(s) for s in meta['segments']],[STEMS/f'chapter-{ch["id"]:02}-mix.wav'for ch in meta['chapters']],SUBTITLES,OUT/'final.mp4',meta['frames'],meta['duration'],metadata)
 (OUT/'media-probe.json').write_text(json.dumps(info,ensure_ascii=False,indent=2))
 print(f'ASSEMBLED COMPLETE: {meta["duration"]:.3f}s, {meta["frames"]} frames',flush=True)
if __name__=='__main__':main()
