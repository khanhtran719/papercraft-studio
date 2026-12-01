"""Extract one native frame per actual editorial shot from completed chapter MP4s."""
from pathlib import Path
import json,subprocess,time,argparse,os
from PIL import Image,ImageDraw,ImageFont
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'cut2'
WORK=Path(os.environ.get('PAPERCRAFT_REVIEW_WORK',str(ROOT.parents[1]/'work/cut2/review')))
FF='/opt/homebrew/bin/ffmpeg';FP='/opt/homebrew/bin/ffprobe'
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--watch',action='store_true');ap.add_argument('--from-chapter',type=int,default=1);args=ap.parse_args()
 meta=json.loads((OUT/'timeline.json').read_text());board=json.loads((OUT/'storyboard-final.json').read_text());shots=board['shots']
 dest=OUT/'final-keyframes';dest.mkdir(exist_ok=True);WORK.mkdir(parents=True,exist_ok=True)
 font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',19)
 old=json.loads((OUT/'review-progress.json').read_text()) if args.from_chapter>1 else {'chapters':[],'contactSheets':[]}
 reports=[r for r in old['chapters'] if r['chapter']<args.from_chapter];sheets=[s for s in old['contactSheets'] if int(s.split('-')[2])<args.from_chapter]
 for ch in meta['chapters']:
  if ch['id']<args.from_chapter:continue
  movie=OUT/f'chapters/chapter-{ch["id"]:02}.mp4'
  while True:
   progress=json.loads((OUT/'assembly-progress.json').read_text()) if (OUT/'assembly-progress.json').exists() else []
   entry=next((r for r in progress if r['chapter']==ch['id']),None)
   if entry and movie.exists() and movie.stat().st_size==entry['bytes']:break
   if not args.watch:raise RuntimeError(f'Chapter {ch["id"]} is not ready')
   time.sleep(5)
  group=[s for s in shots if s['chapter']==ch['id']];start=round(ch['start']*30)
  cache=WORK/f'chapter-{ch["id"]:02}';cache.mkdir(exist_ok=True)
  frames=[s['reviewFrame']-start for s in group]
  select='+'.join(f'eq(n\\,{f})' for f in frames)
  with open(cache/'decode.log','wb') as log:
   subprocess.run([FF,'-hide_banner','-v','error','-y','-i',str(movie),'-vf','select='+select,'-fps_mode','vfr','-q:v','2',str(cache/'%03d.jpg')],stdout=log,stderr=log,check=True)
  captured=sorted(cache.glob('*.jpg'));assert len(captured)==len(group),(ch['id'],len(captured),len(group))
  for src,shot in zip(captured,group):
   im=Image.open(src);assert im.size==(1920,1080);target=OUT/shot['keyframe'];target.write_bytes(src.read_bytes())
  for page in range((len(group)+15)//16):
   subset=group[page*16:(page+1)*16];rows=(len(subset)+3)//4
   sheet=Image.new('RGB',(1920,rows*304+60),'#eee9da');draw=ImageDraw.Draw(sheet)
   draw.text((20,16),f'{ch["id"]:02}. {ch["title"]}  |  {page+1}  |  final encoded frames',font=font,fill='#29443e')
   for i,s in enumerate(subset):
    x=(i%4)*480;y=60+(i//4)*304
    im=Image.open(OUT/s['keyframe']);im.thumbnail((480,270));sheet.paste(im,(x,y))
    draw.text((x+8,y+276),f'{s["number"]:03}  {s["in"]}  {s.get("set",s.get("view",""))}',font=font,fill='#29443e')
   name=f'final-contact-{ch["id"]:02}-{page+1:02}.jpg';sheet.save(OUT/name,quality=90);sheets.append(name)
  reports.append({'chapter':ch['id'],'shots':len(group),'frames':frames,'sourceBytes':movie.stat().st_size})
  (OUT/'review-progress.json').write_text(json.dumps({'chapters':reports,'contactSheets':sheets},ensure_ascii=False,indent=2))
  print(f'REVIEW chapter {ch["id"]:02}: {len(group)} actual encoded shot keyframes',flush=True)
 assert sum(r['shots'] for r in reports)==len(shots)
 print(f'REVIEW COMPLETE: {len(shots)} native encoded keyframes',flush=True)
if __name__=='__main__':main()
