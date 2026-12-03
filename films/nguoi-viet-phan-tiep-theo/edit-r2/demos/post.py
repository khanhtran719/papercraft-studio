"""Post-production for demo plates; no changes to capture dependencies."""
from production import *

def read_pcm(path,start,count):
 import numpy as np
 with wave.open(str(path),'rb') as w:
  assert (w.getframerate(),w.getsampwidth(),w.getnchannels())==(48000,2,2)
  w.setpos(start);data=np.frombuffer(w.readframes(count),dtype='<i2').reshape(-1,2).copy()
 assert len(data)==count
 return data

def write_pcm(path,data):
 with wave.open(str(path),'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(48000);w.writeframes(data.astype('<i2').tobytes())

def finish():
 import numpy as np
 from PIL import Image,ImageDraw,ImageFont
 tl=timeline();seg=OUT/'segments';frozen=load(seg/'input-manifest.json');verify_inputs(ROOT,frozen,BINDING)
 verify_segments(seg,tl['shots'],load(seg/'segment-receipts.json'),sha(seg/'input-manifest.json'),BINDING)
 dest=OUT/'delivery';dest.mkdir(exist_ok=False)
 # Capture inputs stay immutable; post assets are kept outside the source tree.
 (seg/'concat.txt').write_text(concat_text(tl['shots'],30,tl['total_frames']))
 run(['ffmpeg','-n','-v','error','-f','concat','-safe','0','-i',seg/'concat.txt','-an','-c','copy','-video_track_timescale','15360','-movie_timescale','3000',dest/'plates.mp4'])
 orig=FILM/'media/full-r1/r1-full';master=orig/'segments/master.wav';mix=orig/'segments/mix.wav'
 m=read_pcm(mix,358*1600,48000).astype(float);a=read_pcm(master,358*1600,48000).astype(float);gain=float((a*m).sum()/(m*m).sum())
 prefix=(read_pcm(orig/'music.wav',178*1600,180*1600).astype(float)+read_pcm(orig/'ambience.wav',178*1600,180*1600).astype(float))*gain
 prefix*=np.minimum(1,np.arange(len(prefix))/24000)[:,None]
 prefix=np.clip(np.rint(prefix),-32768,32767).astype('<i2')
 opening=read_pcm(master,358*1600,233*1600);transition=read_pcm(master,4725*1600,792*1600)
 # Preserve every selected narration sample; tiny edge fades only in the inter-cue pause.
 opening[-6400:]=(opening[-6400:].astype(float)*np.linspace(1,0,6400)[:,None]).astype('<i2')
 transition[-6400:]=(transition[-6400:].astype(float)*np.linspace(1,0,6400)[:,None]).astype('<i2')
 audio=np.concatenate([prefix,opening,np.zeros((48000,2),dtype='<i2'),transition])
 write_pcm(dest/'master.wav',audio)
 cues=[]
 for c in load(OLD/'timeline.json')['cues']:
  if 358<=c['start_frame'] and c['end_frame']<=591:delta=-178
  elif 4725<=c['start_frame'] and c['end_frame']<=5517:delta=443-4725
  else:continue
  row=copy.deepcopy(c);row['start_frame']+=delta;row['end_frame']+=delta;cues.append(row)
 delivered=dict(fps=30,width=1920,height=1080,total_frames=1235,cues=cues)
 (dest/'subtitle.srt').write_text(subtitles(cues,30));save_new(dest/'timeline.json',delivered)
 regular='/System/Library/Fonts/Supplemental/Georgia.ttf';sans='/System/Library/Fonts/Supplemental/Arial.ttf'
 def card(name,lines,shade=True):
  im=Image.new('RGBA',(1920,1080),(0,0,0,0));draw=ImageDraw.Draw(im)
  if shade:
   for y in range(700,1080):draw.line((0,y,1920,y),fill=(14,24,29,int(155*((y-700)/380)**.8)))
  for text,x,y,size,font,color in lines:
   f=ImageFont.truetype(font,size);draw.text((x+1,y+3),text,font=f,fill=(0,0,0,130),stroke_width=1);draw.text((x,y),text,font=f,fill=color)
  im.save(dest/(name+'.png'))
 cream='#FFF4DF';gold='#DBC39C'
 card('A-film',[('NGƯỜI VIẾT',104,790,49,regular,cream),('PHẦN TIẾP THEO',104,854,49,regular,cream)])
 card('B-film',[('Người viết',100,734,76,regular,cream),('phần tiếp theo',100,828,76,regular,cream)])
 for variant in ['A','B']:
  for n,text in [(1,'Việc xong trước bữa trưa'),(2,'Những ô đã chuyển màu')]:
   x=104;y=850;size=38 if variant=='A' else 45
   card(f'{variant}-ch{n}',[(f'CHƯƠNG {n:02}',x,y-52,23,sans,gold),(text,x,y,size,regular,cream)])
 separator=Image.new('RGB',(1920,1080),'#1C282D');d=ImageDraw.Draw(separator);f=ImageFont.truetype(sans,38)
 label='DEMO CHUYỂN CHƯƠNG 1 → 2';box=d.textbbox((0,0),label,font=f);d.text(((1920-box[2])/2,510),label,font=f,fill=cream);separator.save(dest/'separator.png')
 for variant in ['A','B']:
  title_start=.4 if variant=='A' else .15;title_fade=.6 if variant=='A' else 1.05
  filters=['[0:v]split[op][tr]', '[op]trim=start_frame=0:end_frame=413,setpts=PTS-STARTPTS[opening]', '[tr]trim=start_frame=413:end_frame=1205,setpts=PTS-STARTPTS[transition]', '[1:v]trim=end_frame=30,setpts=PTS-STARTPTS,format=yuv420p[separator]']
  if variant=='B':
   # Dip centred on the genuine chapter boundary; no duration change or overlapping action.
   filters+=['[transition]split[t0][t1]','[t0]trim=end_frame=245,setpts=PTS-STARTPTS,fade=t=out:st=7.866667:d=0.3[before]','[t1]trim=start_frame=245,setpts=PTS-STARTPTS,fade=t=in:st=0:d=0.4[after]','[before][after]concat=n=2:v=1:a=0[trans]']
  else:filters+=['[transition]null[trans]']
  filters+=['[opening][separator][trans]concat=n=3:v=1:a=0[base]']
  for i,(start,end) in enumerate([(title_start,4.8),(6.3,9.4),(23.233333,26.733333)],2):
   dur=title_fade if i==2 else .4
   filters.append(f'[{i}:v]format=rgba,fade=t=in:st={start}:d={dur}:alpha=1,fade=t=out:st={end-.7}:d=0.7:alpha=1[title{i}]')
   previous='base' if i==2 else f'o{i-1}'
   filters.append(f'[{previous}][title{i}]overlay=0:0:enable=\'between(t,{start},{end})\':eof_action=pass[o{i}]')
  filters+=['[o4]format=yuv420p[out]'];script=';\n'.join(filters)
  (dest/f'{variant}-filter.txt').write_text(script)
  cmd=['ffmpeg','-n','-v','error','-i',dest/'plates.mp4','-loop','1','-framerate','30','-i',dest/'separator.png']
  for asset in [f'{variant}-film',f'{variant}-ch1',f'{variant}-ch2']:cmd+=['-loop','1','-framerate','30','-i',dest/(asset+'.png')]
  cmd+=['-i',dest/'master.wav','-i',dest/'subtitle.srt','-filter_complex',script,'-map','[out]','-map','5:a:0','-map','6:0','-frames:v','1235','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-c:s','mov_text','-metadata:s:a:0','language=vie','-metadata:s:s:0','language=vie','-video_track_timescale','15360','-movie_timescale','3000','-movflags','+faststart',dest/f'Demo-{variant}.partial.mp4']
  print('ENCODE',variant,flush=True);run(cmd)
  qa=verify_media(dest/f'Demo-{variant}.partial.mp4',delivered,dest/'master.wav');verify_inputs(ROOT,frozen,BINDING)
  publish_new(dest/f'Demo-{variant}.partial.mp4',dest/f'Demo-{variant}.mp4');save_new(dest/f'{variant}-qa.json',qa)
  print('VERIFIED',variant,qa['frames'],qa['sha256'],flush=True)
 post=manifest(ROOT,[*inputs(),Path(__file__),master,mix,orig/'music.wav',orig/'ambience.wav',seg/'input-manifest.json',seg/'segment-receipts.json',*dest.glob('*.png'),dest/'master.wav',dest/'subtitle.srt',dest/'A-filter.txt',dest/'B-filter.txt'],BINDING)
 post['audio_policy']={'prefix_gain_from_original_master':gain,'prefix_voice':False,'remaining_speed':1,'selected_original_frames':[[358,591],[4725,5517]],'separator_frames':30,'end_fades_samples':6400}
 post['font_sha256']={p:sha(p) for p in [regular,sans]};save_new(dest/'post-input-manifest.json',post)

