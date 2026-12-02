"""Provider-independent cache identity, PCM assembly and subtitles. No network."""
from pathlib import Path
import hashlib
import json
import math
import subprocess
import wave
from runtime.timeline.compiler import frame_samples

def sha(path):
    h=hashlib.sha256()
    with Path(path).open('rb') as stream:
        for block in iter(lambda:stream.read(1024*1024),b''):h.update(block)
    return h.hexdigest()

def voice_key(utterance):
    required={'text','language','provider','voice_id','model_version','rate','pitch','processing','pronunciation','output'}
    if not isinstance(utterance,dict) or set(utterance)!=required:raise ValueError('fully resolved utterance required')
    for name in ['text','language','provider','voice_id','model_version']:
        if not isinstance(utterance[name],str) or not utterance[name].strip():raise ValueError('missing '+name)
    for name in ['rate','pitch']:
        if type(utterance[name]) not in (int,float) or not math.isfinite(utterance[name]):raise ValueError('invalid '+name)
    if utterance['rate']<=0:raise ValueError('positive rate required')
    for name in ['processing','pronunciation','output']:
        if not isinstance(utterance[name],dict):raise ValueError('resolved '+name+' required')
    return hashlib.sha256(json.dumps(utterance,ensure_ascii=False,sort_keys=True,separators=(',',':'),allow_nan=False).encode()).hexdigest()

def measure_pcm(path,*,channels=None,sample_rate=None):
    with wave.open(str(path),'rb') as w:
        if w.getcomptype()!='NONE' or w.getsampwidth()!=2:raise ValueError('16-bit uncompressed PCM required')
        if channels is not None and channels!=w.getnchannels():raise ValueError('channel count mismatch')
        if sample_rate is not None and sample_rate!=w.getframerate():raise ValueError('sample rate mismatch')
        samples=w.getnframes();count=len(w.readframes(samples))
        if count!=samples*w.getnchannels()*2 or samples<=0:raise ValueError('empty/truncated PCM')
        return dict(samples=samples,channels=w.getnchannels(),sample_rate=w.getframerate(),sample_width=2,sha256=sha(path))

def validate_cache(wav,receipt,utterance):
    try:
        row=json.loads(Path(receipt).read_text());key=voice_key(utterance)
        if row['key']!=key or row['sha256']!=sha(wav):return False
        expected=utterance['output']
        measured=measure_pcm(wav,channels=expected['channels'],sample_rate=expected['sample_rate'])
        return measured['samples']==row['samples'] and expected['sample_width']==2
    except (OSError,ValueError,KeyError,EOFError,wave.Error):return False

def write_pcm(path,data,*,sample_rate,channels):
    if type(sample_rate) is not int or sample_rate<=0 or type(channels) is not int or channels<=0 or len(data)%(channels*2):
        raise ValueError('invalid PCM format/data length')
    # Exclusive creation: never overwrite a voice cache or historical stem.
    with Path(path).open('xb') as stream:
        with wave.open(stream,'wb') as w:
            w.setparams((channels,2,sample_rate,0,'NONE','not compressed'));w.writeframes(data)

def assemble_pcm(cues,total_frames,*,fps,sample_rate,channels,root,output):
    count=frame_samples(total_frames,sample_rate,fps);result=bytearray(count*channels*2);end=0
    for c in cues:
        path=Path(root)/c['audio'];meta=measure_pcm(path,channels=channels,sample_rate=sample_rate)
        if meta['samples']!=c['samples'] or meta['sha256']!=c['audio_sha256']:raise ValueError('stale cue PCM')
        start=frame_samples(c['start_frame'],sample_rate,fps)
        if start<end or start+meta['samples']>count:raise ValueError('overlap or truncated cue')
        with wave.open(str(path),'rb') as w:data=w.readframes(meta['samples'])
        at=start*channels*2;result[at:at+len(data)]=data;end=start+meta['samples']
    write_pcm(output,result,sample_rate=sample_rate,channels=channels)
    return measure_pcm(output,channels=channels,sample_rate=sample_rate)

def subtitles(cues,fps):
    def tc(frame):
        ms=round(frame*1000/fps)
        return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
    previous=0;rows=[]
    for i,c in enumerate(cues):
        if type(c['start_frame']) is not int or type(c['end_frame']) is not int or not previous<=c['start_frame']<c['end_frame']:
            raise ValueError('subtitle timing/order')
        if not c['text'].strip():raise ValueError('empty subtitle')
        previous=c['end_frame']
        rows.append(f'{i+1}\n{tc(c["start_frame"])} --> {tc(c["end_frame"])}\n{c["text"]}')
    return '\n\n'.join(rows)+'\n' if rows else ''

def mix_stems(stems,output,*,total_samples,sample_rate=48000,channels=2,peak=.79):
    """Existing four-stem ducking recipe; no voice time stretching or provider."""
    if set(stems)!={'voice','music','ambience','sfx'}:raise ValueError('four explicit stems required')
    if not 0<peak<=1 or type(total_samples) is not int or total_samples<=0:raise ValueError('mix endpoint/peak')
    out=Path(output)
    if out.exists() or out.is_symlink():raise FileExistsError(output)
    cmd=['ffmpeg','-n','-v','error']
    for name in ['voice','music','ambience','sfx']:
        measure_pcm(stems[name],sample_rate=sample_rate);cmd+=['-i',str(stems[name])]
    # Unity volume stages preserve FFmpeg float negotiation and historical PCM.
    graph=('[0:a]volume=1.0,asplit=2[v][side];[1:a]volume=1.0[m];[m][side]sidechaincompress=threshold=0.025:ratio=4:attack=40:release=500[duck];'
           '[v][duck][2:a][3:a]amix=inputs=4:duration=longest:normalize=0,'
           f'alimiter=limit={peak}:level=false,apad,atrim=end_sample={total_samples}[mix]')
    subprocess.run(cmd+['-filter_complex',graph,'-map','[mix]','-ar',str(sample_rate),'-ac',str(channels),'-c:a','pcm_s16le',str(out)],check=True,capture_output=True)
    result=measure_pcm(out,channels=channels,sample_rate=sample_rate)
    if result['samples']!=total_samples:raise ValueError('mix endpoint mismatch')
    return result
