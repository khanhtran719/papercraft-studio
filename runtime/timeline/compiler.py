"""Frame/sample arithmetic and measured cue compilation. No provider or renderer."""
import copy
import re

class TimelineError(ValueError):
    pass

def need(ok,message):
    if not ok:raise TimelineError(message)

def integer(v,minimum=0):
    return type(v) is int and v>=minimum

def frame_samples(frame,sample_rate,fps):
    need(integer(frame) and integer(sample_rate,1) and integer(fps,1),'integer frame/sample clock required')
    # A frame boundary rounds up so it never cuts a measured sample.
    return (frame*sample_rate+fps-1)//fps

def sample_frames(samples,sample_rate,fps):
    need(integer(samples) and integer(sample_rate,1) and integer(fps,1),'integer measured duration required')
    return (samples*fps+sample_rate-1)//sample_rate

def validate_shots(shots,total_frames):
    need(integer(total_frames,1) and isinstance(shots,list) and bool(shots),'shots required')
    cursor=0;ids=set()
    for s in shots:
        need(isinstance(s.get('id'),str) and bool(re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9_-]*',s['id'])) and s['id'] not in ids,'shot identity')
        need(integer(s.get('start_frame')) and integer(s.get('end_frame'),1),'shot frame type')
        need(s['start_frame']==cursor and s['end_frame']>cursor,'shot gap/overlap or empty interval')
        cursor=s['end_frame'];ids.add(s['id'])
    need(cursor==total_frames,'shot endpoint mismatch')

def compile_timeline(*,source_units,cues,shots,actions,fps=30,sample_rate=48000,
                     lead_frames=0,tail_frames=0,total_frames=None,timing='audio'):
    need(timing in ('audio','action','mixed'),'timing mode')
    need(integer(lead_frames) and integer(tail_frames),'padding frames')
    need(integer(fps,1) and integer(sample_rate,1),'clock')
    units={}
    for u in source_units:
        need(isinstance(u.get('id'),str) and u['id'] not in units,'source identity')
        need(type(u.get('read')) is bool and isinstance(u.get('text'),str),'explicit source read disposition/text')
        units[u['id']]=u
    required=[u['id'] for u in source_units if u['read']]
    spoken=[];out=[];ids=set();cursor=lead_frames;groups=[]
    for original in cues:
        c=copy.deepcopy(original)
        need(isinstance(c.get('id'),str) and c['id'] not in ids,'cue identity');ids.add(c['id'])
        refs=c.get('source_unit_ids')
        need(isinstance(refs,list) and refs and all(r in units for r in refs),'cue source references')
        need(len(refs)==len(set(refs)) and isinstance(c.get('text'),str) and bool(c['text'].strip()),'cue text/references')
        if groups and len(refs)==1 and groups[-1][0]==refs:
            groups[-1][1].append(c['text'])
        else:
            groups.append((refs,[c['text']]))
            spoken.extend(refs)
        need(integer(c.get('samples'),1),'actual measured audio samples required')
        need(isinstance(c.get('audio_sha256'),str) and bool(re.fullmatch('[a-f0-9]{64}',c['audio_sha256'])),'audio snapshot required')
        need(integer(c.get('pause_after_frames',0)),'cue pause frames')
        start=c.get('start_frame',cursor)
        need(integer(start) and start>=cursor,'cue overlap/reorder')
        c['start_frame']=start;c['end_frame']=start+sample_frames(c['samples'],sample_rate,fps)
        c['start_sample']=frame_samples(start,sample_rate,fps)
        cursor=c['end_frame']+c.get('pause_after_frames',0)
        out.append(c)
    need(len(spoken)==len(set(spoken)) and spoken==[u for u in units if u in spoken] and all(r in spoken for r in required),'source cue order/coverage')
    for refs,texts in groups:
        need(' '.join(' '.join(texts).split())==' '.join(' '.join(units[r]['text'] for r in refs).split()),'cue text/source mismatch')
    if timing=='audio':need(bool(out),'audio-driven timing needs measured cues')
    action_end=0;action_ids=set()
    for a in actions:
        need(isinstance(a.get('id'),str) and a['id'] not in action_ids,'action identity');action_ids.add(a['id'])
        need(integer(a.get('start_frame')) and integer(a.get('end_frame'),1) and a['end_frame']>a['start_frame'],'action range')
        need(a.get('clock')=='sequence-absolute','action must preserve absolute clock')
        action_end=max(action_end,a['end_frame'])
    minimum=max(cursor,action_end)+tail_frames
    total=minimum if total_frames is None else total_frames
    need(integer(total,1) and total>=minimum,'timeline truncates audio/action/padding')
    validate_shots(shots,total)
    return dict(schema_version=1,timing=timing,fps=fps,sample_rate=sample_rate,total_frames=total,
                total_samples=frame_samples(total,sample_rate,fps),cues=out,shots=copy.deepcopy(shots),
                actions=copy.deepcopy(actions),rounding='ceil rational sample/frame boundaries; no audio stretching')
