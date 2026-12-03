"""One authorized edit: replace spoken framing, preserve the complete story."""
from copy import deepcopy

INTRO_FRAMES=180
HEADINGS=['Người viết phần tiếp theo','Việc xong trước bữa trưa','Những ô đã chuyển màu','Lịch hẹn không nằm trong đề bài','Phần việc không được tính','Đến lượt người khác cầm bàn phím','Buổi tối vẫn còn việc']

def build(original):
    if original['fps']!=30:raise ValueError('edit authored at 30fps')
    framing=original['sequences'][0]
    if framing['id']!='framing' or framing['start_frame']!=0:raise ValueError('unexpected opening')
    removed=[c for c in original['cues'] if c['source_unit_ids']==['u002']]
    if len(removed)!=2 or any(c['end_frame']>framing['end_frame'] for c in removed):raise ValueError('framing scope differs')
    cut=framing['end_frame'];delta=INTRO_FRAMES-cut
    first=next(s for s in original['shots'] if s['start_frame']==cut)
    chapters=[]
    for chapter in range(1,7):
        seq=next(s for s in original['sequences'] if s['chapter']==chapter)
        chapters.append(dict(chapter=chapter,title=HEADINGS[chapter],start_frame=seq['start_frame']+delta,end_frame=seq['start_frame']+delta+90,legacy_start_frame=seq['start_frame']))
    shots=[dict(id='opening-r2',start_frame=0,end_frame=first['end_frame']+delta,source_shot=first['id'],render=True,reason='six-second silent title/push-in, continuing first story action')]
    for old in original['shots']:
        if old['start_frame']<first['end_frame']:continue
        impacted=any(old['start_frame']<c['legacy_start_frame']+135 and old['end_frame']>c['legacy_start_frame'] for c in chapters)
        shots.append(dict(id=old['id'],start_frame=old['start_frame']+delta,end_frame=old['end_frame']+delta,source_shot=old['id'],render=impacted,reason='replace legacy chapter banner' if impacted else 'unchanged original pixels/action clock'))
    cues=[]
    for old in original['cues']:
        if old in removed:continue
        c=deepcopy(old)
        for k in ['start_frame','end_frame']:c[k]+=delta
        c['start_sample']+=delta*1600
        cues.append(c)
    return dict(schema_version=1,fps=30,width=original['width'],height=original['height'],total_frames=original['total_frames']+delta,total_samples=(original['total_frames']+delta)*1600,source_sha256=original['source_sha256'],intro_frames=INTRO_FRAMES,legacy_cut_frame=cut,frame_delta=delta,opening_end_frame=shots[0]['end_frame'],headings=HEADINGS,chapters=chapters,shots=shots,cues=cues,removed_cue_ids=[c['id'] for c in removed],authorization='User requested removal of spoken fiction framing and approved chapter titles fading on scenes; canonical source unchanged')

def patches(edit):
    rows=[];cursor=0
    for s in edit['shots']:
        if not s['render']:continue
        n=s['end_frame']-s['start_frame']
        rows.append(dict(id=s['id'],start_frame=cursor,end_frame=cursor+n,edit_start_frame=s['start_frame'],edit_end_frame=s['end_frame']))
        cursor+=n
    return dict(fps=30,width=edit['width'],height=edit['height'],total_frames=cursor,shots=rows,cues=[])
