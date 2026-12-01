# -*- coding: utf-8 -*-
"""Package existing revision media and source; never recapture or edit the film."""
from pathlib import Path
import csv,html,hashlib,json,zipfile,subprocess,sys
from PIL import Image,ImageDraw,ImageFont
P=Path(__file__).resolve().parents[1];O=P/'cut2'
def digest(p):
 h=hashlib.sha256()
 with p.open('rb') as f:
  while True:
   b=f.read(8*1024*1024)
   if not b:break
   h.update(b)
 return h.hexdigest()
def main():
 m=json.loads((O/'timeline.json').read_text());board=json.loads((O/'storyboard-final.json').read_text());check=json.loads((O/'media-check.json').read_text());shots=board['shots']
 assert check['frames']==39667 and check['fullDecode']=='pass' and len(shots)==291
 e=lambda s:html.escape(str(s))
 for s in shots:s['narration']=' '.join(q['text'] for q in m['cues'] if q['start']<s['end'] and q['end']>s['start'])
 with (O/'storyboard.csv').open('w',encoding='utf-8-sig',newline='') as f:
  fields=['number','chapter','in','out','view','move','layout','performance','narration','keyframe'];w=csv.DictWriter(f,fields,extrasaction='ignore');w.writeheader();w.writerows(shots)
 page='''<!doctype html><html lang="vi"><meta charset="utf-8"><title>Chỗ trống trên chuyền · Bản 2</title><style>body{max-width:1200px;margin:40px auto;padding:0 24px;background:#f3eee1;color:#243f3b;font:17px/1.6 system-ui}h1,h2{font-family:Georgia,serif}nav{display:flex;gap:16px;flex-wrap:wrap}section{margin-top:50px}article{display:grid;grid-template-columns:360px 1fr;gap:24px;border-top:1px solid #bbc0b3;padding:24px 0}img{width:100%}small{color:#59675d}a{color:#285e68}@media(max-width:700px){article{display:block}}</style><h1>Chỗ trống trên chuyền · Bản chỉnh sửa 2</h1><p>22:02.233 · 1920×1080 · 30 FPS · 291 shot · 10 chương.<br>Giữ nguyên toàn bộ 206 đoạn / 516 cụm lời kể. Ảnh dưới đây trích từ MP4 đã mã hóa.</p><p><a href="final.mp4">Xem phim</a> · <a href="narration.srt">Phụ đề</a> · <a href="technical-evaluation.txt">Báo cáo kỹ thuật</a></p>'''
 page+='<nav>'+''.join(f'<a href="#c{c["id"]}">{c["id"]}. {e(c["title"])}</a>' for c in m['chapters'])+'</nav>'
 for c in m['chapters']:
  page+=f'<section id="c{c["id"]}"><h2>{c["id"]}. {e(c["title"])}</h2>'
  for s in [s for s in shots if s['chapter']==c['id']]:
   page+=f'<article><a href="{s["keyframe"]}"><img src="{s["keyframe"]}" alt="Shot {s["number"]}" loading="lazy"></a><div><strong>{s["number"]:03} · {e(s.get("layout","title"))}</strong><br><small>{s["in"]} — {s["out"]} · {e(s["view"])} / {e(s["move"])} · {e(s.get("performance","title"))}</small><p>{e(s["narration"] or "Tên chương / khoảng nghỉ.")}</p></div></article>'
  page+='</section>'
 (O/'storyboard.html').write_text(page+'</html>',encoding='utf-8')
 # Two representative encoded shots from each chapter, without duplicating title cards.
 chosen=[]
 for c in m['chapters']:
  g=[s for s in shots if s['chapter']==c['id'] and not s.get('title')];chosen.extend([g[len(g)//3],g[-1]])
 sheet=Image.new('RGB',(1920,5*300+72),'#eee9da');d=ImageDraw.Draw(sheet);font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',20)
 d.text((20,20),'Chỗ trống trên chuyền · Bản 2 · 22:02 · 1080p30',font=font,fill='#29443e')
 for i,s in enumerate(chosen):
  x=i%4*480;y=72+i//4*300
  with Image.open(O/s['keyframe']) as im:im.thumbnail((480,270));sheet.paste(im,(x,y))
  d.text((x+8,y+274),f'Chương {s["chapter"]:02} · shot {s["number"]:03} · {s["in"]}',font=font,fill='#29443e')
 sheet.save(O/'contact-sheet-final.jpg',quality=92)
 with zipfile.ZipFile(O/'keyframes.zip','w',zipfile.ZIP_STORED) as z:
  for p in sorted((O/'final-keyframes').glob('*.jpg')):z.write(p,p.relative_to(O))
  for p in sorted(O.glob('final-contact-*.jpg')):z.write(p,p.name)
  z.write(O/'contact-sheet-final.jpg','contact-sheet-final.jpg')
 readme='''CHỖ TRỐNG TRÊN CHUYỀN — BẢN CHỈNH SỬA 2

final.mp4: phim đầy đủ 22:02.233, H.264 1080p30 / AAC stereo, phụ đề tiếng Việt chọn bật, 10 chapter markers.
Bản cũ ở ../feature/final.mp4 được giữ nguyên. Media nằm trong Movies/Papercraft, outputs tại workspace là symlink.

Storyboard: storyboard.html, storyboard.csv, storyboard-final.json. Timeline: timeline.json. Keyframes: final-keyframes/ hoặc keyframes.zip. Nhạc/giọng/âm nền/mix: audio/.

Tái dựng trên máy hiện tại (từ gốc project):
1. Python 3 + numpy, Pillow; Node; FFmpeg/FFprobe tại /opt/homebrew/bin. Thư viện Papercraft/Three.js nằm trong vendor/.
2. python cut2/audio.py (tái dùng feature/audio/chapter-NN-voice.wav, không gọi TTS mới).
3. node cut2/score.mjs; python cut2/mix.py.
4. python cut2/server.py; mở http://127.0.0.1:8767/revision-capture.html bằng trình duyệt có WebGL, bấm Xuất keyframes nếu cần kiểm tra replay, sau đó bấm Dựng bản chỉnh nhịp.
5. python cut2/finish.py --watch; python cut2/review.py --watch.
6. node --test cut2/acceptance.test.mjs; python cut2/check_audio.py; python cut2/check_media.py.

Không sửa src/*.js, cut2/*.js, revision.html hoặc cut2/timeline.json giữa một lượt capture. Segment cũ được loại theo dấu vân tay source. Nhịp là 30 FPS cố định, không theo thời gian máy.

source.zip chứa source, vendor, timeline, phụ đề, giọng nguồn và các audio stems bản 2. Bản ZIP không chứa video và keyframes; hai bộ đó được giao riêng. Báo cáo nghiệm thu ghi rõ giới hạn tự review và chưa có đánh giá nghe của người dùng.
'''
 (O/'README.txt').write_text(readme,encoding='utf-8')
 files=set()
 for folder in ['src','vendor','tools','tests']:
  files.update(p for p in (P/folder).rglob('*') if p.is_file() and '__pycache__' not in p.parts and p.suffix not in ['.pyc'])
 files.update(p for p in O.iterdir() if p.is_file() and p.suffix in ['.py','.js','.mjs','.json','.srt','.txt','.html','.csv','.sha256'])
 files.update((O/'audio').glob('*'));files.update((P/'feature/audio').glob('*-voice.wav'))
 files.update([P/'revision.html',P/'revision-capture.html',P/'package.json',P/'feature/source.txt',P/'feature/source-chapters.json',P/'feature/timeline.json',P/'opening/timeline.json'])
 files.add(P/'evidence/revision-2.json')
 files.update((P/'evidence/check-evidence/43e8a1c99fdcfbc9ba53a76ad48aaf810d7dd96379a9ee98221c52ed18c14033').rglob('*.json'))
 with zipfile.ZipFile(O/'source.zip','w',zipfile.ZIP_DEFLATED,compresslevel=3) as z:
  for p in sorted(files):
   if p.name=='assembly-before-shoulder-fix.json':continue
   z.write(p,p.relative_to(P))
 assert zipfile.ZipFile(O/'source.zip').testzip() is None
 names=['final.mp4','source.zip','keyframes.zip','storyboard.html','storyboard.csv','storyboard-final.json','timeline.json','camera-timeline.json','narration.srt','contact-sheet-final.jpg','technical-evaluation.txt','README.txt']
 manifest={'title':m['title'],'revision':2,'duration':m['duration'],'frames':m['frames'],'fps':30,'size':[1920,1080],'sourceSha256':m['sourceSha256'],'renderRevision':json.loads((O/'assembly-progress.json').read_text())[0]['sourceRevision'],'files':[{ 'file':n,'bytes':(O/n).stat().st_size,'sha256':digest(O/n)} for n in names]}
 (O/'delivery-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
 print('PACKAGED source, storyboard, timeline, 291 keyframes, contact sheet and final MP4',flush=True)
if __name__=='__main__':main()
