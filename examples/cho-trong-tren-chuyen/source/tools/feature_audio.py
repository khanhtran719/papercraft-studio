"""Build every verbatim paragraph into cached, measured narration, one chapter at a time."""
from pathlib import Path
from urllib.request import Request,urlopen
from urllib.parse import urlencode
import json,re,subprocess,wave,hashlib,math,time,argparse
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'feature';WORK=ROOT.parents[1]/'work/full-film'
SR=48000;FPS=30;FF='/opt/homebrew/bin/ffmpeg'
def phrases(text):
    result=[]
    for sentence in re.split(r'(?<=[.!?…])\s+',text):
        while len(sentence)>185:
            options=[m.end() for m in re.finditer(r'[,;:]\s+',sentence[:180]) if m.end()>70]
            at=options[-1] if options else sentence.rfind(' ',0,180)
            if at<=0:raise ValueError('Unbreakable phrase')
            result.append(sentence[:at].strip());sentence=sentence[at:].strip()
        if sentence:result.append(sentence)
    assert ' '.join(result)==' '.join(text.split())
    return result
def voice(text,synthesize):
    key=hashlib.sha256(text.encode()).hexdigest()[:24];raw=WORK/'voice'/f'{key}.mp3';pcm=raw.with_suffix('.wav')
    if not pcm.exists():
        if not raw.exists():
            if not synthesize:raise RuntimeError('Missing audio cache; use --synthesize explicitly')
            url='https://translate.google.com/translate_tts?'+urlencode({'ie':'UTF-8','client':'tw-ob','tl':'vi','q':text})
            for attempt in range(4):
                try:
                    with urlopen(Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=25) as r:
                        if r.status!=200 or not r.headers.get('Content-Type','').startswith('audio/'):raise RuntimeError('Voice response is not audio')
                        data=r.read()
                    raw.write_bytes(data);break
                except Exception:
                    if attempt==3:raise
                    time.sleep(2+attempt*3)
        subprocess.run([FF,'-v','error','-y','-i',str(raw),'-af','silenceremove=start_periods=1:start_duration=0.03:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_duration=0.03:start_threshold=-50dB,areverse,atempo=0.96','-ar',str(SR),'-ac','1',str(pcm)],check=True)
    with wave.open(str(pcm)) as w:
        assert w.getframerate()==SR and w.getnchannels()==1 and w.getnframes()>SR*.15
        return w.readframes(w.getnframes())
def stamp(t):
    ms=round(t*1000);return f'{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}'
def main():
    ap=argparse.ArgumentParser();ap.add_argument('--synthesize',action='store_true');args=ap.parse_args()
    (WORK/'voice').mkdir(parents=True,exist_ok=True)
    chapters=json.loads((OUT/'source-chapters.json').read_text());opening=json.loads((ROOT/'opening/timeline.json').read_text())
    allcues=[];allparas=[];sections=[];segments=[];offset=0
    for c in chapters:
        ch=c['id'];titleDuration=11 if ch==1 else 3.2;pcm=bytearray(b'\0'*round(titleDuration*SR)*2);local=[];paras=[]
        if ch==1:
            with wave.open(str(ROOT/'opening/audio/narration.wav')) as w:pcm.extend(w.readframes(w.getnframes()))
            for q in opening['cues']:local.append({**q,'chapter':1,'paragraph':q['paragraph'],'id':len(local),'start':q['start']+titleDuration,'end':q['end']+titleDuration})
            for i,text in enumerate(c['paragraphs'][:5],1):
                qs=[q for q in local if q['paragraph']==i];paras.append({'id':f'01-{i:02d}','chapter':1,'paragraph':i,'text':text,'start':qs[0]['start'],'end':qs[-1]['end']})
        for i,text in enumerate(c['paragraphs'],1):
            if ch==1 and i<=5:continue
            pcm.extend(b'\0'*round(.35*SR)*2);start=len(pcm)/2/SR
            ps=phrases(text)
            for j,part in enumerate(ps):
                begin=len(pcm)/2/SR;data=voice(part,args.synthesize);pcm.extend(data);end=len(pcm)/2/SR
                local.append({'id':len(local),'chapter':ch,'paragraph':i,'start':begin,'end':end,'text':part})
                if j<len(ps)-1:pcm.extend(b'\0'*round(.26*SR)*2)
            paras.append({'id':f'{ch:02d}-{i:02d}','chapter':ch,'paragraph':i,'text':text,'start':start,'end':len(pcm)/2/SR})
            pcm.extend(b'\0'*round(.36*SR)*2)
            print(f'VOICE chapter={ch:02d} paragraph={i:02d}/{len(c["paragraphs"])} seconds={len(pcm)/2/SR:.1f}',flush=True)
        pcm.extend(b'\0'*round(2.4*SR)*2);frames=math.ceil(len(pcm)/2/SR*FPS);pcm.extend(b'\0'*(round(frames/FPS*SR)-len(pcm)//2)*2)
        duration=frames/FPS
        with wave.open(str(OUT/f'audio/chapter-{ch:02d}-voice.wav'),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(pcm)
        section={'id':ch,'title':c['title'],'start':offset,'end':offset+duration,'duration':duration,'frames':frames,'titleDuration':titleDuration,'paragraphs':len(paras)};sections.append(section)
        for q in local:allcues.append({**q,'id':len(allcues),'start':q['start']+offset,'end':q['end']+offset})
        for p in paras:allparas.append({**p,'start':p['start']+offset,'end':p['end']+offset})
        first=0
        if ch==1:
            segments.append({'id':'c01-title','chapter':1,'startFrame':0,'frames':330,'kind':'render'})
            segments.append({'id':'c01-opening','chapter':1,'startFrame':330,'frames':opening['frames'],'kind':'existing','source':'opening/final.mp4'})
            first=330+opening['frames']
        n=0
        while first<frames:
            count=min(1800,frames-first);segments.append({'id':f'c{ch:02d}-s{n:02d}','chapter':ch,'startFrame':round(offset*FPS)+first,'frames':count,'kind':'render'});first+=count;n+=1
        offset+=duration
        (WORK/'audio-progress.json').write_text(json.dumps({'chapterCompleted':ch,'seconds':offset,'cues':len(allcues)}))
    meta={'title':'Chỗ trống trên chuyền','fps':FPS,'duration':offset,'frames':round(offset*FPS),'chapters':sections,'paragraphs':allparas,'cues':allcues,'segments':segments,'narrativeUnits':sum(len(p['text'].split()) for p in allparas),'sourceSha256':hashlib.sha256((OUT/'source.txt').read_bytes()).hexdigest(),'voice':'Cached Vietnamese Google Translate trial reading; opening audio reused exactly'}
    (OUT/'timeline.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n')
    (OUT/'narration.srt').write_text('\n\n'.join(f'{i+1}\n{stamp(q["start"])} --> {stamp(q["end"])}\n{q["text"]}' for i,q in enumerate(allcues))+'\n')
    (OUT/'chapters.txt').write_text('\n'.join(f'{stamp(c["start"]).split(",")[0]}  {c["id"]}. {c["title"]}'for c in sections)+'\n')
    print(f'COMPLETE narration seconds={offset:.3f} paragraphs={len(allparas)} cues={len(allcues)} segments={len(segments)}',flush=True)
if __name__=='__main__':main()
