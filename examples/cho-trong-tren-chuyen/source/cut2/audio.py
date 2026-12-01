"""Re-edit cached speech without changing words, pitch, or the original film."""
from pathlib import Path
import concurrent.futures, hashlib, json, math, re, subprocess, wave
import numpy as np

ROOT=Path(__file__).resolve().parents[1]; OUT=ROOT/'cut2'
WORK=ROOT.parents[1]/'work/cut2'; WORK.mkdir(parents=True,exist_ok=True)
(OUT/'audio').mkdir(exist_ok=True); (WORK/'voice').mkdir(exist_ok=True)
SR=48000; FF='/opt/homebrew/bin/ffmpeg'
old=json.loads((ROOT/'feature/timeline.json').read_text())

def write(path,data,channels=1):
    with wave.open(str(path),'wb') as w:
        w.setparams((channels,2,SR,0,'NONE','not compressed'));w.writeframes(data)

def clause_breaths(data,text):
    """Extend an existing quiet interval only; never cut through a voiced syllable."""
    a=np.frombuffer(data,dtype='<i2'); block=480
    n=len(a)//block
    if n<30:return data,[]
    rms=np.sqrt(np.mean((a[:n*block].reshape(n,block).astype(np.float32)/32768)**2,axis=1))
    quiet=rms<.0018; runs=[]; start=None
    for i,v in enumerate(list(quiet)+[False]):
        if v and start is None:start=i
        if not v and start is not None:
            if i-start>=4 and start>18 and i<n-18:runs.append((start*block,i*block))
            start=None
    edits=[];used=set()
    for match in re.finditer(r'[,;:!?…]|\.(?!\d)',text):
        left=text[:match.start()].split();right=text[match.end():].split()
        if len(left)<4 or len(right)<4 or not runs:continue
        at=len(a)*match.end()/len(text)
        candidates=[(abs((x+y)/2-at),j,x,y) for j,(x,y) in enumerate(runs) if j not in used]
        if not candidates:continue
        distance,j,x,y=min(candidates)
        if distance>min(SR*.6,len(a)*.12):continue
        desired=.40 if match[0] in '.!?…' else .15
        extra=max(0,round(desired*SR)-(y-x))
        if extra:edits.append((y,extra,match.start(),desired));used.add(j)
    for at,count,_,_ in sorted(edits,reverse=True):a=np.concatenate([a[:at],np.zeros(count,dtype='<i2'),a[at:]])
    return a.tobytes(),[{'character':p,'addedSeconds':n/SR,'minimumPause':v} for _,n,p,v in edits]

def pause_after(q,nextq):
    if nextq is None or q['chapter']!=nextq['chapter']:return .55
    if q['paragraph']!=nextq['paragraph']:return .64
    ending=q['text'].rstrip(' ”’\"\'')
    return .40 if ending.endswith(('.', '!', '?', '…')) else .18

def render(item):
    q,raw=item; text=q['text']
    # Numbers/amounts and dialogue receive a little more articulation time.
    rate=1.60 if re.search(r'\d',text) else 1.67 if any(c in text for c in '“”') else 1.75
    path=WORK/'voice'/f'{q["id"]:04}.wav'
    p=subprocess.run([FF,'-v','error','-f','s16le','-ar',str(SR),'-ac','1','-i','pipe:0',
                      '-af',f'atempo={rate}', '-f','s16le','pipe:1'],input=raw,capture_output=True,check=True)
    pcm,breaths=clause_breaths(p.stdout,text)
    write(path,pcm)
    return q['id'],pcm,rate,breaths

def stamp(t):
    n=round(t*1000);return f'{n//3600000:02}:{n//60000%60:02}:{n//1000%60:02},{n%1000:03}'

def main():
    cues=[];paras=[];chapters=[];segments=[];offset=0;breaths=0
    for ch in old['chapters']:
        cid=ch['id']; source=[q for q in old['cues'] if q['chapter']==cid]
        with wave.open(str(ROOT/f'feature/audio/chapter-{cid:02}-voice.wav')) as w:
            assert w.getnchannels()==1 and w.getframerate()==SR
            data=w.readframes(w.getnframes())
        items=[(q,data[round((q['start']-ch['start'])*SR)*2:round((q['end']-ch['start'])*SR)*2]) for q in source]
        with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool: rendered=list(pool.map(render,items))
        title=1.6 if cid==1 else .8; pcm=bytearray(b'\0'*round(title*SR)*2); local=[]
        for i,(qid,a,rate,extra) in enumerate(rendered):
            q=source[i];begin=len(pcm)/2/SR;pcm.extend(a);end=len(pcm)/2/SR
            pause=pause_after(q,source[i+1] if i+1<len(source) else None)
            local.append({**q,'start':offset+begin,'end':offset+end,'sourceStart':q['start'],'sourceEnd':q['end'],
                          'tempo':rate,'pauseAfter':pause,'clauseBreaths':extra})
            breaths+=len(extra);pcm.extend(b'\0'*round(pause*SR)*2)
        if cid==10:pcm.extend(b'\0'*round(.65*SR)*2)
        frames=math.ceil(len(pcm)/2/SR*30);pcm.extend(b'\0'*(frames*1600-len(pcm)//2)*2)
        write(OUT/f'audio/chapter-{cid:02}-voice.wav',pcm)
        duration=frames/30
        chapters.append({**ch,'start':offset,'end':offset+duration,'duration':duration,'frames':frames,'titleDuration':title})
        for p in [p for p in old['paragraphs'] if p['chapter']==cid]:
            qs=[q for q in local if q['paragraph']==p['paragraph']]
            paras.append({**p,'start':qs[0]['start'],'end':qs[-1]['end']})
        cues.extend(local)
        for n,first in enumerate(range(0,frames,1200)):
            segments.append({'id':f'c{cid:02}-s{n:02}','chapter':cid,'startFrame':round(offset*30)+first,'frames':min(1200,frames-first),'kind':'render'})
        offset+=duration;print(f'AUDIO chapter {cid:02}: {duration:.3f}s',flush=True)
    assert 1080<=offset<=1380,offset
    meta={**old,'duration':round(offset*30)/30,'frames':round(offset*30),'chapters':chapters,'paragraphs':paras,'cues':cues,'segments':segments,
          'voice':'Original cached Vietnamese speech, pitch-preserving per-cue tempo and punctuation-aware pauses',
          'revision':2,'internalBreathsAdded':breaths,'sourceFilmDuration':old['duration']}
    (OUT/'timeline.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n')
    (OUT/'narration.srt').write_text('\n\n'.join(f'{i+1}\n{stamp(q["start"])} --> {stamp(q["end"])}\n{q["text"]}' for i,q in enumerate(cues))+'\n')
    (OUT/'chapters.txt').write_text('\n'.join(f'{stamp(c["start"])}  {c["id"]}. {c["title"]}' for c in chapters)+'\n')
    print(f'AUDIO COMPLETE {offset:.3f}s, {len(cues)} cues, {breaths} internal breath extensions',flush=True)
if __name__=='__main__':main()
