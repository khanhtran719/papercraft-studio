"""Cache a trial Vietnamese voice, then construct sentence-accurate local audio cues.

The source excerpt is verbatim. The Google Translate public reading endpoint is
used only by --synthesize; reproduction/rendering uses delivered narration.wav.
This is a system-voice trial, not an approved professional performance.
"""
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlencode
import argparse, json, re, subprocess, wave, hashlib, math

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'opening'
WORK=ROOT.parents[1]/'work/opening'
FFMPEG='/opt/homebrew/bin/ffmpeg'
RATE=48000

def run(*args):subprocess.run(args,check=True)
def main():
    parser=argparse.ArgumentParser();parser.add_argument('--synthesize',action='store_true');args=parser.parse_args()
    WORK.mkdir(parents=True,exist_ok=True);(OUT/'audio').mkdir(parents=True,exist_ok=True)
    source=(OUT/'narration.txt').read_text().strip()
    paragraphs=source.split('\n\n');sentences=[]
    for p,para in enumerate(paragraphs):
        for sentence in re.split(r'(?<=[.!?])\s+',para):sentences.append((p,sentence))
    cues=[];pcm=bytearray(b'\0'*(int(1.1*RATE)*2))
    for i,(paragraph,text) in enumerate(sentences):
        raw=WORK/f'voice-{i:02d}.mp3';clean=WORK/f'voice-{i:02d}.wav'
        if not raw.exists():
            if not args.synthesize:raise RuntimeError('Missing voice cache; explicit --synthesize needed')
            if len(text)>190:raise ValueError('Sentence needs an explicit phrase split')
            url='https://translate.google.com/translate_tts?'+urlencode({'ie':'UTF-8','client':'tw-ob','tl':'vi','q':text})
            with urlopen(Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=25) as r:
                if r.status!=200 or not r.headers.get('Content-Type','').startswith('audio/'):raise RuntimeError('Unexpected voice response')
                raw.write_bytes(r.read())
        run(FFMPEG,'-v','error','-y','-i',str(raw),'-af','silenceremove=start_periods=1:start_duration=0.03:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_duration=0.03:start_threshold=-50dB,areverse,atempo=0.96','-ar',str(RATE),'-ac','1',str(clean))
        with wave.open(str(clean)) as w:
            data=w.readframes(w.getnframes())
            if w.getnframes()<RATE*.3:raise RuntimeError('Empty/short narration')
        start=len(pcm)/2/RATE;pcm.extend(data);end=len(pcm)/2/RATE
        cues.append({'id':i,'paragraph':paragraph+1,'start':round(start,6),'end':round(end,6),'text':text})
        next_paragraph=i==len(sentences)-1 or sentences[i+1][0]!=paragraph
        gap=2.2 if i==len(sentences)-1 else .65 if next_paragraph else .3
        pcm.extend(b'\0'*(round(gap*RATE)*2))
    frames=math.ceil(len(pcm)/2/RATE*30);pcm.extend(b'\0'*(round(frames/30*RATE)-len(pcm)//2)*2)
    with wave.open(str(OUT/'audio/narration.wav'),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(RATE);w.writeframes(pcm)
    timeline={'title':'Chỗ trống trên chuyền — đoạn mở đầu','fps':30,'duration':frames/30,'frames':frames,'sourceSha256':hashlib.sha256(source.encode()).hexdigest(),'voice':'Vietnamese Google Translate reading voice; trial performance; cached locally','cues':cues}
    (OUT/'timeline.json').write_text(json.dumps(timeline,ensure_ascii=False,indent=2)+'\n')
    def stamp(t):
        ms=round(t*1000);return f'{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}'
    (OUT/'narration.srt').write_text('\n\n'.join(f"{i+1}\n{stamp(c['start'])} --> {stamp(c['end'])}\n{c['text']}" for i,c in enumerate(cues))+'\n')
    print(json.dumps({'duration':frames/30,'frames':frames,'sentences':len(cues)},ensure_ascii=False))

if __name__=='__main__':main()
