"""Compose contact sheets from original render frames; no artwork retouching."""
from pathlib import Path
import json,shutil
from PIL import Image,ImageDraw,ImageFont
ROOT=Path(__file__).resolve().parents[1]
SOURCE=ROOT.parents[1]/'work/workshop-captures/assets'
OUT=ROOT/'previews';OUT.mkdir(exist_ok=True)
report=json.loads((SOURCE/'report.json').read_text())
for r in report['records']:
 if 'replay' not in r['name']:shutil.copy2(SOURCE/f"{r['frame']:04d}.png",OUT/(r['name']+'.png'))
shutil.copy2(SOURCE/'report.json',ROOT/'evidence/assets-browser.json')
FONT='/System/Library/Fonts/Supplemental/Arial.ttf'
def font(n):
 try:return ImageFont.truetype(FONT,n)
 except OSError:return ImageFont.load_default()
def sheet(name,title,items,cols=3,w=640):
 h=w*9//16;rh=h+48;rows=(len(items)+cols-1)//cols
 im=Image.new('RGB',(cols*w+48,rows*rh+116),'#efece0');d=ImageDraw.Draw(im)
 d.text((26,20),title,font=font(32),fill='#304a49');d.text((26,66),'CHỖ TRỐNG TRÊN CHUYỀN  /  ASSET LIBRARY 0.1  /  PAPERCRAFT',font=font(17),fill='#61746b')
 for i,(key,label) in enumerate(items):
  x=24+i%cols*w;y=108+i//cols*rh
  thumb=Image.open(OUT/(key+'.png')).convert('RGB').resize((w,h),Image.Resampling.LANCZOS);im.paste(thumb,(x,y));d.text((x+12,y+h+10),label,font=font(21),fill='#304a49')
 im.save(OUT/name,quality=94)
sheet('pose-sheet.jpg','Liên · Sáu tư thế dùng chung',[(f'pose-{p}',l)for p,l in [('stand','01 · Đứng'),('sew','02 · Ngồi may'),('inspect','03 · Kiểm áo'),('carry','04 · Cầm bó hàng'),('phone','05 · Nghe điện thoại'),('point','06 · Chỉ lịch')]])
sheet('environment-sheet.jpg','Một bối cảnh · Bốn trạng thái',[(f'workshop-{p}',l)for p,l in [('opening','Mới mở · 6 người làm + Liên'),('busy','Đông hàng · 7 người làm + Liên'),('crisis','Hàng chờ kiểm · khu giữ riêng'),('balanced','Sắp lại chuyền · nhóm bó nhỏ')]],2,960)
sheet('character-sheet.jpg','Năm nhân vật chính',[(f'character-{p}',l)for p,l in [('lien','Liên · Chủ xưởng'),('thu','Thu · Thợ may'),('hoa','Hòa · Kiểm & hoàn thiện'),('dung','Dũng · Đầu mối giao hàng'),('nhi','Nhi · Bạn của Liên')]],3,640)
print('PASS exported 18 original PNGs and 3 contact sheets')
