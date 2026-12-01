from pathlib import Path
import json,subprocess,hashlib
from PIL import Image
ROOT=Path(__file__).resolve().parents[1];CAP=ROOT.parents[1]/'work/workshop-captures/motion'
r=json.loads((CAP/'report.json').read_text());assert r['errors']==[];assert len(r['records'])==240
hands=[]
for i,item in enumerate(r['records']):
 assert abs(item['time']-i/30)<1e-9;assert item['diagnostics']['identityStable']
 im=Image.open(CAP/f'{i:04d}.png');im.load();assert im.size==(1920,1080)
 hands.append(item['diagnostics']['handPositions']['lien']['left'][2])
assert max(hands)-min(hands)>.08
p=ROOT/'previews/sewing-motion.mp4'
info=json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames','-show_streams','-show_format','-of','json',str(p)]))
v=info['streams'][0];assert v['width']==1920 and v['height']==1080;assert v['r_frame_rate']=='30/1';assert v['nb_read_frames']=='240';assert float(info['format']['duration'])==8
subprocess.run(['ffmpeg','-v','error','-i',str(p),'-f','null','-'],check=True)
print('PASS 240 frames, 8 seconds, 1080p30, varying authored hands, no browser errors, complete decode')
