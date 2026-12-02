#!/usr/bin/env python3
"""Extract actual encoded review frames and arrange contact/cut/pose sheets."""
from pathlib import Path
import argparse,json,subprocess

def main():
 from PIL import Image,ImageDraw
 ap=argparse.ArgumentParser();ap.add_argument('work',type=Path);ap.add_argument('--output-name',default='review');a=ap.parse_args();work=a.work.resolve()
 if not a.output_name.replace('-','').isalnum():ap.error('invalid output name')
 timeline=json.loads((work/'timeline.json').read_text());out=work/a.output_name;out.mkdir(exist_ok=False);keys=out/'keyframes';keys.mkdir()
 cuts=[f for s in timeline['shots'][1:] for f in [s['start_frame']-1,s['start_frame']]]
 frames=sorted(set(timeline['review_frames']+timeline['pose_frames']+cuts+[(s['start_frame']+s['end_frame'])//2 for s in timeline['shots']]))
 select='+'.join(f'eq(n,{f})' for f in frames)
 subprocess.run(['ffmpeg','-n','-v','error','-i',str(work/'segments/pilot.mp4'),'-vf',"select='"+select+"'",'-fps_mode','vfr','-q:v','2',str(keys/'%03d.jpg')],check=True)
 pics=sorted(keys.glob('*.jpg'))
 if len(pics)!=len(frames):raise ValueError('review frame extraction mismatch')
 by_frame={}
 for path,frame in zip(pics,frames):
  dest=keys/f'frame-{frame:05}.jpg';path.rename(dest);by_frame[frame]=dest
 def sheet(name,values,cols):
  im=Image.new('RGB',(cols*480,((len(values)+cols-1)//cols)*302),(30,38,40));draw=ImageDraw.Draw(im)
  for i,f in enumerate(values):
   x=(i%cols)*480;y=(i//cols)*302
   with Image.open(by_frame[f]) as pic:im.paste(pic.resize((480,270)),(x,y))
   draw.text((x+8,y+278),f'Frame {f} | {f/timeline["fps"]:.3f}s',fill='white')
  im.save(out/name,quality=90)
 sheet('contact-sheet.jpg',frames,4);sheet('cut-boundaries.jpg',cuts,2);sheet('pose-sequence.jpg',timeline['pose_frames'],3)
 (out/'frames.json').write_text(json.dumps(dict(frames=frames,source='encoded pilot.mp4',fps=timeline['fps']),indent=2)+'\n')
 print('REVIEW FRAMES',len(frames),out)
if __name__=='__main__':main()
