"""Shared FFmpeg delivery checks. Real decoding, frame PTS and subtitle endpoints."""
from pathlib import Path
import json,subprocess,re,math,wave
from array import array
from runtime.capture.receipts import sha
from runtime.timeline.compiler import frame_samples
def run(args):
    return subprocess.run(args,check=True,capture_output=True)
def verify_media(movie,timeline,master=None):
    path=Path(movie);fps=timeline['fps'];n=timeline['total_frames']
    probe=json.loads(run(['ffprobe','-v','error','-count_frames','-show_streams','-of','json',str(path)]).stdout)
    v=next(x for x in probe['streams'] if x['codec_type']=='video')
    if (v['width'],v['height'],v['r_frame_rate'],int(v['nb_read_frames']))!=(timeline['width'],timeline['height'],f'{fps}/1',n):
        raise ValueError('delivery dimensions/fps/frames')
    pts=json.loads(run(['ffprobe','-v','error','-select_streams','v:0','-show_frames','-show_entries','frame=best_effort_timestamp_time','-of','json',str(path)]).stdout)['frames']
    if len(pts)!=n:raise ValueError('missing PTS')
    error=max(abs(float(f['best_effort_timestamp_time'])-i/fps) for i,f in enumerate(pts))
    if error>0.000002:raise ValueError('PTS drift')
    run(['ffmpeg','-v','error','-xerror','-i',str(path),'-f','null','-'])
    result=dict(status='PASS',sha256=sha(path),frames=n,dimensions=[v['width'],v['height']],fps=fps,pts_max_error=error,full_decode='PASS')
    if master is not None:
        from runtime.audio.production import measure_pcm
        m=measure_pcm(master);a=next(x for x in probe['streams'] if x['codec_type']=='audio')
        if int(a['sample_rate'])!=m['sample_rate'] or int(a['channels'])!=m['channels']:raise ValueError('audio format')
        raw=run(['ffmpeg','-v','error','-i',str(path),'-vn','-sn','-ar',str(m['sample_rate']),'-ac',str(m['channels']),'-f','s16le','-']).stdout
        samples=len(raw)//(m['channels']*2);expected=frame_samples(n,m['sample_rate'],fps)
        if m['samples']!=expected or not expected<=samples<=expected+1024:raise ValueError('audio endpoint/tail')
        if abs(float(a['duration'])-n/fps)>1024/m['sample_rate']:raise ValueError('audio/video duration')
        with wave.open(str(master),'rb') as w: original=w.readframes(expected)
        quality=compare_pcm(original,raw[:len(original)],m['channels'])
        result.update(audio_content=quality,master_sha256=sha(master))
        result.update(master_samples=m['samples'],decoded_samples=samples,aac_tail_samples=samples-expected)
    cues=timeline.get('cues',[])
    subtitle_streams=[s for s in probe['streams'] if s['codec_type']=='subtitle']
    if not cues and subtitle_streams:raise ValueError('unexpected subtitle stream for cue-free timeline')
    if cues and len(subtitle_streams)!=1:raise ValueError('exactly one subtitle stream required')
    result['subtitle_policy']='required' if cues else 'absent'
    result['subtitle_cues']=len(cues)
    if cues:
        text=run(['ffmpeg','-v','error','-i',str(path),'-map','0:s:0','-f','srt','-']).stdout.decode()
        rows=[x.splitlines() for x in text.strip().split('\n\n')]
        if len(rows)!=len(cues):raise ValueError('subtitle count')
        def secs(value):
            h,m,s,ms=map(int,re.split('[:,]',value));return h*3600+m*60+s+ms/1000
        for row,cue in zip(rows,cues):
            start,end=row[1].split(' --> ')
            if ' '.join(row[2:])!=cue['text'] or abs(secs(start)-cue['start_frame']/fps)>.001 or abs(secs(end)-cue['end_frame']/fps)>.001:
                raise ValueError('subtitle text/order/sync')
        result['subtitle_cues']=len(cues)
    result['limitations']=['No full-speed viewing/listening','PCM endpoint check does not establish voice quality','No human acceptance']
    return result


def compare_pcm(reference,decoded,channels,minimum_correlation=.97):
    """Aligned signed PCM16, each channel. AAC delay is removed by FFmpeg's demuxer.

    Reject silent/substituted/delayed audio despite matching endpoints. Correlation
    is a content regression check, not a listening or perceptual-quality review.
    """
    if len(reference)!=len(decoded) or not reference or len(reference)%(2*channels):
        raise ValueError('audio content length')
    import sys
    left=array('h');left.frombytes(reference);right=array('h');right.frombytes(decoded)
    if sys.byteorder!='little':left.byteswap();right.byteswap()
    rows=[]
    for ch in range(channels):
        a=left[ch::channels];b=right[ch::channels];n=len(a)
        ma=sum(a)/n;mb=sum(b)/n
        va=math.fsum((v-ma)**2 for v in a);vb=math.fsum((v-mb)**2 for v in b)
        rms=math.sqrt(math.fsum((x-y)**2 for x,y in zip(a,b))/n)/32768
        if va<=n: # near-silent reference requires near-silent output
            if rms>2/32768:raise ValueError('audio content differs from silence')
            corr=None
        else:
            corr=math.fsum((x-ma)*(y-mb) for x,y in zip(a,b))/math.sqrt(va*vb) if vb else 0
            gain=math.sqrt(vb/va)
            if corr<minimum_correlation or not .9<=gain<=1.1:raise ValueError('audio content correlation/gain')
        rows.append(dict(channel=ch,correlation=corr,rmse=rms))
    return dict(status='PASS',channels=rows,minimum_correlation=minimum_correlation)
