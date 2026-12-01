"""Encode the exact fixed-clock frames, with an optional Vietnamese subtitle track."""
from pathlib import Path
import subprocess,json,shutil
from PIL import Image,ImageDraw,ImageFont
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'opening';CAP=ROOT.parents[1]/'work/workshop-captures'
meta=json.loads((OUT/'timeline.json').read_text());frames=sorted((CAP/'opening').glob('*.png'))
assert len(frames)==meta['frames'],'Incomplete capture'
subprocess.run(['/opt/homebrew/bin/ffmpeg','-v','warning','-y','-framerate','30','-i',str(CAP/'opening/%04d.png'),'-i',str(OUT/'audio/mix.wav'),'-i',str(OUT/'narration.srt'),'-map','0:v:0','-map','1:a:0','-map','2:s:0','-vf',f"fade=t=in:st=0:d=0.45,fade=t=out:st={meta['duration']-1.1}:d=1.1",'-c:v','libx264','-crf','18','-preset','fast','-pix_fmt','yuv420p','-r','30','-frames:v',str(meta['frames']),'-c:a','aac','-b:a','192k','-c:s','mov_text','-metadata:s:s:0','language=vie','-metadata:s:a:0','language=vie','-disposition:s:0','0','-movflags','+faststart',str(OUT/'final.mp4')],check=True)
shots=json.loads((CAP/'opening-stills/report.json').read_text())['shots'];(OUT/'keyframes').mkdir(exist_ok=True)
font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',18)
sheet=Image.new('RGB',(1536,1600),'#eeeade');draw=ImageDraw.Draw(sheet)
story=[]
for s in shots:
    i=s['id'];frame=round((s['start']+s['end'])/2*30);source=CAP/f'opening/{frame:04d}.png'
    shutil.copy2(source,OUT/f'keyframes/{i+1:02d}.png');im=Image.open(source).resize((512,288));x=i%3*512;y=i//3*320;sheet.paste(im,(x,y));draw.text((x+10,y+294),f"{s['start']:04.1f}–{s['end']:04.1f}s · {s['label']}",font=font,fill='#344b49')
    story.append({**s,'narration':meta['cues'][i]['text'],'keyframe':f'keyframes/{i+1:02d}.png'})
sheet.save(OUT/'contact-sheet.jpg',quality=92);(OUT/'storyboard.json').write_text(json.dumps(story,ensure_ascii=False,indent=2)+'\n')
for job in ['opening','opening-stills']:shutil.copy2(CAP/job/'report.json',OUT/f'{job}-browser.json')
print('PASS encoded opening film and exported storyboard/keyframes')
